const Token = require('../models/token.model');
const { randomTokenBytes, sha256 } = require('../utils/crypto');

const VERIFICATION_TTL_HOURS = parseInt(process.env.VERIFICATION_TOKEN_TTL_HOURS || '24', 10);
const RESET_TTL_HOURS = parseInt(process.env.RESET_TOKEN_TTL_HOURS || '2', 10);

/**
 * Creates a single-use token for email verification or password reset.
 * Returns the plaintext token (not stored) and document metadata.
 */
async function createEmailToken(userId, type = 'verify', createdByIp = '') {
  const tokenPlain = randomTokenBytes(32); // 64 hex chars
  const tokenHash = sha256(tokenPlain);

  const ttlHours = type === 'reset' ? RESET_TTL_HOURS : VERIFICATION_TTL_HOURS;
  const expiresAt = new Date(Date.now() + ttlHours * 60 * 60 * 1000);

  const doc = await Token.create({
    tokenHash,
    user: userId,
    type,
    expiresAt,
    createdByIp
  });

  return { token: tokenPlain, expiresAt, id: doc._id };
}

/**
 * Finds a token document by plaintext token (and optional type).
 */
async function findByToken(tokenPlain, type = undefined) {
  const tokenHash = sha256(tokenPlain);
  const query = { tokenHash };
  if (type) query.type = type;
  return Token.findOne(query).populate('user');
}

async function markUsed(tokenDoc) {
  tokenDoc.used = true;
  await tokenDoc.save();
}

module.exports = { createEmailToken, findByToken, markUsed };