// src/api/v1/pack/pack.repository.js
const PackModel = require('../../../models/pack.model');
const db = require('../../../config/database');

class PackRepository {
  async updateBasic(id, data) {
    await db.execute(
      'UPDATE packs SET name = ?, age_min = ?, age_max = ?, base_price = ?, is_active = ? WHERE id = ?',
      [data.name, data.ageMin, data.ageMax, data.basePrice, data.isActive, id]
    );
  }

  async findAll(locationId, includeArchived = false) {
    return PackModel.findAll(locationId, includeArchived);
  }

  async findById(id) {
    return PackModel.findById(id);
  }

  async create(locationId, name, track, ageMin, ageMax, basePrice, description, isActive) {
    return PackModel.create(locationId, name, track, ageMin, ageMax, basePrice, description, isActive);
  }

  async updateById(id, locationId, name, track, ageMin, ageMax, basePrice, description, isActive) {
    return PackModel.updateById(id, locationId, name, track, ageMin, ageMax, basePrice, description, isActive);
  }

  async deleteById(id) {
    return PackModel.deleteById(id);
  }

  async setArchived(id, archived) {
    return PackModel.setArchived(id, archived);
  }
}

module.exports = new PackRepository();
