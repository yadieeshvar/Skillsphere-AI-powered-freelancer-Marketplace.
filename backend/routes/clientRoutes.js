const express = require('express');
const router = express.Router();
const clientController = require('../controllers/clientController');
const { verifyToken, authorize } = require('../middleware/auth');

router.get('/me/profile', verifyToken, authorize('client'), clientController.getMyProfile);
router.get('/:id', clientController.getClientById);
router.put('/me', verifyToken, authorize('client'), clientController.updateClientProfile);

module.exports = router;
