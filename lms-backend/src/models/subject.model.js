// src/models/subject.model.js
const db = require('../config/database');

class SubjectModel {
  async findAll(locationId = null) {
    const sql = locationId
      ? 'SELECT * FROM subjects WHERE location_id = ? ORDER BY name ASC'
      : 'SELECT * FROM subjects ORDER BY name ASC';
    const [rows] = await db.query(sql, locationId ? [locationId] : []);
    for (const subject of rows) {
      const [tutors] = await db.execute(
        `SELECT u.id, u.name, u.email
         FROM subject_tutors st JOIN users u ON u.id = st.user_id
         WHERE st.subject_id = ? AND u.deleted_at IS NULL
         ORDER BY COALESCE(u.name, u.email)`,
        [subject.id]
      );
      subject.tutors = tutors;
    }
    return rows;
  }

  async findById(id) {
    const [rows] = await db.execute('SELECT * FROM subjects WHERE id = ?', [id]);
    const subject = rows[0] || null;
    if (subject) {
      const [tutors] = await db.execute(
        `SELECT u.id, u.name, u.email
         FROM subject_tutors st JOIN users u ON u.id = st.user_id
         WHERE st.subject_id = ? AND u.deleted_at IS NULL
         ORDER BY COALESCE(u.name, u.email)`,
        [id]
      );
      subject.tutors = tutors;
    }
    return subject;
  }

  async create(locationId, name) {
    const [result] = await db.execute('INSERT INTO subjects (location_id, name) VALUES (?, ?)', [locationId, name]);
    return result.insertId;
  }

  async checkExists(id) {
    const [rows] = await db.execute('SELECT id FROM subjects WHERE id = ?', [id]);
    return rows[0] || null;
  }

  async updateById(id, locationId, name) {
    const [result] = await db.execute('UPDATE subjects SET location_id = ?, name = ? WHERE id = ?', [locationId, name, id]);
    return result;
  }

  async deleteById(id) {
    const [result] = await db.execute('DELETE FROM subjects WHERE id = ?', [id]);
    return result;
  }
}

module.exports = new SubjectModel();
