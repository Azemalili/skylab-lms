const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const translateMessage = require('./albanian-message');

const root = path.join(__dirname, '..');
const files = fs.readdirSync(root, { recursive: true })
  .filter((name) => name.endsWith('.js') && !name.endsWith('.test.js') && !name.endsWith('albanian-message.js') && !/^(docs|models)/.test(name))
  .map((name) => ({ name, code: fs.readFileSync(path.join(root, name), 'utf8') }));

const english = /\b(the|is|are|must|not|cannot|be|of|and|or|already|required|has|have|invalid|found|with|created|updated|deleted|removed|saved|successfully|month|year|name|student|group|branch)\b/i;
const readable = (message) => !english.test(message) && !/[a-z]_[a-z]/.test(message);

/** Every sentence written in the server code, whether thrown, returned or sent. */
const sentences = files.flatMap(({ name, code }) =>
  [...code.matchAll(/'([^'\n]*[a-z][^'\n]* [^'\n]*\.(?: [🔒🔓])?)'/gu)].map((match) => ({ name, message: match[1] })));

test('every sentence the server can send is in Albanian', () => {
  assert.ok(sentences.length > 100, `only ${sentences.length} sentences found`);
  const leftovers = sentences.filter(({ message }) => !readable(translateMessage(message)));
  assert.deepEqual(leftovers.map(({ name, message }) => `${name}: ${message} -> ${translateMessage(message)}`), []);
});

test('every required field is named in Albanian', () => {
  const fields = new Set(files.filter(({ name }) => /validator|portal\.service/.test(name))
    .flatMap(({ code }) => [...code.matchAll(/\[((?:\s*'[a-z_]+',?)+)\s*\]/g)])
    .flatMap((match) => [...match[1].matchAll(/'([a-z_]+)'/g)].map((item) => item[1]))
    .filter((field) => /_|name|date|amount|method|title|score|year|birth|phone|email/.test(field) && field !== 'bank_transfer'));
  assert.ok(fields.size > 10, `only ${fields.size} fields found`);
  assert.deepEqual([...fields].filter((field) => !readable(translateMessage(`${field} is required.`))), []);
});

test('messages built from a field, a position or an address are translated', () => {
  assert.equal(translateMessage('first_name is required.'), 'Plotësoni: emri.');
  assert.equal(translateMessage('location_id, name and start_date are required.'), 'Plotësoni: dega, emri dhe data e fillimit.');
  assert.equal(translateMessage('student_id is required in every record.'), 'Plotësoni në çdo regjistrim: nxënësi.');
  assert.equal(translateMessage('payments[2].amount is required.'), 'Pagesa 3: plotësoni: shuma.');
  assert.equal(translateMessage('payments[0].amount must be greater than 0.'), 'Pagesa 1: shuma duhet të jetë më e madhe se 0.');
  assert.equal(translateMessage('payments[0].method is invalid.'), 'Pagesa 1: mënyra e pagesës është e pavlefshme.');
  assert.equal(translateMessage('Route GET /x not found'), 'Adresa GET /x nuk u gjet');
});

test('text that is already Albanian stays as it is', () => {
  assert.equal(translateMessage('Nuk keni leje për këtë degë.'), 'Nuk keni leje për këtë degë.');
});
