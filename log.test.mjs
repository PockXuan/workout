import test from 'node:test'
import assert from 'node:assert/strict'
import { onDay, exercises, canonicalName, lastSession, progress, plates, plan, nextStep, weeks, records, volume, isBarbell, merge } from './log.js'
import { barbell, library, splits } from './exercises.js'

const at = (d, h) => new Date(2026, 0, d, h).getTime()
const set = (exercise, weight, t) => ({ exercise, weight, reps: 5, at: t })
const sets = [set('Squat', 80, at(1, 9)), set('Squat', 90, at(3, 9)), set('Squat', 95, at(3, 10)),
  set('Bench', 60, at(4, 9)), set('Squat', 100, at(5, 9))]

test('last session is the latest earlier day for that exercise', () => {
  assert.deepEqual(lastSession(sets, 'squat ', at(5, 10)).map(s => s.weight), [90, 95])
  assert.deepEqual(lastSession(sets, 'Deadlift', at(5, 10)), [])
})
test('onDay only holds that day', () => assert.equal(onDay(sets, at(5, 10)).length, 1))
test('progress gives the best and total of each session', () => {
  assert.deepEqual(progress(sets, 'squat'), { weighted: true, points: [
    { at: at(1, 9), best: 80, total: 400 }, { at: at(3, 9), best: 95, total: 925 }, { at: at(5, 9), best: 100, total: 500 }] })
  assert.deepEqual(progress([set('Push-Up', 0, 1), set('Push-Up', 0, 2)], 'Push-Up'),
    { weighted: false, points: [{ at: 1, best: 5, total: 10 }] })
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
test('plan counts sets done that day', () => {
  assert.deepEqual(plan('Legs', sets, at(3, 12))[0], { exercise: 'Squat', target: 3, low: 6, high: 10, done: 2 })
  assert.equal(plan('Legs', sets, at(4, 12))[0].done, 0)
  assert.deepEqual(plan('', sets, at(3, 12)), [])
})
test('every planned exercise is in the library and workout names are unique', () => {
  const known = Object.values(library).flat()
  const workouts = Object.values(splits).flatMap(Object.entries)
  assert.deepEqual(workouts.flatMap(([, list]) => list.map(([e]) => e)).filter(e => !known.includes(e)), [])
  assert.equal(new Set(workouts.map(([name]) => name)).size, workouts.length)
})
test('nextStep moves forward, wraps to skipped exercises, then ends', () => {
  const steps = [1, 0, 3].map((done, i) => ({ exercise: 'abc'[i], target: 3, done }))
  assert.equal(nextStep(steps).exercise, 'a')
  assert.equal(nextStep(steps, 'a').exercise, 'b')
  assert.equal(nextStep(steps, 'c').exercise, 'a')
  assert.equal(nextStep([{ exercise: 'a', target: 3, done: 3 }], 'a'), undefined)
})
test('weeks count distinct days, starting on Monday', () => {
  // 1 January 2026 is a Thursday, so 1, 3 and 4 January share a week and 5 January starts the next.
  assert.deepEqual(weeks(sets, at(5, 10)).slice(-2), [{ start: at(-2, 0), days: 3 }, { start: at(5, 0), days: 1 }])
})
test('records need an earlier session to beat', () => {
  assert.deepEqual(records(sets, at(5, 10)), [{ exercise: 'Squat', best: 100, unit: 'kg' }])
  assert.deepEqual(records(sets, at(4, 10)), [])
  assert.equal(volume(sets.slice(0, 2)), 850)
})
test('merge keeps logged sets, adds missing ones, rejects bad files', () => {
  assert.deepEqual(merge(sets.slice(2), sets), sets)
  assert.throws(() => merge(sets, { a: 1 }))
  assert.throws(() => merge(sets, [{ exercise: 'Squat', weight: '80', reps: 5, at: 1 }]))
})
