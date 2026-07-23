const Review = require('../models/Review');
const Milestone = require('../models/Milestone');
const Notification = require('../models/Notification');

/**
 * @route   POST /api/reviews
 * @desc    Create a review
 * @access  Private
 */
exports.createReview = async (req, res, next) => {
  try {
    const { receiverId, rating, comment, skillRating, communicationRating, jobId } = req.body;

    if (!receiverId) {
      return res.status(400).json({
        success: false,
        message: 'Receiver ID is required',
      });
    }

    // Check if review already exists
    const existingReview = await Review.findOne({
      senderId: req.user._id,
      receiverId,
      jobId,
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'Review already submitted',
      });
    }

    const review = await Review.create({
      senderId: req.user._id,
      receiverId,
      rating,
      comment,
      skillRating,
      communicationRating,
      jobId,
    });

    // Update freelancer profile rating if reviewing a freelancer
    const FreelancerProfile = require('../models/FreelancerProfile');
    const profile = await FreelancerProfile.findOne({ user: receiverId });
    if (profile) {
      profile.reviews.push(review._id);
      await profile.save();
    }

    // Create notification
    await Notification.create({
      userId: receiverId,
      type: 'new_review',
      title: 'New Review',
      message: `You received a ${rating}-star review`,
      metadata: { reviewId: review._id },
    });

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      review,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/reviews/user/:userId
 * @desc    Get reviews for a user
 * @access  Public
 */
exports.getUserReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ receiverId: req.params.userId })
      .populate('senderId', 'name avatar')
      .sort({ createdAt: -1 });

    const avgRating = reviews.length > 0 ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : 0;

    res.json({
      success: true,
      reviews,
      averageRating: avgRating,
      totalReviews: reviews.length,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/reviews/:id
 * @desc    Get review by ID
 * @access  Public
 */
exports.getReviewById = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id)
      .populate('senderId', 'name avatar')
      .populate('receiverId', 'name avatar');

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found',
      });
    }

    res.json({
      success: true,
      review,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = exports;
