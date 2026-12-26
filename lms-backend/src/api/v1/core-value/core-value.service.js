// src/api/v1/core-value/core-value.service.js
const repository = require('./core-value.repository');
const { validateCreate, validateUpdate, validateEvaluate } = require('./core-value.validator');

class CoreValueService {
  async list(query) {
    return repository.findAll({
      locationId: query.location_id || null,
      subjectId: query.subject_id || null,
      packId: query.pack_id || null,
      level: query.level || null,
    });
  }

  async show(id) {
    const row = await repository.findById(id);
    if (!row) {
      const err = new Error('Core value not found.');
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

    try {
      const id = await repository.create(
        Number(body.location_id),
        Number(body.subject_id),
        Number(body.pack_id),
        Number(body.level),
        body.name.trim(),
        (body.description || '').trim() || null,
        body.is_active !== undefined ? Number(body.is_active) : 1
      );
      return { id, message: 'Core value created.' };
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        const error = new Error('A core value with this name already exists for this subject, pack and level.');
        error.statusCode = 409;
        throw error;
      }
      throw err;
    }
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
      const err = new Error('Core value not found.');
      err.statusCode = 404;
      throw err;
    }

    try {
      await repository.updateById(
        id,
        Number(body.location_id),
        Number(body.subject_id),
        Number(body.pack_id),
        Number(body.level),
        body.name.trim(),
        (body.description || '').trim() || null,
        body.is_active !== undefined ? Number(body.is_active) : 1
      );
      return { message: 'Core value updated.' };
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        const error = new Error('A core value with this name already exists for this subject, pack and level.');
        error.statusCode = 409;
        throw error;
      }
      throw err;
    }
  }

  async destroy(id) {
    const exists = await repository.checkExists(id);
    if (!exists) {
      const err = new Error('Core value not found.');
      err.statusCode = 404;
      throw err;
    }

    try {
      await repository.deleteById(id);
      return { message: 'Core value deleted.' };
    } catch (err) {
      if (err.code === 'ER_ROW_IS_REFERENCED_2') {
        const error = new Error('Cannot delete: this core value has evaluations.');
        error.statusCode = 409;
        throw error;
      }
      throw err;
    }
  }

  async evaluate(body, user) {
    const error = validateEvaluate(body);
    if (error) {
      const err = new Error(error);
      err.statusCode = 422;
      throw err;
    }

    await repository.upsertEvaluation(
      Number(body.enrollment_id),
      user.id,
      Number(body.core_value_id),
      Number(body.score),
      Number(body.month),
      Number(body.year)
    );

    return { message: 'Evaluation saved.' };
  }

  async report(enrollmentId, query) {
    return repository.getReport(
      enrollmentId,
      query.month || null,
      query.year || null
    );
  }
}

module.exports = new CoreValueService();
