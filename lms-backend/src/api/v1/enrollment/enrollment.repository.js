// src/api/v1/enrollment/enrollment.repository.js
const EnrollmentModel = require('../../../models/enrollment.model');
const db = require('../../../config/database');

class EnrollmentRepository {
  async validPlacement(generationId, packId, groupId, excludeEnrollmentId = null) {
    const [rows] = await db.execute(
      `SELECT g.id FROM \`groups\` g
       JOIN generation_programs gp
         ON gp.gjenerata_id = g.gjenerata_id AND gp.pack_id = g.pack_id
       WHERE g.id = ? AND g.gjenerata_id = ? AND g.pack_id = ? AND g.is_active = 1
         AND (
           SELECT COUNT(*) FROM enrollments e
           WHERE e.group_id = g.id AND e.status = 'active'
             AND (? IS NULL OR e.id <> ?)
         ) < g.max_students`,
      [groupId, generationId, packId, excludeEnrollmentId, excludeEnrollmentId]
    );
    return Boolean(rows[0]);
  }

  async findAll(locationId) {
    return EnrollmentModel.findAll(locationId);
  }

  async findById(id) {
    return EnrollmentModel.findById(id);
  }

  async checkActiveEnrollment(studentId, groupId, excludeEnrollmentId = null) {
    return EnrollmentModel.checkActiveEnrollment(studentId, groupId, excludeEnrollmentId);
  }

  async create(data) {
    return EnrollmentModel.create(data);
  }

  async checkExists(id) {
    return EnrollmentModel.checkExists(id);
  }

  async updateById(id, data) {
    return EnrollmentModel.updateById(id, data);
  }

  async deleteById(id) {
    return EnrollmentModel.deleteById(id);
  }
}

module.exports = new EnrollmentRepository();
