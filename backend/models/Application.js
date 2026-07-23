const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: [true, 'Job reference is required'],
    },
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Freelancer reference is required'],
    },
    coverLetter: {
      type: String,
      required: [true, 'Cover letter is required'],
      trim: true,
      minlength: [50, 'Cover letter must be at least 50 characters'],
      maxlength: [5000, 'Cover letter cannot exceed 5000 characters'],
    },
    proposedRate: {
      type: Number,
      required: [true, 'Proposed rate is required'],
      min: [0, 'Proposed rate cannot be negative'],
    },
    estimatedDuration: {
      type: String,
      trim: true,
      maxlength: [100, 'Estimated duration cannot exceed 100 characters'],
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'accepted', 'rejected', 'withdrawn'],
        message: 'Status must be pending, accepted, rejected, or withdrawn',
      },
      default: 'pending',
    },
    aiMatchScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    attachments: {
      type: [String], // Cloudinary URLs
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ===== Indexes =====
applicationSchema.index({ job: 1, freelancer: 1 }, { unique: true }); // Prevent duplicate applications
applicationSchema.index({ freelancer: 1 });
applicationSchema.index({ job: 1 });
applicationSchema.index({ status: 1 });
applicationSchema.index({ aiMatchScore: -1 });

const Application = mongoose.model('Application', applicationSchema);
module.exports = Application;
