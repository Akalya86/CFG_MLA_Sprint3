
const express = require('express');
const router = express.Router();
const Feedback = require('../models/feedback.model');

// Add feedback
router.post('/add', async (req, res) => {
  try {
    const { username, stars, feedback } = req.body;
    // Add default avatar field
    const avatar = '/frontend/src/img/SJ.svg';
    const fb = new Feedback({ username, stars, feedback, avatar });
    await fb.save();
    res.status(201).json({ message: 'Feedback saved', feedback: fb });
  } catch (err) {
    res.status(400).json({ error: 'Error saving feedback', details: err.message });
  }
});

// Get all feedback
router.get('/all', async (req, res) => {
  try {
    const feedbacks = await Feedback.find().sort({ createdAt: -1 });
    res.json(feedbacks);
  } catch (err) {
    res.status(500).json({ error: 'Error fetching feedback', details: err.message });
  }
});

module.exports = router;
