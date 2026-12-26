// src/api/v1/student/student.repository.js
const StudentModel = require('../../../models/student.model');

class StudentRepository {
  async findAll(locationId) {
    return StudentModel.findAll(locationId);
  }

  async findById(id) {
    return StudentModel.findById(id);
  }

  async create(data) {
    return StudentModel.create(data);
  }

  async checkExists(id) {
    return StudentModel.checkExists(id);
  }

  async updateById(id, data) {
    return StudentModel.updateById(id, data);
  }

  async softDeleteById(id) {
    return StudentModel.softDeleteById(id);
  }
}

module.exports = new StudentRepository();
