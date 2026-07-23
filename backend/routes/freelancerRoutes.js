const express = require('express');
const router = express.Router();
const freelancerController = require('../controllers/freelancerController');
const { verifyToken, authorize } = require('../middleware/auth');

router.get('/', freelancerController.getFreelancers);
router.get('/me/profile', verifyToken, authorize('freelancer'), freelancerController.getMyProfile);
router.get('/:id', freelancerController.getFreelancerById);
router.put('/me', verifyToken, authorize('freelancer'), freelancerController.updateFreelancerProfile);

module.exports = router;
