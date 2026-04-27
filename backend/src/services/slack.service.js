const axios = require('axios');
const { formatCost, formatDuration } = require('../utils/helpers');
const logger = require('../utils/logger');

const STATUS_EMOJI = {
  COMPLETED: '✅',
  FAILED: '❌',
  PAUSED: '⏸️',
  CANCELLED: '🚫',
  RUNNING: '🔄',
  BUDGET_ALERT: '⚠️',
  AGENT_DOWN: '🔴',
};

const sendMessage = async (webhookUrl, payload) => {
  if (!webhookUrl) return;
  await axios.post(webhookUrl, payload, { timeout: 5000 });
};

const sendSessionNotification = async (webhookUrl, session, status) => {
  const emoji = STATUS_EMOJI[status] || '📋';
  const duration = session.duration ? formatDuration(session.duration) : 'N/A';
  const cost = formatCost(session.cost || 0);

  const payload = {
    text: `${emoji} *Session ${status}*`,
    blocks: [
      {
        type: 'header',
        text: { type: 'plain_text', text: `${emoji} Session ${status}`, emoji: true },
      },
      {
        type: 'section',
        fields: [
          { type: 'mrkdwn', text: `*Session:*\n${session.title}` },
          { type: 'mrkdwn', text: `*Agent:*\n${session.agent?.name || 'Unknown'}` },
          { type: 'mrkdwn', text: `*Duration:*\n${duration}` },
          { type: 'mrkdwn', text: `*Cost:*\n${cost}` },
          { type: 'mrkdwn', text: `*Tokens Used:*\n${(session.tokensUsed || 0).toLocaleString()}` },
          { type: 'mrkdwn', text: `*Status:*\n${status}` },
        ],
      },
      {
        type: 'context',
        elements: [
          {
            type: 'mrkdwn',
            text: `AgentHub • ${new Date().toUTCString()}`,
          },
        ],
      },
    ],
  };

  await sendMessage(webhookUrl, payload);
};

const sendBudgetAlert = async (webhookUrl, { agentName, spent, budget }) => {
  const payload = {
    text: `${STATUS_EMOJI.BUDGET_ALERT} Budget alert for agent *${agentName}*`,
    blocks: [
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `${STATUS_EMOJI.BUDGET_ALERT} *Budget Alert*\nAgent *${agentName}* has spent ${formatCost(spent)} of ${formatCost(budget)} budget.`,
        },
      },
    ],
  };
  await sendMessage(webhookUrl, payload);
};

const sendTestNotification = async (webhookUrl) => {
  const payload = {
    text: '✅ AgentHub Slack integration is working!',
    blocks: [
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: '✅ *AgentHub* Slack integration is active. You will receive session and budget alerts here.',
        },
      },
    ],
  };
  await sendMessage(webhookUrl, payload);
};

module.exports = { sendSessionNotification, sendBudgetAlert, sendTestNotification };
