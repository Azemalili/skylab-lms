// src/api/v1/core-value/core-value.validator.js
function validateCreate(body) {
  for (const field of ['location_id', 'subject_id', 'pack_id', 'level', 'name']) {
    if (!body[field]) {
      return `${field} is required.`;
    }
  }
  return null;
}

function validateUpdate(body) {
  for (const field of ['location_id', 'subject_id', 'pack_id', 'level', 'name']) {
    if (!body[field]) {
      return `${field} is required.`;
    }
  }
  return null;
}

function validateEvaluate(body) {
  for (const field of ['enrollment_id', 'core_value_id', 'score', 'month', 'year']) {
    if (body[field] === undefined || body[field] === null || body[field] === '') {
      return `${field} is required.`;
    }
  }

  const score = Number(body.score);
  if (score < 1 || score > 5) {
    return 'Score must be between 1 and 5.';
  }

  const month = Number(body.month);
  if (month < 1 || month > 12) {
    return 'Month must be between 1 and 12.';
  }

  return null;
}

module.exports = {
  validateCreate,
  validateUpdate,
  validateEvaluate,
};
