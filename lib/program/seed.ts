import { Program, ProgramDay, DayContent } from './types'
import { v4 as uuidv4 } from 'uuid'

export const DESK_PAIN_RESET_PROGRAM: Program = {
  id: 'desk-pain-reset',
  slug: 'desk-pain-reset',
  title: 'Desk Pain Reset',
  description: 'A 6-week micro-program designed specifically for remote workers experiencing desk-related pain. 10 minutes a day to transform how your body feels.',
  weeks: 6,
}

const createExercise = (name: string, description: string, duration: number, reps?: number) => ({
  id: uuidv4(),
  name,
  description,
  duration,
  reps,
})

// Day content templates
const day1Content: DayContent = {
  warmup: [
    createExercise('Neck Circles', 'Slowly roll your head in circles, 5 times each direction', 60),
    createExercise('Shoulder Shrugs', 'Raise shoulders to ears, hold 2 seconds, release', 45, 10),
  ],
  mainRoutine: [
    createExercise('Cat-Cow Stretch', 'On all fours, alternate between arching and rounding your back', 90, 10),
    createExercise('Seated Spinal Twist', 'Sit tall, twist gently to each side holding for 15 seconds', 60),
    createExercise('Chest Opener', 'Clasp hands behind back, squeeze shoulder blades together', 45),
  ],
  cooldown: [
    createExercise('Deep Breathing', 'Inhale for 4 counts, hold 4, exhale 6. Repeat 5 times', 90),
  ],
  tips: [
    'Set up your workspace at elbow height',
    'Position your screen at eye level',
    'Take a 30-second movement break every hour',
  ],
  duration: 10,
}

const day2Content: DayContent = {
  warmup: [
    createExercise('Arm Circles', 'Small to large circles, forward and backward', 60),
    createExercise('Wrist Rotations', 'Rotate wrists in circles, 10 each direction', 45),
  ],
  mainRoutine: [
    createExercise('Thread the Needle', 'From all fours, thread one arm under your body, rotating spine', 120),
    createExercise('Hip Flexor Stretch', 'Kneeling lunge position, gentle lean forward', 90),
    createExercise('Seated Figure Four', 'Cross ankle over knee, gentle forward lean', 60),
  ],
  cooldown: [
    createExercise('Standing Forward Fold', 'Let your upper body hang, knees slightly bent', 60),
    createExercise('Body Scan', 'Close eyes, mentally scan from head to toe', 60),
  ],
  tips: [
    'Keep your feet flat on the floor when seated',
    'Consider a standing desk or desk converter',
    'Hydrate well throughout the day',
  ],
  duration: 10,
}

const day3Content: DayContent = {
  warmup: [
    createExercise('March in Place', 'Gentle marching to get blood flowing', 45),
    createExercise('Side Bends', 'Reach arm overhead, lean gently to opposite side', 45),
  ],
  mainRoutine: [
    createExercise('Wall Angels', 'Back against wall, slide arms up and down', 90),
    createExercise('Doorway Chest Stretch', 'Arms on doorframe, lean forward gently', 60),
    createExercise('Glute Bridge', 'Lying on back, lift hips squeezing glutes', 90, 10),
    createExercise('Child\'s Pose', 'Knees wide, arms extended, forehead to floor', 90),
  ],
  cooldown: [
    createExercise('Gentle Neck Stretch', 'Ear to shoulder, hold each side 20 seconds', 60),
  ],
  tips: [
    'Congratulations on completing 3 days!',
    'Notice any changes in how you feel',
    'Consider upgrading to unlock the full 6-week program',
  ],
  duration: 10,
}

// Generate remaining days (4-42) with variations
const generateWeekContent = (weekNum: number): DayContent[] => {
  const days: DayContent[] = []
  const focusAreas = ['spine', 'hips', 'shoulders', 'full body']

  for (let day = 1; day <= 7; day++) {
    const focusArea = focusAreas[(weekNum + day) % 4]
    days.push({
      warmup: [
        createExercise('Dynamic Warmup', `Week ${weekNum} warmup focusing on ${focusArea}`, 90),
      ],
      mainRoutine: [
        createExercise(`${focusArea.charAt(0).toUpperCase() + focusArea.slice(1)} Mobility`, `Progressive ${focusArea} work for week ${weekNum}`, 180),
        createExercise('Strength Integration', `Building strength in ${focusArea} area`, 120),
        createExercise('Movement Flow', 'Connecting movements smoothly', 90),
      ],
      cooldown: [
        createExercise('Relaxation', 'Gentle stretching and breathing', 90),
      ],
      tips: [
        `Week ${weekNum}: Focus on quality over speed`,
        'Listen to your body and modify as needed',
        'Track your progress in the app',
      ],
      duration: 10,
    })
  }
  return days
}

// Build all 42 days
export const PROGRAM_DAYS: ProgramDay[] = [
  {
    id: 'day-1',
    programId: 'desk-pain-reset',
    dayNumber: 1,
    title: 'Foundation & Assessment',
    content: day1Content,
  },
  {
    id: 'day-2',
    programId: 'desk-pain-reset',
    dayNumber: 2,
    title: 'Hip Opening & Spine Health',
    content: day2Content,
  },
  {
    id: 'day-3',
    programId: 'desk-pain-reset',
    dayNumber: 3,
    title: 'Upper Body Release',
    content: day3Content,
  },
]

// Generate days 4-42
for (let week = 1; week <= 6; week++) {
  const weekContent = generateWeekContent(week)
  const startDay = week === 1 ? 4 : (week - 1) * 7 + 4 - 3

  weekContent.forEach((content, index) => {
    const dayNum = startDay + index
    if (dayNum > 3 && dayNum <= 42) {
      PROGRAM_DAYS.push({
        id: `day-${dayNum}`,
        programId: 'desk-pain-reset',
        dayNumber: dayNum,
        title: `Week ${week} - Day ${(dayNum - 1) % 7 + 1}`,
        content,
      })
    }
  })
}

// Fill to 42 days if needed
while (PROGRAM_DAYS.length < 42) {
  const dayNum = PROGRAM_DAYS.length + 1
  const week = Math.ceil(dayNum / 7)
  PROGRAM_DAYS.push({
    id: `day-${dayNum}`,
    programId: 'desk-pain-reset',
    dayNumber: dayNum,
    title: `Week ${week} - Maintenance`,
    content: generateWeekContent(week)[0],
  })
}

export const FREE_DAYS = [1, 2, 3]

export function getProgramDay(dayNumber: number): ProgramDay | undefined {
  return PROGRAM_DAYS.find(d => d.dayNumber === dayNumber)
}

export function isDayFree(dayNumber: number): boolean {
  return FREE_DAYS.includes(dayNumber)
}

export function getDaysForWeek(weekNumber: number): ProgramDay[] {
  const startDay = (weekNumber - 1) * 7 + 1
  const endDay = weekNumber * 7
  return PROGRAM_DAYS.filter(d => d.dayNumber >= startDay && d.dayNumber <= endDay)
}
