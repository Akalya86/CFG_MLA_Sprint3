const mongoose = require('mongoose');
const { Schema } = mongoose;

const activitySchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    icon: { type: String, default: '' }, // Store base64 image data or image URL
  },
  { timestamps: true }
);

const Activity = mongoose.model('Activity', activitySchema);

module.exports = Activity;
