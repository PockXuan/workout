// Strength exercises by type. Renaming one splits its history, because logged sets store the name.
export const barbell = ['Bench Press', 'Incline Bench Press', 'Decline Bench Press', 'Close-Grip Bench Press', 'Deadlift', 'Romanian Deadlift', 'Sumo Deadlift', 'Snatch-Grip Deadlift',
  'Barbell Row', 'Overhead Press', 'Upright Row', 'Barbell Curl', 'Squat', 'Front Squat', 'Hip Thrust', 'Power Clean', 'Clean and Jerk', 'Snatch', 'Thruster']

// Start at 0 kg instead of blank; any added weight can still be entered.
export const bodyweight = ['Push-Up', 'Pull-Up', 'Chin-Up', 'Chest Dip', 'Triceps Dip', 'Back Extension', 'Glute Bridge', 'Crunch', 'Sit-Up',
  'Hanging Leg Raise', 'Lying Leg Raise', 'Russian Twist', 'Ab Wheel Rollout', 'Burpee',
  'Biceps Chin Curl', 'Angels and Devils', 'Band External Rotation', 'Push-Up Plus', 'Slick Floor Bridge Curl']

// Meant to stay light, so more weight is never suggested.
export const light = ['Snatch-Grip Deadlift']

// Exercises that can stand in for each other when the equipment is taken, easiest to swap to first. One may be in several groups.
export const swaps = [
  ['Incline Dumbbell Press', 'Incline Bench Press', 'Underhand Dumbbell Bench Press'],
  ['Machine Chest Press', 'Dumbbell Bench Press', 'Bench Press', 'Incline Dumbbell Press', 'Incline Bench Press', 'Decline Bench Press', 'Chest Dip', 'Push-Up'],
  ['Push-Up Plus', 'Push-Up'],
  ['Pec Deck', 'Cable Fly', 'Dumbbell Fly', 'Dumbbell Floor Fly', 'High-to-Low Cable Crossover'],
  ['Seated Cable Row', 'Machine Row', 'Dumbbell Row', 'Chest-Supported Row', 'Barbell Row', 'T-Bar Row', 'Gorilla Row'],
  ['Lat Pulldown', 'Assisted Pull-Up', 'Pull-Up', 'Chin-Up'],
  ['Straight-Arm Pulldown', 'Dumbbell Pullover', 'Lat Pulldown'],
  ['Romanian Deadlift', 'Deadlift', 'Sumo Deadlift', 'Snatch-Grip Deadlift', 'Single-Leg Romanian Deadlift', 'Back Extension'],
  ['Dumbbell Shoulder Press', 'Machine Shoulder Press', 'Arnold Press', 'Overhead Press'],
  ['Lateral Raise', 'Cable Lateral Raise', '1½ Lateral Raise', 'Upright Row'],
  ['Front Raise', 'Arnold Press'],
  ['Rear Delt Fly', 'Face Pull', 'Abduction Row', 'Dumbbell High Pull', 'Band External Rotation', 'Angels and Devils'],
  ['Shrug', 'Upright Row', 'Dumbbell High Pull'],
  ['Dumbbell Curl', 'Cable Curl', 'Barbell Curl', 'Preacher Curl', 'Incline Dumbbell Curl', 'Hammer Curl', 'Concentration Curl', 'Waiter Curl', 'Biceps Chin Curl'],
  ['Triceps Pushdown', 'Overhead Triceps Extension', 'Lying Triceps Extension', 'Skull Crusher', 'Triceps Kickback'],
  ['Close-Grip Bench Press', 'Triceps Dip', 'Triceps Pushdown'],
  ['Leg Press', 'Hack Squat', 'Goblet Squat', 'Squat', 'Front Squat', 'Bulgarian Split Squat'],
  ['Reverse Lunge', 'Lunge', 'Bulgarian Split Squat', 'Step-Up', 'Goblet Squat'],
  ['Leg Extension', 'Step-Up', 'Goblet Squat'],
  ['Seated Leg Curl', 'Lying Leg Curl', 'Slick Floor Bridge Curl'],
  ['Hip Thrust', 'Glute Bridge', 'Cable Kickback'],
  ['Hip Abduction', 'Cable Kickback'],
  ['Hip Adduction', 'Sumo Deadlift'],
  ['Standing Calf Raise', 'Seated Calf Raise'],
  ['Cable Crunch', 'Crunch', 'Sit-Up', 'Ab Wheel Rollout', 'Lying Leg Raise', 'Hanging Leg Raise', 'Russian Twist'],
  ['Kettlebell Swing', 'Thruster', 'Power Clean', 'Clean and Jerk', 'Snatch', 'Burpee'],
]

