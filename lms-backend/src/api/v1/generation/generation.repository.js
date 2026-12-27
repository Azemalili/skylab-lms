// src/api/v1/generation/generation.repository.js
const GenerationModel = require('../../../models/generation.model');
const db = require('../../../config/database');

const NUMBER_ATTEMPTS = 10;

const isTakenNumber = (error) =>
  error.code === 'ER_LOCK_DEADLOCK' ||
  (error.code === 'ER_DUP_ENTRY' && String(error.sqlMessage).includes('uq_gjenerata_number'));

class GenerationRepository {
  /** Two people can create a generation at the same moment; whoever is second tries the next number. */
  async createConfigured(data, programIds) {
    for (let attempt = 1; ; attempt += 1) {
      try {
        return await this.createWithNextNumber(data, programIds);
      } catch (error) {
        if (!isTakenNumber(error) || attempt === NUMBER_ATTEMPTS) throw error;
      }
    }
  }

  async createWithNextNumber(data, programIds) {
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      const [[{ number }]] = await connection.execute('SELECT COALESCE(MAX(number), 0) + 1 AS number FROM gjenerata');
      const [generation] = await connection.execute(
        `INSERT INTO gjenerata (location_id, name, number, start_date, end_date, is_active)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [data.locationId, data.name, number, data.startDate, data.endDate, data.isActive]
      );

      const eligible = new Set();
      if (data.groups) {
        const [pairs] = await connection.execute(
          `SELECT st.subject_id, st.user_id FROM subject_tutors st
           JOIN subjects s ON s.id=st.subject_id
           JOIN users u ON u.id=st.user_id AND u.is_active=1 AND u.deleted_at IS NULL
           JOIN user_roles ur ON ur.user_id=u.id AND ur.location_id=s.location_id
           JOIN roles r ON r.id=ur.role_id AND r.name='teacher'
           WHERE s.location_id=?`, [data.locationId]
        );
        for (const pair of pairs) eligible.add(pair.subject_id + ':' + pair.user_id);
      }
      for (const packId of programIds) {
        const [[pack]] = await connection.execute(
          'SELECT id FROM packs WHERE id = ? AND location_id = ? AND is_active = 1 AND archived_at IS NULL',
          [packId, data.locationId]
        );
        if (!pack) {
          const error = new Error('Every selected program must be active in the generation branch.');
          error.statusCode = 422;
          throw error;
        }

        const [templates] = await connection.execute(
          `SELECT id, name, max_students, schedule
           FROM program_group_templates WHERE pack_id = ? AND location_id = ? AND archived_at IS NULL ORDER BY id`,
          [packId, data.locationId]
        );
        if (!templates.length && !data.groups) {
          const error = new Error('Every selected program must have configured groups.');
          error.statusCode = 422;
          throw error;
        }

        await connection.execute(
          'INSERT INTO generation_programs (gjenerata_id, pack_id) VALUES (?, ?)',
          [generation.insertId, packId]
        );

        const groups = data.groups ? data.groups.filter(g => g.pack_id === packId) : templates;
        for (const template of groups) {
          const templateId = data.groups ? template.template_group_id ?? null : template.id;
          if (templateId !== null && !templates.some(t => Number(t.id) === Number(templateId))) {
            throw Object.assign(new Error('Grupi nuk i përket programit të zgjedhur.'), { statusCode: 422 });
          }
          if (data.groups && template.subjects.some(s => !eligible.has(s.subject_id + ':' + s.tutor_user_id))) {
            throw Object.assign(new Error('Mësimdhënësi nuk është i vlefshëm për lëndën e zgjedhur.'), { statusCode: 422 });
          }
          const [assignments] = data.groups ? [template.subjects] : await connection.execute(
            `SELECT pgs.subject_id, pgs.tutor_user_id
             FROM program_group_subjects pgs
             JOIN subject_tutors st
               ON st.subject_id = pgs.subject_id AND st.user_id = pgs.tutor_user_id
             JOIN subjects s ON s.id = pgs.subject_id AND s.location_id = ?
             JOIN user_roles ur ON ur.user_id = pgs.tutor_user_id AND ur.location_id = ?
             JOIN roles r ON r.id = ur.role_id AND r.name = 'teacher'
             JOIN users u ON u.id = pgs.tutor_user_id
               AND u.is_active = 1 AND u.deleted_at IS NULL
             WHERE pgs.template_group_id = ?`,
            [data.locationId, data.locationId, template.id]
          );
          if (!assignments.length) {
            const error = new Error('Every program group must have valid subjects and tutors.');
            error.statusCode = 422;
            throw error;
          }

          const [group] = await connection.execute(
            `INSERT INTO \`groups\`
               (gjenerata_id, pack_id, template_group_id, location_id,
                name, max_students, schedule, is_active)
             VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
            [generation.insertId, packId, templateId, data.locationId,
              template.name.trim(), template.max_students, template.schedule]
          );
          for (const assignment of assignments) {
            await connection.execute(
              `INSERT INTO teacher_groups (user_id, group_id, subject_id)
               VALUES (?, ?, ?)`,
              [assignment.tutor_user_id, group.insertId, assignment.subject_id]
            );
          }
        }
      }

      await connection.commit();
      return generation.insertId;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  async findAll(locationId) {
    return GenerationModel.findAll(locationId);
  }

  async findById(id) {
    return GenerationModel.findById(id);
  }

  async create(locationId, name, number, startDate, endDate, isActive) {
    return GenerationModel.create(locationId, name, number, startDate, endDate, isActive);
  }

  async updateById(id, locationId, name, number, startDate, endDate, isActive) {
    return GenerationModel.updateById(id, locationId, name, number, startDate, endDate, isActive);
  }

  async deleteById(id) {
    return GenerationModel.deleteById(id);
  }
}

module.exports = new GenerationRepository();
