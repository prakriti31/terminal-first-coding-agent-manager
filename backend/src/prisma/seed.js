const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const hashed = await bcrypt.hash('password123', 12);

  const user = await prisma.user.upsert({
    where: { email: 'demo@agenthub.dev' },
    update: {},
    create: {
      email: 'demo@agenthub.dev',
      password: hashed,
      name: 'Demo User',
      alias: 'demo_user',
      role: 'ADMIN',
    },
  });

  const agents = await Promise.all([
    prisma.agent.upsert({
      where: { id: 'agent-claude-001' },
      update: {},
      create: {
        id: 'agent-claude-001',
        userId: user.id,
        name: 'Claude Code (Production)',
        description: 'Primary Claude Code instance for main repo',
        type: 'CLAUDE_CODE',
        status: 'ACTIVE',
        config: { model: 'claude-sonnet-4-6', maxTokens: 8192 },
      },
    }),
    prisma.agent.upsert({
      where: { id: 'agent-cursor-001' },
      update: {},
      create: {
        id: 'agent-cursor-001',
        userId: user.id,
        name: 'Cursor Agent',
        description: 'Cursor AI for frontend tasks',
        type: 'CURSOR',
        status: 'ACTIVE',
        config: {},
      },
    }),
  ]);

  const session = await prisma.session.create({
    data: {
      agentId: agents[0].id,
      userId: user.id,
      title: 'Refactor auth module',
      status: 'COMPLETED',
      prompt: 'Refactor the authentication module to use JWT with refresh tokens',
      tokensUsed: 4823,
      cost: 0.0245,
      duration: 312,
      startedAt: new Date(Date.now() - 600000),
      endedAt: new Date(Date.now() - 287688),
    },
  });

  await prisma.log.createMany({
    data: [
      {
        sessionId: session.id,
        userId: user.id,
        level: 'INFO',
        message: 'Session started successfully',
        source: 'session-manager',
      },
      {
        sessionId: session.id,
        userId: user.id,
        level: 'INFO',
        message: 'Analyzing auth module structure',
        source: 'claude-code',
      },
      {
        sessionId: session.id,
        userId: user.id,
        level: 'INFO',
        message: 'Refactoring complete. 8 files modified.',
        source: 'claude-code',
      },
    ],
  });

  console.log(`✅ Seed complete. Demo user: demo@agenthub.dev / password123`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
