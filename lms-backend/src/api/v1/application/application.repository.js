const db = require('../../../config/database');

class ApplicationRepository {
  async findAll(locationId) {
    const [rows] = await db.execute(
      `SELECT a.*, s.first_name AS student_first_name, s.last_name AS student_last_name,
              p.first_name AS parent_first_name, p.last_name AS parent_last_name,
              p.email AS parent_email, g.number AS generation_number,
              pk.name AS pack_name, pk.base_price, gr.name AS group_name, gr.schedule
       FROM applications a
       JOIN students s ON s.id = a.student_id
       JOIN parents p ON p.id = a.parent_id
       JOIN gjenerata g ON g.id = a.gjenerata_id
       LEFT JOIN packs pk ON pk.id = a.pack_id
       LEFT JOIN \`groups\` gr ON gr.id = a.group_id
       WHERE a.location_id = ?
       ORDER BY a.created_at DESC`,
      [locationId]
    );
    return rows;
  }

  async findById(id) {
    const [rows] = await db.execute('SELECT * FROM applications WHERE id = ?', [id]);
    return rows[0] || null;
  }

  async validGeneration(id, locationId) {
    const [rows] = await db.execute(
      'SELECT id FROM gjenerata WHERE id = ? AND location_id = ? AND is_active = 1',
      [id, locationId]
    );
    return Boolean(rows[0]);
  }

  async update(id, notes) {
    await db.execute(
      "UPDATE applications SET notes = ? WHERE id = ? AND status = 'pending'",
      [notes, id]
    );
  }

  async remove(id) {
    await db.execute('DELETE FROM applications WHERE id = ?', [id]);
  }

  /** False when the application was no longer pending. */
  async markRejected(id) {
    const [result] = await db.execute("UPDATE applications SET status = 'rejected' WHERE id = ? AND status = 'pending'", [id]);
    return result.affectedRows > 0;
  }

  async markAccepted(id) {
    await db.execute("UPDATE applications SET status = 'approved' WHERE id = ? AND status = 'pending'", [id]);
  }
}

module.exports = new ApplicationRepository();
