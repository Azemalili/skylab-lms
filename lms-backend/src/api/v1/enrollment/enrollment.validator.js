// src/api/v1/enrollment/enrollment.validator.js
const allowedStatuses = ['active', 'completed', 'dropped', 'inactive'];

function validateCreate(body) {
  for (const field of ['student_id', 'gjenerata_id', 'group_id', 'pack_id', 'base_amount', 'enrolled_at']) {
    if (body[field] === undefined || body[field] === null || body[field] === '') {
      return `${field} is required.`;
    }
  }

  const status = body.status || 'active';
  if (!allowedStatuses.includes(status)) {
    return 'Invalid status.';
  }

  return null;
}

function validateUpdate(body) {
  for (const field of ['student_id', 'gjenerata_id', 'group_id', 'pack_id', 'base_amount', 'enrolled_at']) {
    if (body[field] === undefined || body[field] === null || body[field] === '') {
      return `${field} is required.`;
    }
  }

  const status = body.status || 'active';
  if (!allowedStatuses.includes(status)) {
    return 'Invalid status.';
  }

  return null;
}

module.exports = {
  validateCreate,
  validateUpdate,
};