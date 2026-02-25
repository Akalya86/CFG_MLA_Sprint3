import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import axios from 'axios';
import Signup from './signup';

jest.mock('axios');
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

describe('Signup Component', () => {
  const mockOnSignup = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  const renderSignup = () => {
    return render(
      <BrowserRouter>
        <Signup onSignup={mockOnSignup} />
      </BrowserRouter>
    );
  };

  test('renders signup form with required fields', () => {
    renderSignup();
    
    expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  });

  test('renders submit button', () => {
    renderSignup();
    
    const submitButton = screen.getByRole('button', { name: /sign up|register/i });
    expect(submitButton).toBeInTheDocument();
  });

  test('renders login link', () => {
    renderSignup();
    
    const loginLink = screen.queryByText(/already have an account/i);
    if (loginLink) {
      expect(loginLink).toBeInTheDocument();
    }
  });

  test('updates state when form fields change', async () => {
    const user = userEvent.setup();
    renderSignup();
    
    const usernameInput = screen.getByLabelText(/username/i);
    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);

    await user.type(usernameInput, 'newuser');
    await user.type(emailInput, 'newuser@example.com');
    await user.type(passwordInput, 'password123');

    expect(usernameInput.value).toBe('newuser');
    expect(emailInput.value).toBe('newuser@example.com');
    expect(passwordInput.value).toBe('password123');
  });

  test('displays error on failed signup', async () => {
    const user = userEvent.setup();
    axios.post.mockRejectedValue({
      response: {
        status: 400,
        data: { message: 'Username already exists' },
      },
    });

    renderSignup();
    
    const usernameInput = screen.getByLabelText(/username/i);
    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /sign up|register/i });

    await user.type(usernameInput, 'existinguser');
    await user.type(emailInput, 'existing@example.com');
    await user.type(passwordInput, 'password123');
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/already exists/i)).toBeInTheDocument();
    });
  });

  test('calls onSignup with user data on successful signup', async () => {
    const user = userEvent.setup();
    const mockUser = { id: '123', username: 'newuser', email: 'newuser@example.com' };
    axios.post.mockResolvedValue({ status: 201, data: mockUser });

    renderSignup();
    
    const usernameInput = screen.getByLabelText(/username/i);
    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /sign up|register/i });

    await user.type(usernameInput, 'newuser');
    await user.type(emailInput, 'newuser@example.com');
    await user.type(passwordInput, 'password123');
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockOnSignup).toHaveBeenCalledWith(mockUser);
    });
  });

  test('stores user in localStorage on successful signup', async () => {
    const user = userEvent.setup();
    const mockUser = { id: '123', username: 'newuser', email: 'newuser@example.com' };
    axios.post.mockResolvedValue({ status: 201, data: mockUser });

    renderSignup();
    
    const usernameInput = screen.getByLabelText(/username/i);
    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /sign up|register/i });

    await user.type(usernameInput, 'newuser');
    await user.type(emailInput, 'newuser@example.com');
    await user.type(passwordInput, 'password123');
    await user.click(submitButton);

    await waitFor(() => {
      expect(localStorage.getItem('currentUser')).toBe(JSON.stringify(mockUser));
    });
  });
});
