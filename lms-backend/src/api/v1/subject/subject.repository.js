// src/api/v1/subject/subject.repository.js
const SubjectModel = require('../../../models/subject.model');
const db = require('../../../config/database');

class SubjectRepository {
  async tutors(id) {
    return SubjectModel.tutors(id);
  }

  async changeTutor(id, tutorId, assigned) {
    if (!assigned) {
      await db.execute('DELETE FROM subject_tutors WHERE subject_id = ? AND user_id = ?', [id, tutorId]);
      return;
    }
    const [result] = await db.execute(
      `INSERT INTO subject_tutors (subject_id, user_id)
       SELECT s.id, u.id FROM subjects s
       JOIN user_roles ur ON ur.location_id = s.location_id
       JOIN roles r ON r.id = ur.role_id AND r.name = 'teacher'
       JOIN users u ON u.id = ur.user_id AND u.is_active = 1 AND u.deleted_at IS NULL
       WHERE s.id = ? AND u.id = ?
       ON DUPLICATE KEY UPDATE user_id = subject_tutors.user_id`, [id, tutorId]
    );
    if (!result.affectedRows && !(await this.tutors(id)).some(t => Number(t.id) === tutorId)) {
      throw Object.assign(new Error('Ky mësimdhënës nuk është aktiv në degën e lëndës.'), { statusCode: 422 });
    }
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
