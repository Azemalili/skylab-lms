// src/models/audit-log.model.js
const db = require('../config/database');

class AuditLogModel {
  async create(userId, action, model, modelId, ipAddress) {
    try {
      await db.execute(
        `INSERT INTO audit_logs (user_id, action, model, model_id, ip_address)
         VALUES (?, ?, ?, ?, ?)`,
        [userId, action, model, modelId, ipAddress]
      );
    } catch (error) {
      console.error('Audit log error:', error.message);
    }
  }
}

module.exports = new AuditLogModel();