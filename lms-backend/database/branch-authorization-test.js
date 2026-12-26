process.env.DB_HOST = '127.0.0.1';
process.env.DB_PORT = '8889';
process.env.DB_NAME = 'lms';
process.env.DB_USER = 'root';
process.env.DB_PASS = 'root';
process.env.NODE_ENV = 'test';
process.env.CORS_ORIGIN = 'http://localhost:3000';

const path = require('path');
const dependencyRoot = '/Users/azem/Downloads/lms-backend/node_modules';
const mysql = require(path.join(dependencyRoot, 'mysql2/promise'));
const bcrypt = require(path.join(dependencyRoot, 'bcrypt'));
const supertest = require(path.join(dependencyRoot, 'supertest'));
const app = require('../src/app');

const db = mysql.createPool({
  host: '127.0.0.1',
  port: 8889,
  user: 'root',
  password: 'root',
  database: 'lms',
});

const tag = `branch_test_${Date.now()}`;
const results = [];

function record(name, response, expected) {
  const pass = response.status === expected;
  results.push({
    name,
    expected,
    actual: response.status,
    pass,
    message: response.body && response.body.message,
  });
  return response;
}

async function main() {
  const ids = {};
  try {
    const [locationResult] = await db.execute(
      'INSERT INTO locations (name) VALUES (?), (?)',
      [`${tag} Skopje`, `${tag} Tetovo`]
    );
    ids.skopje = locationResult.insertId;
    ids.tetovo = ids.skopje + 1;

    const password = `${tag}-Password!`;
    const hash = await bcrypt.hash(password, 10);
    const [userResult] = await db.execute(
      'INSERT INTO users (name,email,password,is_active) VALUES (?,?,?,1)',
      [`${tag} User`, `${tag}@example.test`, hash]
    );
    ids.user = userResult.insertId;

    const [roles] = await db.query(
      "SELECT id,name FROM roles WHERE name IN ('head_of_education','teacher','parent')"
    );
    const roleId = Object.fromEntries(roles.map((role) => [role.name, role.id]));
    await db.execute(
      `INSERT INTO user_roles (user_id,role_id,location_id) VALUES
       (?,?,?),(?,?,?),(?,?,?)`,
      [
        ids.user, roleId.head_of_education, ids.skopje,
        ids.user, roleId.teacher, ids.tetovo,
        ids.user, roleId.parent, ids.tetovo,
      ]
    );

    const login = await supertest(app)
      .post('/api/v1/auth/login')
      .send({ email: `${tag}@example.test`, password });
    record('multi-role user can log in', login, 200);
    const token = login.body.data.token;
    const api = (method, url) =>
      supertest(app)[method](url).set('Authorization', `Bearer ${token}`);

    const skopjePack = await api('post', '/api/v1/packs').send({
      location_id: ids.skopje,
      name: `${tag} Skopje Pack`,
      track: 'branch-test',
      age_min: 8,
      age_max: 14,
      base_price: 100,
    });
    record('head can create a pack in Skopje', skopjePack, 201);
    ids.pack = skopjePack.body.data && skopjePack.body.data.id;

    const tetovoPack = await api('post', '/api/v1/packs').send({
      location_id: ids.tetovo,
      name: `${tag} Tetovo Pack`,
      track: 'branch-test',
      age_min: 8,
      age_max: 14,
      base_price: 100,
    });
    record('teacher/parent cannot create a pack in Tetovo', tetovoPack, 403);

    const skopjeList = await api('get', `/api/v1/packs?location_id=${ids.skopje}`);
    record('head can list Skopje packs', skopjeList, 200);

    const tetovoList = await api('get', `/api/v1/packs?location_id=${ids.tetovo}`);
    record('teacher/parent can read Tetovo packs', tetovoList, 200);

    const unscopedList = await api('get', '/api/v1/packs');
    record('branch user cannot make an unscoped list request', unscopedList, 422);

    const skopjeSubject = await api('post', '/api/v1/subjects').send({
      location_id: ids.skopje,
      name: `${tag} Skopje Subject`,
    });
    record('head can create a subject in Skopje', skopjeSubject, 201);
    ids.subject = skopjeSubject.body.data && skopjeSubject.body.data.id;

    const tetovoSubject = await api('post', '/api/v1/subjects').send({
      location_id: ids.tetovo,
      name: `${tag} Tetovo Subject`,
    });
    record('teacher/parent cannot create a subject in Tetovo', tetovoSubject, 403);

    const skopjeStudent = await api('post', '/api/v1/students').send({
      location_id: ids.skopje,
      first_name: 'Branch',
      last_name: tag,
      birthdate: '2014-01-01',
      gender: 'M',
    });
    record('head can create a student profile in Skopje', skopjeStudent, 201);
    ids.student = skopjeStudent.body.data && skopjeStudent.body.data.id;

    const tetovoStudent = await api('post', '/api/v1/students').send({
      location_id: ids.tetovo,
      first_name: 'Branch',
      last_name: `${tag} Tetovo`,
      birthdate: '2014-01-01',
      gender: 'M',
    });
    record('teacher/parent cannot manage Tetovo students', tetovoStudent, 403);

    const crossBranchRead = await api('get', `/api/v1/students/${ids.student}?location_id=${ids.tetovo}`);
    record('resource ownership overrides a misleading location query', crossBranchRead, 200);
    // The middleware resolves ownership from the student record, so the query
    // parameter cannot move the resource into another branch.

    const summary = {
      total: results.length,
      passed: results.filter((result) => result.pass).length,
      failed: results.filter((result) => !result.pass).length,
      results,
    };
    console.log(JSON.stringify(summary, null, 2));
    if (summary.failed) process.exitCode = 1;
  } finally {
    await db.query('SET FOREIGN_KEY_CHECKS=0');
    await db.execute('DELETE FROM audit_logs WHERE user_id=?', [ids.user || 0]);
    await db.execute('DELETE FROM auth_tokens WHERE user_id=?', [ids.user || 0]);
    await db.execute('DELETE FROM user_roles WHERE user_id=?', [ids.user || 0]);
    await db.execute('DELETE FROM students WHERE last_name LIKE ?', [`${tag}%`]);
    await db.execute('DELETE FROM subjects WHERE name LIKE ?', [`${tag}%`]);
    await db.execute('DELETE FROM packs WHERE name LIKE ?', [`${tag}%`]);
    await db.execute('DELETE FROM users WHERE id=?', [ids.user || 0]);
    await db.execute('DELETE FROM locations WHERE name LIKE ?', [`${tag}%`]);
    await db.query('SET FOREIGN_KEY_CHECKS=1');
    await db.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 2;
});
