import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import useAdminStore from '../../store/adminStore';
import RemoteImage from '../ui/RemoteImage';

const MUSCLE_COLOR_MAP = {
  CHEST: { bg: 'bg-navy', text: 'text-white' },
  BACK: { bg: 'bg-brand-400', text: 'text-navy' },
  LEGS: { bg: 'bg-[#3A4D6A]', text: 'text-white' },
  SHOULDERS: { bg: 'bg-[#009CA6]', text: 'text-white' },
  ARMS: { bg: 'bg-violet-600', text: 'text-white' },
  ABS: { bg: 'bg-[#FF6A00]', text: 'text-white' },
  CARDIO: { bg: 'bg-[#009CA6]', text: 'text-white' },
  QUADS: { bg: 'bg-[#3B82F6]', text: 'text-white' },
  OBLIQUES: { bg: 'bg-[#8B5CF6]', text: 'text-white' },
  BICEPS: { bg: 'bg-violet-600', text: 'text-white' },
  ADDUCTORS: { bg: 'bg-[#06B6D4]', text: 'text-white' },
  TRAPS_NECK: { bg: 'bg-[#F59E0B]', text: 'text-white' },
  TRICEPS: { bg: 'bg-violet-600', text: 'text-white' },
  ABDUCTORS: { bg: 'bg-[#14B8A6]', text: 'text-white' },
  HAMSTRINGS: { bg: 'bg-[#D946EF]', text: 'text-white' },
  LOWER_BACK: { bg: 'bg-[#F97316]', text: 'text-white' },
  LATS: { bg: 'bg-[#0EA5E9]', text: 'text-white' },
  GLUTES: { bg: 'bg-[#84CC16]', text: 'text-black' },
};

function ExerciseThumb({ exercise }) {
  const muscleCode = exercise?.primary_muscle_group?.code || 'BACK';
  const colors = MUSCLE_COLOR_MAP[muscleCode] || { bg: 'bg-brand-400', text: 'text-navy' };

  if (exercise?.thumbnail?.url) {
    return (
      <div className="w-[52px] h-[52px] shrink-0 rounded-2xl overflow-hidden bg-white border border-border">
        <RemoteImage src={exercise.thumbnail.url} alt="" className="w-full h-full object-cover" />
      </div>
    );
  }

  return (
    <div className={`w-[52px] h-[52px] shrink-0 rounded-2xl ${colors.bg} flex items-center justify-center overflow-hidden`}>
      <svg viewBox="0 0 32 32" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" className={colors.text}>
        <path d="M4 13v6M9 10v12M23 10v12M28 13v6M9 16h14" />
      </svg>
    </div>
  );
}

function CheckBubble() {
  return (
    <div className="shrink-0 self-center w-6 h-6 rounded-full bg-brand-400 flex items-center justify-center">
      <svg viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="#0B1D3A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 8l3.5 3.5L13 4.5" />
      </svg>
    </div>
  );
}

