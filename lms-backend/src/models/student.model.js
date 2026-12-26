// src/models/student.model.js
const db = require('../config/database');

const activeEnrollmentSql = `EXISTS (
  SELECT 1
  FROM enrollments e
  JOIN gjenerata gen ON gen.id = e.gjenerata_id
    AND gen.location_id = s.location_id
    AND gen.is_active = 1
  WHERE e.student_id = s.id AND e.status = 'active'
) AS enrollment_is_active`;

const withEnrollmentStatus = (student) => {
  if (!student) return null;
  const { enrollment_is_active: enrollmentIsActive, ...record } = student;
  return { ...record, is_active: Number(enrollmentIsActive) };
};

class StudentModel {
  async findAll(locationId = null) {
    let sql = `
      SELECT s.*, u.email AS user_email, ${activeEnrollmentSql}
      FROM students s
      LEFT JOIN users u ON u.id = s.user_id
      WHERE s.deleted_at IS NULL
    `;
    const params = [];
    if (locationId) {
      sql += ' AND s.location_id = ?';
      params.push(locationId);
    }
    sql += ' ORDER BY s.last_name ASC, s.first_name ASC';
    const [rows] = await db.query(sql, params);
    return rows.map(withEnrollmentStatus);
  }

  async findById(id) {
    const [rows] = await db.execute(
      `SELECT s.*, u.email AS user_email, ${activeEnrollmentSql}
       FROM students s
       LEFT JOIN users u ON u.id = s.user_id
       WHERE s.id = ? AND s.deleted_at IS NULL`,
      [id]
    );
    return withEnrollmentStatus(rows[0]);
  }

  async findByUserId(userId) {
    const [rows] = await db.execute(
      `SELECT s.*, u.email AS user_email, ${activeEnrollmentSql}
       FROM students s
       LEFT JOIN users u ON u.id = s.user_id
       WHERE s.user_id = ? AND s.deleted_at IS NULL`,
      [userId]
    );
    return withEnrollmentStatus(rows[0]);
  }

  async create(data) {
    const [result] = await db.execute(
      `INSERT INTO students
         (location_id, user_id, first_name, last_name, birthdate, gender,
          public_school, phone, email, notes, scholarship, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.location_id,
        data.user_id,
        data.first_name,
        data.last_name,
        data.birthdate,
        data.gender,
        data.public_school,
        data.phone,
        data.email,
        data.notes,
        data.scholarship,
        data.is_active,
      ]
    );
    return result.insertId;
  }

  async checkExists(id) {
    const [rows] = await db.execute(
      'SELECT id FROM students WHERE id = ? AND deleted_at IS NULL',
      [id]
    );
    return rows[0] || null;
  }

  async updateById(id, data) {
    const [result] = await db.execute(
      `UPDATE students
       SET location_id=?, user_id=?, first_name=?, last_name=?, birthdate=?, gender=?,
           public_school=?, phone=?, email=?, notes=?, scholarship=?, is_active=?
       WHERE id = ? AND deleted_at IS NULL`,
      [
        data.location_id,
        data.user_id,
        data.first_name,
        data.last_name,
        data.birthdate,
        data.gender,
        data.public_school,
        data.phone,
        data.email,
        data.notes,
        data.scholarship,
        data.is_active,
        id,
      ]
    );
    return result;
  }

  async softDeleteById(id) {
    const [result] = await db.execute(
      'UPDATE students SET deleted_at = NOW(), is_active = 0 WHERE id = ?',
      [id]
    );
    return result;
  }
}

module.exports = new StudentModel();
