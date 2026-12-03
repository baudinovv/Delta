export type ExerciseTarget = { exercise: string; sets: number; reps: number };
export type ProgramDay = { name: string; ru: string; exercises: ExerciseTarget[] };
export type Program = { name: string; description: string; ru: string; days: ProgramDay[] };
const day = (name: string, ru: string, exercises: [string, number, number][]): ProgramDay => ({
  name, ru, exercises: exercises.map(([exercise, sets, reps]) => ({ exercise, sets, reps })),
});
export const programs: Program[] = [
  { name: 'Full Body', description: 'Beginner · 3 days/week · rest between sessions', ru: 'Новичок · 3 раза в неделю · день отдыха между тренировками', days: [
    day('Day A', 'День A', [['Squat', 3, 10], ['Bench Press', 3, 10], ['Seated Row', 3, 10], ['Dumbbell Shoulder Press', 2, 12]]),
    day('Day B', 'День B', [['Leg Press', 3, 10], ['Lat Pulldown', 3, 10], ['Dumbbell Bench Press', 3, 10], ['Leg Curl', 2, 12]]),
    day('Day C', 'День C', [['Squat', 3, 10], ['Bench Press', 3, 10], ['Seated Row', 3, 10], ['Calf Raise', 2, 12]]),
  ] },
  { name: 'Push / Pull / Legs', description: '3 days/week · separate muscle groups', ru: '3 раза в неделю · отдельные группы мышц', days: [
    day('Push', 'Жим', [['Bench Press', 3, 10], ['Dumbbell Shoulder Press', 3, 10], ['Lateral Raise', 2, 12], ['Triceps Pushdown', 2, 12]]),
    day('Pull', 'Тяга', [['Lat Pulldown', 3, 10], ['Seated Row', 3, 10], ['Face Pull', 2, 12], ['Biceps Curl', 2, 12]]),
    day('Legs', 'Ноги', [['Squat', 3, 10], ['Leg Press', 2, 10], ['Leg Curl', 2, 12], ['Calf Raise', 2, 12]]),
  ] },
];
