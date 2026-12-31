import test from 'node:test'
import assert from 'node:assert/strict'
import { alternatives, swap, muscles, backupDue, onDay, exercises, canonicalName, inOrder, lastSession, progress, plates, newExercise, routineItem, readItem, readBackup, weeks, trained, records, calories, nextRoutine, revise, setMeasures, mergeMeasures, bodyFacts, isBarbell, merge } from './log.js'
import { guide } from './guides.js'
import { closeUp, drawn, parts, picture } from './body.js'
import { barbell, bodyweight, library, splits, swaps, typical, eachHand } from './exercises.js'

const at = (d, h) => new Date(2026, 0, d, h).getTime()
const set = (exercise, weight, t) => ({ exercise, weight, reps: 5, at: t })
const sets = [set('Squat', 80, at(1, 9)), set('Squat', 90, at(3, 9)), set('Squat', 95, at(3, 10)),
  set('Bench', 60, at(4, 9)), set('Squat', 100, at(5, 9))]

test('last session is the latest earlier workout with that exercise, also on the same day', () => {
  assert.deepEqual(lastSession(sets, 'squat ', at(5, 8)).map(s => s.weight), [90, 95])
  assert.deepEqual(lastSession(sets, 'squat ', at(5, 10)).map(s => s.weight), [100])
  const during = (session, ...list) => list.map(([weight, t]) => ({ ...set('Squat', weight, t), session }))
  const tagged = [...sets, ...during(at(6, 9), [101, at(6, 9) + 1]), ...during(at(6, 23), [102, at(6, 23) + 1], [103, at(7, 0) + 1])]
  assert.deepEqual(lastSession(tagged, 'Squat', at(6, 12)).map(s => s.weight), [101])
  assert.deepEqual(lastSession(tagged, 'Squat', at(7, 9)).map(s => s.weight), [102, 103])
  assert.deepEqual(readBackup(tagged).sets, [...tagged].sort((a, b) => a.at - b.at))
  assert.deepEqual(lastSession(sets, 'Deadlift', at(5, 10)), [])
  assert.deepEqual(lastSession([{ ...set('Row', 20, 1), warmup: true }], 'Row', 2), [])
})
test('onDay only holds that day', () => assert.equal(onDay(sets, at(5, 10)).length, 1))
test('progress gives the best of each session', () => {
  assert.deepEqual(progress(sets, 'squat'), { weighted: true, points: [
    { at: at(1, 9), best: 80, reps: 5, max: 93.3 }, { at: at(3, 9), best: 95, reps: 10, max: 110.8 }, { at: at(5, 9), best: 100, reps: 5, max: 116.7 }] })
  assert.deepEqual(progress([set('Push-Up', 0, 1), set('Push-Up', 0, 2)], 'Push-Up'),
    { weighted: false, points: [{ at: 1, best: 5, reps: 10, max: 0 }] })
  assert.deepEqual(progress([], 'Squat').points, [])
})
test('names reuse the existing spelling', () => {
  assert.equal(canonicalName(sets, ' SQUAT'), 'Squat')
  assert.equal(canonicalName(sets, ' Row '), 'Row')
  assert.equal(canonicalName(sets, 'leg press'), 'Leg Press')
  assert.equal(canonicalName([set('leg press', 100, 1)], 'Leg Press'), 'leg press')
})
test('exercise list adds only names missing from the library, which has no duplicates', () => {
  assert.deepEqual(exercises(sets).Yours, ['Bench'])
  assert.equal(exercises([]).Yours, undefined)
  const names = Object.values(library).flat().map(n => n.toLowerCase())
  assert.equal(new Set(names).size, names.length)
})
test('plates fill each side of a 20 kg bar', () => {
  assert.deepEqual(plates(20), { on: [], left: 0 })
  assert.deepEqual(plates(142.5), { on: [25, 25, 10, 1.25], left: 0 })
  assert.deepEqual(plates(61), { on: [20], left: 1 })
  assert.ok(isBarbell('squat ') && !isBarbell('Leg Press'))
  assert.deepEqual(barbell.filter(b => !Object.values(library).flat().includes(b)), [])
})
test('weeks count distinct days, starting on Monday', () => {
  // 1 January 2026 is a Thursday, so 1, 3 and 4 January share a week and 5 January starts the next.
  assert.deepEqual(weeks(sets, at(5, 10)).slice(-2), [{ start: at(-2, 0), days: 3 }, { start: at(5, 0), days: 1 }])
})
test('records need an earlier session to beat', () => {
  assert.deepEqual(records(sets, at(5, 10)), [{ exercise: 'Squat', best: 100, unit: 'kg' }])
  assert.deepEqual(records(sets, at(4, 10)), [])
})
test('a new exercise copies the last session, then falls back to sensible defaults', () => {
  assert.deepEqual(newExercise(sets, ['squat', 3], at(5, 8)).rows, [{ weight: 90, reps: 5 }, { weight: 95, reps: 5 }, { weight: 95, reps: 5 }])
  assert.deepEqual(newExercise([], ['Deadlift', 1, 4, 6], 0), { exercise: 'Deadlift', low: 4, high: 6, rows: [{ weight: 20, reps: 4 }] })
  assert.deepEqual(newExercise([], ['Push-Up', 1], 0).rows, [{ weight: 0, reps: null }])
  assert.deepEqual(newExercise([], ['Leg Press', 1], 0).rows, [{ weight: null, reps: null }])
})
test('suggestions add reps first, then weight', () => {
  const next = (name, done, count = done.length) => {
    const { tip, rows } = newExercise(done.map(([weight, reps], i) => ({ exercise: name, weight, reps, at: at(1, 9) + i })), [name, count, 6, 10], at(3, 9))
    return [rows.map(r => [r.weight, r.reps]), tip]
  }
  assert.deepEqual(next('Squat', [[80, 10], [80, 8]])[0], [[80, 10], [80, 9]])
  assert.deepEqual(next('Squat', [[80, 10], [80, 11]]), [[[82.5, 6], [82.5, 6]], 'You reached 10 reps on every set. Try 2.5 kg more.'])
  assert.deepEqual(next('Squat', [[80, 10]], 2), [[[80, 10], [80, 10]], 'Reach 10 reps on all 2 sets, then add weight.'])
  assert.deepEqual(next('Lateral Raise', [[8, 10]])[0], [[9, 6]])
  assert.deepEqual(next('Push-Up', [[0, 20]])[0], [[0, 21]])
  // Too heavy for the range (6 to 10 here): one lighter weight for every set.
  assert.deepEqual(next('Lateral Raise', [[5, 4], [5, 4], [3, 6]]), [[[4, 6], [4, 6], [4, 6]], '5 kg was too heavy for 6 reps. Try 4 kg on every set.'])
  assert.deepEqual(next('Squat', [[100, 3], [100, 3]])[0], [[90, 6], [90, 6]])
  assert.deepEqual(next('Squat', [[80, 6], [80, 4]])[0], [[80, 7], [80, 5]])
  assert.deepEqual(next('Squat', [[60, 6], [70, 6], [70, 6]])[0], [[60, 7], [70, 7], [70, 7]])
  assert.deepEqual(next('Squat', [[20, 3]])[0], [[20, 4]])
  assert.deepEqual(next('Lateral Raise', [[1, 3]])[0], [[1, 4]])
  assert.deepEqual(next('Snatch-Grip Deadlift', [[60, 10]]), [[[60, 10]], undefined])
  assert.deepEqual(next('Assisted Pull-Up', [[30, 10]])[0], [[27.5, 6]])
})
test('a target of 12 to 15 after 5 kg x 10 twice and 3 kg x 12 is 4 kg x 12', () => {
  const done = [[5, 10], [5, 10], [3, 12]].map(([weight, reps], i) => ({ exercise: 'Lateral Raise', weight, reps, at: 1 + i }))
  assert.deepEqual(newExercise(done, ['Lateral Raise', 3, 12, 15], 10).rows, Array(3).fill({ weight: 4, reps: 12 }))
})
test('sets keep their place when ticked out of order', () => {
  const done = [[70, 1], [70, 2], [70, 3], [60, 0]].map(([weight, i], n) => ({ ...set('Squat', weight, 10 + n), session: 5, set: i }))
  assert.deepEqual(lastSession(done, 'Squat', 100).map(s => s.weight), [60, 70, 70, 70])
  assert.deepEqual(inOrder(sets), sets)
  assert.deepEqual(readBackup(done).sets, done)
})
test('warm-ups come back next time but never count', () => {
  const warm = { ...set('Squat', 200, at(6, 8)), warmup: true }
  const day = [warm, set('Squat', 105, at(6, 9))]
  assert.equal(progress([...sets, ...day], 'Squat').points.at(-1).best, 105)
  assert.deepEqual(records([...sets, warm], at(6, 10)), [])
  assert.deepEqual(newExercise([...sets, ...day], ['Squat', 1], at(8, 9)).rows, [{ weight: 200, reps: 5, warmup: true }, { weight: 105, reps: 5 }])
  assert.deepEqual(lastSession([...sets, warm], 'Squat', at(8, 9)).map(s => s.weight), [100])
})
test('muscles cover seven days and keep zeros', () => {
  const found = Object.fromEntries(muscles([...sets, { ...set('Squat', 40, at(5, 8)), warmup: true }], at(9, 10)))
  assert.deepEqual([found.Legs, found.Other, found.Chest, 'Full body' in found], [3, 1, 0, false])
})
test('a backup is due after a week with something new', () => {
  assert.equal(backupDue([], 0, at(20, 9)), false)
  assert.equal(backupDue(sets, 0, at(7, 9)), false)
  assert.equal(backupDue(sets, 0, at(9, 9)), true)
  assert.equal(backupDue(sets, at(4, 12), at(20, 9)), true)
  assert.equal(backupDue(sets, at(6, 9), at(20, 9)), false)
})
test('every listed exercise is in the library', () => {
  const planned = Object.values(splits).flatMap(Object.values).flat().map(([e]) => e)
  assert.deepEqual([...planned, ...bodyweight].filter(e => !Object.values(library).flat().includes(e)), [])
})
test('backups read both formats and reject bad routines', () => {
  const routines = [{ name: 'Mine', exercises: [['Squat', 3], ['Bench', 2, 6, 10, 'Slow'], ['Dip', 3, 'To failure']] }]
  assert.deepEqual(readBackup(sets), { sets, routines: [], notes: {}, measurements: [], order: null })
  assert.deepEqual(readBackup({ sets, routines }), { sets, routines, notes: {}, measurements: [], order: null })
  assert.deepEqual(readBackup({ sets, routines, notes: { Squat: 'Low bar' } }).notes, { Squat: 'Low bar' })
  for (const bad of [null, {}, { sets, routines, measurements: [{ at: 1, weight: 'x' }] }, { sets, routines, measurements: [{ at: 1, foo: 5 }] }, { sets, routines, order: 'Push 1' }, { sets, routines, notes: null }, { sets, routines, notes: { Squat: 1 } }, { sets: [{ ...sets[0], warmup: 'x' }], routines }, { sets, routines: [{ name: 'x' }] }, { sets, routines: [{ name: 'x', exercises: [['Squat', 1e9]] }] }, { sets, routines: [{ name: 'x', exercises: [['Squat', 'Slow']] }] }, { sets, routines: [{ name: 'x', exercises: [['Squat', 3, 'Slow', 6]] }] }]) assert.throws(() => readBackup(bad))
})
test('a day is titled by what was trained most', () => {
  const day = [set('Crunch', 0, 1), set('bench press', 60, 2), set('Push-Up', 0, 3)]
  assert.equal(trained(day), 'Chest, Core')
  assert.equal(trained([set('My lift', 5, 1)]), 'Workout')
})
test('routine rep targets can be blank, single or reversed', () => {
  assert.deepEqual(routineItem('Squat', 3), ['Squat', 3])
  assert.deepEqual(routineItem('Squat', 3, 8), ['Squat', 3, 8, 8])
  assert.deepEqual(routineItem('Squat', 3, undefined, 8), ['Squat', 3, 8, 8])
  assert.deepEqual(routineItem('Squat', 3, 12, 8), ['Squat', 3, 8, 12])
})
test('cues survive with or without rep targets', () => {
  assert.deepEqual(routineItem('Dip', 3, undefined, undefined, ' To failure '), ['Dip', 3, 'To failure'])
  assert.deepEqual(readItem(['Dip', 3, 'To failure']), { exercise: 'Dip', sets: 3, low: undefined, high: undefined, cue: 'To failure' })
  assert.deepEqual(readItem(['Dip', 3, 6, 8, 'Slow']), { exercise: 'Dip', sets: 3, low: 6, high: 8, cue: 'Slow' })
  assert.equal(newExercise([], ['Push-Up Plus', 3, 'To failure'], 0).rows[0].reps, null)
  for (const list of Object.values(splits).flatMap(Object.values)) readBackup({ sets: [], routines: [{ name: 'x', exercises: list }] })
})
test('every exercise has a guide', () => {
  for (const name of Object.values(library).flat()) {
    const g = guide(name)
    assert.ok(g && /^[\w-]{11}$/.test(g.video) && g.main && g.steps.length >= 4 && g.steps.every(s => /[.]$/.test(s)), name)
  }
  assert.equal(guide(' bench press ').main, 'Chest')
  assert.equal(guide('My lift'), null)
})
test('the body picture can show every muscle in the guides', () => {
  for (const name of Object.values(library).flat()) {
    const g = guide(name)
    for (const muscle of [...parts(g.main), ...parts(g.helpers)]) assert.ok(drawn.has(muscle), `${name}: ${muscle}`)
    assert.match(picture(g.main, g.helpers), /class="main"/, name)
    assert.match(closeUp(g.main), /^<svg viewBox="(-?[\d.]+ ){3}[\d.]+".*class="main" d="M/, name)
  }
  assert.deepEqual(parts('Front and side shoulders'), ['front shoulders', 'side shoulders'])
  assert.deepEqual(parts('Triceps (long head)'), ['triceps'])
})
test('every exercise has an alternative from the library', () => {
  const known = Object.values(library).flat()
  for (const name of known) assert.ok(alternatives(name).length, name)
  assert.deepEqual(swaps.flat().filter(name => !known.includes(name)), [])
  assert.equal(alternatives('bench press')[0], 'Machine Chest Press')
  assert.deepEqual(alternatives('My lift'), [])
})
test('swapping keeps finished sets and moves the rest', () => {
  const card = { exercise: 'Squat', low: 4, high: 6, cue: 'Standing.', rows: [{ weight: 40, reps: 5, warmup: true }, { weight: 80, reps: 5, at: 1 }, { weight: 80, reps: 5 }, { weight: 80, reps: 5 }] }
  const [old, next] = swap([], card, 'Leg Press', 9)
  assert.deepEqual(old.rows, [card.rows[1]])
  assert.deepEqual(next, { exercise: 'Leg Press', low: 4, high: 6, rows: Array(2).fill({ weight: null, reps: 4 }) })
  assert.equal(swap([], { ...card, rows: [{ weight: 1, reps: 1 }], cue: 'To failure.' }, 'Leg Press', 9)[0].cue, 'To failure.')
})
test('swapping to a new exercise estimates its weight from the old one', () => {
  const bench = Array.from({ length: 4 }, (_, i) => ({ exercise: 'Bench Press', weight: 70, reps: 6, at: 1 + i }))
  const to = (name, sets = bench, card = {}) => swap(sets, { exercise: 'Bench Press', low: 4, high: 6, rows: [{}, {}], ...card }, name, 99).at(-1)
  assert.deepEqual(to('Incline Bench Press').rows, Array(2).fill({ weight: 55, reps: 4 }))
  assert.equal(to('Incline Bench Press').tip, 'First time: try about 55 kg, estimated from your Bench Press (70 kg × 6). Change it if it feels wrong.')
  assert.deepEqual(['Decline Bench Press', 'Machine Chest Press', 'Dumbbell Bench Press'].map(n => to(n).rows[0].weight), [70, 62.5, 27.5])
  assert.match(to('Dumbbell Bench Press').tip, /27.5 kg in each hand/)
  assert.deepEqual(to('Machine Chest Press', bench, { low: undefined, high: undefined }).rows[0], { weight: 62.5, reps: 6 })
  // Its own history wins, a chain of swaps still finds the bench press, and with nothing to go on it stays blank.
  assert.equal(to('Incline Bench Press', [...bench, { exercise: 'Incline Bench Press', weight: 40, reps: 4, at: 9 }]).rows[0].weight, 40)
  assert.equal(to('Incline Bench Press', bench, { exercise: 'Machine Chest Press' }).rows[0].weight, 55)
  assert.equal(to('Machine Chest Press', []).rows[0].weight, null)
  assert.equal(to('Push-Up').rows[0].weight, 0)
  const known = Object.values(library).flat()
  assert.deepEqual([...Object.keys(typical), ...eachHand].filter(n => !known.includes(n)), [])
})
test('calories count training time, not long breaks or the time between workouts', () => {
  const min = 60000, at0 = at(1, 9)
  const done = (session, ...mins) => mins.map(m => ({ ...set('Squat', 80, at0 + m * min), ...(session && { session: at0 }) }))
  assert.equal(calories(done(true, 5, 10, 20, 30), [{ at: 1, weight: 80 }]), 140) // 30 minutes
  assert.equal(calories(done(true, 5, 10, 300), [{ at: 1, weight: 80 }]), 93) // 5 + 5 + 10 minutes
  assert.equal(calories(done(false, 5, 10, 20, 30), [{ at: 1, weight: 80 }]), 117) // older sets: from the first one
  assert.equal(calories([...done(false, 0, 6), ...done(false, 1440, 1446)], [{ at: at(9, 12), weight: 100 }]), 70) // measured later: still the best guess
  assert.equal(calories([...done(true, 60), ...done(false, 1440, 1450)], [{ at: at(1, 12), weight: 100 }, { at: at(2, 12), weight: 50 }]), 88) // each day by its own weight
  assert.equal(calories([], []), 0)
})
test('the next routine follows the last one done', () => {
  const did = (routine, t = at(5, 9), names = ['Squat']) => names.map((n, i) => ({ ...set(n, 80, t + i), session: t, ...(routine && { routine }) }))
  const next = (sets, own = []) => nextRoutine(sets, own)?.name
  const order = ['Push 1', 'Pull 1', 'Legs 1', 'Push 2', 'Pull 2', 'Legs 2']
  order.forEach((name, i) => assert.equal(next(did(name)), order[(i + 1) % 6]))
  assert.equal(next(did('Upper')), 'Lower')
  assert.equal(next([...did('Pull 1', at(6, 9)), ...did('Push 1')]), 'Legs 1')
  // The user's own version of a built-in routine is used, and other own routines rotate among themselves.
  const mine = [{ name: 'Pull 1', exercises: [['Shrug', 3]] }, { name: 'A', exercises: [['Shrug', 3]] }, { name: 'B', exercises: [['Shrug', 3]] }]
  assert.deepEqual(nextRoutine(did('Push 1'), mine).exercises, [['Shrug', 3]])
  assert.equal(next(did('A'), mine), 'B')
  // Older sets have no name, so it goes by what was done; anything unrecognised is skipped.
  const push = splits['Push pull legs']['Push 1'].map(([e]) => e)
  assert.equal(next(did(null, at(5, 9), push.slice(0, 4))), 'Pull 1')
  assert.equal(next([...did('Workout', at(6, 9), ['Shrug']), ...did('Push 1')]), 'Pull 1')
  assert.equal(next(did(null)), 'Push 1')
  // The user's own order; routines outside it are skipped and deleted ones ignored.
  const by = (sets, order) => nextRoutine(sets, mine, order).name
  assert.equal(by(did('Push 1'), ['Push 1', 'Legs 1', 'A']), 'Legs 1')
  assert.equal(by(did('A'), ['Push 1', 'Legs 1', 'A']), 'Push 1')
  assert.equal(by([...did('Upper', at(6, 9)), ...did('Legs 1')], ['Push 1', 'Legs 1', 'A']), 'A')
  assert.equal(by([], ['Gone', 'Legs 2', 'A']), 'Legs 2')
  assert.equal(by(did('Push 1'), ['Gone']), 'Pull 1')
  assert.throws(() => merge([], [{ ...sets[0], routine: 1 }]))
})
test('a past workout can be corrected without touching the others', () => {
  const old = [0, 1].map(i => ({ ...set('Squat', 80 + i, at(3, 9) + i), session: at(3, 9), set: i, routine: 'Pull 1' }))
  const others = [set('Squat', 60, at(1, 9)), set('Bench', 50, at(4, 9))]
  const edit = { start: at(3, 9), routine: 'Legs 1', exercises: [{ exercise: 'squat ', rows: [{ ...old[1], weight: 90 }, { weight: 95, reps: 3 }] }, { exercise: 'Leg Press', rows: [{ weight: 100, reps: 8, warmup: true }] }] }
  const same = revise([...others, ...old], old, edit, 0)
  assert.deepEqual(same, [others[0],
    { exercise: 'Squat', weight: 90, reps: 5, at: at(3, 9) + 1, session: at(3, 9), set: 0, routine: 'Legs 1' },
    { exercise: 'Squat', weight: 95, reps: 3, at: at(3, 9) + 2, session: at(3, 9), set: 1, routine: 'Legs 1' },
    { exercise: 'Leg Press', weight: 100, reps: 8, at: at(3, 9) + 3, session: at(3, 9), set: 0, routine: 'Legs 1', warmup: true }, others[1]])
  // Moved right onto another workout: no set may replace another.
  const moved = revise([...others, ...old], old, edit, at(4, 9) - at(3, 9) - 1)
  assert.equal(moved.length, 5)
  assert.equal(new Set(moved.map(s => s.at)).size, 5)
  assert.throws(() => revise(old, old, { ...edit, exercises: [{ exercise: 'Squat', rows: [{ weight: 1, reps: null }] }] }, 0))
})
test('measurements are kept per day and give body facts', () => {
  let list = setMeasures([], at(2, 12), { weight: 80, height: 180 })
  list = setMeasures(list, at(1, 12), { weight: 82 })
  list = setMeasures(list, at(2, 12), { fat: 20, height: null })
  assert.deepEqual(list, [{ at: at(1, 12), weight: 82 }, { at: at(2, 12), weight: 80, fat: 20 }])
  assert.deepEqual(bodyFacts(list), [['Lean mass', '64.0 kg']])
  assert.deepEqual(bodyFacts([{ at: 1, weight: 81, height: 180, waist: 90 }]), [['BMI', '25.0'], ['Waist ÷ height', '0.50']])
  assert.deepEqual(setMeasures(list, at(1, 12), { weight: null }).length, 1)
  assert.deepEqual(mergeMeasures(list, [{ at: at(1, 12), weight: 99, waist: 90 }, { at: at(3, 12), weight: 79 }]),
    [{ at: at(1, 12), weight: 82, waist: 90 }, list[1], { at: at(3, 12), weight: 79 }])
})
test('merge keeps logged sets, adds missing ones, rejects bad files', () => {
  assert.deepEqual(merge(sets.slice(2), sets), sets)
  assert.throws(() => merge(sets, { a: 1 }))
  assert.throws(() => merge(sets, [{ exercise: 'Squat', weight: '80', reps: 5, at: 1 }]))
})
