const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Reviewer is required'],
    },
    reviewee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Reviewee is required'],
    },
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: [true, 'Job reference is required'],
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5'],
    },
    comment: {
      type: String,
      required: [true, 'Comment is required'],
      trim: true,
      minlength: [10, 'Comment must be at least 10 characters'],
      maxlength: [2000, 'Comment cannot exceed 2000 characters'],
    },
    pros: {
      type: [String],
      default: [],
    },
    cons: {
      type: [String],
      default: [],
    },
    type: {
      type: String,
      enum: {
        values: ['client-to-freelancer', 'freelancer-to-client'],
        message: 'Review type must be client-to-freelancer or freelancer-to-client',
      },
      required: true,
    },
    isPublic: {
      type: Boolean,
      default: true,
    },
    response: {
      type: String,
      trim: true,
      maxlength: [1000, 'Response cannot exceed 1000 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ===== Indexes =====
reviewSchema.index({ reviewer: 1, job: 1 }, { unique: true }); // One review per reviewer per job
reviewSchema.index({ reviewee: 1 });
reviewSchema.index({ job: 1 });
reviewSchema.index({ type: 1 });
reviewSchema.index({ rating: -1 });

// ===== Post-save hook: Update FreelancerProfile averageRating =====
reviewSchema.post('save', async function () {
  try {
    if (this.type === 'client-to-freelancer') {
      const FreelancerProfile = require('./FreelancerProfile');
      const stats = await mongoose.model('Review').aggregate([
        { $match: { reviewee: this.reviewee, type: 'client-to-freelancer', isPublic: true } },
        {
          $group: {
            _id: '$reviewee',
            averageRating: { $avg: '$rating' },
            totalReviews: { $sum: 1 },
          },
        },
      ]);

      if (stats.length > 0) {
        await FreelancerProfile.findOneAndUpdate(
          { user: this.reviewee },
          {
            averageRatingValue: Math.round(stats[0].averageRating * 10) / 10,
            totalReviews: stats[0].totalReviews,
          }
        );
      }
    }
  } catch (err) {
    console.error('Error updating FreelancerProfile rating after review save:', err.message);
  }
});

const Review = mongoose.model('Review', reviewSchema);
module.exports = Review;
