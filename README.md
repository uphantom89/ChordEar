# Conservatoire v4.3 | Luyện nghe hợp âm

**Tiếng Việt** · [English](README.en.md)

Conservatoire giúp bạn nghe giai điệu cùng phần đệm và nhận diện bậc hợp âm bằng số La Mã. Bản v4.3 bổ sung tải trước dữ liệu để luyện nghe khi không có mạng, không thay đổi kho 512 bài của v4.2.

## 1. Triển khai GitHub Pages

1. Giải nén **ZIP v4.3 đầy đủ**. Đưa nội dung vào thư mục đang publish của repo, cùng vị trí với `index.html` hiện tại. Không chép một thư mục bao ngoài vào repo.
2. Commit các tệp, đợi GitHub Pages publish rồi mở lại app khi có mạng. Nếu repo đã bật Pages, không cần đổi nguồn publish. Nếu là repo mới, vào **Settings → Pages → Deploy from a branch** và chọn nhánh, thư mục chứa `index.html`.
3. Giữ nguyên địa chỉ site nếu muốn tiếp tục dùng điểm số, cấu hình và bài import đã lưu trên trình duyệt hiện tại.

`index.html` trong ZIP đầy đủ đã nạp `offline.js` và cấu hình CDN của Tone.js. Không cần sửa HTML thủ công.

## 2. Luyện nghe offline trên iPhone

1. Khi có mạng, mở site trong Safari, chọn **Share → Add to Home Screen**, rồi mở app từ biểu tượng Home Screen.
2. Vào **☰ → Configure → Settings → Download for offline**. Chờ **Offline ready · Nylon Guitar + Grand Piano**. Lần tải đầu cần mạng để lưu giao diện, kho bài, Tone.js và 40 mẫu âm thanh (20 mẫu mỗi nhạc cụ).
3. Đóng app, bật **Airplane Mode** và tắt Wi‑Fi. Mở lại từ Home Screen. Thử **New phrase → Repeat → Check** với **Classical Nylon Guitar**, sau đó chọn **Grand Piano** và thử lại.

**Offline ready** xác nhận đủ tệp trong cache, không phải kết quả kiểm tra âm thanh. Nếu cache bị xóa hoặc tải mẫu lỗi, mở app online và tải lại. AI Prompt Builder tạo nội dung prompt trong app; gửi sang dịch vụ AI bên ngoài vẫn cần mạng.

## 3. Kho bài và tệp chính

| Tệp | Mục đích |
|---|---|
| `index.html` | Giao diện Practice và Configure, đã tích hợp offline |
| `app.js`, `engine.js`, `audio.js` | Luồng luyện nghe, logic hợp âm, phát melody và phần đệm |
| `repertoire.js` | Kho bài gốc dùng chung, 512 bài ở 8 cấp |
| `offline.js`, `sw.js` | Nút tải offline, tiến độ và bộ nhớ đệm |
| `manifest.webmanifest`, `icon.png` | Cấu hình và biểu tượng Home Screen |
| `README.md`, `README.en.md` | Tài liệu tiếng Việt mặc định và bản tiếng Anh |

- **Cập nhật cho mọi người:** Sửa `repertoire.js`, đổi phiên bản cache trong `sw.js`, rồi publish lại.
- **Bổ sung cá nhân:** AI Prompt Builder và Import JSON chỉ lưu dữ liệu trên trình duyệt, không commit vào GitHub.
- Nguồn mẫu: [FluidR3_GM qua midi-js-soundfonts](https://github.com/gleitz/midi-js-soundfonts), CC BY 3.0 US. MP3 tải từ nguồn mẫu khi thiết lập offline, không nằm trong ZIP.

Gói nâng cấp offline trước đó đã được thử trên Chromium với tệp mô phỏng. ZIP này đã qua kiểm tra cú pháp và bộ kiểm tra kho bài; chưa nghiệm thu phát mẫu thật trên Safari iPhone.

## 4. Tạo lại kho bài (tuỳ chọn)

Thư mục `tools/` chứa `build.js`, `songs.js` và `user_seed.json`. App đã có sẵn `repertoire.js`, nên không cần chạy build để deploy. Nếu chỉnh dữ liệu nguồn trong `tools/`, chạy `node tools/build.js` rồi `node tests.js` từ thư mục gốc. Lệnh build **ghi đè** `repertoire.js`; hãy commit hoặc sao lưu các chỉnh sửa trực tiếp trước khi chạy.
