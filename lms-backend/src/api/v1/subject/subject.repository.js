// src/api/v1/subject/subject.repository.js
const SubjectModel = require('../../../models/subject.model');
const db = require('../../../config/database');

class SubjectRepository {
  async tutors(id) {
    const [rows] = await db.execute(
      `SELECT u.id, u.name, u.email
       FROM subject_tutors st
       JOIN users u ON u.id = st.user_id
       WHERE st.subject_id = ? AND u.deleted_at IS NULL
       ORDER BY COALESCE(u.name, u.email)`,
      [id]
    );
    return rows;
  }

  async saveTutors(id, tutorIds) {
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      await connection.execute('DELETE FROM subject_tutors WHERE subject_id = ?', [id]);
      for (const tutorId of tutorIds) {
        const [result] = await connection.execute(
          `INSERT INTO subject_tutors (subject_id, user_id)
           SELECT s.id, u.id
           FROM subjects s
           JOIN user_roles ur ON ur.location_id = s.location_id
           JOIN roles r ON r.id = ur.role_id AND r.name = 'teacher'
           JOIN users u ON u.id = ur.user_id
             AND u.is_active = 1 AND u.deleted_at IS NULL
           WHERE s.id = ? AND u.id = ?`,
          [id, tutorId]
        );
        if (!result.affectedRows) {
          const error = new Error('Every selected tutor must be an active teacher in the subject branch.');
          error.statusCode = 422;
          throw error;
        }
      }
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  async findAll(locationId) {
    return SubjectModel.findAll(locationId);
  }

  async findById(id) {
    return SubjectModel.findById(id);
  }

  async create(locationId, name) {
    return SubjectModel.create(locationId, name);
  }

  async checkExists(id) {
    return SubjectModel.checkExists(id);
  }

  async updateById(id, locationId, name) {
    return SubjectModel.updateById(id, locationId, name);
  }

  async deleteById(id) {
    return SubjectModel.deleteById(id);
  }
}

module.exports = new SubjectRepository();
