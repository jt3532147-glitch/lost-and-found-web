const jwt = require('jsonwebtoken');
const { User } = require('../models');

// checks the token and finds the logged-in user
exports.protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Please login first' });
    }
    const data = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
    const user = await User.findById(data.id).select('-password');
    if (!user) return res.status(401).json({ message: 'User not found' });
    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};

// only admins can pass
exports.adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access only' });
  }
  next();
};
