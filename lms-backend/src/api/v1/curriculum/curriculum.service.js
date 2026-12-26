// src/api/v1/curriculum/curriculum.service.js
const repository = require('./curriculum.repository');
const { validateCreate, validateUnlock } = require('./curriculum.validator');

class CurriculumService {
  async list(query) {
    return repository.findAll({
      locationId: query.location_id || null,
      packId: query.pack_id || null,
      subjectId: query.subject_id || null,
      level: query.level || null,
    });
  }

  async create(body, user) {
    const error = validateCreate(body);
    if (error) {
      const err = new Error(error);
      err.statusCode = 422;
      throw err;
    }

    const id = await repository.create(
      body.location_id,
      body.pack_id,
      body.subject_id || null,
      body.level || 1,
      body.order_index || 1,
      body.title,
      body.description || null,
      body.file_path || null,
      user.id
    );

    return { id, message: 'Lesson created.' };
  }

  async show(id) {
    const lesson = await repository.findById(id);
    if (!lesson) {
      const err = new Error('Lesson not found.');
      err.statusCode = 404;
      throw err;
    }
    return lesson;
  }

  async update(id, body) {
    const exists = await repository.checkExists(id);
    if (!exists) {
      const err = new Error('Lesson not found.');
      err.statusCode = 404;
      throw err;
    }

    const fields = {};
    for (const col of ['pack_id', 'subject_id', 'level', 'order_index', 'title', 'description', 'file_path']) {
      if (body.hasOwnProperty(col)) {
        fields[col] = body[col];
      }
    }

    if (Object.keys(fields).length === 0) {
      const err = new Error('No fields to update.');
      err.statusCode = 422;
      throw err;
    }

    await repository.update(id, fields);
    return { message: 'Lesson updated.' };
  }

  async destroy(id) {
    const exists = await repository.checkExists(id);
    if (!exists) {
      const err = new Error('Lesson not found.');
      err.statusCode = 404;
      throw err;
    }

    await repository.deleteById(id);
    return { message: 'Lesson deleted.' };
  }

  async unlock(curriculumId, body, user) {
    const error = validateUnlock(body);
    if (error) {
      const err = new Error(error);
      err.statusCode = 422;
      throw err;
    }

    const groupId = body.group_id;

    const lesson = await repository.checkExists(curriculumId);
    if (!lesson) {
      const err = new Error('Lesson not found.');
      err.statusCode = 404;
      throw err;
    }

    const roles = user.roles.map((r) => r.role);
    if (roles.includes('teacher')) {
      const owns = await repository.checkTeacherOwnsGroup(groupId, user.id);
      if (!owns) {
        const err = new Error('You do not teach this group.');
        err.statusCode = 403;
        throw err;
      }
    }

    const alreadyUnlocked = await repository.findUnlock(curriculumId, groupId);
    if (alreadyUnlocked) {
      const err = new Error('Lesson is already unlocked for this group.');
      err.statusCode = 422;
      throw err;
    }

    await repository.createUnlock(curriculumId, groupId, user.id);
    return { message: 'Lesson unlocked for group. 🔓' };
  }

  async lock(curriculumId, groupId, user) {
    const roles = user.roles.map((r) => r.role);
    if (roles.includes('teacher')) {
      const owns = await repository.checkTeacherOwnsGroup(groupId, user.id);
      if (!owns) {
        const err = new Error('You do not teach this group.');
        err.statusCode = 403;
        throw err;
      }
    }

    const result = await repository.deleteUnlock(curriculumId, groupId);

    if (result.affectedRows === 0) {
      const err = new Error('Lesson was not unlocked for this group.');
      err.statusCode = 422;
      throw err;
    }

    return { message: 'Lesson locked for group. 🔒' };
  }

  async forGroup(groupId) {
    const group = await repository.findGroupById(groupId);
    if (!group) {
      const err = new Error('Group not found.');
      err.statusCode = 404;
      throw err;
    }

    const lessons = await repository.findCurriculumForGroup(groupId, group.pack_id);

    return {
      group,
      lessons,
    };
  }
}

module.exports = new CurriculumService();
