import { fireEvent, render, screen } from '@testing-library/react';
import Select from './Select';

describe('Select', () => {
  it('renders options and forwards changes', () => {
    const onChange = vi.fn();
    render(
      <Select id="unit" label="Unit" value="kg" onChange={onChange}>
        <option value="kg">kg</option>
        <option value="lb">lb</option>
      </Select>
    );
    const field = screen.getByLabelText('Unit');
    expect(field).toHaveValue('kg');
    fireEvent.change(field, { target: { value: 'lb' } });
    expect(onChange).toHaveBeenCalled();
  });

  it('marks the field invalid and links the error via aria-describedby', () => {
    render(
      <Select id="unit" label="Unit" error="Required">
        <option value="">--</option>
      </Select>
    );
    const field = screen.getByLabelText('Unit');
    expect(field).toHaveAttribute('aria-invalid', 'true');
    expect(field).toHaveAttribute('aria-describedby', 'unit-error');
    expect(screen.getByText('Required')).toBeInTheDocument();
  });
});
