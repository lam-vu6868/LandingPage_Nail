# LUMIÈRE Nail Atelier — Hướng Dẫn Cấu Hình & Vận Hành (A → Z)

Landing page đặt lịch tiệm nail phong cách **Quiet Luxury Editorial**, chạy **100% Serverless & FREE** (không cần thuê server backend):

- **Frontend:** Next.js 15 (App Router) + React + Tailwind CSS + TypeScript
- **i18n:** Tiếng Việt (mặc định) + English có nút chuyển `VI / EN`
- **Motion & 3D:** GSAP + ScrollTrigger + Lenis v1+ (1 nguồn scroll duy nhất) + nền WebGL 3D + **3D/4D Nail Studio xoay 360°** (dùng model tay giải phẫu `public/models/hand.glb`, chọn dáng/màu/chất liệu rồi đổ thẳng vào Form đặt lịch)
- **Lưu lịch hẹn:** Google Sheets thông qua Google Apps Script (`Code.gs`)
- **Báo lịch tức thì:** Telegram Bot (`sendMessage`) báo về Group của tiệm trong 1–3 giây
- **Liên hệ nhanh:** Nút Zalo floating (`https://zalo.me/...`) + nút Gọi điện (`tel:...`)
- **Chống mất dữ liệu:** Lưu tạm vào `localStorage` khi mất mạng để bấm gửi lại + cơ chế dự phòng `iframe` ẩn nếu gặp CORS

---

## TỔNG QUAN: 7 THÔNG SỐ BẠN CẦN LẤY & ĐIỀN VÀO ĐÂU

Trước khi làm từng bước, đây là bản đồ nhanh 7 giá trị bạn cần cấu hình:

|  #  | Tên thông số             | Lấy ở đâu?                                                            | Dán vào đâu?                                                                         |
| :-: | :----------------------- | :-------------------------------------------------------------------- | :----------------------------------------------------------------------------------- |
|  1  | `TELEGRAM_TOKEN`         | Nhắn `@BotFather` trên Telegram                                       | `Code.gs` _(hoặc Script Properties)_                                                 |
|  2  | `TELEGRAM_CHAT_ID`       | Link `getUpdates` của Telegram Group _(số âm `-100...`)_              | `Code.gs` _(hoặc Script Properties)_                                                 |
|  3  | `SHEET_ID`               | Trên thanh địa chỉ URL của Google Sheet                               | `Code.gs` _(hoặc Script Properties)_                                                 |
|  4  | `SECRET_KEY`             | **Bạn tự đặt** _(vd: `lumiere-secret-2026`)_                          | `Code.gs` **VÀ** `.env.local` _(biến `NEXT_PUBLIC_GAS_SECRET`, phải giống hệt nhau)_ |
|  5  | `NEXT_PUBLIC_GAS_URL`    | Copy sau khi Deploy Web App trong Google Apps Script _(đuôi `/exec`)_ | `.env.local` _(và Vercel/Netlify)_                                                   |
|  6  | `NEXT_PUBLIC_ZALO_PHONE` | Số điện thoại Zalo của tiệm _(chỉ gõ số, vd `0901234567`)_            | `.env.local` _(và Vercel/Netlify)_                                                   |
|  7  | `NEXT_PUBLIC_HOTLINE`    | Số điện thoại nhận cuộc gọi của tiệm _(vd `0901234567`)_              | `.env.local` _(và Vercel/Netlify)_                                                   |

---

## BƯỚC 1 — TẠO TELEGRAM BOT & LẤY `TELEGRAM_TOKEN`, `TELEGRAM_CHAT_ID`

### 1.1. Lấy `TELEGRAM_TOKEN` từ BotFather

1. Mở ứng dụng **Telegram**, gõ tìm kiếm **`@BotFather`** (chọn tài khoản có dấu tích xanh chính chủ).
2. Nhấn **Start**, sau đó nhắn lệnh:
   ```text
   /newbot
   ```
3. BotFather hỏi tên hiển thị của bot → nhập ví dụ: `Lumiere Booking Bot`.
4. BotFather hỏi username của bot _(bắt buộc kết thúc bằng `bot` và không có dấu cách)_ → nhập ví dụ: `lumiere_nail_booking_bot`.
5. BotFather trả về đoạn tin nhắn có dòng:
   > `Use this token to access the HTTP API:`
   > `7123456789:AAHxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`
6. Copy chuỗi đó → đây chính là **`TELEGRAM_TOKEN`**.

### 1.2. Tạo Group nhận lịch hẹn & lấy `TELEGRAM_CHAT_ID` (số âm)

