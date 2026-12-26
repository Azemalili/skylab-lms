const router = require('express').Router();
const controller = require('./portal.controller');
const authMiddleware = require('../../../middleware/authMiddleware');
const roleMiddleware = require('../../../middleware/roleMiddleware');

router.get('/student', authMiddleware, roleMiddleware(['student']), controller.student);
router.get('/parent', authMiddleware, roleMiddleware(['parent']), controller.parent);
router.post('/parent/children', authMiddleware, roleMiddleware(['parent']), controller.addChild);
router.put('/parent/children/:childId', authMiddleware, roleMiddleware(['parent']), controller.updateChild);
router.delete('/parent/children/:childId', authMiddleware, roleMiddleware(['parent']), controller.removeChild);
router.post('/parent/applications', authMiddleware, roleMiddleware(['parent']), controller.addApplication);
router.put('/parent/applications/:applicationId', authMiddleware, roleMiddleware(['parent']), controller.updateApplication);
router.delete('/parent/applications/:applicationId', authMiddleware, roleMiddleware(['parent']), controller.removeApplication);

module.exports = router;
