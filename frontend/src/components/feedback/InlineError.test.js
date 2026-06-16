import { render, screen } from '@testing-library/react';
import InlineError from './InlineError';

describe('InlineError', () => {
  it('renders the default title and a message', () => {
    render(<InlineError message="Try again" />);
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    expect(screen.getByText('Try again')).toBeInTheDocument();
  });

  it('renders a custom title', () => {
    render(<InlineError title="Network error" />);
    expect(screen.getByText('Network error')).toBeInTheDocument();
  });
});
