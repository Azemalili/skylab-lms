// src/api/v1/location/location.service.js
const repository = require('./location.repository');
const { validateCreate, validateUpdate } = require('./location.validator');

class LocationService {
  async list(query) {
    return repository.findAll(query.location_id || null);
  }

  async show(id) {
    const row = await repository.findById(id);
    if (!row) {
      const err = new Error('Location not found.');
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

    const id = await repository.create(
      body.name.trim(),
      (body.address || '').trim() || null,
      (body.phone || '').trim() || null,
      body.is_active !== undefined ? Number(body.is_active) : 1,
      body.time_zone
    );

    return { id, message: 'Location created.' };
  }

  async update(id, body) {
    const error = validateUpdate(body);
    if (error) {
      const err = new Error(error);
      err.statusCode = 422;
      throw err;
    }

    await repository.updateById(
      id,
      body.name.trim(),
      (body.address || '').trim() || null,
      (body.phone || '').trim() || null,
      body.is_active !== undefined ? Number(body.is_active) : 1,
      body.time_zone
    );

    return { message: 'Location updated.' };
  }

  async destroy(id) {
    try {
      await repository.deleteById(id);
      return { message: 'Location deleted.' };
    } catch (err) {
      if (err.code === 'ER_ROW_IS_REFERENCED_2') {
        const error = new Error('Cannot delete: this location is still used by groups or users.');
        error.statusCode = 409;
        throw error;
      }
      throw err;
    }
  }
}

module.exports = new LocationService();
