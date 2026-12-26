// src/models/user-role.model.js
const db = require('../config/database');

class UserRoleModel {
  async create(userId, roleId, locationId) {
    const [result] = await db.execute(
      'INSERT INTO user_roles (user_id, role_id, location_id) VALUES (?, ?, ?)',
      [userId, roleId, locationId]
    );
    return result;
  }
}

module.exports = new UserRoleModel();