// Typical one-rep max in kg, only used to compare exercises: the ratio turns a weight on one into a first weight on another.
// `known` is from strengthlevel.com (men, intermediate), with incline and decline set lower to be safe. `rough` is our own estimate.
// Left out on purpose: Olympic lifts, bodyweight moves and anything meant to stay light.
const known = {
  'Bench Press': 96, 'Incline Bench Press': 77, 'Decline Bench Press': 96, 'Close-Grip Bench Press': 93, 'Dumbbell Bench Press': 38, 'Incline Dumbbell Press': 33, 'Machine Chest Press': 86, 'Pec Deck': 85,
  'Barbell Row': 87, 'Dumbbell Row': 42, 'Seated Cable Row': 84, 'Overhead Press': 62, 'Dumbbell Shoulder Press': 30, 'Deadlift': 154, 'Romanian Deadlift': 122,
  'Barbell Curl': 45, 'Dumbbell Curl': 21, 'Triceps Pushdown': 54, 'Squat': 131, 'Front Squat': 105, 'Hack Squat': 152, 'Leg Press': 227, 'Goblet Squat': 40,
}
const rough = {
  'Underhand Dumbbell Bench Press': 30, 'Dumbbell Fly': 22, 'Dumbbell Floor Fly': 22, 'Cable Fly': 22, 'High-to-Low Cable Crossover': 20,
  'Machine Row': 80, 'T-Bar Row': 75, 'Chest-Supported Row': 34, 'Gorilla Row': 34, 'Lat Pulldown': 80, 'Straight-Arm Pulldown': 40, 'Dumbbell Pullover': 32,
  'Sumo Deadlift': 150, 'Single-Leg Romanian Deadlift': 35, 'Machine Shoulder Press': 60, 'Arnold Press': 26,
  'Lateral Raise': 14, 'Cable Lateral Raise': 11, '1½ Lateral Raise': 9, 'Front Raise': 14, 'Upright Row': 45, 'Rear Delt Fly': 14, 'Face Pull': 40, 'Abduction Row': 18, 'Dumbbell High Pull': 20,
  'Cable Curl': 42, 'Preacher Curl': 38, 'Incline Dumbbell Curl': 17, 'Hammer Curl': 21, 'Concentration Curl': 17, 'Waiter Curl': 18,
  'Overhead Triceps Extension': 24, 'Lying Triceps Extension': 36, 'Skull Crusher': 38, 'Triceps Kickback': 12,
  'Bulgarian Split Squat': 22, 'Lunge': 24, 'Reverse Lunge': 24, 'Step-Up': 22, 'Leg Extension': 85, 'Seated Leg Curl': 75, 'Lying Leg Curl': 60,
  'Hip Thrust': 120, 'Cable Kickback': 25, 'Hip Abduction': 75, 'Hip Adduction': 75, 'Standing Calf Raise': 120, 'Seated Calf Raise': 70,
}
export const typical = { ...known, ...rough }

// Their weight is for one hand.
export const eachHand = ['Dumbbell Bench Press', 'Incline Dumbbell Press', 'Underhand Dumbbell Bench Press', 'Dumbbell Fly', 'Dumbbell Floor Fly', 'Cable Fly', 'High-to-Low Cable Crossover',
  'Dumbbell Row', 'Chest-Supported Row', 'Gorilla Row', 'Single-Leg Romanian Deadlift', 'Dumbbell Shoulder Press', 'Arnold Press', 'Lateral Raise', 'Cable Lateral Raise', '1½ Lateral Raise', 'Front Raise',
  'Rear Delt Fly', 'Abduction Row', 'Dumbbell High Pull', 'Dumbbell Curl', 'Incline Dumbbell Curl', 'Hammer Curl', 'Concentration Curl', 'Triceps Kickback', 'Bulgarian Split Squat', 'Lunge', 'Reverse Lunge', 'Step-Up']

