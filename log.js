import { barbell, bodyweight, library, light, splits, swaps, typical, eachHand } from './exercises.js?v=20'
export { splits }

// A set is { exercise, weight, reps, at, session, set, routine, warmup }, where `at` (ms timestamp) also identifies it. `warmup` is only there when true.
// `session` is when its workout started; sets logged before that was saved have none and go by calendar day.
// `set` is its row in that workout, because sets can be ticked out of order; older sets lack it and go by time.
// `routine` is the name of the workout it was logged in; older sets lack it.
// shortcut: the feed, records and graphs still go by calendar day, so training past midnight splits in two there; use `session` if that matters.
const day = at => new Date(at).toDateString()
const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase()

// Warm-ups are kept in the log but never count towards totals, records or progress.
export const working = sets => sets.filter(s => !s.warmup)

export const onDay = (sets, at) => sets.filter(s => day(s.at) === day(at))

// Every exercise by type, with the user's own ones first.
export function exercises(sets) {
  const known = Object.values(library).flat()
  const own = [...new Set(sets.map(s => s.exercise))].filter(e => !known.some(k => same(k, e))).sort()
  return { ...(own.length && { Yours: own }), ...library }
}

export const canonicalName = (sets, name) =>
  [...sets.map(s => s.exercise), ...Object.values(library).flat()].find(e => same(e, name)) ?? name.trim()

// One exercise's sets in the order they were planned, not the order they were ticked.
export const inOrder = sets => [...sets].sort((a, b) => (a.session ?? 0) - (b.session ?? 0) || (a.set ?? -1) - (b.set ?? -1) || a.at - b.at)

export function lastSession(sets, name, now) {
  const earlier = sets.filter(s => same(s.exercise, name) && s.at < now)
  const latest = working(earlier).sort((a, b) => b.at - a.at)[0]
  return inOrder(earlier.filter(s => latest && s.session === latest.session && (s.session || day(s.at) === day(latest.at))))
}

// One point per session. Exercises only ever done without weight are measured in reps instead of kg.
export function progress(sets, name) {
  const mine = working(sets).filter(s => same(s.exercise, name)).sort((a, b) => a.at - b.at)
  const weighted = mine.some(s => s.weight > 0)
  const sessions = [...new Map(mine.map(s => [day(s.at), s.at])).values()].map(at => onDay(mine, at))
  return {
    weighted,
    points: sessions.map(session => ({
      at: session[0].at,
      best: Math.max(...session.map(s => weighted ? s.weight : s.reps)),
      reps: session.reduce((sum, s) => sum + s.reps, 0),
      // Epley estimate; it gets less reliable above about ten reps.
      max: Number(Math.max(...session.map(s => s.reps === 1 ? s.weight : s.weight * (1 + s.reps / 30))).toFixed(1)),
    })),
  }
}

// What to try next: more reps until every planned set reaches the top of the range, then more weight.
// If no set at the heaviest weight reached the range, use one lighter weight that should.
// shortcut: steps are 2.5 kg, or 1 kg below 20 kg; make them a setting if your gym's weights differ.
function next(name, last, count, low, high) {
  const top = Math.max(...last.map(s => s.weight))
  const step = top < 20 ? 1 : 2.5
  const assisted = same(name, 'Assisted Pull-Up') // its weight is help, so less is harder
  if (top > 0 && last.length >= count && last.every(s => s.reps >= high)) {
    return { tip: `You reached ${high} reps on every set. Try ${step} kg ${assisted ? 'less help' : 'more'}.`,
      rows: last.map(s => ({ weight: Math.max(0, s.weight + (assisted ? -step : step)), reps: low })) }
  }
  if (top > 0 && last.every(s => s.reps >= high)) return { tip: `Reach ${high} reps on all ${count} sets, then add weight.`, rows: last }
  if (top > 0 && !assisted && last.every(s => s.weight < top || s.reps < low)) {
    // Epley again: the weight each set suggests for `low` reps, rounded down to a step.
    const guess = Math.floor(Math.max(...last.map(s => s.weight * (1 + s.reps / 30))) / (1 + low / 30) / step) * step
    const worked = last.filter(s => s.reps >= low).map(s => s.weight)
    const weight = Math.max(isBarbell(name) ? 20 : step, Math.min(top - step, guess), ...worked)
    if (weight < top) return { tip: `${top} kg was too heavy for ${low} reps. Try ${weight} kg on every set.`, rows: [{ weight, reps: low }] }
  }
  return { tip: 'Try one more rep than last time.', rows: last.map(s => ({ ...s, reps: top > 0 && s.reps >= high ? s.reps : s.reps + 1 })) }
}

