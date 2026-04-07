const mongoose = require('mongoose');

const settlementSchema = new mongoose.Schema({
  // 'from' pays 'to'
  from: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  to: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true, min: 0.01 },
  groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: true },
  note: { type: String, trim: true, default: '' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Settlement', settlementSchema);
