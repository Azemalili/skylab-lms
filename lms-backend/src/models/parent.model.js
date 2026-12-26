// src/models/parent.model.js
const db = require('../config/database');

class ParentModel {
  async findAll(locationId = null) {
    let sql = `
      SELECT p.*, u.email AS user_email
      FROM parents p
      LEFT JOIN users u ON u.id = p.user_id
      WHERE p.deleted_at IS NULL
    `;
    const params = [];
    if (locationId) {
      sql += ' AND p.location_id = ?';
      params.push(locationId);
    }
    sql += ' ORDER BY p.last_name ASC, p.first_name ASC';
    const [rows] = await db.query(sql, params);
    return rows;
  }

  async findById(id) {
    const [rows] = await db.execute(
      `SELECT p.*, u.email AS user_email
       FROM parents p
       LEFT JOIN users u ON u.id = p.user_id
       WHERE p.id = ? AND p.deleted_at IS NULL`,
      [id]
    );
    return rows[0] || null;
  }

  async findByUserId(userId) {
    const [rows] = await db.execute(
      `SELECT p.*, u.email AS user_email
       FROM parents p
       LEFT JOIN users u ON u.id = p.user_id
       WHERE p.user_id = ? AND p.deleted_at IS NULL`,
      [userId]
    );
    return rows[0] || null;
  }

  async findChildren(parentId) {
    const [rows] = await db.execute(
      `SELECT s.id, s.first_name, s.last_name, ps.relation
       FROM parent_student ps
       JOIN students s ON s.id = ps.student_id
       WHERE ps.parent_id = ? AND s.deleted_at IS NULL`,
      [parentId]
    );
    return rows;
  }

  async create(locationId, userId, firstName, lastName, phone, email) {
    const [result] = await db.execute(
      'INSERT INTO parents (location_id, user_id, first_name, last_name, phone, email) VALUES (?, ?, ?, ?, ?, ?)',
      [locationId, userId, firstName, lastName, phone, email]
    );
    return result.insertId;
  }

  async checkExists(id) {
    const [rows] = await db.execute(
      'SELECT id FROM parents WHERE id = ? AND deleted_at IS NULL',
      [id]
    );
    return rows[0] || null;
  }

  async updateById(id, locationId, userId, firstName, lastName, phone, email) {
    const [result] = await db.execute(
      'UPDATE parents SET location_id=?, user_id=?, first_name=?, last_name=?, phone=?, email=? WHERE id = ?',
      [locationId, userId, firstName, lastName, phone, email, id]
    );
    return result;
  }

  async softDeleteById(id) {
    const [result] = await db.execute('UPDATE parents SET deleted_at = NOW() WHERE id = ?', [id]);
    return result;
  }
}

module.exports = new ParentModel();
