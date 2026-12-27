// Needs a local MySQL with every numbered migration applied: npm run test:overview
if (process.env.FILESS_URL) throw new Error('Do not run this test against the shared database.');
require('dotenv').config({ quiet: true });

const { after, before, test } = require('node:test');
const assert = require('node:assert/strict');
const db = require('../src/config/database');
const overview = require('../src/api/v1/overview/overview.service');

const suffix = Date.now();
const insert = async (sql, values) => (await db.execute(sql, values))[0].insertId;
const monday = new Date('2026-12-14T16:00:00Z'); // Monday 17:00 in Skopje
let branch;
let empty;
let manager;
let tutor;
let robots;

before(async () => {
  branch = await insert('INSERT INTO locations (name) VALUES (?)', [`Overview branch ${suffix}`]);
  empty = await insert('INSERT INTO locations (name) VALUES (?)', [`Overview empty ${suffix}`]);
  const user = (name) => insert("INSERT INTO users (name, email) VALUES (?, ?)", [name, `${name.replace(' ', '.')}-${suffix}@example.test`.toLowerCase()]);
  manager = { id: await user('Test Manager'), roles: [{ role: 'admin', location_id: branch }, { role: 'admin', location_id: empty }] };
  tutor = { id: await user('Test Tutor'), roles: [{ role: 'teacher', location_id: branch }] };
  const pack = await insert("INSERT INTO packs (location_id, name, track, age_min, age_max, base_price) VALUES (?, 'Robotics', '', 6, 10, 1000)", [branch]);
  const subject = await insert('INSERT INTO subjects (location_id, name) VALUES (?, ?)', [branch, `Overview subject ${suffix}`]);
  const [[{ highest }]] = await db.execute('SELECT COALESCE(MAX(number), 0) AS highest FROM gjenerata');
  const generation = (offset, start, end) => insert('INSERT INTO gjenerata (location_id, number, name, start_date, end_date, is_active) VALUES (?, ?, ?, ?, ?, 1)', [branch, highest + offset, `Overview ${offset}`, start, end]);
  const running = await generation(1, '2026-09-01', '2027-06-30');
  const ended = await generation(2, '2026-01-01', '2026-06-30');
  const future = await generation(3, '2027-02-01', '2027-06-30');
  const group = async (name, gen, schedule, from = null, to = null) => {
    const template = await insert('INSERT INTO program_group_templates (location_id, pack_id, name, max_students, schedule, active_from_month, active_to_month) VALUES (?, ?, ?, 10, ?, ?, ?)', [branch, pack, name, schedule, from, to]);
    return insert('INSERT INTO `groups` (gjenerata_id, pack_id, template_group_id, location_id, name, max_students, schedule) VALUES (?, ?, ?, ?, ?, 10, ?)', [gen, pack, template, branch, name, schedule]);
  };
  await group('Evening', running, 'Monday 18:00–19:00');
  robots = await group('Morning', running, 'Monday 10:00–11:30, Thursday 09:00–10:00');
  const unreported = await group('Noon', running, 'Monday 12:00–13:00');
  await group('Ongoing', running, 'Monday 16:30–17:30');
  await group('Other day', running, 'Tuesday 10:00–11:30');
  await group('Out of period', running, 'Monday 09:00–10:00', '2027-02', '2027-03');
  await group('Ended', ended, 'Monday 09:00–10:00');
  await group('Not started', future, 'Monday 09:00–10:00');
  await db.execute('INSERT INTO teacher_groups (user_id, group_id, subject_id) VALUES (?, ?, ?), (?, ?, ?)', [tutor.id, robots, subject, manager.id, unreported, subject]);
  const enroll = async (target, gen, day, status = 'active') => {
    const student = await insert("INSERT INTO students (location_id, first_name, last_name, birthdate, gender) VALUES (?, 'Test', 'Student', '2016-01-01', 'F')", [branch]);
    await db.execute('INSERT INTO enrollments (student_id, gjenerata_id, group_id, pack_id, base_amount, total_amount, status, enrolled_at) VALUES (?, ?, ?, ?, 1000, 1000, ?, ?)', [student, gen, target, pack, status, day]);
    return student;
  };
  const student = await enroll(robots, running, '2026-12-01');
  await enroll(unreported, running, '2026-11-30');
  await enroll(unreported, running, '2026-12-31', 'dropped');
  await db.execute("INSERT INTO attendance (student_id, group_id, subject_id, teacher_id, date, status) VALUES (?, ?, ?, ?, '2026-12-14', 'present')", [student, robots, subject, tutor.id]);
});

