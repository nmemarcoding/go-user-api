import { useEffect } from 'react';
import Select from '../forms/Select';
import useAdminStore from '../../store/adminStore';

function AdminEquipmentTypeSelect({ value, onChange, error, disabled = false, helperText }) {
  const equipmentTypes = useAdminStore((state) => state.equipmentTypes);
  const referenceDataLoading = useAdminStore((state) => state.referenceDataLoading);
  const fetchEquipmentTypes = useAdminStore((state) => state.fetchEquipmentTypes);

  useEffect(() => {
    if (equipmentTypes.length === 0 && !referenceDataLoading) {
      fetchEquipmentTypes().catch(() => null);
    }
  }, [equipmentTypes.length, fetchEquipmentTypes, referenceDataLoading]);

  return (
    <Select
      id="exercise-equipment-type"
      label="Equipment Type"
      value={value}
      onChange={onChange}
      error={error}
      disabled={disabled || referenceDataLoading}
      helperText={helperText || 'Optional. Leave blank if the exercise works with any equipment.'}
    >
      <option value="">Any equipment</option>
      {equipmentTypes.map((item) => (
        <option key={item.id} value={String(item.id)}>
          {item.name}
        </option>
      ))}
    </Select>
  );
}

export default AdminEquipmentTypeSelect;
