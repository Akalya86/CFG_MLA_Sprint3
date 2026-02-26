import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import axios from 'axios';
import Login from '../login';

jest.mock('axios');

// Mock useNavigate to track navigation calls
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('Login Component', () => {
  const mockOnLogin = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  const renderLogin = () => {
    return render(
      <BrowserRouter>
        <Login onLogin={mockOnLogin} />
      </BrowserRouter>
    );
  };

  // ✅ REAL TEST: Form renders with required inputs
  test('should render login form with username and password fields', () => {
    renderLogin();
    
    expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /login|sign in/i })).toBeInTheDocument();
  });

  // ✅ REAL TEST: User interaction - typing in fields
  test('should update input fields when user types', () => {
    renderLogin();
    
    const usernameInput = screen.getByLabelText(/username/i);
    const passwordInput = screen.getByLabelText(/password/i);

    fireEvent.change(usernameInput, { target: { value: 'john_doe' } });
    fireEvent.change(passwordInput, { target: { value: 'Pass123!' } });

    expect(usernameInput.value).toBe('john_doe');
    expect(passwordInput.value).toBe('Pass123!');
  });

  // ✅ REAL TEST: Successful login - API call, callback, localStorage
  test('should login successfully, call callback, and store user in localStorage', async () => {
    const mockUser = { 
      id: '123abc', 
      username: 'john_doe', 
      email: 'john@example.com' 
    };

    axios.post.mockResolvedValueOnce({ status: 200, data: mockUser });

    renderLogin();

    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: 'john_doe' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'Pass123!' } });
    fireEvent.click(screen.getByRole('button', { name: /login|sign in/i }));

    await waitFor(() => {
      // Verify API was called
      expect(axios.post).toHaveBeenCalledWith(
        'http://localhost:8080/api/auth/login',
        { username: 'john_doe', password: 'Pass123!' }
      );

      // Verify onLogin callback was triggered
      expect(mockOnLogin).toHaveBeenCalledWith(mockUser);

      // Verify user stored in localStorage
      const stored = JSON.parse(localStorage.getItem('currentUser'));
      expect(stored).toEqual(mockUser);
    });
  });

  // ✅ REAL TEST: Failed login - show error, no callback, no localStorage
  test('should display error and NOT login when credentials are invalid', async () => {
    axios.post.mockRejectedValueOnce({
      response: { status: 401, data: { message: 'Invalid username or password' } }
    });

    renderLogin();

    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: 'john_doe' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'WrongPass' } });
    fireEvent.click(screen.getByRole('button', { name: /login|sign in/i }));

    await waitFor(() => {
      // Error message should appear
      expect(screen.getByText(/invalid username or password/i)).toBeInTheDocument();

      // onLogin should NOT be called
      expect(mockOnLogin).not.toHaveBeenCalled();

      // localStorage should be empty
      expect(localStorage.getItem('currentUser')).toBeNull();
    });
  });

  // ✅ REAL TEST: Network error handling
  test('should show error message on network failure', async () => {
    axios.post.mockRejectedValueOnce(new Error('Network error'));

    renderLogin();

    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: 'test' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'test' } });
    fireEvent.click(screen.getByRole('button', { name: /login|sign in/i }));

    await waitFor(() => {
      expect(screen.getByText(/failed to login/i)).toBeInTheDocument();
    });
  });

  // ✅ REAL TEST: Retry after error
  test('should allow retry after failed login', async () => {
    const mockUser = { id: '123', username: 'john', email: 'john@test.com' };

    // First: fail
    axios.post.mockRejectedValueOnce({
      response: { status: 401, data: { message: 'Invalid credentials' } }
    });

    renderLogin();
    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: 'john' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'wrong' } });
    fireEvent.click(screen.getByRole('button', { name: /login|sign in/i }));

    await waitFor(() => {
      expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument();
    });

    // Verify error is displayed
    expect(mockOnLogin).not.toHaveBeenCalled();

    // Second: succeed - clear form and resubmit
    axios.post.mockResolvedValueOnce({ status: 200, data: mockUser });

    // Clear inputs
    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: '' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: '' } });

    // Re-enter correct credentials
    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: 'john' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'correct' } });
    fireEvent.click(screen.getByRole('button', { name: /login|sign in/i }));

    await waitFor(() => {
      // Login should succeed this time
      expect(mockOnLogin).toHaveBeenCalledWith(mockUser);
    });
  });

  // ✅ REAL TEST: Navigation after successful login
  test('should navigate to home page after successful login', async () => {
    const mockUser = { id: '123', username: 'john', email: 'john@test.com' };

    axios.post.mockResolvedValueOnce({ status: 200, data: mockUser });

    renderLogin();

    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: 'john' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'correct' } });
    fireEvent.click(screen.getByRole('button', { name: /login|sign in/i }));

    await waitFor(() => {
      // ✅ VERIFY: Navigation was called with '/'
      expect(mockNavigate).toHaveBeenCalledWith('/');
    });
  });

  // ✅ REAL TEST: Navigation should NOT happen on failed login
  test('should NOT navigate when login fails', async () => {
    axios.post.mockRejectedValueOnce({
      response: { status: 401, data: { message: 'Invalid credentials' } }
    });

    renderLogin();

    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: 'john' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'wrong' } });
    fireEvent.click(screen.getByRole('button', { name: /login|sign in/i }));

    await waitFor(() => {
      expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument();
    });

    // ✅ VERIFY: Navigation was NOT called
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
