require('dotenv').config({ path: './backend/.env' });
const mongoose = require('./backend/node_modules/mongoose');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce';

async function seed() {
  console.log('🌱 Connecting to MongoDB...');
  await mongoose.connect(MONGODB_URI);
  console.log('✅ Connected!');

  // Use the seed route via HTTP instead
  const http = require('http');
  const options = { hostname: 'localhost', port: 5000, path: '/api/seed', method: 'POST', headers: { 'Content-Type': 'application/json' } };
  const req = http.request(options, res => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      const result = JSON.parse(data);
      console.log('\n✅ Database seeded successfully!');
      console.log('\n📧 Demo Accounts:');
      console.log(`   Admin → ${result.admin?.email} / ${result.admin?.password}`);
      console.log(`   User  → ${result.user?.email} / ${result.user?.password}`);
      process.exit(0);
    });
  });
  req.on('error', () => {
    console.log('ℹ️  To seed the database, make sure the server is running then POST to http://localhost:5000/api/seed');
    process.exit(1);
  });
  req.end();
}

seed().catch(console.error);
