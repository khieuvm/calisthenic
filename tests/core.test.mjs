import assert from 'node:assert/strict'
import test from 'node:test'
import { EXERCISES } from '../src/data/exercises.ts'
import { SKILLS } from '../src/data/skills.ts'
import { WEEK, SESSIONS, MORNING, UPPER_A, durationMin, effectiveSession, replacementSkills } from '../src/data/program.ts'
import { localISO, parseDate, weekDates, weekIndex } from '../src/lib/dates.ts'
import { blockLog, createLog, emptyData, loadData, logKey, parseBackup, previousResult, saveData, STORAGE_KEY, validateData } from '../src/lib/storage.ts'
import { pauseTimer, remainingMs, resumeTimer, startTimer } from '../src/lib/timer.ts'

test('Schedule has four strength afternoons, football Thursday and recovery weekend', () => {
  assert.deepEqual(WEEK.filter(d => d.pm.kind === 'strength').map(d => d.name), ['T2', 'T3', 'T4', 'T6'])
  assert.equal(WEEK[3].pm.kind, 'football')
  assert.equal(WEEK[3].am.kind, 'light')
  assert.equal(WEEK[2].pm.id, 'upper-b')
  assert.equal(WEEK[4].pm.id, 'lower-b')
  assert.ok(WEEK.slice(5).every(d => d.am.kind === 'rest' && d.pm.kind === 'rest'))
  for (const day of WEEK.slice(0, 5)) {
    assert.equal(durationMin(day.am), 20)
    assert.equal(durationMin(effectiveSession(day.am, 'short')), 7)
  }
})

test('Duration budget includes work, rests, warmup, transitions and cooldown', () => {
  for (const session of SESSIONS.filter(s => s.kind === 'strength')) {
    assert.ok(durationMin(session) >= 55 && durationMin(session) <= 65, `${session.id}: ${durationMin(session)}`)
    assert.equal(session.blocks.reduce((n, b) => n + b.sets, 0), 18)
    assert.equal(durationMin(effectiveSession(session, 'recovery')), 8)
  }
  const short = effectiveSession(MORNING, 'short')
  assert.equal(short.blocks.length, 1)
  assert.equal(short.blocks[0].workSec, 240)
  assert.equal(MORNING.blocks[0].workSec, 840)
})

test('Every block references known floor/wall exercises; flips/bar skills cannot replace blocks', () => {
  assert.equal(new Set(EXERCISES.map(e => e.id)).size, EXERCISES.length)
  for (const session of SESSIONS) {
    for (const block of session.blocks) {
      for (const id of block.exerciseIds) assert.ok(EXERCISES.some(e => e.id === id), id)
      for (const skill of replacementSkills(session.id, block.id)) assert.ok(SKILLS.some(s => s.id === skill && s.trackable))
      assert.ok(!replacementSkills(session.id, block.id).includes('flips'))
      assert.ok(!replacementSkills(session.id, block.id).includes('bar-skills'))
    }
  }
  assert.ok(SKILLS.filter(s => !s.trackable).every(s => s.stages.length === 0))
})

function memoryStorage() {
  const values = new Map([['gym-coach:log', '{"original":true}']])
  return { values, getItem: key => values.get(key) ?? null, setItem: (key, val) => values.set(key, val) }
}

test('Backup round trips independent morning/afternoon logs and never touches Gym keys', () => {
  const storage = memoryStorage()
  const data = emptyData()
  data.logs[logKey('2026-12-07', 'am')] = createLog('2026-12-07', 'am', MORNING)
  data.logs[logKey('2026-12-07', 'pm')] = createLog('2026-12-07', 'pm', UPPER_A)
  data.skills['l-sit'] = [0, 1]
  saveData(storage, data)
  assert.deepEqual(loadData(storage), data)
  assert.deepEqual(parseBackup(JSON.stringify(data)), data)
  assert.equal(storage.values.get('gym-coach:log'), '{"original":true}')
  assert.equal(storage.values.size, 2)
})

