# Hướng dẫn cài đặt Web Catalog Order Đồ Tập (Miễn phí 100%, dùng Gmail cá nhân)

Trọn bộ mã nguồn nằm trong thư mục `order-do-tap-web/`:
- `index.html`, `styles.css`, `app.js`, `config.js`: Mã nguồn website catalog tông pastel.
- `assets/`: Ảnh mẫu minh họa (khi nối Google Sheet thật thì ảnh sẽ lấy từ Sheet).
- `apps-script/Code.gs`: Tool tự động kéo bài từ Threads vào Google Sheet và xuất dữ liệu đã duyệt lên web.

---

## Phần 1: Tạo Google Sheet quản lý & duyệt mẫu (3 phút)

1. Đăng nhập vào **tài khoản Gmail cá nhân** bạn muốn dùng riêng cho shop.
2. Mở [Google Sheets](https://sheets.google.com) → bấm **Bảng tính trống** → đặt tên (ví dụ: `Quan Ly Mau Do Tap`).
3. Trên thanh menu chọn **Tiện ích mở rộng (Extensions)** → **Apps Script**.
4. Xóa toàn bộ code mặc định trong file `Code.gs`, dán toàn bộ nội dung file `apps-script/Code.gs` vào rồi bấm **Lưu (Ctrl + S)**.
5. Quay lại tab Google Sheet và **F5 tải lại trang**. Sau vài giây sẽ thấy menu mới: **🌸 Quản lý Web Đồ Tập**.
6. Bấm **🌸 Quản lý Web Đồ Tập → 1️⃣ Tạo cấu trúc bảng mẫu** (lần đầu Google sẽ hỏi cấp quyền cho chính script của bạn → bấm *Tiếp tục → Nâng cao → Đi tới dự án → Cho phép*).
   - Tab **`MauDoTap`**: Quản lý danh sách mẫu. Cột **A (`Duyệt ✅`)** dùng để quyết định mẫu nào hiện lên web.
   - Tab **`CaiDat`**: Đổi tên shop, dòng giới thiệu, ghi chú giá tham khảo, link Threads / Instagram / Facebook bất cứ lúc nào mà **không cần đụng lại code**.

---

## Phần 2: Xuất link dữ liệu từ Google Sheet cho Website (2 phút)

1. Quay lại cửa sổ **Apps Script** → bấm nút **Triển khai (Deploy)** ở góc phải trên → **Tùy chọn triển khai mới (New deployment)**.
2. Ở biểu tượng bánh răng chọn **Ứng dụng web (Web app)**.
3. Chọn cấu hình:
   - **Thực thi dưới tên (Execute as):** `Tôi (Me)`
   - **Ai có quyền truy cập (Who has access):** `Bất kỳ ai (Anyone)` *(yên tâm: hàm `doGet()` chỉ xuất đúng các dòng bạn đã tick ✅ Duyệt, không lộ bài nháp hay token)*.
4. Bấm **Triển khai (Deploy)** → copy **URL ứng dụng web** (có dạng `https://script.google.com/macros/s/.../exec`).
5. Mở file `config.js`, dán URL đó vào dòng `SHEET_API_URL`:
   ```js
   SHEET_API_URL: "https://script.google.com/macros/s/xxxxx/exec",
   ```
   Đồng thời sửa link Threads / Instagram ở mục `channels` trong `config.js` (hoặc sửa trực tiếp ở tab `CaiDat` trong Google Sheet).

---

## Phần 3: Đưa Website lên mạng miễn phí 0 đồng (5 phút)

Bạn có thể chọn **Cloudflare Pages** (rất nhanh, không cần biết git) hoặc **GitHub Pages**:

### Cách dễ nhất: Cloudflare Pages (Kéo thả thư mục là xong)
1. Vào [dash.cloudflare.com](https://dash.cloudflare.com) đăng ký tài khoản miễn phí bằng email cá nhân.
2. Ở menu trái chọn **Workers & Pages** → **Create** → chuyển sang tab **Pages** → **Upload assets**.
3. Đặt tên dự án (ví dụ: `softmove-catalog` → link web sẽ là `https://softmove-catalog.pages.dev`).
4. Kéo thả toàn bộ file trong thư mục `order-do-tap-web/` (`index.html`, `styles.css`, `app.js`, `config.js`, `assets/`) vào → bấm **Deploy site**.
5. Lấy link `.pages.dev` gắn lên bio **Threads** và **Instagram** là xong! Từ giờ về sau bạn chỉ cần **tick ✅ trên Google Sheet**, web tự cập nhật mà **không cần deploy lại**.

---

## Phần 4: Kết nối tự động kéo bài từ Threads (10 phút, làm 1 lần dùng quanh năm)

> **Lưu ý an toàn:** Cách này dùng **Threads API chính chủ của Meta** với quyền chỉ đọc (`threads_basic`), không nhập mật khẩu hay cào lậu nên không ảnh hưởng tương tác hay khóa nick.

### Bước A: Tạo kho lưu ảnh miễn phí Cloudinary (để ảnh từ Threads không bị hết hạn)
1. Đăng ký miễn phí tại [cloudinary.com](https://cloudinary.com) (gói Free có 25GB, dùng thoải mái).
2. Vào **Dashboard** copy **`Cloud Name`**.
3. Vào **Settings → Upload → Upload presets → Add upload preset**:
   - **Signing Mode:** chọn **Unsigned**.
   - Đặt tên (ví dụ `threads_catalog`) → bấm **Save**.
4. Quay lại Google Sheet → bấm **🌸 Quản lý Web Đồ Tập → 5️⃣ Cài Cloudinary lưu ảnh vĩnh viễn** và nhập 2 thông số trên.

### Bước B: Lấy Token chính chủ từ Meta Developer
1. Vào [developers.facebook.com](https://developers.facebook.com) → **My Apps → Create App**.
2. Chọn **Other** → chọn use case **Access the Threads API** → đặt tên app (vd: `My Threads Catalog`).
3. Trong trang quản lý App:
   - Vào **App Roles → Roles → Add People → Threads Tester** → nhập username nick Threads của bạn.
   - Mở app Threads trên điện thoại (hoặc web Threads) → **Cài đặt → Tài khoản → Quyền trang web → Lời mời** → bấm **Chấp nhận (Accept)**.
4. Quay lại trang Meta Developer → vào mục **Use cases → Access the Threads API → Customize → Settings** → kéo xuống phần **User Token Generator** → bấm **Generate Token** cho nick Threads của bạn (chỉ cần quyền `threads_basic`) → copy đoạn Token.
5. Quay lại Google Sheet:
   - Bấm **🌸 Quản lý Web Đồ Tập → 3️⃣ Nhập Token Threads** → dán Token vào.
   - *(Tuỳ chọn)* Bấm **4️⃣ Cài lọc Hashtag** nếu bạn chỉ muốn kéo bài có gắn hashtag, hoặc **để trống** để kéo mọi bài có ảnh vào chờ duyệt (khuyên để trống vì bài trên `@bemybabiboo` không dùng hashtag).
   - Bấm **📥 Kéo TOÀN BỘ bài cũ trên Threads (chạy lần đầu)** để tool tự cày hết toàn bộ bài & ảnh bạn đã đăng từ trước tới nay vào kho ảnh Cloudinary + đổ vào Google Sheet chờ duyệt! *(Nếu nhiều bài quá bị tạm dừng ở phút thứ 4.5, cứ bấm lại 1 lần nữa là kéo nốt không bị trùng).*
   - Bấm **6️⃣ Bật tự động kéo bài (mỗi 1 tiếng)** và **7️⃣ Bật tự động gia hạn Token (30 ngày/lần)**.

---

## Quy trình hằng ngày của bạn sau khi cài xong
1. Đăng mẫu đồ tập lên Threads như bình thường.
2. Rảnh lúc nào mở app **Google Sheets** trên điện thoại → thấy bài mới đã nằm sẵn trên cùng ở tab `MauDoTap` (ô duyệt đang trống).
3. Sửa lại tên mẫu gọn đẹp, điền **Giá tham khảo**, chọn **Danh mục** → **tick ✅ Duyệt**.
4. Website tự hiển thị mẫu mới ngay lập tức! Khi nào sắp mở bán trên **Facebook**, vào tab **`CaiDat`** đổi `facebookEnabled` thành `TRUE` và điền link Facebook là nút Facebook tự hiện trên web.
