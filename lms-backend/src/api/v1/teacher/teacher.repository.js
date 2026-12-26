// src/api/v1/teacher/teacher.repository.js
const TeacherModel = require('../../../models/teacher.model');

class TeacherRepository {
  async findAll(locationId) {
    return TeacherModel.findAll(locationId);
  }

  async findById(id) {
    return TeacherModel.findById(id);
  }

  async findAssignments(id) {
    return TeacherModel.findAssignments(id);
  }

  async checkTeacherExists(id) {
    return TeacherModel.checkTeacherExists(id);
  }

  async assignToGroup(userId, groupId, subjectId) {
    return TeacherModel.assignToGroup(userId, groupId, subjectId);
  }

  async checkAssignmentExists(assignmentId, userId) {
    return TeacherModel.checkAssignmentExists(assignmentId, userId);
  }

  async unassignFromGroup(assignmentId) {
    return TeacherModel.unassignFromGroup(assignmentId);
  }

  async findAttendance(teacherId) {
    return TeacherModel.findAttendance(teacherId);
  }
}

module.exports = new TeacherRepository();
