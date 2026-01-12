
'use strict';

require('dotenv').config();
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  console.warn('JWT_SECRET not set — generate a secure value in .env');
}

function signAccessToken(payload, opts = {}) {
  const ttl = process.env.ACCESS_TOKEN_TTL || '900s'; // default 15 minutes
  return jwt.sign(payload, JWT_SECRET, { expiresIn: ttl, ...opts });
}

function verifyAccessToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

module.exports = { signAccessToken, verifyAccessToken };