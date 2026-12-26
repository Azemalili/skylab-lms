const path = require('path');

const backendRoot = '/Users/azem/Downloads/lms-backend';
require(path.join(backendRoot, 'node_modules/dotenv')).config({
  path: path.join(backendRoot, '.env'),
});
const mysql = require(path.join(backendRoot, 'node_modules/mysql2/promise'));
const bcrypt = require(path.join(backendRoot, 'node_modules/bcrypt'));

const tag = 'frontend_full_test';
const password = 'Frontend-Test-2026!';

const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
});

async function cleanup(connection) {
  await connection.query('SET FOREIGN_KEY_CHECKS=0');
  const [testUsers] = await connection.execute(
    'SELECT id FROM users WHERE email LIKE ?',
    [`${tag}%`]
  );
  const userIds = testUsers.map((row) => row.id);
  if (userIds.length) {
    const placeholders = userIds.map(() => '?').join(',');
    for (const table of ['auth_tokens', 'audit_logs', 'teacher_groups', 'user_roles']) {
      await connection.query(
        `DELETE FROM ${table} WHERE user_id IN (${placeholders})`,
        userIds
      );
    }
    await connection.query(
      `DELETE FROM users WHERE id IN (${placeholders})`,
      userIds
    );
  }
  const [locations] = await connection.execute(
    'SELECT id FROM locations WHERE name = ?',
    ['Frontend Full Test']
  );
  for (const { id } of locations) {
    const [groups] = await connection.execute(
      'SELECT id FROM `groups` WHERE location_id = ?',
      [id]
    );
    const groupIds = groups.map((row) => row.id);
    if (groupIds.length) {
      const placeholders = groupIds.map(() => '?').join(',');
      await connection.query(
        `DELETE FROM attendance WHERE group_id IN (${placeholders})`,
        groupIds
      );
      await connection.query(
        `DELETE FROM teacher_groups WHERE group_id IN (${placeholders})`,
        groupIds
      );
    }
    const [students] = await connection.execute(
      'SELECT id FROM students WHERE location_id = ?',
      [id]
    );
    const studentIds = students.map((row) => row.id);
    if (studentIds.length) {
      const placeholders = studentIds.map(() => '?').join(',');
      await connection.query(
        `DELETE FROM parent_student WHERE student_id IN (${placeholders})`,
        studentIds
      );
      const [enrollments] = await connection.query(
        `SELECT id FROM enrollments WHERE student_id IN (${placeholders})`,
        studentIds
      );
      const enrollmentIds = enrollments.map((row) => row.id);
      if (enrollmentIds.length) {
        const enrollmentPlaceholders = enrollmentIds.map(() => '?').join(',');
        for (const table of [
          'payments',
          'core_value_evaluations',
          'soft_skill_evaluations',
        ]) {
          await connection.query(
            `DELETE FROM ${table} WHERE enrollment_id IN (${enrollmentPlaceholders})`,
            enrollmentIds
          );
        }
        await connection.query(
          `DELETE FROM enrollments WHERE id IN (${enrollmentPlaceholders})`,
          enrollmentIds
        );
      }
    }
    await connection.execute('DELETE FROM parents WHERE location_id = ?', [id]);
    await connection.execute('DELETE FROM students WHERE location_id = ?', [id]);
    await connection.execute('DELETE FROM core_values WHERE location_id = ?', [id]);
    await connection.execute('DELETE FROM soft_skills WHERE location_id = ?', [id]);
    await connection.execute('DELETE FROM `groups` WHERE location_id = ?', [id]);
    await connection.execute('DELETE FROM subjects WHERE location_id = ?', [id]);
    await connection.execute('DELETE FROM gjenerata WHERE location_id = ?', [id]);
    await connection.execute('DELETE FROM packs WHERE location_id = ?', [id]);
    await connection.execute(
      'DELETE FROM soft_skill_categories WHERE location_id = ?',
      [id]
    );
    await connection.execute('DELETE FROM locations WHERE id = ?', [id]);
  }
  await connection.query('SET FOREIGN_KEY_CHECKS=1');
}

