// src/api/v1/payment/payment.controller.js
const service = require('./payment.service');
const response = require('../../../shared/response.helper');

class PaymentController {
  async index(req, res, next) {
    try {
      const data = await service.list(req.query);
      return response.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async show(req, res, next) {
    try {
      const data = await service.show(req.params.id);
      return response.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async byEnrollment(req, res, next) {
    try {
      const data = await service.byEnrollment(req.params.enrollmentId);
      return response.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async store(req, res, next) {
    try {
      const result = await service.create(req.body, req.user);
      return response.success(res, { id: result.id }, result.message, 201);
    } catch (error) {
      next(error);
    }
  }

  async bulk(req, res, next) {
    try {
      const result = await service.bulk(req.body, req.user);
      return response.success(res, { ids: result.ids }, result.message, 201);
    } catch (error) {
      next(error);
    }
  }

  async destroy(req, res, next) {
    try {
      const result = await service.destroy(req.params.id);
      return response.success(res, null, result.message);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new PaymentController();
