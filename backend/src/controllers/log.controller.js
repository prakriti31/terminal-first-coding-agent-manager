const { PrismaClient } = require('@prisma/client');
const { paginate } = require('../utils/helpers');

const prisma = new PrismaClient();

const listLogs = async (req, res) => {
  const { page, limit, level, sessionId, source } = req.query;
  const { take, skip } = paginate(page, limit);

  const where = {
    userId: req.user.id,
    ...(level && { level }),
    ...(sessionId && { sessionId }),
    ...(source && { source: { contains: source, mode: 'insensitive' } }),
  };

  const [logs, total] = await Promise.all([
    prisma.log.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take,
      skip,
      include: { session: { select: { id: true, title: true } } },
    }),
    prisma.log.count({ where }),
  ]);

  res.json({ logs, total, page: parseInt(page) || 1, limit: take });
};

const createLog = async (req, res) => {
  const { sessionId, level, message, metadata, source } = req.body;

  if (sessionId) {
    const session = await prisma.session.findFirst({
      where: { id: sessionId, userId: req.user.id },
    });
    if (!session) return res.status(404).json({ error: 'Session not found' });
  }

  const log = await prisma.log.create({
    data: {
      userId: req.user.id,
      sessionId: sessionId || null,
      level: level || 'INFO',
      message,
      metadata: metadata || {},
      source,
    },
  });

  res.status(201).json({ log });
};

const deleteLogs = async (req, res) => {
  const { olderThanDays, sessionId } = req.body;

  const where = { userId: req.user.id };

  if (olderThanDays) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - parseInt(olderThanDays));
    where.createdAt = { lt: cutoff };
  }
  if (sessionId) where.sessionId = sessionId;

  const { count } = await prisma.log.deleteMany({ where });
  res.json({ message: `Deleted ${count} log entries` });
};

module.exports = { listLogs, createLog, deleteLogs };
