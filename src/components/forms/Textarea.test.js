import { fireEvent, render, screen } from '@testing-library/react';
import Textarea from './Textarea';

describe('Textarea', () => {
  it('renders the label and forwards changes', () => {
    const onChange = vi.fn();
    render(<Textarea id="bio" label="Bio" value="hi" onChange={onChange} />);
    const field = screen.getByLabelText('Bio');
    expect(field).toHaveValue('hi');
    fireEvent.change(field, { target: { value: 'updated' } });
    expect(onChange).toHaveBeenCalled();
  });

  it('shows helper and error text', () => {
    render(<Textarea id="bio" label="Bio" helperText="Optional" error="Too long" />);
    expect(screen.getByText('Optional')).toBeInTheDocument();
    expect(screen.getByText('Too long')).toBeInTheDocument();
  });
});
