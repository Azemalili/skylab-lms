// src/models/teacher.model.js
const db = require('../config/database');

class TeacherModel {
  async findAll(locationId = null) {
    let sql = `
      SELECT u.id, u.email, u.is_active, u.last_login_at,
             GROUP_CONCAT(DISTINCT l.name ORDER BY l.name SEPARATOR ', ') AS locations
      FROM users u
      JOIN user_roles ur ON ur.user_id = u.id
      JOIN roles r       ON r.id = ur.role_id
      LEFT JOIN locations l ON l.id = ur.location_id
      WHERE r.name = 'teacher'
        AND u.deleted_at IS NULL
    `;
    const params = [];
    if (locationId) {
      sql += ' AND ur.location_id = ?';
      params.push(locationId);
    }
    sql += ' GROUP BY u.id ORDER BY u.email ASC';
    const [rows] = await db.query(sql, params);
    return rows;
  }

  async findById(id) {
    const [rows] = await db.execute(
      `SELECT u.id, u.email, u.is_active, u.last_login_at
       FROM users u
       JOIN user_roles ur ON ur.user_id = u.id
       JOIN roles r       ON r.id = ur.role_id
       WHERE u.id = ? AND r.name = 'teacher' AND u.deleted_at IS NULL`,
      [id]
    );
    return rows[0] || null;
  }

  async findAssignments(id) {
    const [rows] = await db.execute(
      `SELECT tg.id, g.name AS group_name, s.name AS subject_name,
              gg.number AS gjenerata_number, l.name AS location_name
       FROM teacher_groups tg
       JOIN \`groups\`  g  ON g.id  = tg.group_id
       JOIN subjects  s  ON s.id  = tg.subject_id
       JOIN gjenerata gg ON gg.id = g.gjenerata_id
       JOIN locations l  ON l.id  = g.location_id
       WHERE tg.user_id = ?
       ORDER BY gg.number DESC`,
      [id]
    );
    return rows;
  }

  async checkTeacherExists(id) {
    const [rows] = await db.execute(
      `SELECT u.id FROM users u
       JOIN user_roles ur ON ur.user_id = u.id
       JOIN roles r       ON r.id = ur.role_id
       WHERE u.id = ? AND r.name = 'teacher' AND u.deleted_at IS NULL`,
      [id]
    );
    return rows[0] || null;
  }

  async assignToGroup(userId, groupId, subjectId) {
    const [result] = await db.execute(
      'INSERT IGNORE INTO teacher_groups (user_id, group_id, subject_id) VALUES (?, ?, ?)',
      [userId, groupId, subjectId]
    );
    return result;
  }

  async checkAssignmentExists(assignmentId, userId) {
    const [rows] = await db.execute(
      'SELECT id FROM teacher_groups WHERE id = ? AND user_id = ?',
      [assignmentId, userId]
    );
    return rows[0] || null;
  }

  async unassignFromGroup(assignmentId) {
    const [result] = await db.execute('DELETE FROM teacher_groups WHERE id = ?', [assignmentId]);
    return result;
  }

  async findAttendance(teacherId) {
    const [rows] = await db.execute(
      `SELECT a.*, s.first_name, s.last_name,
              g.name AS group_name, sub.name AS subject_name
       FROM attendance a
       JOIN students s  ON s.id  = a.student_id
       JOIN \`groups\` g  ON g.id  = a.group_id
       JOIN subjects sub ON sub.id = a.subject_id
       WHERE a.teacher_id = ?
       ORDER BY a.date DESC`,
      [teacherId]
    );
    return rows;
  }
}

module.exports = new TeacherModel();
