import type { Block, Mode, Session } from '../lib/types.ts'

const block = (id: string, exerciseIds: string[], target = '8–12', unit: Block['unit'] = 'lần', workSec = 60, restSec = 90): Block =>
  ({ id, exerciseIds, target, unit, workSec, restSec, sets: 3 })
const warmup = ['Đi tại chỗ chậm rồi tăng nhịp 2 phút.', 'Vận động vai, cổ tay, hông và cổ chân nhẹ 3 phút; không ép khớp.', 'Tập thử biến thể dễ của các bài chính 3 phút. Các set thử không tính là set chính.']
const cooldown = ['Bước chậm để nhịp thở dịu lại, sau đó giãn nhẹ vùng vừa tập.', 'Thở đều, không ép sâu hoặc nảy người. Dừng nếu đau/chóng mặt.']
const strength = (id: string, name: string, summary: string, blocks: Block[]): Session =>
  ({ id, name, summary, kind: 'strength', warmupMin: 8, cooldownMin: 6, transitionMin: 5, warmup, cooldown, blocks })

export const UPPER_A = strength('upper-a', 'Thân trên A · nền tảng', 'Đẩy, kiểm soát vai và core. Còn làm thêm 2–3 lần đúng kỹ thuật khi kết thúc mỗi set.', [
  block('push', ['wall-pushup', 'knee-pushup', 'pushup'], '8–12', 'lần', 60, 120),
  block('shoulder', ['wall-pushup', 'pike'], '6–10', 'lần', 60, 120),
  block('scapula', ['scapula'], '10–15'),
  block('back', ['prone-w'], '8–12'),
  block('core-a', ['dead-bug'], '6–10 mỗi bên'),
  block('core-b', ['plank'], '15–30', 'giây', 45),
])
export const UPPER_B = strength('upper-b', 'Thân trên B · kiểm soát', 'Tập chậm, không đến kiệt sức. Không thêm bài chân nặng trước ngày đá bóng.', [
  block('push', ['knee-pushup', 'wall-pushup', 'pushup'], '6–10, hạ chậm', 'lần', 60, 120),
  block('shoulder', ['wall-pushup', 'pike'], '6–10', 'lần', 60, 120),
  block('scapula', ['scapula'], '10–15'),
  block('back', ['prone-w'], '8–12, giữ 2 giây'),
  block('core-a', ['side-plank'], '15–25 mỗi bên', 'giây', 60),
  block('core-b', ['bird-dog'], '6–8 mỗi bên'),
])
export const LOWER_A = strength('lower-a', 'Chân A · xây nền', 'Chọn biên độ không đau; set hai bên gồm thời gian đổi chân. Còn làm thêm khoảng 3 lần đúng kỹ thuật.', [
  block('squat', ['squat'], '10–15', 'lần', 60, 120),
  block('single', ['split-squat'], '6–10 mỗi bên', 'lần', 90, 120),
  block('hip', ['bridge'], '10–15'),
  block('hinge', ['hinge'], '10–12 chậm'),
  block('calf', ['calf'], '12–18'),
  block('core', ['dead-bug'], '6–10 mỗi bên'),
])
export const LOWER_B = strength('lower-b', 'Chân B · linh hoạt tải', 'Sau đá bóng: chỉ tập đầy đủ nếu đã hồi phục. Còn làm thêm 3–4 lần đúng kỹ thuật; mệt/đau thì chọn hồi phục.', [
  block('squat', ['squat'], '8–12, hạ chậm', 'lần', 60, 120),
  block('single', ['split-squat'], '6–8 mỗi bên', 'lần', 90, 120),
  block('hip', ['bridge'], '10–12, giữ 2 giây'),
  block('hinge', ['hinge'], '10–12 chậm'),
  block('calf', ['calf'], '10–15'),
  block('core', ['bird-dog'], '6–8 mỗi bên'),
])
export const MORNING: Session = {
  id: 'morning', name: 'Đánh thức cơ thể', kind: 'cardio',
  summary: '20 phút tổng cộng, trong đó 14 phút cardio vừa: vẫn nói được thành câu nhưng khó hát. Không HIIT, không cần nhịn ăn.',
  warmupMin: 3, cooldownMin: 3, transitionMin: 0,
  warmup: ['Ngồi dậy và đứng lên từ từ. Bước chậm, vận động khớp nhẹ 3 phút; tăng nhịp sau khi thấy tỉnh táo.'],
  cooldown: ['Bước chậm 3 phút, thở đều; không dừng đột ngột.'],
  blocks: [{ ...block('cardio', ['march'], '840', 'giây', 840, 0), sets: 1 }],
}
export const LIGHT_MORNING: Session = {
  ...MORNING, id: 'morning-light', kind: 'light', name: 'Nhẹ trước trận bóng',
  summary: '20 phút vận động nhẹ gồm khởi động và hạ nhiệt. Không phải cardio vừa; giảm còn 5–8 phút hoặc nghỉ nếu mệt.',
  blocks: [{ ...MORNING.blocks[0], note: 'Hôm nay chỉ bước nhẹ và thở thoải mái, không cần tăng đến cường độ vừa. Nếu mệt, rút ngắn hoặc nghỉ.' }],
}
export const FOOTBALL: Session = {
  id: 'football', name: 'Đá bóng', kind: 'football',
  summary: 'Buổi thể thao thay sức mạnh hôm nay, không cộng thêm calisthenics. Thời lượng theo trận và thể lực thực tế, không ước lượng calo.',
  warmupMin: 0, cooldownMin: 0, transitionMin: 0, blocks: [],
  warmup: ['Khởi động tăng dần trước trận: đi/chạy nhẹ, vận động cổ chân/hông và đổi hướng nhẹ khi đã ấm.'],
  cooldown: ['Đi chậm sau trận, uống nước theo nhu cầu, theo dõi hồi phục chân trước buổi T6.'],
}
export const REST: Session = {
  id: 'rest', name: 'Hồi phục cũng là tập', kind: 'rest',
  summary: 'Không cần bù buổi đã bỏ. Có thể đi bộ thư giãn nếu thấy khỏe, ưu tiên ngủ và hồi phục.',
  warmupMin: 0, cooldownMin: 0, transitionMin: 0, blocks: [], warmup: [], cooldown: [],
}
export const RECOVERY: Session = {
  id: 'recovery', name: 'Hồi phục nhẹ', kind: 'light', summary: 'Thay buổi chính, không cộng thêm. Nếu đau hoặc mệt nhiều, nghỉ hoàn toàn.',
  warmupMin: 1, cooldownMin: 1, transitionMin: 0,
  warmup: ['Bước nhẹ, kiểm tra cảm giác cơ thể.'], cooldown: ['Thả lỏng và thở đều.'],
  blocks: [{ ...block('mobility', ['mobility'], '360', 'giây', 360, 0), sets: 1 }],
}
export const SESSIONS = [UPPER_A, LOWER_A, UPPER_B, LOWER_B, MORNING, LIGHT_MORNING, FOOTBALL, REST, RECOVERY]
export const WEEK = [
  { name: 'T2', title: 'Thứ hai', am: MORNING, pm: UPPER_A },
  { name: 'T3', title: 'Thứ ba', am: MORNING, pm: LOWER_A },
  { name: 'T4', title: 'Thứ tư', am: MORNING, pm: UPPER_B },
  { name: 'T5', title: 'Thứ năm', am: LIGHT_MORNING, pm: FOOTBALL },
  { name: 'T6', title: 'Thứ sáu', am: MORNING, pm: LOWER_B },
  { name: 'T7', title: 'Thứ bảy', am: REST, pm: REST },
  { name: 'CN', title: 'Chủ nhật', am: REST, pm: REST },
]
export function effectiveSession(session: Session, mode: Mode): Session {
  if (mode === 'recovery') return RECOVERY
  if (mode === 'short' && (session.id === 'morning' || session.id === 'morning-light')) {
    return { ...session, warmupMin: 2, cooldownMin: 1, blocks: [{ ...session.blocks[0], target: '240', workSec: 240 }], warmup: ['Bước nhẹ và vận động khớp 2 phút.'], cooldown: ['Bước chậm 1 phút.'], summary: 'Bản 7 phút thay buổi sáng đầy đủ: 2 phút khởi động + 4 phút đi tại chỗ theo sức + 1 phút hạ nhiệt.' }
  }
  return session
}
export function durationMin(session: Session): number {
  const blocksSec = session.blocks.reduce((sum, b) => sum + b.sets * b.workSec + Math.max(0, b.sets - 1) * b.restSec, 0)
  return session.warmupMin + session.cooldownMin + session.transitionMin + blocksSec / 60
}
export function replacementSkills(sessionId: string, blockId: string): string[] {
  if (sessionId.startsWith('upper')) {
    if (blockId === 'push') return ['planche']
    if (blockId === 'shoulder') return ['handstand']
    if (blockId === 'core-a') return ['l-sit']
  }
  if (sessionId.startsWith('lower') && blockId === 'single') return ['pistol']
  return []
}
