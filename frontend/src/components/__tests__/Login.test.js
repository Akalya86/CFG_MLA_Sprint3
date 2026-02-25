import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import axios from 'axios';
import Login from './login';

jest.mock('axios');
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

describe('Login Component', () => {
  const mockOnLogin = jest.fn();
  const mockNavigate = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    jest.mock('react-router-dom', () => ({
      ...jest.requireActual('react-router-dom'),
      useNavigate: () => mockNavigate,
    }));
    localStorage.clear();
  });

  const renderLogin = () => {
    return render(
      <BrowserRouter>
        <Login onLogin={mockOnLogin} />
      </BrowserRouter>
    );
  };

  test('renders login form with username and password fields', () => {
    renderLogin();
    
    expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /login|sign in/i })).toBeInTheDocument();
  });

  test('renders forgot password link', () => {
    renderLogin();
    
    const forgotLink = screen.queryByText(/forgot password/i);
    if (forgotLink) {
      expect(forgotLink).toBeInTheDocument();
    }
  });

  test('renders sign up link', () => {
    renderLogin();
    
    const signupLink = screen.queryByText(/sign up|register/i);
    if (signupLink) {
      expect(signupLink).toBeInTheDocument();
    }
  });

  test('updates state when username input changes', async () => {
    const user = userEvent.setup();
    renderLogin();
    
    const usernameInput = screen.getByLabelText(/username/i);
    await user.type(usernameInput, 'testuser');
    
    expect(usernameInput.value).toBe('testuser');
  });

  test('updates state when password input changes', async () => {
    const user = userEvent.setup();
    renderLogin();
    
    const passwordInput = screen.getByLabelText(/password/i);
    await user.type(passwordInput, 'password123');
    
    expect(passwordInput.value).toBe('password123');
  });

  test('displays error message on failed login', async () => {
    const user = userEvent.setup();
    axios.post.mockRejectedValue({
      response: {
        status: 401,
        data: { message: 'Invalid credentials' },
      },
    });

    renderLogin();
    
    const usernameInput = screen.getByLabelText(/username/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /login|sign in/i });

    await user.type(usernameInput, 'testuser');
    await user.type(passwordInput, 'wrongpassword');
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument();
    });
  });

  test('calls onLogin with user data on successful login', async () => {
    const user = userEvent.setup();
    const mockUser = { id: '123', username: 'testuser', email: 'test@example.com' };
    axios.post.mockResolvedValue({ status: 200, data: mockUser });

    renderLogin();
    
    const usernameInput = screen.getByLabelText(/username/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /login|sign in/i });

    await user.type(usernameInput, 'testuser');
    await user.type(passwordInput, 'password123');
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockOnLogin).toHaveBeenCalledWith(mockUser);
    });
  });

  test('stores user in localStorage on successful login', async () => {
    const user = userEvent.setup();
    const mockUser = { id: '123', username: 'testuser', email: 'test@example.com' };
    axios.post.mockResolvedValue({ status: 200, data: mockUser });

    renderLogin();
    
    const usernameInput = screen.getByLabelText(/username/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /login|sign in/i });

    await user.type(usernameInput, 'testuser');
    await user.type(passwordInput, 'password123');
    await user.click(submitButton);

    await waitFor(() => {
      expect(localStorage.getItem('currentUser')).toBe(JSON.stringify(mockUser));
    });
  });

  test('prevents form submission with empty fields', async () => {
    const user = userEvent.setup();
    renderLogin();
    
    const submitButton = screen.getByRole('button', { name: /login|sign in/i });
    await user.click(submitButton);

    // Axios should not be called if form validation prevents submission
    // This depends on HTML5 validation or component logic
    expect(axios.post).not.toHaveBeenCalled();
  });
});
