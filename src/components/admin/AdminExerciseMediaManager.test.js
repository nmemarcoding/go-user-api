import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import AdminExerciseMediaManager from './AdminExerciseMediaManager';

describe('AdminExerciseMediaManager', () => {
  it('shows an empty state when there is no media', () => {
    render(<AdminExerciseMediaManager media={[]} />);
    expect(screen.getByText('No media yet')).toBeInTheDocument();
  });

  it('requires a URL before adding media', () => {
    const onAddMedia = vi.fn();
    render(<AdminExerciseMediaManager media={[]} onAddMedia={onAddMedia} />);
    fireEvent.click(screen.getByRole('button', { name: 'Add media' }));
    expect(screen.getByText('Media URL is required.')).toBeInTheDocument();
    expect(onAddMedia).not.toHaveBeenCalled();
  });

  it('submits a new media url', async () => {
    const onAddMedia = vi.fn().mockResolvedValue(null);
    render(<AdminExerciseMediaManager media={[]} onAddMedia={onAddMedia} />);
    fireEvent.change(screen.getByLabelText('Media URL'), { target: { value: 'https://x.com/a.jpg' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add media' }));
    await waitFor(() =>
      expect(onAddMedia).toHaveBeenCalledWith({ media_type: 'image', url: 'https://x.com/a.jpg', sort_order: 1 })
    );
  });

  it('renders existing media and opens the delete dialog', () => {
    render(
      <AdminExerciseMediaManager
        media={[{ id: 1, url: 'https://x.com/a.jpg', media_type: 'image', sort_order: 1 }]}
      />
    );
    expect(screen.getByText('Sort #1')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Delete media' }));
    expect(screen.getByRole('dialog', { name: /delete media/i })).toBeInTheDocument();
  });
});
