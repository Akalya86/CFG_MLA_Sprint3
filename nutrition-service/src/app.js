// src/app.js
const express = require('express');
const bodyParser = require('body-parser');
const mealRoutes = require('./routes/mealRoutes');

const app = express();
const cors = require('cors');
app.use(cors());

// Middleware
app.use(bodyParser.json());

// Routes
app.use('/meals', mealRoutes);

// Export app for server.js
module.exports = app;