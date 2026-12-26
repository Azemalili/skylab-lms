// src/models/location.model.js
const db = require('../config/database');

class LocationModel {
  async findAll(locationId = null) {
    const sql = locationId
      ? 'SELECT * FROM locations WHERE id = ? ORDER BY id DESC'
      : 'SELECT * FROM locations ORDER BY id DESC';
    const [rows] = await db.query(sql, locationId ? [locationId] : []);
    return rows;
  }

  async findById(id) {
    const [rows] = await db.execute('SELECT * FROM locations WHERE id = ?', [id]);
    return rows[0] || null;
  }

  async create(name, address, phone, isActive) {
    const [result] = await db.execute(
      'INSERT INTO locations (name, address, phone, is_active) VALUES (?, ?, ?, ?)',
      [name, address, phone, isActive]
    );
    await db.execute(
      `INSERT INTO soft_skill_categories (location_id, name, description, is_active)
       VALUES (?, 'General', 'Default category for this branch.', 1)`,
      [result.insertId]
    );
    return result.insertId;
  }

  async updateById(id, name, address, phone, isActive) {
    const [result] = await db.execute(
      'UPDATE locations SET name=?, address=?, phone=?, is_active=? WHERE id=?',
      [name, address, phone, isActive, id]
    );
    return result;
  }

  async deleteById(id) {
    const [result] = await db.execute('DELETE FROM locations WHERE id = ?', [id]);
    return result;
  }
}

module.exports = new LocationModel();
