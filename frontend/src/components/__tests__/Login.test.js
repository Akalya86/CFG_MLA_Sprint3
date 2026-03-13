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

  // Form renders correctly
  test('should render login form with username and password fields', () => {
    renderLogin();

    expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /login|sign in/i })
    ).toBeInTheDocument();
  });

  // User typing in fields
  test('should update input fields when user types', () => {
    renderLogin();

    const usernameInput = screen.getByLabelText(/username/i);
    const passwordInput = screen.getByLabelText(/password/i);

    fireEvent.change(usernameInput, { target: { value: 'john_doe' } });
    fireEvent.change(passwordInput, { target: { value: 'Pass123!' } });

    expect(usernameInput.value).toBe('john_doe');
    expect(passwordInput.value).toBe('Pass123!');
  });

  // Successful login
  test('should login successfully, call callback, and store user in localStorage', async () => {
    const mockUser = {
      id: '123abc',
      username: 'john_doe',
      email: 'john@example.com',
    };
    const expectedUserObj = { id: mockUser.id, username: mockUser.username };

    axios.post.mockResolvedValueOnce({ status: 200, data: mockUser });

    renderLogin();

    fireEvent.change(screen.getByLabelText(/username/i), {
      target: { value: 'john_doe' },
    });

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'Pass123!' },
    });

    fireEvent.click(screen.getByRole('button', { name: /login|sign in/i }));

    await waitFor(() => {
      // URL may include base path from auth service; just verify ending
      const callUrl = axios.post.mock.calls[0][0];
      expect(callUrl).toMatch(/\/api\/auth\/login$/);
      expect(axios.post).toHaveBeenCalledWith(
        callUrl,
        { username: 'john_doe', password: 'Pass123!' },
        { withCredentials: true }
      );

      expect(mockOnLogin).toHaveBeenCalledWith(expectedUserObj);

      const stored = JSON.parse(localStorage.getItem('currentUser'));
      expect(stored).toEqual(expectedUserObj);
    });
  });

  // Failed login
  test('should display error and NOT login when credentials are invalid', async () => {
    axios.post.mockRejectedValueOnce({
      response: {
        status: 401,
        data: { message: 'Invalid username or password' },
      },
    });

    renderLogin();

    fireEvent.change(screen.getByLabelText(/username/i), {
      target: { value: 'john_doe' },
    });

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'WrongPass' },
    });

    fireEvent.click(screen.getByRole('button', { name: /login|sign in/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/invalid username or password/i)
      ).toBeInTheDocument();

      expect(mockOnLogin).not.toHaveBeenCalled();

      expect(localStorage.getItem('currentUser')).toBeNull();
    });
  });

  // Network failure
  test('should show error message on network failure', async () => {
    axios.post.mockRejectedValueOnce(new Error('Network error'));

    renderLogin();

    fireEvent.change(screen.getByLabelText(/username/i), {
      target: { value: 'test' },
    });

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'test' },
    });

    fireEvent.click(screen.getByRole('button', { name: /login|sign in/i }));

    await waitFor(() => {
      expect(screen.getByText(/failed to login/i)).toBeInTheDocument();
    });
  });

  // Retry login
  test('should allow retry after failed login', async () => {
    const mockUser = { id: '123', username: 'john', email: 'john@test.com' };
    const expectedUserObj = { id: mockUser.id, username: mockUser.username };

    axios.post.mockRejectedValueOnce({
      response: { status: 401, data: { message: 'Invalid credentials' } },
    });

    renderLogin();

    fireEvent.change(screen.getByLabelText(/username/i), {
      target: { value: 'john' },
    });

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'wrong' },
    });

    fireEvent.click(screen.getByRole('button', { name: /login|sign in/i }));

    await waitFor(() => {
      expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument();
    });

    expect(mockOnLogin).not.toHaveBeenCalled();

    axios.post.mockResolvedValueOnce({ status: 200, data: mockUser });

    fireEvent.change(screen.getByLabelText(/username/i), {
      target: { value: 'john' },
    });

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'correct' },
    });

    fireEvent.click(screen.getByRole('button', { name: /login|sign in/i }));

    await waitFor(() => {
      expect(mockOnLogin).toHaveBeenCalledWith(expectedUserObj);
    });  });

  // Navigation success
  test('should navigate to home page after successful login', async () => {
    const mockUser = { id: '123', username: 'john', email: 'john@test.com' };

    axios.post.mockResolvedValueOnce({ status: 200, data: mockUser });

    renderLogin();

    fireEvent.change(screen.getByLabelText(/username/i), {
      target: { value: 'john' },
    });

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'correct' },
    });

    fireEvent.click(screen.getByRole('button', { name: /login|sign in/i }));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/');
    });
  });

  // Navigation should not happen on failure
  test('should NOT navigate when login fails', async () => {
    axios.post.mockRejectedValueOnce({
      response: { status: 401, data: { message: 'Invalid credentials' } },
    });

    renderLogin();

    fireEvent.change(screen.getByLabelText(/username/i), {
      target: { value: 'john' },
    });

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'wrong' },
    });

    fireEvent.click(screen.getByRole('button', { name: /login|sign in/i }));

    await waitFor(() => {
      expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument();
    });

    expect(mockNavigate).not.toHaveBeenCalled();
  });
});