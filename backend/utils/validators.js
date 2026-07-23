const validator = require('validator');

/**
 * Validate user registration input
 * @param {object} data
 * @returns {{ isValid: boolean, errors: object }}
 */
const validateRegistration = (data) => {
  const errors = {};

  if (!data.name || data.name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters long.';
  } else if (data.name.trim().length > 100) {
    errors.name = 'Name cannot exceed 100 characters.';
  }

  if (!data.email || !validator.isEmail(data.email)) {
    errors.email = 'Please provide a valid email address.';
  }

  if (!data.password) {
    errors.password = 'Password is required.';
  } else if (data.password.length < 8) {
    errors.password = 'Password must be at least 8 characters long.';
  } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(data.password)) {
    errors.password = 'Password must contain at least one uppercase letter, one lowercase letter, and one number.';
  }

  if (!data.role || !['client', 'freelancer'].includes(data.role)) {
    errors.role = 'Role must be either client or freelancer.';
  }

  return { isValid: Object.keys(errors).length === 0, errors };
};

/**
 * Validate login input
 * @param {object} data
 * @returns {{ isValid: boolean, errors: object }}
 */
const validateLogin = (data) => {
  const errors = {};

  if (!data.email || !validator.isEmail(data.email)) {
    errors.email = 'Please provide a valid email address.';
  }

  if (!data.password || data.password.trim() === '') {
    errors.password = 'Password is required.';
  }

  return { isValid: Object.keys(errors).length === 0, errors };
};

/**
 * Validate password change
 * @param {object} data - { currentPassword, newPassword, confirmPassword }
 */
const validatePasswordChange = (data) => {
  const errors = {};

  if (!data.currentPassword) {
    errors.currentPassword = 'Current password is required.';
  }

  if (!data.newPassword || data.newPassword.length < 8) {
    errors.newPassword = 'New password must be at least 8 characters long.';
  } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(data.newPassword)) {
    errors.newPassword = 'New password must contain uppercase, lowercase, and a number.';
  }

  if (data.newPassword !== data.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (data.currentPassword === data.newPassword) {
    errors.newPassword = 'New password must be different from the current password.';
  }

  return { isValid: Object.keys(errors).length === 0, errors };
};

/**
 * Validate job creation/update
 * @param {object} data
 */
const validateJob = (data) => {
  const errors = {};

  if (!data.title || data.title.trim().length < 5) {
    errors.title = 'Job title must be at least 5 characters long.';
  } else if (data.title.trim().length > 200) {
    errors.title = 'Job title cannot exceed 200 characters.';
  }

  if (!data.description || data.description.trim().length < 20) {
    errors.description = 'Job description must be at least 20 characters long.';
  } else if (data.description.trim().length > 10000) {
    errors.description = 'Job description cannot exceed 10000 characters.';
  }

  if (data.budget) {
    if (data.budget.min !== undefined && (isNaN(data.budget.min) || data.budget.min < 0)) {
      errors.budgetMin = 'Minimum budget cannot be negative.';
    }
    if (data.budget.max !== undefined && (isNaN(data.budget.max) || data.budget.max < 0)) {
      errors.budgetMax = 'Maximum budget cannot be negative.';
    }
    if (data.budget.min !== undefined && data.budget.max !== undefined && data.budget.min > data.budget.max) {
      errors.budget = 'Minimum budget cannot exceed maximum budget.';
    }
    if (data.budget.type && !['fixed', 'hourly'].includes(data.budget.type)) {
      errors.budgetType = 'Budget type must be fixed or hourly.';
    }
  }

  if (data.experienceLevel && !['entry', 'intermediate', 'expert'].includes(data.experienceLevel)) {
    errors.experienceLevel = 'Experience level must be entry, intermediate, or expert.';
  }

  if (data.deadline && !validator.isISO8601(String(data.deadline))) {
    errors.deadline = 'Deadline must be a valid date.';
  }

  return { isValid: Object.keys(errors).length === 0, errors };
};

/**
 * Validate application submission
 * @param {object} data
 */
