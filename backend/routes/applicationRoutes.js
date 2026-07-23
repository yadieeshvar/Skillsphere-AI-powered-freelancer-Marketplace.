const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/applicationController');
const { verifyToken, authorize } = require('../middleware/auth');

router.post('/', verifyToken, authorize('freelancer'), applicationController.createApplication);
router.get('/', verifyToken, applicationController.getApplications);
router.get('/:id', verifyToken, applicationController.getApplicationById);
router.put('/:id', verifyToken, authorize('client'), applicationController.updateApplication);

module.exports = router;
