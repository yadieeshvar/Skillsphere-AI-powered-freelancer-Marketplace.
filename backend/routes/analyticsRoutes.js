const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { verifyToken, authorize } = require('../middleware/auth');

router.get('/home', analyticsController.getHomeStats);
router.get('/freelancer', verifyToken, authorize('freelancer'), analyticsController.getFreelancerAnalytics);
router.get('/client', verifyToken, authorize('client'), analyticsController.getClientAnalytics);
router.get('/platform', verifyToken, authorize('admin'), analyticsController.getPlatformAnalytics);

module.exports = router;
