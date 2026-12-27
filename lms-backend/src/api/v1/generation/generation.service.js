// src/api/v1/generation/generation.service.js
const repository = require('./generation.repository');
const { validateCreate, validateUpdate } = require('./generation.validator');

class GenerationService {
  async list(query) {
    return repository.findAll(query.location_id || null);
  }

  async show(id) {
    const row = await repository.findById(id);
    if (!row) {
      const err = new Error('Generation not found.');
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

    const programIds = [...new Set(body.program_ids.map(Number))];
    if (programIds.some((id) => !Number.isInteger(id) || id <= 0)) {
      const err = new Error('Every program_id must be a positive integer.');
      err.statusCode = 422;
      throw err;
    }

    const id = await repository.createConfigured(
      {
        groups: body.groups,
        locationId: Number(body.location_id),
        name: body.name.trim(),
        number: Number(body.number),
        startDate: body.start_date,
        endDate: body.end_date || null,
        isActive: body.is_active !== undefined ? Number(body.is_active) : 0,
      },
      programIds
    );

    return { id, message: 'Generation created.' };
  }

  async update(id, body) {
    const error = validateUpdate(body);
    if (error) {
      const err = new Error(error);
      err.statusCode = 422;
      throw err;
    }

    const generation = await repository.findById(id);
    if (!generation) {
      const err = new Error('Generation not found.');
      err.statusCode = 404;
      throw err;
    }
    if (Number(generation.location_id) !== Number(body.location_id)) {
      const err = new Error('A generation cannot be moved to another branch.');
      err.statusCode = 422;
      throw err;
    }

    await repository.updateById(
      id,
      Number(body.location_id),
      body.name.trim(),
      Number(body.number),
      body.start_date,
      body.end_date || null,
      body.is_active !== undefined ? Number(body.is_active) : 0
    );

    return { message: 'Generation updated.' };
  }

  async destroy(id) {
    try {
      const generation = await repository.findById(id);
      if (!generation) {
        const error = new Error('Generation not found.');
        error.statusCode = 404;
        throw error;
      }
      await repository.deleteById(id);
      return { message: 'Generation deleted.', locationId: generation.location_id };
    } catch (err) {
      if (err.code === 'ER_ROW_IS_REFERENCED_2') {
        const error = new Error('Cannot delete: this generation is still used by groups or enrollments.');
        error.statusCode = 409;
        throw error;
      }
      throw err;
    }
  }
}

module.exports = new GenerationService();
