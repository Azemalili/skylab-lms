const db = require('../../../config/database');

class GroupTemplateRepository {
  async isActiveProgram(packId, locationId) {
    const [rows] = await db.execute(
      'SELECT id FROM packs WHERE id = ? AND location_id = ? AND is_active = 1 AND archived_at IS NULL',
      [packId, locationId]
    );
    return Boolean(rows[0]);
  }

  async findAll(locationId, includeArchived = false) {
    const [rows] = await db.execute(
      `SELECT pgt.*, p.name AS pack_name
       FROM program_group_templates pgt
       LEFT JOIN packs p ON p.id = pgt.pack_id
       WHERE pgt.location_id = ?${includeArchived ? '' : ' AND pgt.archived_at IS NULL'} ORDER BY pgt.name`,
      [locationId]
    );
    const places = await this.findPlaces(locationId);
    return Promise.all(rows.map((row) => this.withSubjects({ ...this.hydrate(row), ...(places.get(row.id) || { places_total: 0, places_taken: 0 }) })));
  }

  /** Places and active students per group, over its copies in active generations that have not ended. */
  async findPlaces(locationId) {
    const [rows] = await db.execute(
      `SELECT g.template_group_id, SUM(g.max_students) AS places_total,
              SUM((SELECT COUNT(*) FROM enrollments e WHERE e.group_id = g.id AND e.status = 'active')) AS places_taken
       FROM \`groups\` g
       JOIN gjenerata gg ON gg.id = g.gjenerata_id AND gg.is_active = 1 AND gg.end_date >= CURRENT_DATE
       WHERE g.location_id = ? AND g.template_group_id IS NOT NULL
       GROUP BY g.template_group_id`, [locationId]
    );
    return new Map(rows.map((row) => [row.template_group_id, { places_total: Number(row.places_total), places_taken: Number(row.places_taken) }]));
  }

  async findById(id) {
    const [rows] = await db.execute(
      `SELECT pgt.*, p.name AS pack_name
       FROM program_group_templates pgt
       LEFT JOIN packs p ON p.id = pgt.pack_id
       WHERE pgt.id = ?`, [id]
    );
    return rows[0] ? this.withSubjects(this.hydrate(rows[0])) : null;
  }

  async withSubjects(row) {
    const [subjects] = await db.execute(
      `SELECT pgs.subject_id, s.name AS subject_name, pgs.tutor_user_id,
              u.name AS tutor_name, u.email AS tutor_email
       FROM program_group_subjects pgs
       JOIN subjects s ON s.id = pgs.subject_id
       JOIN users u ON u.id = pgs.tutor_user_id
       WHERE pgs.template_group_id = ? ORDER BY s.name`, [row.id]
    );
    return { ...row, subjects };
  }

  /** The generations that use this group, newest first, each with its enrolled students. */
  async findGenerations(id) {
    const [generations] = await db.execute(
      `SELECT g.id AS group_id, g.max_students, gg.name, gg.number, gg.start_date, gg.end_date, gg.is_active
       FROM \`groups\` g
       JOIN gjenerata gg ON gg.id = g.gjenerata_id
       WHERE g.template_group_id = ? ORDER BY gg.start_date DESC, gg.number DESC`, [id]
    );
    const [students] = await db.execute(
      `SELECT e.group_id, s.id, s.first_name, s.last_name, e.status, e.enrolled_at
       FROM enrollments e
       JOIN \`groups\` g ON g.id = e.group_id
       JOIN students s ON s.id = e.student_id
       WHERE g.template_group_id = ? ORDER BY s.first_name, s.last_name, e.enrolled_at`, [id]
    );
    return generations.map((generation) => ({
      ...generation,
      students: students.filter((student) => student.group_id === generation.group_id)
        .map(({ group_id: _group, ...student }) => student),
    }));
  }

  hydrate(row) {
    let scheduleDays = row.schedule_json || [];
    if (typeof scheduleDays === 'string') {
      try { scheduleDays = JSON.parse(scheduleDays); } catch { scheduleDays = []; }
    }
    return {
      ...row,
      schedule_days: Array.isArray(scheduleDays) ? scheduleDays.map((item) => ({
        day: item.day || '',
        start_time: item.start_time || item.time || '',
        end_time: item.end_time || '',
      })) : [],
    };
  }

  async create(data) {
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      const [result] = await connection.execute(
        `INSERT INTO program_group_templates
           (location_id, pack_id, name, max_students, schedule, schedule_json,
            is_active, active_from_month, active_to_month)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [data.location_id, data.pack_id, data.name, data.max_students, data.schedule,
          JSON.stringify(data.schedule_days), data.is_active,
          data.active_from_month, data.active_to_month]
      );
      await this.saveSubjects(connection, result.insertId, data.location_id, data.subjects);
      await connection.commit();
      return result.insertId;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally { connection.release(); }
  }

  async update(id, data) {
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      await connection.execute(
        `UPDATE program_group_templates
         SET pack_id = ?, name = ?, max_students = ?, schedule = ?, schedule_json = ?, is_active = ?,
             active_from_month = ?, active_to_month = ?
         WHERE id = ? AND location_id = ?`,
        [data.pack_id, data.name, data.max_students, data.schedule, JSON.stringify(data.schedule_days),
          data.is_active, data.active_from_month, data.active_to_month, id, data.location_id]
      );
      await connection.execute('DELETE FROM program_group_subjects WHERE template_group_id = ?', [id]);
      await this.saveSubjects(connection, id, data.location_id, data.subjects);
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally { connection.release(); }
  }

  async saveSubjects(connection, templateId, locationId, subjects) {
    for (const subject of subjects) {
      const [result] = await connection.execute(
        `INSERT INTO program_group_subjects (template_group_id, subject_id, tutor_user_id)
         SELECT ?, st.subject_id, st.user_id
         FROM subject_tutors st
         JOIN subjects s ON s.id = st.subject_id AND s.location_id = ?
         JOIN users u ON u.id = st.user_id AND u.is_active = 1 AND u.deleted_at IS NULL
         WHERE st.subject_id = ? AND st.user_id = ?`,
        [templateId, locationId, subject.subject_id, subject.tutor_user_id]
      );
      if (!result.affectedRows) {
        const error = new Error('Every selected tutor must be eligible for the subject in this branch.');
        error.statusCode = 422;
        throw error;
      }
    }
  }

  async remove(id) {
    await db.execute('DELETE FROM program_group_templates WHERE id = ? AND pack_id IS NULL', [id]);
  }

  async setArchived(id, archived) {
    await db.execute(
      `UPDATE program_group_templates SET archived_at = ${archived ? 'CURRENT_TIMESTAMP' : 'NULL'}, is_active = ? WHERE id = ?`,
      [archived ? 0 : 1, id]
    );
  }
}

module.exports = new GroupTemplateRepository();
