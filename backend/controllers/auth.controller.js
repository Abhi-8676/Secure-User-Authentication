const { validationResult } = require('express-validator');
const authService = require('../services/auth.service');
const tokenService = require('../services/token.service'); // refresh tokens
const emailTokenService = require('../services/emailToken.service');
const emailService = require('../services/email.service');
const User = require('../models/user.model');
const bcrypt = require('bcryptjs');
// require('dotenv').config();

const { sha256 } = require('../utils/crypto');

const COOKIE_NAME = 'refreshToken';
const COOKIE_SECURE = (process.env.COOKIE_SECURE === 'true');
const COOKIE_SAMESITE = process.env.COOKIE_SAMESITE || 'lax'; // default to 'lax' for local dev

function cookieOptions() {
  return {
    httpOnly: true,
    secure: COOKIE_SECURE,
    sameSite: COOKIE_SAMESITE,
    path: '/',
    maxAge: 1000 * 60 * 60 * 24 * parseInt(process.env.REFRESH_TOKEN_TTL_DAYS || '30', 10)
  };
}

function clientUrl(path = '') {
  const base = process.env.CLIENT_URL || '';
  return base ? `${base.replace(/\/$/, '')}${path}` : path;
}

async function register(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

    const { email, password, name } = req.body;
    const user = await authService.register({ email, password, name });

    try {
      // create verification token and send email
      const tokenInfo = await emailTokenService.createEmailToken(user._id, 'verify', req.ip);
      const verifyLink = clientUrl(`/verify-email?token=${tokenInfo.token}`);

      await emailService.sendMail({
        to: user.email,
        subject: 'Verify your email',
        text: `Please verify your email by visiting: ${verifyLink}`,
        html: `<p>Please verify your email by clicking <a href="${verifyLink}">here</a>.</p>`
      });
    } catch (emailError) {
      // Rollback: delete the user if email sending fails so they can try again
      await User.findByIdAndDelete(user._id);
      throw emailError;
    }

    res.status(201).json({ id: user._id, email: user.email, message: 'Verification email sent' });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

    const { email, password } = req.body;
    const ip = req.ip;
    const result = await authService.authenticate({ email, password, ip });

    // set refresh token cookie
    res.cookie(COOKIE_NAME, result.refreshToken, cookieOptions());

    res.json({
      user: result.user,
      accessToken: result.accessToken,
      expiresAt: result.refreshExpiresAt
    });
  } catch (err) {
    next(err);
  }
}

