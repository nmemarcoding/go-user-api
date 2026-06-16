import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/forms/Input';
import HeightField from '../components/forms/HeightField';
import Select from '../components/forms/Select';
import InlineError from '../components/feedback/InlineError';
import SuccessState from '../components/feedback/SuccessState';
import { createProfile } from '../services/profile';
import { getApiErrorDetails, getApiErrorMessage } from '../utils/apiError';
import useProfileStore from '../store/profileStore';
import {
  buildHeightPayload,
  convertFeetAndInchesToUnitValue,
  convertHeightValueToFeetAndInches,
  createHeightFormState,
  isFeetInchesUnit,
} from '../utils/height';

function CreateProfilePage() {
  const navigate = useNavigate();
  const setProfile = useProfileStore((state) => state.setProfile);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    ...createHeightFormState(),
    current_weight_value: '',
    current_weight_unit: 'kg',
    goal_weight_value: '',
    goal_weight_unit: 'kg',
    date_of_birth: '',
    sex: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = (field) => (event) => {
    setFormData((current) => ({ ...current, [field]: event.target.value }));
  };

  const updateHeightUnit = (event) => {
    const nextUnit = event.target.value;
    setFormData((current) => {
      if (nextUnit === 'ft_in') {
        const nextFeet =
          current.height_unit === 'ft_in'
            ? current.height_feet
            : convertHeightValueToFeetAndInches(current.height_value, current.height_unit).feet;
        const nextInches =
          current.height_unit === 'ft_in'
            ? current.height_inches
            : convertHeightValueToFeetAndInches(current.height_value, current.height_unit).inches;

        return {
          ...current,
          height_unit: nextUnit,
          height_value: '',
          height_feet: nextFeet,
          height_inches: nextInches || '0',
        };
      }

      const currentHeightValue =
        current.height_unit === 'ft_in'
          ? convertFeetAndInchesToUnitValue(current.height_feet, current.height_inches, nextUnit)
          : current.height_value;

      return {
        ...current,
        height_unit: nextUnit,
        height_value: currentHeightValue ?? '',
        height_feet: '',
        height_inches: '',
      };
    });
  };

  const parseNumber = (value) => {
    if (value === '' || value === null || value === undefined) {
      return null;
    }

    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  };

  const validate = () => {
    const nextErrors = {};

    if (!formData.first_name.trim()) {
      nextErrors.first_name = 'First name is required';
    }

    if (!formData.last_name.trim()) {
      nextErrors.last_name = 'Last name is required';
    }

      if (!formData.height_unit.trim()) {
        nextErrors.height_unit = 'Height unit is required';
      } else if (isFeetInchesUnit(formData.height_unit)) {
        if (!formData.height_feet.toString().trim()) {
          nextErrors.height_value = 'Feet is required';
        } else if (!Number.isInteger(Number(formData.height_feet)) || Number(formData.height_feet) <= 0) {
          nextErrors.height_value = 'Feet must be a positive whole number';
        }

        if (formData.height_inches.toString().trim()) {
          const inches = Number(formData.height_inches);
          if (!Number.isFinite(inches) || inches < 0 || inches > 11) {
            nextErrors.height_inches = 'Inches must be between 0 and 11';
          }
        }
      } else if (!formData.height_value.trim()) {
        nextErrors.height_value = 'Height is required';
      } else if (parseNumber(formData.height_value) <= 0) {
      nextErrors.height_value = 'Height must be greater than zero';
    }

    if (formData.current_weight_value.trim() && parseNumber(formData.current_weight_value) <= 0) {
      nextErrors.current_weight_value = 'Current weight must be greater than zero';
    }

    if (formData.goal_weight_value.trim() && parseNumber(formData.goal_weight_value) <= 0) {
      nextErrors.goal_weight_value = 'Goal weight must be greater than zero';
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const heightPayload = buildHeightPayload(formData);
      const createdProfile = await createProfile({
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        height_value: heightPayload.height_value,
        height_unit: heightPayload.height_unit,
        current_weight_value: parseNumber(formData.current_weight_value),
        current_weight_unit: formData.current_weight_value.trim() ? formData.current_weight_unit : null,
        goal_weight_value: parseNumber(formData.goal_weight_value),
        goal_weight_unit: formData.goal_weight_value.trim() ? formData.goal_weight_unit : null,
        date_of_birth: formData.date_of_birth.trim() ? formData.date_of_birth : null,
        sex: formData.sex.trim() ? formData.sex : null,
      });

      setProfile(createdProfile?.profile ?? createdProfile ?? null);
      setSuccessMessage('Profile created successfully. Redirecting you to the app.');
      navigate('/', { replace: true });
    } catch (error) {
      const details = getApiErrorDetails(error);
      if (error?.response?.status === 409) {
        setErrorMessage('A profile already exists for this account.');
      } else {
        setErrorMessage(getApiErrorMessage(error));
      }

      setFieldErrors(
        Object.fromEntries(
          Object.entries(details.errors || {}).map(([key, value]) => [key, value?.[0] || ''])
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card
      title="Create Profile"
      subtitle="A quick setup so we can tailor your workout plan."
      className="animate-fadeUp"
      contentClassName="space-y-5"
    >
      {successMessage ? <SuccessState message={successMessage} /> : null}
      {errorMessage ? <InlineError message={errorMessage} /> : null}
      <form className="space-y-4" autoComplete="off" onSubmit={handleSubmit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            id="profile-first-name"
            name="profile_first_name"
            autoComplete="off"
            label="First Name"
            placeholder="John"
            value={formData.first_name}
            onChange={updateField('first_name')}
            error={fieldErrors.first_name}
          />
          <Input
            id="profile-last-name"
            name="profile_last_name"
            autoComplete="off"
            label="Last Name"
            placeholder="Doe"
            value={formData.last_name}
            onChange={updateField('last_name')}
            error={fieldErrors.last_name}
          />
        </div>

        <HeightField
          idPrefix="profile-height"
          unit={formData.height_unit}
          value={formData.height_value}
          feetValue={formData.height_feet}
          inchesValue={formData.height_inches}
          onUnitChange={updateHeightUnit}
          onValueChange={updateField('height_value')}
          onFeetChange={updateField('height_feet')}
          onInchesChange={updateField('height_inches')}
          valueError={fieldErrors.height_value}
          unitError={fieldErrors.height_unit}
          feetError={fieldErrors.height_feet}
          inchesError={fieldErrors.height_inches}
        />

        <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
          <Input
            id="profile-current-weight"
            name="profile_current_weight_value"
            autoComplete="off"
            type="number"
            label="Current Weight"
            placeholder="82.5"
            value={formData.current_weight_value}
            onChange={updateField('current_weight_value')}
            error={fieldErrors.current_weight_value}
          />
          <Select
            id="profile-current-weight-unit"
            name="profile_current_weight_unit"
            autoComplete="off"
            label="Unit"
            value={formData.current_weight_unit}
            onChange={updateField('current_weight_unit')}
          >
            <option value="kg">kg</option>
            <option value="lb">lb</option>
          </Select>
        </div>

        <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
          <Input
            id="profile-goal-weight"
            name="profile_goal_weight_value"
            autoComplete="off"
            type="number"
            label="Goal Weight"
            placeholder="78"
            value={formData.goal_weight_value}
            onChange={updateField('goal_weight_value')}
            error={fieldErrors.goal_weight_value}
          />
          <Select
            id="profile-goal-weight-unit"
            name="profile_goal_weight_unit"
            autoComplete="off"
            label="Unit"
            value={formData.goal_weight_unit}
            onChange={updateField('goal_weight_unit')}
          >
            <option value="kg">kg</option>
            <option value="lb">lb</option>
          </Select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            id="profile-dob"
            name="profile_date_of_birth"
            autoComplete="off"
            type="date"
            label="Date of Birth"
            value={formData.date_of_birth}
            onChange={updateField('date_of_birth')}
          />
          <Select
            id="profile-sex"
            name="profile_sex"
            autoComplete="off"
            label="Sex"
            value={formData.sex}
            onChange={updateField('sex')}
          >
            <option value="">Prefer not to say</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
            <option value="prefer_not_to_say">Prefer not to say</option>
          </Select>
        </div>

        <Button type="submit" fullWidth loading={isSubmitting}>
          Create profile
        </Button>
      </form>
    </Card>
  );
}

export default CreateProfilePage;
