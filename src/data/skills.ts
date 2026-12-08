import type { Skill } from '../lib/types.ts'

export const SKILLS: Skill[] = [
  {
    id: 'pistol', name: 'Pistol squat', tag: 'Chân · nâng cao', trackable: true,
    prerequisite: 'Squat hai chân vững, cổ chân/hông đủ linh hoạt và kiểm soát một chân không đau. Không cần đạt full pistol để có chân khỏe.',
    stages: ['Squat hai chân với gót giữ sàn, gối theo mũi chân.', 'Split squat biên độ vừa, kiểm soát cả hai bên.', 'Squat một chân biên độ nông, chạm nhẹ tường chắc để thăng bằng.', 'Pistol có hỗ trợ thăng bằng; chỉ xuống sâu khi kiểm soát được.', 'Pistol tự do, không bật nảy để vượt qua điểm yếu.'],
    warning: 'Mỗi mốc là tự ghi nhận, không chứng nhận an toàn. Không ép gối/cổ chân hoặc tập xuyên đau. Thực hành thay block chùng chân, không cộng thêm set.',
    source: 'https://www.hybridcalisthenics.com/squats',
  },
  {
    id: 'l-sit', name: 'L-sit trên sàn', tag: 'Core · nén hông', trackable: true,
    prerequisite: 'Cổ tay/vai chịu tải không đau, khả năng đẩy vai xuống và giữ thân. Sàn đòi hỏi sức nén hông; tỷ lệ tay/thân ảnh hưởng độ khó.',
    stages: ['Ngồi trên sàn, ấn tay cạnh hông với hai chân vẫn chạm đất.', 'Giữ vai xa tai, tập nhấc luân phiên một bàn chân.', 'Giữ co gối với hỗ trợ một chân khi cần.', 'Giữ co gối không tựa chân khi đã kiểm soát.', 'Duỗi một chân rồi hai chân chỉ khi vẫn giữ được vai/hông.'],
    warning: 'Không hứa mọi người đạt nhanh. Không kê chồng sách/ghế để nâng tay. Thay block core tối đa 6 phút, gồm cả nghỉ; không cộng ngoài lịch.',
    source: 'https://gmb.io/l-sit/',
  },
  {
    id: 'handstand', name: 'Handstand có tường', tag: 'Thăng bằng · tùy chọn', trackable: true,
    prerequisite: 'Cổ tay/vai không đau, kiểm soát chống tay, đủ tầm vai. Học cách vào/ra và thoát tư thế với HLV trước khi thực hành đảo ngược.',
    stages: ['Chuẩn bị cổ tay/vai nhẹ và chống tay không đau.', 'Giữ tư thế chữ V ổn định, thở đều.', 'Được HLV hướng dẫn cách vào/ra và thoát tư thế trong không gian phù hợp.', 'Thực hành có tường với giám sát, chỉ tăng thời gian khi ra tư thế chủ động.'],
    warning: 'Không phải bài sáng hoặc mặc định cho người mới. Không tự đá chân lên tường khi chưa biết thoát an toàn. Không thực hành lúc mệt; thay block vai tối đa 6 phút, không cộng thêm tải.',
    source: 'https://gmb.io/handstand/',
  },
  {
    id: 'planche', name: 'Planche', tag: 'Sức mạnh · rất nâng cao', trackable: true,
    prerequisite: 'Nền tảng chống tay tốt, cổ tay/khuỷu/vai chịu tải không đau, kiểm soát bả vai. Người mới ưu tiên hít đất và đẩy bả vai.',
    stages: ['Hít đất và đẩy bả vai với thân ổn định.', 'Đánh giá khả năng chịu tải cổ tay/vai với HLV.', 'Làm quen chuyển trọng tâm rất nhỏ, chân vẫn chạm sàn, không đau.', 'Các bậc tuck đến planche chỉ theo đánh giá và lộ trình cá nhân với HLV.'],
    warning: 'Không tự thêm vào lịch. Không ép khuỷu/cổ tay hoặc nhảy cấp. Full planche không phải mục tiêu bắt buộc; nếu đủ điều kiện chỉ thay block đẩy, không vượt ngân sách block đó.',
    source: 'https://gmb.io/planche/',
  },
  {
    id: 'bar-skills', name: 'Muscle-up & front lever', tag: 'Cần xà · chỉ tham khảo', trackable: false,
    prerequisite: 'Cần xà/thiết bị được lắp đúng chuẩn, không gian và hướng dẫn chuyên môn. Không có biến thể sàn tương đương đầy đủ.',
    stages: [],
    warning: 'Không thuộc chương trình không dụng cụ. Không dùng cửa/bàn/ghế làm xà hoặc điểm neo. Không có nút thêm vào lịch.',
    source: 'https://calistree.com/',
  },
  {
    id: 'flips', name: 'Lộn trước & lộn sau', tag: 'HLV + cơ sở chuyên dụng', trackable: false,
    prerequisite: 'Chỉ tìm hiểu tổng quan: kỹ năng nhào lộn có nguy cơ chấn thương đầu/cổ và cột sống, không phải bài đốt mỡ hay core tại nhà.',
    stages: [],
    warning: 'Không tự tập theo app hoặc video. Cần HLV đủ chuyên môn, cơ sở có sàn đệm/thiết bị phù hợp và giám sát trực tiếp. Không thử trên giường, nền nhà hoặc nhờ người chưa được đào tạo đỡ. App không hướng dẫn thao tác hay mở khóa kỹ năng này.',
    source: 'https://kidshealth.org/en/teens/safety-gymnastics.html',
  },
]
