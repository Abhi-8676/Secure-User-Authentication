const mongoose = require('mongoose');

const refreshTokenSchema = new mongoose.Schema({
  tokenHash: { type: String, required: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  expiresAt: { type: Date, required: true },
  createdByIp: { type: String, default: '' },
  revoked: { type: Boolean, default: false },
  replacedByTokenHash: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('RefreshToken', refreshTokenSchema);