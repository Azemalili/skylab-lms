// src/api/v1/curriculum/curriculum.repository.js
const CurriculumModel = require('../../../models/curriculum.model');
const CurriculumUnlockModel = require('../../../models/curriculum-unlock.model');
const GroupModel = require('../../../models/group.model');

class CurriculumRepository {
  async findAll(filters) {
    return CurriculumModel.findAll(filters);
  }

  async create(locationId, packId, subjectId, level, orderIndex, title, description, filePath, createdBy) {
    return CurriculumModel.create(locationId, packId, subjectId, level, orderIndex, title, description, filePath, createdBy);
  }

  async findById(id) {
    return CurriculumModel.findById(id);
  }

  async checkExists(id) {
    return CurriculumModel.checkExists(id);
  }

  async update(id, fields) {
    return CurriculumModel.update(id, fields);
  }

  async deleteById(id) {
    return CurriculumModel.deleteById(id);
  }

  async findUnlock(curriculumId, groupId) {
    return CurriculumUnlockModel.findByCurriculumAndGroup(curriculumId, groupId);
  }

  async createUnlock(curriculumId, groupId, unlockedBy) {
    return CurriculumUnlockModel.create(curriculumId, groupId, unlockedBy);
  }

  async deleteUnlock(curriculumId, groupId) {
    return CurriculumUnlockModel.deleteByIds(curriculumId, groupId);
  }

  async findGroupById(groupId) {
    return GroupModel.findById(groupId);
  }

  async checkTeacherOwnsGroup(groupId, teacherId) {
    return GroupModel.checkTeacherOwnsGroup(groupId, teacherId);
  }

  async findCurriculumForGroup(groupId, packId) {
    return GroupModel.findCurriculumForGroup(groupId, packId);
  }
}

module.exports = new CurriculumRepository();
