// src/api/v1/location/location.repository.js
const LocationModel = require('../../../models/location.model');

class LocationRepository {
  async findAll(locationId) {
    return LocationModel.findAll(locationId);
  }

  async findById(id) {
    return LocationModel.findById(id);
  }

  async create(name, address, phone, isActive, timeZone) {
    return LocationModel.create(name, address, phone, isActive, timeZone);
  }

  async updateById(id, name, address, phone, isActive, timeZone) {
    return LocationModel.updateById(id, name, address, phone, isActive, timeZone);
  }

  async deleteById(id) {
    return LocationModel.deleteById(id);
  }
}

module.exports = new LocationRepository();
