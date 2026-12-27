const service = require('./application.service');
const response = require('../../../shared/response.helper');

class ApplicationController {
  async index(req, res, next) {
    try { return response.success(res, await service.list(req.query)); }
    catch (error) { next(error); }
  }
  async update(req, res, next) { try { const result = await service.update(req.params.id, req.body); return response.success(res, null, result.message); } catch (error) { next(error); } }
  async destroy(req, res, next) { try { const result = await service.destroy(req.params.id); return response.success(res, null, result.message); } catch (error) { next(error); } }
  async reject(req, res, next) { try { const result = await service.reject(req.params.id); return response.success(res, null, result.message); } catch (error) { next(error); } }
  async accept(req, res, next) { try { const result = await service.accept(req.params.id, req.body); return response.success(res, { enrollment_id: result.enrollment_id }, result.message); } catch (error) { next(error); } }
}

module.exports = new ApplicationController();
