const db = require('../../../config/database');

class UserRepository {
  async findAll(locationId) {
    const [rows] = await db.execute(
      `SELECT u.id, u.name, u.email, u.is_active, u.last_login_at,
              ur.id AS assignment_id, r.name AS role, ur.location_id
       FROM users u
       JOIN user_roles ur ON ur.user_id = u.id
       JOIN roles r ON r.id = ur.role_id
       WHERE ur.location_id = ? AND u.deleted_at IS NULL
       ORDER BY u.name ASC, u.email ASC, r.name ASC`,
      [locationId]
    );
    return rows;
  }

  async findById(userId, locationId) {
    const [rows] = await db.execute(
      `SELECT u.id, u.name, u.email, u.is_active, u.last_login_at,
              ur.id AS assignment_id, r.name AS role, ur.location_id
       FROM users u
       JOIN user_roles ur ON ur.user_id = u.id
       JOIN roles r ON r.id = ur.role_id
       WHERE u.id = ? AND ur.location_id = ? AND u.deleted_at IS NULL
       ORDER BY r.name ASC`,
      [userId, locationId]
    );
    return rows;
  }

  async findRole(roleName) {
    const [rows] = await db.execute('SELECT id, name FROM roles WHERE name = ?', [roleName]);
    return rows[0] || null;
  }

  async findAssignment(assignmentId, userId) {
    const [rows] = await db.execute(
      `SELECT ur.id, ur.user_id, ur.role_id, ur.location_id, r.name AS role
       FROM user_roles ur JOIN roles r ON r.id = ur.role_id
       WHERE ur.id = ? AND ur.user_id = ?`,
      [assignmentId, userId]
    );
    return rows[0] || null;
  }

  async findDuplicate(userId, roleId, locationId, excludeId = null) {
    let sql = 'SELECT id FROM user_roles WHERE user_id = ? AND role_id = ? AND location_id = ?';
    const params = [userId, roleId, locationId];
    if (excludeId) {
      sql += ' AND id <> ?';
      params.push(excludeId);
    }
    const [rows] = await db.execute(sql, params);
    return rows[0] || null;
  }

  async countBranchAdmins(locationId) {
    const [rows] = await db.execute(
      `SELECT COUNT(*) AS total FROM user_roles ur
       JOIN roles r ON r.id = ur.role_id
       JOIN users u ON u.id = ur.user_id
       WHERE ur.location_id = ? AND r.name = 'admin'
         AND u.is_active = 1 AND u.deleted_at IS NULL`,
      [locationId]
    );
    return Number(rows[0].total);
  }

  async createAssignment(userId, roleId, locationId) {
    const [result] = await db.execute(
      'INSERT INTO user_roles (user_id, role_id, location_id) VALUES (?, ?, ?)',
      [userId, roleId, locationId]
    );
    return result.insertId;
  }

  async ensureParentProfile(userId, locationId) {
    await db.execute(
      'UPDATE parents SET deleted_at = NULL WHERE user_id = ? AND location_id = ?',
      [userId, locationId]
    );
    await db.execute(
      `INSERT INTO parents (location_id, user_id, first_name, last_name, phone, email)
       SELECT ?, u.id,
              COALESCE(NULLIF(SUBSTRING_INDEX(TRIM(u.name), ' ', 1), ''), SUBSTRING_INDEX(u.email, '@', 1)),
              CASE WHEN TRIM(COALESCE(u.name, '')) LIKE '% %'
                   THEN TRIM(SUBSTRING(TRIM(u.name), LOCATE(' ', TRIM(u.name)) + 1)) ELSE '' END,
              '', u.email
       FROM users u
       WHERE u.id = ? AND u.deleted_at IS NULL
         AND NOT EXISTS (
           SELECT 1 FROM parents p
           WHERE p.user_id = u.id AND p.location_id = ? AND p.deleted_at IS NULL
         )`,
      [locationId, userId, locationId]
    );
  }

  async updateAssignment(assignmentId, roleId, locationId) {
    await db.execute(
      'UPDATE user_roles SET role_id = ?, location_id = ? WHERE id = ?',
      [roleId, locationId, assignmentId]
    );
  }

  async deleteAssignment(assignmentId) {
    await db.execute('DELETE FROM user_roles WHERE id = ?', [assignmentId]);
  }
}

module.exports = new UserRepository();
