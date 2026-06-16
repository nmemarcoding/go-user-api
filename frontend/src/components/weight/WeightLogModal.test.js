import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createBodyMetric } from '../../services/progress';
import WeightLogModal from './WeightLogModal';

vi.mock('../../services/progress', () => ({ createBodyMetric: vi.fn() }));
vi.mock('../../services/api', () => ({ __esModule: true, default: { get: vi.fn().mockResolvedValue({ headers: {} }) } }));

describe('WeightLogModal', () => {
  beforeEach(() => vi.clearAllMocks());

  it('does not render when closed', () => {
    render(<WeightLogModal isOpen={false} onClose={() => {}} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('validates that a weight is required', () => {
    render(<WeightLogModal isOpen onClose={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Save weight' }));
    expect(screen.getByText('Weight is required')).toBeInTheDocument();
    expect(createBodyMetric).not.toHaveBeenCalled();
  });

  it('rejects a non-positive weight', () => {
    render(<WeightLogModal isOpen onClose={() => {}} />);
    fireEvent.change(screen.getByLabelText("Today's weight"), { target: { value: '0' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save weight' }));
    expect(screen.getByText('Weight must be a positive number')).toBeInTheDocument();
  });

  it('submits a valid weight and calls onSuccess + onClose', async () => {
    createBodyMetric.mockResolvedValue({ id: 1 });
    const onSuccess = vi.fn();
    const onClose = vi.fn();

    render(<WeightLogModal isOpen onClose={onClose} onSuccess={onSuccess} />);
    fireEvent.change(screen.getByLabelText("Today's weight"), { target: { value: '80' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save weight' }));

    await waitFor(() => {
      expect(createBodyMetric).toHaveBeenCalledWith(expect.objectContaining({ weight_value: 80, weight_unit: 'kg' }));
      expect(onSuccess).toHaveBeenCalled();
      expect(onClose).toHaveBeenCalled();
    });
  });
});
