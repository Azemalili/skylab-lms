// src/api/v1/attendance/attendance.controller.js
const service = require('./attendance.service');
const response = require('../../../shared/response.helper');

class AttendanceController {
  async index(req, res, next) {
    try {
      const data = await service.list(req.query, req.user);
      return response.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async setup(req, res, next) {
    try {
      return response.success(res, await service.setup(req.query, req.user));
    } catch (error) {
      next(error);
    }
  }

  async store(req, res, next) {
    try {
      const result = await service.store(req.body, req.user);
      return response.success(res, null, result.message, 201);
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
}

module.exports = new AttendanceController();
