export type Group = 'Đẩy' | 'Chân' | 'Core' | 'Lưng & kiểm soát' | 'Cardio' | 'Linh hoạt'
export type Level = 'Nền tảng' | 'Trung cấp' | 'Nâng cao'
export interface Exercise {
  id: string
  name: string
  english: string
  group: Group
  level: Level
  target: string
  steps: string[]
  breathing: string
  mistakes: string
  easier: string
  harder: string
  space: string
  source: string
  video?: { id: string; language: 'VI' | 'EN'; durationSec: number | null; title: string }
}
export interface Block {
  id: string
  exerciseIds: string[]
  sets: number
  target: string
  unit: 'lần' | 'giây'
  workSec: number
  restSec: number
  note?: string
}
export interface Session {
  id: string
  name: string
  kind: 'strength' | 'cardio' | 'light' | 'football' | 'rest'
  summary: string
  warmupMin: number
  cooldownMin: number
  transitionMin: number
  blocks: Block[]
  warmup: string[]
  cooldown: string[]
}
export interface Skill {
  id: string
  name: string
  tag: string
  prerequisite: string
  stages: string[]
  warning: string
  source: string
  trackable: boolean
}
export type Slot = 'am' | 'pm'
export type Mode = 'full' | 'short' | 'recovery'
export interface SetResult { value: string; done: boolean }
export interface BlockLog { exerciseId: string; skillId?: string; sets: SetResult[] }
export interface SessionLog {
  date: string
  slot: Slot
  sessionId: string
  mode: Mode
  completed: boolean
  note: string
  blocks: Record<string, BlockLog>
}
export interface TimerState { endAt: number | null; remainingMs: number }
export interface AppData {
  schemaVersion: 1
  logs: Record<string, SessionLog>
  skills: Record<string, number[]>
  timer: TimerState
}
