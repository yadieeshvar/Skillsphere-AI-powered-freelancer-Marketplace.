const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      minlength: [8, 'Password must be at least 8 characters'],
      select: false, // Never returned in queries by default
    },
    role: {
      type: String,
      enum: {
        values: ['client', 'freelancer', 'admin'],
        message: 'Role must be client, freelancer, or admin',
      },
      default: 'freelancer',
    },
    avatar: {
      type: String,
      default: '',
    },
    googleId: {
      type: String,
      sparse: true, // allows null for non-OAuth users
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    emailVerificationToken: {
      type: String,
      select: false,
    },
    emailVerificationExpires: {
      type: Date,
      select: false,
    },
    passwordResetToken: {
      type: String,
      select: false,
    },
    passwordResetExpires: {
      type: Date,
      select: false,
    },
    refreshTokens: {
      type: [String],
      default: [],
      select: false,
    },
    twoFactorSecret: {
      type: String,
      select: false,
    },
    isTwoFactorEnabled: {
      type: Boolean,
      default: false,
    },
    lastLogin: {
      type: Date,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ===== Indexes =====
userSchema.index({ email: 1 });
userSchema.index({ googleId: 1 });
userSchema.index({ role: 1 });
userSchema.index({ isActive: 1 });

// ===== Pre-save: Hash password =====
userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  try {
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12;
    this.password = await bcrypt.hash(this.password, saltRounds);
    next();
  } catch (error) {
    next(error);
  }
});

// ===== Instance Methods =====

/**
 * Compare a plain text password with the stored hashed password
 * @param {string} candidatePassword
 * @returns {Promise<boolean>}
 */
userSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

/**
 * Generate a secure email verification token
 * Sets emailVerificationToken and emailVerificationExpires on the document
 * @returns {string} raw token (to be sent via email)
 */
userSchema.methods.generateEmailToken = function () {
  const rawToken = crypto.randomBytes(32).toString('hex');
  this.emailVerificationToken = crypto
    .createHash('sha256')
    .update(rawToken)
    .digest('hex');
  const hoursToExpire = parseInt(process.env.EMAIL_VERIFICATION_EXPIRES_HOURS) || 24;
  this.emailVerificationExpires = new Date(Date.now() + hoursToExpire * 60 * 60 * 1000);
  return rawToken;
};

/**
 * Generate a secure password reset token
 * Sets passwordResetToken and passwordResetExpires on the document
 * @returns {string} raw token (to be sent via email)
 */
userSchema.methods.generatePasswordResetToken = function () {
  const rawToken = crypto.randomBytes(32).toString('hex');
  this.passwordResetToken = crypto
    .createHash('sha256')
    .update(rawToken)
    .digest('hex');
  const hoursToExpire = parseInt(process.env.PASSWORD_RESET_EXPIRES_HOURS) || 1;
  this.passwordResetExpires = new Date(Date.now() + hoursToExpire * 60 * 60 * 1000);
  return rawToken;
};

/**
 * Generate a signed JWT access token
 * @returns {string} signed JWT
 */
userSchema.methods.generateJWT = function () {
  return jwt.sign(
    {
      id: this._id,
      role: this.role,
      email: this.email,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    }
  );
};

/**
 * Generate a refresh token (UUID), push to refreshTokens array
 * @returns {string} refresh token
 */
userSchema.methods.generateRefreshToken = function () {
  const refreshToken = uuidv4();
  this.refreshTokens.push(refreshToken);
  // Keep only the last 5 refresh tokens to prevent unbounded growth
  if (this.refreshTokens.length > 5) {
    this.refreshTokens = this.refreshTokens.slice(-5);
  }
  return refreshToken;
};

const User = mongoose.model('User', userSchema);
module.exports = User;
