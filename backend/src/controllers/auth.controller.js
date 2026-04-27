const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const { PrismaClient } = require('@prisma/client');
const { generateAlias, sanitizeUser } = require('../utils/helpers');
const emailService = require('../services/email.service');
const logger = require('../utils/logger');

const prisma = new PrismaClient();
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const signToken = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const signup = async (req, res) => {
  const { email, password, name, alias } = req.body;

  const existing = await prisma.user.findFirst({
    where: { OR: [{ email }, { alias }] },
  });
  if (existing) {
    const field = existing.email === email ? 'email' : 'alias';
    return res.status(409).json({ error: `This ${field} is already taken` });
  }

  const hashed = await bcrypt.hash(password, 12);
  const finalAlias = alias || generateAlias(name);

  const user = await prisma.user.create({
    data: { email, password: hashed, name, alias: finalAlias },
  });

  // Non-blocking welcome email
  emailService.sendWelcomeEmail(user).catch((err) => logger.error('Welcome email failed:', err));

  const token = signToken(user.id);
  res.status(201).json({ token, user: sanitizeUser(user) });
};

const login = async (req, res) => {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.password) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = signToken(user.id);
  res.json({ token, user: sanitizeUser(user) });
};

const googleAuth = async (req, res) => {
  const { idToken } = req.body;
  if (!idToken) return res.status(400).json({ error: 'Google ID token required' });

  const ticket = await googleClient.verifyIdToken({
    idToken,
    audience: process.env.GOOGLE_CLIENT_ID,
  });
  const { sub: googleId, email, name, picture } = ticket.getPayload();

  let user = await prisma.user.findFirst({
    where: { OR: [{ googleId }, { email }] },
  });

  if (user) {
    // Link Google account if not already linked
    if (!user.googleId) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { googleId, avatar: picture || user.avatar },
      });
    }
  } else {
    const alias = generateAlias(name || email.split('@')[0]);
    user = await prisma.user.create({
      data: { email, name: name || email.split('@')[0], googleId, avatar: picture, alias },
    });
    emailService.sendWelcomeEmail(user).catch((err) => logger.error('Welcome email failed:', err));
  }

  const token = signToken(user.id);
  res.json({ token, user: sanitizeUser(user) });
};

const getMe = async (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
};

const logout = (req, res) => {
  // JWT is stateless; client discards token. If using refresh tokens, blacklist here.
  res.json({ message: 'Logged out successfully' });
};

module.exports = { signup, login, googleAuth, getMe, logout };
