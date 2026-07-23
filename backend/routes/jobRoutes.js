const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');
const { verifyToken, authorize } = require('../middleware/auth');

router.post('/', verifyToken, authorize('client', 'admin'), jobController.createJob);
router.get('/', jobController.getJobs);
router.get('/:id', jobController.getJobById);
router.put('/:id', verifyToken, jobController.updateJob);
router.delete('/:id', verifyToken, jobController.deleteJob);
router.post('/:id/hire', verifyToken, authorize('client'), jobController.hireFreelancer);
router.get('/:id/matches', verifyToken, authorize('client'), jobController.getMatchedFreelancers);
router.get('/client/my-jobs', verifyToken, authorize('client'), jobController.getJobsByClient);

module.exports = router;
