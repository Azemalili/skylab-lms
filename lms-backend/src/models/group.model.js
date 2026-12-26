// src/models/group.model.js
const db = require('../config/database');

class GroupModel {
  async findAll(locationId = null) {
    let sql = `
      SELECT g.*, gg.number AS gjenerata_number, p.name AS pack_name, l.name AS location_name
      FROM \`groups\` g
      JOIN gjenerata gg ON gg.id = g.gjenerata_id
      JOIN packs p ON p.id = g.pack_id
      JOIN locations l ON l.id = g.location_id
    `;
    const params = [];
    if (locationId) {
      sql += ' WHERE g.location_id = ?';
      params.push(locationId);
    }
    sql += ' ORDER BY g.id DESC';
    const [rows] = await db.query(sql, params);
    return rows;
  }

  async findById(id) {
    const [rows] = await db.execute('SELECT * FROM `groups` WHERE id = ?', [id]);
    return rows[0] || null;
  }

  async create(gjenerataId, packId, locationId, name, maxStudents, schedule, isActive) {
    const [result] = await db.execute(
      'INSERT INTO `groups` (gjenerata_id, pack_id, location_id, name, max_students, schedule, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [gjenerataId, packId, locationId, name, maxStudents, schedule, isActive]
    );
    return result.insertId;
  }

  async updateById(id, gjenerataId, packId, locationId, name, maxStudents, schedule, isActive) {
    const [result] = await db.execute(
      'UPDATE `groups` SET gjenerata_id=?, pack_id=?, location_id=?, name=?, max_students=?, schedule=?, is_active=? WHERE id=?',
      [gjenerataId, packId, locationId, name, maxStudents, schedule, isActive, id]
    );
    return result;
  }

  async deleteById(id) {
    const [result] = await db.execute('DELETE FROM `groups` WHERE id = ?', [id]);
    return result;
  }

  async checkTeacherOwnsGroup(groupId, teacherId) {
    const [rows] = await db.execute(
      'SELECT id FROM teacher_groups WHERE group_id = ? AND user_id = ? LIMIT 1',
      [groupId, teacherId]
    );
    return rows[0] || null;
  }

  async findCurriculumForGroup(groupId, packId) {
    const [rows] = await db.execute(
      `SELECT c.*,
              CASE WHEN cu.id IS NULL THEN 0 ELSE 1 END AS is_unlocked,
              cu.created_at AS unlocked_at
       FROM curriculum c
       LEFT JOIN curriculum_unlocks cu
         ON cu.curriculum_id = c.id AND cu.group_id = ?
       WHERE c.pack_id = ?
         AND c.location_id = (SELECT location_id FROM \`groups\` WHERE id = ?)
       ORDER BY c.level ASC, c.order_index ASC`,
      [groupId, packId, groupId]
    );
    return rows;
  }
}

module.exports = new GroupModel();
