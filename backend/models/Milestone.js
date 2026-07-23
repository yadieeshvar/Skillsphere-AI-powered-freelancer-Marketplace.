const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  description: {
    type: String,
    trim: true,
    maxlength: [5000, 'Submission description cannot exceed 5000 characters'],
  },
  attachments: {
    type: [String], // Cloudinary URLs
    default: [],
  },
  submittedAt: {
    type: Date,
    default: Date.now,
  },
});

const milestoneSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: [true, 'Job reference is required'],
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Client reference is required'],
    },
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Freelancer reference is required'],
    },
    title: {
      type: String,
      required: [true, 'Milestone title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    amount: {
      type: Number,
      required: [true, 'Milestone amount is required'],
      min: [0, 'Amount cannot be negative'],
    },
    deadline: {
      type: Date,
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'in-progress', 'submitted', 'approved', 'rejected', 'paid'],
        message: 'Invalid milestone status',
      },
      default: 'pending',
    },
    submission: {
      type: submissionSchema,
      default: null,
    },
    approvedAt: {
      type: Date,
    },
    paidAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ===== Indexes =====
milestoneSchema.index({ job: 1 });
milestoneSchema.index({ client: 1 });
milestoneSchema.index({ freelancer: 1 });
milestoneSchema.index({ status: 1 });

const Milestone = mongoose.model('Milestone', milestoneSchema);
module.exports = Milestone;
