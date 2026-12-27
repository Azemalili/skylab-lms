// Needs a local MySQL with every numbered migration applied: npm run test:programs
if (process.env.FILESS_URL) throw new Error('Do not run this test against the shared database.');
require('dotenv').config({ quiet: true });

const { after, before, test } = require('node:test');
const assert = require('node:assert/strict');
const db = require('../src/config/database');
const generations = require('../src/api/v1/generation/generation.service');
const packs = require('../src/api/v1/pack/pack.service');
const subjects = require('../src/api/v1/subject/subject.service');

const suffix = Date.now();
const made = { locations: [], user: null };
let branch;
let otherBranch;
let teacher;
let robotics;
let maths;
let foreignSubject;
let counter = 0;

const insert = async (sql, values) => (await db.execute(sql, values))[0].insertId;
const program = (extra = {}) => ({
  location_id: branch, name: `Program ${suffix} ${counter += 1}`, age_min: 6, age_max: 10, base_price: 1000, ...extra,
});
const generation = (programId, extra = {}) => ({
  location_id: branch, name: `Generation ${counter += 1}`, start_date: '2026-09-01', end_date: '2027-06-01',
  is_active: 1, program_ids: [programId], ...extra,
});
const subjectIds = async (id) => (await packs.show(id)).subject_ids;
const refused = (pattern) => (error) => error.statusCode === 422 && pattern.test(error.message);

/** A program that can be used in a generation: one group with a subject and tutor. */
const programWithGroup = async () => {
  const { id } = await packs.create(program());
  const group = await insert(
    'INSERT INTO program_group_templates (location_id, pack_id, name, max_students, schedule, is_active) VALUES (?, ?, ?, 12, ?, 1)',
    [branch, id, `Group ${suffix} ${counter += 1}`, 'Monday 17:00']
  );
  await db.execute('INSERT INTO program_group_subjects (template_group_id, subject_id, tutor_user_id) VALUES (?, ?, ?)', [group, robotics, teacher]);
  return id;
};

before(async () => {
  branch = await insert('INSERT INTO locations (name) VALUES (?)', [`Test branch ${suffix}`]);
  otherBranch = await insert('INSERT INTO locations (name) VALUES (?)', [`Other branch ${suffix}`]);
  made.locations = [branch, otherBranch];
  await db.execute("INSERT IGNORE INTO roles (name) VALUES ('teacher')");
  const [[role]] = await db.execute("SELECT id FROM roles WHERE name = 'teacher'");
  teacher = await insert('INSERT INTO users (name, email, password, is_active) VALUES (?, ?, ?, 1)', ['Test Tutor', `tutor-${suffix}@example.test`, 'not-a-login']);
  made.user = teacher;
  await db.execute('INSERT INTO user_roles (user_id, role_id, location_id) VALUES (?, ?, ?)', [teacher, role.id, branch]);
  robotics = (await subjects.create({ location_id: branch, name: 'Robotics' })).id;
  maths = (await subjects.create({ location_id: branch, name: 'Maths' })).id;
  foreignSubject = (await subjects.create({ location_id: otherBranch, name: 'Elsewhere' })).id;
  await subjects.updateTutors(robotics, { tutor_ids: [teacher] });
});

after(async () => {
  for (const id of made.locations) {
    await db.execute('DELETE tg FROM teacher_groups tg JOIN `groups` g ON g.id = tg.group_id WHERE g.location_id = ?', [id]);
    await db.execute('DELETE FROM `groups` WHERE location_id = ?', [id]);
    await db.execute('DELETE FROM gjenerata WHERE location_id = ?', [id]);
    await db.execute('DELETE FROM program_group_templates WHERE location_id = ?', [id]);
    await db.execute('DELETE FROM packs WHERE location_id = ?', [id]);
    await db.execute('DELETE FROM subjects WHERE location_id = ?', [id]);
  }
  if (made.user) await db.execute('DELETE FROM users WHERE id = ?', [made.user]);
  for (const id of made.locations) await db.execute('DELETE FROM locations WHERE id = ?', [id]);
  await db.end();
});

