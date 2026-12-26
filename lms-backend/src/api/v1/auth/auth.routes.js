// src/api/v1/auth/auth.routes.js
const router = require('express').Router();
const controller = require('./auth.controller');
const authMiddleware = require('../../../middleware/authMiddleware');
const roleMiddleware = require('../../../middleware/roleMiddleware');

router.post('/login', controller.login);
router.post('/logout', authMiddleware, controller.logout);
router.get('/me', authMiddleware, controller.me);
router.patch('/profile', authMiddleware, controller.updateProfile);
router.post('/change-password', authMiddleware, controller.changePassword);
router.post('/invite', authMiddleware, roleMiddleware(['administrator', 'admin']), controller.invite);
router.post('/set-password', controller.setPassword);

module.exports = router;
