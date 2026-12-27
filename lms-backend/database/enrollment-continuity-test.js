// Run against local MySQL. Temporary tables exist only for this connection.
const assert = require('node:assert/strict');
const db = require('../src/config/database');
const service = require('../src/api/v1/enrollment/enrollment.service');

async function test() {
  if (!['localhost', '127.0.0.1'].includes(db.pool.config.connectionConfig.host)) throw Error('Local MySQL only');
  const c = await db.getConnection();
  try {
    for (const table of ['students','groups','generation_programs','enrollments','gjenerata','packs']) {
      const [[schema]] = await c.query('SHOW CREATE TABLE ??', [table]);
      await c.query(schema['Create Table'].replace('CREATE TABLE', 'CREATE TEMPORARY TABLE')
        .replace(/,\n  CONSTRAINT [^\n]+ FOREIGN KEY [^\n,]+(?=,|\n)/g, ''));
    }
    await c.query("SET SESSION sql_mode=''");
    await c.query("INSERT INTO students (id, first_name, last_name) VALUES (1,'Demo','Test')");
    await c.query('INSERT INTO gjenerata (id,number) VALUES (1,1),(2,2)');
    await c.query("INSERT INTO packs (id,name) VALUES (1,'A'),(2,'B')");
    await c.query('INSERT INTO generation_programs (gjenerata_id,pack_id) VALUES (1,1),(1,2),(2,2)');
    await c.query("INSERT INTO `groups` (id,gjenerata_id,pack_id,name,max_students,is_active) VALUES (1,1,1,'A',5,1),(2,1,2,'B',5,1),(3,2,2,'C',5,1)");
    db.getConnection = async () => c;
    db.execute = c.execute.bind(c);
    c.release = () => {};
    const data = { student_id: 1, gjenerata_id: 1, group_id: 1, pack_id: 1, base_amount: 500, enrolled_at: '2026-01-01' };
    const original = await service.create(data);
    const moved = { ...data, group_id: 2, pack_id: 2, base_amount: 800, enrolled_at: '2026-02-01' };
    assert.equal((await service.create(moved)).id, original.id);
    const row = await service.show(original.id);
    assert.equal(Number(row.base_amount), 500);
    assert.equal(row.enrolled_at, data.enrolled_at);
    assert.equal(row.pack_id, 2);
    await assert.rejects(service.update(original.id, { ...moved, gjenerata_id: 2 }), { statusCode: 422 });
    assert.equal((await service.show(original.id)).status, 'active');
    const next = await service.update(original.id, { ...moved, gjenerata_id: 2, group_id: 3 });
    assert.notEqual(next.id, original.id);
    assert.equal((await service.show(original.id)).status, 'completed');
    assert.equal((await service.show(next.id)).status, 'active');
    console.log('PASS: program transfer, invalid placement rollback, generation transition');
  } finally { c.destroy(); }
}
test().finally(() => db.end());
