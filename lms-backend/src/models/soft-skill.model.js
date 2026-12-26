// src/models/soft-skill.model.js
const db = require('../config/database');

class SoftSkillModel {
  async findAll(locationId = null) {
    const sql = locationId
      ? 'SELECT * FROM soft_skills WHERE is_active = 1 AND location_id = ? ORDER BY name ASC'
      : 'SELECT * FROM soft_skills WHERE is_active = 1 ORDER BY name ASC';
    const [rows] = await db.query(sql, locationId ? [locationId] : []);
    return rows;
  }

  async findById(id) {
    const [rows] = await db.execute('SELECT * FROM soft_skills WHERE id = ?', [id]);
    return rows[0] || null;
  }

  async create(locationId, name, description, isActive) {
    const [result] = await db.execute(
      `INSERT INTO soft_skills (location_id, category_id, name, description, is_active)
       SELECT ?, c.id, ?, ?, ?
       FROM soft_skill_categories c
       WHERE c.location_id = ? AND c.name = 'General'
       LIMIT 1`,
      [locationId, name, description, isActive, locationId]
    );
    return result.insertId;
  }

  async checkExists(id) {
    const [rows] = await db.execute('SELECT id FROM soft_skills WHERE id = ?', [id]);
    return rows[0] || null;
  }

  async updateById(id, locationId, name, description, isActive) {
    const [result] = await db.execute(
      'UPDATE soft_skills SET location_id=?, name=?, description=?, is_active=? WHERE id=?',
      [locationId, name, description, isActive, id]
    );
    return result;
  }

  async deleteById(id) {
    const [result] = await db.execute('DELETE FROM soft_skills WHERE id = ?', [id]);
    return result;
  }
}

module.exports = new SoftSkillModel();
