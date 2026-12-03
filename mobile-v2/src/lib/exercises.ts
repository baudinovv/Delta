import type { ImageSourcePropType } from 'react-native';

export type Category = 'legs' | 'chest' | 'back' | 'shoulders' | 'arms' | 'core';
export type Equipment = 'barbell' | 'dumbbell' | 'machine' | 'bodyweight' | 'bar';
export type Muscle =
  | 'quads' | 'glutes' | 'hamstrings' | 'calves' | 'chest' | 'lats' | 'upperBack' | 'lowerBack'
  | 'shoulders' | 'biceps' | 'triceps' | 'forearms' | 'core' | 'traps';

type Text2 = { ru: string[]; en: string[] };

export type LibraryExercise = {
  id: string;
  /** Canonical English name: the same string is saved with the sets, so history and stats match. */
  name: string;
  category: Category;
  equipment: Equipment;
  primary: Muscle[];
  secondary: Muscle[];
  image: ImageSourcePropType;
  steps: Text2;
  mistakes: Text2;
};

export const CATEGORIES: Category[] = ['legs', 'chest', 'back', 'shoulders', 'arms', 'core'];

export const EXERCISES: LibraryExercise[] = [
  {
    id: 'squat',
    name: 'Squat',
    category: 'legs',
    equipment: 'barbell',
    primary: ['quads', 'glutes'],
    secondary: ['hamstrings', 'lowerBack', 'core'],
    image: require('../../assets/exercises/squat.png'),
    steps: {
      ru: [
        'Положи штангу на верх трапеций, а не на шею. Ноги чуть шире плеч, носки слегка в стороны.',
        'Вдохни, напряги пресс и держи спину прямой.',
        'Опускайся, отводя таз назад, колени идут по линии носков. Иди вниз до параллели бёдер с полом или чуть ниже.',
        'Вставай, упираясь в середину стопы, и выдохни в верхней точке.',
      ],
      en: [
        'Rest the bar on your upper traps, not on your neck. Feet slightly wider than shoulders, toes a little out.',
        'Breathe in, brace your abs and keep your back straight.',
        'Sit back and down, knees tracking over your toes, until thighs are parallel to the floor or a bit lower.',
        'Drive up through the middle of your foot and breathe out at the top.',
      ],
    },
    mistakes: {
      ru: ['Колени заваливаются внутрь', 'Пятки отрываются от пола', 'Округляется поясница внизу', 'Слишком малая глубина'],
      en: ['Knees cave in', 'Heels come off the floor', 'Lower back rounds at the bottom', 'Not deep enough'],
    },
  },
  {
    id: 'bench-press',
    name: 'Bench Press',
    category: 'chest',
    equipment: 'barbell',
    primary: ['chest'],
    secondary: ['shoulders', 'triceps'],
    image: require('../../assets/exercises/bench-press.png'),
    steps: {
      ru: [
        'Ляг на скамью, сведи и прижми лопатки, стопы упри в пол.',
        'Хват чуть шире плеч. Сними штангу со стоек на прямых руках.',
        'Опусти штангу к нижней части груди, локти под углом около 45-75° к корпусу.',
        'Выжми штангу вверх, не отрывая таз и лопатки от скамьи.',
      ],
      en: [
        'Lie on the bench, pull your shoulder blades together and down, feet flat on the floor.',
        'Grip slightly wider than shoulders. Unrack the bar with straight arms.',
        'Lower the bar to your lower chest, elbows about 45-75° from your body.',
        'Press up without lifting your hips or shoulder blades off the bench.',
      ],
    },
    mistakes: {
      ru: ['Таз отрывается от скамьи', 'Локти разведены строго в стороны', 'Штанга отбивается от груди', 'Запястья загнуты назад'],
      en: ['Hips lift off the bench', 'Elbows flared straight out', 'Bouncing the bar off the chest', 'Wrists bent back'],
    },
  },
  {
    id: 'deadlift',
    name: 'Deadlift',
    category: 'back',
    equipment: 'barbell',
    primary: ['glutes', 'hamstrings', 'lowerBack'],
    secondary: ['traps', 'forearms', 'quads', 'core'],
    image: require('../../assets/exercises/deadlift.png'),
    steps: {
      ru: [
        'Стопы на ширине таза, штанга над серединой стопы.',
        'Наклонись и возьмись за гриф чуть шире голеней. Плечи над грифом, спина прямая.',
        'Вдохни, напряги корпус и тяни штангу вдоль ног, выпрямляя колени и таз одновременно.',
        'Наверху встань прямо, без прогиба в пояснице. Опускай штангу тем же путём.',
      ],
      en: [
        'Feet hip-width apart, bar over the middle of your foot.',
        'Hinge down and grip the bar just outside your shins. Shoulders over the bar, back straight.',
        'Breathe in, brace and pull the bar along your legs, straightening knees and hips together.',
        'Stand tall at the top without leaning back. Lower the bar along the same path.',
      ],
    },
    mistakes: {
      ru: ['Округляется спина', 'Штанга уходит от ног', 'Рывок с пола без напряжения корпуса', 'Прогиб в пояснице наверху'],
      en: ['Back rounds', 'Bar drifts away from your legs', 'Jerking the bar off the floor', 'Leaning back at the top'],
    },
  },
  {
    id: 'overhead-press',
    name: 'Overhead Press',
    category: 'shoulders',
    equipment: 'barbell',
    primary: ['shoulders'],
    secondary: ['triceps', 'traps', 'core'],
    image: require('../../assets/exercises/overhead-press.png'),
    steps: {
      ru: [
        'Штанга лежит на верху груди и передних дельтах. Хват чуть шире плеч, локти чуть впереди грифа.',
        'Напряги ягодицы и пресс, ноги на ширине плеч.',
        'Выжимай штангу вверх, слегка убрав голову назад, и заведи гриф над макушкой.',
        'Зафиксируй руки наверху и под контролем опусти штангу на грудь.',
      ],
      en: [
        'The bar rests on your upper chest and front delts. Grip just wider than shoulders, elbows slightly in front of the bar.',
        'Squeeze your glutes and abs, feet shoulder-width apart.',
        'Press the bar up, moving your head back a little, and finish with the bar over the top of your head.',
        'Lock out at the top, then lower the bar to your chest under control.',
      ],
    },
    mistakes: {
      ru: ['Прогиб в пояснице', 'Выжимание с помощью ног', 'Локти слишком широко', 'Штанга уходит вперёд'],
      en: ['Arching the lower back', 'Pushing with the legs', 'Elbows too wide', 'Bar drifting forward'],
    },
  },
  {
    id: 'barbell-row',
    name: 'Barbell Row',
    category: 'back',
    equipment: 'barbell',
    primary: ['lats', 'upperBack'],
    secondary: ['biceps', 'lowerBack', 'shoulders'],
    image: require('../../assets/exercises/barbell-row.png'),
    steps: {
      ru: [
        'Ноги на ширине плеч, колени слегка согнуты, корпус наклонён примерно на 45°, спина ровная.',
        'Возьми штангу хватом чуть шире плеч, руки прямые.',
        'Тяни штангу к низу живота, сводя лопатки. Локти идут назад вдоль корпуса.',
        'Медленно опусти штангу, не меняя наклон корпуса.',
      ],
      en: [
        'Feet shoulder-width apart, knees slightly bent, torso leaning about 45°, back flat.',
        'Grip the bar a little wider than shoulders with straight arms.',
        'Pull the bar to your lower belly, squeezing your shoulder blades. Elbows travel back along your body.',
        'Lower the bar slowly without changing your torso angle.',
      ],
    },
    mistakes: {
      ru: ['Раскачивание корпусом', 'Округление спины', 'Тяга к груди вместо живота'],
      en: ['Swinging the torso', 'Rounding the back', 'Pulling to the chest instead of the belly'],
    },
  },
  {
    id: 'seated-row',
    name: 'Seated Row',
    category: 'back',
    equipment: 'machine',
    primary: ['lats', 'upperBack'],
    secondary: ['biceps', 'shoulders'],
    image: require('../../assets/exercises/seated-row.png'),
    steps: {
      ru: [
        'Сядь, упри стопы в платформу, колени слегка согнуты, спина ровная.',
        'Возьми рукоять прямыми руками, плечи опущены.',
        'Тяни рукоять к животу, сводя лопатки. Корпус почти неподвижен.',
        'Плавно верни рукоять, контролируя вес.',
      ],
      en: [
        'Sit with your feet on the platform, knees slightly bent, back straight.',
        'Take the handle with straight arms, shoulders down.',
        'Pull the handle to your belly, squeezing your shoulder blades. Keep your torso almost still.',
        'Let the handle return smoothly, controlling the weight.',
      ],
    },
    mistakes: {
      ru: ['Сильное откидывание назад', 'Плечи подняты к ушам', 'Рывок без контроля на возврате'],
      en: ['Leaning far back', 'Shoulders shrugged up', 'Letting the weight yank you forward'],
    },
  },
  {
    id: 'lat-pulldown',
    name: 'Lat Pulldown',
    category: 'back',
    equipment: 'machine',
    primary: ['lats'],
    secondary: ['biceps', 'upperBack', 'shoulders'],
    image: require('../../assets/exercises/lat-pulldown.png'),
    steps: {
      ru: [
        'Зафиксируй бёдра под валиками. Хват шире плеч, корпус слегка откинут назад.',
        'Опусти плечи вниз и начни движение лопатками.',
        'Тяни рукоять к верху груди, локти направляй вниз и чуть назад.',
        'Плавно верни рукоять вверх до полностью прямых рук.',
      ],
      en: [
        'Lock your thighs under the pads. Grip wider than shoulders and lean back slightly.',
        'Pull your shoulders down and start the move with your shoulder blades.',
        'Pull the bar to your upper chest, driving your elbows down and a little back.',
        'Return the bar smoothly until your arms are fully straight.',
      ],
    },
    mistakes: {
      ru: ['Тяга за голову', 'Раскачивание корпусом', 'Тяга только руками без работы спины'],
      en: ['Pulling behind the head', 'Swinging the torso', 'Pulling with the arms only'],
    },
  },
  {
    id: 'pull-up',
    name: 'Pull-up',
    category: 'back',
    equipment: 'bar',
    primary: ['lats'],
    secondary: ['biceps', 'upperBack', 'forearms', 'core'],
    image: require('../../assets/exercises/pull-up.png'),
    steps: {
      ru: [
        'Хват чуть шире плеч. Повисни на прямых руках, плечи не тяни к ушам.',
        'Напряги пресс и ягодицы, согни ноги.',
        'Подтянись, ведя локти вниз к рёбрам, пока подбородок не окажется над перекладиной.',
        'Опустись медленно (2-3 секунды) до полностью прямых рук.',
      ],
      en: [
        'Grip slightly wider than shoulders. Hang with straight arms, shoulders away from your ears.',
        'Tighten your abs and glutes, bend your knees.',
        'Pull up, driving your elbows down to your ribs, until your chin is over the bar.',
        'Lower slowly (2-3 seconds) to fully straight arms.',
      ],
    },
    mistakes: {
      ru: ['Раскачка и махи ногами', 'Неполная амплитуда', 'Плечи подняты к ушам'],
      en: ['Kipping and swinging', 'Partial range of motion', 'Shoulders shrugged up'],
    },
  },
  {
    id: 'push-up',
    name: 'Push-up',
    category: 'chest',
    equipment: 'bodyweight',
    primary: ['chest'],
    secondary: ['triceps', 'shoulders', 'core'],
    image: require('../../assets/exercises/push-up.png'),
    steps: {
      ru: [
        'Упор лёжа: ладони чуть шире плеч, тело прямой линией от макушки до пяток.',
        'Напряги пресс и ягодицы.',
        'Опускайся, пока грудь почти не коснётся пола, локти под углом около 45° к корпусу.',
        'Выжми себя вверх до прямых рук.',
      ],
      en: [
        'Plank position: hands slightly wider than shoulders, body in one straight line from head to heels.',
        'Squeeze your abs and glutes.',
        'Lower until your chest almost touches the floor, elbows about 45° from your body.',
        'Press back up to straight arms.',
      ],
    },
    mistakes: {
      ru: ['Провисает поясница', 'Таз торчит вверх', 'Локти широко в стороны', 'Неполная амплитуда'],
      en: ['Lower back sags', 'Hips pike up', 'Elbows flared wide', 'Partial range of motion'],
    },
  },
  {
    id: 'lunge',
    name: 'Lunge',
    category: 'legs',
    equipment: 'dumbbell',
    primary: ['quads', 'glutes'],
    secondary: ['hamstrings', 'calves', 'core'],
    image: require('../../assets/exercises/lunge.png'),
    steps: {
      ru: [
        'Встань прямо, гантели в руках по бокам.',
        'Сделай широкий шаг вперёд, корпус держи прямо.',
        'Опустись, пока оба колена не согнутся примерно на 90°. Переднее колено над стопой.',
        'Оттолкнись передней ногой и вернись в начало. Затем смени ногу.',
      ],
      en: [
        'Stand tall with a dumbbell in each hand at your sides.',
        'Take a big step forward and keep your torso upright.',
        'Lower until both knees are bent about 90°, front knee over your foot.',
        'Push off the front leg back to the start, then switch legs.',
      ],
    },
    mistakes: {
      ru: ['Колено уходит далеко за носок или внутрь', 'Слишком короткий шаг', 'Корпус заваливается вперёд', 'Ноги стоят на одной линии, нет равновесия'],
      en: ['Knee drifts far past the toes or inward', 'Step is too short', 'Torso leans forward', 'Feet on one line, no balance'],
    },
  },
  {
    id: 'bicep-curl',
    name: 'Biceps Curl',
    category: 'arms',
    equipment: 'dumbbell',
    primary: ['biceps'],
    secondary: ['forearms'],
    image: require('../../assets/exercises/bicep-curl.png'),
    steps: {
      ru: [
        'Встань прямо, гантели в опущенных руках, локти прижаты к корпусу.',
        'Согни руки, поднимая гантели к плечам. Локти остаются на месте.',
        'Задержись в верхней точке на секунду и сожми бицепс.',
        'Медленно опусти гантели до полностью прямых рук.',
      ],
      en: [
        'Stand tall with dumbbells in your hands, elbows tight to your sides.',
        'Curl the weights toward your shoulders. Elbows stay in place.',
        'Pause for a second at the top and squeeze your biceps.',
        'Lower slowly until your arms are fully straight.',
      ],
    },
    mistakes: {
      ru: ['Раскачивание корпусом', 'Локти уходят вперёд', 'Слишком тяжёлый вес'],
      en: ['Swinging the body', 'Elbows drift forward', 'Weight is too heavy'],
    },
  },
  {
    id: 'plank',
    name: 'Plank',
    category: 'core',
    equipment: 'bodyweight',
    primary: ['core'],
    secondary: ['shoulders', 'glutes', 'quads'],
    image: require('../../assets/exercises/plank.png'),
    steps: {
      ru: [
        'Упор на предплечья, локти строго под плечами.',
        'Тело прямой линией от макушки до пяток, взгляд в пол.',
        'Напряги пресс, ягодицы и бёдра, дыши ровно.',
        'Держи позу 20-60 секунд, затем отдохни.',
      ],
      en: [
        'Rest on your forearms with elbows directly under your shoulders.',
        'Keep one straight line from head to heels, eyes on the floor.',
        'Squeeze your abs, glutes and thighs, breathe steadily.',
        'Hold for 20-60 seconds, then rest.',
      ],
    },
    mistakes: {
      ru: ['Провисает поясница', 'Таз поднят вверх', 'Задержка дыхания', 'Голова запрокинута'],
      en: ['Lower back sags', 'Hips too high', 'Holding your breath', 'Head tilted up'],
    },
  },
];

export const findExercise = (name: string) =>
  EXERCISES.find((e) => e.name.toLowerCase() === name.trim().toLowerCase());
export const exerciseById = (id: string) => EXERCISES.find((e) => e.id === id);
