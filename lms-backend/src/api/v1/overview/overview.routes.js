const router = require('express').Router();
const controller = require('./overview.controller');
const auth = require('../../../middleware/authMiddleware');
const role = require('../../../middleware/roleMiddleware');

router.get('/', auth, role(['administrator', 'admin', 'head_of_education', 'teacher']), controller.show);

module.exports = router;
