// src/api/v1/enrollment/enrollment.service.js
const repository = require('./enrollment.repository');
const { validateCreate, validateUpdate } = require('./enrollment.validator');

class EnrollmentService {
  async list(query) {
    return repository.findAll(query.location_id || null);
  }

  async show(id) {
    const row = await repository.findById(id);
    if (!row) {
      const err = new Error('Enrollment not found.');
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

    const base = parseFloat(body.base_amount);
    const discount = parseFloat(body.discount_amount || 0);
    const total = base - discount;
    if (discount < 0 || discount > base) {
      const err = new Error('discount_amount must be between zero and base_amount.');
      err.statusCode = 422;
      throw err;
    }
    if (!await repository.validPlacement(
      Number(body.gjenerata_id), Number(body.pack_id), Number(body.group_id)
    )) {
      const err = new Error('The selected group is incompatible with this generation/program or is full.');
      err.statusCode = 422;
      throw err;
    }

    const activeEnrollment = await repository.checkActiveEnrollment(body.student_id, body.group_id);
    if (activeEnrollment) {
      const err = new Error('Student already has an active enrollment in this group.');
      err.statusCode = 409;
      throw err;
    }

    const data = {
      student_id: Number(body.student_id),
      gjenerata_id: Number(body.gjenerata_id),
      group_id: Number(body.group_id),
      pack_id: Number(body.pack_id),
      base_amount: base,
      discount_amount: discount,
      discount_reason: (body.discount_reason || '').trim() || null,
      total_amount: total,
      scholarship: body.scholarship !== undefined ? Number(body.scholarship) : 0,
      status: body.status || 'active',
      enrolled_at: body.enrolled_at,
      completed_at: body.completed_at || null,
    };

    const id = await repository.create(data);
    return { id, message: 'Enrollment created.' };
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
      const err = new Error('Enrollment not found.');
      err.statusCode = 404;
      throw err;
    }

    const base = parseFloat(body.base_amount);
    const discount = parseFloat(body.discount_amount || 0);
    const total = base - discount;
    if (discount < 0 || discount > base) {
      const err = new Error('discount_amount must be between zero and base_amount.');
      err.statusCode = 422;
      throw err;
    }
    if (!await repository.validPlacement(
      Number(body.gjenerata_id), Number(body.pack_id), Number(body.group_id), Number(id)
    )) {
      const err = new Error('The selected group is incompatible with this generation/program or is full.');
      err.statusCode = 422;
      throw err;
    }

    if (body.status === 'active') {
      const activeEnrollment = await repository.checkActiveEnrollment(
        body.student_id, body.group_id, Number(id)
      );
      if (activeEnrollment) {
        const err = new Error('Student already has another active enrollment in this group.');
        err.statusCode = 409;
        throw err;
      }
    }

    const data = {
      student_id: Number(body.student_id),
      gjenerata_id: Number(body.gjenerata_id),
      group_id: Number(body.group_id),
      pack_id: Number(body.pack_id),
      base_amount: base,
      discount_amount: discount,
      discount_reason: (body.discount_reason || '').trim() || null,
      total_amount: total,
      scholarship: body.scholarship !== undefined ? Number(body.scholarship) : 0,
      status: body.status || 'active',
      enrolled_at: body.enrolled_at,
      completed_at: body.completed_at || null,
    };

    await repository.updateById(id, data);
    return { message: 'Enrollment updated.' };
  }

  async destroy(id) {
    const exists = await repository.checkExists(id);
    if (!exists) {
      const err = new Error('Enrollment not found.');
      err.statusCode = 404;
      throw err;
    }

    try {
      await repository.deleteById(id);
      return { message: 'Enrollment deleted.' };
    } catch (err) {
      if (err.code === 'ER_ROW_IS_REFERENCED_2') {
        const error = new Error('Cannot delete: enrollment has linked payments or attendance.');
        error.statusCode = 409;
        throw error;
      }
      throw err;
    }
  }
}

module.exports = new EnrollmentService();
