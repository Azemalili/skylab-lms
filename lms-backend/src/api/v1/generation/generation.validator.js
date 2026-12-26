// src/api/v1/generation/generation.validator.js
function validateCreate(body) {
  if (!body.location_id || !body.name?.trim() || body.number === undefined || body.number === null || !body.start_date) {
    return 'location_id, name, number and start_date are required.';
  }
  if (!Array.isArray(body.program_ids) || body.program_ids.length === 0) {
    return 'At least one configured program is required.';
  }
  return null;
}

function validateUpdate(body) {
  if (!body.location_id || !body.name?.trim() || body.number === undefined || body.number === null || !body.start_date) {
    return 'location_id, name, number and start_date are required.';
  }
  return null;
}

module.exports = {
  validateCreate,
  validateUpdate,
};
