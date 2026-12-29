# Conservatoire v4.6 | Luyện tai hòa âm

**Tiếng Việt** · [English](README.en.md)

## Luyện tập

- **Nghe bậc hợp âm qua giai điệu**: nghe phần xác lập giọng, rồi nghe giai điệu cùng hợp âm và chọn bậc La Mã cho 4 ô nhịp. Kho chung vẫn gồm 512 bài (64 bài mỗi cấp), mặc định từ dễ đến khó.
- **Giọng Trưởng hay Thứ?**: bấm Bài mới, nghe câu nhạc với phần đệm rồi chọn Trưởng hoặc Thứ. Đáp án và tên giọng chỉ hiện sau khi chọn. Nghe lại phát cùng bài; điểm được lưu riêng trên thiết bị. Module này có 64 biến thể từ 4 câu giai điệu, 8 âm chủ và 2 giọng song song.

## Solfege và lộ trình mở cấp

- **Luyện tập → Solfege**: nghe đoạn xác lập giọng rồi nghe một nốt. Chọn bậc của nốt đó. Sau khi trả lời, bấm **Nghe về chủ âm** để nghe đường đi từ nốt đó về chủ âm.
- Đổi cách hiển thị ngay trong Solfege: **1–7**, **Movable Do** (chủ âm giọng Thứ là Do), hoặc **Movable Do · La minor** (chủ âm giọng Thứ là La).
- Solfege có 4 cấp × 20 bài, từ các bậc 1–3–5 trong giọng Trưởng đến Trưởng/Thứ ở hai quãng tám. Mở cấp sau khi đúng **16/20 bài khác nhau**. Hợp âm mở cấp khi đúng **52/64 bài khác nhau** trong kho chính thức. Ôn bài sai vẫn có thể tính khi làm đúng lần đầu; làm lại bài đã đúng không tăng tiến độ. Bài nhập riêng hoặc bài ngẫu nhiên không tính. Nếu đang lọc kho, bỏ bộ lọc để luyện đủ bài. Module Trưởng/Thứ không phân cấp.
- **Cấu hình → Cài đặt → Mở khóa tất cả cấp độ**, nhập đúng `OK` trong hộp xác nhận. Tiến độ và trạng thái mở khóa được lưu trên thiết bị. Tiếng Việt là mặc định cho người mới; lựa chọn ngôn ngữ đã lưu được giữ nguyên.

## Ngôn ngữ và nhạc cụ

Vào **☰ → Cấu hình → Cài đặt → Ngôn ngữ giao diện** để đổi Tiếng Việt hoặc English. Lựa chọn được lưu riêng, không thay đổi bộ lọc kho bài VN/EN. Nội dung prompt xuất cho AI vẫn bằng tiếng Anh và tên tác phẩm giữ nguyên.

Để thêm ngôn ngữ, thêm mục gồm `name`, `dir` và `messages` vào `locales.js`. Dùng bản `vi` làm mẫu, giữ nguyên khóa và các biến như `{wins}`. Giao diện tự thêm ngôn ngữ vào danh sách, mục chưa dịch dùng tiếng Anh. Tăng phiên bản cache shell trong `sw.js` khi phát hành.

Ba module dùng chung 5 âm sắc chọn ở mục **Nhạc cụ**: Classical Nylon Guitar, Grand Piano, Piano (âm sáng), Electric Piano và Acoustic Guitar (dây thép). Mỗi loại dùng bộ mẫu riêng từ [FluidR3_GM](https://github.com/gleitz/midi-js-soundfonts) (CC BY 3.0 US). Không tự đổi sang âm synth khi tải mẫu lỗi.

## Cập nhật GitHub Pages và tải offline

1. Giải nén ZIP và chép nội dung vào thư mục GitHub Pages hiện tại, cùng cấp với `index.html`. Giữ thư mục `tools/` nếu cần tạo lại kho bài. Không cần chạy build để deploy.
2. Sau khi publish, mở lại app khi có mạng. Nếu còn thấy giao diện cũ, tải lại trang hoặc đóng và mở lại app từ Home Screen. Giữ nguyên địa chỉ để tiếp tục dùng dữ liệu trình duyệt hiện tại; không cần xóa dữ liệu site.
3. Trong app trên Home Screen, vào **Cài đặt → Tải để dùng offline**. Lần đầu cần mạng để lưu app, Tone.js và 100 mẫu MP3 (20 mẫu mỗi nhạc cụ). ZIP không kèm MP3. Chờ **Sẵn sàng offline · 5 nhạc cụ**.
4. Đóng app, bật chế độ máy bay và tắt Wi-Fi, rồi mở app từ Home Screen. Thử Bài mới và Nghe lại trong cả ba module. Đổi qua từng nhạc cụ để kiểm tra âm thanh thật.

Kiểm thử logic v4.6: `node tests-learning.js`. Chưa kiểm thử âm thanh thật trên Safari iPhone. Nếu trình duyệt xóa cache, hãy tải lại gói khi có mạng.

## Bảo trì kho bài

- Sửa `repertoire.js` để cập nhật kho chung cho mọi người dùng, rồi tăng cache shell trong `sw.js` và publish. AI Prompt Builder và Nhập JSON chỉ thay đổi kho cá nhân trên thiết bị.
- `tools/build.js`, `tools/songs.js`, `tools/user_seed.json` dùng để tạo lại kho bài. Chạy `node tools/build.js` rồi `node tests.js` từ thư mục gốc. Build **ghi đè** `repertoire.js`; sao lưu chỉnh sửa trực tiếp trước khi chạy.

## v4.5: Thống kê và ôn lỗi

- **☰ → Thống kê**: lọc theo module, L1–L8, Trưởng/Thứ và giọng nhạc như C hoặc Am. Module Trưởng/Thứ không phân cấp. Xem số bài đúng hoàn toàn, số đáp án đúng và các cặp đáp án hay nhầm theo chiều đúng → đã chọn. Mỗi nhóm cần ít nhất 5 lượt để so sánh điểm mạnh/yếu.
- Lịch sử chi tiết lưu cục bộ 1.500 lượt đã chấm gần nhất. Điểm tổng cũ vẫn giữ nguyên; bản cũ không có đủ dữ liệu để dựng lại lịch sử chi tiết.
- Khi bật tự ôn, bài sai đủ điều kiện trở lại sau ít nhất 2 lượt đã chấm cùng module. Ưu tiên bài từng sai nhiều lần, xen kẽ với bài mới. Sau lần ôn đúng thứ nhất, đợi thêm 4 lượt; hai lần ôn đúng liên tiếp đưa bài ra khỏi hàng đợi. Nút **Ôn bài** cho phép ôn chủ động. Hàng đợi lưu tối đa 150 bài.

Kiểm tra logic mới: `node tests-progress.js`.
