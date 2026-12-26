// src/models/core-value-eval.model.js
const db = require('../config/database');

class CoreValueEvalModel {
  async upsert(enrollmentId, teacherId, coreValueId, score, month, year) {
    const [result] = await db.execute(
      `INSERT INTO core_value_evaluations
         (enrollment_id, teacher_id, core_value_id, score, month, year)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE score = VALUES(score)`,
      [enrollmentId, teacherId, coreValueId, score, month, year]
    );
    return result;
  }

  async findByEnrollment({ enrollmentId, month = null, year = null }) {
    let sql = `
      SELECT cv.name AS core_value, cv.level, s.name AS subject_name,
             cve.score, cve.month, cve.year,
             u.email AS teacher_email
      FROM core_value_evaluations cve
      JOIN core_values cv ON cv.id = cve.core_value_id
      JOIN subjects    s  ON s.id  = cv.subject_id
      JOIN users       u  ON u.id  = cve.teacher_id
      WHERE cve.enrollment_id = ?
    `;
    const params = [enrollmentId];

    if (month) {
      sql += ' AND cve.month = ?';
      params.push(Number(month));
    }

    if (year) {
      sql += ' AND cve.year = ?';
      params.push(Number(year));
    }

    sql += ' ORDER BY cve.year DESC, cve.month DESC, cv.name ASC';

    const [rows] = await db.query(sql, params);
    return rows;
  }
}

module.exports = new CoreValueEvalModel();