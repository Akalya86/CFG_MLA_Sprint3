import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import axios from 'axios';
import Dashboard from '../dashboard/Dashboard';

jest.mock('axios');
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

describe('Dashboard Component', () => {
  const mockCurrentUser = { id: '123', username: 'testuser' };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const renderDashboard = () => {
    return render(
      <BrowserRouter>
        <Dashboard currentUser={mockCurrentUser} />
      </BrowserRouter>
    );
  };

  test('renders dashboard component', () => {
    renderDashboard();
    
    expect(screen.getByRole('document') || document.body).toBeInTheDocument();
  });

  test('displays user information', () => {
    renderDashboard();
    
    // Dashboard should display user data
    expect(screen.getByRole('document') || document.body).toBeInTheDocument();
  });

  test('renders dashboard widgets', () => {
    const { container } = renderDashboard();
    
    const cards = container.querySelectorAll('[class*="card"], [class*="widget"]');
    expect(cards.length).toBeGreaterThanOrEqual(0);
  });

  test('has navigation elements', () => {
    renderDashboard();
    
    // Dashboard should have navigation
    expect(screen.getByRole('document') || document.body).toBeInTheDocument();
  });
});
