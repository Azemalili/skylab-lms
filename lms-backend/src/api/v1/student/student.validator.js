// src/api/v1/student/student.validator.js
const allowedGenders = ['M', 'F'];

function validateCreate(body) {
  for (const field of ['location_id', 'first_name', 'last_name', 'birthdate', 'gender']) {
    if (!body[field]) {
      return `${field} is required.`;
    }
  }

  if (!allowedGenders.includes(body.gender)) {
    return 'gender must be M or F.';
  }

  return null;
}

function validateUpdate(body) {
  for (const field of ['location_id', 'first_name', 'last_name', 'birthdate', 'gender']) {
    if (!body[field]) {
      return `${field} is required.`;
    }
  }

  if (!allowedGenders.includes(body.gender)) {
    return 'gender must be M or F.';
  }

  return null;
}

module.exports = {
  validateCreate,
  validateUpdate,
};
