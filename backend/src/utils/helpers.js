const crypto = require('crypto');

const generateAlias = (name) => {
  const base = name.toLowerCase().replace(/[^a-z0-9]/g, '');
  const suffix = crypto.randomBytes(3).toString('hex');
  return `${base.slice(0, 12)}${suffix}`;
};

const paginate = (page = 1, limit = 20) => {
  const take = Math.min(parseInt(limit), 100);
  const skip = (Math.max(parseInt(page), 1) - 1) * take;
  return { take, skip };
};

const formatDuration = (seconds) => {
  if (!seconds) return '0s';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
};

const formatCost = (usd) => `$${Number(usd).toFixed(4)}`;

const sanitizeUser = (user) => {
  const { password, googleId, ...safe } = user;
  return safe;
};

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = { generateAlias, paginate, formatDuration, formatCost, sanitizeUser, asyncHandler };
