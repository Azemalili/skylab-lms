// src/api/v1/attendance/attendance.validator.js
const allowedStatuses = ['present', 'absent', 'late'];

function normalizeRecords(body) {
  return Array.isArray(body) ? body : [body];
}

function validateRecord(record) {
  for (const field of ['student_id', 'group_id', 'subject_id', 'date', 'status']) {
    if (record[field] === undefined || record[field] === null || record[field] === '') {
      return `${field} is required in every record.`;
    }
  }

  if (!allowedStatuses.includes(record.status)) {
    return 'status must be present, absent or late.';
  }

  return null;
}

function validateCreate(body) {
  const records = normalizeRecords(body);

  for (const record of records) {
    const error = validateRecord(record);
    if (error) return error;
  }

  return null;
}

function validateUpdate(body) {
  if (!body || !body.status || !allowedStatuses.includes(body.status)) {
    return 'Valid status is required.';
  }

  return null;
}

module.exports = {
  normalizeRecords,
  validateCreate,
  validateUpdate,
};