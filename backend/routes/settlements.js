const express = require('express');
const router = express.Router();
const Settlement = require('../models/Settlement');
const Group = require('../models/Group');
const { authenticate } = require('../middleware/auth');

// GET /api/settlements/group/:groupId
router.get('/group/:groupId', authenticate, async (req, res) => {
  try {
    const settlements = await Settlement.find({ groupId: req.params.groupId })
      .populate('from', 'name email')
      .populate('to', 'name email')
      .sort({ createdAt: -1 });
    res.json(settlements);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/settlements  — Record a cash settlement
router.post('/', authenticate, async (req, res) => {
  try {
    const { from, to, amount, groupId, note } = req.body;
    if (!from || !to || !amount || !groupId)
      return res.status(400).json({ message: 'from, to, amount, and groupId are required' });

    if (from === to) return res.status(400).json({ message: 'Cannot settle with yourself' });

    const group = await Group.findById(groupId);
    if (!group) return res.status(404).json({ message: 'Group not found' });

    const settlement = await Settlement.create({ from, to, amount: parseFloat(amount), groupId, note });
    await settlement.populate('from', 'name email');
    await settlement.populate('to', 'name email');
    res.status(201).json(settlement);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/settlements/:id
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const settlement = await Settlement.findByIdAndDelete(req.params.id);
    if (!settlement) return res.status(404).json({ message: 'Settlement not found' });
    res.json({ message: 'Settlement deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
