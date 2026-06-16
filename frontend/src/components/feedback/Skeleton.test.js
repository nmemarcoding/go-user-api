import { render } from '@testing-library/react';
import Skeleton from './Skeleton';

describe('Skeleton', () => {
  it('renders a pulsing placeholder and merges custom classes', () => {
    const { container } = render(<Skeleton className="h-10 w-10" />);
    const el = container.firstChild;
    expect(el.className).toMatch(/animate-pulse/);
    expect(el.className).toMatch(/h-10/);
  });
});
