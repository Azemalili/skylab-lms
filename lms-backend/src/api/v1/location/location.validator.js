function validateCreate(body) {
  if (!(body.name || '').trim()) {
    return 'name is required.';
  }
  if (body.time_zone !== undefined) {
    const zone = body.time_zone;
    if (typeof zone !== 'string' || zone.length > 64 || !/^(UTC|[A-Za-z_]+\/[A-Za-z0-9_+/-]+)$/.test(zone)) return 'Invalid branch time zone.';
    try { new Intl.DateTimeFormat('en', { timeZone: zone }); }
    catch { return 'Invalid branch time zone.'; }
  }
  return null;
}

const validateUpdate = validateCreate;

module.exports = {
  validateCreate,
  validateUpdate,
};
