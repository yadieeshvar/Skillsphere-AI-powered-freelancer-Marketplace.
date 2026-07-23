const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifyToken, authorize } = require('../middleware/auth');

// Dashboard & Stats
router.get('/dashboard', verifyToken, authorize('admin'), adminController.getDashboard);

// User Management
router.get('/users', verifyToken, authorize('admin'), adminController.getAllUsers);
router.put('/users/:id', verifyToken, authorize('admin'), adminController.updateUser);
router.delete('/users/:id', verifyToken, authorize('admin'), adminController.deleteUser);

// Job Moderation
router.get('/jobs', verifyToken, authorize('admin'), adminController.getAllJobs);
router.put('/jobs/:id', verifyToken, authorize('admin'), adminController.updateJob);

module.exports = router;
