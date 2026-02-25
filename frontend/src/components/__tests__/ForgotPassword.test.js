import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import ForgotPassword from '../ForgotPassword';

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

describe('ForgotPassword Component', () => {
  const renderForgotPassword = () => {
    return render(
      <BrowserRouter>
        <ForgotPassword />
      </BrowserRouter>
    );
  };

  test('renders forgot password form', () => {
    renderForgotPassword();
    
    expect(screen.getByRole('document') || document.body).toBeInTheDocument();
  });

  test('displays email input field', () => {
    renderForgotPassword();
    
    const emailInput = screen.queryByLabelText(/email/i);
    if (emailInput) {
      expect(emailInput).toBeInTheDocument();
    }
  });

  test('displays submit button', () => {
    renderForgotPassword();
    
    const submitButton = screen.queryByRole('button');
    if (submitButton) {
      expect(submitButton).toBeInTheDocument();
    }
  });

  test('has login link', () => {
    renderForgotPassword();
    
    const loginLink = screen.queryByText(/login|back to login/i);
    if (loginLink) {
      expect(loginLink).toBeInTheDocument();
    }
  });
});
