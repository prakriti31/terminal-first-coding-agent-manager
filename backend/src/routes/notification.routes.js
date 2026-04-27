const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { asyncHandler } = require('../utils/helpers');
const { listNotifications, markRead, deleteNotification } = require('../controllers/notification.controller');

const router = express.Router();

router.use(authenticate);

router.get('/', asyncHandler(listNotifications));
router.patch('/read', asyncHandler(markRead));
router.delete('/:id', asyncHandler(deleteNotification));

module.exports = router;
