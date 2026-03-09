import React from 'react';
import { render, screen } from '@testing-library/react';
import Dashboard from './Dashboard';
import axios from 'axios';

// mock axios to prevent real HTTP calls
jest.mock('axios');

// mock child components so we don't need to worry about their internals
jest.mock('./GPSRoutes', () => () => <div data-testid="gpsroutes" />);
jest.mock('./Charts', () => () => <div data-testid="charts" />);
jest.mock('../statistics', () => () => <div data-testid="statistics" />);

// simple user object for props
const fakeUser = { id: 'alice', username: 'alice' };

beforeEach(() => {
  axios.get.mockResolvedValue({ data: { profile: {} } });
});

describe('Dashboard component', () => {
  it('renders GPSRoutes, Charts, Statistics and summary cards', async () => {
    render(<Dashboard currentUser={fakeUser} />);
    // wait until the loading state disappears and components appear
    await screen.findByTestId('gpsroutes');
    expect(screen.getByTestId('gpsroutes')).toBeInTheDocument();
    expect(screen.getByTestId('charts')).toBeInTheDocument();
    expect(screen.getByTestId('statistics')).toBeInTheDocument();
    // summary card for calories should be present
    expect(screen.getByText(/Calories Burned/i)).toBeInTheDocument();
  });
});
