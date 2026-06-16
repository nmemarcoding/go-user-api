import { useEffect } from 'react';
import Select from '../forms/Select';
import useAdminStore from '../../store/adminStore';

function AdminDifficultyLevelSelect({ value, onChange, error, disabled = false, helperText }) {
  const difficultyLevels = useAdminStore((state) => state.difficultyLevels);
  const referenceDataLoading = useAdminStore((state) => state.referenceDataLoading);
  const fetchDifficultyLevels = useAdminStore((state) => state.fetchDifficultyLevels);

  useEffect(() => {
    if (difficultyLevels.length === 0 && !referenceDataLoading) {
      fetchDifficultyLevels().catch(() => null);
    }
  }, [difficultyLevels.length, fetchDifficultyLevels, referenceDataLoading]);

  return (
    <Select
      id="exercise-difficulty-level"
      label="Difficulty Level"
      value={value}
      onChange={onChange}
      error={error}
      disabled={disabled || referenceDataLoading}
      helperText={helperText || 'Optional. Leave blank when difficulty is not fixed.'}
    >
      <option value="">Any difficulty</option>
      {difficultyLevels.map((item) => (
        <option key={item.id} value={String(item.id)}>
          {item.name}
        </option>
      ))}
    </Select>
  );
}

export default AdminDifficultyLevelSelect;
