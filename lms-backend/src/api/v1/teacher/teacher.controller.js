// src/api/v1/teacher/teacher.controller.js
const service = require('./teacher.service');
const response = require('../../../shared/response.helper');

class TeacherController {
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

  async assign(req, res, next) {
    try {
      const result = await service.assign(req.params.id, req.body);
      return response.success(res, null, result.message, 201);
    } catch (error) {
      next(error);
    }
  }

  async unassign(req, res, next) {
    try {
      const result = await service.unassign(req.params.id, req.params.assignmentId);
      return response.success(res, null, result.message);
    } catch (error) {
      next(error);
    }
  }

  async attendance(req, res, next) {
    try {
      const data = await service.attendance(req.params.id);
      return response.success(res, data);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new TeacherController();
