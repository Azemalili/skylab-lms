// src/api/v1/parent/parent.validator.js
const allowedRelations = ['father', 'mother', 'guardian'];

function validateCreate(body) {
  for (const field of ['location_id', 'first_name', 'last_name', 'phone']) {
    if (!body[field]) {
      return `${field} is required.`;
    }
  }
  return null;
}

function validateUpdate(body) {
  for (const field of ['location_id', 'first_name', 'last_name', 'phone']) {
    if (!body[field]) {
      return `${field} is required.`;
    }
  }
  return null;
}

function validateLinkChild(body) {
  if (!body.student_id || !body.relation) {
    return 'student_id and relation are required.';
  }

  if (!allowedRelations.includes(body.relation)) {
    return 'relation must be father, mother or guardian.';
  }

  return null;
}

function validateChildren(children) {
  if (!Array.isArray(children)) return null;

  for (const child of children) {
    if (!child.student_id || !child.relation) continue;
    if (!allowedRelations.includes(child.relation)) {
      return 'Each child relation must be father, mother or guardian.';
    }
  }

  return null;
}

module.exports = {
  validateCreate,
  validateUpdate,
  validateLinkChild,
  validateChildren,
};
