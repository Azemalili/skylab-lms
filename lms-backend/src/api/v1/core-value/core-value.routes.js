// src/api/v1/core-value/core-value.routes.js
const router = require('express').Router();
const controller = require('./core-value.controller');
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

router.get(
  '/report/:enrollmentId',
  authMiddleware,
  roleMiddleware(['administrator', 'admin', 'head_of_education', 'teacher']),
  controller.report
);

module.exports = router;
