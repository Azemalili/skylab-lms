// src/api/v1/curriculum/curriculum.validator.js
function validateCreate(body) {
  if (!body.location_id || !body.title || !body.pack_id) {
    return 'location_id, title and pack_id are required.';
  }
  return null;
}

function validateUnlock(body) {
  if (!body.group_id) {
    return 'group_id is required.';
  }
  return null;
}

module.exports = {
  validateCreate,
  validateUnlock,
};
