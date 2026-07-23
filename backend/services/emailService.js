const nodemailer = require('nodemailer');

/**
 * Create reusable transporter using Gmail SMTP
 */
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false, // TLS via STARTTLS
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });
};

/**
 * Base send function
 * @param {object} options - mailOptions
 */
const sendEmail = async (options) => {
  const transporter = createTransporter();
  const mailOptions = {
    from: process.env.EMAIL_FROM || 'SkillSphere <no-reply@skillsphere.com>',
    to: options.to,
    subject: options.subject,
    html: options.html,
    text: options.text || '',
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`📧 Email sent: ${info.messageId} → ${options.to}`);
    return info;
  } catch (error) {
    console.error(`❌ Email sending failed to ${options.to}:`, error.message);
    throw error;
  }
};

// ===== Email Template Helpers =====

const baseTemplate = (title, content) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${title}</title>
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; background: #f4f4f7; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
    .header { background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 30px; text-align: center; }
    .header h1 { color: #ffffff; margin: 0; font-size: 28px; font-weight: 700; letter-spacing: -0.5px; }
    .header p { color: #e0e7ff; margin: 5px 0 0; font-size: 14px; }
    .body { padding: 40px 30px; color: #374151; }
    .body h2 { color: #1f2937; margin-top: 0; }
    .button { display: inline-block; padding: 14px 32px; background: #6366f1; color: #ffffff !important; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px; margin: 20px 0; }
    .button:hover { background: #4f46e5; }
    .footer { background: #f9fafb; padding: 20px 30px; text-align: center; color: #9ca3af; font-size: 12px; border-top: 1px solid #e5e7eb; }
    .divider { border: none; border-top: 1px solid #e5e7eb; margin: 24px 0; }
    .info-box { background: #f0f4ff; border-left: 4px solid #6366f1; padding: 16px; border-radius: 0 6px 6px 0; margin: 16px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>SkillSphere</h1>
      <p>Connecting Talent with Opportunity</p>
    </div>
    <div class="body">
      ${content}
    </div>
    <div class="footer">
      <p>© ${new Date().getFullYear()} SkillSphere. All rights reserved.</p>
      <p>If you didn't request this email, you can safely ignore it.</p>
    </div>
  </div>
</body>
</html>
`;

// ===== Email Functions =====

/**
 * Send email verification link
 * @param {object} user - User document
 * @param {string} token - raw verification token
 */
const sendVerificationEmail = async (user, token) => {
  const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${token}`;
  const content = `
    <h2>Welcome to SkillSphere, ${user.name}! 🎉</h2>
    <p>Thanks for joining SkillSphere. Please verify your email address to activate your account and get started.</p>
    <div class="info-box">
      <strong>Why verify?</strong> Email verification keeps your account secure and allows us to send you important updates.
    </div>
    <center>
      <a href="${verifyUrl}" class="button">✅ Verify My Email</a>
    </center>
    <hr class="divider"/>
    <p style="color:#6b7280;font-size:13px;">This link expires in 24 hours. If the button doesn't work, copy and paste this URL into your browser:</p>
    <p style="word-break:break-all;color:#6366f1;font-size:12px;">${verifyUrl}</p>
  `;
  await sendEmail({
    to: user.email,
    subject: '✅ Verify your SkillSphere email address',
    html: baseTemplate('Email Verification', content),
    text: `Welcome to SkillSphere! Verify your email: ${verifyUrl}`,
  });
};

/**
 * Send password reset email
 * @param {object} user - User document
 * @param {string} token - raw reset token
 */
const sendPasswordResetEmail = async (user, token) => {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${token}`;
  const content = `
    <h2>Password Reset Request 🔑</h2>
    <p>Hi ${user.name}, we received a request to reset your SkillSphere password.</p>
    <center>
      <a href="${resetUrl}" class="button">🔑 Reset My Password</a>
    </center>
    <hr class="divider"/>
    <div class="info-box">
      <strong>⚠️ Important:</strong> This link expires in 1 hour. If you did not request a password reset, please ignore this email — your account is safe.
    </div>
    <p style="word-break:break-all;color:#6366f1;font-size:12px;">${resetUrl}</p>
  `;
  await sendEmail({
    to: user.email,
    subject: '🔑 Reset your SkillSphere password',
    html: baseTemplate('Password Reset', content),
    text: `Reset your password: ${resetUrl}`,
  });
};

/**
 * Notify client that a freelancer applied to their job
 * @param {object} client
 * @param {object} freelancer
 * @param {object} job
 */
const sendJobApplicationEmail = async (client, freelancer, job) => {
  const jobUrl = `${process.env.CLIENT_URL}/jobs/${job._id}`;
  const content = `
    <h2>New Application Received 📬</h2>
    <p>Hi ${client.name},</p>
    <p><strong>${freelancer.name}</strong> has applied to your job posting:</p>
    <div class="info-box">
      <strong>Job:</strong> ${job.title}<br/>
      <strong>Applicant:</strong> ${freelancer.name}
    </div>
    <center>
      <a href="${jobUrl}" class="button">📋 View Application</a>
    </center>
  `;
  await sendEmail({
    to: client.email,
    subject: `📬 New application for "${job.title}"`,
    html: baseTemplate('New Application', content),
    text: `${freelancer.name} applied to your job "${job.title}". View: ${jobUrl}`,
  });
};

/**
 * Notify freelancer that their application was accepted
 * @param {object} freelancer
 * @param {object} job
 */
const sendJobAcceptedEmail = async (freelancer, job) => {
  const jobUrl = `${process.env.CLIENT_URL}/jobs/${job._id}`;
  const content = `
    <h2>Congratulations! You Got the Job! 🎉</h2>
    <p>Hi ${freelancer.name},</p>
    <p>Great news! Your application has been <strong>accepted</strong> for the following job:</p>
    <div class="info-box">
      <strong>Job:</strong> ${job.title}<br/>
      <strong>Client:</strong> ${job.clientName || 'Client'}
    </div>
    <center>
      <a href="${jobUrl}" class="button">🚀 Start Working</a>
    </center>
    <p>Login to your dashboard to view project details and milestones.</p>
  `;
  await sendEmail({
    to: freelancer.email,
    subject: `🎉 You got the job: "${job.title}"`,
    html: baseTemplate('Application Accepted', content),
    text: `Congrats! Your application for "${job.title}" was accepted. View: ${jobUrl}`,
  });
};

/**
 * Notify freelancer that a milestone was approved
 * @param {object} freelancer
 * @param {object} milestone
 */
const sendMilestoneApprovedEmail = async (freelancer, milestone) => {
  const dashUrl = `${process.env.CLIENT_URL}/dashboard/milestones`;
  const content = `
    <h2>Milestone Approved! ✅</h2>
    <p>Hi ${freelancer.name},</p>
    <p>Your submitted work has been <strong>approved</strong> by the client.</p>
    <div class="info-box">
      <strong>Milestone:</strong> ${milestone.title}<br/>
      <strong>Amount:</strong> $${milestone.amount.toFixed(2)}
    </div>
    <center>
      <a href="${dashUrl}" class="button">💰 View Milestones</a>
    </center>
    <p>Payment is being processed and will be released shortly.</p>
  `;
  await sendEmail({
    to: freelancer.email,
    subject: `✅ Milestone approved: "${milestone.title}"`,
    html: baseTemplate('Milestone Approved', content),
    text: `Your milestone "${milestone.title}" was approved. Amount: $${milestone.amount}. View: ${dashUrl}`,
  });
};

/**
 * Notify freelancer that payment was released
 * @param {object} freelancer
 * @param {object} payment
 * @param {object} milestone
 */
const sendPaymentReleasedEmail = async (freelancer, payment, milestone) => {
  const dashUrl = `${process.env.CLIENT_URL}/dashboard/payments`;
  const content = `
    <h2>Payment Released! 💸</h2>
    <p>Hi ${freelancer.name},</p>
    <p>A payment has been successfully released to your account.</p>
    <div class="info-box">
      <strong>Milestone:</strong> ${milestone.title}<br/>
      <strong>Amount:</strong> $${payment.amount.toFixed(2)}<br/>
      <strong>Transaction ID:</strong> ${payment.transactionId}
    </div>
    <center>
      <a href="${dashUrl}" class="button">📊 View Payments</a>
    </center>
    <p>Thank you for your excellent work on SkillSphere!</p>
  `;
  await sendEmail({
    to: freelancer.email,
    subject: `💸 Payment released: $${payment.amount.toFixed(2)}`,
    html: baseTemplate('Payment Released', content),
    text: `Payment of $${payment.amount} released for milestone "${milestone.title}". TX: ${payment.transactionId}`,
  });
};

/**
 * Notify user they have a new message
 * @param {object} recipient
 * @param {object} sender
 * @param {string} messagePreview
 */
const sendNewMessageEmail = async (recipient, sender, messagePreview) => {
  const chatUrl = `${process.env.CLIENT_URL}/messages`;
  const preview = messagePreview.length > 100 ? messagePreview.slice(0, 100) + '...' : messagePreview;
  const content = `
    <h2>New Message 💬</h2>
    <p>Hi ${recipient.name},</p>
    <p><strong>${sender.name}</strong> sent you a message on SkillSphere:</p>
    <div class="info-box">
      "${preview}"
    </div>
    <center>
      <a href="${chatUrl}" class="button">💬 Reply Now</a>
    </center>
  `;
  await sendEmail({
    to: recipient.email,
    subject: `💬 New message from ${sender.name}`,
    html: baseTemplate('New Message', content),
    text: `${sender.name} sent you a message: "${preview}". Reply: ${chatUrl}`,
  });
};

module.exports = {
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendJobApplicationEmail,
  sendJobAcceptedEmail,
  sendMilestoneApprovedEmail,
  sendPaymentReleasedEmail,
  sendNewMessageEmail,
};
