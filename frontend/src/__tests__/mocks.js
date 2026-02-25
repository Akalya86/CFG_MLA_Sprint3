// Mock API calls
const mockLoginAPI = () => {
  return jest.fn().mockResolvedValue({
    status: 200,
    data: { id: '123', username: 'testuser', email: 'test@example.com' }
  });
};

const mockSignupAPI = () => {
  return jest.fn().mockResolvedValue({
    status: 201,
    data: { id: '123', username: 'newuser', email: 'new@example.com' }
  });
};

const mockLogoutAPI = () => {
  return jest.fn().mockResolvedValue({ status: 200 });
};

const mockFetchUserData = () => {
  return jest.fn().mockResolvedValue({
    status: 200,
    data: { id: '123', username: 'testuser', email: 'test@example.com' }
  });
};

const mockFetchExercises = () => {
  return jest.fn().mockResolvedValue({
    status: 200,
    data: [
      { id: 1, name: 'Running', duration: 30, calories: 300 },
      { id: 2, name: 'Cycling', duration: 45, calories: 400 }
    ]
  });
};

const mockFetchStatistics = () => {
  return jest.fn().mockResolvedValue({
    status: 200,
    data: {
      totalExercises: 10,
      totalCalories: 3000,
      weeklyData: [100, 200, 150, 300, 250, 200, 180]
    }
  });
};

const mockFetchJournalEntries = () => {
  return jest.fn().mockResolvedValue({
    status: 200,
    data: [
      { id: 1, date: '2024-01-01', entry: 'Great workout today!' },
      { id: 2, date: '2024-01-02', entry: 'Feeling stronger' }
    ]
  });
};

const mockFetchNutritionData = () => {
  return jest.fn().mockResolvedValue({
    status: 200,
    data: {
      meals: [
        { id: 1, name: 'Breakfast', calories: 400, date: '2024-01-01' },
        { id: 2, name: 'Lunch', calories: 600, date: '2024-01-01' }
      ],
      totalCalories: 1000
    }
  });
};

const mockSearchNutrition = () => {
  return jest.fn().mockResolvedValue({
    status: 200,
    data: [
      { name: 'Apple', calories: 95, protein: 0.5 },
      { name: 'Banana', calories: 105, protein: 1.3 }
    ]
  });
};

// Mock localStorage
const mockLocalStorage = () => {
  const store = {};
  return {
    getItem: jest.fn(key => store[key] || null),
    setItem: jest.fn((key, value) => {
      store[key] = value.toString();
    }),
    removeItem: jest.fn(key => {
      delete store[key];
    }),
    clear: jest.fn(() => {
      Object.keys(store).forEach(key => delete store[key]);
    })
  };
};

// Mock current user
const mockCurrentUser = {
  id: '123',
  username: 'testuser',
  email: 'test@example.com'
};

const mockCurrentUserLoggedOut = null;

module.exports = {
  mockLoginAPI,
  mockSignupAPI,
  mockLogoutAPI,
  mockFetchUserData,
  mockFetchExercises,
  mockFetchStatistics,
  mockFetchJournalEntries,
  mockFetchNutritionData,
  mockSearchNutrition,
  mockLocalStorage,
  mockCurrentUser,
  mockCurrentUserLoggedOut
};
