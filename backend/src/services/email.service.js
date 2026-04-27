const nodemailer = require('nodemailer');
const { formatCost, formatDuration } = require('../utils/helpers');
const logger = require('../utils/logger');

let transporter;

const getTransporter = () => {
  if (transporter) return transporter;

  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  return transporter;
};

const FROM = `"AgentHub" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`;

const send = async ({ to, subject, html }) => {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    logger.warn('Email not sent: SMTP credentials not configured');
    return;
  }
  await getTransporter().sendMail({ from: FROM, to, subject, html });
};

const sendWelcomeEmail = async (user) => {
  await send({
    to: user.email,
    subject: 'Welcome to AgentHub 🚀',
    html: `
      <div style="font-family: -apple-system, sans-serif; max-width: 560px; margin: 0 auto; padding: 40px 20px;">
        <h1 style="color: #0f172a; font-size: 24px;">Welcome to AgentHub, ${user.name}!</h1>
        <p style="color: #475569; font-size: 16px; line-height: 1.6;">
          Your account is ready. Your alias is <strong>@${user.alias}</strong>.
        </p>
        <p style="color: #475569; font-size: 16px;">
          Start by adding your first coding agent and tracking sessions from your dashboard.
        </p>
        <a href="${process.env.FRONTEND_URL}/dashboard"
           style="display:inline-block;margin-top:24px;padding:12px 24px;background:#6366f1;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">
          Go to Dashboard →
        </a>
        <p style="color: #94a3b8; font-size: 13px; margin-top: 40px;">
          AgentHub — Terminal-First Coding Agent Manager
        </p>
      </div>
    `,
  });
};

const sendSessionNotification = async (user, session, status) => {
  const isComplete = status === 'COMPLETED';
  const emoji = isComplete ? '✅' : '❌';
  const duration = session.duration ? formatDuration(session.duration) : 'N/A';

  await send({
    to: user.email,
    subject: `${emoji} Session "${session.title}" ${status.toLowerCase()}`,
    html: `
      <div style="font-family: -apple-system, sans-serif; max-width: 560px; margin: 0 auto; padding: 40px 20px;">
        <h2 style="color: #0f172a;">${emoji} Session ${status}</h2>
        <table style="width:100%;border-collapse:collapse;margin-top:16px;">
          <tr style="border-bottom:1px solid #e2e8f0;">
            <td style="padding:10px 0;color:#64748b;width:40%;">Session</td>
            <td style="padding:10px 0;font-weight:600;">${session.title}</td>
          </tr>
          <tr style="border-bottom:1px solid #e2e8f0;">
            <td style="padding:10px 0;color:#64748b;">Agent</td>
            <td style="padding:10px 0;">${session.agent?.name || 'Unknown'}</td>
          </tr>
          <tr style="border-bottom:1px solid #e2e8f0;">
            <td style="padding:10px 0;color:#64748b;">Duration</td>
            <td style="padding:10px 0;">${duration}</td>
          </tr>
          <tr style="border-bottom:1px solid #e2e8f0;">
            <td style="padding:10px 0;color:#64748b;">Cost</td>
            <td style="padding:10px 0;">${formatCost(session.cost || 0)}</td>
          </tr>
          <tr>
            <td style="padding:10px 0;color:#64748b;">Tokens</td>
            <td style="padding:10px 0;">${(session.tokensUsed || 0).toLocaleString()}</td>
          </tr>
        </table>
        <a href="${process.env.FRONTEND_URL}/sessions/${session.id}"
           style="display:inline-block;margin-top:24px;padding:12px 24px;background:#6366f1;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">
          View Session →
        </a>
        <p style="color: #94a3b8; font-size: 13px; margin-top: 40px;">AgentHub</p>
      </div>
    `,
  });
};

module.exports = { sendWelcomeEmail, sendSessionNotification };
