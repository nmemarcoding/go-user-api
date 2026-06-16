import { useEffect } from 'react';
import Select from '../forms/Select';
import useAdminStore from '../../store/adminStore';

function AdminMuscleGroupSelect({ value, onChange, error, disabled = false, helperText }) {
  const muscleGroups = useAdminStore((state) => state.muscleGroups);
  const referenceDataLoading = useAdminStore((state) => state.referenceDataLoading);
  const fetchMuscleGroups = useAdminStore((state) => state.fetchMuscleGroups);

  useEffect(() => {
    if (muscleGroups.length === 0 && !referenceDataLoading) {
      fetchMuscleGroups().catch(() => null);
    }
  }, [fetchMuscleGroups, muscleGroups.length, referenceDataLoading]);

  return (
    <Select
      id="exercise-primary-muscle-group"
      label="Primary Muscle Group"
      value={value}
      onChange={onChange}
      error={error}
      disabled={disabled || referenceDataLoading}
      helperText={helperText || 'Choose the main muscle group for this exercise.'}
    >
      <option value="">Select a muscle group</option>
      {muscleGroups.map((group) => (
        <option key={group.id} value={String(group.id)}>
          {group.name}
        </option>
      ))}
    </Select>
  );
}

export default AdminMuscleGroupSelect;
