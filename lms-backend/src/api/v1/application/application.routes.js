const router = require('express').Router();
const controller = require('./application.controller');
const auth = require('../../../middleware/authMiddleware');
const role = require('../../../middleware/roleMiddleware');

router.get('/', auth, role(['administrator', 'admin', 'head_of_education']), controller.index);
router.put('/:id', auth, role(['administrator', 'admin', 'head_of_education']), controller.update);
router.post('/:id/accept', auth, role(['administrator', 'admin', 'head_of_education']), controller.accept);
router.post('/:id/reject', auth, role(['administrator', 'admin', 'head_of_education']), controller.reject);
router.delete('/:id', auth, role(['administrator', 'admin', 'head_of_education']), controller.destroy);

module.exports = router;
