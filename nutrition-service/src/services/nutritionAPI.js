const axios = require('axios');

exports.getNutrition = async (foodName) => {
  try {
    const response = await axios.get('https://api.nal.usda.gov/fdc/v1/foods/search', {
      params: {
        query: foodName,
        api_key: process.env.USDA_API_KEY
      }
    });

    const food = response.data.foods[0];
    if (!food) {
      return { calories: 0, protein: 0, carbs: 0, fat: 0 };
    }

    return {
      calories: food.foodNutrients.find(n => n.nutrientName === 'Energy')?.value || 0,
      protein: food.foodNutrients.find(n => n.nutrientName === 'Protein')?.value || 0,
      carbs: food.foodNutrients.find(n => n.nutrientName === 'Carbohydrate, by difference')?.value || 0,
      fat: food.foodNutrients.find(n => n.nutrientName === 'Total lipid (fat)')?.value || 0
    };
  } catch (err) {
    console.error('❌ Error fetching nutrition data:', err.message);
    return { calories: 0, protein: 0, carbs: 0, fat: 0 };
  }
};