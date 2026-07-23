const Milestone = require('../models/Milestone');
const Job = require('../models/Job');
const Notification = require('../models/Notification');

/**
 * @route   POST /api/milestones
 * @desc    Create a milestone
 * @access  Private (Client)
 */
exports.createMilestone = async (req, res, next) => {
  try {
    const { jobId, title, description, amount, dueDate } = req.body;

    const job = await Job.findById(jobId);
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

    const milestone = await Milestone.create({
      jobId,
      title,
      description,
      amount,
      dueDate,
      status: 'pending',
    });

    // Create notification for freelancer
    await Notification.create({
      userId: job.selectedFreelancer,
      type: 'new_milestone',
      title: 'New Milestone',
      message: `New milestone added: ${title}`,
      metadata: { milestoneId: milestone._id, jobId },
    });

    res.status(201).json({
      success: true,
      message: 'Milestone created successfully',
      milestone,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/milestones
 * @desc    Get milestones (filter by job)
 * @access  Private
 */
exports.getMilestones = async (req, res, next) => {
  try {
    const { jobId } = req.query;
    const filter = { jobId };

    const milestones = await Milestone.find(filter)
      .populate('jobId')
      .sort({ dueDate: 1 });

    res.json({
      success: true,
      milestones,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/milestones/:id
 * @desc    Get milestone by ID
 * @access  Private
 */
exports.getMilestoneById = async (req, res, next) => {
  try {
    const milestone = await Milestone.findById(req.params.id).populate('jobId');

    if (!milestone) {
      return res.status(404).json({
        success: false,
        message: 'Milestone not found',
      });
    }

    res.json({
      success: true,
      milestone,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/milestones/:id
 * @desc    Update milestone status
 * @access  Private
 */
exports.updateMilestone = async (req, res, next) => {
  try {
    const { status } = req.body;
    const milestone = await Milestone.findById(req.params.id).populate('jobId');

    if (!milestone) {
      return res.status(404).json({
        success: false,
        message: 'Milestone not found',
      });
    }

    milestone.status = status;
    await milestone.save();

    // Create notification
    const notificationMessage = `Milestone "${milestone.title}" was ${status}`;
    await Notification.create({
      userId: milestone.jobId.clientId,
      type: 'milestone_updated',
      title: 'Milestone Updated',
      message: notificationMessage,
      metadata: { milestoneId: milestone._id },
    });

    res.json({
      success: true,
      message: 'Milestone updated successfully',
      milestone,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = exports;
