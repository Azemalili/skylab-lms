// src/api/v1/pack/pack.routes.js
const router = require('express').Router();
const controller = require('./pack.controller');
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

router.patch('/:id/archive', authMiddleware, roleMiddleware(['administrator', 'admin', 'head_of_education']), controller.archive);
router.patch('/:id/restore', authMiddleware, roleMiddleware(['administrator', 'admin', 'head_of_education']), controller.restore);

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
