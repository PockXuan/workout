// Strength exercises by type. Renaming one splits its history, because logged sets store the name.
export const barbell = ['Bench Press', 'Incline Bench Press', 'Decline Bench Press', 'Close-Grip Bench Press', 'Deadlift', 'Romanian Deadlift', 'Sumo Deadlift',
  'Barbell Row', 'Overhead Press', 'Upright Row', 'Barbell Curl', 'Squat', 'Front Squat', 'Hip Thrust', 'Power Clean', 'Clean and Jerk', 'Snatch', 'Thruster']

// Start at 0 kg instead of blank; any added weight can still be entered.
export const bodyweight = ['Push-Up', 'Pull-Up', 'Chin-Up', 'Chest Dip', 'Triceps Dip', 'Back Extension', 'Glute Bridge', 'Crunch', 'Sit-Up',
  'Hanging Leg Raise', 'Lying Leg Raise', 'Russian Twist', 'Ab Wheel Rollout', 'Burpee']

export const library = {
  Chest: ['Bench Press', 'Incline Bench Press', 'Decline Bench Press', 'Dumbbell Bench Press', 'Incline Dumbbell Press', 'Machine Chest Press', 'Dumbbell Fly', 'Cable Fly', 'Pec Deck', 'Chest Dip', 'Push-Up'],
  Back: ['Deadlift', 'Barbell Row', 'Dumbbell Row', 'T-Bar Row', 'Seated Cable Row', 'Machine Row', 'Lat Pulldown', 'Straight-Arm Pulldown', 'Pull-Up', 'Chin-Up', 'Assisted Pull-Up', 'Back Extension'],
  Shoulders: ['Overhead Press', 'Dumbbell Shoulder Press', 'Machine Shoulder Press', 'Arnold Press', 'Lateral Raise', 'Cable Lateral Raise', 'Front Raise', 'Rear Delt Fly', 'Face Pull', 'Upright Row', 'Shrug'],
  Biceps: ['Barbell Curl', 'Dumbbell Curl', 'Incline Dumbbell Curl', 'Hammer Curl', 'Preacher Curl', 'Cable Curl', 'Concentration Curl'],
  Triceps: ['Triceps Pushdown', 'Overhead Triceps Extension', 'Skull Crusher', 'Close-Grip Bench Press', 'Triceps Dip', 'Triceps Kickback'],
  Legs: ['Squat', 'Front Squat', 'Goblet Squat', 'Hack Squat', 'Leg Press', 'Lunge', 'Bulgarian Split Squat', 'Step-Up', 'Leg Extension', 'Romanian Deadlift', 'Sumo Deadlift', 'Lying Leg Curl', 'Seated Leg Curl', 'Standing Calf Raise', 'Seated Calf Raise'],
  Glutes: ['Hip Thrust', 'Glute Bridge', 'Cable Kickback', 'Hip Abduction', 'Hip Adduction'],
  Core: ['Crunch', 'Cable Crunch', 'Sit-Up', 'Hanging Leg Raise', 'Lying Leg Raise', 'Russian Twist', 'Ab Wheel Rollout'],
  'Full body': ['Power Clean', 'Clean and Jerk', 'Snatch', 'Thruster', 'Kettlebell Swing', 'Burpee'],
}

// Splits and their workouts: [exercise, sets, fewest reps, most reps]. 
export const splits = {
  'Push pull legs': {
    Push: [['Bench Press', 3, 6, 10], ['Overhead Press', 3, 6, 10], ['Incline Dumbbell Press', 3, 8, 12], ['Lateral Raise', 3, 12, 15], ['Triceps Pushdown', 3, 10, 15]],
    Pull: [['Deadlift', 3, 4, 6], ['Lat Pulldown', 3, 8, 12], ['Seated Cable Row', 3, 8, 12], ['Face Pull', 3, 12, 15], ['Barbell Curl', 3, 8, 12]],
    Legs: [['Squat', 3, 6, 10], ['Romanian Deadlift', 3, 8, 12], ['Leg Press', 3, 10, 15], ['Seated Leg Curl', 3, 10, 15], ['Standing Calf Raise', 3, 10, 15]],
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
