const db = require('../../../config/database');

const registrationOpen = 'gen.is_active=1 AND gen.start_date <= ? AND (gen.end_date IS NULL OR gen.end_date >= ?)';

class PortalRepository {
  async profile(table, userId, locationId) {
    const [rows] = await db.execute(
      `SELECT * FROM ${table} WHERE user_id = ? AND location_id = ? AND deleted_at IS NULL`,
      [userId, locationId]
    );
    return rows[0] || null;
  }

  async enrollments(studentId) {
    const [rows] = await db.execute(
      `SELECT e.*, g.name AS group_name, g.schedule,
              p.name AS program_name, gg.number AS generation_number, gg.name AS generation_name,
              gg.is_active AS generation_is_active
       FROM enrollments e
       JOIN \`groups\` g ON g.id = e.group_id
       JOIN packs p ON p.id = e.pack_id
       JOIN gjenerata gg ON gg.id = e.gjenerata_id
       WHERE e.student_id = ? ORDER BY e.enrolled_at DESC`,
      [studentId]
    );
    return rows;
  }

  async attendance(studentId) {
    const [rows] = await db.execute(
      `SELECT a.*, g.name AS group_name, s.name AS subject_name
       FROM attendance a
       JOIN \`groups\` g ON g.id = a.group_id
       JOIN subjects s ON s.id = a.subject_id
       WHERE a.student_id = ? ORDER BY a.date DESC`,
      [studentId]
    );
    return rows;
  }

  async payments(studentId) {
    const [rows] = await db.execute(
      `SELECT p.* FROM payments p
       JOIN enrollments e ON e.id = p.enrollment_id
       WHERE e.student_id = ? ORDER BY p.payment_date DESC`,
      [studentId]
    );
    return rows;
  }

  async evaluations(studentId) {
    const [coreValues] = await db.execute(
      `SELECT cve.*, cv.name, s.name AS subject_name
       FROM core_value_evaluations cve
       JOIN enrollments e ON e.id = cve.enrollment_id
       JOIN core_values cv ON cv.id = cve.core_value_id
       JOIN subjects s ON s.id = cv.subject_id
       WHERE e.student_id = ? ORDER BY cve.year DESC, cve.month DESC`,
      [studentId]
    );
    const [softSkills] = await db.execute(
      `SELECT sse.*, ss.name
       FROM soft_skill_evaluations sse
       JOIN enrollments e ON e.id = sse.enrollment_id
       JOIN soft_skills ss ON ss.id = sse.soft_skill_id
       WHERE e.student_id = ? ORDER BY sse.year DESC, sse.month DESC`,
      [studentId]
    );
    return { core_values: coreValues, soft_skills: softSkills };
  }

  async studentRecords(student) {
    const [enrollments, attendance, payments, evaluations] = await Promise.all([
      this.enrollments(student.id),
      this.attendance(student.id),
      this.payments(student.id),
      this.evaluations(student.id),
    ]);
    const isActive = enrollments.some((enrollment) =>
      enrollment.status === 'active' && Number(enrollment.generation_is_active) === 1
    );
    return { ...student, is_active: Number(isActive), enrollments, attendance, payments, evaluations };
  }

  async parentChildren(parentId, locationId) {
    const [rows] = await db.execute(
      `SELECT s.*, ps.relation
       FROM parent_student ps JOIN students s ON s.id = ps.student_id
       WHERE ps.parent_id = ? AND s.location_id = ? AND s.deleted_at IS NULL
       ORDER BY s.first_name, s.last_name`,
      [parentId, locationId]
    );
    return Promise.all(rows.map((student) => this.studentRecords(student)));
  }

  async activeGenerations(locationId, day) {
    const [rows] = await db.execute(
      `SELECT id, name, number, start_date, end_date
       FROM gjenerata gen WHERE location_id = ? AND ${registrationOpen}
       ORDER BY start_date DESC`,
      [locationId, day, day]
    );
    return rows;
  }

