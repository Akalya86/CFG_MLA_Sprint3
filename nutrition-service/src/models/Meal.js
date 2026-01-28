// src/models/Meal.js
const mongoose = require('mongoose');

const MealSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true
  },
  mealType: {
    type: String,
    enum: ['breakfast', 'lunch', 'dinner', 'snack'],
    required: true
  },
  foodName: {
    type: String,
    required: true
  },
  calories: {
    type: Number,
    required: true
  },
  protein: {
    type: Number,
    default: 0
  },
  carbs: {
    type: Number,
    default: 0
  },
  fat: {
    type: Number,
    default: 0
  },

  quantity: { 
    type: Number, 
    default: 1 
  },

  unit: { 
    type: String, 
    default: "piece" 
  },

  date: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Meal', MealSchema);