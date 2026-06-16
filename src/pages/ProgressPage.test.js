import { render, screen } from '@testing-library/react';
import {
  getBodyMetricTrendsWithMeta,
  getLatestBodyMetricWithMeta,
  getProgressFrequency,
  getProgressOverview,
  getWorkoutHistorySummary,
} from '../services/progress';
import ProgressPage from './ProgressPage';

vi.mock('../services/progress', () => ({
  getLatestBodyMetricWithMeta: vi.fn(),
  getBodyMetricTrendsWithMeta: vi.fn(),
  getProgressOverview: vi.fn(),
  getWorkoutHistorySummary: vi.fn(),
  getProgressFrequency: vi.fn(),
}));

const primeResolved = () => {
  getLatestBodyMetricWithMeta.mockResolvedValue({ data: { current_weight: 80, goal_weight: 75 }, serverDate: '' });
  getBodyMetricTrendsWithMeta.mockResolvedValue({ data: { items: [] }, serverDate: '' });
  getProgressOverview.mockResolvedValue(null);
  getWorkoutHistorySummary.mockResolvedValue(null);
  getProgressFrequency.mockResolvedValue(null);
};

describe('ProgressPage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('shows the loader initially', () => {
    getLatestBodyMetricWithMeta.mockReturnValue(new Promise(() => {}));
    getBodyMetricTrendsWithMeta.mockReturnValue(new Promise(() => {}));
    getProgressOverview.mockResolvedValue(null);
    getWorkoutHistorySummary.mockResolvedValue(null);
    getProgressFrequency.mockResolvedValue(null);
    render(<ProgressPage />);
    expect(screen.getByText(/Loading progress/i)).toBeInTheDocument();
  });

  it('renders the Body and Activity tabs once loaded', async () => {
    primeResolved();
    render(<ProgressPage />);
    expect(await screen.findByRole('button', { name: 'Body' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Activity' })).toBeInTheDocument();
    expect(screen.getByText('Current')).toBeInTheDocument();
  });

  it('shows an error state when loading fails', async () => {
    getLatestBodyMetricWithMeta.mockRejectedValue(new Error('boom'));
    getBodyMetricTrendsWithMeta.mockResolvedValue({ data: { items: [] }, serverDate: '' });
    getProgressOverview.mockResolvedValue(null);
    getWorkoutHistorySummary.mockResolvedValue(null);
    getProgressFrequency.mockResolvedValue(null);
    render(<ProgressPage />);
    expect(await screen.findByText('Progress unavailable')).toBeInTheDocument();
  });
});
