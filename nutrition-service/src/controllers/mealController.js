const Meal = require("../models/Meal");

// Dummy nutrition lookup (replace with real API call)
async function getNutritionData(foodName) {
  return {
    calories: 250,
    protein: 10,
    carbs: 30,
    fat: 8
  };
}

const unitConversion = {
  gram: 1,
  ml: 1,
  cup: 240,
  piece: 100
};

// Add a new meal
exports.addMeal = async (req, res) => {
  try {
    const { userId, mealType, foodName, date, quantity, unit } = req.body;
    const nutrition = await getNutritionData(foodName);

    const grams = quantity * (unitConversion[unit] || 1);
    const factor = grams / 100;

    const newMeal = new Meal({
      userId,
      mealType,
      foodName,
      calories: nutrition.calories * factor,
      protein: nutrition.protein * factor,
      carbs: nutrition.carbs * factor,
      fat: nutrition.fat * factor,
      quantity,
      unit,
      date: date ? new Date(date) : new Date()
    });

    await newMeal.save();
    res.json(newMeal);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to log meal" });
  }
};

// Get daily totals
exports.getDailyTotals = async (req, res) => {
  try {
    const { userId, date } = req.query;
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    const meals = await Meal.find({ userId, date: { $gte: start, $lte: end } });

    const totals = meals.reduce((acc, meal) => {
      acc.calories += meal.calories;
      acc.protein += meal.protein;
      acc.carbs += meal.carbs;
      acc.fat += meal.fat;
      return acc;
    }, { calories: 0, protein: 0, carbs: 0, fat: 0 });

    res.json(totals);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch daily totals" });
  }
};

// Get meals grouped by type
exports.getMealsByType = async (req, res) => {
  try {
    const { userId, date } = req.query;
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    const meals = await Meal.find({ userId, date: { $gte: start, $lte: end } });

    const grouped = {
      breakfast: meals.filter(m => m.mealType === "breakfast"),
      lunch: meals.filter(m => m.mealType === "lunch"),
      dinner: meals.filter(m => m.mealType === "dinner"),
      snack: meals.filter(m => m.mealType === "snack")
    };

    res.json(grouped);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch meals by type" });
  }
};

// Weekly totals
exports.getWeeklyTotals = async (req, res) => {
  try {
    const { userId } = req.query;
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - 7);

    const meals = await Meal.find({ userId, date: { $gte: startOfWeek } });

    const totals = meals.reduce((acc, meal) => {
      acc.calories += meal.calories;
      acc.protein += meal.protein;
      acc.carbs += meal.carbs;
      acc.fat += meal.fat;
      return acc;
    }, { calories: 0, protein: 0, carbs: 0, fat: 0 });

    res.json(totals);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch weekly totals" });
  }
};

// Monthly totals
exports.getMonthlyTotals = async (req, res) => {
  try {
    const { userId } = req.query;
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const meals = await Meal.find({ userId, date: { $gte: startOfMonth } });

    const totals = meals.reduce((acc, meal) => {
      acc.calories += meal.calories;
      acc.protein += meal.protein;
      acc.carbs += meal.carbs;
      acc.fat += meal.fat;
      return acc;
    }, { calories: 0, protein: 0, carbs: 0, fat: 0 });

    res.json(totals);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch monthly totals" });
  }
};

// ✅ Edit a meal
exports.updateMeal = async (req, res) => {
  try {
    const { id } = req.params;
    const { foodName, mealType, quantity, unit, date } = req.body;

    const nutrition = await getNutritionData(foodName);
    const grams = quantity * (unitConversion[unit] || 1);
    const factor = grams / 100;

    const updatedMeal = await Meal.findByIdAndUpdate(
      id,
      {
        foodName,
        mealType,
        calories: nutrition.calories * factor,
        protein: nutrition.protein * factor,
        carbs: nutrition.carbs * factor,
        fat: nutrition.fat * factor,
        quantity,
        unit,
        date: date ? new Date(date) : new Date()
      },
      { new: true }
    );

    res.json(updatedMeal);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update meal" });
  }
};

// ✅ Delete a meal
exports.deleteMeal = async (req, res) => {
  try {
    const { id } = req.params;
    await Meal.findByIdAndDelete(id);
    res.json({ message: "Meal deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete meal" });
  }
};