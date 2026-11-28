const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const { Item, Claim, CATEGORIES } = require('../models');
const { protect } = require('../middleware/auth');

const uploadDir = path.join(__dirname, '..', 'uploads');
const ALLOWED_EXT = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const isText = (v) => typeof v === 'string';

// image upload settings
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) =>
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1e6) + path.extname(file.originalname).toLowerCase()),
});
const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (file.mimetype.startsWith('image/') && ALLOWED_EXT.includes(ext)) cb(null, true);
    else cb(new Error('Only image files (jpg, png, gif, webp) are allowed'));
  },
});

function removeImage(item) {
  if (item.image) fs.unlink(path.join(__dirname, '..', item.image), () => {});
}
const validId = (req, res, next) =>
  mongoose.isValidObjectId(req.params.id) ? next() : res.status(400).json({ message: 'Invalid item id' });

// GET /api/items?q=&category=&location=&type=&sort=
// sort=oldest or newest  (custom feature: date sorting)
router.get('/', async (req, res, next) => {
  try {
    const { q, category, location, type, sort } = req.query;
    const filter = {};
    if (isText(q) && q.trim()) {
      const safe = escapeRegex(q.trim());
      filter.$or = [{ title: new RegExp(safe, 'i') }, { description: new RegExp(safe, 'i') }];
    }
    if (isText(category) && category) filter.category = category;
    if (isText(location) && location.trim()) filter.location = new RegExp(escapeRegex(location.trim()), 'i');
    if (type === 'lost' || type === 'found') filter.type = type;

    const order = sort === 'oldest' ? 1 : -1;
    const items = await Item.find(filter).populate('owner', 'name').sort({ date: order, createdAt: order });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

// GET /api/items/mine - my own listings
router.get('/mine', protect, async (req, res, next) => {
  try {
    res.json(await Item.find({ owner: req.user._id }).sort({ createdAt: -1 }));
  } catch (err) {
    next(err);
  }
});

// GET /api/items/:id
router.get('/:id', validId, async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id).populate('owner', 'name');
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json(item);
  } catch (err) {
    next(err);
  }
});

// POST /api/items - report a lost/found item
router.post('/', protect, upload.single('image'), async (req, res, next) => {
  const cleanup = () => { if (req.file) removeImage({ image: '/uploads/' + req.file.filename }); };
  try {
    const { title, category, description, location, date, type } = req.body;
    if (![title, category, description, location, date, type].every((v) => isText(v) && v.trim())) {
      cleanup();
      return res.status(400).json({ message: 'Please fill all required fields' });
    }
    if (!['lost', 'found'].includes(type) || !CATEGORIES.includes(category) || isNaN(new Date(date).getTime())) {
      cleanup();
      return res.status(400).json({ message: 'Invalid type, category or date' });
    }
    const item = await Item.create({
      title, category, description, location, date, type,
      image: req.file ? '/uploads/' + req.file.filename : '',
      owner: req.user._id,
    });
    res.status(201).json(item);
  } catch (err) {
    cleanup();
    next(err);
  }
});

// PUT /api/items/:id - edit (owner or admin)
router.put('/:id', protect, validId, async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (String(item.owner) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not allowed' });
    }
    const fields = ['title', 'category', 'description', 'location', 'date', 'type', 'status'];
    fields.forEach((f) => {
      if (isText(req.body[f]) && req.body[f].trim()) item[f] = req.body[f];
    });
    await item.save();
    res.json(item);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/items/:id (owner or admin)
router.delete('/:id', protect, validId, async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (String(item.owner) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not allowed' });
    }
    await Claim.deleteMany({ item: item._id });
    removeImage(item);
    await item.deleteOne();
    res.json({ message: 'Item deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
