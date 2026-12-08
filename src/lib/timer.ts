import type { TimerState } from './types.ts'

export function remainingMs(timer: TimerState, now: number): number {
  return timer.endAt === null ? timer.remainingMs : Math.min(timer.remainingMs, Math.max(0, timer.endAt - now))
}
export function startTimer(seconds: number, now: number): TimerState {
  if (!Number.isFinite(seconds) || seconds <= 0 || seconds > 3600) throw new Error('Thời gian phải lớn hơn 0 và tối đa 60 phút.')
  return { endAt: now + seconds * 1000, remainingMs: seconds * 1000 }
}
export function pauseTimer(timer: TimerState, now: number): TimerState {
  return { endAt: null, remainingMs: remainingMs(timer, now) }
}
export function resumeTimer(timer: TimerState, now: number): TimerState {
  return timer.remainingMs > 0 ? { ...timer, endAt: now + timer.remainingMs } : timer
}
