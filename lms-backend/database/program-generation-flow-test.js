require('dotenv').config();
const db = require('../src/config/database');
const subjectRepository = require('../src/api/v1/subject/subject.repository');
const generationService = require('../src/api/v1/generation/generation.service');
const enrollmentRepository = require('../src/api/v1/enrollment/enrollment.repository');

const assert = (condition, message) => {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
};

(async () => {
  const created = { generation: null, pack: null, subject: null, user: null, assignment: null };
  try {
    const suffix = Date.now();
    let [[teacher]] = await db.execute(
      `SELECT u.id, ur.location_id FROM users u
       JOIN user_roles ur ON ur.user_id = u.id
       JOIN roles r ON r.id = ur.role_id
       WHERE r.name = 'teacher' AND ur.location_id IS NOT NULL
         AND u.is_active = 1 AND u.deleted_at IS NULL LIMIT 1`
    );
    if (!teacher) {
      const [[location]] = await db.execute('SELECT id FROM locations WHERE is_active = 1 LIMIT 1');
      const [[role]] = await db.execute("SELECT id FROM roles WHERE name = 'teacher' LIMIT 1");
      assert(location && role, 'development database needs a location and teacher role');
      const [user] = await db.execute(
        'INSERT INTO users (name, email, password, is_active) VALUES (?, ?, ?, 1)',
        ['Flow Test Tutor', `flow-tutor-${suffix}@example.test`, 'not-a-login-password']
      );
      created.user = user.insertId;
      const [assignment] = await db.execute(
        'INSERT INTO user_roles (user_id, role_id, location_id) VALUES (?, ?, ?)',
        [created.user, role.id, location.id]
      );
      created.assignment = assignment.insertId;
      teacher = { id: created.user, location_id: location.id };
    }

    const [subject] = await db.execute(
      'INSERT INTO subjects (location_id, name) VALUES (?, ?)',
      [teacher.location_id, `Flow subject ${suffix}`]
    );
    created.subject = subject.insertId;
    await subjectRepository.saveTutors(created.subject, [teacher.id]);

    const [pack] = await db.execute(
      `INSERT INTO packs
         (location_id, name, track, age_min, age_max, base_price, description, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      [teacher.location_id, `Flow program ${suffix}`, 'Test', 6, 16, 1000, 'Automated flow test']
    );
    created.pack = pack.insertId;
    const [template] = await db.execute(
      `INSERT INTO program_group_templates
         (location_id, pack_id, name, max_students, schedule, is_active)
       VALUES (?, ?, ?, ?, ?, 1)`,
      [teacher.location_id, created.pack, 'Flow group', 12, 'Monday 17:00']
    );
    await db.execute(
      `INSERT INTO program_group_subjects (template_group_id, subject_id, tutor_user_id)
       VALUES (?, ?, ?)`,
      [template.insertId, created.subject, teacher.id]
    );

    const result = await generationService.create({
      location_id: teacher.location_id,
      name: `Flow generation ${suffix}`,
      number: Number(String(suffix).slice(-8)),
      start_date: '2026-09-01', end_date: '2027-06-01', is_active: 1,
      program_ids: [created.pack],
    });
    created.generation = result.id;

    const [[snapshot]] = await db.execute(
      `SELECT g.id, g.name, g.schedule, tg.user_id, tg.subject_id
       FROM \`groups\` g JOIN teacher_groups tg ON tg.group_id = g.id
       WHERE g.gjenerata_id = ? AND g.pack_id = ?`,
      [created.generation, created.pack]
    );
    assert(snapshot?.name === 'Flow group', 'generation cloned its assigned group');
    assert(snapshot?.schedule === 'Monday 17:00', 'generation cloned the schedule');
    assert(Number(snapshot?.user_id) === Number(teacher.id), 'generation cloned the tutor');
    assert(Number(snapshot?.subject_id) === Number(created.subject), 'generation cloned the subject');
    assert(
      await enrollmentRepository.validPlacement(created.generation, created.pack, snapshot.id),
      'snapshot group is a valid enrollment placement'
    );
    assert(
      !await enrollmentRepository.validPlacement(created.generation, created.pack + 999999, snapshot.id),
      'mismatched program is rejected'
    );

    await db.execute(
      'UPDATE program_group_templates SET name=?, schedule=? WHERE id=?',
      ['Changed later', 'Friday 18:00', template.insertId]
    );
    const [[unchanged]] = await db.execute(
      'SELECT name, schedule FROM `groups` WHERE id = ?', [snapshot.id]
    );
    assert(
      unchanged.name === 'Flow group' && unchanged.schedule === 'Monday 17:00',
      'existing generation remains an immutable snapshot'
    );
    const custom = {
      location_id: teacher.location_id, name: 'Custom ' + suffix,
      number: Number(String(suffix).slice(-8)) + 1, start_date: '2027-09-01',
      program_ids: [created.pack],
      groups: [{ pack_id: created.pack, template_group_id: template.insertId,
        name: 'Custom group', schedule: 'Tuesday 15:00', max_students: 8,
        subjects: [{ subject_id: created.subject, tutor_user_id: Number(teacher.id) }] }],
    };
    await require('node:assert/strict').rejects(generationService.create({
      ...custom, groups: [{ ...custom.groups[0], subjects: [{ subject_id: created.subject, tutor_user_id: 999999999 }] }],
    }), { statusCode: 422 });
    created.custom = (await generationService.create(custom)).id;
    const [[saved]] = await db.execute(
      'SELECT g.name,g.schedule,g.max_students,t.user_id FROM `groups` g JOIN teacher_groups t ON t.group_id=g.id WHERE g.gjenerata_id=?',
      [created.custom]
    );
    assert(saved.name === 'Custom group' && saved.schedule === 'Tuesday 15:00' &&
      saved.max_students === 8 && saved.user_id === teacher.id, 'custom group and teacher saved');
    const [[source]] = await db.execute('SELECT name FROM program_group_templates WHERE id=?', [template.insertId]);
    assert(source.name === 'Changed later', 'customization leaves the program unchanged');
    console.log('PASS: subject tutors -> group setup -> generation snapshot -> enrollment constraint');
  } finally {
    for (const generation of [created.generation, created.custom].filter(Boolean)) {
      await db.execute(
        'DELETE FROM teacher_groups WHERE group_id IN (SELECT id FROM `groups` WHERE gjenerata_id = ?)',
        [generation]
      );
      await db.execute('DELETE FROM `groups` WHERE gjenerata_id = ?', [generation]);
      await db.execute('DELETE FROM generation_programs WHERE gjenerata_id = ?', [generation]);
      await db.execute('DELETE FROM gjenerata WHERE id = ?', [generation]);
    }
    if (created.pack) {
      await db.execute('DELETE FROM program_group_templates WHERE pack_id = ?', [created.pack]);
      await db.execute('DELETE FROM packs WHERE id = ?', [created.pack]);
    }
    if (created.subject) {
      await db.execute('DELETE FROM subject_tutors WHERE subject_id = ?', [created.subject]);
      await db.execute('DELETE FROM subjects WHERE id = ?', [created.subject]);
    }
    if (created.assignment) await db.execute('DELETE FROM user_roles WHERE id = ?', [created.assignment]);
    if (created.user) await db.execute('DELETE FROM users WHERE id = ?', [created.user]);
    await db.end();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
