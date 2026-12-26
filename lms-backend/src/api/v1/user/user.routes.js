const router = require('express').Router();
const controller = require('./user.controller');
const authMiddleware = require('../../../middleware/authMiddleware');
const roleMiddleware = require('../../../middleware/roleMiddleware');

router.get('/', authMiddleware, roleMiddleware(['administrator', 'admin']), controller.index);
router.get('/:id', authMiddleware, roleMiddleware(['administrator', 'admin']), controller.show);
router.post('/:id/roles', authMiddleware, roleMiddleware(['admin']), controller.addRole);
router.put('/:id/roles/:assignmentId', authMiddleware, roleMiddleware(['admin']), controller.updateRole);
router.delete('/:id/roles/:assignmentId', authMiddleware, roleMiddleware(['admin']), controller.removeRole);

module.exports = router;
