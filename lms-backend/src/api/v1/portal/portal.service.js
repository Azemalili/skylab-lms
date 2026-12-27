const repository = require('./portal.repository');

function notFound(message) {
  const error = new Error(message);
  error.statusCode = 404;
  return error;
}

const locations = require('../../../models/location.model');

async function branchCalendar(locationId) {
  const location = await locations.findById(locationId);
  if (!location?.time_zone) throw notFound('Branch time zone not configured.');
  const timeZone = location.time_zone;
  const day = new Intl.DateTimeFormat('sv-SE', { timeZone }).format(new Date());
  return { timeZone, day };
}

class PortalService {
  validateChild(body) {
    for (const field of ['first_name', 'last_name', 'birthdate', 'gender', 'relation']) {
      if (!body[field]) throw this.error(`${field} is required.`, 422);
    }
    if (!['M', 'F'].includes(body.gender)) throw this.error('gender must be M or F.', 422);
    if (!['father', 'mother', 'guardian'].includes(body.relation)) throw this.error('Invalid relationship.', 422);
    return {
      first_name: body.first_name.trim(), last_name: body.last_name.trim(),
      birthdate: body.birthdate, gender: body.gender,
      relation: body.relation, public_school: (body.public_school || '').trim() || null,
    };
  }

  error(message, statusCode) {
    const error = new Error(message); error.statusCode = statusCode; return error;
  }

  async parentProfile(userId, locationId) {
    const profile = await repository.profile('parents', userId, Number(locationId));
    if (!profile) throw notFound('Parent profile not found for this branch.');
    return profile;
  }

  async student(userId, locationId) {
    const profile = await repository.profile('students', userId, Number(locationId));
    if (!profile) throw notFound('Student profile not found for this branch.');
    const records = await repository.studentRecords(profile);
    return {
      profile,
      enrollments: records.enrollments,
      attendance: records.attendance,
      payments: records.payments,
      evaluations: records.evaluations,
    };
  }

  async parent(userId, locationId) {
    const branchId = Number(locationId);
    const profile = await repository.profile('parents', userId, branchId);
    if (!profile) throw notFound('Parent profile not found for this branch.');
    const { timeZone, day } = await branchCalendar(branchId);
    const [children, activeGenerations, applicationOptions, applications] = await Promise.all([
      repository.parentChildren(profile.id, branchId),
      repository.activeGenerations(branchId, day),
      repository.applicationOptions(branchId, day),
      repository.applications(profile.id, branchId),
    ]);
    return { time_zone: timeZone, profile, children, active_generations: activeGenerations.map((generation) => ({ ...generation, programs: applicationOptions[generation.id] || [] })), applications };
  }

  async addChild(userId, locationId, body) {
    const branchId = Number(locationId);
    const profile = await this.parentProfile(userId, branchId);
    const id = await repository.createChild(profile.id, branchId, this.validateChild(body));
    return { id };
  }

  async updateChild(userId, locationId, studentId, body) {
    const branchId = Number(locationId);
    const profile = await this.parentProfile(userId, branchId);
    if (!await repository.ownedChild(profile.id, Number(studentId), branchId)) throw notFound('Child not found.');
    await repository.updateChild(profile.id, Number(studentId), branchId, this.validateChild(body));
    return { id: Number(studentId) };
  }

  async removeChild(userId, locationId, studentId) {
    const branchId = Number(locationId);
    const profile = await this.parentProfile(userId, branchId);
    if (!await repository.ownedChild(profile.id, Number(studentId), branchId)) throw notFound('Child not found.');
    if (await repository.childHistoryCount(Number(studentId))) {
      throw this.error('A child with an application or enrollment history cannot be removed.', 409);
    }
    await repository.removeChild(profile.id, Number(studentId));
    return { id: Number(studentId) };
  }

  async validateApplication(profile, locationId, body) {
    const studentId = Number(body.student_id), generationId = Number(body.gjenerata_id);
    const packId = Number(body.pack_id), groupId = Number(body.group_id);
    if (!studentId || !generationId || !packId || !groupId) throw this.error('Student, generation, program, and group are required.', 422);
    if (!await repository.ownedChild(profile.id, studentId, locationId)) throw this.error('Child does not belong to this parent.', 403);
    const { day } = await branchCalendar(locationId);
    if (!await repository.activeGeneration(generationId, locationId, day)) throw this.error('Regjistrimi për këtë gjeneratë nuk është i hapur në këtë degë.', 422);
    if (!await repository.validApplicationPlacement(studentId, generationId, packId, groupId, locationId)) throw this.error('The selected program or group is unavailable, full, or outside the child age range.', 422);
    return { studentId, generationId, packId, groupId, notes: (body.notes || '').trim() || null };
  }

  async addApplication(userId, locationId, body) {
    const branchId = Number(locationId), profile = await this.parentProfile(userId, locationId);
    const data = await this.validateApplication(profile, branchId, body);
    if (await repository.existingApplication(data.studentId, data.groupId)) {
      throw this.error('This child already has an application for the selected group. Choose another group or edit the existing pending application.', 409);
    }
    try {
      const id = await repository.createApplication(profile.id, branchId, data.studentId, data.generationId, data.packId, data.groupId, data.notes);
      return { id };
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') throw this.error('This child already has an application for the selected group.', 409);
      throw error;
    }
  }

  async updateApplication(userId, locationId, applicationId, body) {
    const branchId = Number(locationId), profile = await this.parentProfile(userId, locationId);
    const application = await repository.ownedApplication(profile.id, Number(applicationId), branchId);
    if (!application) throw notFound('Application not found.');
    if (application.status !== 'pending') throw this.error('Only pending applications can be edited.', 409);
    const data = await this.validateApplication(profile, branchId, body);
    if (await repository.existingApplication(data.studentId, data.groupId, Number(applicationId))) {
      throw this.error('This child already has another application for the selected group.', 409);
    }
    await repository.updateApplication(Number(applicationId), data.studentId, data.generationId, data.packId, data.groupId, data.notes);
    return { id: Number(applicationId) };
  }

  async removeApplication(userId, locationId, applicationId) {
    const branchId = Number(locationId), profile = await this.parentProfile(userId, locationId);
    const application = await repository.ownedApplication(profile.id, Number(applicationId), branchId);
    if (!application) throw notFound('Application not found.');
    if (application.status !== 'pending') throw this.error('Only pending applications can be deleted.', 409);
    await repository.deleteApplication(Number(applicationId));
    return { id: Number(applicationId) };
  }
}

module.exports = new PortalService();
