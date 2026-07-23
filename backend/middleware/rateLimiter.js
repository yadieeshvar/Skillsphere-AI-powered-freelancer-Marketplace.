const rateLimit = require('express-rate-limit');

/**
 * authLimiter - 15 requests per 15 minutes for auth endpoints
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again after 15 minutes.',
  },
  skipSuccessfulRequests: false,
});

/**
 * apiLimiter - 100 requests per 15 minutes for general API endpoints
 */
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again after 15 minutes.',
  },
  skip: (req) => {
    // Skip rate limiting for admin users (optional, based on header)
    return req.headers['x-admin-bypass'] === process.env.ADMIN_BYPASS_KEY;
  },
});

/**
 * uploadLimiter - 10 requests per hour for file upload endpoints
 */
const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Upload limit reached. You can upload at most 10 files per hour. Please try again later.',
  },
});

module.exports = { authLimiter, apiLimiter, uploadLimiter };
