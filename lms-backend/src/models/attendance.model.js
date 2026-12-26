// src/models/attendance.model.js
const db = require('../config/database');

class AttendanceModel {
  async findSetup(locationId, teacherId = null) {
    const assignmentParams = [Number(locationId)];
    let teacherFilter = '';
    if (teacherId) {
      teacherFilter = ' AND tg.user_id = ?';
      assignmentParams.push(Number(teacherId));
    }

    const [assignments] = await db.execute(
      `SELECT tg.group_id, g.name AS group_name, tg.subject_id, s.name AS subject_name
       FROM teacher_groups tg
       JOIN \`groups\` g ON g.id = tg.group_id
       JOIN subjects s ON s.id = tg.subject_id
       JOIN gjenerata gen ON gen.id = g.gjenerata_id
       WHERE g.location_id = ? AND g.is_active = 1 AND gen.is_active = 1${teacherFilter}
       ORDER BY g.name, s.name`,
      assignmentParams
    );

    if (!assignments.length) return { assignments: [], students: [] };
    const groupIds = [...new Set(assignments.map((row) => Number(row.group_id)))];
    const placeholders = groupIds.map(() => '?').join(', ');
    const [students] = await db.execute(
      `SELECT e.group_id, e.student_id, st.first_name, st.last_name
       FROM enrollments e
       JOIN students st ON st.id = e.student_id AND st.deleted_at IS NULL
       WHERE e.status = 'active' AND e.group_id IN (${placeholders})
       ORDER BY st.last_name, st.first_name`,
      groupIds
    );
    return { assignments, students };
  }

  async hasTeacherAssignment(teacherId, groupId, subjectId) {
    const [rows] = await db.execute(
      'SELECT id FROM teacher_groups WHERE user_id = ? AND group_id = ? AND subject_id = ? LIMIT 1',
      [Number(teacherId), Number(groupId), Number(subjectId)]
    );
    return Boolean(rows[0]);
  }

  async findAll({ groupId = null, subjectId = null, date = null, locationId = null } = {}) {
    let sql = `
      SELECT a.*,
             s.first_name, s.last_name,
             sub.name AS subject_name
      FROM attendance a
      JOIN students s  ON s.id  = a.student_id
      JOIN subjects sub ON sub.id = a.subject_id
      JOIN \`groups\` g ON g.id = a.group_id
      WHERE 1=1
    `;
    const params = [];

    if (locationId) {
      sql += ' AND g.location_id = ?';
      params.push(Number(locationId));
    }

    if (groupId) {
      sql += ' AND a.group_id = ?';
      params.push(Number(groupId));
    }

    if (subjectId) {
      sql += ' AND a.subject_id = ?';
      params.push(Number(subjectId));
    }

    if (date) {
      sql += ' AND a.date = ?';
      params.push(date);
    }

    sql += ' ORDER BY a.date DESC, s.last_name ASC';

    const [rows] = await db.query(sql, params);
    return rows;
  }

  async upsert(studentId, groupId, subjectId, teacherId, date, status, notes) {
    const sql = `
      INSERT INTO attendance (student_id, group_id, subject_id, teacher_id, date, status, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE status = VALUES(status), notes = VALUES(notes)
    `;

    const [result] = await db.execute(sql, [
      Number(studentId),
      Number(groupId),
      Number(subjectId),
      teacherId,
      date,
      status,
      notes,
    ]);

    return result;
  }

  async findById(id) {
    const [rows] = await db.execute('SELECT * FROM attendance WHERE id = ?', [id]);
    return rows[0] || null;
  }

  async updateById(id, status, notes) {
    const [result] = await db.execute(
      'UPDATE attendance SET status = ?, notes = ? WHERE id = ?',
      [status, notes, id]
    );
    return result;
  }

  async deleteById(id) {
    const [result] = await db.execute('DELETE FROM attendance WHERE id = ?', [id]);
    return result;
  }
}

module.exports = new AttendanceModel();
