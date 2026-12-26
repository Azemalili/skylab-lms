function validateCreate(body) {
  if (!(body.name || '').trim()) {
    return 'name is required.';
  }
  return null;
}

function validateUpdate(body) {
  if (!(body.name || '').trim()) {
    return 'name is required.';
  }
  return null;
}

module.exports = {
  validateCreate,
  validateUpdate,
};
