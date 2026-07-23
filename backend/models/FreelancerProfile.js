const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  level: {
    type: String,
    enum: ['beginner', 'intermediate', 'expert'],
    default: 'intermediate',
  },
});

const experienceSchema = new mongoose.Schema({
  company: { type: String, required: true, trim: true },
  role: { type: String, required: true, trim: true },
  from: { type: Date, required: true },
  to: { type: Date },
  description: { type: String, trim: true, maxlength: 1000 },
});

const educationSchema = new mongoose.Schema({
  school: { type: String, required: true, trim: true },
  degree: { type: String, required: true, trim: true },
  field: { type: String, trim: true },
  from: { type: Date },
  to: { type: Date },
});

const certificationSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  issuer: { type: String, trim: true },
  issueDate: { type: Date },
  expiryDate: { type: Date },
  url: { type: String, trim: true },
});

const portfolioItemSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true, maxlength: 500 },
  url: { type: String, trim: true },
  image: { type: String, trim: true },
  type: {
    type: String,
    enum: ['web', 'mobile', 'design', 'writing', 'other'],
    default: 'other',
  },
});

const freelancerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    title: {
      type: String,
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [2000, 'Bio cannot exceed 2000 characters'],
      default: '',
    },
    skills: {
      type: [skillSchema],
      default: [],
    },
    hourlyRate: {
      type: Number,
      min: [0, 'Hourly rate cannot be negative'],
      default: 0,
    },
    availability: {
      type: String,
      enum: ['available', 'partially-available', 'unavailable'],
      default: 'available',
    },
    location: {
      city: { type: String, trim: true, default: '' },
      country: { type: String, trim: true, default: '' },
      lat: { type: Number },
      lng: { type: Number },
    },
    experience: {
      type: [experienceSchema],
      default: [],
    },
    education: {
      type: [educationSchema],
      default: [],
    },
    certifications: {
      type: [certificationSchema],
      default: [],
    },
    portfolio: {
      type: [portfolioItemSchema],
      default: [],
    },
    resume: {
      type: String, // Cloudinary URL
      default: '',
    },
    github: { type: String, trim: true, default: '' },
    linkedin: { type: String, trim: true, default: '' },
    website: { type: String, trim: true, default: '' },
    completedProjects: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalEarnings: {
      type: Number,
      default: 0,
      min: 0,
    },
    onTimeDelivery: {
      type: Number, // percentage 0-100
      default: 100,
      min: 0,
      max: 100,
    },
    responseTime: {
      type: Number, // hours
      default: 24,
      min: 0,
    },
    reputationScore: {
      type: Number,
      default: 0,
      min: 0,
    },
    badge: {
      type: String,
      enum: ['bronze', 'silver', 'gold', 'diamond'],
      default: 'bronze',
    },
    isApproved: {
      type: Boolean,
      default: false,
    },
    languages: {
      type: [String],
      default: ['English'],
    },
    categories: {
      type: [String],
      default: [],
    },
    // Aggregated rating fields (updated via review hooks)
    averageRatingValue: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalReviews: {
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
freelancerProfileSchema.index({ user: 1 });
freelancerProfileSchema.index({ isApproved: 1 });
freelancerProfileSchema.index({ 'location.city': 1, 'location.country': 1 });
freelancerProfileSchema.index({ reputationScore: -1 });
freelancerProfileSchema.index({ hourlyRate: 1 });
freelancerProfileSchema.index({ availability: 1 });
freelancerProfileSchema.index({ 'skills.name': 1 });

// ===== Virtuals =====

/**
 * averageRating virtual - returns averageRatingValue for external use
 */
freelancerProfileSchema.virtual('averageRating').get(function () {
  return this.averageRatingValue;
});

const FreelancerProfile = mongoose.model('FreelancerProfile', freelancerProfileSchema);
module.exports = FreelancerProfile;
