const mongoose = require('mongoose');

const tokenSchema = new mongoose.Schema({
  tokenHash: { type: String, required: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['verify', 'reset'], required: true },
  expiresAt: { type: Date, required: true },
  used: { type: Boolean, default: false },
  createdByIp: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Token', tokenSchema);