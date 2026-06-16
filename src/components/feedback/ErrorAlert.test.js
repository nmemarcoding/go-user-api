import { render, screen } from '@testing-library/react';
import { fireEvent } from '@testing-library/react';
import ErrorAlert from './ErrorAlert';

describe('ErrorAlert', () => {
  it('announces errors and supports retry', () => {
    const onRetry = vi.fn();

    render(<ErrorAlert title="Unable to save" description="Try again later." onRetry={onRetry} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Unable to save');
    expect(screen.getByRole('alert')).toHaveTextContent('Try again later.');

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
