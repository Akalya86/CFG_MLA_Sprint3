const mongoose = require('mongoose');
const { Schema } = mongoose;

const gpsRouteSchema = new Schema(
  {
    userId: { type: String, default: null }, // Optional: can add user ID later
    distance: { type: Number, required: true }, // Distance in km
    calories: { type: Number, required: true }, // Calories burned
    stepCount: { type: Number, default: 0 }, // Step count
    time: { type: Number, required: true }, // Duration in seconds
    pace: { type: String, default: "" }, // Pace in min/km
    recordedAt: { type: Date, default: Date.now },
    activityType: { type: String, enum: ["Walk", "Jog", "Run", "Cycle"], default: "Walk" }, // Type of activity
    trackedPath: { 
      type: [[Number]], // Array of [latitude, longitude] coordinates
      default: [] 
    },
    startLocation: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number], // [longitude, latitude] for GeoJSON standard
        default: []
      }
    },
    endLocation: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        default: []
      }
    },
  },
  { timestamps: true }
);

// Create geospatial index for location queries
gpsRouteSchema.index({ "startLocation": "2dsphere" });
gpsRouteSchema.index({ "endLocation": "2dsphere" });

const GPSRoute = mongoose.model('GPSRoute', gpsRouteSchema);

module.exports = GPSRoute;
