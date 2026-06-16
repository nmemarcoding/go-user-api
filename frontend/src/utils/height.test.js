import {
  HEIGHT_UNITS,
  isFeetInchesUnit,
  toFeetAndInches,
  convertHeightValueToFeetAndInches,
  convertFeetAndInchesToUnitValue,
  fromFeetAndInches,
  createHeightFormState,
  buildHeightPayload,
} from './height';

describe('HEIGHT_UNITS', () => {
  it('should contain expected units', () => {
    expect(HEIGHT_UNITS).toEqual(['cm', 'ft_in', 'in']);
  });
});

describe('isFeetInchesUnit', () => {
  it('should return true for ft_in', () => {
    expect(isFeetInchesUnit('ft_in')).toBe(true);
  });

  it('should return false for cm', () => {
    expect(isFeetInchesUnit('cm')).toBe(false);
  });

  it('should return false for other units', () => {
    expect(isFeetInchesUnit('in')).toBe(false);
  });
});

describe('toFeetAndInches', () => {
  it('should convert inches to feet and inches', () => {
    expect(toFeetAndInches(70)).toEqual({ feet: '5', inches: '10' });
  });

  it('should handle 12 inches as 1 foot', () => {
    expect(toFeetAndInches(12)).toEqual({ feet: '1', inches: '0' });
  });

  it('should return empty strings for null', () => {
    expect(toFeetAndInches(null)).toEqual({ feet: '', inches: '' });
  });

  it('should return empty strings for undefined', () => {
    expect(toFeetAndInches(undefined)).toEqual({ feet: '', inches: '' });
  });

  it('should return empty strings for empty string', () => {
    expect(toFeetAndInches('')).toEqual({ feet: '', inches: '' });
  });

  it('should return empty strings for non-positive values', () => {
    expect(toFeetAndInches(0)).toEqual({ feet: '', inches: '' });
    expect(toFeetAndInches(-5)).toEqual({ feet: '', inches: '' });
  });

  it('should round to nearest inch', () => {
    expect(toFeetAndInches(70.4)).toEqual({ feet: '5', inches: '10' });
    expect(toFeetAndInches(70.6)).toEqual({ feet: '5', inches: '11' });
  });
});

describe('convertHeightValueToFeetAndInches', () => {
  it('should convert cm to feet and inches', () => {
    const result = convertHeightValueToFeetAndInches(178, 'cm');
    expect(result.feet).toBe('5');
    expect(result.inches).toBe('10');
  });

  it('should convert inches to feet and inches', () => {
    expect(convertHeightValueToFeetAndInches(70, 'in')).toEqual({
      feet: '5',
      inches: '10',
    });
  });

  it('should return empty strings for null', () => {
    expect(convertHeightValueToFeetAndInches(null, 'cm')).toEqual({
      feet: '',
      inches: '',
    });
  });

  it('should return empty strings for non-positive values', () => {
    expect(convertHeightValueToFeetAndInches(0, 'cm')).toEqual({
      feet: '',
      inches: '',
    });
  });
});

describe('convertFeetAndInchesToUnitValue', () => {
  it('should convert feet and inches to cm', () => {
    const result = convertFeetAndInchesToUnitValue(5, 10, 'cm');
    expect(result).toBe(177.8);
  });

  it('should convert feet and inches to inches', () => {
    expect(convertFeetAndInchesToUnitValue(5, 10, 'in')).toBe(70);
  });

  it('should default to cm', () => {
    const result = convertFeetAndInchesToUnitValue(5, 10);
    expect(result).toBe(177.8);
  });

  it('should handle 0 inches', () => {
    expect(convertFeetAndInchesToUnitValue(6, 0, 'in')).toBe(72);
  });

  it('should return null for non-finite values', () => {
    expect(convertFeetAndInchesToUnitValue(NaN, 10, 'cm')).toBeNull();
    expect(convertFeetAndInchesToUnitValue(5, NaN, 'cm')).toBeNull();
  });
});

describe('fromFeetAndInches', () => {
  it('should convert feet and inches to total inches', () => {
    expect(fromFeetAndInches(5, 10)).toBe(70);
  });

  it('should handle default 0 inches', () => {
    expect(fromFeetAndInches(6)).toBe(72);
  });

  it('should return null for non-finite values', () => {
    expect(fromFeetAndInches(NaN, 10)).toBeNull();
    expect(fromFeetAndInches(5, NaN)).toBeNull();
  });
});

describe('createHeightFormState', () => {
  it('should create form state for cm unit', () => {
    const profile = { height_value: 178, height_unit: 'cm' };
    const result = createHeightFormState(profile);
    expect(result).toEqual({
      height_value: 178,
      height_unit: 'cm',
      height_feet: '',
      height_inches: '',
    });
  });

  it('should create form state for ft_in unit', () => {
    const profile = { height_value: 70, height_unit: 'ft_in' };
    const result = createHeightFormState(profile);
    expect(result.height_unit).toBe('ft_in');
    expect(result.height_feet).toBe('5');
    expect(result.height_inches).toBe('10');
    expect(result.height_value).toBe('');
  });

  it('should default to cm if no unit specified', () => {
    const profile = { height_value: 178 };
    const result = createHeightFormState(profile);
    expect(result.height_unit).toBe('cm');
  });

  it('should handle empty profile', () => {
    const result = createHeightFormState({});
    expect(result.height_unit).toBe('cm');
    expect(result.height_value).toBe('');
  });
});

describe('buildHeightPayload', () => {
  it('should build payload for cm unit', () => {
    const formData = { height_value: 178, height_unit: 'cm' };
    const result = buildHeightPayload(formData);
    expect(result).toEqual({ height_value: 178, height_unit: 'cm' });
  });

  it('should build payload for ft_in unit', () => {
    const formData = {
      height_feet: 5,
      height_inches: 10,
      height_unit: 'ft_in',
    };
    const result = buildHeightPayload(formData);
    expect(result.height_unit).toBe('ft_in');
    expect(result.height_value).toBe(70);
  });

  it('should convert empty string to null', () => {
    const formData = { height_value: '', height_unit: 'cm' };
    const result = buildHeightPayload(formData);
    expect(result.height_value).toBeNull();
  });
});
