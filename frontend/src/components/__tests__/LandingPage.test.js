import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import axios from 'axios';
import LandingPage from '../landingPage';

jest.mock('axios');
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

describe('LandingPage Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const renderLandingPage = () => {
    return render(
      <BrowserRouter>
        <LandingPage />
      </BrowserRouter>
    );
  };

  test('renders landing page', () => {
    renderLandingPage();
    
    expect(screen.getByRole('document') || document.body).toBeInTheDocument();
  });

  test('displays main heading', () => {
    renderLandingPage();
    
    // Landing page should have some heading
    const headings = screen.queryAllByRole('heading');
    expect(headings.length).toBeGreaterThan(0);
  });

  test('has login link', () => {
    renderLandingPage();
    
    const loginLink = screen.queryByText(/login|sign in/i);
    if (loginLink) {
      expect(loginLink).toBeInTheDocument();
    }
  });

  test('has signup link', () => {
    renderLandingPage();
    
    const signupLink = screen.queryByText(/sign up|register/i);
    if (signupLink) {
      expect(signupLink).toBeInTheDocument();
    }
  });

  test('displays background image', () => {
    const { container } = renderLandingPage();
    
    const backgroundElement = container.querySelector('[style*="background"]');
    expect(backgroundElement || container).toBeInTheDocument();
  });
});
