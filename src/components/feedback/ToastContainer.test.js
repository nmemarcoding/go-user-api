import { fireEvent, render, screen } from '@testing-library/react';
import useToastStore from '../../store/toastStore';
import ToastContainer from './ToastContainer';

describe('ToastContainer', () => {
  beforeEach(() => useToastStore.setState({ toasts: [] }));

  it('renders toasts from the store and removes one on close', () => {
    useToastStore.setState({ toasts: [{ id: 1, tone: 'success', title: 'Saved', message: 'Done' }] });
    render(<ToastContainer />);

    expect(screen.getByText('Saved')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /close notification/i }));
    expect(screen.queryByText('Saved')).not.toBeInTheDocument();
  });

  it('renders nothing when there are no toasts', () => {
    render(<ToastContainer />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
