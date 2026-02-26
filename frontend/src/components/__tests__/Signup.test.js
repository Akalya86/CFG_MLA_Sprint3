import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import axios from 'axios';
import Signup from '../signup';

jest.mock('axios');

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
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

  // ✅ REAL TEST: Form renders with required inputs
  test('should render signup form with username, email, and password fields', () => {
    renderSignup();
    
    expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  });

  // ✅ REAL TEST: User can type in form fields
  test('should update form fields when user types', () => {
    renderSignup();
    
    const usernameInput = screen.getByLabelText(/username/i);
    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);

    fireEvent.change(usernameInput, { target: { value: 'jane_doe' } });
    fireEvent.change(emailInput, { target: { value: 'jane@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'SecurePass123!' } });

    expect(usernameInput.value).toBe('jane_doe');
    expect(emailInput.value).toBe('jane@example.com');
    expect(passwordInput.value).toBe('SecurePass123!');
  });

  // ✅ REAL TEST: Successful signup
  test('should successfully register when valid data is provided', async () => {
    const newUser = { 
      id: '456', 
      username: 'jane_doe', 
      email: 'jane@example.com' 
    };

    axios.post.mockResolvedValueOnce({ status: 200, data: newUser });

    renderSignup();

    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: 'jane_doe' } });
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'jane@example.com' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'SecurePass123!' } });
    fireEvent.click(screen.getByRole('button', { name: /signup/i }));

    await waitFor(() => {
      expect(mockOnSignup).toHaveBeenCalledWith(expect.objectContaining({ username: 'jane_doe' }));
    });
  });

  // ✅ REAL TEST: Display error on duplicate username
  test('should display error when username already exists', async () => {
    axios.post.mockRejectedValueOnce({
      response: { 
        status: 400, 
        data: { message: 'Username already taken' } 
      }
    });

    renderSignup();

    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: 'existing_user' } });
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'new@example.com' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'Pass123!' } });
    fireEvent.click(screen.getByRole('button', { name: /signup/i }));

    await waitFor(() => {
      expect(screen.getByText(/username already taken/i)).toBeInTheDocument();
    });

    expect(mockOnSignup).not.toHaveBeenCalled();
  });

  // ✅ REAL TEST: Network error
  test('should show error on network failure', async () => {
    axios.post.mockRejectedValueOnce(new Error('Server error'));

    renderSignup();

    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: 'newuser' } });
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'new@example.com' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'Pass123!' } });
    fireEvent.click(screen.getByRole('button', { name: /signup/i }));

    await waitFor(() => {
      expect(screen.getByText(/failed|error/i)).toBeInTheDocument();
    });
  });

  // ✅ REAL TEST: Navigation after successful signup
  test('should navigate to home page after successful signup', async () => {
    const newUser = { 
      id: '456', 
      username: 'jane_doe', 
      email: 'jane@example.com' 
    };

    axios.post.mockResolvedValueOnce({ status: 200, data: newUser });

    renderSignup();

    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: 'jane_doe' } });
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'jane@example.com' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'SecurePass123!' } });
    fireEvent.click(screen.getByRole('button', { name: /signup/i }));

    await waitFor(() => {
      // ✅ VERIFY: Navigation was called with '/'
      expect(mockNavigate).toHaveBeenCalledWith('/');
    });
  });

  // ✅ REAL TEST: Navigation should NOT happen on failed signup
  test('should NOT navigate when signup fails', async () => {
    axios.post.mockRejectedValueOnce({
      response: { 
        status: 400, 
        data: { message: 'Username already taken' } 
      }
    });

    renderSignup();

    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: 'existing_user' } });
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'new@example.com' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'Pass123!' } });
    fireEvent.click(screen.getByRole('button', { name: /signup/i }));

    await waitFor(() => {
      expect(screen.getByText(/username already taken/i)).toBeInTheDocument();
    });

    // ✅ VERIFY: Navigation was NOT called
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
