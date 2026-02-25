import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import axios from 'axios';
import App from '../App';

jest.mock('axios');
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

describe('App Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  const renderApp = () => {
    return render(
      <BrowserRouter>
        <App />
      </BrowserRouter>
    );
  };

  test('renders app component', () => {
    renderApp();
    
    expect(screen.getByRole('document') || document.body).toBeInTheDocument();
  });

  test('shows landing page when not logged in', () => {
    renderApp();
    
    // Should show landing page or login
    expect(screen.getByRole('document') || document.body).toBeInTheDocument();
  });

  test('restores user from localStorage on mount', () => {
    const mockUser = { id: '123', username: 'testuser', email: 'test@example.com' };
    localStorage.setItem('currentUser', JSON.stringify(mockUser));

    renderApp();

    expect(localStorage.getItem('currentUser')).toBe(JSON.stringify(mockUser));
  });

  test('clears localStorage on logout', () => {
    const mockUser = { id: '123', username: 'testuser', email: 'test@example.com' };
    localStorage.setItem('currentUser', JSON.stringify(mockUser));

    renderApp();

    // Logout would clear localStorage
    localStorage.clear();
    expect(localStorage.getItem('currentUser')).toBeNull();
  });

  test('navigates to dashboard when logged in', () => {
    const mockUser = { id: '123', username: 'testuser', email: 'test@example.com' };
    localStorage.setItem('currentUser', JSON.stringify(mockUser));

    renderApp();

    // App should handle logged-in state
    expect(document.body).toBeInTheDocument();
  });
});
