import { fireEvent, render, screen } from '@testing-library/react';
import Checkbox from './Checkbox';

describe('Checkbox', () => {
  it('renders the label and toggles', () => {
    const onChange = vi.fn();
    render(<Checkbox id="agree" label="Remember me" checked={false} onChange={onChange} />);
    const box = screen.getByLabelText('Remember me');
    expect(box).not.toBeChecked();
    fireEvent.click(box);
    expect(onChange).toHaveBeenCalled();
  });

  it('renders helper and error text', () => {
    render(<Checkbox id="agree" label="Agree" helperText="Stay signed in" error="Required" />);
    expect(screen.getByText('Stay signed in')).toBeInTheDocument();
    expect(screen.getByText('Required')).toBeInTheDocument();
  });
});