test('Malformed backups, impossible dates, unsupported versions and incompatible replacements are rejected atomically', () => {
  const storage = memoryStorage()
  const data = emptyData()
  saveData(storage, data)
  const bad = [
    '{',
    JSON.stringify({ ...data, schemaVersion: 2 }),
    JSON.stringify({ ...data, logs: { '__bad': {} } }),
    JSON.stringify({ ...data, skills: { flips: [0] } }),
    JSON.stringify({ ...data, skills: { 'l-sit': [0, 0] } }),
    JSON.stringify({ ...data, timer: { endAt: null, remainingMs: -1 } }),
  ]
  const log = createLog('2026-12-07', 'pm', UPPER_A)
  log.blocks.push = { ...blockLog(log, 'push'), skillId: 'flips' }
  bad.push(JSON.stringify({ ...data, logs: { [logKey(log.date, log.slot)]: log } }))
  const falseCompleted = createLog('2026-12-07', 'pm', UPPER_A)
  falseCompleted.completed = true
  bad.push(JSON.stringify({ ...data, logs: { '2026-12-07:pm': falseCompleted } }))
  for (const raw of bad) assert.throws(() => parseBackup(raw))
  assert.deepEqual(loadData(storage), data)
  assert.equal(storage.values.get('gym-coach:log'), '{"original":true}')
})

test('Storage read and write errors surface and corrupt data is not overwritten', () => {
  const blocked = { getItem() { throw new Error('blocked') }, setItem() { throw new Error('quota') } }
  assert.throws(() => loadData(blocked), /blocked/)
  assert.throws(() => saveData(blocked, emptyData()), /quota/)
  const storage = memoryStorage()
  storage.values.set(STORAGE_KEY, '{broken')
  assert.throws(() => loadData(storage), /JSON/)
  assert.equal(storage.values.get(STORAGE_KEY), '{broken')
})

test('Previous results match slot, session, mode, exercise and actual skill, and exclude future/same day', () => {
  const data = emptyData()
  for (const date of ['2026-11-23', '2026-11-30', '2026-12-07', '2026-12-14']) {
    const log = createLog(date, 'pm', UPPER_A)
    log.blocks.push = blockLog(log, 'push')
    log.blocks.push.sets[0] = { value: '10', done: true }
    data.logs[logKey(date, 'pm')] = log
  }
  data.logs['2026-11-30:pm'].blocks.push.skillId = 'planche'
  const current = data.logs['2026-12-07:pm']
  assert.equal(previousResult(data, current, 'push', 'wall-pushup')?.date, '2026-11-23')
  assert.equal(previousResult(data, current, 'push', 'wall-pushup', 'planche')?.date, '2026-11-30')
  assert.equal(previousResult(data, current, 'push', 'pushup'), undefined)
  validateData(data)
})

test('Replacement log round trips without adding sets or claiming the original exercise', () => {
  const data = emptyData()
  const log = createLog('2026-12-07', 'pm', UPPER_A)
  log.blocks['core-a'] = { ...blockLog(log, 'core-a'), skillId: 'l-sit' }
  data.logs['2026-12-07:pm'] = log
  const next = parseBackup(JSON.stringify(data))
  assert.equal(next.logs['2026-12-07:pm'].blocks['core-a'].skillId, 'l-sit')
  assert.equal(next.logs['2026-12-07:pm'].blocks['core-a'].sets.length, 3)
})

test('Local dates reject rollover and weekly navigation is independent of UTC midnight', () => {
  assert.throws(() => parseDate('2026-02-30'))
  assert.throws(() => parseDate('invalid'))
  assert.equal(weekIndex('2026-12-07'), 0)
  assert.equal(weekIndex('2026-12-13'), 6)
  assert.deepEqual(weekDates('2026-12-13'), ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13'])
  const previous = process.env.TZ
  try {
    process.env.TZ = 'Asia/Ho_Chi_Minh'
    assert.equal(localISO(new Date('2026-12-07T18:00:00Z')), '2026-12-08')
    process.env.TZ = 'America/Los_Angeles'
    assert.equal(localISO(new Date('2026-12-08T01:00:00Z')), '2026-12-07')
  } finally { if (previous === undefined) delete process.env.TZ; else process.env.TZ = previous }
})

test('Timer uses elapsed wall time across backgrounding, pause, resume, reload and reset', () => {
  const timer = startTimer(90, 1000)
  assert.equal(remainingMs(timer, 500), 90000)
  assert.equal(remainingMs(timer, 31234), 59766)
  const paused = pauseTimer(timer, 31234)
  assert.equal(remainingMs(paused, 100000), 59766)
  const resumed = resumeTimer(paused, 200000)
  assert.equal(remainingMs(resumed, 205000), 54766)
  assert.equal(remainingMs(JSON.parse(JSON.stringify(resumed)), 300000), 0)
  assert.equal(remainingMs({ endAt: null, remainingMs: 0 }, 400000), 0)
  assert.throws(() => startTimer(0, 0))
  assert.throws(() => startTimer(4000, 0))
})
