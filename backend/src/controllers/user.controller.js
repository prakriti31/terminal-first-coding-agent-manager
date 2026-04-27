const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const { sanitizeUser, paginate } = require('../utils/helpers');

const prisma = new PrismaClient();

const getProfile = async (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
};

const updateProfile = async (req, res) => {
  const { name, alias, avatar, slackWebhook, emailNotify, slackNotify } = req.body;

  if (alias) {
    const conflict = await prisma.user.findFirst({
      where: { alias, NOT: { id: req.user.id } },
    });
    if (conflict) return res.status(409).json({ error: 'Alias already taken' });
  }

  const updated = await prisma.user.update({
    where: { id: req.user.id },
    data: {
      ...(name && { name }),
      ...(alias && { alias }),
      ...(avatar !== undefined && { avatar }),
      ...(slackWebhook !== undefined && { slackWebhook }),
      ...(emailNotify !== undefined && { emailNotify }),
      ...(slackNotify !== undefined && { slackNotify }),
    },
  });

  res.json({ user: sanitizeUser(updated) });
};

const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!req.user.password) {
    return res.status(400).json({ error: 'Account uses Google OAuth — no password to change' });
  }

  const valid = await bcrypt.compare(currentPassword, req.user.password);
  if (!valid) return res.status(401).json({ error: 'Current password is incorrect' });

  const hashed = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({ where: { id: req.user.id }, data: { password: hashed } });

  res.json({ message: 'Password updated successfully' });
};

const getStats = async (req, res) => {
  const userId = req.user.id;

  const [totalAgents, totalSessions, activeSessions, recentSessions] = await Promise.all([
    prisma.agent.count({ where: { userId } }),
    prisma.session.count({ where: { userId } }),
    prisma.session.count({ where: { userId, status: 'RUNNING' } }),
    prisma.session.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: { agent: { select: { name: true, type: true } } },
    }),
  ]);

  const costAgg = await prisma.session.aggregate({
    where: { userId },
    _sum: { cost: true, tokensUsed: true },
  });

  res.json({
    totalAgents,
    totalSessions,
    activeSessions,
    totalCost: costAgg._sum.cost || 0,
    totalTokens: costAgg._sum.tokensUsed || 0,
    recentSessions,
  });
};

const lookupByAlias = async (req, res) => {
  const { alias } = req.params;
  const user = await prisma.user.findUnique({
    where: { alias },
    select: { id: true, name: true, alias: true, avatar: true, createdAt: true },
  });
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ user });
};

module.exports = { getProfile, updateProfile, changePassword, getStats, lookupByAlias };