  async applicationOptions(locationId, day) {
    const [rows] = await db.execute(
      `SELECT gp.gjenerata_id, p.id AS pack_id, p.name AS pack_name,
              p.age_min, p.age_max, p.base_price,
              g.id AS group_id, g.name AS group_name, g.max_students, g.schedule,
              CASE WHEN g.schedule <=> pgt.schedule THEN pgt.schedule_json END AS schedule_json, pgt.active_from_month, pgt.active_to_month,
              (SELECT COUNT(*) FROM enrollments e WHERE e.group_id=g.id AND e.status='active') AS enrolled_count
       FROM generation_programs gp
       JOIN gjenerata gen ON gen.id=gp.gjenerata_id AND gen.location_id=? AND ${registrationOpen}
       JOIN packs p ON p.id=gp.pack_id AND p.is_active=1 AND p.archived_at IS NULL
       JOIN \`groups\` g ON g.gjenerata_id=gp.gjenerata_id AND g.pack_id=p.id AND g.is_active=1
       LEFT JOIN program_group_templates pgt ON pgt.id=g.template_group_id
       ORDER BY p.name, g.name`,
      [locationId, day, day]
    );
    const [subjects] = await db.execute(
      `SELECT gp.gjenerata_id, gp.pack_id, s.id, s.name
       FROM generation_programs gp
       JOIN gjenerata gen ON gen.id=gp.gjenerata_id AND gen.location_id=? AND ${registrationOpen}
       JOIN \`groups\` g ON g.gjenerata_id=gp.gjenerata_id AND g.pack_id=gp.pack_id
       JOIN teacher_groups tg ON tg.group_id=g.id
       JOIN subjects s ON s.id=tg.subject_id
       GROUP BY gp.gjenerata_id, gp.pack_id, s.id, s.name ORDER BY s.name`,
      [locationId, day, day]
    );
    const programs = new Map();
    for (const row of rows) {
      const key = `${row.gjenerata_id}:${row.pack_id}`;
      if (!programs.has(key)) programs.set(key, {
        id: row.pack_id, name: row.pack_name, age_min: row.age_min, age_max: row.age_max,
        base_price: row.base_price, subjects: [], groups: [],
      });
      let scheduleDays = row.schedule_json || [];
      if (typeof scheduleDays === 'string') { try { scheduleDays = JSON.parse(scheduleDays); } catch { scheduleDays = []; } }
      programs.get(key).groups.push({
        id: row.group_id, name: row.group_name, max_students: row.max_students,
        available_places: Math.max(Number(row.max_students) - Number(row.enrolled_count), 0),
        schedule: row.schedule, schedule_days: scheduleDays,
        active_from_month: row.active_from_month, active_to_month: row.active_to_month,
      });
    }
    for (const subject of subjects) {
      const program = programs.get(`${subject.gjenerata_id}:${subject.pack_id}`);
      if (program) program.subjects.push({ id: subject.id, name: subject.name });
    }
    const result = {};
    for (const [key, program] of programs) {
      const generationId = key.split(':')[0];
      (result[generationId] ||= []).push(program);
    }
    return result;
  }

  async applications(parentId, locationId) {
    const [rows] = await db.execute(
      `SELECT a.*, s.first_name AS student_first_name, s.last_name AS student_last_name,
              gg.number AS generation_number, gg.name AS generation_name, p.name AS pack_name, g.name AS group_name
       FROM applications a
       JOIN students s ON s.id = a.student_id
       JOIN gjenerata gg ON gg.id = a.gjenerata_id
       LEFT JOIN packs p ON p.id = a.pack_id
       LEFT JOIN \`groups\` g ON g.id = a.group_id
       WHERE a.parent_id = ? AND a.location_id = ?
       ORDER BY a.created_at DESC`,
      [parentId, locationId]
    );
    return rows;
  }

  async ownedChild(parentId, studentId, locationId) {
    const [rows] = await db.execute(
      `SELECT s.*, ps.relation FROM parent_student ps
       JOIN students s ON s.id = ps.student_id
       WHERE ps.parent_id = ? AND s.id = ? AND s.location_id = ? AND s.deleted_at IS NULL`,
      [parentId, studentId, locationId]
    );
    return rows[0] || null;
  }

