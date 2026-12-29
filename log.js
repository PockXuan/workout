import { library } from './exercises.js'

// A set is { exercise, weight, reps, at }, where `at` (ms timestamp) also identifies it.
// shortcut: a session is a calendar day, so training past midnight splits in two; group by time gap if that matters.
const day = at => new Date(at).toDateString()
const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase()

export const onDay = (sets, at) => sets.filter(s => day(s.at) === day(at))

// Every exercise by type, with the user's own ones first.
export function exercises(sets) {
  const known = Object.values(library).flat()
  const own = [...new Set(sets.map(s => s.exercise))].filter(e => !known.some(k => same(k, e))).sort()
  return { ...(own.length && { Yours: own }), ...library }
}

export const canonicalName = (sets, name) =>
  [...sets.map(s => s.exercise), ...Object.values(library).flat()].find(e => same(e, name)) ?? name.trim()

export function lastSession(sets, name, now) {
  const earlier = sets.filter(s => same(s.exercise, name) && s.at < now && day(s.at) !== day(now))
  const latest = Math.max(...earlier.map(s => s.at))
  return earlier.filter(s => day(s.at) === day(latest))
}

// One point per session. Exercises only ever done without weight are measured in reps instead of kg.
export function progress(sets, name) {
  const mine = sets.filter(s => same(s.exercise, name)).sort((a, b) => a.at - b.at)
  const weighted = mine.some(s => s.weight > 0)
  const sessions = [...new Map(mine.map(s => [day(s.at), s.at])).values()].map(at => onDay(mine, at))
  return {
    weighted,
    points: sessions.map(session => ({
      at: session[0].at,
      best: Math.max(...session.map(s => weighted ? s.weight : s.reps)),
      total: session.reduce((sum, s) => sum + (weighted ? s.weight * s.reps : s.reps), 0),
    })),
  }
}

const valid = s => s && typeof s.exercise === 'string' && s.exercise.trim() !== '' &&
  Number.isFinite(s.weight) && s.weight >= 0 && Number.isInteger(s.reps) && s.reps > 0 &&
  Number.isFinite(new Date(s.at).getTime()) && typeof s.at === 'number'

// Restoring a backup adds what is missing and never removes a logged set.
export function merge(sets, backup) {
  if (!Array.isArray(backup) || !backup.every(valid)) throw new Error('This file is not a workout backup.')
  return [...new Map([...backup, ...sets].map(s => [s.at, s])).values()].sort((a, b) => a.at - b.at)
}
