// src/models/generation.model.js
const db = require('../config/database');

class GenerationModel {
  async findAll(locationId = null) {
    const sql = locationId
      ? 'SELECT * FROM gjenerata WHERE location_id = ? ORDER BY number DESC'
      : 'SELECT * FROM gjenerata ORDER BY number DESC';
    const [rows] = await db.query(sql, locationId ? [locationId] : []);
    return rows;
  }

  async findById(id) {
    const [rows] = await db.execute('SELECT * FROM gjenerata WHERE id = ?', [id]);
    return rows[0] || null;
  }

  async create(locationId, name, number, startDate, endDate, isActive) {
    const [result] = await db.execute(
      'INSERT INTO gjenerata (location_id, name, number, start_date, end_date, is_active) VALUES (?, ?, ?, ?, ?, ?)',
      [locationId, name, number, startDate, endDate, isActive]
    );
    return result.insertId;
  }

  async updateById(id, locationId, name, number, startDate, endDate, isActive) {
    const [result] = await db.execute(
      'UPDATE gjenerata SET location_id=?, name=?, number=?, start_date=?, end_date=?, is_active=? WHERE id=?',
      [locationId, name, number, startDate, endDate, isActive, id]
    );
    return result;
  }

  async deleteById(id) {
    const [result] = await db.execute('DELETE FROM gjenerata WHERE id = ?', [id]);
    return result;
  }
}

module.exports = new GenerationModel();
