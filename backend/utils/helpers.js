const crypto = require('crypto');
const slugifyLib = require('slugify');

/**
 * Generate a secure random token of given byte length
 * @param {number} bytes - number of random bytes (default 32)
 * @returns {string} hex string
 */
const generateToken = (bytes = 32) => {
  return crypto.randomBytes(bytes).toString('hex');
};

/**
 * Build pagination metadata and apply skip/limit to a Mongoose query
 * @param {object} model - Mongoose model
 * @param {object} query - filter object
 * @param {object} options - { page, limit, sort, populate, select }
 * @returns {Promise<{ data, pagination }>}
 */
const paginate = async (model, query, options = {}) => {
  const page = Math.max(1, parseInt(options.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(options.limit) || 10));
  const skip = (page - 1) * limit;
  const sort = options.sort || { createdAt: -1 };

  let dbQuery = model.find(query).sort(sort).skip(skip).limit(limit);

  if (options.populate) {
    if (Array.isArray(options.populate)) {
      options.populate.forEach((p) => {
        dbQuery = dbQuery.populate(p);
      });
    } else {
      dbQuery = dbQuery.populate(options.populate);
    }
  }

  if (options.select) {
    dbQuery = dbQuery.select(options.select);
  }

  const [data, total] = await Promise.all([dbQuery.exec(), model.countDocuments(query)]);

  return {
    data,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalItems: total,
      itemsPerPage: limit,
      hasNextPage: page < Math.ceil(total / limit),
      hasPrevPage: page > 1,
    },
  };
};

/**
 * Format a number as a USD currency string
 * @param {number} amount
 * @param {string} currency - default 'USD'
 * @returns {string}
 */
const formatCurrency = (amount, currency = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

/**
 * Calculate the great-circle distance between two lat/lng coordinates (Haversine formula)
 * @param {number} lat1
 * @param {number} lng1
 * @param {number} lat2
 * @param {number} lng2
 * @returns {number} distance in kilometers
 */
const calculateDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371; // Earth radius in km
  const dLat = _toRad(lat2 - lat1);
  const dLng = _toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(_toRad(lat1)) *
      Math.cos(_toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const _toRad = (degrees) => (degrees * Math.PI) / 180;

/**
 * Generate a URL-safe slug from a string
 * @param {string} text
 * @returns {string}
 */
const slugify = (text) => {
  return slugifyLib(text, { lower: true, strict: true, trim: true });
};

/**
 * Normalize skill input into Skill objects for FreelancerProfile.
 * Accepts an array of strings, comma-separated string, or array of objects.
 * @param {Array|string|object} skillsInput
 * @returns {Array<{name: string, level: string}>}
 */
const normalizeSkills = (skillsInput) => {
  if (!skillsInput) return [];

  const normalizeSkill = (skill) => {
    if (!skill) return null;

    if (typeof skill === 'string') {
      const name = skill.trim();
      return name ? { name, level: 'intermediate' } : null;
    }

    if (typeof skill === 'object') {
      const name = skill.name ? String(skill.name).trim() : '';
      const level = skill.level ? String(skill.level).trim().toLowerCase() : 'intermediate';
      return name ? { name, level: ['beginner', 'intermediate', 'expert'].includes(level) ? level : 'intermediate' } : null;
    }

    return null;
  };

  if (Array.isArray(skillsInput)) {
    return skillsInput.map(normalizeSkill).filter(Boolean);
  }

  if (typeof skillsInput === 'string') {
    return skillsInput
      .split(',')
      .map((skill) => normalizeSkill(skill))
      .filter(Boolean);
  }

  return normalizeSkill(skillsInput) ? [normalizeSkill(skillsInput)] : [];
};

/**
 * Remove sensitive fields from a user object for safe external output
 * @param {object} user - Mongoose User document or plain object
 * @returns {object} sanitized user
 */
const sanitizeUser = (user) => {
  const userObj = user.toObject ? user.toObject() : { ...user };
  const sensitiveFields = [
    'password',
    'refreshTokens',
    'twoFactorSecret',
    'emailVerificationToken',
    'emailVerificationExpires',
    'passwordResetToken',
    'passwordResetExpires',
    '__v',
  ];
  sensitiveFields.forEach((field) => delete userObj[field]);
  return userObj;
};

/**
 * Async error wrapper for route handlers — eliminates repetitive try/catch
 * @param {Function} fn
 * @returns {Function}
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

/**
 * Create a custom application error with status code
 * @param {string} message
 * @param {number} statusCode
 * @returns {Error}
 */
const createError = (message, statusCode = 500) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

module.exports = {
  generateToken,
  paginate,
  formatCurrency,
  calculateDistance,
  slugify,
  normalizeSkills,
  sanitizeUser,
  asyncHandler,
  createError,
};
