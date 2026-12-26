// src/api/v1/group/group.validator.js
function validateCreate(body) {
  for (const field of ['gjenerata_id', 'pack_id', 'location_id', 'name']) {
    if (body[field] === undefined || body[field] === null || body[field] === '') {
      return `${field} is required.`;
    }
  }
  return null;
}

function validateUpdate(body) {
  for (const field of ['gjenerata_id', 'pack_id', 'location_id', 'name']) {
    if (body[field] === undefined || body[field] === null || body[field] === '') {
      return `${field} is required.`;
    }
  }
  return null;
}

module.exports = {
  validateCreate,
  validateUpdate,
};