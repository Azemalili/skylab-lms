// src/api/v1/core-value/core-value.repository.js
const CoreValueModel = require('../../../models/core-value.model');
const CoreValueEvalModel = require('../../../models/core-value-eval.model');

class CoreValueRepository {
  async findAll(filters) {
    return CoreValueModel.findAll(filters);
  }

  async findById(id) {
    return CoreValueModel.findById(id);
  }

  async create(locationId, subjectId, packId, level, name, description, isActive) {
    return CoreValueModel.create(locationId, subjectId, packId, level, name, description, isActive);
  }

  async updateById(id, locationId, subjectId, packId, level, name, description, isActive) {
    return CoreValueModel.updateById(id, locationId, subjectId, packId, level, name, description, isActive);
  }

  async deleteById(id) {
    return CoreValueModel.deleteById(id);
  }

  async checkExists(id) {
    return CoreValueModel.checkExists(id);
  }

  async upsertEvaluation(enrollmentId, teacherId, coreValueId, score, month, year) {
    return CoreValueEvalModel.upsert(enrollmentId, teacherId, coreValueId, score, month, year);
  }

  async getReport(enrollmentId, month, year) {
    return CoreValueEvalModel.findByEnrollment({ enrollmentId, month, year });
  }
}

module.exports = new CoreValueRepository();
