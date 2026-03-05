import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Nutrition.css";

const getNutritionBaseUrl = () => {
  if (process.env.REACT_APP_NUTRITION_BASE_URL) {
    return process.env.REACT_APP_NUTRITION_BASE_URL;
  }

  if (typeof window === "undefined") {
    return "http://localhost:4000";
  }

  const hostname = window.location.hostname;
  if (hostname === "localhost" || hostname === "127.0.0.1") {
    return "http://localhost:4000";
  }

  return `${window.location.protocol}//${hostname}:4000`;
};

const NUTRITION_BASE_URL = getNutritionBaseUrl();

export default function Nutrition({ currentUser }) {
  const [foodName, setFoodName] = useState("");
  const [mealType, setMealType] = useState("breakfast");
  const [mealDate, setMealDate] = useState(new Date().toISOString().split("T")[0]);
  const [quantity, setQuantity] = useState(1);
  const [unit, setUnit] = useState("piece");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [meals, setMeals] = useState([]);
  const [totals, setTotals] = useState({ calories: 0, protein: 0, carbs: 0, fat: 0 });
  const [activeTab, setActiveTab] = useState("meals"); // "meals" or "totals"

  const userId = currentUser?.id;

  useEffect(() => {
    if (!userId) return;
    fetchTotals(selectedDate);

    axios
      .get(`${NUTRITION_BASE_URL}/meals/dailyTotals?userId=${userId}&date=${selectedDate}`)
      .then((res) => setTotals(res.data))
      .catch((err) => console.error(err));

    axios
      .get(`${NUTRITION_BASE_URL}/meals/mealsByType?userId=${userId}&date=${selectedDate}`)
      .then((res) => {
        const allMeals = [
          ...res.data.breakfast,
          ...res.data.lunch,
          ...res.data.dinner,
          ...res.data.snack,
        ];
        setMeals(allMeals);
      })
      .catch((err) => console.error(err));
  }, [selectedDate, userId]);

  const logMeal = async () => {
    try {
      const res = await axios.post(`${NUTRITION_BASE_URL}/meals`, {
        userId,
        mealType,
        foodName,
        date: mealDate,
        quantity,
        unit,
      });
      setMeals([...meals, res.data]);
      setFoodName("");
      setQuantity(1);
      setUnit("piece");
    } catch (err) {
      console.error("Error logging meal:", err);
    }
  };

  const deleteMeal = async (id) => {
    try {
      await axios.delete(`${NUTRITION_BASE_URL}/meals/${id}`);
      setMeals(meals.filter((m) => m._id !== id));
    } catch (err) {
      console.error("Error deleting meal:", err);
    }
  };

  const editMeal = async (meal) => {
    const newFoodName = prompt("Update food name:", meal.foodName);
    const newQuantity = prompt("Update quantity:", meal.quantity);
    const newUnit = prompt("Update unit (piece/gram/ml/cup):", meal.unit);

    if (!newFoodName || !newQuantity || !newUnit) return;

    try {
      const res = await axios.put(`${NUTRITION_BASE_URL}/meals/${meal._id}`, {
        foodName: newFoodName,
        mealType: meal.mealType,
        quantity: Number(newQuantity),
        unit: newUnit,
        date: meal.date,
      });

      setMeals(meals.map((m) => (m._id === meal._id ? res.data : m)));
    } catch (err) {
      console.error("Error updating meal:", err);
    }
  };

  const groupedMeals = {
    breakfast: meals.filter((m) => m.mealType === "breakfast"),
    lunch: meals.filter((m) => m.mealType === "lunch"),
    dinner: meals.filter((m) => m.mealType === "dinner"),
    snack: meals.filter((m) => m.mealType === "snack"),
  };

  const fetchTotals = async (date = selectedDate) => {
  try {
    const res = await axios.get(
        `${NUTRITION_BASE_URL}/meals/dailyTotals?userId=${userId}&date=${date}`
    );
    setTotals(res.data);
  } catch (err) {
    console.error("Error fetching totals:", err);
  }
};

  return (
    <div className="nutrition-view">
      <h2 className="nutrition-title">Nutrition Tracker</h2>

      <div className="nutrition-card-container">
        {/* Card 1: Log a Meal */}
        <div className="nutrition-card log-meal">
          <h3>Log a Meal</h3>

          <div className="field">
            <span className="label">Food Name</span>
            <input
              type="text"
              placeholder="Enter food (e.g. banana)"
              value={foodName}
              onChange={(e) => setFoodName(e.target.value)}
            />
          </div>

          <div className="field">
            <span className="label">Meal Type</span>
            <select value={mealType} onChange={(e) => setMealType(e.target.value)}>
              <option value="breakfast">Breakfast 🍳</option>
              <option value="lunch">Lunch 🥗</option>
              <option value="dinner">Dinner 🍲</option>
              <option value="snack">Snack 🍪</option>
            </select>
          </div>

          <div className="field">
            <span className="label">Quantity</span>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
            />
          </div>

          <div className="field">
            <span className="label">Unit</span>
            <select value={unit} onChange={(e) => setUnit(e.target.value)}>
              <option value="piece">Piece</option>
              <option value="gram">Gram</option>
              <option value="ml">Milliliter</option>
              <option value="cup">Cup</option>
            </select>
          </div>

          <div className="field">
            <span className="label">Date</span>
            <input
              type="date"
              value={mealDate}
              onChange={(e) => setMealDate(e.target.value)}
            />
          </div>

          <button className="edit-btn" onClick={logMeal} disabled={!userId}>
            Log Meal
          </button>
        </div>

        {/* Card 2: Meals Logged + Daily Totals Tabs */}
        <div className="nutrition-card meals-card">
          <div className="tabs">
            <button
              className={`tab-btn ${activeTab === "meals" ? "active" : ""}`}
              onClick={() => setActiveTab("meals")}
            >
              Meals
            </button>
            <button
              className={`tab-btn ${activeTab === "totals" ? "active" : ""}`}
              onClick={() => setActiveTab("totals")}
            >
              Daily Totals
            </button>
          </div>

          {activeTab === "meals" && (
            <div className="meals-section">
              <h3>Meals Logged</h3>
              <div className="meal-grid">
                {["breakfast", "lunch", "dinner", "snack"].map((type) => (
                  <div className="meal-block" key={type}>
                    <h4>{type.charAt(0).toUpperCase() + type.slice(1)}</h4>
                    {groupedMeals[type].length === 0 ? (
                      <p>No items logged.</p>
                    ) : (
                      <ul>
                        {groupedMeals[type].map((meal) => (
                          <li key={meal._id} className="meal-item">
                            <span>
                              {meal.quantity} {meal.unit} of {meal.foodName} — {meal.calories} kcal
                            </span>
                            <div className="meal-actions">
                              <button className="edit-btn" onClick={() => editMeal(meal)}>Edit</button>
                              <button className="edit-btn" onClick={() => deleteMeal(meal._id)}>Delete</button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
              ))}
            </div>
          </div>
          )}

          {activeTab === "totals" && (
            <div className="totals-section">
              <h3>Daily Totals</h3>
              <div className="field">
                <span className="label">Date</span>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                />
              </div>
              <div className="field">
                <span className="label">Calories</span>
                <progress className="calories-bar" value={totals.calories} max="2000"></progress>
                <span className="value">{totals.calories} / 2000</span>
              </div>
              <div className="field">
                <span className="label">Protein</span>
                <progress className="protein-bar" value={totals.protein} max="100"></progress>
                <span className="value">{totals.protein}g / 100g</span>
              </div>
              <div className="field">
                <span className="label">Carbs</span>
                <progress className="carbs-bar" value={totals.carbs} max="250"></progress>
                <span className="value">{totals.carbs}g / 250g</span>
              </div>
              <div className="field">
                <span className="label">Fat</span>
                <progress className="fat-bar" value={totals.fat} max="70"></progress>
                <span className="value">{totals.fat}g / 70g</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}