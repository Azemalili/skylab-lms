// src/api/v1/subject/subject.service.js
const repository = require('./subject.repository');
const { validateCreate, validateUpdate } = require('./subject.validator');

class SubjectService {
  async tutors(id) {
    const subject = await repository.findById(Number(id));
    if (!subject) {
      const error = new Error('Subject not found.');
      error.statusCode = 404;
      throw error;
    }
    return repository.tutors(Number(id));
  }

  async changeTutor(id, { tutor_id: tutorId, assigned } = {}) {
    if (!Number.isSafeInteger(tutorId) || tutorId <= 0 || typeof assigned !== 'boolean') {
      throw Object.assign(new Error('Caktimi i mësimdhënësit nuk është i vlefshëm.'), { statusCode: 422 });
    }
    await repository.changeTutor(Number(id), tutorId, assigned);
    return { tutors: await repository.tutors(Number(id)) };
  }

  async updateTutors(id, body) {
    if (!Array.isArray(body.tutor_ids)) {
      const error = new Error('tutor_ids must be an array.');
      error.statusCode = 422;
      throw error;
    }
    const subject = await repository.findById(Number(id));
    if (!subject) {
      const error = new Error('Subject not found.');
      error.statusCode = 404;
      throw error;
    }
    const tutorIds = [...new Set(body.tutor_ids.map(Number))];
    if (tutorIds.some((tutorId) => !Number.isInteger(tutorId) || tutorId <= 0)) {
      const error = new Error('Every tutor_id must be a positive integer.');
      error.statusCode = 422;
      throw error;
    }
    await repository.saveTutors(Number(id), tutorIds);
    return { tutors: await repository.tutors(Number(id)) };
  }

  async list(query) {
    return repository.findAll(query.location_id || null);
  }

  async show(id) {
    const row = await repository.findById(id);
    if (!row) {
      const err = new Error('Subject not found.');
      err.statusCode = 404;
      throw err;
    }
    return row;
  }

  async create(body) {
    const error = validateCreate(body);
    if (error) {
      const err = new Error(error);
      err.statusCode = 422;
      throw err;
    }

    const id = await repository.create(Number(body.location_id), body.name.trim());
    return { id, message: 'Subject created.' };
  }

  async update(id, body) {
    const error = validateUpdate(body);
    if (error) {
      const err = new Error(error);
      err.statusCode = 422;
      throw err;
    }

    const exists = await repository.checkExists(id);
    if (!exists) {
      const err = new Error('Subject not found.');
      err.statusCode = 404;
      throw err;
    }

    await repository.updateById(id, Number(body.location_id), body.name.trim());
    return { message: 'Subject updated.' };
  }

  async destroy(id) {
    const exists = await repository.checkExists(id);
    if (!exists) {
      const err = new Error('Subject not found.');
      err.statusCode = 404;
      throw err;
    }

    try {
      await repository.deleteById(id);
      return { message: 'Subject deleted.' };
    } catch (err) {
      if (err.code === 'ER_ROW_IS_REFERENCED_2') {
        const error = new Error('Cannot delete: subject is used in attendance or curriculum.');
        error.statusCode = 409;
        throw error;
      }
      throw err;
    }
  }
}

module.exports = new SubjectService();
