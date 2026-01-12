const crypto = require('crypto');

function randomTokenBytes(size = 64) {
  return crypto.randomBytes(size).toString('hex');
}

function sha256(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

module.exports = { randomTokenBytes, sha256 };