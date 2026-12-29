// A set is { exercise, weight, reps, at }, where `at` (ms timestamp) also identifies it.
// shortcut: a session is a calendar day, so training past midnight splits in two; group by time gap if that matters.
const day = at => new Date(at).toDateString()
const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase()

export const today = (sets, now) => sets.filter(s => day(s.at) === day(now))

export const exercises = sets => [...new Set(sets.map(s => s.exercise))].sort()

export const canonicalName = (sets, name) => exercises(sets).find(e => same(e, name)) ?? name.trim()

export function lastSession(sets, name, now) {
  const earlier = sets.filter(s => same(s.exercise, name) && s.at < now && day(s.at) !== day(now))
  const latest = Math.max(...earlier.map(s => s.at))
  return earlier.filter(s => day(s.at) === day(latest))
}

const valid = s => s && typeof s.exercise === 'string' && s.exercise.trim() !== '' &&
  Number.isFinite(s.weight) && s.weight >= 0 && Number.isInteger(s.reps) && s.reps > 0 &&
  Number.isFinite(new Date(s.at).getTime()) && typeof s.at === 'number'

// Restoring a backup adds what is missing and never removes a logged set.
export function merge(sets, backup) {
  if (!Array.isArray(backup) || !backup.every(valid)) throw new Error('This file is not a workout backup.')
  return [...new Map([...backup, ...sets].map(s => [s.at, s])).values()].sort((a, b) => a.at - b.at)
}
