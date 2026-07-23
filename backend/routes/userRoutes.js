const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { verifyToken, authorize } = require('../middleware/auth');

router.get('/me', verifyToken, userController.getCurrentUser);
router.put('/me', verifyToken, userController.updateProfile);
router.get('/:id', userController.getUserById);
router.get('/', verifyToken, authorize('admin'), userController.getAllUsers);
router.put('/:id', verifyToken, authorize('admin'), userController.updateUser);

module.exports = router;
