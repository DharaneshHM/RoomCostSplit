const express = require('express');
const router = express.Router();
const Expense = require('../models/Expense');
const Group = require('../models/Group');
const Settlement = require('../models/Settlement');
const { authenticate } = require('../middleware/auth');
const upload = require('../middleware/upload');

// GET /api/expenses/group/:groupId
router.get('/group/:groupId', authenticate, async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) return res.status(404).json({ message: 'Group not found' });

    if (req.user.role !== 'admin') {
      const isMember = group.members.some(m => m.toString() === req.user._id.toString());
      if (!isMember) return res.status(403).json({ message: 'Access denied' });
    }

    const expenses = await Expense.find({ groupId: req.params.groupId })
      .populate('paidBy', 'name email')
      .populate('splitAmong', 'name email')
      .sort({ createdAt: -1 });

    res.json(expenses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/expenses  — Add expense with optional photo
router.post('/', authenticate, upload.single('photo'), async (req, res) => {
  try {
    const { description, amount, groupId, splitAmong, category, paidBy } = req.body;

    if (!description || !amount || !groupId)
      return res.status(400).json({ message: 'Description, amount, and groupId are required' });

    const group = await Group.findById(groupId);
    if (!group) return res.status(404).json({ message: 'Group not found' });

    const paidById = paidBy || req.user._id;
    const splitAmongIds = splitAmong
      ? (Array.isArray(splitAmong) ? splitAmong : JSON.parse(splitAmong))
      : group.members.map(m => m.toString());

    const photoPath = req.file ? `/uploads/${req.file.filename}` : null;

    const expense = await Expense.create({
      description,
      amount: parseFloat(amount),
      paidBy: paidById,
      groupId,
      splitAmong: splitAmongIds,
      category: category || 'other',
      photoPath
    });

    await expense.populate('paidBy', 'name email');
    await expense.populate('splitAmong', 'name email');
    res.status(201).json(expense);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/expenses/:id
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json({ message: 'Expense not found' });

    const isAdmin = req.user.role === 'admin';
    const isPayer = expense.paidBy.toString() === req.user._id.toString();
    if (!isAdmin && !isPayer) return res.status(403).json({ message: 'Not authorized' });

    await Expense.findByIdAndDelete(req.params.id);
    res.json({ message: 'Expense deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/expenses/balances/:groupId  — Compute net balances
router.get('/balances/:groupId', authenticate, async (req, res) => {
  try {
    const { groupId } = req.params;
    const group = await Group.findById(groupId).populate('members', 'name email');
    if (!group) return res.status(404).json({ message: 'Group not found' });

    const expenses = await Expense.find({ groupId })
      .populate('paidBy', 'name email')
      .populate('splitAmong', 'name email');

    const settlements = await Settlement.find({ groupId })
      .populate('from', 'name email')
      .populate('to', 'name email');

    // Build net balance map: balances[A][B] = amount A owes B (positive = A owes B)
    // Formula: Balance(A owes B) =
    //   Sum of A's share in B's payments
    //   - Sum of B's share in A's payments
    //   - Cash settlements from A to B
    //   + Cash settlements from B to A

    const members = group.members;
    const balanceMap = {};

    members.forEach(m => {
      balanceMap[m._id.toString()] = {};
      members.forEach(n => {
        if (m._id.toString() !== n._id.toString()) {
          balanceMap[m._id.toString()][n._id.toString()] = 0;
        }
      });
    });

    // Process expenses
    expenses.forEach(expense => {
      const payerId = expense.paidBy._id.toString();
      const share = expense.amount / expense.splitAmong.length;

      expense.splitAmong.forEach(member => {
        const memberId = member._id.toString();
        if (memberId === payerId) return; // payer doesn't owe themselves

        // member owes payer their share
        if (balanceMap[memberId] && balanceMap[memberId][payerId] !== undefined) {
          balanceMap[memberId][payerId] += share;
        }
        if (balanceMap[payerId] && balanceMap[payerId][memberId] !== undefined) {
          balanceMap[payerId][memberId] -= share;
        }
      });
    });

    // Process settlements (from pays to)
    settlements.forEach(s => {
      const fromId = s.from._id.toString();
      const toId = s.to._id.toString();

      if (balanceMap[fromId] && balanceMap[fromId][toId] !== undefined) {
        balanceMap[fromId][toId] -= s.amount;
      }
      if (balanceMap[toId] && balanceMap[toId][fromId] !== undefined) {
        balanceMap[toId][fromId] += s.amount;
      }
    });

    // Flatten into list: {from, to, amount} where amount > 0
    const debts = [];
    members.forEach(m => {
      members.forEach(n => {
        const mId = m._id.toString();
        const nId = n._id.toString();
        if (mId !== nId && balanceMap[mId] && balanceMap[mId][nId] > 0.01) {
          debts.push({
            from: { _id: m._id, name: m.name, email: m.email },
            to: { _id: n._id, name: n.name, email: n.email },
            amount: Math.round(balanceMap[mId][nId] * 100) / 100
          });
        }
      });
    });

    res.json({ debts, balanceMap });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
