// src/api/v1/teacher/teacher.validator.js
function validateAssign(body) {
  for (const field of ['group_id', 'subject_id']) {
    if (!body[field]) {
      return `${field} is required.`;
    }
  }
  return null;
}

module.exports = {
  validateAssign,
};