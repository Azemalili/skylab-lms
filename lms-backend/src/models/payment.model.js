// src/models/payment.model.js
const db = require('../config/database');

class PaymentModel {
  async findAll(locationId = null) {
    let sql = `
      SELECT p.*,
             s.first_name, s.last_name,
             u.email AS created_by_email
      FROM payments p
      JOIN enrollments e ON e.id = p.enrollment_id
      JOIN students s    ON s.id = e.student_id
      JOIN users u       ON u.id = p.created_by
      JOIN \`groups\` g ON g.id = e.group_id
    `;
    const params = [];
    if (locationId) {
      sql += ' WHERE g.location_id = ?';
      params.push(locationId);
    }
    sql += ' ORDER BY p.payment_date DESC';
    const [rows] = await db.query(sql, params);
    return rows;
  }

  async findById(id) {
    const [rows] = await db.execute(
      `SELECT p.*,
              s.first_name, s.last_name,
              u.email AS created_by_email
       FROM payments p
       JOIN enrollments e ON e.id = p.enrollment_id
       JOIN students s    ON s.id = e.student_id
       JOIN users u       ON u.id = p.created_by
       WHERE p.id = ?`,
      [id]
    );
    return rows[0] || null;
  }

  async findByEnrollment(enrollmentId) {
    const [rows] = await db.execute(
      `SELECT p.*, u.email AS created_by_email
       FROM payments p
       JOIN users u ON u.id = p.created_by
       WHERE p.enrollment_id = ?
       ORDER BY p.payment_date DESC`,
      [enrollmentId]
    );
    return rows;
  }

  async create(enrollmentId, amount, paymentDate, method, notes, createdBy) {
    const [result] = await db.execute(
      `INSERT INTO payments (enrollment_id, amount, payment_date, method, notes, created_by)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [enrollmentId, amount, paymentDate, method, notes, createdBy]
    );
    return result.insertId;
  }

  async checkExists(id) {
    const [rows] = await db.execute('SELECT id FROM payments WHERE id = ?', [id]);
    return rows[0] || null;
  }

  async deleteById(id) {
    const [result] = await db.execute('DELETE FROM payments WHERE id = ?', [id]);
    return result;
  }
}

module.exports = new PaymentModel();
