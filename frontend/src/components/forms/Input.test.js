import { render, screen } from '@testing-library/react';
import Input from './Input';

describe('Input', () => {
  it('should render input element', () => {
    render(<Input id="test-input" />);
    expect(screen.getByRole('textbox', { hidden: true })).toBeInTheDocument();
  });

  it('should render label when provided', () => {
    render(<Input id="test-input" label="Username" />);
    expect(screen.getByLabelText('Username')).toBeInTheDocument();
  });

  it('should render helper text when provided', () => {
    render(<Input id="test-input" helperText="Enter your username" />);
    expect(screen.getByText('Enter your username')).toBeInTheDocument();
  });

  it('should render error message when provided', () => {
    render(<Input id="test-input" error="Username is required" />);
    expect(screen.getByText('Username is required')).toBeInTheDocument();
  });

  it('should set aria-invalid when error is present', () => {
    render(<Input id="test-input" error="Error" />);
    const input = screen.getByRole('textbox', { hidden: true });
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  it('should not set aria-invalid when no error', () => {
    render(<Input id="test-input" />);
    const input = screen.getByRole('textbox', { hidden: true });
    expect(input).toHaveAttribute('aria-invalid', 'false');
  });

  it('should link aria-describedby to helper text', () => {
    render(<Input id="test-input" helperText="Helper" />);
    const input = screen.getByRole('textbox', { hidden: true });
    expect(input).toHaveAttribute('aria-describedby', 'test-input-helper');
  });

  it('should link aria-describedby to error message', () => {
    render(<Input id="test-input" error="Error" />);
    const input = screen.getByRole('textbox', { hidden: true });
    expect(input).toHaveAttribute('aria-describedby', 'test-input-error');
  });

  it('should link aria-describedby to both helper and error', () => {
    render(<Input id="test-input" helperText="Helper" error="Error" />);
    const input = screen.getByRole('textbox', { hidden: true });
    const ariaDescribedBy = input.getAttribute('aria-describedby');
    expect(ariaDescribedBy).toContain('test-input-helper');
    expect(ariaDescribedBy).toContain('test-input-error');
  });

  it('should apply error styles when error is present', () => {
    const { container } = render(<Input id="test-input" error="Error" />);
    const input = container.querySelector('input');
    expect(input).toHaveClass('border-danger');
  });

  it('should accept custom className', () => {
    const { container } = render(
      <Input id="test-input" className="custom-class" />
    );
    const input = container.querySelector('input');
    expect(input).toHaveClass('custom-class');
  });

  it('should accept standard input attributes', () => {
    render(
      <Input
        id="test-input"
        type="email"
        placeholder="Enter email"
        required
      />
    );
    const input = screen.getByRole('textbox', { hidden: true });
    expect(input).toHaveAttribute('type', 'email');
    expect(input).toHaveAttribute('placeholder', 'Enter email');
    expect(input).toHaveAttribute('required');
  });

  it('should have proper base styles', () => {
    const { container } = render(<Input id="test-input" />);
    const input = container.querySelector('input');
    expect(input).toHaveClass('rounded-2xl');
    expect(input).toHaveClass('border-border');
    expect(input).toHaveClass('bg-surface');
  });

  it('should render label and helper text', () => {
    render(
      <Input
        id="test-input"
        label="Email"
        helperText="We'll never share your email"
      />
    );
    expect(screen.getByText('Email')).toBeInTheDocument();
    expect(screen.getByText("We'll never share your email")).toBeInTheDocument();
  });

  it('should render all three: label, helper, and error', () => {
    render(
      <Input
        id="test-input"
        label="Password"
        helperText="At least 8 characters"
        error="Password is too short"
      />
    );
    expect(screen.getByText('Password')).toBeInTheDocument();
    expect(screen.getByText('At least 8 characters')).toBeInTheDocument();
    expect(screen.getByText('Password is too short')).toBeInTheDocument();
  });

  it('should be disabled when disabled prop is true', () => {
    render(<Input id="test-input" disabled />);
    const input = screen.getByRole('textbox', { hidden: true });
    expect(input).toBeDisabled();
  });

  it('should have focus styles', () => {
    const { container } = render(<Input id="test-input" />);
    const input = container.querySelector('input');
    expect(input).toHaveClass('focus:border-brand-500');
    expect(input).toHaveClass('focus:ring-2');
  });
});
