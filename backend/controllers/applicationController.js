const Application = require('../models/Application');
const Job = require('../models/Job');
const Notification = require('../models/Notification');

/**
 * @route   POST /api/applications
 * @desc    Create a job application
 * @access  Private (Freelancer)
 */
exports.createApplication = async (req, res, next) => {
  try {
    const { jobId, coverLetter, proposedRate } = req.body;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found',
      });
    }

    // Check if already applied
    const existingApp = await Application.findOne({
      jobId,
      freelancerId: req.user._id,
    });

    if (existingApp) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this job',
      });
    }

    const application = await Application.create({
      jobId,
      freelancerId: req.user._id,
      coverLetter,
      proposedRate,
      status: 'pending',
    });

    // Create notification for client
    await Notification.create({
      userId: job.clientId,
      type: 'new_application',
      title: 'New Job Application',
      message: `A freelancer applied to your job: ${job.title}`,
      metadata: { jobId, applicationId: application._id },
    });

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      application,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/applications
 * @desc    Get applications (filter by freelancer or job)
 * @access  Private
 */
exports.getApplications = async (req, res, next) => {
  try {
    const { jobId, status } = req.query;
    const filter = {};

    if (jobId) filter.jobId = jobId;
    if (status) filter.status = status;

    // If freelancer, only show own applications
    if (req.user.role === 'freelancer') {
      filter.freelancerId = req.user._id;
    } else if (req.user.role === 'client') {
      // If client, only show applications for own jobs
      const jobs = await Job.find({ clientId: req.user._id }).select('_id');
      filter.jobId = { $in: jobs.map((j) => j._id) };
    }

    const applications = await Application.find(filter)
      .populate('jobId')
      .populate('freelancerId', 'name avatar email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      applications,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/applications/:id
 * @desc    Get application by ID
 * @access  Private
 */
exports.getApplicationById = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('jobId')
      .populate('freelancerId', 'name avatar email');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    res.json({
      success: true,
      application,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/applications/:id
 * @desc    Update application status (accept/reject)
 * @access  Private (Client)
 */
exports.updateApplication = async (req, res, next) => {
  try {
    const { status } = req.body;
    const application = await Application.findById(req.params.id).populate('jobId');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    // Check authorization
    if (application.jobId.clientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      });
    }

    if (['accepted', 'rejected', 'pending'].includes(status)) {
      application.status = status;
      await application.save();

      // Create notification for freelancer
      const notificationMessage =
        status === 'accepted' ? 'Your application was accepted!' : 'Your application was rejected.';

      await Notification.create({
        userId: application.freelancerId,
        type: status === 'accepted' ? 'application_accepted' : 'application_rejected',
        title: `Application ${status}`,
        message: notificationMessage,
        metadata: { applicationId: application._id, jobId: application.jobId._id },
      });
    }

    res.json({
      success: true,
      message: 'Application updated successfully',
      application,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = exports;
