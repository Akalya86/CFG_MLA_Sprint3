const express = require('express');
const router = express.Router();
const GPSRoute = require('../models/gpsRoute.model');

// POST: Save GPS route data
router.post('/save', async (req, res) => {
  try {
    const { distance, calories, stepCount, time, pace, activityType, trackedPath, recordedAt } = req.body;

    // Validate required fields
    if (distance === undefined || calories === undefined || time === undefined) {
      return res.status(400).json({ 
        error: 'Missing required fields: distance, calories, time' 
      });
    }

    // Get start and end locations from trackedPath
    let startLocation = null;
    let endLocation = null;

    if (Array.isArray(trackedPath) && trackedPath.length > 0) {
      // Start location: first coordinate [lat, lon] -> [lon, lat] for GeoJSON
      startLocation = {
        type: 'Point',
        coordinates: [trackedPath[0][1], trackedPath[0][0]]
      };
      
      // End location: last coordinate
      endLocation = {
        type: 'Point',
        coordinates: [trackedPath[trackedPath.length - 1][1], trackedPath[trackedPath.length - 1][0]]
      };
    }

    // Create new GPS route document
    const gpsRoute = new GPSRoute({
      distance: Number(distance),
      calories: Number(calories),
      stepCount: Number(stepCount) || 0,
      time: Number(time),
      pace: pace || "",
      recordedAt: recordedAt ? new Date(recordedAt) : new Date(),
      activityType: activityType || "Walk",
      trackedPath: trackedPath || [],
      startLocation,
      endLocation
    });

    await gpsRoute.save();

    res.json({ 
      message: 'GPS route saved successfully',
      route: gpsRoute 
    });

  } catch (error) {
    console.error('Error saving GPS route:', error);
    res.status(400).json({ error: 'Error: ' + error.message });
  }
});

// GET: Retrieve all GPS routes
router.get('/', async (req, res) => {
  try {
    const routes = await GPSRoute.find().sort({ recordedAt: -1, createdAt: -1 });
    res.json(routes);
  } catch (error) {
    res.status(400).json({ error: 'Error: ' + error.message });
  }
});

// GET: Retrieve GPS routes with pagination and filters
router.get('/filter', async (req, res) => {
  try {
    const { page = 1, limit = 10, activityType } = req.query;
    const skip = (page - 1) * limit;

    const query = {};
    if (activityType) {
      query.activityType = activityType;
    }

    const routes = await GPSRoute.find(query)
      .sort({ recordedAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await GPSRoute.countDocuments(query);

    res.json({
      routes,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(400).json({ error: 'Error: ' + error.message });
  }
});

// GET: Retrieve single GPS route by ID
router.get('/:id', async (req, res) => {
  try {
    const route = await GPSRoute.findById(req.params.id);
    if (!route) {
      return res.status(404).json({ error: 'Route not found' });
    }
    res.json(route);
  } catch (error) {
    res.status(400).json({ error: 'Error: ' + error.message });
  }
});

// DELETE: Delete GPS route
router.delete('/delete/:id', async (req, res) => {
  try {
    const route = await GPSRoute.findByIdAndDelete(req.params.id);
    if (!route) {
      return res.status(404).json({ error: 'Route not found' });
    }
    res.json({ message: 'Route deleted successfully', route });
  } catch (error) {
    res.status(400).json({ error: 'Error: ' + error.message });
  }
});

module.exports = router;
