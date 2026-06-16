import { render, screen } from '@testing-library/react';
import SuccessState from './SuccessState';

describe('SuccessState', () => {
  it('renders the default title and a message', () => {
    render(<SuccessState message="Saved!" />);
    expect(screen.getByText('Success')).toBeInTheDocument();
    expect(screen.getByText('Saved!')).toBeInTheDocument();
  });

  it('renders a custom title without a message', () => {
    render(<SuccessState title="Done" />);
    expect(screen.getByText('Done')).toBeInTheDocument();
  });
});
