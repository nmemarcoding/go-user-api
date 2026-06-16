import { fireEvent, render, screen } from '@testing-library/react';
import AdminPlanDayManagerModal from './AdminPlanDayManagerModal';

describe('AdminPlanDayManagerModal', () => {
  it('does not render when closed', () => {
    render(<AdminPlanDayManagerModal isOpen={false} onClose={() => {}} onSubmit={() => {}} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders the add-day form and submits the values', () => {
    const onSubmit = vi.fn();
    render(<AdminPlanDayManagerModal isOpen onClose={() => {}} onSubmit={onSubmit} canAddDay nextDayNumber={1} />);
    expect(screen.getByRole('dialog', { name: /add day/i })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Day name'), { target: { value: 'Push Day' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add day' }));
    expect(onSubmit).toHaveBeenCalled();
  });

  it('renders the edit-day title', () => {
    render(
      <AdminPlanDayManagerModal isOpen isEditMode day={{ title: 'Pull', description: '' }} onClose={() => {}} onSubmit={() => {}} />
    );
    expect(screen.getByRole('dialog', { name: /edit day/i })).toBeInTheDocument();
  });
});
