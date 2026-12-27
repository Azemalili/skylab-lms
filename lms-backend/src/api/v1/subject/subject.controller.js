// src/api/v1/subject/subject.controller.js
const service = require('./subject.service');
const response = require('../../../shared/response.helper');

class SubjectController {
  async tutors(req, res, next) {
    try {
      return response.success(res, await service.tutors(req.params.id));
    } catch (error) {
      next(error);
    }
  }

  async changeTutor(req, res, next) {
    try {
      const data = await service.changeTutor(req.params.id, req.body);
      return response.success(res, data, 'Subject tutors updated.');
    } catch (error) {
      next(error);
    }
  }

  async updateTutors(req, res, next) {
    try {
      const data = await service.updateTutors(req.params.id, req.body);
      return response.success(res, data, 'Subject tutors updated.');
    } catch (error) {
      next(error);
    }
  }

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
}

module.exports = new SubjectController();
