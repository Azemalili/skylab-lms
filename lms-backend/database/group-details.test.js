// Needs a local MySQL with every numbered migration applied: npm run test:groups
if (process.env.FILESS_URL) throw new Error('Do not run this test against the shared database.');
require('dotenv').config({ quiet: true });

const { after, before, test } = require('node:test');
const assert = require('node:assert/strict');
const db = require('../src/config/database');
const groups = require('../src/api/v1/group-template/group-template.service');

const suffix = Date.now();
const insert = async (sql, values) => (await db.execute(sql, values))[0].insertId;
let branch;
let pack;
let group;
let unused;

before(async () => {
  branch = await insert('INSERT INTO locations (name) VALUES (?)', [`Details branch ${suffix}`]);
  pack = await insert("INSERT INTO packs (location_id, name, track, age_min, age_max, base_price) VALUES (?, ?, '', 6, 10, 1000)", [branch, `Details program ${suffix}`]);
  const template = (name) => insert('INSERT INTO program_group_templates (location_id, pack_id, name, max_students, schedule) VALUES (?, ?, ?, 12, ?)', [branch, pack, name, 'Monday 17:00']);
  group = await template('Used');
  unused = await template('Unused');
  const [[{ highest }]] = await db.execute('SELECT COALESCE(MAX(number), 0) AS highest FROM gjenerata');
  const copy = async (offset, startDate, templateId) => {
    const generation = await insert('INSERT INTO gjenerata (location_id, number, name, start_date, end_date) VALUES (?, ?, ?, ?, ?)', [branch, highest + offset, `Generation ${offset}`, startDate, '2027-06-30']);
    return { generation, id: await insert('INSERT INTO `groups` (gjenerata_id, pack_id, template_group_id, location_id, name, max_students) VALUES (?, ?, ?, ?, ?, 10)', [generation, pack, templateId, branch, 'Used']) };
  };
  const older = await copy(1, '2026-02-01', group);
  await copy(2, '2026-09-01', group);
  const enroll = async (firstName, lastName, status) => {
    const student = await insert("INSERT INTO students (location_id, first_name, last_name, birthdate, gender) VALUES (?, ?, ?, '2016-01-01', 'F')", [branch, firstName, lastName]);
    await db.execute("INSERT INTO enrollments (student_id, gjenerata_id, group_id, pack_id, base_amount, total_amount, status, enrolled_at) VALUES (?, ?, ?, ?, 1000, 1000, ?, '2026-02-02')", [student, older.generation, older.id, pack, status]);
  };
  await enroll('Zana', 'Berisha', 'active');
  await enroll('Arta', 'Aliu', 'completed');
});

after(async () => {
  for (const sql of [
    'DELETE e FROM enrollments e JOIN `groups` g ON g.id = e.group_id WHERE g.location_id = ?', 'DELETE FROM students WHERE location_id = ?',
    'DELETE FROM `groups` WHERE location_id = ?', 'DELETE FROM gjenerata WHERE location_id = ?',
    'DELETE FROM program_group_templates WHERE location_id = ?', 'DELETE FROM packs WHERE location_id = ?', 'DELETE FROM locations WHERE id = ?',
  ]) await db.execute(sql, [branch]);
  await db.end();
});

test('a group shows the generations that use it, newest first, with their students', async () => {
  const details = await groups.details(group);
  assert.equal(details.name, 'Used');
  assert.deepEqual(details.generations.map((item) => item.name), ['Generation 2', 'Generation 1']);
  assert.deepEqual(details.generations[0].students, []);
  assert.equal(details.generations[1].max_students, 10);
  assert.deepEqual(details.generations[1].students.map(({ first_name, last_name, status }) => [first_name, last_name, status]), [['Arta', 'Aliu', 'completed'], ['Zana', 'Berisha', 'active']]);
});

test('student records carry only what the page shows', async () => {
  const [student] = (await groups.details(group)).generations[1].students;
  assert.deepEqual(Object.keys(student).sort(), ['enrolled_at', 'first_name', 'id', 'last_name', 'status']);
});

test('a group no generation uses has an empty list', async () => {
  assert.deepEqual((await groups.details(unused)).generations, []);
});

test('an unknown group is not found', async () => {
  await assert.rejects(groups.details(0), (error) => error.statusCode === 404);
});

test('the list counts places and active students only in active generations that have not ended', async () => {
  const [[{ highest }]] = await db.execute('SELECT MAX(number) AS highest FROM gjenerata');
  const template = await insert('INSERT INTO program_group_templates (location_id, pack_id, name, max_students, schedule) VALUES (?, ?, ?, 12, ?)', [branch, pack, 'Counted', 'Monday 17:00']);
  const copy = async (offset, endDate, active, statuses) => {
    const generation = await insert("INSERT INTO gjenerata (location_id, number, name, start_date, end_date, is_active) VALUES (?, ?, ?, '2020-01-01', ?, ?)", [branch, highest + offset, `Counted ${offset}`, endDate, active]);
    const copied = await insert('INSERT INTO `groups` (gjenerata_id, pack_id, template_group_id, location_id, name, max_students) VALUES (?, ?, ?, ?, ?, 10)', [generation, pack, template, branch, 'Counted']);
    for (const status of statuses) {
      const student = await insert("INSERT INTO students (location_id, first_name, last_name, birthdate, gender) VALUES (?, 'Test', 'Student', '2016-01-01', 'F')", [branch]);
      await db.execute("INSERT INTO enrollments (student_id, gjenerata_id, group_id, pack_id, base_amount, total_amount, status, enrolled_at) VALUES (?, ?, ?, ?, 1000, 1000, ?, '2026-02-02')", [student, generation, copied, pack, status]);
    }
  };
  await copy(1, '2099-06-30', 1, ['active', 'active', 'dropped']);
  await copy(2, '2099-06-30', 1, []);
  await copy(3, '2020-06-30', 1, ['active']);
  await copy(4, '2099-06-30', 0, ['active']);
  const byName = Object.fromEntries((await groups.list({ location_id: branch })).map((row) => [row.name, row]));
  assert.deepEqual([byName.Counted.places_taken, byName.Counted.places_total], [2, 20]);
  assert.deepEqual([byName.Unused.places_taken, byName.Unused.places_total], [0, 0]);
});
