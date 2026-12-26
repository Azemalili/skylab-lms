// src/api/v1/parent/parent.routes.js
const router = require('express').Router();
const controller = require('./parent.controller');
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

router.post(
  '/:id/link',
  authMiddleware,
  roleMiddleware(['administrator', 'admin', 'head_of_education']),
  controller.linkChild
);

router.delete(
  '/:id/unlink/:studentId',
  authMiddleware,
  roleMiddleware(['administrator', 'admin']),
  controller.unlinkChild
);

module.exports = router;