// src/api/v1/parent/parent.service.js
const repository = require('./parent.repository');
const { validateCreate, validateUpdate, validateLinkChild, validateChildren } = require('./parent.validator');

class ParentService {
  async list(query) {
    return repository.findAll(query.location_id || null);
  }

  async show(id) {
    const parent = await repository.findById(id);
    if (!parent) {
      const err = new Error('Parent not found.');
      err.statusCode = 404;
      throw err;
    }

    const children = await repository.findChildren(id);
    parent.children = children;

    return parent;
  }

  async create(body) {
    const error = validateCreate(body);
    if (error) {
      const err = new Error(error);
      err.statusCode = 422;
      throw err;
    }

    if (body.children) {
      const childrenError = validateChildren(body.children);
      if (childrenError) {
        const err = new Error(childrenError);
        err.statusCode = 422;
        throw err;
      }
    }

    const parentId = await repository.create(
      Number(body.location_id),
      body.user_id || null,
      body.first_name.trim(),
      body.last_name.trim(),
      body.phone.trim(),
      (body.email || '').trim() || null
    );

    if (body.children && Array.isArray(body.children)) {
      for (const child of body.children) {
        if (!child.student_id || !child.relation) continue;
        if (!['father', 'mother', 'guardian'].includes(child.relation)) continue;
        await repository.linkChild(parentId, Number(child.student_id), child.relation);
      }
    }

    return { id: parentId, message: 'Parent created.' };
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
      const err = new Error('Parent not found.');
      err.statusCode = 404;
      throw err;
    }

    await repository.updateById(
      id,
      Number(body.location_id),
      body.user_id || null,
      body.first_name.trim(),
      body.last_name.trim(),
      body.phone.trim(),
      (body.email || '').trim() || null
    );

    return { message: 'Parent updated.' };
  }

  async destroy(id) {
    const exists = await repository.checkExists(id);
    if (!exists) {
      const err = new Error('Parent not found.');
      err.statusCode = 404;
      throw err;
    }

    await repository.softDeleteById(id);
    return { message: 'Parent deleted.' };
  }

  async linkChild(id, body) {
    const error = validateLinkChild(body);
    if (error) {
      const err = new Error(error);
      err.statusCode = 422;
      throw err;
    }

    await repository.linkChild(id, Number(body.student_id), body.relation);
    return { message: 'Child linked to parent.' };
  }

  async unlinkChild(id, studentId) {
    await repository.unlinkChild(id, studentId);
    return { message: 'Child unlinked from parent.' };
  }
}

module.exports = new ParentService();
