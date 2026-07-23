const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { verifyToken } = require('../middleware/auth');

router.post('/', verifyToken, reviewController.createReview);
router.get('/user/:userId', reviewController.getUserReviews);
router.get('/:id', reviewController.getReviewById);

module.exports = router;
