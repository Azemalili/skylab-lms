// src/api/v1/generation/generation.validator.js
function validateCreate(body) {
  if (!body.location_id || !body.name?.trim() || body.number === undefined || body.number === null || !body.start_date) {
    return 'location_id, name, number and start_date are required.';
  }
  if (!Array.isArray(body.program_ids) || body.program_ids.length === 0) {
    return 'At least one configured program is required.';
  }
  if (body.end_date && body.end_date < body.start_date) return 'Kontrolloni datat e gjeneratës.';
  if (body.groups !== undefined) {
    const programs = new Set(body.program_ids.map(Number));
    const names = new Set();
    const templates = new Set();
    const positive = n => Number.isSafeInteger(n) && n > 0;
    if (!Array.isArray(body.groups) || !body.groups.length) return 'Zgjidhni të paktën një grup.';
    for (const group of body.groups) {
      if (!group || !programs.has(group.pack_id) || typeof group.name !== 'string' ||
          !group.name.trim() || group.name.length > 150 || !positive(group.max_students) ||
          group.max_students > 65535 || typeof group.schedule !== 'string' || group.schedule.length > 255) {
        return 'Kontrolloni programin, emrin, kapacitetin dhe orarin e grupit.';
      }
      const name = group.name.trim().toLowerCase();
      if (names.has(name)) return 'Emrat e grupeve duhet të jenë unikë.';
      names.add(name);
      if (group.template_group_id != null) {
        if (!positive(group.template_group_id) || templates.has(group.template_group_id)) return 'Grup i pavlefshëm.';
        templates.add(group.template_group_id);
      }
      if (!Array.isArray(group.subjects) || !group.subjects.length ||
          group.subjects.some(s => !positive(s?.subject_id) || !positive(s?.tutor_user_id)) ||
          new Set(group.subjects.map(s => s.subject_id)).size !== group.subjects.length) {
        return 'Çdo grup duhet të ketë lëndë të ndryshme dhe mësimdhënës të caktuar.';
      }
    }
    if ([...programs].some(id => !body.groups.some(g => g.pack_id === id))) return 'Çdo program kërkon një grup.';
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
