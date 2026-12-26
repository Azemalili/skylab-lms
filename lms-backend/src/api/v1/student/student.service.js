// src/api/v1/student/student.service.js
const repository = require('./student.repository');
const { validateCreate, validateUpdate } = require('./student.validator');

class StudentService {
  async list(query) {
    return repository.findAll(query.location_id || null);
  }

  async show(id) {
    const student = await repository.findById(id);
    if (!student) {
      const err = new Error('Student not found.');
      err.statusCode = 404;
      throw err;
    }
    return student;
  }

  async create(body) {
    const error = validateCreate(body);
    if (error) {
      const err = new Error(error);
      err.statusCode = 422;
      throw err;
    }

    const data = {
      location_id: Number(body.location_id),
      user_id: body.user_id || null,
      first_name: body.first_name.trim(),
      last_name: body.last_name.trim(),
      birthdate: body.birthdate,
      gender: body.gender,
      public_school: (body.public_school || '').trim() || null,
      phone: (body.phone || '').trim() || null,
      email: (body.email || '').trim() || null,
      notes: (body.notes || '').trim() || null,
      scholarship: body.scholarship !== undefined ? Number(body.scholarship) : 0,
      is_active: body.is_active !== undefined ? Number(body.is_active) : 1,
    };

    const id = await repository.create(data);
    return { id, message: 'Student created.' };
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
      const err = new Error('Student not found.');
      err.statusCode = 404;
      throw err;
    }

    const data = {
      location_id: Number(body.location_id),
      user_id: body.user_id || null,
      first_name: body.first_name.trim(),
      last_name: body.last_name.trim(),
      birthdate: body.birthdate,
      gender: body.gender,
      public_school: (body.public_school || '').trim() || null,
      phone: (body.phone || '').trim() || null,
      email: (body.email || '').trim() || null,
      notes: (body.notes || '').trim() || null,
      scholarship: body.scholarship !== undefined ? Number(body.scholarship) : 0,
      is_active: body.is_active !== undefined ? Number(body.is_active) : 1,
    };

    await repository.updateById(id, data);
    return { message: 'Student updated.' };
  }

  async destroy(id) {
    const exists = await repository.checkExists(id);
    if (!exists) {
      const err = new Error('Student not found.');
      err.statusCode = 404;
      throw err;
    }

    await repository.softDeleteById(id);
    return { message: 'Student deleted.' };
  }
}

module.exports = new StudentService();
