const mongoose = require('mongoose');
const Lead = require('./models/Lead');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/rightcheck_crm')
  .then(async () => {
    console.log('🗑️  Clearing all Lead records from MongoDB...');
    await Lead.deleteMany({});
    console.log('✅ Database Cleared! Your CRM is now a clean slate.');
    process.exit();
  })
  .catch(err => {
    console.error('❌ Failed to clear database:', err);
    process.exit(1);
  });
