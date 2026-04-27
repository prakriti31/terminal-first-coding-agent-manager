const { PrismaClient } = require('@prisma/client');
const { paginate } = require('../utils/helpers');

const prisma = new PrismaClient();

const listAgents = async (req, res) => {
  const { page, limit, status, type } = req.query;
  const { take, skip } = paginate(page, limit);

  const where = {
    userId: req.user.id,
    ...(status && { status }),
    ...(type && { type }),
  };

  const [agents, total] = await Promise.all([
    prisma.agent.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take,
      skip,
      include: {
        _count: { select: { sessions: true } },
      },
    }),
    prisma.agent.count({ where }),
  ]);

  res.json({ agents, total, page: parseInt(page) || 1, limit: take });
};

const getAgent = async (req, res) => {
  const agent = await prisma.agent.findFirst({
    where: { id: req.params.id, userId: req.user.id },
    include: {
      _count: { select: { sessions: true } },
      sessions: {
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: { id: true, title: true, status: true, cost: true, duration: true, startedAt: true },
      },
    },
  });
  if (!agent) return res.status(404).json({ error: 'Agent not found' });
  res.json({ agent });
};

const createAgent = async (req, res) => {
  const { name, description, type, config, apiKey, endpoint } = req.body;

  const agent = await prisma.agent.create({
    data: {
      userId: req.user.id,
      name,
      description,
      type,
      config: config || {},
      apiKey,
      endpoint,
    },
  });

  res.status(201).json({ agent });
};

const updateAgent = async (req, res) => {
  const existing = await prisma.agent.findFirst({
    where: { id: req.params.id, userId: req.user.id },
  });
  if (!existing) return res.status(404).json({ error: 'Agent not found' });

  const { name, description, status, config, apiKey, endpoint } = req.body;

  const agent = await prisma.agent.update({
    where: { id: req.params.id },
    data: {
      ...(name && { name }),
      ...(description !== undefined && { description }),
      ...(status && { status }),
      ...(config !== undefined && { config }),
      ...(apiKey !== undefined && { apiKey }),
      ...(endpoint !== undefined && { endpoint }),
    },
  });

  res.json({ agent });
};

const deleteAgent = async (req, res) => {
  const existing = await prisma.agent.findFirst({
    where: { id: req.params.id, userId: req.user.id },
  });
  if (!existing) return res.status(404).json({ error: 'Agent not found' });

  await prisma.agent.delete({ where: { id: req.params.id } });
  res.json({ message: 'Agent deleted successfully' });
};

const getAgentStats = async (req, res) => {
  const agent = await prisma.agent.findFirst({
    where: { id: req.params.id, userId: req.user.id },
  });
  if (!agent) return res.status(404).json({ error: 'Agent not found' });

  const [sessionCount, statusBreakdown, costAgg] = await Promise.all([
    prisma.session.count({ where: { agentId: agent.id } }),
    prisma.session.groupBy({
      by: ['status'],
      where: { agentId: agent.id },
      _count: true,
    }),
    prisma.session.aggregate({
      where: { agentId: agent.id },
      _sum: { cost: true, tokensUsed: true, duration: true },
      _avg: { duration: true },
    }),
  ]);

  res.json({
    agentId: agent.id,
    totalSessions: sessionCount,
    statusBreakdown,
    totalCost: costAgg._sum.cost || 0,
    totalTokens: costAgg._sum.tokensUsed || 0,
    totalDuration: costAgg._sum.duration || 0,
    avgDuration: Math.round(costAgg._avg.duration || 0),
  });
};

module.exports = { listAgents, getAgent, createAgent, updateAgent, deleteAgent, getAgentStats };
