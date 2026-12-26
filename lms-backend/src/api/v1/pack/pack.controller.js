// src/api/v1/pack/pack.controller.js
const service = require('./pack.service');
const response = require('../../../shared/response.helper');

class PackController {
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

  async archive(req, res, next) {
    try { const result = await service.archive(req.params.id); return response.success(res, null, result.message); }
    catch (error) { next(error); }
  }

  async restore(req, res, next) {
    try { const result = await service.restore(req.params.id); return response.success(res, null, result.message); }
    catch (error) { next(error); }
  }
}

module.exports = new PackController();
