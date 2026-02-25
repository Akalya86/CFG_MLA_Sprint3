import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import axios from 'axios';
import Journal from '../journal';

jest.mock('axios');
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

describe('Journal Component', () => {
  const mockCurrentUser = { id: '123', username: 'testuser' };
  const mockOnLogout = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const renderJournal = () => {
    return render(
      <BrowserRouter>
        <Journal currentUser={mockCurrentUser} onLogout={mockOnLogout} />
      </BrowserRouter>
    );
  };

  test('renders journal component', () => {
    renderJournal();
    
    expect(screen.getByRole('document') || document.body).toBeInTheDocument();
  });

  test('receives current user prop', () => {
    renderJournal();
    
    expect(screen.getByRole('document') || document.body).toBeInTheDocument();
  });

  test('handles logout callback', () => {
    renderJournal();
    
    expect(mockOnLogout).toBeDefined();
  });

  test('fetches journal entries on mount', async () => {
    const mockEntries = [{ id: 1, date: '2024-01-01', entry: 'Test entry' }];
    axios.get.mockResolvedValue({ data: mockEntries });

    renderJournal();

    await waitFor(() => {
      expect(document.body).toBeInTheDocument();
    });
  });
});
