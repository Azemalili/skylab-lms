// src/api/v1/auth/auth.service.js
const bcrypt = require('bcrypt');
const repository = require('./auth.repository');
const { validateLogin, validateInvite, validateSetPassword, validateProfile, validateChangePassword } = require('./auth.validator');
const { generateToken, generateInvitationToken } = require('./auth.utils'); // ← CHANGED
const mailer = require('../../../config/mailer');

class AuthService {
  async login(body, ipAddress) {
    const error = validateLogin(body);
    if (error) {
      const err = new Error(error);
      err.statusCode = 422;
      throw err;
    }

    const email = body.email.trim();
    const password = body.password.trim();

    const user = await repository.findUserByEmail(email);

    if (!user || !(await bcrypt.compare(password, user.password))) {
      const err = new Error('Invalid email or password.');
      err.statusCode = 401;
      throw err;
    }

    if (user.deleted_at) {
      const err = new Error('This account has been deactivated.');
      err.statusCode = 403;
      throw err;
    }

    if (!user.is_active) {
      const err = new Error('Your account is not active. Please contact the administrator.');
      err.statusCode = 403;
      throw err;
    }

    await repository.updateLastLogin(user.id);

    const roles = await repository.getUserRoles(user.id);
    const token = await generateToken(user.id); // ← ADD await

    await repository.auditLog(user.id, 'login', 'users', user.id, ipAddress);

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        roles,
      },
    };
  }

  async logout(user, ipAddress) {
    await repository.auditLog(user.id, 'logout', 'users', user.id, ipAddress);
    return { message: 'Logged out successfully.' };
  }

  async me(user) {
    const roles = user.roles.map((r) => r.role);

    let profile = null;

    if (roles.includes('student')) {
      profile = await repository.getStudentProfile(user.id);
    } else if (roles.includes('parent')) {
      profile = await repository.getParentProfile(user.id);
    }

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        roles: user.roles,
      },
      profile,
    };
  }

  async updateProfile(user, body, ipAddress) {
    const error = validateProfile(body);
    if (error) {
      const err = new Error(error);
      err.statusCode = 422;
      throw err;
    }

    const firstName = body.first_name.trim();
    const lastName = body.last_name.trim();
    const profile = await repository.updateProfile(user.id, firstName, lastName);
    await repository.auditLog(user.id, 'update_profile', 'users', user.id, ipAddress);
    return { user: { id: user.id, email: user.email, roles: user.roles, ...profile } };
  }

  async changePassword(user, body, ipAddress) {
    const error = validateChangePassword(body);
    if (error) {
      const err = new Error(error);
      err.statusCode = 422;
      throw err;
    }

    const account = await repository.findUserById(user.id);
    if (!account || !(await bcrypt.compare(body.current_password.trim(), account.password))) {
      const err = new Error('Current password is incorrect.');
      err.statusCode = 400;
      throw err;
    }

    const hashedPassword = await bcrypt.hash(body.new_password.trim(), 10);
    await repository.updatePassword(user.id, hashedPassword);
    await repository.auditLog(user.id, 'change_password', 'users', user.id, ipAddress);
    return { message: 'Password changed successfully.' };
  }

  async invite(body, authUser, ipAddress) {
    const error = validateInvite(body);
    if (error) {
      const err = new Error(error);
      err.statusCode = 422;
      throw err;
    }

    const email = body.email.trim();
    const roleName = body.role.trim();
    const name = body.name.trim();
    const locationId = body.location_id || null;

    const role = await repository.findRoleByName(roleName);
    if (!role) {
      const err = new Error('Invalid role specified.');
      err.statusCode = 422;
      throw err;
    }

    const invitationToken = generateInvitationToken();

    const existingUser = await repository.findUserByEmail(email);
    let newUserId;
    if (existingUser) {
      const existingRoles = await repository.getUserRoles(existingUser.id);
      if (Number(existingUser.is_active) === 1 || existingRoles.length > 0) {
        const err = new Error('A user with this email already exists.');
        err.statusCode = 409;
        throw err;
      }
      newUserId = existingUser.id;
      await repository.renewInvitation(newUserId, invitationToken, name);
    } else {
      newUserId = await repository.createUser(email, '', 0, invitationToken, name);
    }

    await repository.assignRole(newUserId, role.id, locationId);

    const sent = await mailer.sendInvitation(email, name, invitationToken);

    await repository.auditLog(authUser.id, 'create', 'users', newUserId, ipAddress);

    return {
      user_id: newUserId,
      email_sent: sent,
    };
  }

  async setPassword(body) {
    const error = validateSetPassword(body);
    if (error) {
      const err = new Error(error);
      err.statusCode = 422;
      throw err;
    }

    const token = body.token.trim();
    const password = body.password.trim();

    const user = await repository.findUserByInvitationToken(token);

    if (!user) {
      const err = new Error('Invalid or expired invitation link.');
      err.statusCode = 400;
      throw err;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await repository.activateUser(user.id, hashedPassword);

    return { message: 'Password set successfully. You can now login.' };
  }
}

module.exports = new AuthService();
