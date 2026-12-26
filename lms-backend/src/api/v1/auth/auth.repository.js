// src/api/v1/auth/auth.repository.js
const UserModel = require('../../../models/user.model');
const RoleModel = require('../../../models/role.model');
const UserRoleModel = require('../../../models/user-role.model');
const StudentModel = require('../../../models/student.model');
const ParentModel = require('../../../models/parent.model');
const AuditLogModel = require('../../../models/audit-log.model');

class AuthRepository {
  async findUserByEmail(email) {
    return UserModel.findByEmail(email);
  }

  async findUserById(userId) {
    return UserModel.findById(userId);
  }

  async updateProfile(userId, firstName, lastName) {
    return UserModel.updateProfile(userId, firstName, lastName);
  }

  async updatePassword(userId, hashedPassword) {
    return UserModel.updatePassword(userId, hashedPassword);
  }

  async updateLastLogin(userId) {
    return UserModel.updateLastLogin(userId);
  }

  async getUserRoles(userId) {
    return UserModel.findUserRoles(userId);
  }

  async createUser(email, password, isActive, invitationToken, name = null) {
    return UserModel.createUser(email, password, isActive, invitationToken, name);
  }

  async renewInvitation(userId, invitationToken, name) {
    return UserModel.renewInvitation(userId, invitationToken, name);
  }

  async findRoleByName(roleName) {
    return RoleModel.findByName(roleName);
  }

  async assignRole(userId, roleId, locationId) {
    return UserRoleModel.create(userId, roleId, locationId);
  }

  async findUserByInvitationToken(token) {
    return UserModel.findByInvitationToken(token);
  }

  async activateUser(userId, hashedPassword) {
    return UserModel.activateUser(userId, hashedPassword);
  }

  async getStudentProfile(userId) {
    return StudentModel.findByUserId(userId);
  }

  async getParentProfile(userId) {
    return ParentModel.findByUserId(userId);
  }

  async auditLog(userId, action, model, modelId, ipAddress) {
    return AuditLogModel.create(userId, action, model, modelId, ipAddress);
  }
}

module.exports = new AuthRepository();