async function refresh(req, res, next) {
  try {
    const token = req.cookies[COOKIE_NAME];
    if (!token) return res.status(401).json({ message: 'No refresh token' });

    // find existing refresh token record
    const existing = await tokenService.findByToken(token);
    if (!existing || existing.revoked) {
      res.clearCookie(COOKIE_NAME, { path: '/' });
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    if (!existing.user) {
      res.clearCookie(COOKIE_NAME, { path: '/' });
      return res.status(401).json({ message: 'User not found' });
    }

    if (existing.expiresAt < new Date()) {
      res.clearCookie(COOKIE_NAME, { path: '/' });
      return res.status(401).json({ message: 'Refresh token expired' });
    }

    // Rotate: create new refresh token and revoke old one
    const newTokenInfo = await tokenService.createRefreshToken(existing.user._id, req.ip);
    await tokenService.revokeToken(existing, sha256(newTokenInfo.token));

    const accessToken = require('../utils/jwt').signAccessToken({ sub: existing.user._id.toString(), roles: existing.user.roles });

    // set new refresh cookie
    res.cookie(COOKIE_NAME, newTokenInfo.token, cookieOptions());
    res.json({ accessToken });
  } catch (err) {
    next(err);
  }
}

async function logout(req, res, next) {
  try {
    const token = req.cookies[COOKIE_NAME];
    if (token) {
      const existing = await tokenService.findByToken(token);
      if (existing && !existing.revoked) {
        await tokenService.revokeToken(existing, '');
      }
    }
    res.clearCookie(COOKIE_NAME, { path: '/' });
    res.json({ message: 'Logged out' });
  } catch (err) {
    next(err);
  }
}

async function me(req, res, next) {
  try {
    const user = req.user;
    res.json({ id: user.sub, roles: user.roles });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/auth/verify-email?token=...
 * Marks user's email as verified if token valid.
 */
async function verifyEmail(req, res, next) {
  try {
    const tokenPlain = req.query.token;
    if (!tokenPlain) return res.status(400).json({ message: 'Token missing' });

    const tokenDoc = await emailTokenService.findByToken(tokenPlain, 'verify');
    if (!tokenDoc) return res.status(400).json({ message: 'Invalid token' });
    if (tokenDoc.used) return res.status(400).json({ message: 'Token already used' });
    if (tokenDoc.expiresAt < new Date()) return res.status(400).json({ message: 'Token expired' });

    const user = tokenDoc.user;
    if (!user) return res.status(400).json({ message: 'User not found' });

    user.isEmailVerified = true;
    await user.save();
    await emailTokenService.markUsed(tokenDoc);

    // Optionally redirect to client success page
    const redirectTo = clientUrl('/email-verified');
    if (redirectTo) return res.redirect(302, redirectTo);

    res.json({ message: 'Email verified' });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/forgot-password
 * { email }
 * Creates reset token and sends email. Returns 200 always to avoid user enumeration.
 */
async function forgotPassword(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

    const { email } = req.body;

    const user = await User.findOne({ email });
    if (user) {
      const tokenInfo = await emailTokenService.createEmailToken(user._id, 'reset', req.ip);
      const resetLink = clientUrl(`/reset-password?token=${tokenInfo.token}`);

      await emailService.sendMail({
        to: user.email,
        subject: 'Password reset',
        text: `Reset your password by visiting: ${resetLink}`,
        html: `<p>Reset your password by clicking <a href="${resetLink}">here</a>.</p>`
      });
    }

    // Always return 200 to avoid leaking whether email exists
    res.json({ message: 'If an account with that email exists, you will receive a password reset email.' });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/reset-password
 * { token, newPassword }
 * Validates reset token, updates password, invalidates refresh tokens
 */
async function resetPassword(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

    const { token, newPassword } = req.body;
    if (!token) return res.status(400).json({ message: 'Token missing' });

    const tokenDoc = await emailTokenService.findByToken(token, 'reset');
    if (!tokenDoc) return res.status(400).json({ message: 'Invalid token' });
    if (tokenDoc.used) return res.status(400).json({ message: 'Token already used' });
    if (tokenDoc.expiresAt < new Date()) return res.status(400).json({ message: 'Token expired' });

    const user = tokenDoc.user;
    if (!user) return res.status(400).json({ message: 'User not found' });

    // Update password
    const SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS || '12', 10);
    const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
    user.passwordHash = passwordHash;
    user.failedLoginAttempts = 0;
    user.lockedUntil = null;
    await user.save();

    // Mark token used
    await emailTokenService.markUsed(tokenDoc);

    // Revoke all refresh tokens for the user
    await require('../services/token.service').revokeAllUserTokens(user._id);

    res.json({ message: 'Password has been reset' });
  } catch (err) {
    next(err);
  }
}


async function sessionsList(req, res, next) {
  try {
    const userId = req.user.sub;
    const sessions = await tokenService.getUserTokens(userId);
    // send an array of sessions. Token plaintext is never exposed.
    res.json({ sessions });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/auth/sessions/:id
 * Revokes a specific refresh token session for the logged-in user.
 */
async function revokeSession(req, res, next) {
  try {
    const userId = req.user.sub;
    const sessionId = req.params.id;
    await tokenService.revokeTokenById(sessionId, userId);

    // If the client revoked the current session cookie, we should clear it.
    const cookieToken = req.cookies[COOKIE_NAME];
    // best-effort: if the cookie corresponds to the revoked session, clear the cookie.
    if (cookieToken) {
      const found = await tokenService.findByToken(cookieToken);
      if (found && found._id.toString() === sessionId) {
        res.clearCookie(COOKIE_NAME, { path: '/' });
      }
    }

    res.json({ message: 'Session revoked' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  register,
  login,
  refresh,
  logout,
  me,
  verifyEmail,
  forgotPassword,
  resetPassword,
   // new exports
  sessionsList,
  revokeSession
};