const express = require('express');
const router = express.Router();
const Activity = require('../models/activity.model');

// GET: list activities
router.get('/', async (req, res) => {
  try {
    const activities = await Activity.find().sort({ name: 1 });
    res.json(activities);
  } catch (error) {
    res.status(400).json({ error: 'Error: ' + error.message });
  }
});

// POST: add activity with optional icon
router.post('/add', async (req, res) => {
  try {
    const { name, icon } = req.body;
    if (!name || !name.trim()) {
      res.status(400).json({ error: 'Activity name is required' });
      return;
    }

    const existing = await Activity.findOne({ name: name.trim() });
    if (existing) {
      res.status(409).json({ error: 'Activity already exists' });
      return;
    }

    const activity = new Activity({ name: name.trim(), icon: icon || '' });
    await activity.save();
    res.json({ message: 'Activity added', activity });
  } catch (error) {
    res.status(400).json({ error: 'Error: ' + error.message });
  }
});

// DELETE: delete activity by name
router.delete('/delete/:name', async (req, res) => {
  try {
    const { name } = req.params;
    if (!name || !name.trim()) {
      res.status(400).json({ error: 'Activity name is required' });
      return;
    }

    const result = await Activity.findOneAndDelete({ name: name.trim() });
    if (!result) {
      res.status(404).json({ error: 'Activity not found' });
      return;
    }
    res.json({ message: 'Activity deleted', activity: result });
  } catch (error) {
    res.status(400).json({ error: 'Error: ' + error.message });
  }
});

module.exports = router;
