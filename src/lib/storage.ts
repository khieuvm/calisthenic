import { EXERCISES } from '../data/exercises.ts'
import { SESSIONS, effectiveSession, replacementSkills, WEEK } from '../data/program.ts'
import { SKILLS } from '../data/skills.ts'
import { parseDate, weekIndex } from './dates.ts'
import type { AppData, BlockLog, Mode, Session, SessionLog, Slot } from './types.ts'

export const STORAGE_KEY = 'calisthenic:data'
export const emptyData = (): AppData => ({ schemaVersion: 1, logs: {}, skills: {}, timer: { endAt: null, remainingMs: 0 } })
export const logKey = (date: string, slot: Slot) => `${date}:${slot}`
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const finite = (value: unknown, min: number, max: number): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max
const text = (value: unknown, max: number): value is string => typeof value === 'string' && value.length <= max
const safeRecord = (value: unknown): value is Record<string, unknown> =>
  isRecord(value) && Object.keys(value).every(key => !['__proto__', 'constructor', 'prototype'].includes(key))
const isMode = (value: unknown): value is Mode => value === 'full' || value === 'short' || value === 'recovery'

export function validateData(value: unknown): asserts value is AppData {
  const fail = (): never => { throw new Error('Sao lưu không đúng cấu trúc/phiên bản hoặc có dữ liệu không hợp lệ. Dữ liệu hiện tại chưa được thay đổi.') }
  if (!isRecord(value) || value.schemaVersion !== 1 || !safeRecord(value.logs) || !safeRecord(value.skills) || !isRecord(value.timer)) return fail()
  const timer = value.timer
  if (!(timer.endAt === null || finite(timer.endAt, 0, 8640000000000000)) || !finite(timer.remainingMs, 0, 3600000)) fail()
  if (Object.keys(value.logs).length > 20000) fail()
  for (const [key, log] of Object.entries(value.logs)) {
    if (!isRecord(log) || !text(log.date, 10) || (log.slot !== 'am' && log.slot !== 'pm')) return fail()
    try { parseDate(log.date) } catch { return fail() }
    if (key !== `${log.date}:${log.slot}` || !isMode(log.mode) || typeof log.completed !== 'boolean' || !text(log.note, 2000) || !safeRecord(log.blocks)) return fail()
    const slot = log.slot === 'am' ? 'am' : 'pm'
    const base = WEEK[weekIndex(log.date)][slot]
    if (log.sessionId !== base.id || (log.mode === 'short' && !['morning', 'morning-light'].includes(base.id))) fail()
    if ((base.kind === 'rest' || base.kind === 'football') && log.mode !== 'full') fail()
    const session = effectiveSession(base, log.mode)
    const blocks = log.blocks
    for (const [id, b] of Object.entries(blocks)) {
      const def = session.blocks.find(block => block.id === id)
      if (!def || !isRecord(b) || typeof b.exerciseId !== 'string' || !def.exerciseIds.includes(b.exerciseId) || !Array.isArray(b.sets) || b.sets.length !== def.sets) return fail()
      if (b.skillId !== undefined && (typeof b.skillId !== 'string' || !replacementSkills(session.id, id).includes(b.skillId))) fail()
      for (const set of b.sets) {
        if (!isRecord(set) || !text(set.value, 5) || (set.value !== '' && !/^\d{1,4}(?:[.,]\d)?$/.test(set.value)) || typeof set.done !== 'boolean') fail()
      }
    }
    if (log.completed && session.blocks.some(def => {
      const saved = blocks[def.id]
      return !isRecord(saved) || !Array.isArray(saved.sets) || !saved.sets.every(set => isRecord(set) && set.done === true)
    })) fail()
  }
  for (const [id, stages] of Object.entries(value.skills)) {
    const skill = SKILLS.find(s => s.id === id && s.trackable)
    if (!skill || !Array.isArray(stages) || new Set(stages).size !== stages.length || !stages.every(n => Number.isInteger(n) && n >= 0 && n < skill.stages.length)) fail()
  }
}
export function parseBackup(raw: string): AppData {
  if (raw.length > 10_000_000) throw new Error('File quá lớn (tối đa 10 MB).')
  let value: unknown
  try { value = JSON.parse(raw) } catch { throw new Error('File JSON bị lỗi. Dữ liệu hiện tại chưa được thay đổi.') }
  validateData(value)
  return value
}
export function loadData(storage: Pick<Storage, 'getItem'>): AppData {
  const raw = storage.getItem(STORAGE_KEY)
  return raw === null ? emptyData() : parseBackup(raw)
}
export function saveData(storage: Pick<Storage, 'setItem'>, data: AppData) {
  validateData(data)
  storage.setItem(STORAGE_KEY, JSON.stringify(data))
}
export function createLog(date: string, slot: Slot, session: Session, mode: Mode = 'full'): SessionLog {
  return { date, slot, sessionId: session.id, mode, completed: false, note: '', blocks: {} }
}
export function blockLog(log: SessionLog, blockId: string): BlockLog {
  const base = SESSIONS.find(s => s.id === log.sessionId)
  if (!base) throw new Error('Không tìm thấy buổi tập.')
  const def = effectiveSession(base, log.mode).blocks.find(b => b.id === blockId)
  if (!def) throw new Error('Không tìm thấy block tập.')
  return log.blocks[blockId] ?? { exerciseId: def.exerciseIds[0], sets: Array.from({ length: def.sets }, () => ({ value: '', done: false })) }
}
export function previousResult(data: AppData, log: SessionLog, blockId: string, exerciseId: string, skillId?: string) {
  if (!EXERCISES.some(e => e.id === exerciseId)) throw new Error('Bài tập không hợp lệ.')
  return Object.values(data.logs)
    .filter(l => l.date < log.date && l.slot === log.slot && l.sessionId === log.sessionId && l.mode === log.mode && l.blocks[blockId]?.exerciseId === exerciseId && l.blocks[blockId].skillId === skillId && l.blocks[blockId].sets.some(s => s.done || s.value !== ''))
    .sort((a, b) => b.date.localeCompare(a.date))[0]
}
