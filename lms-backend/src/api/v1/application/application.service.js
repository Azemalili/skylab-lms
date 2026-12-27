const repository = require('./application.repository');
const enrollmentService = require('../enrollment/enrollment.service');

const error = (message, statusCode) => Object.assign(new Error(message), { statusCode });

class ApplicationService {
  list(query) {
    return repository.findAll(Number(query.location_id));
  }

  async show(id) {
    const application = await repository.findById(Number(id));
    if (!application) throw error('Application not found.', 404);
    return application;
  }

  async update(id, body) {
    const application = await this.show(id);
    if (application.status !== 'pending') throw error('Only pending applications can be edited.', 409);
    await repository.update(Number(id), (body.notes || '').trim() || null);
    return { message: 'Application updated.' };
  }

  async destroy(id) {
    await this.show(id);
    await repository.remove(Number(id));
    return { message: 'Application removed.' };
  }

  async reject(id) {
    await this.show(id);
    if (!await repository.markRejected(Number(id))) throw error('Only pending applications can be rejected.', 409);
    return { message: 'Application rejected.' };
  }

  async accept(id, body) {
    const application = await this.show(id);
    if (application.status !== 'pending') throw error('Only pending applications can be accepted.', 409);
    const enrollment = await enrollmentService.create({
      ...body,
      student_id: application.student_id,
      gjenerata_id: application.gjenerata_id,
      pack_id: application.pack_id,
      group_id: application.group_id,
      status: 'active',
    });
    await repository.markAccepted(Number(id));
    return { enrollment_id: enrollment.id, message: 'Application accepted and student enrolled.' };
  }
}

module.exports = new ApplicationService();