function AdminExercisePickerModal({
  isOpen,
  exercises = [],
  onClose,
  onSelect,
  loading = false,
  selectedExerciseIds = [],
  currentExerciseCount = 0,
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [muscleGroup, setMuscleGroup] = useState('All muscle groups');
  const [equipmentType, setEquipmentType] = useState('All equipment');
  const [localSelectedIds, setLocalSelectedIds] = useState([]);

  const muscleGroups = useAdminStore((state) => state.muscleGroups);
  const equipmentTypes = useAdminStore((state) => state.equipmentTypes);
  const fetchExerciseReferenceData = useAdminStore((state) => state.fetchExerciseReferenceData);

  useEffect(() => {
    if (isOpen) {
      fetchExerciseReferenceData().catch(() => null);
    }
  }, [fetchExerciseReferenceData, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setSearchTerm('');
      setMuscleGroup('All muscle groups');
      setEquipmentType('All equipment');
      setLocalSelectedIds([]);
    }
  }, [isOpen]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const filteredExercises = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return exercises.filter((exercise) => {
      const matchesSearch = !term || exercise.name?.toLowerCase().includes(term) || exercise.slug?.toLowerCase().includes(term);
      const matchesMuscle = muscleGroup === 'All muscle groups' || (exercise.primary_muscle_group?.name === muscleGroup);
      const matchesEquipment =
        equipmentType === 'All equipment' ||
        String(exercise.equipment_type_id || '') === String(equipmentType);
      return matchesSearch && matchesMuscle && matchesEquipment;
    });
  }, [equipmentType, exercises, muscleGroup, searchTerm]);

  const handleToggleSelect = (exerciseId) => {
    setLocalSelectedIds((prev) => {
      if (prev.includes(exerciseId)) {
        return prev.filter((id) => id !== exerciseId);
      }
      return [...prev, exerciseId];
    });
  };

  const handleAddSelected = async () => {
    const selectedExercises = exercises.filter((ex) => localSelectedIds.includes(ex.id));
    for (let i = 0; i < selectedExercises.length; i++) {
      const exercise = selectedExercises[i];
      const orderIndex = currentExerciseCount + i + 1;
      try {
        await onSelect?.(exercise, orderIndex);
        if (i < selectedExercises.length - 1) {
          await new Promise((resolve) => setTimeout(resolve, 300));
        }
      } catch (error) {
        console.error('Failed to add exercise:', error);
      }
    }
    setLocalSelectedIds([]);
    onClose();
  };

  if (!isOpen) return null;

  const muscleGroupOptions = ['All muscle groups', ...muscleGroups.map(g => g.name)];
  const equipmentTypeOptions = [{ value: 'All equipment', label: 'All equipment' }, ...equipmentTypes.map((e) => ({ value: String(e.id), label: e.name }))];

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center px-3 sm:px-6 bg-navy/55 backdrop-blur-sm animate-fadeIn" onClick={onClose}>
      <div
        className="flex flex-col w-full sm:max-w-[660px] bg-white overflow-hidden shadow-modal mb-3 sm:mb-0 rounded-[28px] rounded-b-[20px] sm:rounded-[28px] animate-slideUp sm:animate-fadeScale"
        style={{ height: '86dvh', maxHeight: '86dvh' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle — mobile only */}
        <div className="sm:hidden mx-auto mt-3 mb-0 w-9 h-1 rounded-full bg-border shrink-0" />

        {/* Header */}
        <div className="px-5 sm:px-7 pt-4 sm:pt-6 pb-3 sm:pb-4 shrink-0">
          <h2 className="font-display text-xl sm:text-2xl font-black tracking-tight text-text-primary">
            Add exercise
          </h2>
          <p className="mt-1 text-sm text-text-secondary leading-snug">
            Search and select exercises to add to this day.
          </p>
        </div>

        {/* Filters */}
        <div className="px-5 sm:px-7 pb-3 sm:pb-4 shrink-0 grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
          {/* Search */}
          <div className="col-span-2 sm:col-span-1 flex flex-col gap-1">
            <label className="text-[11px] sm:text-xs font-bold text-text-primary">Search</label>
            <div className="relative">
              <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round">
                <circle cx="8" cy="8" r="5" />
                <path d="M18 18l-5-5" />
              </svg>
              <input
                type="search"
                placeholder="Search exercises"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full h-12 rounded-xl border-[1.5px] border-border bg-white pl-9 pr-3 text-base font-medium text-text-primary placeholder:text-text-muted outline-none transition-all duration-150 focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
              />
            </div>
          </div>

          {/* Muscle Group */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] sm:text-xs font-bold text-text-primary">Muscle group</label>
            <div className="relative">
              <select
                value={muscleGroup}
                onChange={(e) => setMuscleGroup(e.target.value)}
                className={`block w-full h-12 rounded-xl border-[1.5px] bg-white pl-3 pr-8 text-base font-medium text-text-primary outline-none transition-all duration-150 cursor-pointer ${
                  muscleGroup !== 'All muscle groups'
                    ? 'border-brand-500 bg-brand-50 focus:ring-2 focus:ring-brand-200'
                    : 'border-border focus:border-brand-500 focus:ring-2 focus:ring-brand-200'
                }`}
              >
                {muscleGroupOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
                <svg viewBox="0 0 10 6" width="10" height="6" fill="none">
                  <path d="M1 1l4 4 4-4" stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
          </div>

          {/* Equipment */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] sm:text-xs font-bold text-text-primary">Equipment</label>
            <div className="relative">
              <select
                value={equipmentType}
                onChange={(e) => setEquipmentType(e.target.value)}
                className={`block w-full h-12 rounded-xl border-[1.5px] bg-white pl-3 pr-8 text-base font-medium text-text-primary outline-none transition-all duration-150 cursor-pointer ${
                  equipmentType !== 'All equipment'
                    ? 'border-brand-500 bg-brand-50 focus:ring-2 focus:ring-brand-200'
                    : 'border-border focus:border-brand-500 focus:ring-2 focus:ring-brand-200'
                }`}
              >
                {equipmentTypeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
                <svg viewBox="0 0 10 6" width="10" height="6" fill="none">
                  <path d="M1 1l4 4 4-4" stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="mx-5 sm:mx-7 border-t border-border shrink-0" />

        {/* List meta row */}
        <div className="px-5 sm:px-7 pt-2.5 pb-0 shrink-0 flex items-center justify-between">
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-text-muted">
            {filteredExercises.length} exercise{filteredExercises.length !== 1 ? 's' : ''}
          </span>
          {localSelectedIds.length > 0 && (
            <span className="text-[10px] font-black uppercase tracking-[0.16em] text-brand-600">
              {localSelectedIds.length} selected
            </span>
          )}
        </div>

        {/* Exercise list */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-7 pt-2.5 pb-3 flex flex-col gap-2.5 overscroll-contain" style={{ WebkitOverflowScrolling: 'touch' }}>
          {loading && <div className="text-sm text-text-muted">Loading exercises...</div>}
          {!loading && filteredExercises.length === 0 && (
            <div className="rounded-2xl bg-surface-muted px-4 py-5 text-center text-sm text-text-secondary">
              No exercises match the current filters.
            </div>
          )}

          {filteredExercises.map((exercise) => {
            const isSelected = localSelectedIds.includes(exercise.id);
            const isAdded = selectedExerciseIds.includes(exercise.id);
            return (
              <div
                key={exercise.id}
                onClick={() => !isAdded && handleToggleSelect(exercise.id)}
                role="checkbox"
                aria-checked={isSelected}
                tabIndex={isAdded ? -1 : 0}
                onKeyDown={(e) => e.key === ' ' && !isAdded && handleToggleSelect(exercise.id)}
                className={`flex items-start gap-3.5 rounded-[18px] border-[1.5px] p-3.5 cursor-pointer transition-all duration-150 ${
                  isSelected
                    ? 'border-brand-500 bg-brand-50'
                    : isAdded
                    ? 'border-border bg-surface-muted opacity-55 cursor-default'
                    : 'border-border bg-[#F9FAFB] hover:border-brand-300 hover:-translate-y-px active:scale-[0.99]'
                }`}
              >
                <ExerciseThumb exercise={exercise} />

                <div className="flex-1 min-w-0">
                  <p className="text-[15px] font-bold text-text-primary leading-tight">{exercise.name}</p>
                  <p className="mt-1 text-xs text-text-secondary">{exercise.slug}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="inline-block rounded-full bg-surface-muted px-2.5 py-0.5 text-[10px] font-black uppercase tracking-[0.16em] text-text-muted">
                      {exercise.primary_muscle_group?.name || 'Any'}
                    </span>
                    <span className="inline-block rounded-full bg-surface-muted px-2.5 py-0.5 text-[10px] font-black uppercase tracking-[0.16em] text-text-muted">
                      {exercise.equipment_type?.name || exercise.equipment_type_name || 'Any equipment'}
                    </span>
                  </div>
                </div>

                {isAdded && <span className="shrink-0 self-center text-xs font-bold text-text-muted">Added</span>}
                {isSelected && !isAdded && <CheckBubble />}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="shrink-0 border-t border-border px-5 sm:px-7 pt-3.5 pb-3 sm:pb-3 flex gap-2.5 max-[400px]:flex-col-reverse justify-end" style={{ paddingBottom: `max(${12}px, env(safe-area-inset-bottom))` }}>
          <button
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-full border-[1.5px] border-border bg-white px-6 py-3 min-h-[48px] text-sm font-bold text-text-primary transition-all duration-150 hover:bg-surface-muted active:scale-[0.97] max-[400px]:w-full"
          >
            Cancel
          </button>
          <button
            disabled={localSelectedIds.length === 0}
            onClick={handleAddSelected}
            className="inline-flex items-center justify-center rounded-full bg-brand-400 px-6 py-3 min-h-[48px] text-sm font-bold text-navy shadow-[0_4px_16px_rgba(255,194,32,0.35)] transition-all duration-150 hover:bg-brand-600 active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:hover:bg-brand-400 max-[400px]:w-full gap-2"
          >
            Add Selected
            {localSelectedIds.length > 0 && (
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-navy/15 text-[11px] font-black">
                {localSelectedIds.length}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default AdminExercisePickerModal;
