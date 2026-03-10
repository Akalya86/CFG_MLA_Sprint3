const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const promClient = require('prom-client');
const config = require('./config.json');
const { ssrfUrlFieldGuard } = require('./middleware/ssrfGuard');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5300;
const mongoUri = process.env.MONGODB_URI || config.mongoUri;

// Middleware setup
app.use(cors());
app.use(express.json());
app.use(ssrfUrlFieldGuard());

// MongoDB connection
mongoose
  .connect(mongoUri, { useNewUrlParser: true })
  .then(() => {
    console.log("MongoDB database connection established successfully");
    seedDefaultActivities(); // Initialize default activities on startup
  })
  .catch((error) => console.error("MongoDB connection error:", error));

const connection = mongoose.connection;

// Event listener for MongoDB connection errors
connection.on('error', (error) => {
  console.error("MongoDB connection error:", error);
});

// Create a Registry to register the metrics
const register = new promClient.Registry();

// Enable the collection of default metrics
promClient.collectDefaultMetrics({ register });

// Add a route for the metrics endpoint
app.get('/metrics', async (req, res) => {
  try {
    // Retrieve metrics from the registry
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  } catch (err) {
    res.status(500).end(err);
  }
});

// Seed default activities if they don't exist
const seedDefaultActivities = async () => {
  const Activity = require('./models/activity.model');
  const defaultActivities = ['Running', 'Cycling', 'Swimming', 'Gym', 'Yoga'];
  
  for (const actName of defaultActivities) {
    try {
      const exists = await Activity.findOne({ name: actName });
      if (!exists) {
        const activity = new Activity({ name: actName, icon: '' });
        await activity.save();
        console.log(`Created default activity: ${actName}`);
      }
    } catch (error) {
      console.error(`Error seeding activity ${actName}:`, error);
    }
  }
};

// Routes
const exercisesRouter = require('./routes/exercises');
const videoRouter = require('./routes/video');
const gpsRoutesRouter = require('./routes/gpsRoutes');
const feedbackRouter = require('./routes/feedback');
app.use('/exercises', exercisesRouter);
app.use('/video', videoRouter);
app.use('/gps-routes', gpsRoutesRouter);
app.use('/feedback', feedbackRouter);
// Activities route for available activity types
const activitiesRouter = require('./routes/activities');
app.use('/activities', activitiesRouter);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('Something went wrong!');
});

// Start the server
app.listen(port, () => {
  console.log(`Server is running on port: ${port}`);
});

module.exports = app;  