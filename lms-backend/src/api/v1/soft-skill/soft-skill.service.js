// src/api/v1/soft-skill/soft-skill.service.js
const repository = require('./soft-skill.repository');
const {
  validateCreate,
  validateUpdate,
  validateEvaluate,
  validateLevelQuery,
} = require('./soft-skill.validator');

class SoftSkillService {
  async list(query) {
    return repository.findAll(query.location_id || null);
  }

  async show(id) {
    const row = await repository.findById(id);
    if (!row) {
      const err = new Error('Soft skill not found.');
      err.statusCode = 404;
      throw err;
    }
    return row;
  }

  async create(body) {
    const error = validateCreate(body);
    if (error) {
      const err = new Error(error);
      err.statusCode = 422;
      throw err;
    }

    const id = await repository.create(
      Number(body.location_id),
      body.name.trim(),
      (body.description || '').trim() || null,
      body.is_active !== undefined ? Number(body.is_active) : 1
    );

    return { id, message: 'Soft skill created.' };
  }

  async update(id, body) {
    const error = validateUpdate(body);
    if (error) {
      const err = new Error(error);
      err.statusCode = 422;
      throw err;
    }

    const exists = await repository.checkExists(id);
    if (!exists) {
      const err = new Error('Soft skill not found.');
      err.statusCode = 404;
      throw err;
    }

    await repository.updateById(
      id,
      Number(body.location_id),
      body.name.trim(),
      (body.description || '').trim() || null,
      body.is_active !== undefined ? Number(body.is_active) : 1
    );

    return { message: 'Soft skill updated.' };
  }

  async destroy(id) {
    const exists = await repository.checkExists(id);
    if (!exists) {
      const err = new Error('Soft skill not found.');
      err.statusCode = 404;
      throw err;
    }

    try {
      await repository.deleteById(id);
      return { message: 'Soft skill deleted.' };
    } catch (err) {
      if (err.code === 'ER_ROW_IS_REFERENCED_2') {
        const error = new Error('Cannot delete: this soft skill has evaluations.');
        error.statusCode = 409;
        throw error;
      }
      throw err;
    }
  }

  async evaluate(body, user) {
    const error = validateEvaluate(body);
    if (error) {
      const err = new Error(error);
      err.statusCode = 422;
      throw err;
    }

    await repository.upsertEvaluation(
      Number(body.enrollment_id),
      user.id,
      Number(body.soft_skill_id),
      Number(body.score),
      Number(body.month),
      Number(body.year)
    );

    return { message: 'Evaluation saved.' };
  }

  // Existing raw report (if you still use it elsewhere)
  async report(enrollmentId, query) {
    return repository.getReport(
      enrollmentId,
      query.month || null,
      query.year || null
    );
  }

  // Monthly evaluation structure for monthly soft-skills-report
  async getMonthlyEvaluation(enrollmentId, query) {
    const month = Number(query.month);
    const year = Number(query.year);

    if (!month || !year) {
      const err = new Error('month and year are required.');
      err.statusCode = 422;
      throw err;
    }

    const rows = await repository.getReport(enrollmentId, month, year);
    // rows: [{ category_id, category_name, soft_skill_id, soft_skill, month, year, avg_score, teacher_count, ... }]

    const categoriesMap = new Map();

    for (const row of rows) {
      const catId = row.category_id;
      if (!categoriesMap.has(catId)) {
        categoriesMap.set(catId, {
          id: catId,
          name: row.category_name,
          skills: [],
        });
      }

      categoriesMap.get(catId).skills.push({
        id: row.soft_skill_id,
        name: row.soft_skill,
        avg_score: Number(row.avg_score),
        teacher_count: row.teacher_count,
      });
    }

    return {
      enrollment_id: Number(enrollmentId),
      month,
      year,
      categories: Array.from(categoriesMap.values()),
    };
  }

  // Semestral/level evaluation for soft skills (for core-values-report)
  async getLevelEvaluation(enrollmentId, query) {
    const error = validateLevelQuery(query);
    if (error) {
      const err = new Error(error);
      err.statusCode = 422;
      throw err;
    }

    const startMonth = Number(query.start_month);
    const startYear = Number(query.start_year);
    const endMonth = Number(query.end_month);
    const endYear = Number(query.end_year);

    const rows = await repository.getLevelReport(Number(enrollmentId), {
      startMonth,
      startYear,
      endMonth,
      endYear,
    });
    // rows: [{ category_id, category_name, soft_skill_id, soft_skill, avg_score }] (avg over all months+teachers per subskill)

    // 1) Group subskills by category
    const categoriesMap = new Map();

    for (const row of rows) {
      const catId = row.category_id;
      if (!categoriesMap.has(catId)) {
        categoriesMap.set(catId, {
          id: catId,
          name: row.category_name,
          subskills: [],
          avg_score: null, // to be calculated
        });
      }

      categoriesMap.get(catId).subskills.push({
        id: row.soft_skill_id,
        name: row.soft_skill,
        avg_score: Number(row.avg_score),
      });
    }

    // 2) Compute category average as average of subskill avg_scores
    for (const category of categoriesMap.values()) {
      if (category.subskills.length === 0) {
        category.avg_score = null;
        continue;
      }
      const sum = category.subskills.reduce((acc, s) => acc + s.avg_score, 0);
      category.avg_score = Number((sum / category.subskills.length).toFixed(2));
    }

    return {
      enrollment_id: Number(enrollmentId),
      period: {
        start_month: startMonth,
        start_year: startYear,
        end_month: endMonth,
        end_year: endYear,
      },
      categories: Array.from(categoriesMap.values()),
    };
  }
}

module.exports = new SoftSkillService();
