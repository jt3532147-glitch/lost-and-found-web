require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User, Item, Claim } = require('./models');

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  await Claim.deleteMany({});
  await Item.deleteMany({});
  await User.deleteMany({});

  const admin = await User.create({ name: 'Admin', email: 'admin@campus.com', password: await bcrypt.hash('admin123', 10), role: 'admin' });
  const student = await User.create({ name: 'Ravi Kumar', email: 'student@campus.com', password: await bcrypt.hash('student123', 10) });

  const items = [
    ['Black Wallet', 'Accessories', 'Black leather wallet with ID card', 'Library', 'lost'],
    ['Blue Water Bottle', 'Bottle', 'Milton blue steel bottle', 'Canteen', 'found'],
    ['Samsung Earbuds', 'Electronics', 'White earbuds in a case', 'Block A', 'lost'],
    ['Scientific Calculator', 'Electronics', 'Casio fx-991 calculator', 'Exam Hall', 'found'],
    ['Room Keys', 'Keys', 'Three keys on a red keychain', 'Hostel', 'lost'],
    ['Grey Hoodie', 'Clothing', 'Grey hoodie, size M', 'Sports Ground', 'found'],
    ['Data Structures Notebook', 'Books', 'Notebook with name Priya on it', 'Block B', 'lost'],
    ['Silver Ring', 'Accessories', 'Plain silver ring', 'Auditorium', 'found'],
    ['Laptop Charger', 'Electronics', 'Dell 65W charger', 'Computer Lab', 'lost'],
    ['Black Umbrella', 'Other', 'Foldable black umbrella', 'Bus Stop', 'found'],
  ];
  for (let i = 0; i < items.length; i++) {
    const [title, category, description, location, type] = items[i];
    await Item.create({
      title, category, description, location, type,
      date: new Date(Date.now() - i * 86400000),
      owner: i % 2 === 0 ? student._id : admin._id,
    });
  }
  console.log('Seed done (' + items.length + ' items). Admin: admin@campus.com / admin123 | Student: student@campus.com / student123');
  await mongoose.disconnect();
}
run().catch((e) => { console.log('Seed failed:', e.message); process.exit(1); });
