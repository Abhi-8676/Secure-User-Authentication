const RefreshToken = require('../models/refreshToken.model');
const { randomTokenBytes, sha256 } = require('../utils/crypto');

const REFRESH_TTL_DAYS = parseInt(process.env.REFRESH_TOKEN_TTL_DAYS || '30', 10);

async function createRefreshToken(userId, createdByIp = '') {
  const token = randomTokenBytes(64);
  const tokenHash = sha256(token);
  const expiresAt = new Date(Date.now() + REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000);

  const doc = await RefreshToken.create({
    tokenHash,
    user: userId,
    expiresAt,
    createdByIp
  });

  return { token, expiresAt, id: doc._id };
}

async function findByToken(token) {
  const tokenHash = sha256(token);
  return RefreshToken.findOne({ tokenHash }).populate('user');
}

async function revokeToken(tokenDoc, replacedByTokenHash = '') {
  tokenDoc.revoked = true;
  tokenDoc.replacedByTokenHash = replacedByTokenHash;
  await tokenDoc.save();
}

async function revokeAllUserTokens(userId) {
  await RefreshToken.updateMany({ user: userId, revoked: false }, { revoked: true });
}

/**
 * New: get all refresh-token sessions for a user
 * Returns an array of objects with id, createdAt, expiresAt, createdByIp, revoked
 */
async function getUserTokens(userId) {
  const docs = await RefreshToken.find({ user: userId }).sort({ createdAt: -1 }).lean();
  return docs.map((d) => ({
    id: d._id.toString(),
    createdAt: d.createdAt,
    expiresAt: d.expiresAt,
    createdByIp: d.createdByIp,
    revoked: d.revoked,
    replacedByTokenHash: d.replacedByTokenHash
  }));
}

/**
 * New: revoke token by id (only if it belongs to the given user)
 */
async function revokeTokenById(tokenId, userId) {
  const doc = await RefreshToken.findById(tokenId);
  if (!doc) throw { status: 404, message: 'Session not found' };
  if (doc.user.toString() !== userId.toString()) throw { status: 403, message: 'Not authorized' };
  if (doc.revoked) return doc;
  doc.revoked = true;
  await doc.save();
  return doc;
}

module.exports = {
  createRefreshToken,
  findByToken,
  revokeToken,
  revokeAllUserTokens,
  // new exports
  getUserTokens,
  revokeTokenById
};