const validateApplication = (data) => {
  const errors = {};

  if (!data.jobId || !validator.isMongoId(String(data.jobId))) {
    errors.jobId = 'Valid job ID is required.';
  }

  if (!data.coverLetter || data.coverLetter.trim().length < 50) {
    errors.coverLetter = 'Cover letter must be at least 50 characters.';
  } else if (data.coverLetter.trim().length > 5000) {
    errors.coverLetter = 'Cover letter cannot exceed 5000 characters.';
  }

  if (data.proposedRate === undefined || isNaN(data.proposedRate) || data.proposedRate < 0) {
    errors.proposedRate = 'Proposed rate must be a non-negative number.';
  }

  return { isValid: Object.keys(errors).length === 0, errors };
};

/**
 * Validate review submission
 * @param {object} data
 */
const validateReview = (data) => {
  const errors = {};

  if (!data.jobId || !validator.isMongoId(String(data.jobId))) {
    errors.jobId = 'Valid job ID is required.';
  }

  if (!data.revieweeId || !validator.isMongoId(String(data.revieweeId))) {
    errors.revieweeId = 'Valid reviewee ID is required.';
  }

  if (data.rating === undefined || isNaN(data.rating) || data.rating < 1 || data.rating > 5) {
    errors.rating = 'Rating must be a number between 1 and 5.';
  }

  if (!data.comment || data.comment.trim().length < 10) {
    errors.comment = 'Comment must be at least 10 characters.';
  } else if (data.comment.trim().length > 2000) {
    errors.comment = 'Comment cannot exceed 2000 characters.';
  }

  if (!data.type || !['client-to-freelancer', 'freelancer-to-client'].includes(data.type)) {
    errors.type = 'Review type must be client-to-freelancer or freelancer-to-client.';
  }

  return { isValid: Object.keys(errors).length === 0, errors };
};

/**
 * Validate freelancer profile update
 * @param {object} data
 */
const validateFreelancerProfile = (data) => {
  const errors = {};

  if (data.title && data.title.trim().length > 150) {
    errors.title = 'Title cannot exceed 150 characters.';
  }

  if (data.bio && data.bio.trim().length > 2000) {
    errors.bio = 'Bio cannot exceed 2000 characters.';
  }

  if (data.hourlyRate !== undefined && (isNaN(data.hourlyRate) || data.hourlyRate < 0)) {
    errors.hourlyRate = 'Hourly rate must be a non-negative number.';
  }

  if (data.availability && !['available', 'partially-available', 'unavailable'].includes(data.availability)) {
    errors.availability = 'Availability must be available, partially-available, or unavailable.';
  }

  if (data.website && data.website.trim() && !validator.isURL(data.website.trim())) {
    errors.website = 'Website must be a valid URL.';
  }

  if (data.github && data.github.trim() && !validator.isURL(data.github.trim())) {
    errors.github = 'GitHub URL must be a valid URL.';
  }

  if (data.linkedin && data.linkedin.trim() && !validator.isURL(data.linkedin.trim())) {
    errors.linkedin = 'LinkedIn URL must be a valid URL.';
  }

  return { isValid: Object.keys(errors).length === 0, errors };
};

/**
 * Validate milestone creation
 * @param {object} data
 */
const validateMilestone = (data) => {
  const errors = {};

  if (!data.jobId || !validator.isMongoId(String(data.jobId))) {
    errors.jobId = 'Valid job ID is required.';
  }

  if (!data.freelancerId || !validator.isMongoId(String(data.freelancerId))) {
    errors.freelancerId = 'Valid freelancer ID is required.';
  }

  if (!data.title || data.title.trim().length < 3) {
    errors.title = 'Milestone title must be at least 3 characters.';
  } else if (data.title.trim().length > 200) {
    errors.title = 'Milestone title cannot exceed 200 characters.';
  }

  if (data.amount === undefined || isNaN(data.amount) || data.amount < 0) {
    errors.amount = 'Amount must be a non-negative number.';
  }

  return { isValid: Object.keys(errors).length === 0, errors };
};

/**
 * Sanitize a string for safe storage
 * @param {string} str
 * @returns {string}
 */
const sanitizeString = (str) => {
  if (typeof str !== 'string') return '';
  return validator.escape(str.trim());
};

/**
 * Check if a value is a valid MongoDB ObjectId string
 * @param {string} id
 * @returns {boolean}
 */
const isValidObjectId = (id) => {
  return validator.isMongoId(String(id));
};

module.exports = {
  validateRegistration,
  validateLogin,
  validatePasswordChange,
  validateJob,
  validateApplication,
  validateReview,
  validateFreelancerProfile,
  validateMilestone,
  sanitizeString,
  isValidObjectId,
};
