const repository = require('./group-template.repository');

function error(message, statusCode) {
  return Object.assign(new Error(message), { statusCode });
}

function payload(body) {
  if (!body.location_id || !body.name?.trim()) {
    throw error('location_id and name are required.', 422);
  }
  const maxStudents = Number(body.max_students);
  if (!Number.isInteger(maxStudents) || maxStudents <= 0) {
    throw error('max_students must be a positive integer.', 422);
  }
  const packId = body.pack_id === '' || body.pack_id === null || body.pack_id === undefined
    ? null
    : Number(body.pack_id);
  if (packId !== null && (!Number.isInteger(packId) || packId <= 0)) {
    throw error('The selected program is invalid.', 422);
  }
  const monthPattern = /^\d{4}-(0[1-9]|1[0-2])$/;
  if (!monthPattern.test(body.active_from_month || '') || !monthPattern.test(body.active_to_month || '')) {
    throw error('Active start month and end month are required.', 422);
  }
  if (body.active_to_month < body.active_from_month) {
    throw error('Active end month cannot be earlier than the start month.', 422);
  }
  if (!Array.isArray(body.schedule_days) || body.schedule_days.length === 0) {
    throw error('At least one schedule day with a start and end time is required.', 422);
  }
  const allowedDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const usedDays = new Set();
  const scheduleDays = body.schedule_days.map((item) => {
    const day = item.day;
    const startTime = item.start_time || item.time;
    const endTime = item.end_time;
    const validTime = /^([01]\d|2[0-3]):[0-5]\d$/;
    if (!allowedDays.includes(day) || !validTime.test(startTime || '') || !validTime.test(endTime || '')) {
      throw error('Every schedule entry requires a valid day, start time, and end time.', 422);
    }
    if (endTime <= startTime) {
      throw error('Session end time must be later than its start time.', 422);
    }
    if (usedDays.has(day)) throw error('Each schedule day can be selected only once.', 422);
    usedDays.add(day);
    return { day, start_time: startTime, end_time: endTime };
  });
  if (!Array.isArray(body.subjects) || body.subjects.length === 0) {
    throw error('At least one subject and tutor is required.', 422);
  }
  const subjectIds = new Set();
  const subjects = body.subjects.map((item) => {
    const subjectId = Number(item.subject_id);
    const tutorId = Number(item.tutor_user_id);
    if (!Number.isInteger(subjectId) || subjectId <= 0 || !Number.isInteger(tutorId) || tutorId <= 0) {
      throw error('Every subject requires an eligible tutor.', 422);
    }
    if (subjectIds.has(subjectId)) throw error('A subject can appear only once in a group.', 422);
    subjectIds.add(subjectId);
    return { subject_id: subjectId, tutor_user_id: tutorId };
  });
  return {
    location_id: Number(body.location_id),
    pack_id: packId,
    name: body.name.trim(),
    schedule_days: scheduleDays,
    schedule: scheduleDays.map((item) => `${item.day} ${item.start_time}–${item.end_time}`).join(', '),
    max_students: maxStudents,
    is_active: body.is_active === undefined ? 1 : Number(Boolean(Number(body.is_active))),
    active_from_month: body.active_from_month,
    active_to_month: body.active_to_month,
    subjects,
  };
}

class GroupTemplateService {
  list(query) { return repository.findAll(Number(query.location_id), query.include_archived === '1'); }

  async show(id) {
    const row = await repository.findById(Number(id));
    if (!row) throw error('Group template not found.', 404);
    return row;
  }

  async details(id) {
    const row = await this.show(id);
    return { ...row, generations: await repository.findGenerations(row.id) };
  }

  async create(body) {
    try {
      const data = payload(body);
      if (data.pack_id && !await repository.isActiveProgram(data.pack_id, data.location_id)) {
        throw error('The selected program must be active and belong to this branch.', 422);
      }
      return { id: await repository.create(data), message: 'Group created.' };
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') throw error('A group with this name already exists in the branch.', 409);
      throw err;
    }
  }

  async update(id, body) {
    const current = await this.show(id);
    if (Number(current.location_id) !== Number(body.location_id)) {
      throw error('A group cannot be moved to another branch.', 422);
    }
    try {
      const data = payload(body);
      const programChanged = Number(current.pack_id || 0) !== Number(data.pack_id || 0);
      if (programChanged && data.pack_id && !await repository.isActiveProgram(data.pack_id, data.location_id)) {
        throw error('The selected program must be active and belong to this branch.', 422);
      }
      await repository.update(Number(id), data);
      return { message: 'Group updated.' };
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') throw error('A group with this name already exists in the branch.', 409);
      throw err;
    }
  }

  async destroy(id) {
    const current = await this.show(id);
    if (current.pack_id) throw error('This group is assigned to a program and cannot be removed.', 409);
    await repository.remove(Number(id));
    return { message: 'Group removed.' };
  }

  async archive(id) {
    const current = await this.show(id);
    if (current.archived_at) return { message: 'Group is already archived.' };
    await repository.setArchived(Number(id), true);
    return { message: 'Group archived.' };
  }

  async restore(id) {
    const current = await this.show(id);
    if (!current.archived_at) return { message: 'Group is already active.' };
    await repository.setArchived(Number(id), false);
    return { message: 'Group unarchived.' };
  }
}

module.exports = new GroupTemplateService();
