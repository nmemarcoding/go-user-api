export const HEIGHT_UNITS = ['cm', 'ft_in', 'in'];

export const isFeetInchesUnit = (unit) => unit === 'ft_in';

export const toFeetAndInches = (heightValue) => {
  if (heightValue === null || heightValue === undefined || heightValue === '') {
    return { feet: '', inches: '' };
  }

  const numericValue = Number(heightValue);
  if (!Number.isFinite(numericValue) || numericValue <= 0) {
    return { feet: '', inches: '' };
  }

  const totalInches = Math.round(numericValue);
  return {
    feet: String(Math.floor(totalInches / 12)),
    inches: String(totalInches % 12),
  };
};

export const convertHeightValueToFeetAndInches = (heightValue, heightUnit = 'cm') => {
  if (heightValue === null || heightValue === undefined || heightValue === '') {
    return { feet: '', inches: '' };
  }

  const numericValue = Number(heightValue);
  if (!Number.isFinite(numericValue) || numericValue <= 0) {
    return { feet: '', inches: '' };
  }

  const totalInches = heightUnit === 'cm' ? numericValue / 2.54 : numericValue;
  const roundedInches = Math.round(totalInches);

  return {
    feet: String(Math.floor(roundedInches / 12)),
    inches: String(roundedInches % 12),
  };
};

export const convertFeetAndInchesToUnitValue = (feetValue, inchesValue = 0, targetUnit = 'cm') => {
  const feet = Number(feetValue);
  const inches = Number(inchesValue);

  if (!Number.isFinite(feet) || !Number.isFinite(inches)) {
    return null;
  }

  const totalInches = feet * 12 + inches;
  if (targetUnit === 'cm') {
    return Math.round(totalInches * 2.54 * 100) / 100;
  }

  return totalInches;
};

export const fromFeetAndInches = (feetValue, inchesValue = 0) => {
  const feet = Number(feetValue);
  const inches = Number(inchesValue);

  if (!Number.isFinite(feet) || !Number.isFinite(inches)) {
    return null;
  }

  return feet * 12 + inches;
};

export const createHeightFormState = (profile = {}) => {
  const heightUnit = profile.height_unit || 'cm';

  if (heightUnit === 'ft_in') {
    const { feet, inches } = toFeetAndInches(profile.height_value);

    return {
      height_value: '',
      height_unit: heightUnit,
      height_feet: feet,
      height_inches: inches,
    };
  }

  return {
    height_value: profile.height_value ?? '',
    height_unit: heightUnit,
    height_feet: '',
    height_inches: '',
  };
};

export const buildHeightPayload = (formData) => {
  if (formData.height_unit === 'ft_in') {
    return {
      height_value: fromFeetAndInches(formData.height_feet, formData.height_inches),
      height_unit: 'ft_in',
    };
  }

  return {
    height_value: formData.height_value === '' ? null : Number(formData.height_value),
    height_unit: formData.height_unit,
  };
};
