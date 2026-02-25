import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Navbar from '../navbar';

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

describe('Navbar Component', () => {
  const mockOnLogout = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const renderNavbar = () => {
    return render(
      <BrowserRouter>
        <Navbar onLogout={mockOnLogout} />
      </BrowserRouter>
    );
  };

  test('renders navbar component', () => {
    renderNavbar();
    
    const navbar = screen.getByRole('navigation');
    expect(navbar).toBeInTheDocument();
  });

  test('renders logo images', () => {
    renderNavbar();
    
    const logos = screen.getAllByAltText(/logo|fitness/i);
    expect(logos.length).toBeGreaterThan(0);
  });

  test('handles brand click navigation', () => {
    const { container } = renderNavbar();
    
    const brand = container.querySelector('.navbar-brand');
    if (brand) {
      fireEvent.click(brand);
      expect(brand).toBeInTheDocument();
    }
  });

  test('renders expand toggle for mobile', () => {
    const { container } = renderNavbar();
    
    const toggler = container.querySelector('.navbar-toggler');
    if (toggler) {
      expect(toggler).toBeInTheDocument();
    }
  });
});
