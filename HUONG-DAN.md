# Sổ xét nghiệm gia đình — bản cài điện thoại, miễn phí

App lưu và tra cứu nhanh kết quả khám định kỳ của gia đình: nạp phiếu xét nghiệm (file PDF của bệnh viện hoặc ảnh chụp), app tự đọc chỉ số, lưu lại và vẽ biểu đồ qua từng lần khám. Kèm đơn thuốc, lịch tái khám, siêu âm/X-quang, cân nặng · chiều cao và trang tóm tắt cho bác sĩ.

Phiên bản 2.7 (01/12/2026). Cập nhật từ bản cũ: upload đè toàn bộ file, dữ liệu cũ trên điện thoại người dùng được giữ nguyên.

- Không cần tài khoản, không cần Claude.
- Phiếu được đọc ngay trên điện thoại. Dữ liệu chỉ nằm trên máy người dùng, không gửi lên máy chủ nào.
- Người đăng app (anh) không tốn tiền duy trì: chỉ cần một chỗ đăng trang web tĩnh miễn phí như GitHub Pages.

## 1. Đăng app lên mạng (làm một lần, trên máy tính)

1. Tạo tài khoản miễn phí tại https://github.com (nếu chưa có).
2. Bấm **New repository**, đặt tên `so-xet-nghiem`, chọn **Public**, bấm **Create repository**.
3. Bấm **uploading an existing file**. Giải nén file zip, rồi kéo **toàn bộ nội dung bên trong** thư mục `so-xet-nghiem` (gồm `index.html`, `sw.js`, các thư mục `lib`, `icons`…) thả vào trang. Đợi tải xong, bấm **Commit changes**.
4. Vào **Settings → Pages**. Ở mục *Branch* chọn `main` và `/ (root)`, bấm **Save**.
5. Sau 1–2 phút, app có địa chỉ dạng `https://<tên-tài-khoản>.github.io/so-xet-nghiem/`. Đây là link gửi cho mọi người.

Link chỉ chứa phần mềm, không chứa dữ liệu của ai. Mỗi người mở link sẽ có sổ riêng trên máy của họ.

Cập nhật bản mới: vào repository, upload đè các file mới, rồi Commit. Người dùng đóng và mở lại app là có bản mới.

## 2. Người dùng cài app

- **Android (Chrome):** mở link → menu ⋮ → **Cài đặt ứng dụng** (hoặc **Thêm vào màn hình chính**).
- **iPhone (Safari):** mở link → nút **Chia sẻ** → **Thêm vào MH chính**.

Sau khi cài trên Android: trong app bệnh viện, Zalo hay trình xem PDF, bấm **Chia sẻ → Sổ xét nghiệm** để nạp phiếu thẳng vào app.

## 3. Dùng hằng ngày

1. Bấm **Nạp phiếu kết quả mới** → chọn file PDF hoặc **Chụp ảnh phiếu** → **Đọc phiếu**.
2. Kiểm tra màn hình soát: người, ngày lấy mẫu, từng chỉ số. Dòng tô vàng là app chưa chắc, cần so với phiếu.
3. Bấm **Lưu & vẽ biểu đồ**.
4. Đơn vị: app tự đổi về một đơn vị chuẩn (ví dụ creatinin mg/dL → µmol/L, hemoglobin g/dL → g/L, bạch cầu /mm³ → G/L, HbA1c mmol/mol → %) để biểu đồ của các nơi khám khác nhau nối được với nhau. Màn soát ghi rõ "phiếu ghi … → đã đổi …"; nếu app nhận sai đơn vị, chọn lại ở ô "Đơn vị trên phiếu".
5. **Hồ sơ** (trang mở đầu): lịch hẹn tới, thuốc đang dùng, xét nghiệm gần nhất, cân nặng · chiều cao, siêu âm gần nhất, các mốc điều trị — vừa đúng một màn hình để đưa bác sĩ xem. Thanh **Tóm lược cho bác sĩ** ở cuối: bấm vào để mở bảng chi tiết (thuốc, mốc, xét nghiệm 3 lần gần nhất, siêu âm, lịch hẹn) và nút **In / lưu PDF**. Nút **Sửa** để sửa thông tin hoặc xóa hồ sơ.
6. **Đơn thuốc**: bấm **+ Thêm đơn thuốc**, chụp đơn để lưu kèm, nhập tên thuốc, hàm lượng, liều sáng/trưa/chiều/tối. Ghi ngày hẹn tái khám trên đơn thuốc thì app tự thêm vào lịch hẹn. Với thuốc chống thải ghép (Tacrolimus, Cyclosporin, Mycophenolate, Everolimus…), app tự ghi mốc "Theo đơn / Đổi liều / Ngưng thuốc" lên biểu đồ.
7. **Tái khám**: lịch hẹn sắp tới (còn bao nhiêu ngày, cần chuẩn bị gì), bấm **Đã tái khám** sau khi đi khám.
8. **Siêu âm, X-quang**: đang ở tab này thì bấm nút **Nạp phiếu kết quả mới** ở đầu trang, chép phần kết luận, thêm số đo muốn theo dõi (ví dụ RI động mạch gan, chiều dài lách); số đo có biểu đồ như xét nghiệm. Kết luận mới so với lần trước được in đậm.
9. **Cân nặng · chiều cao**: bấm ô màu vàng cát ở Hồ sơ để thêm số đo; BMI tự tính. Với trẻ em, app không tô màu BMI vì bác sĩ đánh giá BMI theo tuổi.
10. Mốc điều trị: vào tab **Hồ sơ → + Thêm mốc** để ghi đổi liều, thuốc mới, phẫu thuật, chẩn đoán… Mốc hiện thành vạch có số trên biểu đồ và một dòng trong bảng theo lần khám.
11. Tab **Bảng** hiện 3 lần gần nhất; bấm **Xem tất cả các lần** để xem đủ và in bảng cho bác sĩ.
12. Thỉnh thoảng vào **Sao lưu & cài đặt → Tải file sao lưu**, cất file vào Zalo "Cloud của tôi", Google Drive hoặc email. Khi đổi máy, mở app trên máy mới → **Khôi phục từ file sao lưu**.

## Lưu ý

- App tự đọc **phiếu xét nghiệm**. Đơn thuốc, phiếu hẹn và kết quả siêu âm thì nhập tay (ảnh chụp được lưu kèm để xem lại).
- File PDF có chữ (như phiếu bệnh viện gửi qua app) đọc chính xác. Ảnh chụp đọc bằng nhận dạng chữ trên máy nên có thể sai, luôn kiểm lại trước khi lưu.
- Lần đầu đọc ảnh, app tải bộ nhận chữ tiếng Việt (khoảng 6 MB). Sau đó đọc phiếu không cần kết nối internet.
- Xóa app hoặc xóa dữ liệu trình duyệt sẽ mất dữ liệu, nên hãy sao lưu.
- App chỉ giúp ghi chép, không thay cho đánh giá của bác sĩ.

## Thành phần

- `index.html` — app; `reader.js` — bộ đọc phiếu; `catalog.js` — danh mục xét nghiệm; `sw.js` — chạy offline và nhận file chia sẻ; `manifest.webmanifest` — thông tin cài đặt.
- `lib/pdf` — pdf.js (Mozilla, giấy phép Apache 2.0). `lib/tesseract`, `lib/lang` — Tesseract.js và dữ liệu tiếng Việt (Apache 2.0).
