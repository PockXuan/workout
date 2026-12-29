import { barbell, bodyweight, library, splits } from './exercises.js?v=8'
export { splits }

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
      total: volume(session),
      reps: session.reduce((sum, s) => sum + s.reps, 0),
      // Epley estimate; it gets less reliable above about ten reps.
      max: Number(Math.max(...session.map(s => s.reps === 1 ? s.weight : s.weight * (1 + s.reps / 30))).toFixed(1)),
    })),
  }
}

// An exercise for the open workout, filled in from the last session. `item` is [exercise, sets, fewest reps, most reps].
export function newExercise(sets, [exercise, count, low, high], now) {
  const name = canonicalName(sets, exercise)
  const last = lastSession(sets, name, now)
  const blank = { weight: isBarbell(name) ? 20 : bodyweight.some(b => same(b, name)) ? 0 : null, reps: low ?? null }
  return { exercise: name, low, high, rows: Array.from({ length: count }, (_, i) => {
    const { weight, reps } = last[i] ?? last.at(-1) ?? blank
    return { weight, reps }
  }) }
}

// A title for a day's sets: the types trained most, such as "Chest, Triceps".
export function trained(sets) {
  const counts = Object.entries(library).map(([type, names]) => [type, sets.filter(s => names.some(n => same(n, s.exercise))).length])
  return counts.filter(([, n]) => n).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([type]) => type).join(', ') || 'Workout'
}

export const volume = sets => sets.reduce((sum, s) => sum + s.weight * s.reps, 0)

// Days trained in each of the last eight weeks, oldest first. Weeks start on Monday.
export function weeks(sets, now) {
  const d = new Date(now)
  const monday = i => new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7 + i * 7).getTime()
  return Array.from({ length: 8 }, (_, i) => {
    const [start, end] = [monday(i - 7), monday(i - 6)]
    return { start, days: new Set(sets.filter(s => s.at >= start && s.at < end).map(s => day(s.at))).size }
  })
}

// Exercises whose best on the day of `now` beats every earlier session.
export function records(sets, now) {
  return [...new Set(onDay(sets, now).map(s => s.exercise))].flatMap(exercise => {
    const { weighted, points } = progress(sets, exercise)
    const best = points.at(-1).best
    return points.length > 1 && points.slice(0, -1).every(p => p.best < best) ? [{ exercise, best, unit: weighted ? 'kg' : 'reps' }] : []
  })
}

export const isBarbell = name => barbell.some(b => same(b, name))

// Plates for each side, heaviest first; `left` is what standard plates cannot make up.
// shortcut: assumes a 20 kg bar and 25 to 1.25 kg plates; make them settings if your gym differs.
export function plates(weight) {
  const on = []
  let side = (weight - 20) / 2
  for (const p of [25, 20, 15, 10, 5, 2.5, 1.25]) for (; side >= p; side -= p) on.push(p)
  return { on, left: Number((side * 2).toFixed(2)) }
}

const valid = s => s && typeof s.exercise === 'string' && s.exercise.trim() !== '' &&
  Number.isFinite(s.weight) && s.weight >= 0 && Number.isInteger(s.reps) && s.reps > 0 &&
  Number.isFinite(new Date(s.at).getTime()) && typeof s.at === 'number'

// Rep targets may be left blank, given as one number, or typed in either order.
export function routineItem(exercise, sets, from, to) {
  const reps = [from ?? to, to ?? from].filter(n => n).sort((a, b) => a - b)
  return [exercise, sets, ...reps]
}

const validRoutine = r => r && typeof r.name === 'string' && r.name.trim() !== '' && Array.isArray(r.exercises) &&
  r.exercises.every(e => Array.isArray(e) && typeof e[0] === 'string' && e[0].trim() !== '' && e.slice(1).every(n => Number.isInteger(n) && n > 0 && n < 1000) && e.length > 1)

// Backups made before routines existed are a plain list of sets.
export function readBackup(data) {
  const { sets, routines } = Array.isArray(data) ? { sets: data, routines: [] } : data ?? {}
  if (!Array.isArray(routines) || !routines.every(validRoutine)) throw new Error('This file is not a workout backup.')
  return { sets: merge([], sets), routines }
}

// Restoring a backup adds what is missing and never removes a logged set.
export function merge(sets, backup) {
  if (!Array.isArray(backup) || !backup.every(valid)) throw new Error('This file is not a workout backup.')
  return [...new Map([...backup, ...sets].map(s => [s.at, s])).values()].sort((a, b) => a.at - b.at)
}
