require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

// Middleware
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB
connectDB();

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/users', require('./routes/users'));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date() }));

// Seed data route (dev only)
app.post('/api/seed', async (req, res) => {
  if (process.env.NODE_ENV !== 'development') {
    return res.status(403).json({ message: 'Only available in development' });
  }
  try {
    const User = require('./models/User');
    const Product = require('./models/Product');

    await User.deleteMany({});
    await Product.deleteMany({});

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@shop.com',
      password: 'admin123',
      role: 'admin'
    });
    await User.create({ name: 'John Doe', email: 'john@example.com', password: 'user123', role: 'user' });

    const products = [
      { name: 'Wireless Headphones Pro', description: 'Premium noise-canceling headphones with 30hr battery life and crystal-clear audio.', price: 199.99, category: 'Electronics', brand: 'SoundMax', stock: 45, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400', rating: 4.5, numReviews: 12 },
      { name: 'Smart Watch Series X', description: 'Advanced fitness tracking, heart rate monitoring, GPS, and 7-day battery.', price: 349.99, category: 'Electronics', brand: 'TechWear', stock: 23, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400', rating: 4.2, numReviews: 8 },
      { name: 'Running Shoes Elite', description: 'Lightweight performance running shoes with responsive cushioning and breathable mesh.', price: 129.99, category: 'Sports', brand: 'SpeedRun', stock: 67, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400', rating: 4.7, numReviews: 34 },
      { name: 'Leather Jacket Premium', description: 'Genuine leather jacket with quilted lining, perfect for any season.', price: 289.99, category: 'Clothing', brand: 'StyleCo', stock: 15, image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400', rating: 4.3, numReviews: 19 },
      { name: 'JavaScript: The Complete Guide', description: 'Master JavaScript from basics to advanced concepts with real-world projects.', price: 49.99, category: 'Books', brand: 'TechBooks', stock: 100, image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400', rating: 4.8, numReviews: 56 },
      { name: 'Coffee Machine Deluxe', description: 'Barista-quality espresso at home. 15-bar pressure, built-in grinder.', price: 449.99, category: 'Home', brand: 'BrewMaster', stock: 12, image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400', rating: 4.6, numReviews: 23 },
      { name: 'Yoga Mat Premium', description: 'Extra-thick non-slip yoga mat with alignment lines and carrying strap.', price: 79.99, category: 'Sports', brand: 'ZenFit', stock: 89, image: 'https://images.unsplash.com/photo-1601925228208-7f4d79ac99e8?w=400', rating: 4.4, numReviews: 41 },
      { name: 'Mechanical Keyboard RGB', description: 'Tactile mechanical switches, full RGB backlighting, aluminum frame.', price: 159.99, category: 'Electronics', brand: 'TypeMaster', stock: 31, image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400', rating: 4.5, numReviews: 28 },
      { name: 'Scented Candle Set', description: 'Set of 6 hand-poured soy wax candles with premium fragrances.', price: 39.99, category: 'Home', brand: 'AromaHome', stock: 120, image: 'https://images.unsplash.com/photo-1602028915047-37269d1a73f7?w=400', rating: 4.1, numReviews: 67 },
      { name: 'LEGO City Builder Set', description: '1200-piece modular city set with vehicles, minifigures, and buildable buildings.', price: 89.99, category: 'Toys', brand: 'LEGO', stock: 44, image: 'https://images.unsplash.com/photo-1585366119957-e9730b6d0f60?w=400', rating: 4.9, numReviews: 112 },
      { name: 'Portable Speaker Waterproof', description: '360° sound, 24hr battery, IPX7 waterproof. Perfect for outdoors.', price: 99.99, category: 'Electronics', brand: 'BoomSound', stock: 58, image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400', rating: 4.3, numReviews: 45 },
      { name: 'Denim Jacket Classic', description: 'Timeless denim jacket with brass buttons and comfortable relaxed fit.', price: 79.99, category: 'Clothing', brand: 'DenimCo', stock: 36, image: 'https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=400', rating: 4.0, numReviews: 22 }
    ];

    await Product.insertMany(products);
    res.json({ message: 'Database seeded!', admin: { email: 'admin@shop.com', password: 'admin123' }, user: { email: 'john@example.com', password: 'user123' } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
