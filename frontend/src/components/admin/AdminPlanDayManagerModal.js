import { useEffect, useMemo, useState } from 'react';
import Modal from '../modal/Modal';
import Button from '../ui/Button';
import Input from '../forms/Input';
import Textarea from '../forms/Textarea';

const EMPTY_DAY = {
  day_number: '',
  title: '',
  description: '',
};

function AdminPlanDayManagerModal({
  isOpen,
  day = null,
  nextDayNumber = null,
  canAddDay = true,
  dayLimit = null,
  onClose,
  onSubmit,
  loading = false,
}) {
  const [values, setValues] = useState(EMPTY_DAY);
  const [errors, setErrors] = useState({});

  const isEditMode = Boolean(day);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (isEditMode && day) {
      setValues({
        day_number: String(day.day_number || ''),
        title: day.title || '',
        description: day.description || '',
      });
    } else {
      setValues({
        day_number: '',
        title: '',
        description: '',
      });
    }
    setErrors({});
  }, [isOpen, isEditMode, day]);

  const hasChanges = useMemo(() => {
    if (!isEditMode) {
      return true;
    }
    if (!day) {
      return false;
    }
    return (
      day.title !== values.title ||
      day.description !== values.description
    );
  }, [day, isEditMode, values]);

  const handleChange = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: null }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (isEditMode && !hasChanges) {
      return;
    }

    const nextErrors = {};
    const dayNumber = isEditMode ? Number(values.day_number || 0) : Number(nextDayNumber || 0);

    if (!isEditMode) {
      if (!canAddDay) {
        nextErrors.day_number = dayLimit ? `This plan already has all ${dayLimit} days.` : 'This plan already has all available days.';
      } else if (!dayNumber || dayNumber < 1 || (dayLimit ? dayNumber > dayLimit : dayNumber > 7)) {
        nextErrors.day_number = 'Day number must be between 1 and 7.';
      }
    }

    if (!String(values.title || '').trim()) {
      nextErrors.title = 'Day title is required.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmit?.({
      day_number: dayNumber,
      title: String(values.title || '').trim(),
      description: String(values.description || '').trim(),
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? 'Edit day' : 'Add day'}
      description={
        isEditMode
          ? 'Update the day name and description.'
          : canAddDay
            ? 'The next day number is assigned automatically.'
            : `This plan already has all ${dayLimit || 'configured'} days.`
      }
      maxWidth="max-w-lg"
      footer={
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={loading} onClick={handleSubmit} disabled={isEditMode ? !hasChanges : !canAddDay}>
            {isEditMode ? 'Update day' : 'Add day'}
          </Button>
        </div>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="grid gap-4">
          {!isEditMode && (
            <div className="rounded-2xl border border-border bg-background px-4 py-4 text-sm text-text-secondary">
              {canAddDay ? (
                <>
                  <span className="font-semibold text-text-primary">Day number:</span> {nextDayNumber || 1} will be assigned automatically.
                </>
              ) : (
                <>
                  <span className="font-semibold text-text-primary">Day limit reached.</span> Remove a day before adding another one.
                </>
              )}
            </div>
          )}
          <Input
            id="plan-day-title"
            label="Day name"
            value={values.title}
            onChange={(event) => handleChange('title', event.target.value)}
            error={errors.title}
            helperText="Optional labels like Chest & Triceps are easier to scan."
          />
        </div>

        <Textarea
          id="plan-day-description"
          label="Description"
          rows={4}
          value={values.description}
          onChange={(event) => handleChange('description', event.target.value)}
          error={errors.description}
          helperText="Optional coaching notes for the day."
        />
      </form>
    </Modal>
  );
}

export default AdminPlanDayManagerModal;
