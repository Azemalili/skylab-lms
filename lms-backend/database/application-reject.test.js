// Needs a local MySQL with every numbered migration applied: npm run test:applications
if (process.env.FILESS_URL) throw new Error('Do not run this test against the shared database.');
require('dotenv').config({ quiet: true });

const { after, before, test } = require('node:test');
const assert = require('node:assert/strict');
const db = require('../src/config/database');
const applications = require('../src/api/v1/application/application.service');

const suffix = Date.now();
const insert = async (sql, values) => (await db.execute(sql, values))[0].insertId;
let branch;
let parent;
let generation;

const apply = async (status) => {
  const student = await insert("INSERT INTO students (location_id, first_name, last_name, birthdate, gender) VALUES (?, 'Test', 'Student', '2016-01-01', 'F')", [branch]);
  return insert('INSERT INTO applications (location_id, parent_id, student_id, gjenerata_id, status) VALUES (?, ?, ?, ?, ?)', [branch, parent, student, generation, status]);
};
const statusOf = async (id) => (await applications.show(id)).status;

before(async () => {
  branch = await insert('INSERT INTO locations (name) VALUES (?)', [`Reject branch ${suffix}`]);
  parent = await insert("INSERT INTO parents (location_id, first_name, last_name, email, phone) VALUES (?, 'Test', 'Parent', ?, '070000000')", [branch, `reject-${suffix}@example.test`]);
  const [[{ highest }]] = await db.execute('SELECT COALESCE(MAX(number), 0) AS highest FROM gjenerata');
  generation = await insert("INSERT INTO gjenerata (location_id, number, name, start_date, end_date) VALUES (?, ?, 'Reject', '2026-09-01', '2027-06-30')", [branch, highest + 1]);
});

after(async () => {
  for (const table of ['applications', 'students', 'parents', 'gjenerata']) await db.execute(`DELETE FROM ${table} WHERE location_id = ?`, [branch]);
  await db.execute('DELETE FROM locations WHERE id = ?', [branch]);
  await db.end();
});

test('a pending application can be rejected and stays in the list', async () => {
  const id = await apply('pending');
  await applications.reject(id);
  assert.equal(await statusOf(id), 'rejected');
  assert.ok((await applications.list({ location_id: branch })).some((row) => row.id === id));
});

test('a rejected application can be removed but not accepted', async () => {
  const id = await apply('pending');
  await applications.reject(id);
  await assert.rejects(applications.accept(id, {}), (error) => error.statusCode === 409);
  await applications.destroy(id);
  await assert.rejects(applications.show(id), (error) => error.statusCode === 404);
});

test('an application that is already decided cannot be rejected', async () => {
  for (const status of ['approved', 'rejected', 'cancelled']) {
    const id = await apply(status);
    await assert.rejects(applications.reject(id), (error) => error.statusCode === 409);
    assert.equal(await statusOf(id), status);
  }
});

test('an unknown application is not found', async () => {
  await assert.rejects(applications.reject(0), (error) => error.statusCode === 404);
});
