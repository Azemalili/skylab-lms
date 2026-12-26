// src/api/v1/teacher/teacher.routes.js
const router = require('express').Router();
const controller = require('./teacher.controller');
const authMiddleware = require('../../../middleware/authMiddleware');
const roleMiddleware = require('../../../middleware/roleMiddleware');

router.get(
  '/',
  authMiddleware,
  roleMiddleware(['administrator', 'admin', 'head_of_education']),
  controller.index
);

router.get(
  '/:id',
  authMiddleware,
  roleMiddleware(['administrator', 'admin', 'head_of_education']),
  controller.show
);

router.post(
  '/:id/assign',
  authMiddleware,
  roleMiddleware(['administrator', 'admin', 'head_of_education']),
  controller.assign
);

router.delete(
  '/:id/unassign/:assignmentId',
  authMiddleware,
  roleMiddleware(['administrator', 'admin']),
  controller.unassign
);

router.get(
  '/:id/attendance',
  authMiddleware,
  roleMiddleware(['administrator', 'admin', 'head_of_education']),
  controller.attendance
);

module.exports = router;