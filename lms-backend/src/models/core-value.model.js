// src/models/core-value.model.js
const db = require('../config/database');

class CoreValueModel {
  async findAll({ locationId = null, subjectId = null, packId = null, level = null } = {}) {
    let sql = `
      SELECT cv.*, s.name AS subject_name, p.name AS pack_name
      FROM core_values cv
      JOIN subjects s ON s.id = cv.subject_id
      JOIN packs    p ON p.id = cv.pack_id
      WHERE cv.is_active = 1
    `;
    const params = [];

    if (locationId) {
      sql += ' AND cv.location_id = ?';
      params.push(Number(locationId));
    }

    if (subjectId) {
      sql += ' AND cv.subject_id = ?';
      params.push(Number(subjectId));
    }

    if (packId) {
      sql += ' AND cv.pack_id = ?';
      params.push(Number(packId));
    }

    if (level) {
      sql += ' AND cv.level = ?';
      params.push(Number(level));
    }

    sql += ' ORDER BY s.name ASC, cv.level ASC, cv.name ASC';

    const [rows] = await db.query(sql, params);
    return rows;
  }

  async findById(id) {
    const [rows] = await db.execute(
      `SELECT cv.*, s.name AS subject_name, p.name AS pack_name
       FROM core_values cv
       JOIN subjects s ON s.id = cv.subject_id
       JOIN packs    p ON p.id = cv.pack_id
       WHERE cv.id = ?`,
      [id]
    );
    return rows[0] || null;
  }

  async create(locationId, subjectId, packId, level, name, description, isActive) {
    const [result] = await db.execute(
      `INSERT INTO core_values (location_id, subject_id, pack_id, level, name, description, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [locationId, subjectId, packId, level, name, description, isActive]
    );
    return result.insertId;
  }

  async updateById(id, locationId, subjectId, packId, level, name, description, isActive) {
    const [result] = await db.execute(
      `UPDATE core_values
       SET location_id=?, subject_id=?, pack_id=?, level=?, name=?, description=?, is_active=?
       WHERE id = ?`,
      [locationId, subjectId, packId, level, name, description, isActive, id]
    );
    return result;
  }

  async deleteById(id) {
    const [result] = await db.execute('DELETE FROM core_values WHERE id = ?', [id]);
    return result;
  }

  async checkExists(id) {
    const [rows] = await db.execute('SELECT id FROM core_values WHERE id = ?', [id]);
    return rows[0] || null;
  }
}

module.exports = new CoreValueModel();
