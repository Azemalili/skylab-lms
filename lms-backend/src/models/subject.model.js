// src/models/subject.model.js
const db = require('../config/database');

class SubjectModel {
  async tutors(id) {
    const [rows] = await db.execute(
      `SELECT DISTINCT u.id, u.name, u.email, COALESCE(u.name, u.email) AS sort_name
       FROM subject_tutors st
       JOIN subjects s ON s.id = st.subject_id
       JOIN users u ON u.id = st.user_id AND u.is_active = 1 AND u.deleted_at IS NULL
       JOIN user_roles ur ON ur.user_id = u.id AND ur.location_id = s.location_id
       JOIN roles r ON r.id = ur.role_id AND r.name = 'teacher'
       WHERE st.subject_id = ?
       ORDER BY sort_name`, [id]
    );
    return rows.map(({ id, name, email }) => ({ id, name, email }));
  }

  async findAll(locationId = null) {
    const sql = locationId
      ? 'SELECT * FROM subjects WHERE location_id = ? ORDER BY name ASC'
      : 'SELECT * FROM subjects ORDER BY name ASC';
    const [rows] = await db.query(sql, locationId ? [locationId] : []);
    for (const subject of rows) {
      subject.tutors = await this.tutors(subject.id);
    }
    return rows;
  }

  async findById(id) {
    const [rows] = await db.execute('SELECT * FROM subjects WHERE id = ?', [id]);
    const subject = rows[0] || null;
    if (subject) {
      subject.tutors = await this.tutors(subject.id);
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
