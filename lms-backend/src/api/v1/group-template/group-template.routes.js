const router = require('express').Router();
const controller = require('./group-template.controller');
const auth = require('../../../middleware/authMiddleware');
const role = require('../../../middleware/roleMiddleware');

router.get('/', auth, role(['administrator', 'admin', 'head_of_education']), controller.index);
router.get('/:id', auth, role(['administrator', 'admin', 'head_of_education']), controller.show);
router.post('/', auth, role(['administrator', 'admin', 'head_of_education']), controller.store);
router.put('/:id', auth, role(['administrator', 'admin', 'head_of_education']), controller.update);
router.patch('/:id/archive', auth, role(['administrator', 'admin', 'head_of_education']), controller.archive);
router.patch('/:id/restore', auth, role(['administrator', 'admin', 'head_of_education']), controller.restore);
router.delete('/:id', auth, role(['administrator', 'admin']), controller.destroy);

module.exports = router;
