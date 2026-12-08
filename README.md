# Calis — Mạnh hơn, ngay tại nhà

App calisthenics một trang bằng tiếng Việt, tối ưu điện thoại, không đăng nhập
hoặc backend. Dự án độc lập với [GymCoach](https://github.com/khieuvm/gym).

## Lịch mặc định

| Ngày | Sáng | Chiều |
| --- | --- | --- |
| T2 | 20 phút gồm khởi động, 14 phút cardio vừa và hạ nhiệt | Thân trên A + core |
| T3 | Như T2 | Chân A + core |
| T4 | Như T2 | Thân trên B + core |
| T5 | 20 phút vận động **nhẹ**, có thể rút ngắn/nghỉ | Đá bóng |
| T6 | Cardio vừa, giảm nếu chưa hồi phục sau bóng | Chân B + core, có phương án hồi phục |
| T7/CN | Nghỉ hoặc đi bộ thư giãn tùy sức | Hồi phục |

Bốn buổi sức mạnh khoảng 56–61 phút, **gồm** khởi động, thực hiện bài, nghỉ giữa
set, chuyển bài và hạ nhiệt. Không phải tập liên tục 60 phút; thời gian thực tế
phụ thuộc nhịp và biến thể. Không cố kéo dài cho đủ giờ. Có bản sáng 7 phút và
buổi hồi phục 8 phút **thay** bản đầy đủ, không cộng thêm.

Lịch này thay lịch gym, không tập cộng cả hai. Không có dụng cụ: bài sàn hỗ trợ
kiểm soát lưng/bả vai nhưng **không thay thế đầy đủ bài kéo có tải**. Không dùng
cửa, bàn, ghế hay điểm neo tự chế làm xà. Không hứa lịch đạt đủ khuyến nghị aerobic
vì thời lượng/cường độ đá bóng và thể lực thực tế chưa biết.

**Không có bài giảm mỡ riêng vùng bụng.** Tập core giúp thân người khỏe hơn; tập
ngay sau thức dậy không có lợi thế đặc biệt để giảm mỡ bụng. Giảm mỡ phụ thuộc
tổng vận động, ăn uống và hồi phục. Dừng khi đau, chóng mặt hoặc mất kiểm soát.
Nội dung tham khảo không thay thế bác sĩ hay HLV.

## Tính năng

- Lịch tuần, chọn ngày địa phương, nhật ký **tách sáng/chiều**.
- Ghi số lần/giây và đánh dấu từng set, gợi ý kết quả lần trước cùng buổi/biến thể.
- 17 bài có hướng dẫn tiếng Việt, nhịp thở, lỗi thường gặp, cách tăng/giảm độ khó.
- Lộ trình pistol squat, L-sit trên sàn, handstand có tường, planche. Mốc do người
  dùng tự ghi nhận, không phải chứng nhận an toàn hoặc tự động nâng cấp.
- Skill chỉ được người dùng chủ động chọn **thay** block phù hợp, không cộng set;
  có cảnh báo điều kiện, ghi riêng để không nhầm với kết quả bài gốc.
- Muscle-up/front lever chỉ tham khảo và ghi cần xà. Lộn trước/sau chỉ tổng quan
  rủi ro và nguồn an toàn: cần HLV/cơ sở chuyên dụng, không hướng dẫn tự tập.
- Timer nghỉ dựa vào thời điểm kết thúc, có pause/resume/reset; reload/chuyển nền
  không làm chạy chậm. Không bảo đảm thông báo/âm thanh khi điện thoại khóa.
- Tìm tên Việt/Anh có hỗ trợ không dấu, lọc nhóm/độ khó.
- Sao lưu JSON có kiểm tra phiên bản/cấu trúc và xác nhận trước ghi đè.
- Nút chạm tối thiểu 44px, input mobile 16px, vẫn cho zoom thủ công và
  `prefers-reduced-motion`.

## Chạy và kiểm thử

Node **24 trở lên**, npm:

```bash
npm ci
npm run dev       # http://localhost:5173/calisthenic/
npm test          # lịch, thời lượng, storage, sao lưu, ngày và timer
npm run lint
npm run build
npx playwright install chromium --only-shell  # lần đầu chạy browser test
npm run test:ui   # chạy trên bản build, tự bật/tắt preview server cổng 4178
npm run preview  # http://localhost:4173/calisthenic/
```

Sau thay đổi mã nguồn, build lại trước `test:ui`. Browser tests kiểm tra 320, 375,
390px và desktop; đo tràn ngang, chiều cao hit target, font input; kiểm tra nhật
ký, đổi skill, nhập/xuất dữ liệu và media chỉ tải khi bấm. Các bản build đều dùng
base `/calisthenic/`; không cần server rewrite cho điều hướng neo.

## Dữ liệu và lỗi lưu trữ

Chỉ ghi một khóa `calisthenic:data` có `schemaVersion: 1` trong localStorage.
Không đọc, xuất hoặc sửa khóa `gym-coach:` dù hai app Pages cùng origin.
Dữ liệu không tự đồng bộ giữa thiết bị/trình duyệt. Xóa dữ liệu trình duyệt sẽ
mất nhật ký; nên xuất sao lưu định kỳ và giữ file riêng tư.

Lỗi đọc/ghi hiển thị rõ, không báo lưu thành công khi thất bại. Nếu JSON đã lưu
bị hỏng, app chặn chỉnh sửa để tránh ghi đè, cho tải bản gốc và khôi phục từ file
hợp lệ với xác nhận. File lỗi/phiên bản không hỗ trợ không thay dữ liệu hiện có.
Chuyển chế độ buổi hoặc biến thể sẽ hỏi trước khi đặt lại kết quả liên quan.

## Nguồn và media

Nội dung tiếng Việt/lịch là phần tự biên soạn, minh họa trang trí SVG tự vẽ.
Tham khảo phương pháp/chức năng, không sao chép giáo án trả phí hoặc giao diện:

- [Hybrid Calisthenics](https://www.hybridcalisthenics.com/routine): biến thể bài.
- [Calistree](https://calistree.com/): khám phá bài và lộ trình skill.
- [GMB](https://gmb.io/handstand/), [L-sit](https://gmb.io/l-sit/),
  [Planche](https://gmb.io/planche/): nền tảng và điều kiện skill.
- [CDC](https://www.cdc.gov/physical-activity-basics/adding-adults/what-counts.html):
  aerobic và sức mạnh.
- [Nemours KidsHealth](https://kidshealth.org/en/teens/safety-gymnastics.html):
  nguồn an toàn thể dục dụng cụ dành cho thanh thiếu niên, không phải giáo án
  người lớn; nhấn mạnh HLV đủ chuyên môn, sàn đệm, giám sát động tác mới/khó.

Video ưu tiên tiếng Việt rồi tiếng Anh; ưu tiên dưới 60 giây nhưng chấp nhận
clip dài có hướng dẫn phù hợp và ghi rõ thời lượng. Metadata tên, kênh, thời lượng
và khả năng nhúng của các link được kiểm tra khi tuyển nguồn; quyền phát có thể
thay đổi. Không cam kết mọi clip dưới 60 giây. Bài thiếu clip báo rõ, không thay
bằng trang tìm kiếm hoặc clip khác động tác.

Chỉ lưu ID/metadata, phát qua iframe chính thức `youtube-nocookie.com` **sau khi
bấm**; có link mở nguồn khi player lỗi. Không tải lại hoặc phân phối video/hình
của tác giả. YouTube có thể nhận dữ liệu kết nối khi người dùng mở video, không
nhận nhật ký từ app.

## Deploy GitHub Pages

Workflow [deploy.yml](.github/workflows/deploy.yml) chạy unit test, lint, build và
browser test cho PR/push. Chỉ push `main` hoặc chạy thủ công trên `main` mới deploy.

1. Đẩy mã lên `https://github.com/khieuvm/calisthenic.git`, nhánh `main`.
2. Repository **Settings → Pages → Source → GitHub Actions**.
3. Chờ workflow thành công và kiểm tra:
   **https://khieuvm.github.io/calisthenic/**

Build local thành công không đồng nghĩa đã deploy. GitHub Pages phục vụ mã app
công khai; không đưa nhật ký/file sao lưu hoặc dữ liệu cá nhân vào repository.

## Cấu trúc

```text
src/App.tsx            Một trang và điều phối trạng thái
src/components/        Buổi tập, hướng dẫn/media, timer
src/data/              Bài tập, lịch, skill và nguồn
src/lib/               Types, ngày, storage/validation và timer thuần
tests/core.test.mjs    Unit test bằng Node
tests/browser/         Kiểm tra browser bằng Playwright
```

Dùng React, TypeScript, Vite, Lucide và CSS thuần responsive. Không kéo router,
thư viện biểu đồ hoặc module dinh dưỡng của app gym sang.
