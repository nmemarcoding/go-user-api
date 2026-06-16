import Modal from '../modal/Modal';
import Button from '../ui/Button';

// Read-only modal showing a single completed workout's summary, exercises and
// sets for the admin user-detail view. Purely presentational.
function AdminWorkoutDetailsModal({ isOpen, onClose, loading, details }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={details?.name || details?.workout?.name || 'Workout Details'}
      footer={
        <div className="w-full">
          <Button variant="secondary" onClick={onClose} className="w-full">
            Close
          </Button>
        </div>
      }
    >
      {loading ? (
        <div className="py-8 text-center">
          <p className="text-gray-500">Loading workout details...</p>
        </div>
      ) : details ? (
        <div className="flex flex-col gap-6">
          {/* Workout Summary */}
          <div className="rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100/50 border border-blue-200 p-4 sm:p-5 space-y-3">
            <div>
              <p className="text-xs font-semibold text-blue-600 uppercase">Duration</p>
              <p className="text-lg font-bold text-gray-900 mt-1">
                {(details.duration_seconds || details.workout?.duration_seconds) ? Math.round((details.duration_seconds || details.workout?.duration_seconds) / 60) : 0} minutes
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-blue-600 uppercase">Status</p>
              <p className="text-lg font-bold text-gray-900 mt-1 capitalize">{details.status || details.workout?.status || 'Unknown'}</p>
            </div>
            {(details.notes || details.workout?.notes) && (
              <div>
                <p className="text-xs font-semibold text-blue-600 uppercase">Notes</p>
                <p className="text-base text-gray-700 mt-1">{details.notes || details.workout?.notes}</p>
              </div>
            )}
          </div>

          {/* Exercises */}
          {details.exercises && details.exercises.length > 0 && (
            <div className="flex flex-col gap-3">
              <h3 className="font-bold text-gray-900 text-lg">Exercises ({details.exercises.length})</h3>
              {details.exercises.map((exercise, exIdx) => (
                <div key={exIdx} className="rounded-2xl bg-purple-50 border border-purple-200 p-4 sm:p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-bold text-gray-900 text-base sm:text-lg">
                        {exercise.exercise?.name || exercise.exercise_name_snapshot || exercise.name || `Exercise ${exIdx + 1}`}
                      </p>
                      {exercise.notes && <p className="text-xs text-gray-600 mt-2">{exercise.notes}</p>}
                    </div>
                  </div>

                  {/* Sets */}
                  {exercise.sets && exercise.sets.length > 0 ? (
                    <div className="space-y-2 border-t border-purple-200 pt-3">
                      <p className="text-xs font-semibold text-purple-600 uppercase">{exercise.sets.length} Sets</p>
                      {exercise.sets.map((set, setIdx) => {
                        const isSetCompleted = details?.is_completed || set.is_completed;
                        const weight = set.actual_weight_value ?? set.target_weight_value ?? '-';
                        const weightUnit = set.actual_weight_unit || set.target_weight_unit || 'lb';

                        return (
                          <div key={setIdx} className="bg-white rounded-lg p-3 space-y-2 text-sm">
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                              <div>
                                <p className="text-xs text-gray-500">Set</p>
                                <p className="font-semibold text-gray-900">{set.set_number || setIdx + 1}</p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-500">Reps</p>
                                <p className="font-semibold text-gray-900">{set.actual_reps ?? set.target_reps_min ?? '-'}</p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-500">Weight</p>
                                <p className="font-semibold text-gray-900">{weight} {weight !== '-' ? weightUnit : ''}</p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-500">Status</p>
                                <p className="font-semibold text-gray-900">{isSetCompleted ? '✓ Done' : '○ Pending'}</p>
                              </div>
                            </div>
                            {set.notes && (
                              <div className="border-t border-gray-200 pt-2">
                                <p className="text-xs text-gray-500">Notes</p>
                                <p className="text-gray-700 text-xs">{set.notes}</p>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">No sets recorded</p>
                  )}
                </div>
              ))}
            </div>
          )}

          {!details.exercises || (details.exercises.length === 0 && (
            <div className="rounded-lg bg-gray-50 border border-gray-200 p-4 text-center">
              <p className="text-gray-500">No exercises recorded for this workout</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-8 text-center">
          <p className="text-gray-500">No workout data available</p>
        </div>
      )}
    </Modal>
  );
}

export default AdminWorkoutDetailsModal;
