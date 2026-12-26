// src/api/v1/parent/parent.controller.js
const service = require('./parent.service');
const response = require('../../../shared/response.helper');

class ParentController {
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

  async linkChild(req, res, next) {
    try {
      const result = await service.linkChild(req.params.id, req.body);
      return response.success(res, null, result.message);
    } catch (error) {
      next(error);
    }
  }

  async unlinkChild(req, res, next) {
    try {
      const result = await service.unlinkChild(req.params.id, req.params.studentId);
      return response.success(res, null, result.message);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ParentController();
