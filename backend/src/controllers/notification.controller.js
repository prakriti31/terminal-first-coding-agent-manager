const { PrismaClient } = require('@prisma/client');
const { paginate } = require('../utils/helpers');

const prisma = new PrismaClient();

const listNotifications = async (req, res) => {
  const { page, limit, unreadOnly } = req.query;
  const { take, skip } = paginate(page, limit);

  const where = {
    userId: req.user.id,
    ...(unreadOnly === 'true' && { read: false }),
  };

  const [notifications, total, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take,
      skip,
    }),
    prisma.notification.count({ where }),
    prisma.notification.count({ where: { userId: req.user.id, read: false } }),
  ]);

  res.json({ notifications, total, unreadCount, page: parseInt(page) || 1, limit: take });
};

const markRead = async (req, res) => {
  const { ids } = req.body;

  if (ids && Array.isArray(ids)) {
    await prisma.notification.updateMany({
      where: { id: { in: ids }, userId: req.user.id },
      data: { read: true },
    });
  } else {
    // Mark all as read
    await prisma.notification.updateMany({
      where: { userId: req.user.id, read: false },
      data: { read: true },
    });
  }

  res.json({ message: 'Notifications marked as read' });
};

const deleteNotification = async (req, res) => {
  const existing = await prisma.notification.findFirst({
    where: { id: req.params.id, userId: req.user.id },
  });
  if (!existing) return res.status(404).json({ error: 'Notification not found' });

  await prisma.notification.delete({ where: { id: req.params.id } });
  res.json({ message: 'Notification deleted' });
};

module.exports = { listNotifications, markRead, deleteNotification };
