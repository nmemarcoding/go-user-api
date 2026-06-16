import { render, screen } from '@testing-library/react';
import Loader from './Loader';

describe('Loader', () => {
  it('should render default label', () => {
    render(<Loader />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading');
  });

  it('should render custom label', () => {
    render(<Loader label="Fetching data" />);
    expect(screen.getByRole('status')).toHaveTextContent('Fetching data');
  });

  it('should render spinner', () => {
    const { container } = render(<Loader />);
    const spinner = container.querySelector('.animate-spin');
    expect(spinner).toBeInTheDocument();
  });

  it('should have flex container', () => {
    const status = render(<Loader />).container.querySelector('[role="status"]');
    expect(status).toHaveClass('flex');
  });

  it('should have gap between spinner and label when not fullScreen', () => {
    const { container } = render(<Loader />);
    const div = container.querySelector('div');
    expect(div).toHaveClass('gap-3');
  });

  it('should render fullScreen layout', () => {
    const { container } = render(<Loader fullScreen />);
    const div = container.querySelector('div');
    expect(div).toHaveClass('min-h-screen');
    expect(div).toHaveClass('items-center');
    expect(div).toHaveClass('justify-center');
    expect(div).toHaveClass('bg-background');
  });

  it('should not have min-h-screen when not fullScreen', () => {
    const { container } = render(<Loader />);
    const div = container.querySelector('div');
    expect(div).not.toHaveClass('min-h-screen');
  });

  it('should render spinner with correct size', () => {
    const { container } = render(<Loader />);
    const spinner = container.querySelector('.animate-spin');
    expect(spinner).toHaveClass('h-5');
    expect(spinner).toHaveClass('w-5');
  });

  it('should render spinner with border animation', () => {
    const { container } = render(<Loader />);
    const spinner = container.querySelector('.animate-spin');
    expect(spinner).toHaveClass('border-2');
    expect(spinner).toHaveClass('rounded-full');
  });

  it('should render label as span', () => {
    const { container } = render(<Loader label="Custom" />);
    const status = container.querySelector('[role="status"]');
    expect(status).toHaveTextContent('Custom');
  });

  it('should have text styling on label', () => {
    const { container } = render(<Loader />);
    const span = container.querySelector('span');
    expect(span).toHaveClass('text-sm');
    expect(span).toHaveClass('font-medium');
    expect(span).toHaveClass('text-text-secondary');
  });

  it('should have rounded spinner', () => {
    const { container } = render(<Loader />);
    const spinner = container.querySelector('.animate-spin');
    expect(spinner).toHaveClass('rounded-full');
  });

  it('should render with brand color animation', () => {
    const { container } = render(<Loader />);
    const spinner = container.querySelector('.animate-spin');
    expect(spinner).toHaveClass('border-brand-200');
    expect(spinner).toHaveClass('border-t-brand-600');
  });

  it('should center items vertically and horizontally when fullScreen', () => {
    const { container } = render(<Loader fullScreen />);
    const status = container.querySelector('[role="status"]');
    expect(status).toHaveClass('items-center');
    expect(status).toHaveClass('justify-center');
  });

  it('should align items center when not fullScreen', () => {
    const { container } = render(<Loader />);
    const status = container.querySelector('[role="status"]');
    expect(status).toHaveClass('items-center');
  });

  it('should have padding when fullScreen', () => {
    const { container } = render(<Loader fullScreen />);
    const status = container.querySelector('[role="status"]');
    expect(status).toHaveClass('px-4');
  });
});
