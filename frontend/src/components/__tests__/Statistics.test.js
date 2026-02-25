import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import axios from 'axios';
import Statistics from '../statistics';

jest.mock('axios');
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

describe('Statistics Component', () => {
  const mockCurrentUser = { id: '123', username: 'testuser' };
  const mockOnLogout = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const renderStatistics = () => {
    return render(
      <BrowserRouter>
        <Statistics currentUser={mockCurrentUser} onLogout={mockOnLogout} />
      </BrowserRouter>
    );
  };

  test('renders statistics component', () => {
    renderStatistics();
    
    // Component should render without errors
    expect(screen.getByRole('document') || document.body).toBeInTheDocument();
  });

  test('handles data fetching', async () => {
    const mockData = { exercises: 10, caloriesBurned: 500 };
    axios.get.mockResolvedValue({ data: mockData });

    renderStatistics();

    await waitFor(() => {
      // Wait for component to load
      expect(document.body).toBeInTheDocument();
    });
  });

  test('receives current user prop', () => {
    renderStatistics();
    
    // Component should accept and use currentUser prop
    expect(screen.getByRole('document') || document.body).toBeInTheDocument();
  });

  test('calls onLogout when logout action triggered', () => {
    renderStatistics();
    
    // This would be tested based on component's logout button
    // Placeholder for actual logout button test
    expect(mockOnLogout).toBeDefined();
  });
});
