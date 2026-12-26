// src/models/curriculum-unlock.model.js
const db = require('../config/database');

class CurriculumUnlockModel {
  async findByCurriculumAndGroup(curriculumId, groupId) {
    const [rows] = await db.execute(
      'SELECT id FROM curriculum_unlocks WHERE curriculum_id = ? AND group_id = ?',
      [curriculumId, groupId]
    );
    return rows[0] || null;
  }

  async create(curriculumId, groupId, unlockedBy) {
    const [result] = await db.execute(
      'INSERT INTO curriculum_unlocks (curriculum_id, group_id, unlocked_by) VALUES (?, ?, ?)',
      [curriculumId, groupId, unlockedBy]
    );
    return result;
  }

  async deleteByIds(curriculumId, groupId) {
    const [result] = await db.execute(
      'DELETE FROM curriculum_unlocks WHERE curriculum_id = ? AND group_id = ?',
      [curriculumId, groupId]
    );
    return result;
  }
}

module.exports = new CurriculumUnlockModel();