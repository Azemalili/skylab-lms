// src/api/v1/group/group.repository.js
const GroupModel = require('../../../models/group.model');

class GroupRepository {
  async findAll(locationId) {
    return GroupModel.findAll(locationId);
  }

  async findById(id) {
    return GroupModel.findById(id);
  }

  async create(gjenerataId, packId, locationId, name, maxStudents, schedule, isActive) {
    return GroupModel.create(gjenerataId, packId, locationId, name, maxStudents, schedule, isActive);
  }

  async updateById(id, gjenerataId, packId, locationId, name, maxStudents, schedule, isActive) {
    return GroupModel.updateById(id, gjenerataId, packId, locationId, name, maxStudents, schedule, isActive);
  }

  async deleteById(id) {
    return GroupModel.deleteById(id);
  }
}

module.exports = new GroupRepository();
