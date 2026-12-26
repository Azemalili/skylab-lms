// src/api/v1/attendance/attendance.repository.js
const AttendanceModel = require('../../../models/attendance.model');

class AttendanceRepository {
  async findSetup(locationId, teacherId) {
    return AttendanceModel.findSetup(locationId, teacherId);
  }

  async hasTeacherAssignment(teacherId, groupId, subjectId) {
    return AttendanceModel.hasTeacherAssignment(teacherId, groupId, subjectId);
  }

  async findAll(filters) {
    return AttendanceModel.findAll(filters);
  }

  async upsertMany(records, teacherId) {
    for (const r of records) {
      await AttendanceModel.upsert(
        r.student_id,
        r.group_id,
        r.subject_id,
        teacherId,
        r.date,
        r.status,
        (r.notes || '').trim() || null
      );
    }
  }

  async findById(id) {
    return AttendanceModel.findById(id);
  }

  async updateById(id, status, notes) {
    return AttendanceModel.updateById(id, status, (notes || '').trim() || null);
  }

  async deleteById(id) {
    return AttendanceModel.deleteById(id);
  }
}

module.exports = new AttendanceRepository();
