const mongoose = require('mongoose');
const { Schema } = mongoose;

const feedbackSchema = new Schema(
  {
    username: { type: String, required: true },
    stars: { type: Number, required: true, min: 1, max: 5 },
    feedback: { type: String, required: true },
    avatar: { type: String, default: '/frontend/src/img/SJ.svg' },
  },
  { timestamps: true }
);

const Feedback = mongoose.model('Feedback', feedbackSchema);

module.exports = Feedback;
