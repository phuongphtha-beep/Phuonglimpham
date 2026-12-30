# CPA Study Hub

Web học CPA Australia song ngữ Anh/Việt, chạy trên GitHub Pages. Đây là dự án cá nhân, không liên kết với CPA Australia.

- **Công khai:** giao diện, tóm tắt, flashcards, câu hỏi (tự soạn).
- **Khoá bằng mật khẩu:** study guide (mã hoá AES-256 trước khi đưa lên).
- **Không bao giờ** đưa file PDF gốc lên GitHub.

## 1. Mã hoá study guide
1. Mở `tools/pack.html` bằng Chrome hoặc Edge (bấm đúp vào file).
2. Chọn 4 PDF, đặt mật khẩu dài, bấm mã hoá, tải 4 file `.enc`.
3. Chép vào thư mục `data/`.

## 2. Đưa lên GitHub (không cần cài gì)
1. Đăng nhập github.com → **New repository** → đặt tên, ví dụ `cpa-study` → **Public** (GitHub Pages miễn phí yêu cầu public) → **Create**.
2. Bấm **uploading an existing file**, kéo toàn bộ *nội dung bên trong* thư mục `cpa-study` (gồm cả các thư mục con) vào → **Commit changes**.
3. **Settings → Pages** → Source: *Deploy from a branch*, Branch: `main`, thư mục `/ (root)` → **Save**.
4. Sau vài phút web ở `https://<tên-github>.github.io/cpa-study/`. Mở link này trên mọi thiết bị; trên điện thoại/iPad chọn "Add to Home Screen".

## 3. Đồng bộ tiến độ giữa các thiết bị
1. github.com → ảnh đại diện → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. Phần **Account permissions**: chỉ bật **Gists: Read and write**. Đặt ngày hết hạn.
3. Trong web: **Cài đặt & đồng bộ** → dán token → **Kết nối**. Làm lại trên từng thiết bị.

Token chỉ lưu trên thiết bị đó. Đừng ghi token vào file trong repo. Mất thiết bị thì xoá token trên GitHub.
Secret gist không hiện công khai, nhưng ai có đường link vẫn xem được (chỉ chứa tiến độ và ghi chú).

## Thêm môn mới
1. Thêm môn vào `data.js` (tên, module, số trang PDF).
2. Tạo `content/<mã>.js` theo mẫu và thêm thẻ `<script>` trong `index.html`.
3. Trong `tools/pack.html` thêm một dòng chọn file với `data-id="<mã>"`.

## Lưu ý
- Tóm tắt và câu hỏi là bản khởi đầu do AI soạn, chưa được kiểm chứng với study guide; hãy đối chiếu khi học.
- Ai tải được file `.enc` có thể thử đoán mật khẩu, nên dùng mật khẩu dài và không dùng chung với nơi khác.
