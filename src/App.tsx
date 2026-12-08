import { useEffect, useRef, useState } from 'react'
import { ArrowDownToLine, ArrowUpFromLine, ArrowUpRight, Check, ChevronRight, Dumbbell, Footprints, House, Leaf, ShieldCheck, Sparkles, Sun, Sunset, Target, TrendingUp } from 'lucide-react'
import { EXERCISES } from './data/exercises'
import { WEEK } from './data/program'
import { SKILLS } from './data/skills'
import { SOURCES } from './data/sources'
import { localISO, parseDate, weekDates, weekIndex } from './lib/dates'
import { createLog, emptyData, loadData, logKey, parseBackup, saveData } from './lib/storage'
import { startTimer } from './lib/timer'
import type { AppData, Group, Level, Mode, SessionLog, Slot } from './lib/types'
import Workout from './components/Workout'
import RestTimer from './components/RestTimer'
import ExerciseGuide from './components/ExerciseGuide'

function errorText(error: unknown): string { return error instanceof Error ? error.message : 'Lỗi không xác định.' }
function initialState(): { data: AppData; error: string | null } {
  try { return { data: loadData(localStorage), error: null } }
  catch (error) { return { data: emptyData(), error: `Không đọc được dữ liệu: ${errorText(error)} Không ghi đè dữ liệu cũ. Hãy tải bản gốc trước khi xử lý hoặc thử tải lại trang.` } }
}
function download(raw: string, name: string) {
  const url = URL.createObjectURL(new Blob([raw], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url; link.download = name; link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function App() {
  const [initial] = useState(initialState)
  const [data, setData] = useState(initial.data)
  const [loadError, setLoadError] = useState(initial.error)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState('')
  const [date, setDate] = useState(localISO)
  const [slot, setSlot] = useState<Slot>('am')
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState<Group | ''>('')
  const [level, setLevel] = useState<Level | ''>('')
  const fileInput = useRef<HTMLInputElement>(null)
  const recoveryInput = useRef<HTMLInputElement>(null)
  const [importing, setImporting] = useState(false)
  const lastToday = useRef(localISO())
  const day = WEEK[weekIndex(date)]
  const base = day[slot]
  const log = data.logs[logKey(date, slot)]
  const dates = weekDates(date)
  const commit = (next: AppData) => {
    if (loadError) { setError(loadError); return }
    try { saveData(localStorage, next); setData(next); setError(null); setNotice('') }
    catch (err) { setError(`Chưa lưu thay đổi: ${errorText(err)} Hãy kiểm tra dung lượng/quyền lưu của trình duyệt. Dữ liệu trước đó được giữ nguyên.`) }
  }
  const updateLog = (next: SessionLog) => commit({ ...data, logs: { ...data.logs, [logKey(date, slot)]: next } })
  const changeMode = (mode: Mode) => {
    if (mode === (log?.mode ?? 'full')) return
    if (log && !window.confirm('Đổi chế độ sẽ thay buổi và xóa kết quả buổi hiện tại của khung giờ này. Bạn có thể xuất sao lưu trước. Tiếp tục?')) return
    updateLog({ ...createLog(date, slot, base, mode), note: log?.note ?? '' })
  }
  useEffect(() => {
    const updateDate = () => {
      const today = localISO()
      if (today === lastToday.current) return
      const previousToday = lastToday.current
      lastToday.current = today
      setDate(current => current === previousToday ? today : current)
    }
    const interval = window.setInterval(updateDate, 60000)
    window.addEventListener('focus', updateDate)
    return () => { window.clearInterval(interval); window.removeEventListener('focus', updateDate) }
  }, [])
  const filtered = EXERCISES.filter(ex => {
    const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').toLowerCase()
    return normalize(`${ex.name} ${ex.english}`).includes(normalize(query)) && (!group || ex.group === group) && (!level || ex.level === level)
  })
  const completed = Object.values(data.logs).filter(l => l.completed).length
  const importFile = async (file: File) => {
    if (file.size > 10_000_000) { setError('File quá lớn, tối đa 10 MB.'); return }
    setImporting(true)
    try {
      const next = parseBackup(await file.text())
      if (!window.confirm('Nhập bản sao lưu sẽ thay toàn bộ nhật ký, mốc skill và đồng hồ của Calis trên trình duyệt này. Không ảnh hưởng Gym. Tiếp tục?')) return
      commit(next)
    } catch (err) { setError(errorText(err)) }
    finally { setImporting(false); if (fileInput.current) fileInput.current.value = '' }
  }
  const restoreCorruptData = async (file: File) => {
    setImporting(true)
    try {
      if (file.size > 10_000_000) throw new Error('File quá lớn, tối đa 10 MB.')
      const next = parseBackup(await file.text())
      if (!window.confirm('Thay dữ liệu Calis đang lỗi bằng bản sao lưu này? Nên tải dữ liệu gốc trước. Dữ liệu Gym không bị thay đổi.')) return
      saveData(localStorage, next)
      setData(next); setLoadError(null); setError(null); setNotice('Đã khôi phục từ bản sao lưu.')
    } catch (err) { setError(`Không khôi phục được: ${errorText(err)}`) }
    finally { setImporting(false); if (recoveryInput.current) recoveryInput.current.value = '' }
  }
  return <>
    <a href="#today" className="skip-link">Đến lịch tập</a>
    <header className="site-header"><a className="logo" href="#today" aria-label="Calis — về hôm nay"><span className="logo-mark">c.</span><span>calis<span className="logo-dot">/</span><small>TẠI NHÀ</small></span></a><span className="header-note"><span className="live-dot" /> KHÔNG DỤNG CỤ. KHÔNG LÝ DO VỘI.</span><a className="header-link" href="#progress"><ShieldCheck size={16} /> Lưu trên máy</a></header>
    <main>
      <section className="hero">
        <div className="hero-copy"><p className="eyebrow"><span className="line" /> CHỈ CẦN BẠN & MỘT KHOẢNG SÀN</p><h1>Mạnh hơn.<br />Ngay <em>tại nhà.</em></h1><p>Từng lần đẩy. Từng nhịp thở. Một lịch tập rõ ràng để bạn bắt đầu và tiến bộ theo sức mình.</p><a className="primary" href="#today">Đến buổi tập <ArrowUpRight size={19} /></a><span className="hero-caption">5 ngày vận động · 4 buổi sức mạnh · 1 buổi bóng</span></div>
        <div className="hero-art" aria-hidden="true"><div className="art-ring ring-one" /><div className="art-ring ring-two" /><span className="art-label">BODYWEIGHT<br />BUILT DIFFERENT.</span><div className="bodyweight-art"><svg viewBox="0 0 360 270" fill="none"><path d="M37 226H330" stroke="#667569" strokeWidth="2" /><circle cx="112" cy="79" r="20" fill="#c3f56a" /><path d="M135 100L212 137L269 215M139 105L105 153L77 218M204 136L171 171L165 218" stroke="#c3f56a" strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" /><path d="M64 220H90M153 221H179M259 222H286" stroke="#e9f2d9" strokeWidth="8" strokeLinecap="round" /></svg></div><div className="art-bottom"><span>01 / NỀN TẢNG</span><span>CHẬM MÀ CHẮC <ArrowUpRight size={16} /></span></div></div>
      </section>
      <div className="principle-strip"><span><House size={18} /> Sàn nhà là phòng tập</span><span><Leaf size={18} /> Không cần tập kiệt sức</span><span><Target size={18} /> Tiến bộ, không đốt cháy giai đoạn</span></div>

      {(error || notice || loadError) && <div className={error || loadError ? 'banner error' : 'banner'} role={error || loadError ? 'alert' : 'status'}>{error || loadError || notice}
        {loadError && <div className="button-row"><button className="secondary" onClick={() => {
          try { const raw = localStorage.getItem('calisthenic:data'); if (raw === null) throw new Error('Không có dữ liệu gốc để tải.'); download(raw, 'calis-ban-goc.json') } catch (err) { setError(errorText(err)) }
        }}>Tải dữ liệu gốc</button><button className="secondary" disabled={importing} onClick={() => recoveryInput.current?.click()}>Khôi phục từ JSON</button><input ref={recoveryInput} className="sr-only" type="file" accept=".json,application/json" aria-label="Khôi phục dữ liệu từ JSON" onChange={e => { const file = e.target.files?.[0]; if (file) void restoreCorruptData(file) }} /><button className="secondary" onClick={() => window.location.reload()}>Thử tải lại</button></div>}
      </div>}
      <fieldset className="app-content" disabled={!!loadError || importing}>
      <section id="today" className="section">
        <div className="section-title"><div><p className="eyebrow">01 / GIỮ NHỊP MỖI NGÀY</p><h2>Hôm nay tập gì?</h2></div><label className="date-picker"><span>Ngày tập</span><input aria-label="Ngày tập" type="date" min="2000-01-01" max="2100-12-31" value={date} onChange={e => {
          if (!e.target.value) return
          try { parseDate(e.target.value); setDate(e.target.value) } catch (err) { setError(errorText(err)) }
        }} /></label></div>
        <div className="week-grid" aria-label="Lịch tuần">{WEEK.map((d, index) => {
          const dateOfDay = dates[index]
          const dayDone = ['am', 'pm'].every(s => data.logs[`${dateOfDay}:${s}`]?.completed)
          return <button key={d.name} aria-pressed={date === dateOfDay} className={`day-button ${date === dateOfDay ? 'active' : ''}`} onClick={() => setDate(dateOfDay)}>
            <span>{d.name}{dateOfDay === localISO() && <span className="today-dot" />}</span><strong>{parseDate(dateOfDay).getDate()}</strong><small>{d.pm.kind === 'rest' ? 'Hồi phục' : d.pm.kind === 'football' ? 'Đá bóng' : d.pm.id.startsWith('upper') ? 'Thân trên' : 'Chân'}</small><span className="day-indicator">{dayDone ? <Check size={12} /> : <span />}</span>
          </button>
        })}</div>
        <div className="today-layout">
          <div className="session-panel"><div className="slot-tabs" role="group" aria-label="Buổi trong ngày"><button aria-pressed={slot === 'am'} className={slot === 'am' ? 'active' : ''} onClick={() => setSlot('am')}><Sun size={18} /> Buổi sáng <span>{day.am.kind === 'rest' ? 'nghỉ' : '20′'}</span></button><button aria-pressed={slot === 'pm'} className={slot === 'pm' ? 'active' : ''} onClick={() => setSlot('pm')}><Sunset size={18} /> Buổi chiều <span>{day.pm.kind === 'strength' ? '~60′' : day.pm.kind === 'football' ? 'bóng' : 'nghỉ'}</span></button></div>
            <Workout key={`${date}:${slot}`} base={base} log={log} data={data} onStart={() => updateLog(createLog(date, slot, base))} onUpdate={updateLog} onMode={changeMode} onRest={seconds => commit({ ...data, timer: startTimer(seconds, Date.now()) })} />
          </div>
          <aside className="today-aside"><RestTimer timer={data.timer} onChange={timer => commit({ ...data, timer })} />
            <div className="aside-note"><span className="aside-icon"><Footprints size={22} /></span><h3>Đều đặn hơn.<br />Không phải nhiều hơn.</h3><p>Buổi sáng giúp bạn vận động, không giảm mỡ riêng vùng bụng. Core làm thân người khỏe hơn, không “đốt mỡ bụng” tại chỗ.</p><p>Giảm mỡ phụ thuộc tổng vận động, ăn uống và hồi phục. Tập ngay khi thức dậy không có lợi thế đặc biệt.</p><a href="#sources" className="text-link">Đọc nguồn tham khảo <ArrowUpRight size={15} /></a></div>
            <div className="safety-note"><ShieldCheck size={19} /><p>Dừng khi đau, chóng mặt hoặc mất kiểm soát. Đây là hướng dẫn tham khảo, không thay thế bác sĩ hay HLV.</p></div>
          </aside>
        </div>
      </section>

      <section id="exercises" className="section">
        <div className="section-title"><div><p className="eyebrow">02 / HIỂU RỒI HÃY TẬP</p><h2>Kho bài tập.</h2></div><span className="section-count">{EXERCISES.length} bài · tên Việt trước</span></div>
        <div className="filters"><label className="search-field"><span className="sr-only">Tìm bài tập</span><input type="search" placeholder="Tìm tên Việt hoặc English…" value={query} onChange={e => setQuery(e.target.value)} /></label><label><span className="sr-only">Nhóm vận động</span><select value={group} onChange={e => setGroup(e.target.value as Group | '')}><option value="">Mọi nhóm cơ</option>{[...new Set(EXERCISES.map(ex => ex.group))].map(g => <option key={g}>{g}</option>)}</select></label><label><span className="sr-only">Độ khó</span><select value={level} onChange={e => setLevel(e.target.value as Level | '')}><option value="">Mọi độ khó</option>{['Nền tảng', 'Trung cấp', 'Nâng cao'].map(l => <option key={l}>{l}</option>)}</select></label></div>
        <div className="exercise-grid">{filtered.map((ex, index) => <details className="library-card" key={ex.id}><summary><span className="exercise-glyph" aria-hidden="true">{ex.group === 'Chân' ? <Footprints /> : ex.group === 'Core' ? <Target /> : ex.group === 'Cardio' ? <Sun /> : <Dumbbell />}</span><span className="library-meta">{ex.group} <span>/{String(index + 1).padStart(2, '0')}</span></span><h3>{ex.name}</h3><p>{ex.english}</p><span className="library-bottom"><span>{ex.level}</span><span className="library-open">Kỹ thuật <ChevronRight size={16} /></span></span></summary><ExerciseGuide exercise={ex} /></details>)}</div>
        {filtered.length === 0 && <p className="empty">Không tìm thấy bài phù hợp. Thử bỏ bộ lọc hoặc tìm tên khác.</p>}
      </section>

      <section id="skills" className="section">
        <div className="section-title"><div><p className="eyebrow">03 / HÀNH TRÌNH, KHÔNG PHẢI THỬ THÁCH</p><h2>Vượt nền tảng.</h2></div><Sparkles className="section-decoration" size={32} /></div>
        <p className="section-intro">Chọn một mục tiêu, xây từng bậc. Đây là lộ trình tham khảo, không phải lịch tự động thêm bài khó. Đánh dấu chỉ để ghi nhận, không xác nhận bạn đã đủ an toàn.</p>
        <div className="skills-grid">{SKILLS.map((skill, i) => <details className={`skill-card ${!skill.trackable ? 'reference-only' : ''}`} key={skill.id}><summary><span className="skill-top"><span>SKILL / 0{i + 1}</span><ArrowUpRight size={18} /></span><h3>{skill.name}</h3><span className="pill">{skill.tag}</span>{skill.trackable && <p className="fine">{data.skills[skill.id]?.length ?? 0}/{skill.stages.length} mốc tự ghi nhận</p>}</summary><div className="skill-body"><p><strong>Nền tảng cần có</strong><br />{skill.prerequisite}</p>{skill.trackable && <div className="stage-list">{skill.stages.map((stage, index) => <label key={stage}><input type="checkbox" checked={data.skills[skill.id]?.includes(index) ?? false} onChange={e => {
          const current = data.skills[skill.id] ?? []
          commit({ ...data, skills: { ...data.skills, [skill.id]: e.target.checked ? [...current, index] : current.filter(n => n !== index) } })
        }} /><span>{stage}</span></label>)}</div>}<p className="notice warning">{skill.warning}</p><a className="text-link" href={skill.source} target="_blank" rel="noreferrer">Nguồn học & an toàn <ArrowUpRight size={16} /></a></div></details>)}</div>
      </section>

      <section id="progress" className="section">
        <div className="section-title"><div><p className="eyebrow">04 / NHÌN LẠI ĐỂ ĐI TIẾP</p><h2>Tiến độ của bạn.</h2></div><TrendingUp className="section-decoration" size={32} /></div>
        <div className="progress-layout"><div className="history-panel"><div className="history-heading"><span className="stat-number">{String(completed).padStart(2, '0')}</span><span>buổi đã hoàn thành<br /><small>Cả buổi nhẹ và hồi phục · không phải số ngày</small></span></div>
          {Object.values(data.logs).length === 0 ? <p className="empty">Chưa có nhật ký. Bắt đầu một buổi nhỏ hôm nay nhé.</p> : <><p className="fine">Tối đa 20 buổi gần nhất. Bấm để xem lại và tiếp tục.</p><div className="history-list">{Object.values(data.logs).sort((a, b) => b.date.localeCompare(a.date) || b.slot.localeCompare(a.slot)).slice(0, 20).map(l => <button className="history-item" key={logKey(l.date, l.slot)} onClick={() => { setDate(l.date); setSlot(l.slot); document.getElementById('today')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }) }}><span className={`history-icon ${l.completed ? 'done' : ''}`}>{l.completed ? <Check size={17} /> : <Sun size={17} />}</span><span><strong>{l.date} · {l.slot === 'am' ? 'Sáng' : 'Chiều'}</strong><small>{WEEK[weekIndex(l.date)][l.slot].name} · {l.mode === 'full' ? 'Đầy đủ' : l.mode === 'short' ? 'Rút gọn' : 'Hồi phục'} · {l.completed ? 'Hoàn thành' : 'Đang tập'}</small></span><ChevronRight size={17} /></button>)}</div></>}
        </div><div className="backup-panel"><ShieldCheck size={25} /><h3>Của bạn.<br />Trên máy bạn.</h3><p>Không tài khoản, không gửi nhật ký đi đâu. Dữ liệu chỉ nằm trong trình duyệt này, không tự đồng bộ giữa điện thoại và máy tính.</p><p className="fine">Xóa dữ liệu trình duyệt có thể mất nhật ký. Xuất sao lưu định kỳ; nhập file sẽ thay dữ liệu Calis, không ảnh hưởng app Gym.</p><div className="button-row"><button className="secondary" onClick={() => {
          try { download(JSON.stringify(data, null, 2), `calis-${localISO()}.json`); setNotice('Đã tạo file sao lưu. Kiểm tra thư mục tải xuống của trình duyệt.'); setError(null) } catch (err) { setError(`Không xuất được: ${errorText(err)}`) }
        }}><ArrowDownToLine size={17} /> Xuất JSON</button><button className="secondary" onClick={() => fileInput.current?.click()}><ArrowUpFromLine size={17} /> Nhập JSON</button><input className="sr-only" tabIndex={-1} ref={fileInput} type="file" accept=".json,application/json" aria-label="Chọn file sao lưu JSON" onChange={e => { const file = e.target.files?.[0]; if (file) void importFile(file) }} /></div></div></div>
      </section>
      </fieldset>
      <section id="sources" className="sources-section"><details><summary>Nguồn tham khảo, media & quyền sử dụng</summary><p>Nội dung tiếng Việt và lịch tập tự biên soạn cho app này. Tham khảo ý tưởng từ các nguồn dưới đây, không sao chép giáo án trả phí hoặc tài nguyên độc quyền. Hình trang trí là SVG tự vẽ. Không tải lại hoặc lưu trữ video.</p><ul>{SOURCES.map(s => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.name} ↗</a><p>{s.description}</p></li>)}</ul><p>Video ưu tiên tiếng Việt phù hợp, sau đó tiếng Anh; ưu tiên dưới 60 giây nhưng không cắt mất hướng dẫn. Thời lượng ghi theo metadata nguồn, có thể thay đổi. Video không phải chứng nhận kỹ thuật hay cam kết hiệu quả. Bài thiếu clip báo rõ; hướng dẫn chữ vẫn dùng độc lập.</p><p>Khuyến nghị vận động cần cả aerobic lẫn sức mạnh. Không mặc định coi lịch này đã đạt đủ phút aerobic vì thời lượng/cường độ đá bóng và thể lực thực tế khác nhau.</p></details></section>
    </main>
    <footer><a className="footer-brand" href="#today">calis/</a><p>Mạnh lên từng chút. Tử tế với cơ thể mình.</p><span>KHÔNG DỤNG CỤ · KHÔNG ĐĂNG NHẬP</span></footer>
    <nav className="bottom-nav" aria-label="Điều hướng chính"><a href="#today"><House size={20} /><span>Hôm nay</span></a><a href="#exercises"><Dumbbell size={20} /><span>Bài tập</span></a><a href="#skills"><Sparkles size={20} /><span>Skill</span></a><a href="#progress"><TrendingUp size={20} /><span>Tiến độ</span></a></nav>
  </>
}
