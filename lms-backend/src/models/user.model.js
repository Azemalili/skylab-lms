// src/models/user.model.js
const db = require('../config/database');

class UserModel {
  async findByEmail(email) {
    const [rows] = await db.execute(
      'SELECT id, name, email, password, is_active, deleted_at FROM users WHERE email = ?',
      [email]
    );
    return rows[0] || null;
  }

  async findById(userId) {
    const [rows] = await db.execute(
      'SELECT id, name, email, password, is_active, deleted_at FROM users WHERE id = ?',
      [userId]
    );
    return rows[0] || null;
  }

  async updateProfile(userId, firstName, lastName) {
    const fullName = `${firstName} ${lastName}`;
    await db.execute('UPDATE users SET name = ? WHERE id = ?', [fullName, userId]);
    await db.execute(
      'UPDATE students SET first_name = ?, last_name = ? WHERE user_id = ? AND deleted_at IS NULL',
      [firstName, lastName, userId]
    );
    await db.execute(
      'UPDATE parents SET first_name = ?, last_name = ? WHERE user_id = ? AND deleted_at IS NULL',
      [firstName, lastName, userId]
    );
    return { name: fullName, first_name: firstName, last_name: lastName };
  }

  async updatePassword(userId, hashedPassword) {
    return db.execute('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, userId]);
  }

  async updateLastLogin(userId) {
    await db.execute('UPDATE users SET last_login_at = NOW() WHERE id = ?', [userId]);
  }

  async findUserRoles(userId) {
    const [rows] = await db.execute(
      `SELECT r.name as role, ur.location_id
       FROM user_roles ur
       JOIN roles r ON r.id = ur.role_id
       WHERE ur.user_id = ?`,
      [userId]
    );
    return rows;
  }

  async createUser(email, password, isActive, invitationToken, name = null) {
    const [result] = await db.execute(
      `INSERT INTO users (name, email, password, is_active, invitation_token, invitation_sent_at)
       VALUES (?, ?, ?, ?, ?, NOW())`,
      [name, email, password, isActive, invitationToken]
    );
    return result.insertId;
  }

  async renewInvitation(userId, invitationToken, name) {
    await db.execute(
      `UPDATE users
       SET name = ?, password = '', is_active = 0, deleted_at = NULL,
           invitation_token = ?, invitation_sent_at = NOW()
       WHERE id = ?`,
      [name, invitationToken, userId]
    );
  }

  async findByInvitationToken(token) {
    const [rows] = await db.execute(
      `SELECT id FROM users
       WHERE invitation_token = ?
         AND invitation_sent_at >= DATE_SUB(NOW(), INTERVAL 48 HOUR)
         AND is_active = 0`,
      [token]
    );
    return rows[0] || null;
  }

  async activateUser(userId, hashedPassword) {
    await db.execute(
      `UPDATE users SET password = ?, is_active = 1, invitation_token = NULL, invitation_sent_at = NULL
       WHERE id = ?`,
      [hashedPassword, userId]
    );
  }
}

module.exports = new UserModel();
