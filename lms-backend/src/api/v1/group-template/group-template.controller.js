const service = require('./group-template.service');
const response = require('../../../shared/response.helper');

class GroupTemplateController {
  async index(req, res, next) { try { return response.success(res, await service.list(req.query)); } catch (e) { next(e); } }
  async show(req, res, next) { try { return response.success(res, await service.details(req.params.id)); } catch (e) { next(e); } }
  async store(req, res, next) { try { const r = await service.create(req.body); return response.success(res, { id: r.id }, r.message, 201); } catch (e) { next(e); } }
  async update(req, res, next) { try { const r = await service.update(req.params.id, req.body); return response.success(res, null, r.message); } catch (e) { next(e); } }
  async destroy(req, res, next) { try { const r = await service.destroy(req.params.id); return response.success(res, null, r.message); } catch (e) { next(e); } }
  async archive(req, res, next) { try { const r = await service.archive(req.params.id); return response.success(res, null, r.message); } catch (e) { next(e); } }
  async restore(req, res, next) { try { const r = await service.restore(req.params.id); return response.success(res, null, r.message); } catch (e) { next(e); } }
}

module.exports = new GroupTemplateController();
