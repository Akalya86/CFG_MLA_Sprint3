// config/db.js
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://root:cfgmla23@localhost:27017/nutrition';

    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      authSource: 'admin' // ensures credentials are checked against admin DB
    });

    console.log(`✅ Connected to MongoDB at ${mongoURI}`);
  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;