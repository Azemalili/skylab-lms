// src/api/v1/soft-skill/soft-skill.validator.js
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

function validateEvaluate(body) {
  for (const field of ['enrollment_id', 'soft_skill_id', 'score', 'month', 'year']) {
    if (body[field] === undefined || body[field] === null || body[field] === '') {
      return `${field} is required.`;
    }
  }

  const score = Number(body.score);
  // DB comment says 1–3; validator currently says 1–5. Keep as-is for now.
  if (score < 1 || score > 5) {
    return 'Score must be between 1 and 5.';
  }

  const month = Number(body.month);
  if (month < 1 || month > 12) {
    return 'Month must be between 1 and 12.';
  }

  return null;
}

// NEW: optional helper if you want to validate semestral range in query
function validateLevelQuery(query) {
  const { start_month, start_year, end_month, end_year } = query;

  if (!start_month || !start_year || !end_month || !end_year) {
    return 'start_month, start_year, end_month and end_year are required.';
  }

  const sm = Number(start_month);
  const em = Number(end_month);
  const sy = Number(start_year);
  const ey = Number(end_year);

  if (sm < 1 || sm > 12 || em < 1 || em > 12) {
    return 'Months must be between 1 and 12.';
  }

  if (sy > ey || (sy === ey && sm > em)) {
    return 'Start period must be before or equal to end period.';
  }

  return null;
}

module.exports = {
  validateCreate,
  validateUpdate,
  validateEvaluate,
  validateLevelQuery,
};
