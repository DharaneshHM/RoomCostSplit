const express = require('express');
const router = express.Router();
const Group = require('../models/Group');
const User = require('../models/User');
const { authenticate, requireAdmin } = require('../middleware/auth');

// GET /api/groups  — Admin sees all, member sees their groups
router.get('/', authenticate, async (req, res) => {
  try {
    let groups;
    if (req.user.role === 'admin') {
      groups = await Group.find()
        .populate('members', 'name email')
        .populate('createdBy', 'name')
        .sort({ createdAt: -1 });
    } else {
      groups = await Group.find({ members: req.user._id })
        .populate('members', 'name email')
        .populate('createdBy', 'name')
        .sort({ createdAt: -1 });
    }
    res.json(groups);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/groups  — Admin creates group
router.post('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const { name, description, memberIds } = req.body;
    if (!name) return res.status(400).json({ message: 'Group name is required' });

    const group = await Group.create({
      name,
      description: description || '',
      members: memberIds || [],
      createdBy: req.user._id
    });
    await group.populate('members', 'name email');
    await group.populate('createdBy', 'name');
    res.status(201).json(group);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/groups/:id
router.get('/:id', authenticate, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate('members', 'name email')
      .populate('createdBy', 'name');
    if (!group) return res.status(404).json({ message: 'Group not found' });

    // Non-admin can only view their own groups
    if (req.user.role !== 'admin') {
      const isMember = group.members.some(m => m._id.toString() === req.user._id.toString());
      if (!isMember) return res.status(403).json({ message: 'Access denied' });
    }

    res.json(group);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/groups/:id  — Admin updates group
router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { name, description } = req.body;
    const group = await Group.findByIdAndUpdate(
      req.params.id,
      { name, description },
      { new: true }
    ).populate('members', 'name email').populate('createdBy', 'name');

    if (!group) return res.status(404).json({ message: 'Group not found' });
    res.json(group);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/groups/:id  — Admin deletes group
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const group = await Group.findByIdAndDelete(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });
    res.json({ message: 'Group deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/groups/:id/members  — Add member to group
router.post('/:id/members', authenticate, requireAdmin, async (req, res) => {
  try {
    const { userId } = req.body;
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (group.members.includes(userId)) {
      return res.status(400).json({ message: 'User already in group' });
    }

    group.members.push(userId);
    await group.save();
    await group.populate('members', 'name email');
    await group.populate('createdBy', 'name');
    res.json(group);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/groups/:id/members/:userId  — Remove member from group
router.delete('/:id/members/:userId', authenticate, requireAdmin, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });

    group.members = group.members.filter(m => m.toString() !== req.params.userId);
    await group.save();
    await group.populate('members', 'name email');
    await group.populate('createdBy', 'name');
    res.json(group);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
