require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');

if (!process.env.JWT_SECRET) {
  console.log('Missing JWT_SECRET in .env');
  process.exit(1);
}
if (!process.env.MONGO_URI) {
  console.log('Missing MONGO_URI in .env');
  process.exit(1);
}

const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const app = express();
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  next();
});
app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(uploadDir));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/items', require('./routes/items'));
app.use('/api/claims', require('./routes/claims'));
app.use('/api/admin', require('./routes/admin'));

// unknown API route
app.use('/api', (req, res) => res.status(404).json({ message: 'API route not found' }));

// error handler - every error ends up here
app.use((err, req, res, next) => {
  console.log(err.message);
  let status = err.status || 500;
  let message = err.message || 'Server error';
  if (err.name === 'ValidationError' || err.name === 'CastError' || err.name === 'MulterError') status = 400;
  if (err.type === 'entity.parse.failed') { status = 400; message = 'Invalid JSON body'; }
  if (err.code === 'LIMIT_FILE_SIZE') message = 'Image must be 2MB or smaller';
  if (status === 500) message = 'Server error';
  res.status(status).json({ message });
});

const PORT = process.env.PORT || 3000;
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log('Server running on port ' + PORT));
  })
  .catch((e) => {
    console.log('DB connection failed:', e.message);
    process.exit(1);
  });
