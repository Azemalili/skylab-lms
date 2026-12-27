// src/api/v1/pack/pack.repository.js
const PackModel = require('../../../models/pack.model');
const db = require('../../../config/database');

class PackRepository {
  async createWithSubjects(data, subjectIds = []) {
    return this.inTransaction(async (connection) => {
      const [pack] = await connection.execute(
        `INSERT INTO packs (location_id, name, track, age_min, age_max, base_price, is_active)
         VALUES (?, ?, '', ?, ?, ?, ?)`,
        [data.locationId, data.name, data.ageMin, data.ageMax, data.basePrice, data.isActive]
      );
      await this.saveSubjects(connection, pack.insertId, data.locationId, subjectIds);
      return pack.insertId;
    });
  }

  async updateWithSubjects(id, data, subjectIds) {
    await this.inTransaction(async (connection) => {
      await connection.execute(
        'UPDATE packs SET name = ?, age_min = ?, age_max = ?, base_price = ?, is_active = ? WHERE id = ?',
        [data.name, data.ageMin, data.ageMax, data.basePrice, data.isActive, id]
      );
      if (!subjectIds) return;
      await connection.execute('DELETE FROM program_subjects WHERE pack_id = ?', [id]);
      await this.saveSubjects(connection, id, data.locationId, subjectIds);
    });
  }

  async inTransaction(work) {
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      const result = await work(connection);
      await connection.commit();
      return result;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  async saveSubjects(connection, packId, locationId, subjectIds) {
    for (const subjectId of subjectIds) {
      const [result] = await connection.execute(
        `INSERT INTO program_subjects (pack_id, subject_id)
         SELECT ?, id FROM subjects WHERE id = ? AND location_id = ?`,
        [packId, subjectId, locationId]
      );
      if (!result.affectedRows) {
        const error = new Error('Every selected subject must belong to the program branch.');
        error.statusCode = 422;
        throw error;
      }
    }
  }

  async withSubjects(packs) {
    if (!packs.length) return packs;
    const [links] = await db.query(
      `SELECT ps.pack_id, ps.subject_id
       FROM program_subjects ps JOIN subjects s ON s.id = ps.subject_id
       WHERE ps.pack_id IN (?) ORDER BY s.name`,
      [packs.map((pack) => pack.id)]
    );
    return packs.map((pack) => ({
      ...pack,
      subject_ids: links.filter((link) => link.pack_id === pack.id).map((link) => link.subject_id),
    }));
  }

  async findAll(locationId, includeArchived = false) {
    return this.withSubjects(await PackModel.findAll(locationId, includeArchived));
  }

  async findById(id) {
    const pack = await PackModel.findById(id);
    return pack && (await this.withSubjects([pack]))[0];
  }

  async updateById(id, locationId, name, track, ageMin, ageMax, basePrice, description, isActive) {
    return PackModel.updateById(id, locationId, name, track, ageMin, ageMax, basePrice, description, isActive);
  }

  async deleteById(id) {
    return PackModel.deleteById(id);
  }

  async setArchived(id, archived) {
    return PackModel.setArchived(id, archived);
  }
}

module.exports = new PackRepository();
