import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/forms/Input';
import HeightField from '../components/forms/HeightField';
import Select from '../components/forms/Select';
import InlineError from '../components/feedback/InlineError';
import Loader from '../components/feedback/Loader';
import { updateProfile } from '../services/profile';
import { getApiErrorDetails, getApiErrorMessage } from '../utils/apiError';
import useProfileStore from '../store/profileStore';
import {
  buildHeightPayload,
  convertFeetAndInchesToUnitValue,
  convertHeightValueToFeetAndInches,
  createHeightFormState,
  isFeetInchesUnit,
} from '../utils/height';

function EditProfilePage() {
  const navigate = useNavigate();
  const profile = useProfileStore((state) => state.profile);
  const profileStatus = useProfileStore((state) => state.profileStatus);
  const profileError = useProfileStore((state) => state.profileError);
  const fetchProfile = useProfileStore((state) => state.fetchProfile);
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
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (profileStatus === 'idle') {
      fetchProfile();
    }
  }, [fetchProfile, profileStatus]);

  useEffect(() => {
    if (!profile) {
      return;
    }

    setFormData({
      first_name: profile.first_name || '',
      last_name: profile.last_name || '',
      ...createHeightFormState(profile),
      current_weight_value: profile.current_weight_value ?? '',
      current_weight_unit: profile.current_weight_unit || 'kg',
      goal_weight_value: profile.goal_weight_value ?? '',
      goal_weight_unit: profile.goal_weight_unit || 'kg',
      date_of_birth: profile.date_of_birth ? String(profile.date_of_birth).slice(0, 10) : '',
      sex: profile.sex || '',
    });
  }, [profile]);

  const hasChanges = useMemo(() => {
    if (!profile) {
      return false;
    }

    const dateOfBirth = profile.date_of_birth ? String(profile.date_of_birth).slice(0, 10) : '';

    const base = {
      first_name: profile.first_name || '',
      last_name: profile.last_name || '',
      height_unit: profile.height_unit || 'cm',
      current_weight_value: profile.current_weight_value ?? '',
      current_weight_unit: profile.current_weight_unit || 'kg',
      goal_weight_value: profile.goal_weight_value ?? '',
      goal_weight_unit: profile.goal_weight_unit || 'kg',
      date_of_birth: dateOfBirth,
      sex: profile.sex || '',
    };

    const currentHeight = buildHeightPayload(formData);
    const originalHeight = {
      height_value: Number(profile.height_value),
      height_unit: profile.height_unit,
    };

    return (
      String(base.first_name) !== String(formData.first_name) ||
      String(base.last_name) !== String(formData.last_name) ||
      String(base.height_unit) !== String(formData.height_unit) ||
      Number(originalHeight.height_value) !== Number(currentHeight.height_value) ||
      String(base.current_weight_value) !== String(formData.current_weight_value) ||
      String(base.current_weight_unit) !== String(formData.current_weight_unit) ||
      String(base.goal_weight_value) !== String(formData.goal_weight_value) ||
      String(base.goal_weight_unit) !== String(formData.goal_weight_unit) ||
      String(base.date_of_birth) !== String(formData.date_of_birth) ||
      String(base.sex) !== String(formData.sex)
    );
  }, [formData, profile]);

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
    } else if (!formData.height_value.toString().trim()) {
      nextErrors.height_value = 'Height is required';
    } else if (parseNumber(formData.height_value) <= 0) {
      nextErrors.height_value = 'Height must be greater than zero';
    }

    if (!formData.current_weight_value.toString().trim()) {
      nextErrors.current_weight_value = 'Current weight is required';
    } else if (parseNumber(formData.current_weight_value) <= 0) {
      nextErrors.current_weight_value = 'Current weight must be greater than zero';
    }

    if (!formData.goal_weight_value.toString().trim()) {
      nextErrors.goal_weight_value = 'Goal weight is required';
    } else if (parseNumber(formData.goal_weight_value) <= 0) {
      nextErrors.goal_weight_value = 'Goal weight must be greater than zero';
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const heightPayload = buildHeightPayload(formData);
      const updatedProfile = await updateProfile({
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        height_value: heightPayload.height_value,
        height_unit: heightPayload.height_unit,
        current_weight_value: parseNumber(formData.current_weight_value),
        current_weight_unit: formData.current_weight_unit,
        goal_weight_value: parseNumber(formData.goal_weight_value),
        goal_weight_unit: formData.goal_weight_unit,
        date_of_birth: formData.date_of_birth.trim() ? formData.date_of_birth : null,
        sex: formData.sex.trim() ? formData.sex : null,
      });

      setProfile(updatedProfile?.profile ?? updatedProfile ?? null);
      navigate('/profile', { replace: true });
    } catch (error) {
      const details = getApiErrorDetails(error);
      setErrorMessage(getApiErrorMessage(error));
      setFieldErrors(
        Object.fromEntries(
          Object.entries(details.errors || {}).map(([key, value]) => [key, value?.[0] || ''])
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (profileStatus === 'loading' || profileStatus === 'idle') {
    return <Loader label="Loading profile" />;
  }

  if (profileStatus === 'missing') {
    navigate('/profile/create', { replace: true });
    return null;
  }

  if (profileStatus === 'error') {
    return <InlineError message={profileError?.message || 'Failed to load profile'} />;
  }

  return (
    <Card
      title="Edit profile"
      subtitle="Update your account details and measurement preferences."
      className="animate-fadeUp"
      contentClassName="space-y-5"
    >
      {errorMessage ? <InlineError message={errorMessage} /> : null}
      <form className="space-y-4" autoComplete="off" onSubmit={handleSubmit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            id="edit-profile-first-name"
            name="edit_profile_first_name"
            autoComplete="off"
            label="First Name"
            value={formData.first_name}
            onChange={updateField('first_name')}
            error={fieldErrors.first_name}
          />
          <Input
            id="edit-profile-last-name"
            name="edit_profile_last_name"
            autoComplete="off"
            label="Last Name"
            value={formData.last_name}
            onChange={updateField('last_name')}
            error={fieldErrors.last_name}
          />
        </div>

        <HeightField
          idPrefix="edit-profile-height"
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
            id="edit-profile-current-weight"
            name="edit_profile_current_weight"
            autoComplete="off"
            type="number"
            label="Current Weight"
            value={formData.current_weight_value}
            onChange={updateField('current_weight_value')}
            error={fieldErrors.current_weight_value}
          />
          <Select
            id="edit-profile-current-weight-unit"
            name="edit_profile_current_weight_unit"
            autoComplete="off"
            label="Unit"
            value={formData.current_weight_unit}
            onChange={updateField('current_weight_unit')}
            error={fieldErrors.current_weight_unit}
          >
            <option value="kg">kg</option>
            <option value="lb">lb</option>
          </Select>
        </div>

        <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
          <Input
            id="edit-profile-goal-weight"
            name="edit_profile_goal_weight"
            autoComplete="off"
            type="number"
            label="Goal Weight"
            value={formData.goal_weight_value}
            onChange={updateField('goal_weight_value')}
            error={fieldErrors.goal_weight_value}
          />
          <Select
            id="edit-profile-goal-weight-unit"
            name="edit_profile_goal_weight_unit"
            autoComplete="off"
            label="Unit"
            value={formData.goal_weight_unit}
            onChange={updateField('goal_weight_unit')}
            error={fieldErrors.goal_weight_unit}
          >
            <option value="kg">kg</option>
            <option value="lb">lb</option>
          </Select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            id="edit-profile-dob"
            name="edit_profile_date_of_birth"
            autoComplete="off"
            type="date"
            label="Date of Birth"
            value={formData.date_of_birth}
            onChange={updateField('date_of_birth')}
            error={fieldErrors.date_of_birth}
          />
          <Select
            id="edit-profile-sex"
            name="edit_profile_sex"
            autoComplete="off"
            label="Sex"
            value={formData.sex}
            onChange={updateField('sex')}
            error={fieldErrors.sex}
          >
            <option value="">Prefer not to say</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
            <option value="prefer_not_to_say">Prefer not to say</option>
          </Select>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={() => navigate('/profile')}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting} disabled={!hasChanges}>
            Save changes
          </Button>
        </div>
      </form>
    </Card>
  );
}

export default EditProfilePage;
