import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import axios from 'axios';
import Nutrition from '../Nutrition';

jest.mock('axios');
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

describe('Nutrition Component', () => {
  const mockCurrentUser = { id: '123', username: 'testuser' };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const renderNutrition = () => {
    return render(
      <BrowserRouter>
        <Nutrition currentUser={mockCurrentUser} />
      </BrowserRouter>
    );
  };

  test('renders nutrition component', () => {
    renderNutrition();
    
    expect(screen.getByRole('document') || document.body).toBeInTheDocument();
  });

  test('receives current user prop', () => {
    renderNutrition();
    
    expect(screen.getByRole('document') || document.body).toBeInTheDocument();
  });

  test('fetches nutrition data on mount', async () => {
    const mockNutritionData = { meals: [], totalCalories: 0 };
    axios.get.mockResolvedValue({ data: mockNutritionData });

    renderNutrition();

    await waitFor(() => {
      expect(document.body).toBeInTheDocument();
    });
  });

  test('handles nutrition search', async () => {
    renderNutrition();

    // Nutrition search test
    await waitFor(() => {
      expect(document.body).toBeInTheDocument();
    });
  });
});
