import test from 'node:test'
import assert from 'node:assert/strict'
import { today, canonicalName, lastSession, merge } from './log.js'

const at = (d, h) => new Date(2026, 0, d, h).getTime()
const set = (exercise, weight, t) => ({ exercise, weight, reps: 5, at: t })
const sets = [set('Squat', 80, at(1, 9)), set('Squat', 90, at(3, 9)), set('Squat', 95, at(3, 10)),
  set('Bench', 60, at(4, 9)), set('Squat', 100, at(5, 9))]

test('last session is the latest earlier day for that exercise', () => {
  assert.deepEqual(lastSession(sets, 'squat ', at(5, 10)).map(s => s.weight), [90, 95])
  assert.deepEqual(lastSession(sets, 'Deadlift', at(5, 10)), [])
})
test('today only holds the current day', () => assert.equal(today(sets, at(5, 10)).length, 1))
test('names reuse the existing spelling', () => {
  assert.equal(canonicalName(sets, ' SQUAT'), 'Squat')
  assert.equal(canonicalName(sets, ' Row '), 'Row')
})
test('merge keeps logged sets, adds missing ones, rejects bad files', () => {
  assert.deepEqual(merge(sets.slice(2), sets), sets)
  assert.throws(() => merge(sets, { a: 1 }))
  assert.throws(() => merge(sets, [{ exercise: 'Squat', weight: '80', reps: 5, at: 1 }]))
})