after(async () => {
  for (const sql of [
    'DELETE a FROM attendance a JOIN `groups` g ON g.id = a.group_id WHERE g.location_id = ?', 'DELETE e FROM enrollments e JOIN `groups` g ON g.id = e.group_id WHERE g.location_id = ?',
    'DELETE t FROM teacher_groups t JOIN `groups` g ON g.id = t.group_id WHERE g.location_id = ?', 'DELETE FROM students WHERE location_id = ?', 'DELETE FROM `groups` WHERE location_id = ?',
    'DELETE FROM gjenerata WHERE location_id = ?', 'DELETE FROM program_group_templates WHERE location_id = ?', 'DELETE FROM subjects WHERE location_id = ?',
    'DELETE FROM packs WHERE location_id = ?', 'DELETE FROM locations WHERE id = ?',
  ]) await db.execute(sql, [branch]);
  await db.execute('DELETE FROM locations WHERE id = ?', [empty]);
  await db.execute('DELETE FROM users WHERE id IN (?, ?)', [manager.id, tutor.id]);
  await db.end();
});

test('today lists the lessons of running groups in order of time, with their attendance state', async () => {
  const { date, lessons } = await overview.show(branch, manager, 'admin', monday);
  assert.equal(date, '2026-12-14');
  assert.deepEqual(lessons.map((item) => [item.start_time, item.group_name, item.state]), [
    ['10:00', 'Morning', 'saved'], ['12:00', 'Noon', 'missing'], ['16:30', 'Ongoing', 'open'], ['18:00', 'Evening', 'open'],
  ]);
  assert.equal(lessons[0].pack_name, 'Robotics');
  assert.deepEqual(lessons.map((item) => item.teachers), ['Test Tutor', 'Test Manager', null, null]);
});

test('the day follows the time zone of the branch', async () => {
  const { date, lessons } = await overview.show(branch, manager, 'admin', new Date('2026-12-14T23:30:00Z'));
  assert.equal(date, '2026-12-15');
  assert.deepEqual(lessons.map((item) => item.group_name), ['Other day']);
});

test('the numbers count active students, free places and the registrations of the month', async () => {
  const { stats } = await overview.show(branch, manager, 'admin', monday);
  assert.deepEqual(stats, { students: 2, groups: 7, free_places: 68, groups_with_places: 7, month_enrollments: 2 });
});

test('a teacher sees only their own groups', async () => {
  const { stats, lessons } = await overview.show(branch, tutor, 'teacher', monday);
  assert.deepEqual(lessons.map((item) => item.group_name), ['Morning']);
  assert.deepEqual(stats, { students: 1, groups: 1, free_places: 9, groups_with_places: 1, month_enrollments: 1 });
});

test('a branch without data gives zeros and no lessons', async () => {
  const { stats, lessons } = await overview.show(empty, manager, 'admin', monday);
  assert.deepEqual(stats, { students: 0, groups: 0, free_places: 0, groups_with_places: 0, month_enrollments: 0 });
  assert.deepEqual(lessons, []);
});

test('a branch is required', async () => {
  await assert.rejects(overview.show(null, manager, 'administrator', monday), (error) => error.statusCode === 422);
});
