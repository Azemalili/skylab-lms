const db = require('../config/database');

const numberOrNull = (value) => {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : null;
};

async function scalar(sql, params) {
  const [rows] = await db.execute(sql, params);
  return rows[0] ? numberOrNull(rows[0].location_id) : null;
}

async function resolveRequestLocation(req) {
  const base = req.baseUrl;
  const id = numberOrNull(req.params.id);
  const body = req.body || {};

  if (base.endsWith('/auth') && req.path === '/invite') {
    return numberOrNull(body.location_id);
  }

  if (base.endsWith('/locations')) {
    return id || numberOrNull(body.location_id) || numberOrNull(req.query.location_id);
  }

  if (base.endsWith('/packs')) {
    if (!id) return numberOrNull(body.location_id) || numberOrNull(req.query.location_id);
    return scalar('SELECT location_id FROM packs WHERE id = ?', [id]);
  }

  if (base.endsWith('/generation')) {
    if (!id) return numberOrNull(body.location_id) || numberOrNull(req.query.location_id);
    return scalar('SELECT location_id FROM gjenerata WHERE id = ?', [id]);
  }

  if (base.endsWith('/groups')) {
    if (!id) return numberOrNull(body.location_id) || numberOrNull(req.query.location_id);
    return scalar('SELECT location_id FROM `groups` WHERE id = ?', [id]);
  }

  if (base.endsWith('/group-templates')) {
    if (!id) return numberOrNull(body.location_id) || numberOrNull(req.query.location_id);
    return scalar('SELECT location_id FROM program_group_templates WHERE id = ?', [id]);
  }

  if (base.endsWith('/students')) {
    if (!id) return numberOrNull(body.location_id) || numberOrNull(req.query.location_id);
    return scalar('SELECT location_id FROM students WHERE id = ?', [id]);
  }

  if (base.endsWith('/parents')) {
    if (!id) return numberOrNull(body.location_id) || numberOrNull(req.query.location_id);
    return scalar('SELECT location_id FROM parents WHERE id = ?', [id]);
  }

  if (base.endsWith('/subjects')) {
    if (!id) return numberOrNull(body.location_id) || numberOrNull(req.query.location_id);
    return scalar('SELECT location_id FROM subjects WHERE id = ?', [id]);
  }

  if (base.endsWith('/enrollments')) {
    const groupId = numberOrNull(body.group_id);
    if (groupId) return scalar('SELECT location_id FROM `groups` WHERE id = ?', [groupId]);
    if (!id) return numberOrNull(req.query.location_id);
    return scalar(
      'SELECT g.location_id FROM enrollments e JOIN `groups` g ON g.id=e.group_id WHERE e.id=?',
      [id]
    );
  }

  if (base.endsWith('/applications')) {
    if (!id) return numberOrNull(req.query.location_id);
    return scalar('SELECT location_id FROM applications WHERE id = ?', [id]);
  }

  if (base.endsWith('/payments')) {
    if (Array.isArray(body.payments) && body.payments.length > 0) {
      const locationIds = new Set();
      for (const payment of body.payments) {
        const enrollmentId = numberOrNull(payment.enrollment_id);
        const locationId = enrollmentId
          ? await scalar(
              'SELECT g.location_id FROM enrollments e JOIN `groups` g ON g.id=e.group_id WHERE e.id=?',
              [enrollmentId]
            )
          : null;
        if (locationId) locationIds.add(locationId);
      }
      if (locationIds.size !== 1) return null;
      return [...locationIds][0];
    }
    const enrollmentId = numberOrNull(body.enrollment_id || req.params.enrollmentId);
    if (enrollmentId) {
      return scalar(
        'SELECT g.location_id FROM enrollments e JOIN `groups` g ON g.id=e.group_id WHERE e.id=?',
        [enrollmentId]
      );
    }
    if (!id) return numberOrNull(req.query.location_id);
    return scalar(
      `SELECT g.location_id
       FROM payments p
       JOIN enrollments e ON e.id=p.enrollment_id
       JOIN \`groups\` g ON g.id=e.group_id
       WHERE p.id=?`,
      [id]
    );
  }

  if (base.endsWith('/attendance')) {
    const attendanceBody = Array.isArray(body) ? body[0] || {} : body;
    if (Array.isArray(body)) {
      const groupIds = new Set(body.map((record) => numberOrNull(record.group_id)));
      if (groupIds.size !== 1) return null;
    }
    const groupId = numberOrNull(attendanceBody.group_id || req.query.group_id);
    if (groupId) return scalar('SELECT location_id FROM `groups` WHERE id=?', [groupId]);
    if (!id) return numberOrNull(req.query.location_id);
    return scalar(
      'SELECT g.location_id FROM attendance a JOIN `groups` g ON g.id=a.group_id WHERE a.id=?',
      [id]
    );
  }

  if (base.endsWith('/core-values')) {
    const enrollmentId = numberOrNull(body.enrollment_id || req.params.enrollmentId);
    if (enrollmentId) {
      return scalar(
        'SELECT g.location_id FROM enrollments e JOIN `groups` g ON g.id=e.group_id WHERE e.id=?',
        [enrollmentId]
      );
    }
    if (!id) return numberOrNull(body.location_id) || numberOrNull(req.query.location_id);
    return scalar('SELECT location_id FROM core_values WHERE id=?', [id]);
  }

  if (base.endsWith('/soft-skills')) {
    const enrollmentId = numberOrNull(body.enrollment_id || req.params.enrollmentId);
    if (enrollmentId) {
      return scalar(
        'SELECT g.location_id FROM enrollments e JOIN `groups` g ON g.id=e.group_id WHERE e.id=?',
        [enrollmentId]
      );
    }
    if (!id) return numberOrNull(body.location_id) || numberOrNull(req.query.location_id);
    return scalar('SELECT location_id FROM soft_skills WHERE id=?', [id]);
  }

  if (base.endsWith('/curriculum')) {
    const groupId = numberOrNull(body.group_id || req.params.groupId);
    if (groupId) return scalar('SELECT location_id FROM `groups` WHERE id=?', [groupId]);
    if (!id) return numberOrNull(body.location_id) || numberOrNull(req.query.location_id);
    return scalar('SELECT location_id FROM curriculum WHERE id=?', [id]);
  }

  if (base.endsWith('/teachers')) {
    const groupId = numberOrNull(body.group_id);
    if (groupId) return scalar('SELECT location_id FROM `groups` WHERE id=?', [groupId]);
    const assignmentId = numberOrNull(req.params.assignmentId);
    if (assignmentId) {
      return scalar(
        'SELECT g.location_id FROM teacher_groups tg JOIN `groups` g ON g.id=tg.group_id WHERE tg.id=?',
        [assignmentId]
      );
    }
    return numberOrNull(req.query.location_id);
  }

  if (base.endsWith('/users')) {
    const assignmentId = numberOrNull(req.params.assignmentId);
    if (assignmentId) {
      return scalar('SELECT location_id FROM user_roles WHERE id = ?', [assignmentId]);
    }
    return numberOrNull(body.location_id) || numberOrNull(req.query.location_id);
  }

  return numberOrNull(body.location_id) || numberOrNull(req.query.location_id);
}

