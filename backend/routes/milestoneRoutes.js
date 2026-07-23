const express = require('express');
const router = express.Router();
const milestoneController = require('../controllers/milestoneController');
const { verifyToken, authorize } = require('../middleware/auth');

router.post('/', verifyToken, authorize('client'), milestoneController.createMilestone);
router.get('/', verifyToken, milestoneController.getMilestones);
router.get('/:id', verifyToken, milestoneController.getMilestoneById);
router.put('/:id', verifyToken, milestoneController.updateMilestone);

module.exports = router;
