// src/api/v1/curriculum/curriculum.routes.js
const router = require('express').Router();
const controller = require('./curriculum.controller');
const authMiddleware = require('../../../middleware/authMiddleware');
const roleMiddleware = require('../../../middleware/roleMiddleware');

router.get('/', authMiddleware, roleMiddleware(['administrator', 'admin', 'head_of_education', 'teacher', 'parent', 'student']), controller.index);

router.post(
  '/',
  authMiddleware,
  roleMiddleware(['admin', 'head_of_education']),
  controller.store
);

router.get('/:id', authMiddleware, roleMiddleware(['administrator', 'admin', 'head_of_education', 'teacher', 'parent', 'student']), controller.show);

router.put(
  '/:id',
  authMiddleware,
  roleMiddleware(['admin', 'head_of_education']),
  controller.update
);

router.delete(
  '/:id',
  authMiddleware,
  roleMiddleware(['admin', 'head_of_education']),
  controller.destroy
);

router.post(
  '/:id/unlock',
  authMiddleware,
  roleMiddleware(['admin', 'head_of_education', 'teacher']),
  controller.unlock
);

router.delete(
  '/:id/unlock/:groupId',
  authMiddleware,
  roleMiddleware(['admin', 'head_of_education', 'teacher']),
  controller.lock
);

router.get('/group/:groupId', authMiddleware, roleMiddleware(['administrator', 'admin', 'head_of_education', 'teacher', 'parent', 'student']), controller.forGroup);

module.exports = router;