// A routine's exercise is [exercise, sets, fewest reps, most reps, cue], where the reps and the cue may each be missing.
export function readItem([exercise, sets, ...rest]) {
  const [low, high] = rest.filter(Number.isInteger)
  return { exercise, sets, low, high, cue: rest.find(r => typeof r === 'string') }
}

// An exercise for the open workout, filled in from the last session, with a step up if it has a rep range.
export function newExercise(sets, item, now) {
  const { exercise, sets: count, low, high, cue } = readItem(item)
  const name = canonicalName(sets, exercise)
  const session = lastSession(sets, name, now)
  const last = working(session)
  const { tip, rows } = low && last.length && !light.some(l => same(l, name)) ? next(name, last, count, low, high) : { rows: last }
  const blank = { weight: isBarbell(name) ? 20 : isBodyweight(name) ? 0 : null, reps: low ?? null }
  return { exercise: name, low, high, ...(cue && { cue }), ...(tip && { tip }), rows: [
    ...session.filter(s => s.warmup).map(({ weight, reps }) => ({ weight, reps, warmup: true })),
    ...Array.from({ length: count }, (_, i) => {
      const { weight, reps } = rows[i] ?? rows.at(-1) ?? blank
      return { weight, reps }
    })] }
}

export const alternatives = name =>
  [...new Set(swaps.filter(group => group.some(e => same(e, name))).flat())].filter(e => !same(e, name))

// A first weight for an exercise with no history, worked out from the last session of one it can stand in for.
// It is a weight that should allow the most reps of the range, so the first try is not too heavy.
function firstWeight(sets, name, from, high) {
  for (const source of [from, ...alternatives(name)]) {
    const done = working(lastSession(sets, source, Infinity)).filter(s => s.weight > 0)
    if (!done.length || !typical[source] || !typical[name]) continue
    const strength = s => s.weight * (1 + s.reps / 30)
    const best = done.reduce((a, b) => strength(b) > strength(a) ? b : a)
    const reps = high ?? best.reps
    const guess = strength(best) * typical[name] / typical[source] / (1 + reps / 30)
    const step = guess < 20 ? 1 : 2.5
    const weight = Math.max(isBarbell(name) ? 20 : 1, Math.floor(guess / step) * step)
    return { weight, reps, tip: `First time: try about ${weight} kg${eachHand.includes(name) ? ' in each hand' : ''}, estimated from your ${source} (${best.weight} kg × ${best.reps}). Change it if it feels wrong.` }
  }
}

// The cards that replace `card` when its remaining sets move to another exercise. Sets already done stay where they are.
export function swap(sets, card, name, now) {
  const done = card.rows.filter(r => r.at)
  const left = working(card.rows).filter(r => !r.at).length
  // Cues such as 'Standing.' describe the old exercise, but these still hold.
  const cue = /failure|superset/i.test(card.cue) ? card.cue : undefined
  const next = newExercise(sets, [name, Math.max(1, left), card.low, card.high, cue], now)
  const first = !lastSession(sets, name, now).length && firstWeight(sets, name, card.exercise, card.high)
  if (first) {
    next.tip = first.tip
    next.rows = next.rows.map(r => ({ weight: first.weight, reps: r.reps ?? first.reps }))
  }
  return [...(done.length ? [{ ...card, rows: done }] : []), next]
}

// Working sets of each type. An exercise counts only for the type it is listed under.
function byType(sets) {
  const types = working(sets).map(s => Object.keys(library).find(t => library[t].some(n => same(n, s.exercise))) ?? 'Other')
  return [...Object.keys(library), 'Other'].map(type => [type, types.filter(t => t === type).length])
}

// Sets for each muscle over the last seven days, today included. Muscles at zero stay, to show what was missed.
export function muscles(sets, now) {
  const d = new Date(now)
  const start = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 6).getTime()
  return byType(sets.filter(s => s.at >= start && s.at <= now)).filter(([type, n]) => n || !['Full body', 'Other'].includes(type))
}

// Whether to ask for a backup: something is unsaved and it has been over a week. `last` is 0 if there never was one.
export const backupDue = (sets, last, now) =>
  sets.some(s => s.at > last) && now - (last || Math.min(...sets.map(s => s.at))) > 7 * 86400000

// A title for a day's sets: the types trained most, such as "Chest, Triceps".
export function trained(sets) {
  return byType(sets).filter(([type, n]) => n && type !== 'Other').sort((a, b) => b[1] - a[1]).slice(0, 3).map(([type]) => type).join(', ') || 'Workout'
}

