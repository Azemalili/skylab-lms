const service = require('./overview.service');
const response = require('../../../shared/response.helper');

class OverviewController {
  async show(req, res, next) {
    try { return response.success(res, await service.show(req.branchAccess.locationId, req.user, req.query.context_role)); }
    catch (error) { next(error); }
  }
}

module.exports = new OverviewController();
