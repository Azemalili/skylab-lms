// src/api/v1/payment/payment.routes.js
const router = require('express').Router();
const controller = require('./payment.controller');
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

router.get(
  '/enrollment/:enrollmentId',
  authMiddleware,
  roleMiddleware(['administrator', 'admin', 'head_of_education', 'teacher']),
  controller.byEnrollment
);

router.post(
  '/',
  authMiddleware,
  roleMiddleware(['administrator', 'admin', 'head_of_education']),
  controller.store
);

router.post(
  '/bulk',
  authMiddleware,
  roleMiddleware(['administrator', 'admin', 'head_of_education']),
  controller.bulk
);

router.delete(
  '/:id',
  authMiddleware,
  roleMiddleware(['administrator', 'admin']),
  controller.destroy
);

module.exports = router;