1. Trên Telegram, tạo một **Group mới** cho chủ tiệm và nhân viên lễ tân (ví dụ tên: `LUMIÈRE — Lịch Hẹn Khách`).
2. Thêm bot vừa tạo (`@lumiere_nail_booking_bot`) vào Group đó.
3. Nhắn **1 tin bất kỳ** vào trong Group (ví dụ: `/start` hoặc `hello`).
4. Mở trình duyệt web, dán đường dẫn sau (thay `<TELEGRAM_TOKEN>` bằng token ở bước 1.1):
   ```text
   https://api.telegram.org/bot<TELEGRAM_TOKEN>/getUpdates
   ```
5. Nhấn Enter, tìm đoạn chữ `"chat":{"id":...}` trong kết quả JSON:
   ```json
   "chat": {
     "id": -1001234567890,
     "title": "LUMIÈRE — Lịch Hẹn Khách",
     "type": "supergroup"
   }
   ```
6. Copy con **số âm** đó (giữ nguyên dấu `-`, ví dụ `-1001234567890` hoặc `-456789123`) → đây chính là **`TELEGRAM_CHAT_ID`**.

> **Mẹo nếu kết quả hiện `{"ok":true,"result":[]}` (rỗng):**
>
> - Hãy quay lại Group nhắn thêm 1 tin nhắn mới (ví dụ `/test@lumiere_nail_booking_bot`), rồi F5 lại link `getUpdates`.
> - Hoặc vào `@BotFather` → `/mybots` → chọn bot → **Bot Settings → Group Privacy → Turn off**, rồi nhắn lại 1 tin trong Group và F5 `getUpdates`.

---

## BƯỚC 2 — TẠO GOOGLE SHEET & LẤY `SHEET_ID`