test('a new generation gets the highest number so far plus one', async () => {
  const pack = await programWithGroup();
  const [[{ highest }]] = await db.execute('SELECT COALESCE(MAX(number), 0) AS highest FROM gjenerata');
  const { id } = await generations.create(generation(pack));
  assert.equal((await generations.show(id)).number, highest + 1);
});

test('a number sent by the browser is ignored', async () => {
  const pack = await programWithGroup();
  const first = await generations.create(generation(pack));
  const second = await generations.create(generation(pack, { number: 987654 }));
  assert.equal((await generations.show(second.id)).number, (await generations.show(first.id)).number + 1);
});

test('generations created at the same moment get different numbers', async () => {
  const pack = await programWithGroup();
  const made = await Promise.all(Array.from({ length: 5 }, () => generations.create(generation(pack))));
  const numbers = await Promise.all(made.map(async ({ id }) => (await generations.show(id)).number));
  assert.equal(new Set(numbers).size, 5);
});

test('editing a generation keeps its number', async () => {
  const pack = await programWithGroup();
  const { id } = await generations.create(generation(pack));
  const { number } = await generations.show(id);
  await generations.update(id, generation(pack, { name: 'Renamed', number: 987654 }));
  const saved = await generations.show(id);
  assert.deepEqual([saved.name, saved.number], ['Renamed', number]);
});

test('a program is saved with its subjects and lists them', async () => {
  const { id } = await packs.create(program({ subject_ids: [robotics, maths, maths] }));
  assert.deepEqual(await subjectIds(id), [maths, robotics]); // By name, each once.
  const listed = (await packs.list({ location_id: branch })).find((row) => row.id === id);
  assert.deepEqual(listed.subject_ids, [maths, robotics]);
});

test('a program can be saved without subjects', async () => {
  const { id } = await packs.create(program());
  assert.deepEqual(await subjectIds(id), []);
});

test('a subject from another branch is refused and no program is left behind', async () => {
  const body = program({ subject_ids: [robotics, foreignSubject] });
  await assert.rejects(packs.create(body), refused(/subject must belong/));
  assert.ok(!(await packs.list({ location_id: branch })).some((row) => row.name === body.name));
});

test('subject_ids must be a list of valid ids', async () => {
  await assert.rejects(packs.create(program({ subject_ids: 'all' })), refused(/subject_ids/));
  await assert.rejects(packs.create(program({ subject_ids: [0] })), refused(/subject_ids/));
});

test('editing a program replaces its subjects', async () => {
  const body = program({ subject_ids: [robotics] });
  const { id } = await packs.create(body);
  await packs.update(id, { ...body, subject_ids: [maths] });
  assert.deepEqual(await subjectIds(id), [maths]);
});

test('a refused edit changes nothing', async () => {
  const body = program({ subject_ids: [robotics] });
  const { id } = await packs.create(body);
  await assert.rejects(packs.update(id, { ...body, name: 'Half saved', subject_ids: [foreignSubject] }), refused(/subject must belong/));
  assert.equal((await packs.show(id)).name, body.name);
  assert.deepEqual(await subjectIds(id), [robotics]);
});

test('editing a program without sending subjects keeps them', async () => {
  const body = program({ subject_ids: [robotics] });
  const { id } = await packs.create(body);
  await packs.update(id, { ...body, subject_ids: undefined });
  assert.deepEqual(await subjectIds(id), [robotics]);
});

test('editing a program without a status keeps it inactive', async () => {
  const body = program({ is_active: 0 });
  const { id } = await packs.create(body);
  await packs.update(id, { ...body, is_active: undefined });
  assert.equal((await packs.show(id)).is_active, 0);
});

test('a subject that is only a program default can still be deleted', async () => {
  const { id: extra } = await subjects.create({ location_id: branch, name: 'Short lived' });
  const { id } = await packs.create(program({ subject_ids: [extra, maths] }));
  await subjects.destroy(extra);
  assert.deepEqual(await subjectIds(id), [maths]);
});
