const express = require('express');
const { body } = require('express-validator');
const { authenticate } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { asyncHandler } = require('../utils/helpers');
const {
  getProfile, updateProfile, changePassword, getStats, lookupByAlias,
} = require('../controllers/user.controller');

const router = express.Router();

router.use(authenticate);

router.get('/me', asyncHandler(getProfile));
router.get('/me/stats', asyncHandler(getStats));
router.get('/alias/:alias', asyncHandler(lookupByAlias));

router.patch(
  '/me',
  [
    body('alias').optional().matches(/^[a-z0-9_]{3,20}$/).withMessage('Invalid alias format'),
    body('name').optional().trim().notEmpty(),
  ],
  validate,
  asyncHandler(updateProfile)
);

router.post(
  '/me/password',
  [
    body('currentPassword').notEmpty(),
    body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters'),
  ],
  validate,
  asyncHandler(changePassword)
);

module.exports = router;
