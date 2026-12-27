// src/api/v1/subject/subject.routes.js
const router = require('express').Router();
const controller = require('./subject.controller');
const authMiddleware = require('../../../middleware/authMiddleware');
const roleMiddleware = require('../../../middleware/roleMiddleware');

router.get('/', authMiddleware, roleMiddleware(['administrator', 'admin', 'head_of_education', 'teacher', 'parent', 'student']), controller.index);

router.get('/:id', authMiddleware, roleMiddleware(['administrator', 'admin', 'head_of_education', 'teacher', 'parent', 'student']), controller.show);

router.get(
  '/:id/tutors',
  authMiddleware,
  roleMiddleware(['administrator', 'admin', 'head_of_education']),
  controller.tutors
);

router.patch(
  '/:id/tutors',
  authMiddleware,
  roleMiddleware(['administrator', 'admin', 'head_of_education']),
  controller.changeTutor
);

router.put(
  '/:id/tutors',
  authMiddleware,
  roleMiddleware(['administrator', 'admin', 'head_of_education']),
  controller.updateTutors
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
