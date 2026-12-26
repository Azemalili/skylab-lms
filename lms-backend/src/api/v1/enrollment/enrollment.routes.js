// src/api/v1/enrollment/enrollment.routes.js
const router = require('express').Router();
const controller = require('./enrollment.controller');
const authMiddleware = require('../../../middleware/authMiddleware');
const roleMiddleware = require('../../../middleware/roleMiddleware');

router.get(
  '/',
  authMiddleware,
  roleMiddleware(['administrator', 'admin', 'head_of_education', 'teacher']),
  controller.index
);

router.get(
  '/:id',
  authMiddleware,
  roleMiddleware(['administrator', 'admin', 'head_of_education', 'teacher']),
  controller.show
);

router.post(
  '/',
  authMiddleware,
  roleMiddleware(['administrator', 'admin', 'head_of_education']),
  controller.store
);

router.put(
  '/:id',
  authMiddleware,
  roleMiddleware(['administrator', 'admin', 'head_of_education']),
  controller.update
);

router.delete(
  '/:id',
  authMiddleware,
  roleMiddleware(['administrator', 'admin']),
  controller.destroy
);

module.exports = router;