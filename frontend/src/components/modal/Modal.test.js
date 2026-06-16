import { useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import Modal from './Modal';

function ModalHarness() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <button type="button" onClick={() => setIsOpen(true)}>
        Open dialog
      </button>
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Dialog title">
        <button type="button">Primary action</button>
        <button type="button">Secondary action</button>
      </Modal>
    </div>
  );
}

describe('Modal', () => {
  it('focuses the first control, traps tab navigation, and restores focus on close', async () => {
    render(<ModalHarness />);

    const openButton = screen.getByRole('button', { name: 'Open dialog' });
    openButton.focus();
    fireEvent.click(openButton);

    const primaryButton = await screen.findByRole('button', { name: 'Primary action' });
    const secondaryButton = screen.getByRole('button', { name: 'Secondary action' });

    await waitFor(() => {
      expect(primaryButton).toHaveFocus();
    });

    fireEvent.keyDown(window, { key: 'Tab', shiftKey: true });
    expect(secondaryButton).toHaveFocus();

    fireEvent.keyDown(window, { key: 'Escape' });

    await waitFor(() => {
      expect(openButton).toHaveFocus();
    });
  });
});
