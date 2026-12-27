// src/models/enrollment.model.js
const db = require('../config/database');

class EnrollmentModel {
  async findAll(locationId = null) {
    let sql = `
      SELECT e.*,
             s.first_name, s.last_name,
             (e.scholarship > 0 OR COALESCE(s.scholarship, 0) > 0) AS has_scholarship,
             (SELECT MAX(c.level) FROM curriculum_unlocks cu
              JOIN curriculum c ON c.id = cu.curriculum_id
              WHERE cu.group_id = g.id AND c.location_id = g.location_id
                AND c.pack_id = g.pack_id) AS current_level,
             gg.number AS gjenerata_number, l.time_zone AS branch_time_zone,
             g.name    AS group_name,
             p.name    AS pack_name
      FROM enrollments e
      JOIN students  s  ON s.id  = e.student_id
      JOIN gjenerata gg ON gg.id = e.gjenerata_id
      JOIN \`groups\`  g  ON g.id  = e.group_id
      JOIN locations l ON l.id = g.location_id
      JOIN packs     p  ON p.id  = e.pack_id
    `;
    const params = [];
    if (locationId) {
      sql += ' WHERE g.location_id = ?';
      params.push(locationId);
    }
    sql += ' ORDER BY e.enrolled_at DESC';
    const [rows] = await db.query(sql, params);
    return rows;
  }

  async findById(id) {
    const [rows] = await db.execute(
      `SELECT e.*,
              s.first_name, s.last_name,
              gg.number AS gjenerata_number,
              g.name    AS group_name,
              p.name    AS pack_name
       FROM enrollments e
       JOIN students  s  ON s.id  = e.student_id
       JOIN gjenerata gg ON gg.id = e.gjenerata_id
       JOIN \`groups\`  g  ON g.id  = e.group_id
       JOIN packs     p  ON p.id  = e.pack_id
       WHERE e.id = ?`,
      [id]
    );
    return rows[0] || null;
  }

  async checkActiveEnrollment(studentId, groupId, excludeEnrollmentId = null) {
    const [rows] = await db.execute(
      `SELECT id FROM enrollments
       WHERE student_id = ? AND group_id = ? AND status = 'active'
         AND (? IS NULL OR id <> ?)`,
      [studentId, groupId, excludeEnrollmentId, excludeEnrollmentId]
    );
    return rows[0] || null;
  }

  async create(data, connection = db) {
    const [result] = await connection.execute(
      `INSERT INTO enrollments
         (student_id, gjenerata_id, group_id, pack_id,
          base_amount, discount_amount, discount_reason,
          total_amount, scholarship, status, enrolled_at, completed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.student_id,
        data.gjenerata_id,
        data.group_id,
        data.pack_id,
        data.base_amount,
        data.discount_amount,
        data.discount_reason,
        data.total_amount,
        data.scholarship,
        data.status,
        data.enrolled_at,
        data.completed_at,
      ]
    );
    return result.insertId;
  }

  async checkExists(id) {
    const [rows] = await db.execute('SELECT id FROM enrollments WHERE id = ?', [id]);
    return rows[0] || null;
  }

  async updateById(id, data) {
    const [result] = await db.execute(
      `UPDATE enrollments
       SET student_id=?, gjenerata_id=?, group_id=?, pack_id=?,
           base_amount=?, discount_amount=?, discount_reason=?,
           total_amount=?, scholarship=?, status=?, enrolled_at=?, completed_at=?
       WHERE id = ?`,
      [
        data.student_id,
        data.gjenerata_id,
        data.group_id,
        data.pack_id,
        data.base_amount,
        data.discount_amount,
        data.discount_reason,
        data.total_amount,
        data.scholarship,
        data.status,
        data.enrolled_at,
        data.completed_at,
        id,
      ]
    );
    return result;
  }

  async deleteById(id) {
    const [result] = await db.execute('DELETE FROM enrollments WHERE id = ?', [id]);
    return result;
  }
}

module.exports = new EnrollmentModel();
