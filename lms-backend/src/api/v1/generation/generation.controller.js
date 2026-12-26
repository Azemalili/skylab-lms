// src/api/v1/generation/generation.controller.js
const service = require('./generation.service');
const response = require('../../../shared/response.helper');
const { emitToBranch } = require('../../../realtime/socket');

class GenerationController {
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
      emitToBranch(req.body.location_id, 'generation:changed', {
        generationId: Number(result.id),
        action: 'created',
      });
      return response.success(res, { id: result.id }, result.message, 201);
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const result = await service.update(req.params.id, req.body);
      emitToBranch(req.body.location_id, 'generation:changed', {
        generationId: Number(req.params.id),
        action: Number(req.body.is_active) === 1 ? 'updated' : 'deactivated',
      });
      return response.success(res, null, result.message);
    } catch (error) {
      next(error);
    }
  }

  async destroy(req, res, next) {
    try {
      const result = await service.destroy(req.params.id);
      emitToBranch(result.locationId, 'generation:changed', {
        generationId: Number(req.params.id),
        action: 'deleted',
      });
      return response.success(res, null, result.message);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new GenerationController();
