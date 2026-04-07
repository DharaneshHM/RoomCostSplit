const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  description: { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: 0 },
  paidBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: true },
  splitAmong: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  category: {
    type: String,
    enum: ['food', 'accommodation', 'travel', 'grocery', 'other'],
    default: 'other'
  },
  photoPath: { type: String, default: null },
  createdAt: { type: Date, default: Date.now }
});

// Virtual: per-person share
expenseSchema.virtual('sharePerPerson').get(function () {
  if (!this.splitAmong || this.splitAmong.length === 0) return 0;
  return this.amount / this.splitAmong.length;
});

module.exports = mongoose.model('Expense', expenseSchema);
