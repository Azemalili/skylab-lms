// src/api/v1/payment/payment.repository.js
const PaymentModel = require('../../../models/payment.model');
const EnrollmentModel = require('../../../models/enrollment.model');

class PaymentRepository {
  async findAll(locationId) {
    return PaymentModel.findAll(locationId);
  }

  async findById(id) {
    return PaymentModel.findById(id);
  }

  async findByEnrollment(enrollmentId) {
    return PaymentModel.findByEnrollment(enrollmentId);
  }

  async checkEnrollmentExists(enrollmentId) {
    return EnrollmentModel.checkExists(enrollmentId);
  }

  async create(enrollmentId, amount, paymentDate, method, notes, createdBy) {
    return PaymentModel.create(enrollmentId, amount, paymentDate, method, notes, createdBy);
  }

  async checkExists(id) {
    return PaymentModel.checkExists(id);
  }

  async deleteById(id) {
    return PaymentModel.deleteById(id);
  }
}

module.exports = new PaymentRepository();
