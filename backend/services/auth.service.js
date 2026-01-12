const bcrypt = require('bcryptjs');
const User = require('../models/user.model');
const { signAccessToken } = require('../utils/jwt');
const tokenService = require('./token.service');

const SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS || '12', 10);

async function register({ email, password, name }) {
  const existing = await User.findOne({ email });
  if (existing) throw { status: 400, message: 'Email already registered' };

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await User.create({
    email,
    passwordHash,
    profile: { name }
  });
  // TODO: send verification email
  return user;
}

async function authenticate({ email, password, ip }) {
  const user = await User.findOne({ email });
  if (!user) throw { status: 401, message: 'Invalid credentials' };

  // lockout check
  if (user.lockedUntil && user.lockedUntil > new Date()) {
    throw { status: 403, message: 'Account locked due to multiple failed attempts' };
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
    if (user.failedLoginAttempts >= 5) {
      user.lockedUntil = new Date(Date.now() + 15 * 60 * 1000); // 15m lock
    }
    await user.save();
    throw { status: 401, message: 'Invalid credentials' };
  }

  // Reset failed attempts
  user.failedLoginAttempts = 0;
  user.lockedUntil = null;
  user.lastLoginAt = new Date();
  await user.save();

  const accessToken = signAccessToken({ sub: user._id.toString(), roles: user.roles });

  const refresh = await tokenService.createRefreshToken(user._id, ip);

  return {
    user: { id: user._id, email: user.email, roles: user.roles },
    accessToken,
    refreshToken: refresh.token,
    refreshExpiresAt: refresh.expiresAt
  };
}

module.exports = { register, authenticate };