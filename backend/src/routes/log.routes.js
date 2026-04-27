const express = require('express');
const { body } = require('express-validator');
const { authenticate } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { asyncHandler } = require('../utils/helpers');
const { listLogs, createLog, deleteLogs } = require('../controllers/log.controller');

const router = express.Router();

router.use(authenticate);

router.get('/', asyncHandler(listLogs));

router.post(
  '/',
  [
    body('message').notEmpty().withMessage('Log message is required'),
    body('level').optional().isIn(['DEBUG', 'INFO', 'WARN', 'ERROR']),
  ],
  validate,
  asyncHandler(createLog)
);

router.delete('/bulk', asyncHandler(deleteLogs));

module.exports = router;
