const service = require('./user.service');
const response = require('../../../shared/response.helper');

class UserController {
  async index(req, res, next) {
    try { return response.success(res, await service.list(req.query.location_id)); } catch (error) { next(error); }
  }
  async show(req, res, next) {
    try { return response.success(res, await service.show(req.params.id, req.query.location_id)); } catch (error) { next(error); }
  }
  async addRole(req, res, next) {
    try { return response.success(res, await service.addRole(req.params.id, req.body), 'Role assigned.', 201); } catch (error) { next(error); }
  }
  async updateRole(req, res, next) {
    try { return response.success(res, await service.updateRole(req.params.id, req.params.assignmentId, req.body), 'Role updated.'); } catch (error) { next(error); }
  }
  async removeRole(req, res, next) {
    try { await service.removeRole(req.params.id, req.params.assignmentId); return response.success(res, null, 'Role removed.'); } catch (error) { next(error); }
  }
}

module.exports = new UserController();
