import { useState } from 'react'
import { ExternalLink, Play } from 'lucide-react'
import type { Exercise } from '../lib/types'

export default function ExerciseGuide({ exercise: ex }: { exercise: Exercise }) {
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  return <div className="guide">
    <p>{ex.target}</p>
    <ol>{ex.steps.map(step => <li key={step}>{step}</li>)}</ol>
    <dl>
      <dt>Nhịp thở</dt><dd>{ex.breathing}</dd>
      <dt>Tránh lỗi</dt><dd>{ex.mistakes}</dd>
      <dt>Dễ hơn</dt><dd>{ex.easier}</dd>
      <dt>Khó hơn</dt><dd>{ex.harder}</dd>
      <dt>Không gian</dt><dd>{ex.space}</dd>
    </dl>
    <a className="text-link" href={ex.source} target="_blank" rel="noreferrer">Nguồn tham khảo kỹ thuật <ExternalLink size={14} /></a>
    {ex.video ? <div className="video-box">
      <p><strong>{ex.video.title}</strong><br /><span className="muted">{ex.video.language === 'VI' ? 'Tiếng Việt' : 'Tiếng Anh'} · {ex.video.durationSec === null ? 'Chưa xác minh thời lượng' : `${ex.video.durationSec} giây${ex.video.durationSec > 60 ? ' · dài hơn 60 giây' : ''}`}</span></p>
      {!playing ? <>
        <p className="fine">Chỉ tải YouTube khi bấm. YouTube có thể nhận dữ liệu kết nối, không nhận nhật ký tập.</p>
        <button className="secondary" onClick={() => setPlaying(true)}><Play size={16} /> Xem minh họa</button>
      </> : <>
        <iframe title={`${ex.name} — video hướng dẫn`} src={`https://www.youtube-nocookie.com/embed/${ex.video.id}`} allow="encrypted-media; picture-in-picture" allowFullScreen onError={() => setFailed(true)} />
        <p className="fine">{failed ? 'Không tải được trình phát.' : 'Nếu video bị chặn hoặc không phát được, hãy mở trực tiếp ở nguồn.'}</p>
      </>}
      <a className="text-link" href={`https://www.youtube.com/watch?v=${ex.video.id}`} target="_blank" rel="noreferrer">Mở YouTube <ExternalLink size={14} /></a>
    </div> : <p className="fine missing-media">Chưa có video phù hợp được xác minh cho bài này. Dùng hướng dẫn chữ và nguồn tham khảo; không cố tập nếu chưa rõ kỹ thuật.</p>}
  </div>
}
