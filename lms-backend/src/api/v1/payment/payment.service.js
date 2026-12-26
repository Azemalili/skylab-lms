// src/api/v1/payment/payment.service.js
const repository = require('./payment.repository');
const { validateCreate, validateBulk } = require('./payment.validator');
const db = require('../../../config/database');

class PaymentService {
  async list(query) {
    return repository.findAll(query.location_id || null);
  }

  async show(id) {
    const row = await repository.findById(id);
    if (!row) {
      const err = new Error('Payment not found.');
      err.statusCode = 404;
      throw err;
    }
    return row;
  }

  async byEnrollment(enrollmentId) {
    return repository.findByEnrollment(enrollmentId);
  }

  async create(body, user) {
    const error = validateCreate(body);
    if (error) {
      const err = new Error(error);
      err.statusCode = 422;
      throw err;
    }

    const enrollmentExists = await repository.checkEnrollmentExists(body.enrollment_id);
    if (!enrollmentExists) {
      const err = new Error('Enrollment not found.');
      err.statusCode = 404;
      throw err;
    }

    const id = await repository.create(
      Number(body.enrollment_id),
      parseFloat(body.amount),
      body.payment_date,
      body.method,
      (body.notes || '').trim() || null,
      user.id
    );

    return { id, message: 'Payment recorded.' };
  }

  async bulk(body, user) {
    const error = validateBulk(body);
    if (error) {
      const err = new Error(error);
      err.statusCode = 422;
      throw err;
    }

    const connection = await db.getConnection();
    const ids = [];

    try {
      await connection.beginTransaction();

      for (const p of body.payments) {
        const [result] = await connection.execute(
          `INSERT INTO payments (enrollment_id, amount, payment_date, method, notes, created_by)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            Number(p.enrollment_id),
            parseFloat(p.amount),
            p.payment_date,
            p.method,
            (p.notes || '').trim() || null,
            user.id,
          ]
        );
        ids.push(result.insertId);
      }

      await connection.commit();
      connection.release();

      return { ids, message: `${ids.length} payments recorded.` };
    } catch (err) {
      await connection.rollback();
      connection.release();

      const error = new Error('Bulk payment failed. No payments were recorded.');
      error.statusCode = 500;
      throw error;
    }
  }

  async destroy(id) {
    const exists = await repository.checkExists(id);
    if (!exists) {
      const err = new Error('Payment not found.');
      err.statusCode = 404;
      throw err;
    }

    try {
      await repository.deleteById(id);
      return { message: 'Payment deleted.' };
    } catch (err) {
      if (err.code === 'ER_ROW_IS_REFERENCED_2') {
        const error = new Error('Cannot delete: payment has a linked invoice.');
        error.statusCode = 409;
        throw error;
      }
      throw err;
    }
  }
}

module.exports = new PaymentService();
