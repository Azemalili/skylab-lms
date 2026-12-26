const repository = require('./user.repository');

const allowedRoles = ['admin', 'head_of_education', 'teacher', 'parent', 'student'];

function validate(body) {
  if (!body.role || !allowedRoles.includes(body.role)) return 'A valid role is required.';
  if (!Number.isInteger(Number(body.location_id)) || Number(body.location_id) <= 0) {
    return 'location_id is required.';
  }
  return null;
}

function httpError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

class UserService {
  list(locationId) {
    return repository.findAll(Number(locationId));
  }

  async show(userId, locationId) {
    const rows = await repository.findById(Number(userId), Number(locationId));
    if (!rows.length) throw httpError('User not found in this branch.', 404);
    return rows;
  }

  async addRole(userId, body) {
    const error = validate(body);
    if (error) throw httpError(error, 422);
    const role = await repository.findRole(body.role);
    const locationId = Number(body.location_id);
    if (await repository.findDuplicate(Number(userId), role.id, locationId)) {
      throw httpError('This user already has that role in this branch.', 409);
    }
    const assignmentId = await repository.createAssignment(Number(userId), role.id, locationId);
    if (role.name === 'parent') await repository.ensureParentProfile(Number(userId), locationId);
    return { assignment_id: assignmentId, user_id: Number(userId), role: role.name, location_id: locationId };
  }

  async updateRole(userId, assignmentId, body) {
    const error = validate(body);
    if (error) throw httpError(error, 422);
    const assignment = await repository.findAssignment(Number(assignmentId), Number(userId));
    if (!assignment) throw httpError('Role assignment not found.', 404);
    const locationId = Number(body.location_id);
    if (Number(assignment.location_id) !== locationId) {
      throw httpError('Role assignments cannot be moved between branches.', 403);
    }
    const role = await repository.findRole(body.role);
    if (await repository.findDuplicate(Number(userId), role.id, locationId, Number(assignmentId))) {
      throw httpError('This user already has that role in this branch.', 409);
    }
    if (assignment.role === 'admin' && role.name !== 'admin' &&
        await repository.countBranchAdmins(locationId) <= 1) {
      throw httpError('The last active branch administrator cannot be removed.', 409);
    }
    await repository.updateAssignment(Number(assignmentId), role.id, locationId);
    if (role.name === 'parent') await repository.ensureParentProfile(Number(userId), locationId);
    return { assignment_id: Number(assignmentId), user_id: Number(userId), role: role.name, location_id: locationId };
  }

  async removeRole(userId, assignmentId) {
    const assignment = await repository.findAssignment(Number(assignmentId), Number(userId));
    if (!assignment) throw httpError('Role assignment not found.', 404);
    if (assignment.role === 'admin' && await repository.countBranchAdmins(assignment.location_id) <= 1) {
      throw httpError('The last active branch administrator cannot be removed.', 409);
    }
    await repository.deleteAssignment(Number(assignmentId));
  }
}

module.exports = new UserService();
