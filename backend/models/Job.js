const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Client is required'],
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
      minlength: [20, 'Description must be at least 20 characters'],
      maxlength: [10000, 'Description cannot exceed 10000 characters'],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
    },
    skills: {
      type: [String],
      default: [],
    },
    budget: {
      min: { type: Number, min: 0, default: 0 },
      max: { type: Number, min: 0, default: 0 },
      type: {
        type: String,
        enum: ['fixed', 'hourly'],
        default: 'fixed',
      },
    },
    location: {
      city: { type: String, trim: true, default: '' },
      country: { type: String, trim: true, default: '' },
      lat: { type: Number },
      lng: { type: Number },
      isRemote: { type: Boolean, default: true },
    },
    deadline: {
      type: Date,
    },
    status: {
      type: String,
      enum: {
        values: ['open', 'in-progress', 'completed', 'cancelled'],
        message: 'Status must be open, in-progress, completed, or cancelled',
      },
      default: 'open',
    },
    hiredFreelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    experienceLevel: {
      type: String,
      enum: {
        values: ['entry', 'intermediate', 'expert'],
        message: 'Experience level must be entry, intermediate, or expert',
      },
      default: 'intermediate',
    },
    attachments: {
      type: [String], // Cloudinary URLs
      default: [],
    },
    views: {
      type: Number,
      default: 0,
      min: 0,
    },
    savedBy: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      default: [],
    },
    applicantCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ===== Indexes =====
jobSchema.index({ client: 1 });
jobSchema.index({ status: 1 });
jobSchema.index({ category: 1 });
jobSchema.index({ skills: 1 });
jobSchema.index({ 'budget.type': 1 });
jobSchema.index({ experienceLevel: 1 });
jobSchema.index({ 'location.isRemote': 1 });
jobSchema.index({ createdAt: -1 });
jobSchema.index({ title: 'text', description: 'text' }); // Full-text search

const Job = mongoose.model('Job', jobSchema);
module.exports = Job;
