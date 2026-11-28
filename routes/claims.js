const router = require('express').Router();
const mongoose = require('mongoose');
const { Item, Claim } = require('../models');
const { protect } = require('../middleware/auth');

// POST /api/claims - submit a claim for an item
router.post('/', protect, async (req, res, next) => {
  try {
    const { itemId, message } = req.body;
    if (!itemId || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ message: 'Item and message are required' });
    }
    if (!mongoose.isValidObjectId(itemId)) return res.status(400).json({ message: 'Invalid item id' });
    const item = await Item.findById(itemId);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (item.status === 'claimed') {
      return res.status(400).json({ message: 'This item is already claimed' });
    }
    if (String(item.owner) === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot claim your own item' });
    }
    if (await Claim.findOne({ item: itemId, claimant: req.user._id })) {
      return res.status(400).json({ message: 'You already claimed this item' });
    }
    const claim = await Claim.create({ item: itemId, claimant: req.user._id, message });
    res.status(201).json(claim);
  } catch (err) {
    next(err);
  }
});

// GET /api/claims/mine - claims I have made
router.get('/mine', protect, async (req, res, next) => {
  try {
    res.json(await Claim.find({ claimant: req.user._id }).populate('item', 'title').sort({ createdAt: -1 }));
  } catch (err) {
    next(err);
  }
});

// GET /api/claims/received - claims on items I posted
router.get('/received', protect, async (req, res, next) => {
  try {
    const myItems = await Item.find({ owner: req.user._id }).select('_id');
    const claims = await Claim.find({ item: { $in: myItems.map((i) => i._id) } })
      .populate('item', 'title')
      .populate('claimant', 'name email')
      .sort({ createdAt: -1 });
    res.json(claims);
  } catch (err) {
    next(err);
  }
});

// PUT /api/claims/:id - approve or reject (item owner or admin)
router.put('/:id', protect, async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be approved or rejected' });
    }
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid claim id' });
    const claim = await Claim.findById(req.params.id);
    if (!claim) return res.status(404).json({ message: 'Claim not found' });
    const item = await Item.findById(claim.item);
    if (!item) return res.status(404).json({ message: 'Item for this claim no longer exists' });
    if (String(item.owner) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not allowed' });
    }
    if (claim.status !== 'pending') {
      return res.status(400).json({ message: 'This claim was already ' + claim.status });
    }
    claim.status = status;
    await claim.save();
    if (status === 'approved') {
      item.status = 'claimed';
      await item.save();
      // other pending claims on the same item are rejected automatically
      await Claim.updateMany(
        { item: item._id, _id: { $ne: claim._id }, status: 'pending' },
        { status: 'rejected' }
      );
    }
    res.json(claim);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
