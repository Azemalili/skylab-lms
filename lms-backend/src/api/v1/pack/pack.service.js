// src/api/v1/pack/pack.service.js
const repository = require('./pack.repository');
const { validateCreate, validateUpdate } = require('./pack.validator');

class PackService {
  async list(query) {
    return repository.findAll(query.location_id || null, query.include_archived === '1');
  }

  async show(id) {
    const row = await repository.findById(id);
    if (!row) {
      const err = new Error('Pack not found.');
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
      Number(body.location_id), body.name.trim(), '', Number(body.age_min),
      Number(body.age_max), Number(body.base_price), null,
      body.is_active !== undefined ? Number(body.is_active) : 1
    );

    return { id, message: 'Pack created.' };
  }

  async update(id, body) {
    const error = validateUpdate(body);
    if (error) {
      const err = new Error(error);
      err.statusCode = 422;
      throw err;
    }

    const pack = await repository.findById(id);
    if (!pack) {
      const err = new Error('Program not found.');
      err.statusCode = 404;
      throw err;
    }
    if (Number(pack.location_id) !== Number(body.location_id)) {
      const err = new Error('A program cannot be moved to another branch.');
      err.statusCode = 422;
      throw err;
    }
    await repository.updateBasic(id, {
      name: body.name.trim(),
      ageMin: Number(body.age_min),
      ageMax: Number(body.age_max),
      basePrice: Number(body.base_price),
      isActive: body.is_active !== undefined ? Number(body.is_active) : 1,
    });

    return { message: 'Pack updated.' };
  }

  async destroy(id) {
    try {
      await repository.deleteById(id);
      return { message: 'Pack deleted.' };
    } catch (err) {
      if (err.code === 'ER_ROW_IS_REFERENCED_2') {
        const error = new Error('Cannot delete: this pack is still used by groups or enrollments.');
        error.statusCode = 409;
        throw error;
      }
      throw err;
    }
  }

  async archive(id) {
    const pack = await this.show(id);
    if (pack.archived_at) return { message: 'Program is already archived.' };
    await repository.setArchived(Number(id), true);
    return { message: 'Program archived.' };
  }

  async restore(id) {
    const pack = await this.show(id);
    if (!pack.archived_at) return { message: 'Program is already active.' };
    await repository.setArchived(Number(id), false);
    return { message: 'Program unarchived.' };
  }
}

module.exports = new PackService();
