// src/app.js
const express = require('express');
const bodyParser = require('body-parser');
const mealRoutes = require('./routes/mealRoutes');
const { ssrfUrlFieldGuard } = require('./middleware/ssrfGuard');

const app = express();
const cors = require('cors');
app.use(cors());

// Middleware
app.use(bodyParser.json());
app.use(ssrfUrlFieldGuard());

// Routes
app.use('/meals', mealRoutes);


// Export app for server.js
module.exports = app;