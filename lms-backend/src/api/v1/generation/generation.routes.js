// src/api/v1/generation/generation.routes.js
const router = require('express').Router();
const controller = require('./generation.controller');
const authMiddleware = require('../../../middleware/authMiddleware');
const roleMiddleware = require('../../../middleware/roleMiddleware');

router.get('/', authMiddleware, roleMiddleware(['administrator', 'admin', 'head_of_education', 'teacher', 'parent', 'student']), controller.index);

router.get('/:id', authMiddleware, roleMiddleware(['administrator', 'admin', 'head_of_education', 'teacher', 'parent', 'student']), controller.show);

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
