import { fireEvent, render, screen } from '@testing-library/react';
import RadioGroup from './RadioGroup';

const options = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
];

describe('RadioGroup', () => {
  it('renders options, reflects the selected value and forwards changes', () => {
    const onChange = vi.fn();
    render(<RadioGroup name="sex" label="Sex" options={options} value="male" onChange={onChange} />);

    expect(screen.getByRole('radio', { name: 'Male' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Female' })).not.toBeChecked();

    fireEvent.click(screen.getByRole('radio', { name: 'Female' }));
    expect(onChange).toHaveBeenCalled();
  });

  it('renders helper and error text', () => {
    render(<RadioGroup name="sex" options={options} value="" onChange={() => {}} helperText="Pick one" error="Required" />);
    expect(screen.getByText('Pick one')).toBeInTheDocument();
    expect(screen.getByText('Required')).toBeInTheDocument();
  });
});
