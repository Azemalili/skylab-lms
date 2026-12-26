// src/api/v1/curriculum/curriculum.controller.js
const service = require('./curriculum.service');
const response = require('../../../shared/response.helper');

class CurriculumController {
  async index(req, res, next) {
    try {
      const data = await service.list(req.query);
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

  async show(req, res, next) {
    try {
      const data = await service.show(req.params.id);
      return response.success(res, data);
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

  async unlock(req, res, next) {
    try {
      const result = await service.unlock(req.params.id, req.body, req.user);
      return response.success(res, null, result.message);
    } catch (error) {
      next(error);
    }
  }

  async lock(req, res, next) {
    try {
      const result = await service.lock(req.params.id, req.params.groupId, req.user);
      return response.success(res, null, result.message);
    } catch (error) {
      next(error);
    }
  }

  async forGroup(req, res, next) {
    try {
      const data = await service.forGroup(req.params.groupId);
      return response.success(res, data);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new CurriculumController();