// Sets grouped into workouts, newest first.
export function workouts(sets) {
  const groups = new Map()
  for (const s of [...sets].sort((a, b) => b.at - a.at)) {
    const key = s.session ?? day(s.at)
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(s)
  }
  return [...groups.values()]
}

// The routine to do next: { name, exercises, cycle, last, at }, the one in `cycle` after the latest workout that was a known routine.
// `order` is the user's own cycle of routine names. Without one, a built-in routine is followed by the next in its split and other own routines
// go in list order. A user's routine replaces a built-in one of the same name. `last` and `at` are missing if no workout fits.
export function nextRoutine(sets, own, order) {
  const all = { ...Object.assign({}, ...Object.values(splits)), ...Object.fromEntries(own.map(r => [r.name, r.exercises])) }
  const chosen = order?.filter(n => Object.hasOwn(all, n)) ?? []
  const cycles = chosen.length ? [chosen] : [...Object.values(splits).map(Object.keys), own.map(r => r.name)]
  const lists = chosen.length ? Object.fromEntries(chosen.map(n => [n, all[n]])) : all
  for (const done of workouts(sets)) {
    const last = Object.hasOwn(all, done[0].routine ?? '') ? done[0].routine : closest(done, lists)
    const cycle = cycles.find(c => c.includes(last))
    if (!cycle) continue
    const name = cycle[(cycle.indexOf(last) + 1) % cycle.length]
    return { name, exercises: all[name], cycle, last, at: done[0].at }
  }
  return { name: cycles[0][0], exercises: all[cycles[0][0]], cycle: cycles[0] }
}

// Replaces one workout's sets (`old`) in the log with the edited { exercises: [{ exercise, rows }], routine, start }, moved `by` ms.
// Every set gets its workout and row, which older ones may lack. A row without `at` is new and goes after the last set.
export function revise(sets, old, { exercises, routine, start }, by) {
  const rest = sets.filter(s => !old.some(o => o.at === s.at))
  const taken = new Set(rest.map(s => s.at))
  const counts = new Map()
  let latest = Math.max(...old.map(s => s.at))
  return merge(rest, exercises.flatMap(e => {
    const exercise = canonicalName(rest, e.exercise)
    return e.rows.map(({ weight, reps, warmup, at: was }) => {
      let at = (was ?? ++latest) + by
      while (taken.has(at)) at++ // `at` identifies a set, so two may never share it
      taken.add(at)
      const set = counts.get(exercise) ?? 0
      counts.set(exercise, set + 1)
      return { exercise, weight, reps, at, session: start + by, set, ...(routine && { routine }), ...(warmup && { warmup }) }
    })
  }))
}

// For workouts without a known name: the routine sharing most exercises, if that is two or more and at least half of what was done.
function closest(done, lists) {
  const names = [...new Set(done.map(s => s.exercise))]
  const shared = list => names.filter(n => list.some(([e]) => same(e, n))).length
  const [best] = Object.keys(lists).sort((a, b) => shared(lists[b]) - shared(lists[a]))
  const most = shared(lists[best])
  return most >= 2 && most >= names.length / 2 ? best : undefined
}

// What can be measured: [name, unit, lowest, highest]. A measurement is one day's { at, weight, fat, ... }, with `at` at noon that day.
export const measures = {
  weight: ['Body weight', 'kg', 20, 400], fat: ['Body fat', '%', 2, 75], height: ['Height', 'cm', 100, 250],
  waist: ['Waist', 'cm', 30, 250], hips: ['Hips', 'cm', 30, 250], chest: ['Chest', 'cm', 30, 250], shoulders: ['Shoulders', 'cm', 30, 250],
  neck: ['Neck', 'cm', 15, 100], arm: ['Upper arm', 'cm', 10, 100], thigh: ['Thigh', 'cm', 15, 150], calf: ['Calf', 'cm', 10, 100],
  pulse: ['Resting heart rate', 'bpm', 25, 220],
}

// Changes some of a day's values; null removes one, and a day without values goes.
export function setMeasures(list, at, changes) {
  const values = Object.entries({ ...list.find(m => day(m.at) === day(at)), ...changes }).filter(([key, v]) => key !== 'at' && v !== null)
  return [...list.filter(m => day(m.at) !== day(at)), ...(values.length ? [{ at, ...Object.fromEntries(values) }] : [])].sort((a, b) => a.at - b.at)
}

// A restored backup fills gaps; the phone's own values win.
export const mergeMeasures = (own, backup) => own.reduce((list, { at, ...values }) => setMeasures(list, at, values), backup)

export const latestMeasure = (list, key) => list.findLast(m => key in m)?.[key]

