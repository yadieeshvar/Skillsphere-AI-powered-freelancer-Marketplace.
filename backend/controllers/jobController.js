const Job = require('../models/Job');
const Category = require('../models/Category');
const { computeMatchScore } = require('../services/aiMatchingService');
const FreelancerProfile = require('../models/FreelancerProfile');

/**
 * @route   POST /api/jobs
 * @desc    Create a new job posting
 * @access  Private (Admin, Client)
 */
exports.createJob = async (req, res, next) => {
  try {
    const { title, description, category, budget, deadline, requiredSkills } = req.body;

    const job = await Job.create({
      title,
      description,
      category,
      budget,
      deadline,
      requiredSkills,
      clientId: req.user._id,
      status: 'open',
    });

    res.status(201).json({
      success: true,
      message: 'Job created successfully',
      job,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/jobs
 * @desc    Get all jobs with filtering
 * @access  Public
 */
exports.getJobs = async (req, res, next) => {
  try {
    const { category, status, search, limit = 20, skip = 0 } = req.query;
    const filter = {};

    if (category) filter.category = category;
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const jobs = await Job.find(filter)
      .populate('category')
      .populate('clientId', 'name avatar')
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .sort({ createdAt: -1 });

    const total = await Job.countDocuments(filter);

    res.json({
      success: true,
      jobs,
      pagination: {
        total,
        limit: parseInt(limit),
        skip: parseInt(skip),
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/jobs/:id
 * @desc    Get job by ID
 * @access  Public
 */
exports.getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('category')
      .populate('clientId', 'name avatar email')
      .populate('applications');

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found',
      });
    }

    res.json({
      success: true,
      job,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/jobs/:id
 * @desc    Update a job
 * @access  Private (Job owner)
 */
exports.updateJob = async (req, res, next) => {
  try {
    let job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found',
      });
    }

    if (job.clientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this job',
      });
    }

    job = await Job.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({
      success: true,
      message: 'Job updated successfully',
      job,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/jobs/:id
 * @desc    Delete a job
 * @access  Private (Job owner)
 */
exports.deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found',
      });
    }

    if (job.clientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this job',
      });
    }

    await Job.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Job deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/jobs/:id/hire
 * @desc    Hire a freelancer for a job
 * @access  Private (Client)
 */
exports.hireFreelancer = async (req, res, next) => {
  try {
    const { freelancerId, rate } = req.body;
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found',
      });
    }

    if (job.clientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      });
    }

    job.status = 'in_progress';
    job.selectedFreelancer = freelancerId;
    job.agreedRate = rate;
    await job.save();

    res.json({
      success: true,
      message: 'Freelancer hired successfully',
      job,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/jobs/:id/matches
 * @desc    Get AI-matched freelancers for a job
 * @access  Private (Client)
 */
exports.getMatchedFreelancers = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found',
      });
    }

    // Get all freelancer profiles
    const freelancers = await FreelancerProfile.find()
      .populate('user', '-password -refreshTokens')
      .populate('skills');

    // Compute match scores
    const matches = freelancers.map((freelancer) => ({
      freelancer,
      score: computeMatchScore(job, freelancer),
    }));

    // Sort by score and return top 10
    const topMatches = matches
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map((m) => ({
        ...m.freelancer.toObject(),
        matchScore: m.score,
      }));

    res.json({
      success: true,
      matches: topMatches,
    });
  } catch (error) {
    next(error);
  }
};

exports.getJobsByClient = async (req, res, next) => {
  try {
    const jobs = await Job.find({ clientId: req.user._id }).sort({ createdAt: -1 });

    res.json({
      success: true,
      jobs,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = exports;
