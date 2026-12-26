// src/api/v1/auth/auth.controller.js
const service = require('./auth.service');
const response = require('../../../shared/response.helper');
const { revokeToken } = require('./auth.utils'); // ← ADD THIS

class AuthController {
  async login(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const data = await service.login(req.body, ipAddress);
      return response.success(res, data, 'Login successful.');
    } catch (error) {
      next(error);
    }
  }

  async logout(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      
      await revokeToken(req); // ← ADD THIS
      
      const result = await service.logout(req.user, ipAddress);
      return response.success(res, null, result.message);
    } catch (error) {
      next(error);
    }
  }

  async me(req, res, next) {
    try {
      const data = await service.me(req.user);
      return response.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async updateProfile(req, res, next) {
    try {
      const data = await service.updateProfile(req.user, req.body, req.ip || req.connection.remoteAddress);
      return response.success(res, data, 'Profile updated successfully.');
    } catch (error) {
      next(error);
    }
  }

  async changePassword(req, res, next) {
    try {
      const result = await service.changePassword(req.user, req.body, req.ip || req.connection.remoteAddress);
      return response.success(res, null, result.message);
    } catch (error) {
      next(error);
    }
  }

  async invite(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const data = await service.invite(req.body, req.user, ipAddress);
      return response.success(res, data, 'Invitation sent successfully.', 201);
    } catch (error) {
      next(error);
    }
  }

  async setPassword(req, res, next) {
    try {
      const result = await service.setPassword(req.body);
      return response.success(res, null, result.message);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuthController();
