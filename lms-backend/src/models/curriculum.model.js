// src/models/curriculum.model.js
const db = require('../config/database');

class CurriculumModel {
  async findAll({ locationId = null, packId = null, subjectId = null, level = null } = {}) {
    let sql = `
      SELECT c.*,
             u.name AS created_by_name,
             s.name AS subject_name,
             p.name AS pack_name
      FROM curriculum c
      LEFT JOIN users    u ON u.id = c.created_by
      LEFT JOIN subjects s ON s.id = c.subject_id
      LEFT JOIN packs    p ON p.id = c.pack_id
      WHERE 1=1
    `;
    const params = [];

    if (locationId) {
      sql += ' AND c.location_id = ?';
      params.push(Number(locationId));
    }

    if (packId) {
      sql += ' AND c.pack_id = ?';
      params.push(Number(packId));
    }

    if (subjectId) {
      sql += ' AND c.subject_id = ?';
      params.push(Number(subjectId));
    }

    if (level) {
      sql += ' AND c.level = ?';
      params.push(Number(level));
    }

    sql += ' ORDER BY c.level ASC, c.order_index ASC';

    const [rows] = await db.query(sql, params);
    return rows;
  }

  async create(locationId, packId, subjectId, level, orderIndex, title, description, filePath, createdBy) {
    const [result] = await db.execute(
      `INSERT INTO curriculum
         (location_id, pack_id, subject_id, level, order_index, title, description, file_path, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [locationId, packId, subjectId, level, orderIndex, title, description, filePath, createdBy]
    );
    return result.insertId;
  }

  async findById(id) {
    const [rows] = await db.execute(
      `SELECT c.*,
              u.name AS created_by_name,
              s.name AS subject_name,
              p.name AS pack_name
       FROM curriculum c
       LEFT JOIN users    u ON u.id = c.created_by
       LEFT JOIN subjects s ON s.id = c.subject_id
       LEFT JOIN packs    p ON p.id = c.pack_id
       WHERE c.id = ?`,
      [id]
    );
    return rows[0] || null;
  }

  async checkExists(id) {
    const [rows] = await db.execute('SELECT id FROM curriculum WHERE id = ?', [id]);
    return rows[0] || null;
  }

  async update(id, fields) {
    const columns = [];
    const values = [];

    for (const [key, value] of Object.entries(fields)) {
      columns.push(`${key} = ?`);
      values.push(value);
    }

    if (columns.length === 0) return null;

    values.push(id);

    const sql = `UPDATE curriculum SET ${columns.join(', ')}, updated_at = NOW() WHERE id = ?`;
    const [result] = await db.execute(sql, values);
    return result;
  }

  async deleteById(id) {
    const [result] = await db.execute('DELETE FROM curriculum WHERE id = ?', [id]);
    return result;
  }
}

module.exports = new CurriculumModel();
