const express = require('express');
const { body } = require('express-validator');
const { authenticate } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { asyncHandler } = require('../utils/helpers');
const {
  listSessions, getSession, createSession, updateSession, deleteSession,
} = require('../controllers/session.controller');

const router = express.Router();

router.use(authenticate);

router.get('/', asyncHandler(listSessions));
router.get('/:id', asyncHandler(getSession));

router.post(
  '/',
  [
    body('agentId').notEmpty().withMessage('agentId is required'),
    body('title').trim().notEmpty().withMessage('Session title is required'),
  ],
  validate,
  asyncHandler(createSession)
);

router.patch(
  '/:id',
  [
    body('status').optional().isIn(['RUNNING', 'COMPLETED', 'FAILED', 'PAUSED', 'CANCELLED']),
    body('tokensUsed').optional().isInt({ min: 0 }),
    body('cost').optional().isFloat({ min: 0 }),
  ],
  validate,
  asyncHandler(updateSession)
);

router.delete('/:id', asyncHandler(deleteSession));

module.exports = router;
