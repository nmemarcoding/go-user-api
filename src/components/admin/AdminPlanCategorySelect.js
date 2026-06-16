import { useEffect } from 'react';
import Select from '../forms/Select';
import useAdminStore from '../../store/adminStore';

function AdminPlanCategorySelect({ value, onChange, error, disabled = false, helperText }) {
  const planCategories = useAdminStore((state) => state.planCategories);
  const planCategoriesLoading = useAdminStore((state) => state.planCategoriesLoading);
  const fetchPlanCategories = useAdminStore((state) => state.fetchPlanCategories);

  useEffect(() => {
    if (planCategories.length === 0 && !planCategoriesLoading) {
      fetchPlanCategories().catch(() => null);
    }
  }, [fetchPlanCategories, planCategories.length, planCategoriesLoading]);

  return (
    <Select
      id="plan-category"
      label="Category"
      value={value}
      onChange={onChange}
      error={error}
      disabled={disabled || planCategoriesLoading}
      helperText={helperText || 'Choose the category that best matches this plan.'}
    >
      <option value="">Select a category</option>
      {planCategories.map((item) => (
        <option key={item.id} value={String(item.id)}>
          {item.name}
        </option>
      ))}
    </Select>
  );
}

export default AdminPlanCategorySelect;
