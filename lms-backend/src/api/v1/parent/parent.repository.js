// src/api/v1/parent/parent.repository.js
const ParentModel = require('../../../models/parent.model');
const ParentStudentModel = require('../../../models/parent-student.model');

class ParentRepository {
  async findAll(locationId) {
    return ParentModel.findAll(locationId);
  }

  async findById(id) {
    return ParentModel.findById(id);
  }

  async findChildren(parentId) {
    return ParentModel.findChildren(parentId);
  }

  async create(locationId, userId, firstName, lastName, phone, email) {
    return ParentModel.create(locationId, userId, firstName, lastName, phone, email);
  }

  async checkExists(id) {
    return ParentModel.checkExists(id);
  }

  async updateById(id, locationId, userId, firstName, lastName, phone, email) {
    return ParentModel.updateById(id, locationId, userId, firstName, lastName, phone, email);
  }

  async softDeleteById(id) {
    return ParentModel.softDeleteById(id);
  }

  async linkChild(parentId, studentId, relation) {
    return ParentStudentModel.linkChild(parentId, studentId, relation);
  }

  async unlinkChild(parentId, studentId) {
    return ParentStudentModel.unlinkChild(parentId, studentId);
  }
}

module.exports = new ParentRepository();
