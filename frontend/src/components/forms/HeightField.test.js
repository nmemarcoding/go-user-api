import { fireEvent, render, screen } from '@testing-library/react';
import HeightField from './HeightField';

describe('HeightField', () => {
  it('renders a single height input for metric units', () => {
    const onValueChange = vi.fn();
    render(<HeightField idPrefix="h" unit="cm" value="180" onValueChange={onValueChange} onUnitChange={() => {}} />);

    const input = screen.getByLabelText('Height');
    expect(input).toHaveValue(180);
    fireEvent.change(input, { target: { value: '181' } });
    expect(onValueChange).toHaveBeenCalled();
    expect(screen.queryByLabelText('Feet')).not.toBeInTheDocument();
  });

  it('renders feet and inches inputs for ft/in units', () => {
    render(
      <HeightField idPrefix="h" unit="ft_in" feetValue="5" inchesValue="9" onUnitChange={() => {}} onFeetChange={() => {}} onInchesChange={() => {}} />
    );
    expect(screen.getByLabelText('Feet')).toHaveValue(5);
    expect(screen.getByLabelText('Inches')).toHaveValue(9);
  });

  it('forwards unit changes', () => {
    const onUnitChange = vi.fn();
    render(<HeightField idPrefix="h" unit="cm" onUnitChange={onUnitChange} onValueChange={() => {}} />);
    fireEvent.change(screen.getByLabelText('Height unit'), { target: { value: 'ft_in' } });
    expect(onUnitChange).toHaveBeenCalled();
  });
});
