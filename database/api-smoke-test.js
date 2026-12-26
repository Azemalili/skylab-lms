const path = require('path');

const projectRoot = '/Users/azem/Downloads/lms-backend';
const mysql = require(path.join(projectRoot, 'node_modules/mysql2/promise'));
const bcrypt = require(path.join(projectRoot, 'node_modules/bcrypt'));

const baseUrl = 'http://127.0.0.1:5099/api/v1';
const tag = `codex_api_test_${Date.now()}`;
const results = [];
let token = null;
const tokens = {};

const db = mysql.createPool({
  host: '127.0.0.1',
  port: 8889,
  user: 'root',
  password: 'root',
  database: 'lms',
  connectionLimit: 2,
});

async function request(name, method, route, body, expected = [200, 201]) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  let status = 0;
  let payload = null;
  let error = null;

  try {
    const response = await fetch(`${baseUrl}${route}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(10000),
    });
    status = response.status;
    const text = await response.text();
    try {
      payload = text ? JSON.parse(text) : null;
    } catch {
      payload = text;
    }
  } catch (err) {
    error = err.message;
  }

  const pass = expected.includes(status);
  results.push({
    name,
    method,
    route,
    status,
    pass,
    message: error || (payload && payload.message) || null,
  });
  return { status, payload, pass };
}

async function insert(sql, params = []) {
  const [result] = await db.execute(sql, params);
  return result.insertId;
}

async function main() {
  const ids = {};
  const adminEmail = `${tag}.admin@example.test`;
  const teacherEmail = `${tag}.teacher@example.test`;
  const headEmail = `${tag}.head@example.test`;
  const parentRoleEmail = `${tag}.parent-role@example.test`;
  const studentRoleEmail = `${tag}.student-role@example.test`;
  const globalAdminEmail = `${tag}.administrator@example.test`;
  const invitedEmail = `${tag}.invited@example.test`;
  const password = `Test-${tag}-Password!`;

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    ids.location = await insert(
      'INSERT INTO locations (name, address, phone) VALUES (?, ?, ?)',
      [`${tag} Location`, 'Test address', '000']
    );
    ids.otherLocation = await insert(
      'INSERT INTO locations (name, address, phone) VALUES (?, ?, ?)',
      [`${tag} Other Location`, 'Other test address', '001']
    );
    await insert(
      `INSERT INTO soft_skill_categories
       (location_id, name, description, is_active)
       VALUES (?, 'General', 'Default category for API testing.', 1)`,
      [ids.location]
    );
    ids.admin = await insert(
      'INSERT INTO users (name, email, password, is_active) VALUES (?, ?, ?, 1)',
      [`${tag} Admin`, adminEmail, passwordHash]
    );
    const [testRoles] = await db.execute('SELECT id, name FROM roles');
    const roleIds = Object.fromEntries(testRoles.map((role) => [role.name, role.id]));
    ids.adminAssignment = await insert(
      'INSERT INTO user_roles (user_id, role_id, location_id) VALUES (?, ?, ?)',
      [ids.admin, roleIds.admin, ids.location]
    );

    const roleAccounts = [
      ['head', headEmail, 'head_of_education', ids.location],
      ['teacher', teacherEmail, 'teacher', ids.location],
      ['parentRole', parentRoleEmail, 'parent', ids.location],
      ['studentRole', studentRoleEmail, 'student', ids.location],
      ['globalAdmin', globalAdminEmail, 'administrator', null],
    ];
    for (const [key, email, roleName, locationId] of roleAccounts) {
      ids[key] = await insert(
        'INSERT INTO users (name, email, password, is_active) VALUES (?, ?, ?, 1)',
        [`${tag} ${roleName}`, email, passwordHash]
      );
      await insert(
        'INSERT INTO user_roles (user_id, role_id, location_id) VALUES (?, ?, ?)',
        [ids[key], roleIds[roleName], locationId]
      );
    }

    const login = await request(
      'Auth: login',
      'POST',
      '/auth/login',
      { email: adminEmail, password }
    );
    tokens.admin = login.payload && login.payload.data && login.payload.data.token;
    token = tokens.admin;

    for (const [key, email] of [
      ['head', headEmail],
      ['teacher', teacherEmail],
      ['parent', parentRoleEmail],
      ['student', studentRoleEmail],
      ['administrator', globalAdminEmail],
    ]) {
      const roleLogin = await request(
        `Auth: login as ${key}`,
        'POST',
        '/auth/login',
        { email, password }
      );
      tokens[key] =
        roleLogin.payload && roleLogin.payload.data && roleLogin.payload.data.token;
    }

    token = tokens.admin;
    await request('Auth: current user', 'GET', '/auth/me');

    await request(
      'Users: branch admin list',
      'GET',
      `/users?location_id=${ids.location}`
    );
    token = tokens.administrator;
    await request(
      'Users: global administrator branch list',
      'GET',
      `/users?location_id=${ids.location}`
    );
    token = tokens.teacher;
    await request(
      'Users: teacher cannot list users',
      'GET',
      `/users?location_id=${ids.location}`,
      undefined,
      [403]
    );
    token = tokens.admin;
    await request(
      'Users: branch admin show',
      'GET',
      `/users/${ids.teacher}?location_id=${ids.location}`
    );
    const addedRole = await request(
      'Users: add second branch role',
      'POST',
      `/users/${ids.teacher}/roles`,
      { role: 'parent', location_id: ids.location }
    );
    ids.extraRoleAssignment =
      addedRole.payload && addedRole.payload.data &&
      addedRole.payload.data.assignment_id;
    await request(
      'Users: reject duplicate role',
      'POST',
      `/users/${ids.teacher}/roles`,
      { role: 'parent', location_id: ids.location },
      [409]
    );
    await request(
      'Users: update role assignment',
      'PUT',
      `/users/${ids.teacher}/roles/${ids.extraRoleAssignment}`,
      { role: 'student', location_id: ids.location }
    );
    await request(
      'Users: reject cross-branch role update',
      'PUT',
      `/users/${ids.teacher}/roles/${ids.extraRoleAssignment}`,
      { role: 'student', location_id: ids.otherLocation },
      [403]
    );
    token = tokens.administrator;
    await request(
      'Users: global administrator cannot assign role',
      'POST',
      `/users/${ids.teacher}/roles`,
      { role: 'parent', location_id: ids.location },
      [403]
    );
    token = tokens.admin;
    await request(
      'Users: remove role assignment',
      'DELETE',
      `/users/${ids.teacher}/roles/${ids.extraRoleAssignment}`
    );
    await request(
      'Users: protect last active branch admin',
      'DELETE',
      `/users/${ids.admin}/roles/${ids.adminAssignment}`,
      undefined,
      [409]
    );

    await request(
      'Auth: invite',
      'POST',
      '/auth/invite',
      {
        name: `${tag} Invited`,
        email: invitedEmail,
        role: 'student',
        location_id: ids.location,
      }
    );

    const invitationToken = `${tag}_invitation`;
    ids.invited = await insert(
      'INSERT INTO users (name, email, password, is_active, invitation_token, invitation_sent_at) VALUES (?, ?, ?, 0, ?, NOW())',
      [`${tag} Password User`, `${tag}.password@example.test`, '', invitationToken]
    );
    await request(
      'Auth: set password',
      'POST',
      '/auth/set-password',
      { token: invitationToken, password: `${password}-changed` }
    );

    token = tokens.administrator;
    await request('Locations: global administrator list', 'GET', '/locations');
    token = tokens.admin;
    await request('Locations: show', 'GET', `/locations/${ids.location}`);
    await request(
      'Locations: create',
      'POST',
      '/locations',
      { location_id: ids.location, name: `${tag} Location API`, address: 'API address', phone: '111' }
    );
    await request(
      'Locations: update',
      'PUT',
      `/locations/${ids.location}`,
      { location_id: ids.location, name: `${tag} Location`, address: 'Updated', phone: '222', is_active: 1 }
    );
    ids.locationDelete = await insert(
      'INSERT INTO locations (name) VALUES (?)',
      [`${tag} Location Delete`]
    );
    await request('Locations: delete without a role in target branch', 'DELETE', `/locations/${ids.locationDelete}`, undefined, [403]);

    const pack = await request(
      'Packs: create',
      'POST',
      '/packs',
      {
        location_id: ids.location,
        name: `${tag} Pack`,
        track: 'test',
        age_min: 8,
        age_max: 14,
        base_price: 100,
        description: 'API test pack',
      }
    );
    ids.pack = pack.payload && pack.payload.data && pack.payload.data.id;
    if (!ids.pack) {
      ids.pack = await insert(
        'INSERT INTO packs (location_id, name, track, age_min, age_max, base_price) VALUES (?, ?, ?, 8, 14, 100)',
        [ids.location, `${tag} Pack DB`, 'test']
      );
    }
    token = tokens.parent;
    await request('Packs: parent list', 'GET', `/packs?location_id=${ids.location}`);
    token = tokens.student;
    await request('Packs: student show', 'GET', `/packs/${ids.pack}`);
    token = tokens.admin;
    await request(
      'Packs: update',
      'PUT',
      `/packs/${ids.pack}`,
      {
        location_id: ids.location,
        name: `${tag} Pack`,
        track: 'test',
        age_min: 8,
        age_max: 15,
        base_price: 110,
        description: 'Updated',
        is_active: 1,
      }
    );

    const generation = await request(
      'Generations: create',
      'POST',
      '/generation',
      { location_id: ids.location, number: 900000 + Math.floor(Math.random() * 99999), start_date: '2026-01-01', end_date: '2026-12-31', is_active: 1 }
    );
    ids.generation = generation.payload && generation.payload.data && generation.payload.data.id;
    if (!ids.generation) {
      ids.generation = await insert(
        'INSERT INTO gjenerata (location_id, number, start_date, end_date, is_active) VALUES (?, ?, ?, ?, 1)',
        [ids.location, 900000 + Math.floor(Math.random() * 99999), '2026-01-01', '2026-12-31']
      );
    }
    token = tokens.student;
    await request('Generations: student list', 'GET', `/generation?location_id=${ids.location}`);
    token = tokens.parent;
    await request('Generations: parent show', 'GET', `/generation/${ids.generation}`);
    token = tokens.admin;
    const [[generationRow]] = await db.execute('SELECT number FROM gjenerata WHERE id=?', [ids.generation]);
    await request(
      'Generations: update',
      'PUT',
      `/generation/${ids.generation}`,
      { location_id: ids.location, number: generationRow.number, start_date: '2026-01-01', end_date: '2026-12-31', is_active: 1 }
    );

    token = tokens.head;
    const subject = await request(
      'Subjects: create',
      'POST',
      '/subjects',
      { location_id: ids.location, name: `${tag} Subject` }
    );
    ids.subject = subject.payload && subject.payload.data && subject.payload.data.id;
    if (!ids.subject) ids.subject = await insert('INSERT INTO subjects (location_id, name) VALUES (?, ?)', [ids.location, `${tag} Subject DB`]);
    token = tokens.teacher;
    await request('Subjects: teacher list', 'GET', `/subjects?location_id=${ids.location}`);
    token = tokens.student;
    await request('Subjects: student show', 'GET', `/subjects/${ids.subject}`);
    token = tokens.head;
    await request('Subjects: update', 'PUT', `/subjects/${ids.subject}`, { location_id: ids.location, name: `${tag} Subject Updated` });

    token = tokens.admin;
    const group = await request(
      'Groups: create',
      'POST',
      '/groups',
      {
        gjenerata_id: ids.generation,
        pack_id: ids.pack,
        location_id: ids.location,
        name: `${tag} Group`,
        max_students: 10,
        schedule: 'Monday',
      }
    );
    ids.group = group.payload && group.payload.data && group.payload.data.id;
    if (!ids.group) {
      ids.group = await insert(
        'INSERT INTO `groups` (gjenerata_id, pack_id, location_id, name) VALUES (?, ?, ?, ?)',
        [ids.generation, ids.pack, ids.location, `${tag} Group DB`]
      );
    }
    token = tokens.teacher;
    await request('Groups: teacher list', 'GET', `/groups?location_id=${ids.location}`);
    token = tokens.parent;
    await request('Groups: parent show', 'GET', `/groups/${ids.group}`);
    token = tokens.admin;
    await request(
      'Groups: update',
      'PUT',
      `/groups/${ids.group}`,
      {
        gjenerata_id: ids.generation,
        pack_id: ids.pack,
        location_id: ids.location,
        name: `${tag} Group`,
        max_students: 12,
        schedule: 'Tuesday',
        is_active: 1,
      }
    );

    token = tokens.head;
    const student = await request(
      'Students: create',
      'POST',
      '/students',
      {
        location_id: ids.location,
        first_name: 'API',
        last_name: tag,
        birthdate: '2014-01-01',
        gender: 'M',
        email: `${tag}.student@example.test`,
      }
    );
    ids.student = student.payload && student.payload.data && student.payload.data.id;
    if (!ids.student) {
      ids.student = await insert(
        "INSERT INTO students (location_id,first_name,last_name,birthdate,gender) VALUES (?,'API',?,'2014-01-01','M')",
        [ids.location, tag]
      );
    }
    token = tokens.teacher;
    await request('Students: teacher list', 'GET', `/students?location_id=${ids.location}`);
    token = tokens.head;
    await request('Students: show', 'GET', `/students/${ids.student}`);
    await request(
      'Students: update',
      'PUT',
      `/students/${ids.student}`,
      { location_id: ids.location, first_name: 'API Updated', last_name: tag, birthdate: '2014-01-01', gender: 'M' }
    );

    token = tokens.head;
    const parent = await request(
      'Parents: create',
      'POST',
      '/parents',
      { location_id: ids.location, first_name: 'Parent', last_name: tag, phone: '123', email: `${tag}.parent@example.test` }
    );
    ids.parent = parent.payload && parent.payload.data && parent.payload.data.id;
    if (!ids.parent) {
      ids.parent = await insert(
        "INSERT INTO parents (location_id,first_name,last_name,phone) VALUES (?,'Parent',?,'123')",
        [ids.location, tag]
      );
    }
    await request('Parents: list', 'GET', `/parents?location_id=${ids.location}`);
    await request('Parents: show', 'GET', `/parents/${ids.parent}`);
    await request(
      'Parents: update',
      'PUT',
      `/parents/${ids.parent}`,
      { location_id: ids.location, first_name: 'Parent Updated', last_name: tag, phone: '456' }
    );
    await request(
      'Parents: link child',
      'POST',
      `/parents/${ids.parent}/link`,
      { student_id: ids.student, relation: 'guardian' }
    );
    token = tokens.admin;
    await request(
      'Parents: unlink child',
      'DELETE',
      `/parents/${ids.parent}/unlink/${ids.student}`
    );

    token = tokens.admin;
    const enrollment = await request(
      'Enrollments: create',
      'POST',
      '/enrollments',
      {
        student_id: ids.student,
        gjenerata_id: ids.generation,
        group_id: ids.group,
        pack_id: ids.pack,
        base_amount: 100,
        discount_amount: 10,
        status: 'active',
        enrolled_at: '2026-01-05',
      }
    );
    ids.enrollment = enrollment.payload && enrollment.payload.data && enrollment.payload.data.id;
    if (!ids.enrollment) {
      ids.enrollment = await insert(
        `INSERT INTO enrollments
          (student_id,gjenerata_id,group_id,pack_id,base_amount,discount_amount,total_amount,status,enrolled_at)
         VALUES (?,?,?,?,100,10,90,'active','2026-01-05')`,
        [ids.student, ids.generation, ids.group, ids.pack]
      );
    }
    await request('Enrollments: list', 'GET', `/enrollments?location_id=${ids.location}`);
    await request('Enrollments: show', 'GET', `/enrollments/${ids.enrollment}`);
    await request(
      'Enrollments: update',
      'PUT',
      `/enrollments/${ids.enrollment}`,
      {
        student_id: ids.student,
        gjenerata_id: ids.generation,
        group_id: ids.group,
        pack_id: ids.pack,
        base_amount: 100,
        discount_amount: 5,
        status: 'active',
        enrolled_at: '2026-01-05',
      }
    );

    token = tokens.head;
    await request('Teachers: list', 'GET', `/teachers?location_id=${ids.location}`);
    await request('Teachers: show', 'GET', `/teachers/${ids.teacher}?location_id=${ids.location}`);
    await request(
      'Teachers: assign group',
      'POST',
      `/teachers/${ids.teacher}/assign`,
      { group_id: ids.group, subject_id: ids.subject }
    );
    const [[assignment]] = await db.execute(
      'SELECT id FROM teacher_groups WHERE user_id=? AND group_id=? AND subject_id=?',
      [ids.teacher, ids.group, ids.subject]
    );
    ids.assignment = assignment && assignment.id;
    await request('Teachers: attendance', 'GET', `/teachers/${ids.teacher}/attendance?location_id=${ids.location}`);

    token = tokens.teacher;
    await request(
      'Attendance: create',
      'POST',
      '/attendance',
      {
        student_id: ids.student,
        group_id: ids.group,
        subject_id: ids.subject,
        date: '2026-02-01',
        status: 'present',
      }
    );
    const [[attendance]] = await db.execute(
      'SELECT id FROM attendance WHERE student_id=? AND group_id=? AND subject_id=? AND date=?',
      [ids.student, ids.group, ids.subject, '2026-02-01']
    );
    ids.attendance = attendance && attendance.id;
    await request('Attendance: list', 'GET', `/attendance?location_id=${ids.location}&group_id=${ids.group}&date=2026-02-01`);
    if (ids.attendance) {
      await request(
        'Attendance: update',
        'PUT',
        `/attendance/${ids.attendance}`,
        { status: 'late', notes: 'API test' }
      );
    }

    token = tokens.admin;
    const payment = await request(
      'Payments: create',
      'POST',
      '/payments',
      {
        enrollment_id: ids.enrollment,
        amount: 25,
        payment_date: '2026-02-02',
        method: 'cash',
      }
    );
    ids.payment = payment.payload && payment.payload.data && payment.payload.data.id;
    await request('Payments: list', 'GET', `/payments?location_id=${ids.location}`);
    if (ids.payment) await request('Payments: show', 'GET', `/payments/${ids.payment}`);
    await request(
      'Payments: by enrollment',
      'GET',
      `/payments/enrollment/${ids.enrollment}`
    );
    const bulk = await request(
      'Payments: bulk create',
      'POST',
      '/payments/bulk',
      {
        payments: [{
          enrollment_id: ids.enrollment,
          amount: 15,
          payment_date: '2026-02-03',
          method: 'card',
        }],
      }
    );
    ids.bulkPayment = bulk.payload && bulk.payload.data && bulk.payload.data.ids
      ? bulk.payload.data.ids[0]
      : null;

    token = tokens.head;
    const coreValue = await request(
      'Core values: create',
      'POST',
      '/core-values',
      {
        location_id: ids.location,
        subject_id: ids.subject,
        pack_id: ids.pack,
        level: 1,
        name: `${tag} Core Value`,
      }
    );
    ids.coreValue = coreValue.payload && coreValue.payload.data && coreValue.payload.data.id;
    await request('Core values: list', 'GET', `/core-values?location_id=${ids.location}`);
    if (ids.coreValue) {
      await request('Core values: show', 'GET', `/core-values/${ids.coreValue}`);
      await request(
        'Core values: update',
        'PUT',
        `/core-values/${ids.coreValue}`,
        {
          location_id: ids.location,
          subject_id: ids.subject,
          pack_id: ids.pack,
          level: 1,
          name: `${tag} Core Value Updated`,
        }
      );
      token = tokens.teacher;
      await request(
        'Core values: evaluate',
        'POST',
        '/core-values/evaluate',
        {
          enrollment_id: ids.enrollment,
          core_value_id: ids.coreValue,
          score: 4,
          month: 2,
          year: 2026,
        }
      );
      token = tokens.head;
      await request(
        'Core values: report',
        'GET',
        `/core-values/report/${ids.enrollment}?month=2&year=2026`
      );
    }

    token = tokens.head;
    const softSkill = await request(
      'Soft skills: create',
      'POST',
      '/soft-skills',
      { location_id: ids.location, name: `${tag} Soft Skill`, description: 'API test' }
    );
    ids.softSkill = softSkill.payload && softSkill.payload.data && softSkill.payload.data.id;
    await request('Soft skills: list', 'GET', `/soft-skills?location_id=${ids.location}`);
    if (ids.softSkill) {
      await request('Soft skills: show', 'GET', `/soft-skills/${ids.softSkill}`);
      await request(
        'Soft skills: update',
        'PUT',
        `/soft-skills/${ids.softSkill}`,
        { location_id: ids.location, name: `${tag} Soft Skill Updated`, description: 'Updated' }
      );
      token = tokens.teacher;
      await request(
        'Soft skills: evaluate',
        'POST',
        '/soft-skills/evaluate',
        {
          enrollment_id: ids.enrollment,
          soft_skill_id: ids.softSkill,
          score: 4,
          month: 2,
          year: 2026,
        }
      );
      token = tokens.head;
      await request(
        'Soft skills: report',
        'GET',
        `/soft-skills/report/${ids.enrollment}?month=2&year=2026`
      );
      await request(
        'Soft skills: monthly evaluation',
        'GET',
        `/soft-skills/evaluation/monthly/${ids.enrollment}?month=2&year=2026`
      );
      await request(
        'Soft skills: level evaluation',
        'GET',
        `/soft-skills/evaluation/level/${ids.enrollment}?start_month=1&start_year=2026&end_month=6&end_year=2026`
      );
    }

    token = tokens.head;
    const curriculum = await request(
      'Curriculum: create',
      'POST',
      '/curriculum',
      {
        location_id: ids.location,
        pack_id: ids.pack,
        subject_id: ids.subject,
        level: 1,
        order_index: 1,
        title: `${tag} Lesson`,
      }
    );
    ids.curriculum = curriculum.payload && curriculum.payload.data && curriculum.payload.data.id;
    await request('Curriculum: list', 'GET', `/curriculum?location_id=${ids.location}`);
    if (ids.curriculum) {
      await request('Curriculum: show', 'GET', `/curriculum/${ids.curriculum}`);
      await request(
        'Curriculum: update',
        'PUT',
        `/curriculum/${ids.curriculum}`,
        { title: `${tag} Lesson Updated` }
      );
      token = tokens.teacher;
      await request(
        'Curriculum: unlock',
        'POST',
        `/curriculum/${ids.curriculum}/unlock`,
        { group_id: ids.group }
      );
      token = tokens.student;
      await request('Curriculum: student view for group', 'GET', `/curriculum/group/${ids.group}`);
      token = tokens.teacher;
      await request(
        'Curriculum: lock',
        'DELETE',
        `/curriculum/${ids.curriculum}/unlock/${ids.group}`
      );
    }

    if (ids.assignment) {
      token = tokens.admin;
      await request(
        'Teachers: unassign group',
        'DELETE',
        `/teachers/${ids.teacher}/unassign/${ids.assignment}`
      );
    }

    token = tokens.admin;
    if (ids.attendance) await request('Attendance: delete', 'DELETE', `/attendance/${ids.attendance}`);
    if (ids.payment) await request('Payments: delete', 'DELETE', `/payments/${ids.payment}`);
    if (ids.bulkPayment) await request('Payments: delete bulk fixture', 'DELETE', `/payments/${ids.bulkPayment}`);
    token = tokens.head;
    if (ids.coreValue) await request('Core values: protected delete', 'DELETE', `/core-values/${ids.coreValue}`, undefined, [409]);
    if (ids.softSkill) await request('Soft skills: protected delete', 'DELETE', `/soft-skills/${ids.softSkill}`, undefined, [409]);
    if (ids.curriculum) await request('Curriculum: delete', 'DELETE', `/curriculum/${ids.curriculum}`);
    token = tokens.admin;
    await request('Enrollments: protected delete', 'DELETE', `/enrollments/${ids.enrollment}`, undefined, [409]);
    await request('Parents: delete', 'DELETE', `/parents/${ids.parent}`);
    await request('Students: delete', 'DELETE', `/students/${ids.student}`);
    await request('Groups: protected delete', 'DELETE', `/groups/${ids.group}`, undefined, [409]);
    await request('Subjects: protected delete', 'DELETE', `/subjects/${ids.subject}`, undefined, [409]);
    await request('Generations: protected delete', 'DELETE', `/generation/${ids.generation}`, undefined, [409]);
    await request('Packs: protected delete', 'DELETE', `/packs/${ids.pack}`, undefined, [409]);
    token = tokens.admin;
    await request('Auth: logout', 'POST', '/auth/logout');
  } finally {
    // Targeted cleanup for this run only.
    await db.query('SET FOREIGN_KEY_CHECKS=0');
    for (const table of [
      'curriculum_unlocks',
      'core_value_evaluations',
      'soft_skill_evaluations',
      'invoices',
      'payments',
      'attendance',
      'teacher_groups',
      'parent_student',
      'curriculum',
      'core_values',
      'soft_skills',
      'enrollments',
    ]) {
      if (table === 'soft_skills') {
        await db.execute(`DELETE FROM ${table} WHERE name LIKE ?`, [`${tag}%`]);
      }
    }
    await db.execute('DELETE FROM audit_logs WHERE user_id IN (SELECT id FROM users WHERE email LIKE ?)', [`${tag}%`]);
    await db.execute('DELETE FROM auth_tokens WHERE user_id IN (SELECT id FROM users WHERE email LIKE ?)', [`${tag}%`]);
    await db.execute('DELETE FROM parent_student WHERE parent_id IN (SELECT id FROM parents WHERE last_name=?)', [tag]);
    await db.execute('DELETE FROM attendance WHERE student_id IN (SELECT id FROM students WHERE last_name=?)', [tag]);
    await db.execute('DELETE FROM payments WHERE enrollment_id IN (SELECT id FROM enrollments WHERE student_id IN (SELECT id FROM students WHERE last_name=?))', [tag]);
    await db.execute('DELETE FROM core_value_evaluations WHERE enrollment_id IN (SELECT id FROM enrollments WHERE student_id IN (SELECT id FROM students WHERE last_name=?))', [tag]);
    await db.execute('DELETE FROM soft_skill_evaluations WHERE enrollment_id IN (SELECT id FROM enrollments WHERE student_id IN (SELECT id FROM students WHERE last_name=?))', [tag]);
    await db.execute('DELETE FROM curriculum_unlocks WHERE group_id IN (SELECT id FROM `groups` WHERE name LIKE ?)', [`${tag}%`]);
    await db.execute('DELETE FROM teacher_groups WHERE user_id IN (SELECT id FROM users WHERE email LIKE ?)', [`${tag}%`]);
    await db.execute('DELETE FROM curriculum WHERE title LIKE ?', [`${tag}%`]);
    await db.execute('DELETE FROM core_values WHERE name LIKE ?', [`${tag}%`]);
    await db.execute('DELETE FROM soft_skills WHERE name LIKE ?', [`${tag}%`]);
    await db.execute('DELETE FROM enrollments WHERE student_id IN (SELECT id FROM students WHERE last_name=?)', [tag]);
    await db.execute('DELETE FROM parent_student WHERE student_id IN (SELECT id FROM students WHERE last_name=?)', [tag]);
    await db.execute('DELETE FROM parents WHERE last_name=?', [tag]);
    await db.execute('DELETE FROM students WHERE last_name=?', [tag]);
    await db.execute('DELETE FROM `groups` WHERE name LIKE ?', [`${tag}%`]);
    await db.execute('DELETE FROM subjects WHERE name LIKE ?', [`${tag}%`]);
    await db.execute('DELETE FROM gjenerata WHERE id=?', [ids.generation || 0]);
    await db.execute('DELETE FROM packs WHERE name LIKE ?', [`${tag}%`]);
    await db.execute('DELETE FROM user_roles WHERE user_id IN (SELECT id FROM users WHERE email LIKE ?)', [`${tag}%`]);
    await db.execute('DELETE FROM users WHERE email LIKE ?', [`${tag}%`]);
    await db.execute(
      'DELETE FROM soft_skill_categories WHERE location_id IN (SELECT id FROM locations WHERE name LIKE ?)',
      [`${tag}%`]
    );
    await db.execute('DELETE FROM locations WHERE name LIKE ?', [`${tag}%`]);
    await db.query('SET FOREIGN_KEY_CHECKS=1');
    await db.end();
  }

  const passed = results.filter((r) => r.pass).length;
  const failed = results.length - passed;
  console.log(JSON.stringify({ tag, total: results.length, passed, failed, results }, null, 2));
  if (failed) process.exitCode = 1;
}

main().catch((error) => {
  console.error(JSON.stringify({ fatal: error.message, stack: error.stack }, null, 2));
  process.exitCode = 2;
});
