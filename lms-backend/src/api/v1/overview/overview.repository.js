const db = require('../../../config/database');

// With a teacher id, only the groups that teacher is assigned to count.
const ownGroups = '(? IS NULL OR EXISTS (SELECT 1 FROM teacher_groups own WHERE own.group_id = g.id AND own.user_id = ?))';

class OverviewRepository {
  /** Active students in active generations, the same rule as the students page. */
  async countStudents(locationId, teacherId) {
    const [[row]] = await db.execute(
      `SELECT COUNT(DISTINCT s.id) AS total
       FROM enrollments e
       JOIN \`groups\` g ON g.id = e.group_id
       JOIN gjenerata gen ON gen.id = e.gjenerata_id AND gen.is_active = 1
       JOIN students s ON s.id = e.student_id AND s.deleted_at IS NULL
       WHERE e.status = 'active' AND g.location_id = ? AND ${ownGroups}`,
      [locationId, teacherId, teacherId]
    );
    return Number(row.total);
  }

  /** Places per group, over its copies in active generations that have not ended: the same rule as the groups page. */
  async findPlaces(locationId, day, teacherId) {
    const [rows] = await db.execute(
      `SELECT SUM(g.max_students) AS places_total,
              SUM((SELECT COUNT(*) FROM enrollments e WHERE e.group_id = g.id AND e.status = 'active')) AS places_taken
       FROM \`groups\` g
       JOIN gjenerata gen ON gen.id = g.gjenerata_id AND gen.is_active = 1 AND gen.end_date >= ?
       WHERE g.location_id = ? AND g.template_group_id IS NOT NULL AND ${ownGroups}
       GROUP BY g.template_group_id`,
      [day, locationId, teacherId, teacherId]
    );
    return rows.map((row) => Math.max(0, Number(row.places_total) - Number(row.places_taken)));
  }

  async countEnrollments(locationId, month, teacherId) {
    const [[row]] = await db.execute(
      `SELECT COUNT(*) AS total FROM enrollments e
       JOIN \`groups\` g ON g.id = e.group_id
       WHERE g.location_id = ? AND DATE_FORMAT(e.enrolled_at, '%Y-%m') = ? AND ${ownGroups}`,
      [locationId, month, teacherId, teacherId]
    );
    return Number(row.total);
  }

  /** Groups of the generations that run on this day, within the group's own active period. */
  async findRunningGroups(locationId, day, month, teacherId) {
    const [rows] = await db.execute(
      `SELECT g.id AS group_id, g.name AS group_name, g.schedule, g.pack_id, p.name AS pack_name,
              (SELECT GROUP_CONCAT(DISTINCT u.name ORDER BY u.name SEPARATOR ', ')
               FROM teacher_groups tg JOIN users u ON u.id = tg.user_id WHERE tg.group_id = g.id) AS teachers,
              EXISTS (SELECT 1 FROM attendance a WHERE a.group_id = g.id AND a.date = ?) AS has_attendance
       FROM \`groups\` g
       JOIN gjenerata gen ON gen.id = g.gjenerata_id AND gen.is_active = 1
         AND gen.start_date <= ? AND (gen.end_date IS NULL OR gen.end_date >= ?)
       JOIN packs p ON p.id = g.pack_id
       LEFT JOIN program_group_templates t ON t.id = g.template_group_id
       WHERE g.location_id = ? AND g.is_active = 1
         AND (t.active_from_month IS NULL OR t.active_from_month <= ?)
         AND (t.active_to_month IS NULL OR t.active_to_month >= ?)
         AND ${ownGroups}`,
      [day, day, day, locationId, month, month, teacherId, teacherId]
    );
    return rows;
  }
}

module.exports = new OverviewRepository();
