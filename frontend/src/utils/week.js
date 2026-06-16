// Returns the Sunday→Saturday date range (as YYYY-MM-DD strings) for the week
// containing `now`. Used to query workouts completed during the current week.
export const getCurrentWeekRange = (now = new Date()) => {
  const start = new Date(now);
  const day = start.getDay();
  start.setDate(start.getDate() - day);
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(end.getDate() + 6);

  const toDateString = (value) => {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const date = String(value.getDate()).padStart(2, '0');
    return `${year}-${month}-${date}`;
  };

  return {
    startDate: toDateString(start),
    endDate: toDateString(end),
  };
};
