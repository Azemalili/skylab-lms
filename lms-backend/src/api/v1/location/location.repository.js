// src/api/v1/location/location.repository.js
const LocationModel = require('../../../models/location.model');

class LocationRepository {
  async findAll(locationId) {
    return LocationModel.findAll(locationId);
  }

  async findById(id) {
    return LocationModel.findById(id);
  }

  async create(name, address, phone, isActive) {
    return LocationModel.create(name, address, phone, isActive);
  }

  async updateById(id, name, address, phone, isActive) {
    return LocationModel.updateById(id, name, address, phone, isActive);
  }

  async deleteById(id) {
    return LocationModel.deleteById(id);
  }
}

module.exports = new LocationRepository();