  async createChild(parentId, locationId, data) {
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      const [result] = await connection.execute(
        `INSERT INTO students
           (location_id, user_id, first_name, last_name, birthdate, gender,
            public_school, phone, email, notes, scholarship, is_active)
         VALUES (?, NULL, ?, ?, ?, ?, ?, NULL, NULL, NULL, 0, 1)`,
        [locationId, data.first_name, data.last_name, data.birthdate, data.gender, data.public_school]
      );
      await connection.execute(
        'INSERT INTO parent_student (parent_id, student_id, relation) VALUES (?, ?, ?)',
        [parentId, result.insertId, data.relation]
      );
      await connection.commit();
      return result.insertId;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  async updateChild(parentId, studentId, locationId, data) {
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      await connection.execute(
        `UPDATE students SET first_name=?, last_name=?, birthdate=?, gender=?, public_school=?
         WHERE id=? AND location_id=? AND deleted_at IS NULL`,
        [data.first_name, data.last_name, data.birthdate, data.gender, data.public_school, studentId, locationId]
      );
      await connection.execute(
        'UPDATE parent_student SET relation=? WHERE parent_id=? AND student_id=?',
        [data.relation, parentId, studentId]
      );
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  async childHistoryCount(studentId) {
    const [rows] = await db.execute(
      `SELECT
         (SELECT COUNT(*) FROM enrollments WHERE student_id=?) +
         (SELECT COUNT(*) FROM applications WHERE student_id=?) AS total`,
      [studentId, studentId]
    );
    return Number(rows[0].total);
  }

  async removeChild(parentId, studentId) {
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      await connection.execute(
        'DELETE FROM parent_student WHERE parent_id=? AND student_id=?',
        [parentId, studentId]
      );
      await connection.execute(
        'UPDATE students SET deleted_at=NOW(), is_active=0 WHERE id=? AND user_id IS NULL',
        [studentId]
      );
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  async ownedApplication(parentId, applicationId, locationId) {
    const [rows] = await db.execute(
      'SELECT * FROM applications WHERE id=? AND parent_id=? AND location_id=?',
      [applicationId, parentId, locationId]
    );
    return rows[0] || null;
  }

  async createApplication(parentId, locationId, studentId, generationId, packId, groupId, notes) {
    const [result] = await db.execute(
      `INSERT INTO applications (location_id,parent_id,student_id,gjenerata_id,pack_id,group_id,status,notes)
       VALUES (?,?,?,?,?,?, 'pending', ?)`,
      [locationId, parentId, studentId, generationId, packId, groupId, notes]
    );
    return result.insertId;
  }

  async existingApplication(studentId, groupId, excludeId = null) {
    const [rows] = await db.execute(
      `SELECT id, status FROM applications
       WHERE student_id=? AND group_id=? AND (? IS NULL OR id<>?) LIMIT 1`,
      [studentId, groupId, excludeId, excludeId]
    );
    return rows[0] || null;
  }

  async activeGeneration(generationId, locationId, day) {
    const [rows] = await db.execute(
      `SELECT id FROM gjenerata gen WHERE id=? AND location_id=? AND ${registrationOpen}`,
      [generationId, locationId, day, day]
    );
    return rows[0] || null;
  }

  async validApplicationPlacement(studentId, generationId, packId, groupId, locationId) {
    const [rows] = await db.execute(
      `SELECT p.age_min, p.age_max, TIMESTAMPDIFF(YEAR, s.birthdate, CURDATE()) AS student_age, g.max_students,
              (SELECT COUNT(*) FROM enrollments e WHERE e.group_id=g.id AND e.status='active') AS enrolled_count
       FROM generation_programs gp
       JOIN packs p ON p.id=gp.pack_id AND p.location_id=? AND p.is_active=1 AND p.archived_at IS NULL
       JOIN \`groups\` g ON g.id=? AND g.gjenerata_id=gp.gjenerata_id AND g.pack_id=gp.pack_id AND g.location_id=? AND g.is_active=1
       JOIN students s ON s.id=? AND s.location_id=? AND s.deleted_at IS NULL
       WHERE gp.gjenerata_id=? AND gp.pack_id=?`,
      [locationId, groupId, locationId, studentId, locationId, generationId, packId]
    );
    const row = rows[0];
    if (!row || Number(row.enrolled_count) >= Number(row.max_students)) return false;
    return Number(row.student_age) >= Number(row.age_min) && Number(row.student_age) <= Number(row.age_max);
  }

  async updateApplication(applicationId, studentId, generationId, packId, groupId, notes) {
    await db.execute(
      `UPDATE applications SET student_id=?, gjenerata_id=?, pack_id=?, group_id=?, notes=?
       WHERE id=? AND status='pending'`,
      [studentId, generationId, packId, groupId, notes, applicationId]
    );
  }

  async deleteApplication(applicationId) {
    await db.execute("DELETE FROM applications WHERE id=? AND status='pending'", [applicationId]);
  }
}

module.exports = new PortalRepository();
