// src/api/v1/attendance/attendance.routes.js
const router = require('express').Router();
const controller = require('./attendance.controller');
const authMiddleware = require('../../../middleware/authMiddleware');
const roleMiddleware = require('../../../middleware/roleMiddleware');

router.get(
  '/setup',
  authMiddleware,
  roleMiddleware(['administrator', 'admin', 'head_of_education', 'teacher']),
  controller.setup
);

router.get(
  '/',
  authMiddleware,
  roleMiddleware(['administrator', 'admin', 'head_of_education', 'teacher']),
  controller.index
);

router.post(
  '/',
  authMiddleware,
  roleMiddleware(['administrator', 'admin', 'head_of_education', 'teacher']),
  controller.store
);

router.put(
  '/:id',
  authMiddleware,
  roleMiddleware(['administrator', 'admin', 'head_of_education', 'teacher']),
  controller.update
);

router.delete(
  '/:id',
  authMiddleware,
  roleMiddleware(['administrator', 'admin']),
  controller.destroy
);

module.exports = router;