1. Đăng nhập tài khoản Google của tiệm và truy cập [sheets.new](https://sheets.new) để tạo 1 bảng tính mới.
2. Đặt tên bảng tính ở góc trái trên, ví dụ: `LUMIÈRE Nail Bookings`.
3. Nhìn lên **thanh địa chỉ URL** của trình duyệt, nó sẽ có dạng:
   ```text
   https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz1234567890/edit#gid=0
   ```
4. Copy phần mã nằm giữa `/d/` và `/edit` (trong ví dụ trên là `1AbCdEfGhIjKlMnOpQrStUvWxYz1234567890`) → đây chính là **`SHEET_ID`**.

---

## BƯỚC 3 — CÀI ĐẶT `Code.gs` VÀ TEST GOOGLE SHEET + TELEGRAM

1. Ngay trong Google Sheet vừa tạo ở Bước 2, trên thanh menu chọn:
   **Extensions (Tiện ích mở rộng) → Apps Script**.
2. Một tab trình soạn thảo Apps Script sẽ mở ra với file `Code.gs` mặc định. **Xoá toàn bộ code mẫu** trong đó.
3. Mở file `Code.gs` trong thư mục `lumiere-nail-atelier`, copy **toàn bộ nội dung** dán vào Apps Script, rồi bấm **Save (`Ctrl + S`)**.
4. **Điền 4 thông số cấu hình** _(chọn 1 trong 2 cách)_:
   - **Cách A (Nhanh nhất):** Điền trực tiếp vào 4 dòng ở đầu file `Code.gs`:
     ```javascript
     const TELEGRAM_TOKEN = "7123456789:AAHxxxxxxxxxxxxxxxxxxxxxxxxxxxxx";
     const TELEGRAM_CHAT_ID = "-1001234567890";
     const SHEET_ID = "1AbCdEfGhIjKlMnOpQrStUvWxYz1234567890";
     const SECRET_KEY = "lumiere-secret-2026"; // Tự đặt chuỗi bất kỳ
     ```
   - **Cách B (Bảo mật hơn — khuyên dùng):** Để trống 4 hằng số đầu file, bấm biểu tượng bánh răng **Project Settings (Cài đặt dự án)** bên menu trái → kéo xuống mục **Script Properties** → bấm **Add script property** và thêm 4 dòng:
     - `TELEGRAM_TOKEN`
     - `TELEGRAM_CHAT_ID`
     - `SHEET_ID`
     - `SECRET_KEY`
5. **Chạy hàm `setup()` tạo cột tiêu đề tự động:**
   - Ở thanh công cụ phía trên code, chọn hàm **`setup`** trong ô dropdown → bấm **Run (Chạy)**.
   - Lần đầu tiên Google sẽ hỏi cấp quyền: bấm **Review Permissions** → chọn Gmail của bạn → nếu hiện màn hình _"Google hasn't verified this app"_, bấm **Advanced (Nâng cao)** → bấm **Go to ... (unsafe)** → bấm **Allow (Cho phép)**. _(Đây là script do chính bạn tạo trong tài khoản của bạn nên hoàn toàn an toàn.)_
   - Quay lại tab Google Sheet → kiểm tra thấy đã tự tạo sheet **`Bookings`** với đủ 10 cột tiêu đề in đậm (`Thời gian gửi | Họ tên | Số điện thoại | Dịch vụ | Ngày hẹn | Giờ hẹn | Số khách | Ghi chú | Ngôn ngữ | Trạng thái`).
6. **Chạy hàm `testTelegram()` kiểm tra nổ tin nhắn:**
   - Trong dropdown hàm trên thanh công cụ Apps Script, chọn **`testTelegram`** → bấm **Run (Chạy)**.
   - Mở Group Telegram → nếu thấy tin nhắn **"✨ LỊCH HẸN MỚI — LUMIÈRE NAIL ATELIER"** hiện lên là kết nối Telegram đã thành công 100%!

---

## BƯỚC 4 — DEPLOY WEB APP & LẤY `NEXT_PUBLIC_GAS_URL`

1. Trong trình soạn thảo Apps Script, bấm nút xanh **Deploy (Triển khai)** ở góc phải trên → chọn **New deployment (Triển khai mới)**.
2. Bấm biểu tượng bánh răng cạnh mục _Select type_ → chọn **Web app (Ứng dụng web)**.
3. Điền cấu hình **bắt buộc đúng như sau**:
   - **Description:** `Booking API v1`
   - **Execute as (Thực thi dưới dạng):** **`Me`** _(email của bạn)_
   - **Who has access (Ai có quyền truy cập):** **`Anyone`** _(Bất kỳ ai — BẮT BUỘC chọn mục này để khách đặt lịch được!)_
4. Bấm **Deploy** → Copy đường dẫn ở mục **Web app URL** (có dạng `https://script.google.com/macros/s/AKfycb.../exec`) → đây chính là **`NEXT_PUBLIC_GAS_URL`**.

> **QUAN TRỌNG — Mỗi khi sửa code trong `Code.gs`:**
> Nếu bạn sửa file `Code.gs` sau này, nhớ vào **Deploy → Manage deployments → bấm biểu tượng bút chì ✏️ → đổi Version thành `New version` → bấm `Deploy`** thì thay đổi mới áp dụng lên link `/exec`.

---

## BƯỚC 5 — ĐIỀN FILE `.env.local` & TUỲ BIẾN THÔNG TIN TIỆM

### 5.1. Điền `.env.local`

Mở file `.env.local` trong thư mục `lumiere-nail-atelier` và điền đủ 4 dòng (không thêm dấu ngoặc kép, không dư khoảng trắng):

```env
NEXT_PUBLIC_GAS_URL=https://script.google.com/macros/s/AKfycbxxxxxxxxxxxxxxxx/exec
NEXT_PUBLIC_GAS_SECRET=lumiere-secret-2026
NEXT_PUBLIC_ZALO_PHONE=0901234567
NEXT_PUBLIC_HOTLINE=0901234567
```

_(Kiểm tra lại `NEXT_PUBLIC_GAS_SECRET` phải **khớp từng ký tự** với `SECRET_KEY` ở Bước 3!)_

### 5.2. Sửa tên tiệm, địa chỉ, giờ mở cửa, bảng giá _(Tuỳ chọn)_

- **Tên thương hiệu, địa chỉ, giờ mở cửa (`09:00 – 21:00`), link mạng xã hội:** sửa trong `src/config/site.ts`.
- **Danh sách dịch vụ, bảng giá, quy trình, mẫu Lookbook, nội dung Việt/Anh:** sửa trong `src/i18n/translations.ts`.
- **Nâng cấp model bàn tay 3D thật hơn:** chỉ cần tải 1 file bàn tay nữ `.glb` (nén Draco `< 500 kB`, từ Sketchfab hoặc xuất Blender) và thay đè vào `public/models/hand.glb`. Nếu model Blender của bạn có tách riêng 5 mesh móng đặt tên chứa chữ `Nail`, code sẽ tự động nhận diện và sơn trực tiếp lên 5 móng đó!

---

## BƯỚC 6 — CHẠY THỬ LOCAL & TEST ĐẦY ĐỦ

Mở PowerShell tại thư mục `lumiere-nail-atelier`:

```powershell
npm install
npm run dev
```

Mở trình duyệt vào `http://localhost:3000` và kiểm tra lần lượt:

1. **Test 3D Nail Studio:** Kéo xoay bàn tay 3D 360°, đổi dáng móng (Almond/Coffin/Square/Stiletto/Short), đổi màu + chất liệu + ánh sáng → bấm **"Đặt lịch với bộ móng vừa phối"** → trang tự cuộn xuống Form và điền sẵn thông số vào ô Ghi chú.
2. **Test Validate Form:** Để trống tên hoặc nhập SĐT sai 10 số VN → hiện lỗi inline màu đỏ có rung nhẹ (không dùng `alert()`).
3. **Test End-to-End (Chế độ chính `fetch` + CORS):**
   - Nhập đủ thông tin hợp lệ và bấm **Xác nhận đặt lịch hẹn**.
   - Kiểm tra Form báo **"Đặt lịch thành công!"**, Google Sheet tab `Bookings` thêm 1 dòng mới (SĐT giữ nguyên số `0` ở đầu), và Group Telegram nổ tin nhắn ngay lập tức.
4. **Test chế độ dự phòng CORS (`iframe` ẩn):**
   - Nếu mạng/trình duyệt chặn CORS redirect của GAS, `src/lib/booking.ts` sẽ tự động submit qua `<form>` + `<iframe>` ẩn tới `doPost(e)` (`e.parameter`). Khi chạy đường dự phòng, giao diện sẽ hiển thị dòng ghi chú _"Đã gửi lịch hẹn qua chế độ dự phòng an toàn (iframe)"_ và dữ liệu vẫn ghi đủ vào Sheet + Telegram.
5. **Test chế độ mất mạng (`localStorage` retry):**
   - Mở **DevTools (F12) → tab Network → chọn Offline** → bấm gửi form.
   - Form báo lỗi mất mạng, đồng thời lưu lịch hẹn vào `localStorage` và hiện hộp **"Bạn có lịch hẹn chưa gửi được do mất mạng — Gửi lại ngay"**.
   - Bật lại **Online** → bấm **Gửi lại ngay** → lịch hẹn được gửi thành công và tự xoá khỏi hàng đợi tạm.
6. **Test nút liên hệ & i18n:** Bấm chuyển **VI / EN**, bấm nút **Nhắn Zalo** (`https://zalo.me/...`) và **Gọi ngay** (`tel:...`) góc phải dưới.

---

## BƯỚC 7 — DEPLOY LÊN MẠNG MIỄN PHÍ (VERCEL HOẶC NETLIFY)

Xem hướng dẫn chi tiết từng cú click cho cả **Vercel** và **Netlify** trong file **`DEPLOY_GUIDE.md`** nằm cùng thư mục này.

> **Lưu ý:** Sau khi thêm 4 biến `NEXT_PUBLIC_*` trên Vercel hoặc Netlify, nhớ bấm **Redeploy** để bản build mới nhận đủ biến môi trường.

---

## XỬ LÝ NHANH CÁC LỖI THƯỜNG GẶP

| Triệu chứng                                      | Nguyên nhân & Cách xử lý                                                                                                                                             |
| :----------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Form báo _"Chưa cấu hình NEXT_PUBLIC_GAS_URL"_   | Chưa điền `NEXT_PUBLIC_GAS_URL` trong `.env.local` (hoặc chưa **Restart `npm run dev`** / chưa **Redeploy** trên Vercel/Netlify).                                    |
| Gửi form báo lỗi `Unauthorized`                  | `NEXT_PUBLIC_GAS_SECRET` trong `.env.local` không khớp với `SECRET_KEY` trong `Code.gs` / Script Properties.                                                         |
| Sheet có dòng mới nhưng Telegram không báo       | Kiểm tra lại `TELEGRAM_TOKEN`, `TELEGRAM_CHAT_ID` (nhớ dấu `-` phía trước nếu là Group), và chạy lại hàm `testTelegram()` trong Apps Script để xem log lỗi chi tiết. |
| Sửa `Code.gs` rồi nhưng web vẫn chạy bản cũ      | Quên tạo **New version** khi Deploy lại trong Apps Script (_Deploy → Manage deployments → ✏️ → New version → Deploy_).                                               |
| Chạy `npm run dev` bị lỗi `500 MODULE_NOT_FOUND` | Do chạy `npm run build` trong khi `npm run dev` đang bật. Hãy tắt terminal, xoá thư mục `.next`, rồi chạy lại `npm run dev`.                                         |
