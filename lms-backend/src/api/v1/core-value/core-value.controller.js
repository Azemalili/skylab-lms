// src/api/v1/core-value/core-value.controller.js
const service = require('./core-value.service');
const response = require('../../../shared/response.helper');

class CoreValueController {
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

  async store(req, res, next) {
    try {
      const result = await service.create(req.body);
      return response.success(res, { id: result.id }, result.message, 201);
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const result = await service.update(req.params.id, req.body);
      return response.success(res, null, result.message);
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

  async evaluate(req, res, next) {
    try {
      const result = await service.evaluate(req.body, req.user);
      return response.success(res, null, result.message);
    } catch (error) {
      next(error);
    }
  }

  async report(req, res, next) {
    try {
      const data = await service.report(req.params.enrollmentId, req.query);
      return response.success(res, data);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new CoreValueController();