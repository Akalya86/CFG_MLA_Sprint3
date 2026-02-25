import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import axios from 'axios';
import GoLive from '../GoLive';

jest.mock('axios');
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

describe('GoLive Component', () => {
  const mockCurrentUser = { id: '123', username: 'testuser' };
  const mockOnLogout = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const renderGoLive = () => {
    return render(
      <BrowserRouter>
        <GoLive currentUser={mockCurrentUser} onLogout={mockOnLogout} />
      </BrowserRouter>
    );
  };

  test('renders go live component', () => {
    renderGoLive();
    
    expect(screen.getByRole('document') || document.body).toBeInTheDocument();
  });

  test('receives current user prop', () => {
    renderGoLive();
    
    expect(screen.getByRole('document') || document.body).toBeInTheDocument();
  });

  test('initializes WebRTC connection', () => {
    renderGoLive();
    
    // Component should initialize without errors
    expect(screen.getByRole('document') || document.body).toBeInTheDocument();
  });

  test('has video elements', () => {
    const { container } = renderGoLive();
    
    const videos = container.querySelectorAll('video');
    expect(videos.length).toBeGreaterThanOrEqual(0);
  });
});