// Numbers worked out from the latest measurements, for those that are known.
export function bodyFacts(list) {
  const [weight, fat, height, waist] = ['weight', 'fat', 'height', 'waist'].map(key => latestMeasure(list, key))
  return [
    ...(weight && fat ? [['Lean mass', `${(weight * (1 - fat / 100)).toFixed(1)} kg`]] : []),
    ...(weight && height ? [['BMI', (weight / (height / 100) ** 2).toFixed(1)]] : []),
    ...(waist && height ? [['Waist ÷ height', (waist / height).toFixed(2)]] : []),
  ]
}

// Estimated kcal: 3.5 METs (2024 Compendium of Physical Activities, weight training of 8 to 15 reps) x body weight x hours.
// Time runs from the start of the workout to its last set, and a break counts for ten minutes at most.
// The body weight is the latest one measured by that day, or the first ever for workouts before it.
export function calories(sets, measured) {
  const weights = measured.filter(m => m.weight)
  const last = {}
  let total = 0
  for (const s of [...sets].sort((a, b) => a.at - b.at)) {
    const workout = s.session ?? day(s.at)
    const time = Math.min(600000, Math.max(0, s.at - (last[workout] ?? s.session ?? s.at)))
    const { weight } = weights.findLast(m => m.at - 43200000 <= s.at) ?? weights[0] ?? { weight: 0 }
    total += 3.5 * weight * time / 3600000
    last[workout] = s.at
  }
  return Math.round(total)
}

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
  return [...new Set(working(onDay(sets, now)).map(s => s.exercise))].flatMap(exercise => {
    const { weighted, points } = progress(sets, exercise)
    const best = points.at(-1).best
    return points.length > 1 && points.slice(0, -1).every(p => p.best < best) ? [{ exercise, best, unit: weighted ? 'kg' : 'reps' }] : []
  })
}

export const isBarbell = name => barbell.some(b => same(b, name))
export const isBodyweight = name => bodyweight.some(b => same(b, name))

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
  Number.isFinite(new Date(s.at).getTime()) && typeof s.at === 'number' &&
  (s.warmup === undefined || typeof s.warmup === 'boolean') && (s.session === undefined || Number.isFinite(s.session)) && (s.set === undefined || Number.isInteger(s.set)) && (s.routine === undefined || typeof s.routine === 'string')

// Rep targets may be left blank, given as one number, or typed in either order.
export function routineItem(exercise, sets, from, to, cue) {
  const reps = [from ?? to, to ?? from].filter(n => n).sort((a, b) => a - b)
  return [exercise, sets, ...reps, ...(cue?.trim() ? [cue.trim()] : [])]
}

const validRoutine = r => r && typeof r.name === 'string' && r.name.trim() !== '' && Array.isArray(r.exercises) &&
  r.exercises.every(e => Array.isArray(e) && typeof e[0] === 'string' && e[0].trim() !== '' && e.length > 1 &&
    e.slice(1).every((n, i, rest) => Number.isInteger(n) ? n > 0 && n < 1000 : typeof n === 'string' && i > 0 && i === rest.length - 1))

const validMeasure = m => m && typeof m === 'object' && Number.isFinite(new Date(m.at).getTime()) && typeof m.at === 'number' &&
  Object.entries(m).every(([key, v]) => key === 'at' || Object.hasOwn(measures, key) && Number.isFinite(v) && v >= measures[key][2] && v <= measures[key][3])

// Backups made before routines existed are a plain list of sets, and later ones may lack notes, measurements and the workout order.
export function readBackup(data) {
  const { sets, routines, notes = {}, measurements = [], order = null } = Array.isArray(data) ? { sets: data, routines: [] } : data ?? {}
  if (!Array.isArray(routines) || !routines.every(validRoutine)) throw new Error('This file is not a workout backup.')
  if (!notes || typeof notes !== 'object' || !Object.values(notes).every(n => typeof n === 'string')) throw new Error('This file is not a workout backup.')
  if (!Array.isArray(measurements) || !measurements.every(validMeasure)) throw new Error('This file is not a workout backup.')
  if (order !== null && !(Array.isArray(order) && order.every(n => typeof n === 'string'))) throw new Error('This file is not a workout backup.')
  return { sets: merge([], sets), routines, notes, measurements: measurements.toSorted((a, b) => a.at - b.at), order }
}

// Restoring a backup adds what is missing and never removes a logged set.
export function merge(sets, backup) {
  if (!Array.isArray(backup) || !backup.every(valid)) throw new Error('This file is not a workout backup.')
  return [...new Map([...backup, ...sets].map(s => [s.at, s])).values()].sort((a, b) => a.at - b.at)
}
