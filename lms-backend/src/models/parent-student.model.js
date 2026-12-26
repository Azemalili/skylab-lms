// src/models/parent-student.model.js
const db = require('../config/database');

class ParentStudentModel {
  async linkChild(parentId, studentId, relation) {
    const [result] = await db.execute(
      'INSERT IGNORE INTO parent_student (parent_id, student_id, relation) VALUES (?, ?, ?)',
      [parentId, studentId, relation]
    );
    return result;
  }

  async unlinkChild(parentId, studentId) {
    const [result] = await db.execute(
      'DELETE FROM parent_student WHERE parent_id = ? AND student_id = ?',
      [parentId, studentId]
    );
    return result;
  }
}

module.exports = new ParentStudentModel();