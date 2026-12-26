// src/api/v1/soft-skill/soft-skill.routes.js
const router = require('express').Router();
const controller = require('./soft-skill.controller');
const authMiddleware = require('../../../middleware/authMiddleware');
const roleMiddleware = require('../../../middleware/roleMiddleware');

router.get('/', authMiddleware, roleMiddleware(['administrator', 'admin', 'head_of_education', 'teacher', 'parent', 'student']), controller.index);

router.get('/:id', authMiddleware, roleMiddleware(['administrator', 'admin', 'head_of_education', 'teacher', 'parent', 'student']), controller.show);

router.post(
  '/',
  authMiddleware,
  roleMiddleware(['head_of_education']),
  controller.store
);

router.put(
  '/:id',
  authMiddleware,
  roleMiddleware(['head_of_education']),
  controller.update
);

router.delete(
  '/:id',
  authMiddleware,
  roleMiddleware(['head_of_education']),
  controller.destroy
);

router.post(
  '/evaluate',
  authMiddleware,
  roleMiddleware(['teacher', 'head_of_education', 'administrator', 'admin']),
  controller.evaluate
);

// Existing raw report
router.get(
  '/report/:enrollmentId',
  authMiddleware,
  roleMiddleware(['administrator', 'admin', 'head_of_education', 'teacher']),
  controller.report
);

// Monthly evaluation endpoint (for monthly-report module)
router.get(
  '/evaluation/monthly/:enrollmentId',
  authMiddleware,
  roleMiddleware(['administrator', 'admin', 'head_of_education', 'teacher']),
  controller.monthlyEvaluation
);

// Semestral/level evaluation endpoint (for semestral-report module)
router.get(
  '/evaluation/level/:enrollmentId',
  authMiddleware,
  roleMiddleware(['administrator', 'admin', 'head_of_education', 'teacher']),
  controller.levelEvaluation
);

module.exports = router;