export const library = {
  Chest: ['Bench Press', 'Incline Bench Press', 'Decline Bench Press', 'Dumbbell Bench Press', 'Incline Dumbbell Press', 'Machine Chest Press', 'Dumbbell Fly', 'Cable Fly', 'Pec Deck', 'Chest Dip', 'Push-Up', 'High-to-Low Cable Crossover', 'Underhand Dumbbell Bench Press', 'Dumbbell Floor Fly', 'Push-Up Plus'],
  Back: ['Deadlift', 'Barbell Row', 'Dumbbell Row', 'T-Bar Row', 'Seated Cable Row', 'Machine Row', 'Lat Pulldown', 'Straight-Arm Pulldown', 'Pull-Up', 'Chin-Up', 'Assisted Pull-Up', 'Back Extension', 'Snatch-Grip Deadlift', 'Chest-Supported Row', 'Gorilla Row', 'Dumbbell Pullover'],
  Shoulders: ['Overhead Press', 'Dumbbell Shoulder Press', 'Machine Shoulder Press', 'Arnold Press', 'Lateral Raise', 'Cable Lateral Raise', 'Front Raise', 'Rear Delt Fly', 'Face Pull', 'Upright Row', 'Shrug', '1½ Lateral Raise', 'Dumbbell High Pull', 'Abduction Row', 'Angels and Devils', 'Band External Rotation'],
  Biceps: ['Barbell Curl', 'Dumbbell Curl', 'Incline Dumbbell Curl', 'Hammer Curl', 'Preacher Curl', 'Cable Curl', 'Concentration Curl', 'Waiter Curl', 'Biceps Chin Curl'],
  Triceps: ['Triceps Pushdown', 'Overhead Triceps Extension', 'Skull Crusher', 'Close-Grip Bench Press', 'Triceps Dip', 'Triceps Kickback', 'Lying Triceps Extension'],
  Legs: ['Squat', 'Front Squat', 'Goblet Squat', 'Hack Squat', 'Leg Press', 'Lunge', 'Bulgarian Split Squat', 'Step-Up', 'Leg Extension', 'Romanian Deadlift', 'Sumo Deadlift', 'Lying Leg Curl', 'Seated Leg Curl', 'Standing Calf Raise', 'Seated Calf Raise', 'Reverse Lunge', 'Single-Leg Romanian Deadlift', 'Slick Floor Bridge Curl'],
  Glutes: ['Hip Thrust', 'Glute Bridge', 'Cable Kickback', 'Hip Abduction', 'Hip Adduction'],
  Core: ['Crunch', 'Cable Crunch', 'Sit-Up', 'Hanging Leg Raise', 'Lying Leg Raise', 'Russian Twist', 'Ab Wheel Rollout'],
  'Full body': ['Power Clean', 'Clean and Jerk', 'Snatch', 'Thruster', 'Kettlebell Swing', 'Burpee'],
}

