import { useEffect, useState } from 'react'
import { Pause, Play, RotateCcw, Timer } from 'lucide-react'
import { pauseTimer, remainingMs, resumeTimer, startTimer } from '../lib/timer'
import type { TimerState } from '../lib/types'

export default function RestTimer({ timer, onChange }: { timer: TimerState; onChange: (timer: TimerState) => void }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const tick = () => setNow(Date.now())
    const id = window.setInterval(tick, 500)
    window.addEventListener('focus', tick)
    document.addEventListener('visibilitychange', tick)
    return () => { window.clearInterval(id); window.removeEventListener('focus', tick); document.removeEventListener('visibilitychange', tick) }
  }, [])
  const seconds = Math.ceil(remainingMs(timer, now) / 1000)
  const running = timer.endAt !== null && seconds > 0
  const label = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
  return <aside className={`rest-timer ${timer.endAt !== null || timer.remainingMs > 0 ? 'is-active' : ''}`} aria-label="Đồng hồ nghỉ">
    <div className="timer-top"><span><Timer size={18} /> {timer.endAt !== null && seconds === 0 ? 'Hết giờ nghỉ' : 'Nghỉ giữa set'}</span><strong role="timer" aria-label={`Còn ${seconds} giây`}>{label}</strong>
      <button className="icon-button" disabled={seconds === 0} aria-label={running ? 'Tạm dừng đồng hồ' : 'Tiếp tục đồng hồ'} onClick={() => onChange(running ? pauseTimer(timer, Date.now()) : resumeTimer(timer, Date.now()))}>{running ? <Pause size={18} /> : <Play size={18} />}</button>
      <button className="icon-button" aria-label="Đặt lại đồng hồ" onClick={() => onChange({ endAt: null, remainingMs: 0 })}><RotateCcw size={18} /></button>
    </div>
    <div className="timer-presets">{[60, 90, 120].map(sec => <button className="chip" key={sec} onClick={() => onChange(startTimer(sec, Date.now()))}>{sec}s</button>)}
      {timer.endAt !== null && seconds === 0 && <span className="accent">Hết giờ nghỉ</span>}
    </div>
    <span className="sr-only" role="status">{timer.endAt !== null && seconds === 0 ? 'Hết giờ nghỉ' : ''}</span>
    <p className="fine">Mở lại tab để xem giờ còn lại chính xác. Không bảo đảm thông báo khi khóa màn hình.</p>
  </aside>
}
