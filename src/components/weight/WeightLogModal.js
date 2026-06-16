import { useEffect, useState } from 'react';
import Button from '../ui/Button';
import Input from '../forms/Input';
import Select from '../forms/Select';
import Modal from '../modal/Modal';
import InlineError from '../feedback/InlineError';
import appConfig from '../../config/appConfig';
import { formatDateForInput } from '../../utils/formatters';
import api from '../../services/api';
import { createBodyMetric } from '../../services/progress';
import { getApiErrorDetails, getApiErrorMessage } from '../../utils/apiError';

function WeightLogModal({ isOpen, onClose, onSuccess, defaultUnit = 'kg', defaultRecordedOn = '' }) {
  const [weightValue, setWeightValue] = useState('');
  const [weightUnit, setWeightUnit] = useState(defaultUnit);
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getServerRecordedOn = async () => {
    const backendBaseUrl = appConfig.apiBaseUrl || 'http://localhost:8080';
    const response = await api.get(`${backendBaseUrl}/weight-progress`);
    const serverDate = response.headers?.date;

    if (!serverDate) {
      return '';
    }

    return new Date(serverDate).toISOString().slice(0, 10);
  };

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setWeightValue('');
    setWeightUnit(defaultUnit || 'kg');
    setErrorMessage('');
    setFieldErrors({});
  }, [defaultUnit, isOpen]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setFieldErrors({});

    const numericWeight = Number(weightValue);
    if (!weightValue.toString().trim()) {
      setFieldErrors({ weight_value: 'Weight is required' });
      return;
    }

    if (!Number.isFinite(numericWeight) || numericWeight <= 0) {
      setFieldErrors({ weight_value: 'Weight must be a positive number' });
      return;
    }

    if (!weightUnit.trim()) {
      setFieldErrors({ weight_unit: 'Weight unit is required' });
      return;
    }

    setIsSubmitting(true);

    try {
      const serverRecordedOn = await getServerRecordedOn().catch(() => '');
      const result = await createBodyMetric({
        weight_value: numericWeight,
        weight_unit: weightUnit.trim(),
        recorded_on: serverRecordedOn || defaultRecordedOn || formatDateForInput(new Date()),
        note: null,
      });

      onSuccess?.(result);
      onClose?.();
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

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add today's weight"
      description="Enter your current weight to update the dashboard and progress summary."
      maxWidth="max-w-md"
      footer={
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button form="weight-log-form" loading={isSubmitting} type="submit">
            Save weight
          </Button>
        </div>
      }
    >
      <form id="weight-log-form" className="space-y-4" onSubmit={handleSubmit}>
        {errorMessage ? <InlineError message={errorMessage} /> : null}

        <div className="grid gap-4 sm:grid-cols-[minmax(0,1.2fr)_minmax(8rem,0.8fr)]">
          <Input
            id="weight-log-value"
            name="weight_log_value"
            label="Today's weight"
            placeholder="83.5"
            inputMode="decimal"
            value={weightValue}
            onChange={(event) => setWeightValue(event.target.value)}
            error={fieldErrors.weight_value}
            autoFocus
          />

          <Select
            id="weight-log-unit"
            name="weight_log_unit"
            label="Unit"
            value={weightUnit}
            onChange={(event) => setWeightUnit(event.target.value)}
            error={fieldErrors.weight_unit}
          >
            <option value="kg">kg</option>
            <option value="lb">lb</option>
          </Select>
        </div>

        <p className="text-sm text-text-muted">We’ll record this for today automatically.</p>
      </form>
    </Modal>
  );
}

export default WeightLogModal;
