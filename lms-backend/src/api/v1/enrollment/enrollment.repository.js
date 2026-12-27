// src/api/v1/enrollment/enrollment.repository.js
const EnrollmentModel = require('../../../models/enrollment.model');
const db = require('../../../config/database');

class EnrollmentRepository {
  async validPlacement(generationId, packId, groupId, excludeEnrollmentId = null, connection = db) {
    const [rows] = await connection.execute(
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

  async place(data, previousId = null) {
    const connection = await db.getConnection();
    const fail = (message, statusCode = 409) => {
      throw Object.assign(new Error(message), { statusCode });
    };
    try {
      await connection.beginTransaction();
      // Serialize placement requests even when the first enrollment does not exist yet.
      const [students] = await connection.execute(
        'SELECT id FROM students WHERE id=? AND deleted_at IS NULL FOR UPDATE', [data.student_id]
      );
      if (!students.length) fail('Student not found.', 404);
      if (previousId !== null) {
        const [source] = await connection.execute(
          'SELECT student_id, gjenerata_id FROM enrollments WHERE id=? FOR UPDATE', [previousId]
        );
        if (!source.length || Number(source[0].student_id) !== data.student_id ||
            Number(source[0].gjenerata_id) === data.gjenerata_id) {
          fail('Invalid source enrollment.');
        }
      }
      const [existing] = await connection.execute(
        'SELECT id FROM enrollments WHERE student_id=? AND gjenerata_id=? FOR UPDATE',
        [data.student_id, data.gjenerata_id]
      );
      if (existing.length > 1) fail('Multiple enrollments exist for this student and generation.');
      const id = existing[0]?.id ?? null;
      await connection.execute('SELECT id FROM `groups` WHERE id=? FOR UPDATE', [data.group_id]);
      if (!await this.validPlacement(data.gjenerata_id, data.pack_id, data.group_id, id, connection)) {
        fail('The selected group is incompatible with this generation/program or is full.', 422);
      }
      let result;
      if (id !== null) {
        // Changing placement must preserve the original date, fees, scholarship and linked records.
        await connection.execute(
          'UPDATE enrollments SET group_id=?, pack_id=?, status=?, completed_at=? WHERE id=?',
          [data.group_id, data.pack_id, data.status, data.completed_at, id]
        );
        result = { id, created: false, message: 'Enrollment updated.' };
      } else {
        result = { id: await EnrollmentModel.create(data, connection), created: true, message: 'Enrollment created.' };
      }
      if (previousId !== null) {
        await connection.execute(
          "UPDATE enrollments SET status='completed', completed_at=COALESCE(completed_at, ?) WHERE id=? AND status='active'",
          [data.enrolled_at, previousId]
        );
      }
      await connection.commit();
      return result;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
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
