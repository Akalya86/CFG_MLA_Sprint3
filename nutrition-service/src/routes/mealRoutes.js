// src/routes/mealRoutes.js
const express = require('express');
const router = express.Router();
const mealController = require('../controllers/mealController');

// Route to add a new meal
router.post('/', mealController.addMeal);

// Route to get daily totals for a user
router.get('/dailyTotals', mealController.getDailyTotals);
router.get("/mealsByType", mealController.getMealsByType);
router.get("/weeklyTotals", mealController.getWeeklyTotals);
router.get("/monthlyTotals", mealController.getMonthlyTotals);

router.put("/:id", mealController.updateMeal);
router.delete("/:id", mealController.deleteMeal);

module.exports = router;