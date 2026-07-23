const ClientProfile = require('../models/ClientProfile');
const User = require('../models/User');

/**
 * @route   GET /api/clients/:id
 * @desc    Get client profile
 * @access  Public
 */
exports.getClientById = async (req, res, next) => {
  try {
    const client = await ClientProfile.findById(req.params.id)
      .populate('user', 'name avatar email city');

    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found',
      });
    }

    res.json({
      success: true,
      client,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/clients/me
 * @desc    Update own client profile
 * @access  Private
 */
exports.updateClientProfile = async (req, res, next) => {
  try {
    const { bio, companyName, companyWebsite, industryType } = req.body;

    const profile = await ClientProfile.findOneAndUpdate(
      { user: req.user._id },
      { bio, companyName, companyWebsite, industryType },
      { new: true, runValidators: true }
    );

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
 * @route   GET /api/clients/me/profile
 * @desc    Get current client's profile
 * @access  Private
 */
exports.getMyProfile = async (req, res, next) => {
  try {
    const profile = await ClientProfile.findOne({ user: req.user._id });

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
