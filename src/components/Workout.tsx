import { Check, ChevronRight, Play } from 'lucide-react'
import { blockLog, previousResult } from '../lib/storage'
import { durationMin, effectiveSession, replacementSkills } from '../data/program'
import { SKILLS } from '../data/skills'
import { exerciseById } from '../data/exercises'
import ExerciseGuide from './ExerciseGuide'
import type { AppData, BlockLog, Mode, Session, SessionLog } from '../lib/types'

interface Props {
  base: Session
  log: SessionLog | undefined
  data: AppData
  onStart: () => void
  onUpdate: (log: SessionLog) => void
  onMode: (mode: Mode) => void
  onRest: (seconds: number) => void
}
export default function Workout({ base, log, data, onStart, onUpdate, onMode, onRest }: Props) {
  const mode = log?.mode ?? 'full'
  const session = effectiveSession(base, mode)
  const total = session.blocks.reduce((n, b) => n + b.sets, 0)
  const done = session.blocks.reduce((n, b) => n + (log ? blockLog(log, b.id).sets.filter(s => s.done).length : 0), 0)
  const updateBlock = (id: string, value: BlockLog) => {
    if (log) onUpdate({ ...log, completed: false, blocks: { ...log.blocks, [id]: value } })
  }
  const minutes = Math.round(durationMin(session))
  return <div className="workout">
    <div className="session-heading">
      <div><p className="eyebrow">{session.kind === 'strength' ? 'CHẬM · ĐÚNG · ĐỀU' : session.kind === 'football' ? 'HÔM NAY RA SÂN' : 'THEO NHỊP CỦA BẠN'}</p><h3>{session.name}</h3></div>
      {minutes > 0 && <span className="duration">{minutes}<small>phút ≈</small></span>}
    </div>
    <p className="session-summary">{session.summary}</p>
    {base.kind === 'strength' && <p className="notice">Lịch thay thế gym, không tập cộng cả hai. Hai tuần đầu có thể chọn hồi phục hoặc kết thúc sớm khi mệt; không cần cố đủ thời lượng.</p>}
    {base.id.startsWith('upper') && <p className="notice">Không có xà: bài lưng/bả vai trên sàn chỉ hỗ trợ kiểm soát, không thay thế đầy đủ row/pull-up. Không dùng cửa/bàn làm điểm neo.</p>}
    {base.id === 'lower-b' && <p className="notice warning">Sau đá bóng: chân còn mỏi nhiều hoặc chưa hồi phục thì chọn “Hồi phục 8 phút” hoặc nghỉ. Đau thì dừng, không cố theo lịch.</p>}
    {base.kind !== 'rest' && base.kind !== 'football' && <div className="mode-row" aria-label="Chọn mức buổi tập">
      <button className={`chip ${mode === 'full' ? 'selected' : ''}`} onClick={() => onMode('full')}>Đầy đủ</button>
      {base.id.startsWith('morning') && <button className={`chip ${mode === 'short' ? 'selected' : ''}`} onClick={() => onMode('short')}>Rút gọn 7 phút</button>}
      <button className={`chip ${mode === 'recovery' ? 'selected' : ''}`} onClick={() => onMode('recovery')}>Hồi phục 8 phút</button>
    </div>}
    {session.warmup.length > 0 && <details className="warmup" open><summary>Khởi động{session.warmupMin > 0 ? ` · ${session.warmupMin} phút` : ''}</summary><ul>{session.warmup.map(line => <li key={line}>{line}</li>)}</ul></details>}
    {!log ? <button className="primary start-button" onClick={onStart}><Play size={18} /> {base.kind === 'rest' ? 'Ghi nhận ngày hồi phục' : 'Bắt đầu & lưu buổi tập'}<ChevronRight size={18} /></button> : <>
      {total > 0 && <div className="workout-progress"><span>{done}/{total} set đã tập</span><progress value={done} max={total} aria-label="Tiến độ buổi tập" /></div>}
      {session.blocks.map((block, index) => {
        const saved = blockLog(log, block.id)
        const exercise = exerciseById(saved.exerciseId)
        const skill = SKILLS.find(s => s.id === saved.skillId)
        const replacements = replacementSkills(session.id, block.id)
        const prev = previousResult(data, log, block.id, saved.exerciseId, saved.skillId)
        const name = skill?.name ?? exercise.name
        const unit = skill ? skill.id === 'pistol' ? 'lần' : 'giây' : block.unit
        return <article className="exercise-block" key={block.id} aria-label={`Bài ${index + 1}: ${name}`}>
          <div className="block-heading"><span className="block-number">{String(index + 1).padStart(2, '0')}</span><div><h4>{name}</h4><p className="fine">{skill ? `Thay ${exercise.name} · không cộng thêm set` : exercise.english}</p></div></div>
          {replacements.length > 0 && <details className="technique"><summary>Tùy chọn thay bằng skill · không dành cho người mới</summary>
            <label className="field-label">Chỉ chọn nếu đã đọc điều kiện ở mục Skill
              <select aria-label={`Skill thay block ${block.id}`} value={saved.skillId ?? ''} onChange={e => {
                const nextSkill = SKILLS.find(s => s.id === e.target.value)
                if (!window.confirm(nextSkill ? `${nextSkill.prerequisite}\n\n${nextSkill.warning}\n\nBạn đã đủ điều kiện và muốn thay block này? Kết quả block hiện tại sẽ được đặt lại, không cộng set.` : 'Quay về bài gốc và đặt lại kết quả block này?')) return
                updateBlock(block.id, { exerciseId: saved.exerciseId, ...(nextSkill ? { skillId: nextSkill.id } : {}), sets: saved.sets.map(() => ({ value: '', done: false })) })
              }}><option value="">Giữ bài gốc</option>{replacements.map(id => <option value={id} key={id}>{SKILLS.find(s => s.id === id)?.name}</option>)}</select>
            </label>
          </details>}
          {!skill && block.exerciseIds.length > 1 && <label className="field-label">Biến thể theo sức
            <select value={saved.exerciseId} onChange={e => {
              if (saved.sets.some(s => s.done || s.value) && !window.confirm('Đổi biến thể sẽ xóa kết quả block này trong buổi hiện tại. Tiếp tục?')) return
              updateBlock(block.id, { exerciseId: e.target.value, sets: saved.sets.map(() => ({ value: '', done: false })) })
            }}>{block.exerciseIds.map(id => <option value={id} key={id}>{exerciseById(id).name}</option>)}</select>
          </label>}
          <p className="prescription"><strong>{block.sets} set × {skill ? skill.id === 'pistol' ? '3–5 mỗi bên' : '5–15' : block.target} {unit}</strong>{block.restSec > 0 && <span> · nghỉ {block.restSec}s giữa set</span>}</p>
          <p className="fine">{skill ? `Tối đa ${Math.min(6, Math.floor((block.sets * block.workSec + (block.sets - 1) * block.restSec) / 60))} phút cho cả block, gồm nghỉ. Chọn bậc đang kiểm soát được, không thử bậc khó chỉ để đạt số lần/giây.` : `Khoảng ${Math.round(block.workSec)}s/set gồm chuyển động chậm${block.target.includes('mỗi bên') ? ' và cả hai bên' : ''}; dừng khi kỹ thuật giảm, không cần kéo dài cho đủ giờ.`}</p>
          {block.note && <p className="notice">{block.note}</p>}
          {prev && <p className="previous">Lần trước · {prev.date}: {prev.blocks[block.id].sets.map(s => s.value || (s.done ? '✓' : '—')).join(' / ')} {unit}</p>}
          {skill ? <div className="guide"><p>{skill.prerequisite}</p><p className="notice warning">{skill.warning}</p><p>Ghi bậc thực tế đã tập ở ghi chú; số lần/giây chỉ là gợi ý, dừng trước mất kiểm soát.</p><a className="text-link" href={skill.source} target="_blank" rel="noreferrer">Xem nguồn kỹ thuật ↗</a></div> : <details className="technique"><summary>Xem kỹ thuật & minh họa</summary><ExerciseGuide key={exercise.id} exercise={exercise} /></details>}
          <div className="set-list">{saved.sets.map((set, i) => <div className={`set-row ${set.done ? 'set-done' : ''}`} key={i}>
            <span>Set {i + 1}</span>
            <label><span className="sr-only">{name}, set {i + 1}, kết quả ({unit})</span><input inputMode="numeric" autoComplete="off" placeholder={unit} value={set.value} maxLength={4} onChange={e => {
              const value = e.target.value
              if (!/^\d{0,4}$/.test(value)) return
              updateBlock(block.id, { ...saved, sets: saved.sets.map((s, j) => j === i ? { ...s, value } : s) })
            }} /></label>
            <button className={`set-check ${set.done ? 'checked' : ''}`} aria-label={`${set.done ? 'Bỏ đánh dấu' : 'Xong'} ${name} set ${i + 1}`} aria-pressed={set.done} onClick={() => updateBlock(block.id, { ...saved, sets: saved.sets.map((s, j) => j === i ? { ...s, done: !s.done } : s) })}><Check size={18} />{set.done ? 'Đã xong' : 'Xong'}</button>
          </div>)}</div>
          {block.restSec > 0 && <button className="text-button" onClick={() => onRest(block.restSec)}>Bắt đầu nghỉ {block.restSec}s <ChevronRight size={16} /></button>}
        </article>
      })}
      {session.cooldown.length > 0 && <details className="warmup"><summary>Hạ nhiệt{session.cooldownMin > 0 ? ` · ${session.cooldownMin} phút` : ''}</summary><ul>{session.cooldown.map(line => <li key={line}>{line}</li>)}</ul></details>}
      {base.kind === 'strength' && <details className="warmup"><summary>Skill & cách tăng tiến</summary><p>Chỉ khi đủ nền tảng và còn tỉnh táo: mở tùy chọn thay bằng skill ở block phù hợp. Lựa chọn được lưu riêng, không tính là đã tập bài gốc, không cộng set ngoài lịch. Ghi rõ bậc thực tế trong ghi chú.</p><p>Khi đạt đầu trên số lần với kỹ thuật tốt ở nhiều buổi và hồi phục ổn, thử biến thể khó hơn với ít lần. Không tự nâng cấp vì đã qua một tuần.</p></details>}
      <label className="field-label note-label">Ghi chú thực tế / lý do giảm tải
        <textarea placeholder="Ví dụ: chân còn mỏi sau bóng, chuyển hồi phục…" value={log.note} maxLength={2000} onChange={e => onUpdate({ ...log, note: e.target.value })} />
      </label>
      <button className={log.completed ? 'secondary completed' : 'primary'} disabled={!log.completed && done < total} onClick={() => onUpdate({ ...log, completed: !log.completed })}>
        <Check size={18} />{log.completed ? 'Đã hoàn thành · bấm để mở lại' : 'Hoàn thành buổi tập'}
      </button>
      {done < total && <p className="fine">Đánh dấu các set thực sự đã tập để hoàn thành. Buổi dở dang vẫn được lưu, không cần cố tập khi mệt.</p>}
    </>}
    {base.kind === 'strength' && <p className="fine budget">Ước tính {minutes} phút gồm {session.warmupMin}′ khởi động, {Math.round(durationMin(session) - session.warmupMin - session.cooldownMin - session.transitionMin)}′ bài tập/nghỉ, {session.transitionMin}′ chuyển bài và {session.cooldownMin}′ hạ nhiệt. Thực tế có thể ngắn hơn; nghỉ lâu hơn khi cần.</p>}
  </div>
}
