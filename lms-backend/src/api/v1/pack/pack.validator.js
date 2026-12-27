// src/api/v1/pack/pack.validator.js
function validateCreate(body) {
  for (const field of ['location_id', 'name', 'age_min', 'age_max', 'base_price']) {
    if (body[field] === undefined || body[field] === null || body[field] === '') {
      return `${field} is required.`;
    }
  }
  const ageMin = Number(body.age_min);
  const ageMax = Number(body.age_max);
  const basePrice = Number(body.base_price);
  if (!Number.isInteger(ageMin) || ageMin < 0) return 'Minimum age must be a non-negative whole number.';
  if (!Number.isInteger(ageMax) || ageMax < 0) return 'Maximum age must be a non-negative whole number.';
  if (ageMax < ageMin) return 'Maximum age must be greater than or equal to minimum age.';
  if (!Number.isFinite(basePrice) || basePrice < 0) return 'Base price must be a non-negative number.';
  if (body.subject_ids !== undefined && !(Array.isArray(body.subject_ids) &&
    body.subject_ids.every((id) => Number.isInteger(Number(id)) && Number(id) > 0))) {
    return 'subject_ids must be a list of subject ids.';
  }
  return null;
}

function validateUpdate(body) { return validateCreate(body); }

module.exports = {
  validateCreate,
  validateUpdate,
};
