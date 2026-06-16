import { useMemo, useState } from 'react';
import Calendar from 'react-calendar';
import Modal from '../modal/Modal';
import Button from '../ui/Button';
import 'react-calendar/dist/Calendar.css';

function AdminWorkoutCalendar({ dashboard, loading }) {
  const [selectedDate, setSelectedDate] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const getDateKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const workoutsByDate = useMemo(() => {
    const map = {};

    if (!dashboard) return map;

    // Add completed workouts
    if (dashboard.week_completed_workouts) {
      dashboard.week_completed_workouts.forEach((workout) => {
        const date = new Date(workout.completed_at);
        const dateKey = getDateKey(date);
        if (!map[dateKey]) {
          map[dateKey] = { completed: [], scheduled: [] };
        }
        map[dateKey].completed.push(workout);
      });
    }

    // Add scheduled workouts from plan (show for 2 weeks ahead)
    if (dashboard.current_plan?.schedule) {
      const now = new Date();
      now.setHours(0, 0, 0, 0);

      // Weekday mapping: weekday_number is 1-7 (Mon-Sun), getDay() is 0-6 (Sun-Sat)
      const getScheduleWeekday = (weekdayNumber) => {
        // weekday_number (SortOrder): 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat, 7=Sun
        // JS getDay(): 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
        return weekdayNumber === 7 ? 0 : weekdayNumber;
      };

      dashboard.current_plan.schedule.forEach((day) => {
        const scheduleWeekday = getScheduleWeekday(day.weekday_number);
        const currentDayOfWeek = now.getDay();

        // Calculate days until next occurrence of this weekday (include today if it matches)
        let daysUntil = scheduleWeekday - currentDayOfWeek;
        if (daysUntil < 0) {
          daysUntil += 7; // Get next week's occurrence
        }

        // Add this workout for the next 52 weeks (1 year - shows ongoing pattern until plan changes)
        for (let week = 0; week < 52; week++) {
          const workoutDate = new Date(now);
          workoutDate.setDate(workoutDate.getDate() + daysUntil + (week * 7));
          const dateKey = getDateKey(workoutDate);

          if (!map[dateKey]) {
            map[dateKey] = { completed: [], scheduled: [] };
          }
          map[dateKey].scheduled.push(day);
        }
      });
    }

    return map;
  }, [dashboard]);

  const tileContent = ({ date }) => {
    const dateKey = getDateKey(date);
    const dayData = workoutsByDate[dateKey];

    if (!dayData) return null;

    return (
      <div className="calendar-day-content">
        {dayData.completed.length > 0 && (
          <div className="calendar-day-indicator completed" title={`${dayData.completed.length} completed`}>
            ✓
          </div>
        )}
        {dayData.scheduled.length > 0 && (
          <div className="calendar-day-indicator scheduled" title={`${dayData.scheduled.length} scheduled`}>
            ◆
          </div>
        )}
      </div>
    );
  };

  const getTileClassName = ({ date }) => {
    const dateKey = getDateKey(date);
    const dayData = workoutsByDate[dateKey];

    if (!dayData) return '';

    let className = '';
    if (dayData.completed.length > 0) className += ' has-completed';
    if (dayData.scheduled.length > 0) className += ' has-scheduled';
    if (dayData.completed.length > 0 || dayData.scheduled.length > 0) className += ' clickable';
    return className;
  };

  const handleTileClick = (date) => {
    const dateKey = getDateKey(date);
    const dayData = workoutsByDate[dateKey];
    if (dayData && (dayData.completed.length > 0 || dayData.scheduled.length > 0)) {
      setSelectedDate(date);
      setModalOpen(true);
    }
  };

  if (loading) {
    return <div className="calendar-loading">Loading calendar...</div>;
  }

  const selectedDayData = selectedDate ? workoutsByDate[getDateKey(selectedDate)] : null;

  return (
    <>
      <style>{`
        .admin-calendar-wrapper .react-calendar {
          border: none;
          border-radius: 0.75rem;
          background: transparent;
          font-family: inherit;
          width: 100%;
        }
        .admin-calendar-wrapper .react-calendar__tile {
          padding: 0.5rem 0.25rem;
          background: #f8f9fa;
          border-radius: 0.375rem;
          margin: 0;
          min-height: 60px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          font-size: 0.875rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .admin-calendar-wrapper .react-calendar__month-view {
          gap: 0.25rem;
        }
        .admin-calendar-wrapper .react-calendar__tile:hover {
          background: #eff0f5;
          transform: translateY(-2px);
        }
        .admin-calendar-wrapper .react-calendar__tile.has-completed {
          background: rgba(34, 197, 94, 0.1);
          border: 2px solid rgba(34, 197, 94, 0.3);
        }
        .admin-calendar-wrapper .react-calendar__tile.has-scheduled {
          background: rgba(59, 130, 246, 0.1);
          border: 2px solid rgba(59, 130, 246, 0.3);
        }
        .admin-calendar-wrapper .react-calendar__tile.has-completed.has-scheduled {
          background: rgba(245, 158, 11, 0.1);
          border: 2px solid rgba(245, 158, 11, 0.3);
        }
        .admin-calendar-wrapper .react-calendar__tile--now {
          background: rgba(59, 130, 246, 0.2);
          font-weight: bold;
        }
        .admin-calendar-wrapper .react-calendar__month-view__weekdays {
          font-weight: 600;
          text-transform: uppercase;
          font-size: 0.625rem;
          letter-spacing: 0.05em;
          color: #666;
          padding: 0.5rem 0;
        }
        .admin-calendar-wrapper .react-calendar__navigation {
          margin-bottom: 0.75rem;
          display: flex;
          gap: 0.375rem;
          justify-content: space-between;
          align-items: center;
        }
        .admin-calendar-wrapper .react-calendar__navigation button {
          background: #3b82f6;
          color: white;
          border: none;
          border-radius: 0.375rem;
          padding: 0.375rem 0.75rem;
          cursor: pointer;
          font-weight: 600;
          font-size: 0.875rem;
          min-height: 44px;
          min-width: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
        }
        .admin-calendar-wrapper .react-calendar__navigation button:active {
          background: #2563eb;
          transform: scale(0.95);
        }
        .admin-calendar-wrapper .react-calendar__navigation__label {
          font-weight: bold;
          font-size: 1rem;
          color: #1f2937;
        }
        @media (max-width: 768px) {
          .admin-calendar-wrapper .react-calendar__tile {
            min-height: 55px;
            padding: 0.375rem 0.125rem;
            font-size: 0.75rem;
          }
          .admin-calendar-wrapper .react-calendar__navigation button {
            padding: 0.25rem 0.5rem;
            font-size: 0.75rem;
          }
        }
        @media (max-width: 480px) {
          .admin-calendar-wrapper .react-calendar__tile {
            min-height: 50px;
            padding: 0.25rem;
            margin: 0;
          }
          .admin-calendar-wrapper .react-calendar__month-view__weekdays {
            font-size: 0.55rem;
            padding: 0.25rem 0;
          }
          .admin-calendar-wrapper .react-calendar__navigation button {
            padding: 0.25rem 0.375rem;
            font-size: 0.65rem;
          }
        }
      `}</style>
      <div className="admin-calendar-wrapper px-0 py-2 sm:px-2 md:px-4 overflow-x-auto -webkit-overflow-scrolling-touch">
        <Calendar
          tileContent={tileContent}
          tileClassName={getTileClassName}
          calendarType="iso8601"
          onClickDay={handleTileClick}
        />
        <div className="flex flex-wrap justify-center gap-3 sm:gap-4 md:gap-8 mt-4 sm:mt-6 p-3 sm:p-4 bg-gray-100 rounded-md">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-800">
            <span className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">✓</span>
            <span>Completed</span>
          </div>
          <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-800">
            <span className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">◆</span>
            <span>Scheduled</span>
          </div>
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={selectedDate ? selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) : 'Workouts'}
        footer={
          <div className="w-full">
            <Button variant="secondary" onClick={() => setModalOpen(false)} className="w-full">
              Close
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-6">
          {selectedDayData?.completed?.length > 0 && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-gray-900 text-lg">Completed</h3>
                <span className="bg-green-100 text-green-800 text-xs font-semibold px-3 py-1 rounded-full">
                  {selectedDayData.completed.length} {selectedDayData.completed.length === 1 ? 'workout' : 'workouts'}
                </span>
              </div>
              <div className="flex flex-col gap-3">
                {selectedDayData.completed.map((workout, idx) => (
                  <div key={idx} className="rounded-2xl bg-gradient-to-br from-green-50 to-green-100/50 border border-green-200 p-4 sm:p-5 space-y-2">
                    <div className="flex items-start justify-between">
                      <p className="font-bold text-gray-900 text-base sm:text-lg flex-1">{workout.name}</p>
                      <span className="bg-green-500 text-white text-sm font-semibold px-2 py-1 rounded-lg ml-2 flex-shrink-0">✓</span>
                    </div>
                    <div className="space-y-1 text-sm">
                      <p className="text-gray-600"><span className="font-semibold">Day:</span> {workout.day_scheduled}</p>
                      <p className="text-gray-600"><span className="font-semibold">Time:</span> {new Date(workout.completed_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                      <p className="text-green-700 font-semibold"><span className="font-semibold">Duration:</span> {Math.round(workout.duration_seconds / 60)} minutes</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {selectedDayData?.scheduled?.length > 0 && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-gray-900 text-lg">Scheduled</h3>
                <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-3 py-1 rounded-full">
                  {selectedDayData.scheduled.length} {selectedDayData.scheduled.length === 1 ? 'workout' : 'workouts'}
                </span>
              </div>
              <div className="flex flex-col gap-3">
                {selectedDayData.scheduled.map((day, idx) => (
                  <div key={idx} className="rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100/50 border border-blue-200 p-4 sm:p-5 space-y-2">
                    <div className="flex items-start justify-between">
                      <p className="font-bold text-gray-900 text-base sm:text-lg flex-1">{day.title}</p>
                      <span className="bg-blue-500 text-white text-sm font-semibold px-2 py-1 rounded-lg ml-2 flex-shrink-0">◆</span>
                    </div>
                    <p className="text-gray-600 text-sm"><span className="font-semibold">Day:</span> {day.weekday}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!selectedDayData?.completed?.length && !selectedDayData?.scheduled?.length && (
            <div className="text-center py-8">
              <p className="text-gray-500 text-lg">No workouts for this day</p>
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}

export default AdminWorkoutCalendar;
