// src/server.js
const app = require('./app');
const connectDB = require('../config/db');

const PORT = process.env.PORT || 4000;

// Connect to MongoDB, then start the server
(async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`🚀 NutritionService running on port ${PORT}`);
    });
  } catch (err) {
    console.error('❌ Failed to start NutritionService:', err.message);
    process.exit(1);
  }
})();