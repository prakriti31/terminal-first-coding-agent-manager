const express = require('express');
const { body } = require('express-validator');
const { authenticate } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { asyncHandler } = require('../utils/helpers');
const {
  listAgents, getAgent, createAgent, updateAgent, deleteAgent, getAgentStats,
} = require('../controllers/agent.controller');

const router = express.Router();

router.use(authenticate);

router.get('/', asyncHandler(listAgents));
router.get('/:id', asyncHandler(getAgent));
router.get('/:id/stats', asyncHandler(getAgentStats));

router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Agent name is required'),
    body('type')
      .isIn(['CLAUDE_CODE', 'GITHUB_COPILOT', 'CURSOR', 'OPENAI_CODEX', 'CUSTOM'])
      .withMessage('Invalid agent type'),
    body('endpoint').optional().isURL().withMessage('Endpoint must be a valid URL'),
  ],
  validate,
  asyncHandler(createAgent)
);

router.patch(
  '/:id',
  [
    body('status').optional().isIn(['ACTIVE', 'INACTIVE', 'DEPRECATED']),
    body('endpoint').optional().isURL(),
  ],
  validate,
  asyncHandler(updateAgent)
);

router.delete('/:id', asyncHandler(deleteAgent));

module.exports = router;
