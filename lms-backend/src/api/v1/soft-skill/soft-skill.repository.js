// src/api/v1/soft-skill/soft-skill.repository.js
const SoftSkillModel = require('../../../models/soft-skill.model');
const SoftSkillEvalModel = require('../../../models/soft-skill-eval.model');

class SoftSkillRepository {
  async findAll(locationId) {
    return SoftSkillModel.findAll(locationId);
  }

  async findById(id) {
    return SoftSkillModel.findById(id);
  }

  async create(locationId, name, description, isActive) {
    return SoftSkillModel.create(locationId, name, description, isActive);
  }

  async checkExists(id) {
    return SoftSkillModel.checkExists(id);
  }

  async updateById(id, locationId, name, description, isActive) {
    return SoftSkillModel.updateById(id, locationId, name, description, isActive);
  }

  async deleteById(id) {
    return SoftSkillModel.deleteById(id);
  }

  async upsertEvaluation(enrollmentId, teacherId, softSkillId, score, month, year) {
    return SoftSkillEvalModel.upsert(enrollmentId, teacherId, softSkillId, score, month, year);
  }

  // Monthly: per enrollment, month, year
  async getReport(enrollmentId, month, year) {
    return SoftSkillEvalModel.findByEnrollment({ enrollmentId, month, year });
  }

  // Level/semestral: per enrollment, period
  async getLevelReport(enrollmentId, { startMonth, startYear, endMonth, endYear }) {
    return SoftSkillEvalModel.findLevelByEnrollment({
      enrollmentId,
      startMonth,
      startYear,
      endMonth,
      endYear,
    });
  }
}

module.exports = new SoftSkillRepository();
