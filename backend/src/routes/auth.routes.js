const express = require('express');
const { body } = require('express-validator');
const { signup, login, googleAuth, getMe, logout } = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { asyncHandler } = require('../utils/helpers');

const router = express.Router();

router.post(
  '/signup',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('alias')
      .optional()
      .matches(/^[a-z0-9_]{3,20}$/)
      .withMessage('Alias must be 3-20 lowercase alphanumeric characters or underscores'),
  ],
  validate,
  asyncHandler(signup)
);

router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  asyncHandler(login)
);

router.post('/google', asyncHandler(googleAuth));

router.get('/me', authenticate, asyncHandler(getMe));

router.post('/logout', authenticate, logout);

module.exports = router;
