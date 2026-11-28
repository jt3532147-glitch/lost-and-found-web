const router = require('express').Router();
const { User, Item, Claim } = require('../models');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly); // everything below is admin only

// GET /api/admin/stats
router.get('/stats', async (req, res, next) => {
  try {
    const [users, items, lost, found, claimedItems, pendingClaims] = await Promise.all([
      User.countDocuments(),
      Item.countDocuments(),
      Item.countDocuments({ type: 'lost' }),
      Item.countDocuments({ type: 'found' }),
      Item.countDocuments({ status: 'claimed' }),
      Claim.countDocuments({ status: 'pending' }),
    ]);
    res.json({ users, items, lost, found, claimedItems, pendingClaims });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/claims - all claims
router.get('/claims', async (req, res, next) => {
  try {
    res.json(await Claim.find().populate('item', 'title').populate('claimant', 'name email').sort({ createdAt: -1 }));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
