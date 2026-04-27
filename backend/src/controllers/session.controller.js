const { PrismaClient } = require('@prisma/client');
const { paginate } = require('../utils/helpers');
const slackService = require('../services/slack.service');
const emailService = require('../services/email.service');
const logger = require('../utils/logger');

const prisma = new PrismaClient();

const listSessions = async (req, res) => {
  const { page, limit, status, agentId } = req.query;
  const { take, skip } = paginate(page, limit);

  const where = {
    userId: req.user.id,
    ...(status && { status }),
    ...(agentId && { agentId }),
  };

  const [sessions, total] = await Promise.all([
    prisma.session.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take,
      skip,
      include: { agent: { select: { id: true, name: true, type: true } } },
    }),
    prisma.session.count({ where }),
  ]);

  res.json({ sessions, total, page: parseInt(page) || 1, limit: take });
};

const getSession = async (req, res) => {
  const session = await prisma.session.findFirst({
    where: { id: req.params.id, userId: req.user.id },
    include: {
      agent: { select: { id: true, name: true, type: true } },
      logs: { orderBy: { createdAt: 'asc' }, take: 100 },
    },
  });
  if (!session) return res.status(404).json({ error: 'Session not found' });
  res.json({ session });
};

const createSession = async (req, res) => {
  const { agentId, title, prompt, metadata } = req.body;

  const agent = await prisma.agent.findFirst({
    where: { id: agentId, userId: req.user.id },
  });
  if (!agent) return res.status(404).json({ error: 'Agent not found' });

  const session = await prisma.session.create({
    data: {
      agentId,
      userId: req.user.id,
      title,
      prompt,
      metadata: metadata || {},
      status: 'RUNNING',
    },
    include: { agent: { select: { id: true, name: true, type: true } } },
  });

  // Log session start
  await prisma.log.create({
    data: {
      sessionId: session.id,
      userId: req.user.id,
      level: 'INFO',
      message: `Session "${title}" started on agent ${agent.name}`,
    },
  });

  res.status(201).json({ session });
};

const updateSession = async (req, res) => {
  const existing = await prisma.session.findFirst({
    where: { id: req.params.id, userId: req.user.id },
    include: { agent: { select: { name: true, type: true } } },
  });
  if (!existing) return res.status(404).json({ error: 'Session not found' });

  const { status, output, tokensUsed, cost, metadata } = req.body;

  const updates = {
    ...(status && { status }),
    ...(output !== undefined && { output }),
    ...(tokensUsed !== undefined && { tokensUsed }),
    ...(cost !== undefined && { cost }),
    ...(metadata !== undefined && { metadata }),
  };

  // Auto-set endedAt when terminal status reached
  if (status && ['COMPLETED', 'FAILED', 'CANCELLED'].includes(status)) {
    const endedAt = new Date();
    updates.endedAt = endedAt;
    const durationMs = endedAt - new Date(existing.startedAt);
    updates.duration = Math.floor(durationMs / 1000);
  }

  const session = await prisma.session.update({
    where: { id: req.params.id },
    data: updates,
    include: { agent: { select: { id: true, name: true, type: true } } },
  });

  // Fire notifications for terminal states
  if (status === 'COMPLETED' || status === 'FAILED') {
    const notifType = status === 'COMPLETED' ? 'SESSION_COMPLETE' : 'SESSION_FAILED';
    const user = req.user;

    await prisma.notification.create({
      data: {
        userId: user.id,
        type: notifType,
        title: `Session ${status === 'COMPLETED' ? 'Completed' : 'Failed'}`,
        message: `"${session.title}" on ${session.agent.name} ${status.toLowerCase()}.`,
        metadata: { sessionId: session.id },
      },
    });

    if (user.slackNotify && user.slackWebhook) {
      slackService
        .sendSessionNotification(user.slackWebhook, session, status)
        .catch((e) => logger.error('Slack notification failed:', e));
    }

    if (user.emailNotify) {
      emailService
        .sendSessionNotification(user, session, status)
        .catch((e) => logger.error('Email notification failed:', e));
    }
  }

  res.json({ session });
};

const deleteSession = async (req, res) => {
  const existing = await prisma.session.findFirst({
    where: { id: req.params.id, userId: req.user.id },
  });
  if (!existing) return res.status(404).json({ error: 'Session not found' });
  if (existing.status === 'RUNNING') {
    return res.status(400).json({ error: 'Cannot delete a running session. Cancel it first.' });
  }

  await prisma.session.delete({ where: { id: req.params.id } });
  res.json({ message: 'Session deleted successfully' });
};

module.exports = { listSessions, getSession, createSession, updateSession, deleteSession };
