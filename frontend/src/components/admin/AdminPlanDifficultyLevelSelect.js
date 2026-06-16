import AdminDifficultyLevelSelect from './AdminDifficultyLevelSelect';

function AdminPlanDifficultyLevelSelect(props) {
  return (
    <AdminDifficultyLevelSelect
      {...props}
      helperText={props.helperText || 'Optional. Leave blank when the plan difficulty is not fixed.'}
    />
  );
}

export default AdminPlanDifficultyLevelSelect;
