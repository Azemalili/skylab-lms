// src/api/v1/group/group.service.js
const repository = require('./group.repository');
const { validateCreate, validateUpdate } = require('./group.validator');

class GroupService {
  async list(query) {
    return repository.findAll(query.location_id || null);
  }

  async show(id) {
    const row = await repository.findById(id);
    if (!row) {
      const err = new Error('Group not found.');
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
      Number(body.gjenerata_id),
      Number(body.pack_id),
      Number(body.location_id),
      body.name.trim(),
      body.max_students !== undefined ? Number(body.max_students) : 10,
      (body.schedule || '').trim() || null,
      body.is_active !== undefined ? Number(body.is_active) : 1
    );

    return { id, message: 'Group created.' };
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
      Number(body.gjenerata_id),
      Number(body.pack_id),
      Number(body.location_id),
      body.name.trim(),
      body.max_students !== undefined ? Number(body.max_students) : 10,
      (body.schedule || '').trim() || null,
      body.is_active !== undefined ? Number(body.is_active) : 1
    );

    return { message: 'Group updated.' };
  }

  async destroy(id) {
    try {
      await repository.deleteById(id);
      return { message: 'Group deleted.' };
    } catch (err) {
      if (err.code === 'ER_ROW_IS_REFERENCED_2') {
        const error = new Error('Cannot delete: this group still has enrollments or attendance records.');
        error.statusCode = 409;
        throw error;
      }
      throw err;
    }
  }
}

module.exports = new GroupService();
