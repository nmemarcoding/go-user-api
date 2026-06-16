import Input from './Input';
import Select from './Select';

function HeightField({
  idPrefix,
  unit,
  value,
  feetValue,
  inchesValue,
  onUnitChange,
  onValueChange,
  onFeetChange,
  onInchesChange,
  valueError,
  unitError,
  feetError,
  inchesError,
}) {
  const isFeetInches = unit === 'ft_in';
  const heightLabel = unit === 'in' ? 'Height (inches)' : 'Height';
  const heightHelperText =
    unit === 'cm'
      ? 'Metric is shown first. Enter your height in centimeters.'
      : unit === 'in'
        ? 'Enter your height in inches.'
        : 'Enter feet and inches separately, like 5 ft 9 in. Inches can stay blank if you only know the feet.';

  return (
    <div className="space-y-4">
      <Select
        id={`${idPrefix}-unit`}
        name={`${idPrefix}_unit`}
        autoComplete="off"
        label="Height unit"
        value={unit}
        onChange={onUnitChange}
        error={unitError}
        helperText="Metric is shown first. Switch to feet/inches if that is how you measure height."
      >
        <option value="cm">cm</option>
        <option value="ft_in">ft/in</option>
        <option value="in">in</option>
      </Select>

      {isFeetInches ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            id={`${idPrefix}-feet`}
            name={`${idPrefix}_feet`}
            autoComplete="off"
            type="number"
            label="Feet"
            min="1"
            step="1"
            placeholder="5"
            value={feetValue}
            onChange={onFeetChange}
            error={valueError || feetError}
            helperText="Whole feet only."
          />
          <Input
            id={`${idPrefix}-inches`}
            name={`${idPrefix}_inches`}
            autoComplete="off"
            type="number"
            label="Inches"
            min="0"
            max="11"
            step="1"
            placeholder="9"
            value={inchesValue}
            onChange={onInchesChange}
            error={inchesError}
            helperText="Use 0 to 11 inches. Leave blank if there are no extra inches."
          />
        </div>
      ) : (
        <Input
          id={`${idPrefix}-value`}
          name={`${idPrefix}_value`}
          autoComplete="off"
          type="number"
          label={heightLabel}
          placeholder={unit === 'cm' ? '180' : '71'}
          value={value}
          onChange={onValueChange}
          error={valueError}
          helperText={heightHelperText}
        />
      )}
    </div>
  );
}

export default HeightField;
