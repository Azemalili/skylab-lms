// src/models/role.model.js
const db = require('../config/database');

class RoleModel {
  async findByName(roleName) {
    const [rows] = await db.execute('SELECT id FROM roles WHERE name = ?', [roleName]);
    return rows[0] || null;
  }
}

module.exports = new RoleModel();