async function validateReferencedLocations(req, expectedLocationId) {
  if (!['POST', 'PUT', 'PATCH'].includes(req.method)) return true;

  const base = req.baseUrl;
  const bodies = Array.isArray(req.body) ? req.body : [req.body || {}];
  const lookups = [];

  for (const body of bodies) {
    if (base.endsWith('/groups')) {
      lookups.push(['SELECT location_id FROM gjenerata WHERE id=?', body.gjenerata_id]);
      lookups.push(['SELECT location_id FROM packs WHERE id=?', body.pack_id]);
    } else if (base.endsWith('/enrollments')) {
      lookups.push(['SELECT location_id FROM students WHERE id=?', body.student_id]);
      lookups.push(['SELECT location_id FROM gjenerata WHERE id=?', body.gjenerata_id]);
      lookups.push(['SELECT location_id FROM `groups` WHERE id=?', body.group_id]);
      lookups.push(['SELECT location_id FROM packs WHERE id=?', body.pack_id]);
    } else if (base.endsWith('/attendance')) {
      lookups.push(['SELECT location_id FROM students WHERE id=?', body.student_id]);
      lookups.push(['SELECT location_id FROM `groups` WHERE id=?', body.group_id]);
      lookups.push(['SELECT location_id FROM subjects WHERE id=?', body.subject_id]);
    } else if (base.endsWith('/parents') && body.student_id) {
      lookups.push(['SELECT location_id FROM students WHERE id=?', body.student_id]);
    } else if (base.endsWith('/teachers') && body.group_id) {
      lookups.push(['SELECT location_id FROM `groups` WHERE id=?', body.group_id]);
      lookups.push(['SELECT location_id FROM subjects WHERE id=?', body.subject_id]);
    } else if (base.endsWith('/core-values')) {
      if (body.enrollment_id) {
        lookups.push([
          'SELECT g.location_id FROM enrollments e JOIN `groups` g ON g.id=e.group_id WHERE e.id=?',
          body.enrollment_id,
        ]);
        lookups.push(['SELECT location_id FROM core_values WHERE id=?', body.core_value_id]);
      } else {
        lookups.push(['SELECT location_id FROM subjects WHERE id=?', body.subject_id]);
        lookups.push(['SELECT location_id FROM packs WHERE id=?', body.pack_id]);
      }
    } else if (base.endsWith('/soft-skills') && body.enrollment_id) {
      lookups.push([
        'SELECT g.location_id FROM enrollments e JOIN `groups` g ON g.id=e.group_id WHERE e.id=?',
        body.enrollment_id,
      ]);
      lookups.push(['SELECT location_id FROM soft_skills WHERE id=?', body.soft_skill_id]);
    } else if (base.endsWith('/curriculum')) {
      if (body.group_id) {
        lookups.push(['SELECT location_id FROM `groups` WHERE id=?', body.group_id]);
        if (req.params.id) {
          lookups.push(['SELECT location_id FROM curriculum WHERE id=?', req.params.id]);
        }
      } else {
        lookups.push(['SELECT location_id FROM packs WHERE id=?', body.pack_id]);
        if (body.subject_id) {
          lookups.push(['SELECT location_id FROM subjects WHERE id=?', body.subject_id]);
        }
      }
    }
  }

  for (const [sql, rawId] of lookups) {
    const id = numberOrNull(rawId);
    if (!id) continue;
    const locationId = await scalar(sql, [id]);
    if (!locationId || locationId !== expectedLocationId) return false;
  }

  return true;
}

function roleLocations(user, allowedRoles) {
  return (user.roles || [])
    .filter((assignment) =>
      allowedRoles.includes(assignment.role) && assignment.location_id !== null
    )
    .map((assignment) => Number(assignment.location_id));
}

function isGlobalAdministrator(user) {
  return (user.roles || []).some(
    (assignment) =>
      assignment.role === 'administrator' && assignment.location_id === null
  );
}

module.exports = {
  isGlobalAdministrator,
  resolveRequestLocation,
  roleLocations,
  validateReferencedLocations,
};
