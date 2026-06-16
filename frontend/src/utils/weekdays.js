export const WEEKDAY_OPTIONS = [
  { id: 1, code: 'mon', shortLabel: 'Mon', label: 'Monday' },
  { id: 2, code: 'tue', shortLabel: 'Tue', label: 'Tuesday' },
  { id: 3, code: 'wed', shortLabel: 'Wed', label: 'Wednesday' },
  { id: 4, code: 'thu', shortLabel: 'Thu', label: 'Thursday' },
  { id: 5, code: 'fri', shortLabel: 'Fri', label: 'Friday' },
  { id: 6, code: 'sat', shortLabel: 'Sat', label: 'Saturday' },
  { id: 7, code: 'sun', shortLabel: 'Sun', label: 'Sunday' },
];

export const getWeekdayOptionById = (weekdayId) =>
  WEEKDAY_OPTIONS.find((weekday) => weekday.id === Number(weekdayId)) || null;

export const getWeekdayShortLabel = (weekdayId) => {
  const weekday = getWeekdayOptionById(weekdayId);
  return weekday ? weekday.shortLabel : `Day ${weekdayId}`;
};

