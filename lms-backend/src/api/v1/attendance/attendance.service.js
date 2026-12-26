// src/api/v1/attendance/attendance.service.js
const repository = require('./attendance.repository');
const { normalizeRecords, validateCreate, validateUpdate } = require('./attendance.validator');

class AttendanceService {
  isTutorOnly(user, locationId, contextRole = null) {
    const roles = (user.roles || []).filter((item) => Number(item.location_id) === Number(locationId));
    if (contextRole) {
      const hasRequestedContext = contextRole === 'administrator'
        ? (user.roles || []).some((item) => item.role === 'administrator')
        : roles.some((item) => item.role === contextRole);
      if (!hasRequestedContext) {
        const err = new Error('Konteksti i zgjedhur nuk është më i disponueshëm.');
        err.statusCode = 403;
        throw err;
      }
      return contextRole === 'teacher';
    }
    return roles.some((item) => item.role === 'teacher') &&
      !roles.some((item) => ['admin', 'head_of_education'].includes(item.role));
  }

  async setup(query, user) {
    const locationId = Number(query.location_id);
    return repository.findSetup(locationId, this.isTutorOnly(user, locationId, query.context_role) ? user.id : null);
  }

  async list(query, user) {
    if (this.isTutorOnly(user, query.location_id, query.context_role) && query.group_id && query.subject_id) {
      const allowed = await repository.hasTeacherAssignment(user.id, query.group_id, query.subject_id);
      if (!allowed) {
        const err = new Error('Nuk jeni caktuar për këtë grup dhe lëndë.');
        err.statusCode = 403;
        throw err;
      }
    }
    return repository.findAll({
      groupId: query.group_id || null,
      subjectId: query.subject_id || null,
      date: query.date || null,
      locationId: query.location_id || null,
    });
  }

  async store(body, user) {
    const error = validateCreate(body);
    if (error) {
      const err = new Error(error);
      err.statusCode = 422;
      throw err;
    }

    const records = normalizeRecords(body);
    const locationId = records[0]?.location_id || body[0]?.location_id;
    if (this.isTutorOnly(user, locationId, body[0]?.context_role)) {
      for (const record of records) {
        if (!await repository.hasTeacherAssignment(user.id, record.group_id, record.subject_id)) {
          const err = new Error('Nuk jeni caktuar për këtë grup dhe lëndë.');
          err.statusCode = 403;
          throw err;
        }
      }
    }
    await repository.upsertMany(records, user.id);

    return { message: 'Attendance saved.' };
  }

  async update(id, body) {
    const error = validateUpdate(body);
    if (error) {
      const err = new Error(error);
      err.statusCode = 422;
      throw err;
    }

    const exists = await repository.findById(id);
    if (!exists) {
      const err = new Error('Attendance record not found.');
      err.statusCode = 404;
      throw err;
    }

    await repository.updateById(id, body.status, body.notes);
    return { message: 'Attendance updated.' };
  }

  async destroy(id) {
    const exists = await repository.findById(id);
    if (!exists) {
      const err = new Error('Attendance record not found.');
      err.statusCode = 404;
      throw err;
    }

    await repository.deleteById(id);
    return { message: 'Attendance record deleted.' };
  }
}

module.exports = new AttendanceService();