async function seed(connection) {
  const passwordHash = await bcrypt.hash(password, 10);
  const [location] = await connection.execute(
    `INSERT INTO locations (name, address, phone, is_active)
     VALUES ('Frontend Full Test', 'Temporary', '000', 1)`
  );
  const locationId = location.insertId;
  const [category] = await connection.execute(
    `INSERT INTO soft_skill_categories
       (location_id, name, description, is_active)
     VALUES (?, 'General', 'Test category', 1)`,
    [locationId]
  );
  const [roleRows] = await connection.execute('SELECT id, name FROM roles');
  const roleIds = Object.fromEntries(roleRows.map((row) => [row.name, row.id]));
  const users = {};
  for (const role of [
    'admin',
    'head_of_education',
    'teacher',
    'parent',
    'student',
  ]) {
    const [user] = await connection.execute(
      `INSERT INTO users (name, email, password, is_active)
       VALUES (?, ?, ?, 1)`,
      [role, `${tag}_${role}@example.test`, passwordHash]
    );
    users[role] = user.insertId;
    await connection.execute(
      'INSERT INTO user_roles (user_id, role_id, location_id) VALUES (?, ?, ?)',
      [user.insertId, roleIds[role], locationId]
    );
  }
  const [program] = await connection.execute(
    `INSERT INTO packs
       (location_id, name, track, age_min, age_max, base_price, description, is_active)
     VALUES (?, 'Test Program', 'coding', 8, 14, 5000, 'Test program', 1)`,
    [locationId]
  );
  const [generation] = await connection.execute(
    `INSERT INTO gjenerata
       (location_id, number, start_date, end_date, is_active)
     VALUES (?, 2026, '2026-01-01', '2026-12-31', 1)`,
    [locationId]
  );
  const [subject] = await connection.execute(
    "INSERT INTO subjects (location_id, name) VALUES (?, 'Robotics')",
    [locationId]
  );
  const [group] = await connection.execute(
    `INSERT INTO \`groups\`
       (gjenerata_id, pack_id, location_id, name, max_students, schedule, is_active)
     VALUES (?, ?, ?, 'Alpha', 12, 'Monday 17:00', 1)`,
    [generation.insertId, program.insertId, locationId]
  );
  const [student] = await connection.execute(
    `INSERT INTO students
       (location_id, user_id, first_name, last_name, birthdate, gender, email, is_active)
     VALUES (?, ?, 'Test', 'Student', '2014-01-01', 'M', 'student@test.local', 1)`,
    [locationId, users.student]
  );
  const [parent] = await connection.execute(
    `INSERT INTO parents
       (location_id, user_id, first_name, last_name, phone, email)
     VALUES (?, ?, 'Test', 'Parent', '070000000', 'parent@test.local')`,
    [locationId, users.parent]
  );
  await connection.execute(
    `INSERT INTO parent_student (parent_id, student_id, relation)
     VALUES (?, ?, 'guardian')`,
    [parent.insertId, student.insertId]
  );
  const [enrollment] = await connection.execute(
    `INSERT INTO enrollments
       (student_id, gjenerata_id, group_id, pack_id, base_amount,
        discount_amount, total_amount, scholarship, status, enrolled_at)
     VALUES (?, ?, ?, ?, 5000, 0, 5000, 0, 'active', '2026-01-05')`,
    [student.insertId, generation.insertId, group.insertId, program.insertId]
  );
  await connection.execute(
    'INSERT INTO teacher_groups (user_id, group_id, subject_id) VALUES (?, ?, ?)',
    [users.teacher, group.insertId, subject.insertId]
  );
  await connection.execute(
    `INSERT INTO attendance
       (student_id, group_id, subject_id, teacher_id, date, status)
     VALUES (?, ?, ?, ?, CURDATE(), 'present')`,
    [student.insertId, group.insertId, subject.insertId, users.teacher]
  );
  await connection.execute(
    `INSERT INTO payments
       (enrollment_id, amount, payment_date, method, created_by)
     VALUES (?, 1000, CURDATE(), 'cash', ?)`,
    [enrollment.insertId, users.admin]
  );
  const [coreValue] = await connection.execute(
    `INSERT INTO core_values
       (location_id, subject_id, pack_id, level, name, description, is_active)
     VALUES (?, ?, ?, 1, 'Teamwork', 'Test value', 1)`,
    [locationId, subject.insertId, program.insertId]
  );
  const [softSkill] = await connection.execute(
    `INSERT INTO soft_skills
       (location_id, category_id, name, description, is_active)
     VALUES (?, ?, 'Communication', 'Test skill', 1)`,
    [locationId, category.insertId]
  );
  await connection.execute(
    `INSERT INTO core_value_evaluations
       (enrollment_id, core_value_id, teacher_id, score, month, year)
     VALUES (?, ?, ?, 4, 7, 2026)`,
    [enrollment.insertId, coreValue.insertId, users.teacher]
  );
  await connection.execute(
    `INSERT INTO soft_skill_evaluations
       (enrollment_id, soft_skill_id, teacher_id, score, month, year)
     VALUES (?, ?, ?, 5, 7, 2026)`,
    [enrollment.insertId, softSkill.insertId, users.teacher]
  );
  return { locationId, users, password };
}

async function main() {
  const connection = await db.getConnection();
  try {
    await cleanup(connection);
    if (process.argv[2] === 'cleanup') {
      console.log(JSON.stringify({ cleaned: true }));
      return;
    }
    await connection.beginTransaction();
    const fixture = await seed(connection);
    await connection.commit();
    console.log(JSON.stringify(fixture));
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
    await db.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
