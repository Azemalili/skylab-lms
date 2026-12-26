// src/models/pack.model.js
const db = require('../config/database');

class PackModel {
  async findAll(locationId = null, includeArchived = false) {
    const sql = locationId
      ? `SELECT * FROM packs WHERE location_id = ?${includeArchived ? '' : ' AND archived_at IS NULL'} ORDER BY id DESC`
      : `SELECT * FROM packs${includeArchived ? '' : ' WHERE archived_at IS NULL'} ORDER BY id DESC`;
    const [rows] = await db.query(sql, locationId ? [locationId] : []);
    return rows;
  }

  async findById(id) {
    const [rows] = await db.execute('SELECT * FROM packs WHERE id = ?', [id]);
    return rows[0] || null;
  }

  async create(locationId, name, track, ageMin, ageMax, basePrice, description, isActive) {
    const [result] = await db.execute(
      'INSERT INTO packs (location_id, name, track, age_min, age_max, base_price, description, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [locationId, name, track, ageMin, ageMax, basePrice, description, isActive]
    );
    return result.insertId;
  }

  async updateById(id, locationId, name, track, ageMin, ageMax, basePrice, description, isActive) {
    const [result] = await db.execute(
      'UPDATE packs SET location_id=?, name=?, track=?, age_min=?, age_max=?, base_price=?, description=?, is_active=? WHERE id=?',
      [locationId, name, track, ageMin, ageMax, basePrice, description, isActive, id]
    );
    return result;
  }

  async deleteById(id) {
    const [result] = await db.execute('DELETE FROM packs WHERE id = ?', [id]);
    return result;
  }

  async setArchived(id, archived) {
    const [result] = await db.execute(
      `UPDATE packs SET archived_at = ${archived ? 'CURRENT_TIMESTAMP' : 'NULL'}, is_active = ? WHERE id = ?`,
      [archived ? 0 : 1, id]
    );
    return result;
  }
}

module.exports = new PackModel();
