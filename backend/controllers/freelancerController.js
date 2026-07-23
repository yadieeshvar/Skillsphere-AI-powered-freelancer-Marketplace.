const FreelancerProfile = require('../models/FreelancerProfile');
const User = require('../models/User');
const { normalizeSkills } = require('../utils/helpers');

/**
 * @route   GET /api/freelancers
 * @desc    Get all freelancers with filtering
 * @access  Public
 */
exports.getFreelancers = async (req, res, next) => {
  try {
    const { skills, minRate, maxRate, limit = 20, skip = 0, search, country, sortBy } = req.query;
    const filter = {};

    if (search) {
      const regex = { $regex: search, $options: 'i' };
      const users = await User.find({
        $or: [
          { name: regex },
          { email: regex },
        ],
        role: 'freelancer',
      }).select('_id');

      const searchConditions = [
        { 'skills.name': regex },
        { title: regex },
        { bio: regex },
        { 'location.city': regex },
        { 'location.country': regex },
      ];

      if (users.length > 0) {
        searchConditions.unshift({ user: { $in: users.map((u) => u._id) } });
      }

      filter.$or = searchConditions;
    }

    if (country) {
      const normalized = country.toString().trim().replace(/[.*+?^${}()|[\]\\]/g, '');
      if (normalized) {
        filter['location.country'] = { $regex: normalized, $options: 'i' };
      }
    }

    if (minRate || maxRate) {
      filter.hourlyRate = {};
      if (minRate) filter.hourlyRate.$gte = parseFloat(minRate);
      if (maxRate) filter.hourlyRate.$lte = parseFloat(maxRate);
    }

    const sortMapping = {
      totalEarnings: 'totalEarnings',
      averageRatingValue: 'averageRatingValue',
      rating: 'averageRatingValue',
      completedProjects: 'completedProjects',
      reputationScore: 'reputationScore',
      createdAt: 'createdAt',
    };
    const sortField = sortMapping[sortBy] || 'createdAt';

    const freelancers = await FreelancerProfile.find(filter)
      .populate('user', 'name avatar email city')
      .populate('skills')
      .sort({ [sortField]: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await FreelancerProfile.countDocuments(filter);

    res.json({
      success: true,
      freelancers,
      pagination: {
        total,
        limit: parseInt(limit),
        skip: parseInt(skip),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/freelancers/:id
 * @desc    Get freelancer by ID
 * @access  Public
 */
exports.getFreelancerById = async (req, res, next) => {
  try {
    const freelancer = await FreelancerProfile.findById(req.params.id)
      .populate('user', 'name avatar email city bio isEmailVerified')
      .populate('skills')
      .populate({
        path: 'reviews',
        populate: { path: 'clientId', select: 'name avatar' },
      });

    if (!freelancer) {
      return res.status(404).json({
        success: false,
        message: 'Freelancer not found',
      });
    }

    res.json({
      success: true,
      freelancer,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/freelancers/me
 * @desc    Update own freelancer profile
 * @access  Private
 */
exports.updateFreelancerProfile = async (req, res, next) => {
  try {
    const { bio, hourlyRate, skills, portfolio, certifications, location } = req.body;

    const updateData = {
      bio,
      hourlyRate,
      portfolio,
      certifications,
    };

    if (location && typeof location === 'object') {
      updateData.location = {};
      if (location.city !== undefined) updateData.location.city = location.city;
      if (location.country !== undefined) updateData.location.country = location.country;
      if (location.lat !== undefined) updateData.location.lat = location.lat;
      if (location.lng !== undefined) updateData.location.lng = location.lng;
    }

    if (skills !== undefined) {
      updateData.skills = normalizeSkills(skills);
    }

    const profile = await FreelancerProfile.findOneAndUpdate(
      { user: req.user._id },
      updateData,
      { new: true, runValidators: true }
    ).populate('skills');

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found',
      });
    }

    res.json({
      success: true,
      message: 'Profile updated successfully',
      profile,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/freelancers/me/profile
 * @desc    Get current freelancer's profile
 * @access  Private
 */
exports.getMyProfile = async (req, res, next) => {
  try {
    const profile = await FreelancerProfile.findOne({ user: req.user._id })
      .populate('skills')
      .populate('reviews');

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found',
      });
    }

    res.json({
      success: true,
      profile,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = exports;
