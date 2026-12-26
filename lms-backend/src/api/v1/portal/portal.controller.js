const service = require('./portal.service');
const response = require('../../../shared/response.helper');

class PortalController {
  async student(req, res, next) {
    try { return response.success(res, await service.student(req.user.id, req.query.location_id)); } catch (error) { next(error); }
  }
  async parent(req, res, next) {
    try { return response.success(res, await service.parent(req.user.id, req.query.location_id)); } catch (error) { next(error); }
  }
  async addChild(req, res, next) {
    try { return response.success(res, await service.addChild(req.user.id, req.body.location_id, req.body), 'Child added.', 201); } catch (error) { next(error); }
  }
  async updateChild(req, res, next) {
    try { return response.success(res, await service.updateChild(req.user.id, req.body.location_id, req.params.childId, req.body), 'Child updated.'); } catch (error) { next(error); }
  }
  async removeChild(req, res, next) {
    try { return response.success(res, await service.removeChild(req.user.id, req.query.location_id, req.params.childId), 'Child removed.'); } catch (error) { next(error); }
  }
  async addApplication(req, res, next) {
    try { return response.success(res, await service.addApplication(req.user.id, req.body.location_id, req.body), 'Application submitted.', 201); } catch (error) { next(error); }
  }
  async updateApplication(req, res, next) {
    try { return response.success(res, await service.updateApplication(req.user.id, req.body.location_id, req.params.applicationId, req.body), 'Application updated.'); } catch (error) { next(error); }
  }
  async removeApplication(req, res, next) {
    try { return response.success(res, await service.removeApplication(req.user.id, req.query.location_id, req.params.applicationId), 'Application deleted.'); } catch (error) { next(error); }
  }
}

module.exports = new PortalController();
