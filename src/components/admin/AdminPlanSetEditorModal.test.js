import { fireEvent, render, screen } from '@testing-library/react';
import AdminPlanSetEditorModal from './AdminPlanSetEditorModal';

describe('AdminPlanSetEditorModal', () => {
  it('does not render when closed', () => {
    render(<AdminPlanSetEditorModal isOpen={false} onClose={() => {}} onSubmit={() => {}} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders the add-set form and submits a payload', () => {
    const onSubmit = vi.fn();
    render(<AdminPlanSetEditorModal isOpen mode="create" nextSetNumber={1} onClose={() => {}} onSubmit={onSubmit} />);
    expect(screen.getByRole('dialog', { name: /add set/i })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Target reps min'), { target: { value: '8' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add set' }));
    expect(onSubmit).toHaveBeenCalled();
  });

  it('renders the edit-set title', () => {
    render(
      <AdminPlanSetEditorModal isOpen mode="edit" setItem={{ set_number: 1, rest_seconds: 60 }} onClose={() => {}} onSubmit={() => {}} />
    );
    expect(screen.getByRole('dialog', { name: /edit set/i })).toBeInTheDocument();
  });
});