// Splits and their workouts: [exercise, sets, fewest reps, most reps, cue]. Leave the reps out for sets to failure; the cue is optional.
// Push pull legs follows ATHLEAN-X's guide: https://athleanx.com/images/PPLCompleteGuide.pdf
// Where it says 2-3 sets this uses 3, and its rotating leg exercises are split into Legs 1 and Legs 2.
// The order matters: the next workout suggested is the one after the last one done. Push comes first here by choice; the guide starts with pull.
export const splits = {
  'Push pull legs': {
    'Push 1': [['Bench Press', 4, 4, 6, 'Stop 1–2 reps short of failure.'], ['High-to-Low Cable Crossover', 3, 10, 12], ['Dumbbell Shoulder Press', 4, 8, 10, 'Standing.'], ['1½ Lateral Raise', 3, 12, 15, 'Use a light weight.'],
      ['Lying Triceps Extension', 3, 10, 12, 'To failure. Superset with Waiter Curl.'], ['Waiter Curl', 3, 10, 12, 'Superset with Lying Triceps Extension.'], ['Band External Rotation', 3, 15, 20]],
    'Pull 1': [['Deadlift', 1, 5, 5, 'Do 4 warm-up sets first. The work set is about 80% of your max.'], ['Chest-Supported Row', 3, 8, 10], ['Dumbbell Pullover', 3, 10, 12], ['Dumbbell High Pull', 3, 10, 12],
      ['Biceps Chin Curl', 3, 'To failure. Superset with Overhead Triceps Extension.'], ['Overhead Triceps Extension', 3, 10, 12, 'Superset with Biceps Chin Curl.'], ['Angels and Devils', 3, 15, 20]],
    'Legs 1': [['Squat', 4, 4, 6, 'Stop 1–2 reps short of failure.'], ['Hip Thrust', 3, 8, 10], ['Reverse Lunge', 3, 10, 12, 'Reps are for each leg.'], ['Single-Leg Romanian Deadlift', 3, 10, 12, 'Reps are for each leg.'], ['Standing Calf Raise', 3, 15, 20]],
    'Push 2': [['Overhead Press', 4, 4, 6, 'Stop 1–2 reps short of failure.'], ['Underhand Dumbbell Bench Press', 3, 8, 10], ['Abduction Row', 3, 8, 10, 'Reps are for each arm.'], ['Dumbbell Floor Fly', 3, 10, 12],
      ['Close-Grip Bench Press', 3, 6, 8, 'Superset with Dumbbell Curl.'], ['Dumbbell Curl', 3, 10, 12, 'Superset with Close-Grip Bench Press. Any curl works.'], ['Push-Up Plus', 3, 'To failure.']],
    'Pull 2': [['Snatch-Grip Deadlift', 3, 8, 8, 'Keep it light. Up to 5 sets.'], ['Pull-Up', 3, 6, 8, 'Add weight if you can do more than 8.'], ['Gorilla Row', 3, 10, 12, 'Reps are for each arm.'], ['Straight-Arm Pulldown', 3, 12, 15],
      ['Barbell Curl', 3, 6, 8, 'Superset with Triceps Pushdown.'], ['Triceps Pushdown', 3, 10, 12, 'Superset with Barbell Curl.'], ['Face Pull', 3, 15, 20]],
    'Legs 2': [['Squat', 4, 4, 6, 'Stop 1–2 reps short of failure.'], ['Hip Thrust', 3, 8, 10], ['Reverse Lunge', 3, 10, 12, 'Reps are for each leg.'], ['Slick Floor Bridge Curl', 3, 'To failure.'], ['Seated Calf Raise', 3, 15, 20]],
  },
  'Upper lower': {
    Upper: [['Bench Press', 3, 6, 10], ['Barbell Row', 3, 6, 10], ['Dumbbell Shoulder Press', 3, 8, 12], ['Lat Pulldown', 3, 8, 12], ['Dumbbell Curl', 2, 10, 15], ['Triceps Pushdown', 2, 10, 15]],
    Lower: [['Squat', 3, 6, 10], ['Romanian Deadlift', 3, 8, 12], ['Leg Extension', 3, 10, 15], ['Seated Leg Curl', 3, 10, 15], ['Standing Calf Raise', 3, 10, 15]],
  },
  'Full body': {
    'Full body A': [['Squat', 3, 6, 10], ['Bench Press', 3, 6, 10], ['Seated Cable Row', 3, 8, 12], ['Lateral Raise', 2, 12, 15], ['Cable Crunch', 2, 10, 15]],
    'Full body B': [['Deadlift', 3, 4, 6], ['Overhead Press', 3, 6, 10], ['Lat Pulldown', 3, 8, 12], ['Leg Press', 3, 10, 15], ['Dumbbell Curl', 2, 10, 15]],
  },
}
