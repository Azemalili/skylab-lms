// src/api/v1/teacher/teacher.service.js
const repository = require('./teacher.repository');
const { validateAssign } = require('./teacher.validator');

class TeacherService {
  async list(query) {
    return repository.findAll(query.location_id || null);
  }

  async show(id) {
    const teacher = await repository.findById(id);
    if (!teacher) {
      const err = new Error('Teacher not found.');
      err.statusCode = 404;
      throw err;
    }

    const assignments = await repository.findAssignments(id);
    teacher.assignments = assignments;

    return teacher;
  }

  async assign(id, body) {
    const error = validateAssign(body);
    if (error) {
      const err = new Error(error);
      err.statusCode = 422;
      throw err;
    }

    const teacherExists = await repository.checkTeacherExists(id);
    if (!teacherExists) {
      const err = new Error('Teacher not found.');
      err.statusCode = 404;
      throw err;
    }

    await repository.assignToGroup(id, Number(body.group_id), Number(body.subject_id));
    return { message: 'Teacher assigned to group.' };
  }

  async unassign(id, assignmentId) {
    const assignmentExists = await repository.checkAssignmentExists(assignmentId, id);
    if (!assignmentExists) {
      const err = new Error('Assignment not found.');
      err.statusCode = 404;
      throw err;
    }

    await repository.unassignFromGroup(assignmentId);
    return { message: 'Teacher unassigned from group.' };
  }

  async attendance(id) {
    return repository.findAttendance(id);
  }
}

module.exports = new TeacherService();
