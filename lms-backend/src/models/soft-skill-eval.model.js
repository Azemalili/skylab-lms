// src/models/soft-skill-eval.model.js
const db = require('../config/database');

class SoftSkillEvalModel {
  async upsert(enrollmentId, teacherId, softSkillId, score, month, year) {
    const [result] = await db.execute(
      `INSERT INTO soft_skill_evaluations
         (enrollment_id, teacher_id, soft_skill_id, score, month, year)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE score = VALUES(score)`,
      [enrollmentId, teacherId, softSkillId, score, month, year]
    );
    return result;
  }

  // Monthly: per enrollment, optional month/year, avg over teachers per skill+month+year
  async findByEnrollment({ enrollmentId, month = null, year = null }) {
    let sql = `
      SELECT
        c.id   AS category_id,
        c.name AS category_name,
        sse.soft_skill_id,
        ss.name AS soft_skill,
        sse.month,
        sse.year,
        ROUND(AVG(sse.score), 2) AS avg_score,
        COUNT(sse.id)            AS teacher_count,
        MIN(sse.score)           AS min_score,
        MAX(sse.score)           AS max_score
      FROM soft_skill_evaluations sse
      JOIN soft_skills ss
        ON ss.id = sse.soft_skill_id
      JOIN soft_skill_categories c
        ON c.id = ss.category_id
      WHERE sse.enrollment_id = ?
    `;
    const params = [enrollmentId];

    if (month) {
      sql += ' AND sse.month = ?';
      params.push(Number(month));
    }

    if (year) {
      sql += ' AND sse.year = ?';
      params.push(Number(year));
    }

    sql += `
      GROUP BY
        c.id, c.name,
        sse.soft_skill_id, ss.name,
        sse.month, sse.year
      ORDER BY
        sse.year DESC,
        sse.month DESC,
        c.name ASC,
        ss.name ASC
    `;

    const [rows] = await db.query(sql, params);
    return rows;
  }

  // Level/semestral: avg over all months+teachers per subskill in the period
  async findLevelByEnrollment({ enrollmentId, startMonth, startYear, endMonth, endYear }) {
    let sql = `
      SELECT
        c.id   AS category_id,
        c.name AS category_name,
        sse.soft_skill_id,
        ss.name AS soft_skill,
        ROUND(AVG(sse.score), 2) AS avg_score
      FROM soft_skill_evaluations sse
      JOIN soft_skills ss
        ON ss.id = sse.soft_skill_id
      JOIN soft_skill_categories c
        ON c.id = ss.category_id
      WHERE sse.enrollment_id = ?
    `;
    const params = [enrollmentId];

    // Simple case: level within single year
    if (startYear && endYear && startYear === endYear) {
      sql += ' AND sse.year = ? AND sse.month BETWEEN ? AND ?';
      params.push(Number(startYear), Number(startMonth), Number(endMonth));
    } else {
      // Generic multi-year period
      if (startYear) {
        sql += ' AND (sse.year > ? OR (sse.year = ? AND sse.month >= ?))';
        params.push(Number(startYear), Number(startYear), Number(startMonth || 1));
      }
      if (endYear) {
        sql += ' AND (sse.year < ? OR (sse.year = ? AND sse.month <= ?))';
        params.push(Number(endYear), Number(endYear), Number(endMonth || 12));
      }
    }

    sql += `
      GROUP BY
        c.id, c.name,
        sse.soft_skill_id, ss.name
      ORDER BY
        c.name ASC,
        ss.name ASC
    `;

    const [rows] = await db.query(sql, params);
    return rows;
  }
}

module.exports = new SoftSkillEvalModel();