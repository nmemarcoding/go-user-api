export const programImages = [
  {
    title: 'Get In Shape',
    accent: '#b8ff00',
    image:
      'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Get Lean',
    accent: '#16e0d5',
    image:
      'https://images.unsplash.com/photo-1532384748853-8f54a8f476e2?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Build Strength',
    accent: '#ff4d61',
    image:
      'https://images.unsplash.com/photo-1598971639058-fab3c3109a00?auto=format&fit=crop&w=900&q=80',
  },
];

export const exerciseLibrary = [
  'Seated Dumbbell Overhead Press',
  'Seated Dumbbell Overhead Press, Single Arm',
  'Standing Dumbbell Overhead Press',
  'Seated Dumbbell Overhead Press, Neutral Grip',
  'Standing Dumbbell Overhead Press, Single Arm',
  'Arnold Dumbbell Press',
].map((name, index) => ({
  id: index + 1,
  name,
  image:
    index % 2 === 0
      ? 'https://images.unsplash.com/photo-1534367610401-9f5ed68180aa?auto=format&fit=crop&w=500&q=80'
      : 'https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=500&q=80',
}));

export const customWorkouts = [
  { title: 'Most Pump Ever', days: '1D' },
  { title: 'Back and Bic', days: '1D' },
  { title: 'Leg And Tri', days: '1D' },
  { title: 'My custom workout 1', days: '2D' },
];

export const workoutExercises = [
  ['Wide Grip Lat Pulldown', '3 sets x 15 reps'],
  ['Standing Cable Pullover Bar', '3 sets x 15 reps'],
  ['Overhand Grip Plate Loaded Lat Pulldown', '4 sets x 12 reps'],
  ['Seated Cable Row, Neutral Grip', '4 sets x 12 reps'],
  ['Underhand Grip Plate Loaded Lat Pulldown', '3 sets x 12 reps'],
  ['Plate Loaded Chest Supported Row Machine, Neutral Grip, Narrow', '4 sets x 12 reps'],
  ['Standing Cable Pullover Bar', '3 sets x 15 reps'],
].map(([name, prescription], index) => ({
  id: index + 1,
  name,
  prescription,
  image:
    index % 2 === 0
      ? 'https://images.unsplash.com/photo-1597452485669-2c7bb5fef90d?auto=format&fit=crop&w=300&q=80'
      : 'https://images.unsplash.com/photo-1574680178050-55c6a6a96e0a?auto=format&fit=crop&w=300&q=80',
}));
