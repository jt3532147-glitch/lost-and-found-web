const mongoose = require('mongoose');

const CATEGORIES = ['Electronics', 'Books', 'Accessories', 'Keys', 'Clothing', 'Bottle', 'Other'];

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
});

const itemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    category: { type: String, required: true, enum: CATEGORIES },
    description: { type: String, required: true, trim: true, maxlength: 1000 },
    location: { type: String, required: true, trim: true, maxlength: 100 },
    date: { type: Date, required: true },
    type: { type: String, enum: ['lost', 'found'], required: true },
    image: { type: String, default: '' },
    status: { type: String, enum: ['open', 'claimed'], default: 'open' },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

const claimSchema = new mongoose.Schema(
  {
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
    claimant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    message: { type: String, required: true, trim: true, maxlength: 1000 },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  },
  { timestamps: true }
);
claimSchema.index({ item: 1, claimant: 1 }, { unique: true });

module.exports = {
  CATEGORIES,
  User: mongoose.model('User', userSchema),
  Item: mongoose.model('Item', itemSchema),
  Claim: mongoose.model('Claim', claimSchema),
};
