import { useEffect, useMemo, useState } from 'react';
import Modal from '../modal/Modal';
import Button from '../ui/Button';
import Input from '../forms/Input';
import Select from '../forms/Select';

const EMPTY_VALUES = {
  set_number: '',
  target_reps_min: '',
  target_reps_max: '',
  target_weight_value: '',
  target_weight_unit: 'lb',
  rest_seconds: '',
};

const weightUnits = [
  { value: 'lb', label: 'lb' },
  { value: 'kg', label: 'kg' },
];

function toFormValues(setItem) {
  return {
    set_number: setItem?.set_number ? String(setItem.set_number) : '',
    target_reps_min: setItem?.target_reps_min != null ? String(setItem.target_reps_min) : '',
    target_reps_max: setItem?.target_reps_max != null ? String(setItem.target_reps_max) : '',
    target_weight_value: setItem?.target_weight_value != null ? String(setItem.target_weight_value) : '',
    target_weight_unit: setItem?.target_weight_unit || 'lb',
    rest_seconds: setItem?.rest_seconds != null ? String(setItem.rest_seconds) : '',
  };
}

function buildPayload(values, setNumber) {
  const payload = {
    set_number: Number(setNumber || values.set_number || 0),
  };

  if (values.target_reps_min !== '') {
    payload.target_reps_min = Number(values.target_reps_min);
  }
  if (values.target_reps_max !== '') {
    payload.target_reps_max = Number(values.target_reps_max);
  }
  if (values.target_weight_value !== '') {
    payload.target_weight_value = Number(values.target_weight_value);
    payload.target_weight_unit = String(values.target_weight_unit || 'lb').trim() || 'lb';
  }
  if (values.rest_seconds !== '') {
    payload.rest_seconds = Number(values.rest_seconds);
  }

  return payload;
}

function AdminPlanSetEditorModal({
  isOpen,
  mode = 'create',
  setItem = null,
  nextSetNumber = null,
  onClose,
  onSubmit,
  loading = false,
}) {
  const [values, setValues] = useState(EMPTY_VALUES);
  const [errors, setErrors] = useState({});

  const submitLabel = useMemo(
    () => (mode === 'edit' ? 'Update set' : 'Add set'),
    [mode]
  );

  const hasChanges = useMemo(() => {
    if (mode === 'create') {
      return true;
    }
    if (!setItem) {
      return false;
    }
    const originalValues = toFormValues(setItem);
    return (
      originalValues.set_number !== values.set_number ||
      originalValues.target_reps_min !== values.target_reps_min ||
      originalValues.target_reps_max !== values.target_reps_max ||
      originalValues.target_weight_value !== values.target_weight_value ||
      originalValues.target_weight_unit !== values.target_weight_unit ||
      originalValues.rest_seconds !== values.rest_seconds
    );
  }, [setItem, mode, values]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setValues(setItem ? toFormValues(setItem) : EMPTY_VALUES);
    setErrors({});
  }, [isOpen, setItem, mode, nextSetNumber]);

  const handleChange = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: null }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    // Prevent submission if in edit mode and no changes have been made
    if (mode === 'edit' && !hasChanges) {
      return;
    }

    const nextErrors = {};
    const setNumber = mode === 'create' ? Number(nextSetNumber || 0) : Number(values.set_number || 0);
    const repsMin = values.target_reps_min === '' ? null : Number(values.target_reps_min);
    const repsMax = values.target_reps_max === '' ? null : Number(values.target_reps_max);
    const weightValue = values.target_weight_value === '' ? null : Number(values.target_weight_value);
    const restSeconds = values.rest_seconds === '' ? null : Number(values.rest_seconds);

    if (!setNumber || setNumber < 1) {
      nextErrors.set_number = 'Set number is required.';
    }

    // At least one of reps or weight must be provided
    if (repsMin === null && repsMax === null && weightValue === null) {
      nextErrors.target_reps_min = 'At least reps or weight must be specified.';
    }

    if (values.target_reps_min !== '' && (Number.isNaN(repsMin) || repsMin <= 0)) {
      nextErrors.target_reps_min = 'Minimum reps must be a positive number.';
    }
    if (values.target_reps_max !== '' && (Number.isNaN(repsMax) || repsMax <= 0)) {
      nextErrors.target_reps_max = 'Maximum reps must be a positive number.';
    }
    if (repsMin != null && repsMax != null && repsMin > repsMax) {
      nextErrors.target_reps_min = 'Minimum reps cannot be greater than maximum reps.';
    }
    if (values.target_weight_value !== '' && (Number.isNaN(weightValue) || weightValue <= 0)) {
      nextErrors.target_weight_value = 'Weight must be a positive number.';
    }
    if (values.target_weight_value !== '' && !String(values.target_weight_unit || '').trim()) {
      nextErrors.target_weight_unit = 'Weight unit is required when a weight is entered.';
    }
    if (values.rest_seconds !== '' && (Number.isNaN(restSeconds) || restSeconds <= 0)) {
      nextErrors.rest_seconds = 'Rest seconds must be a positive number.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmit?.(buildPayload(values, mode === 'create' ? nextSetNumber : null));
  };

  return (
      <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'edit' ? 'Edit set' : 'Add set'}
      description={
        mode === 'create'
          ? 'The next set number is assigned automatically.'
          : 'Keep set targets simple and readable for the workout screen.'
      }
      maxWidth="max-w-2xl"
      footer={
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={loading} onClick={handleSubmit} disabled={!hasChanges}>
            {submitLabel}
          </Button>
        </div>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="grid gap-4 md:grid-cols-2">
          {mode === 'create' ? (
            <div className="rounded-2xl border border-border bg-background px-4 py-4 text-sm text-text-secondary">
              <span className="font-semibold text-text-primary">Set number:</span> {nextSetNumber || 1} will be assigned automatically.
            </div>
          ) : (
            <Input
              id="plan-set-number"
              label="Set number"
              type="number"
              min="1"
              step="1"
              value={values.set_number}
              onChange={(event) => handleChange('set_number', event.target.value)}
              error={errors.set_number}
            />
          )}
          <Input
            id="plan-set-rest"
            label="Rest seconds"
            type="number"
            min="1"
            step="1"
            value={values.rest_seconds}
            onChange={(event) => handleChange('rest_seconds', event.target.value)}
            error={errors.rest_seconds}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Input
            id="plan-set-reps-min"
            label="Target reps min"
            type="number"
            min="1"
            step="1"
            value={values.target_reps_min}
            onChange={(event) => handleChange('target_reps_min', event.target.value)}
            error={errors.target_reps_min}
          />
          <Input
            id="plan-set-reps-max"
            label="Target reps max"
            type="number"
            min="1"
            step="1"
            value={values.target_reps_max}
            onChange={(event) => handleChange('target_reps_max', event.target.value)}
            error={errors.target_reps_max}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-[1fr_140px]">
          <Input
            id="plan-set-weight-value"
            label="Target weight"
            type="number"
            min="0"
            step="0.5"
            value={values.target_weight_value}
            onChange={(event) => handleChange('target_weight_value', event.target.value)}
            error={errors.target_weight_value}
          />
          <Select
            id="plan-set-weight-unit"
            label="Unit"
            value={values.target_weight_unit}
            onChange={(event) => handleChange('target_weight_unit', event.target.value)}
            error={errors.target_weight_unit}
          >
            {weightUnits.map((unit) => (
              <option key={unit.value} value={unit.value}>
                {unit.label}
              </option>
            ))}
          </Select>
        </div>
      </form>
    </Modal>
  );
}

export default AdminPlanSetEditorModal;
