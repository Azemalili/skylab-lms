// src/api/v1/subject/subject.validator.js
function validateCreate(body) {
  if (!body.location_id) return 'location_id is required.';
  const name = (body.name || '').trim();
  if (!name) {
    return 'name is required.';
  }
  return null;
}

function validateUpdate(body) {
  if (!body.location_id) return 'location_id is required.';
  const name = (body.name || '').trim();
  if (!name) {
    return 'name is required.';
  }
  return null;
}

module.exports = {
  validateCreate,
  validateUpdate,
};
