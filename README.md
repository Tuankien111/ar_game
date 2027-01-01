# Quyền Anh AR

**Chơi ngay:** https://tuankien111.github.io/ar_game/ (mở bằng Chrome trên Android hoặc Safari trên iPhone)

Dùng camera sau để nhắm vào một người đã đồng ý tham gia. Giữ máy chắc, đứng cách khoảng 1,5 m và chỉ đánh bằng cách chạm màn hình. Trò chơi chặn yêu cầu gửi thống kê sử dụng của MediaPipe. Không ghi hình hay gửi khung hình lên mạng.

## Cài đặt và chạy

Dùng Node.js 22.16 trở lên thuộc nhánh 22 hoặc Node 24, npm và trình duyệt mới hỗ trợ WebGL 2, WebAssembly và camera. Trong thư mục dự án chạy `npm ci`. Vite tự sao chép WASM từ gói MediaPipe vào `public/wasm`. Nguồn và mã kiểm tra của mô hình có trong [public/models](public/models/README.md).

- Máy tính có webcam chạy `npm run dev` rồi mở địa chỉ localhost Vite in ra.
- Điện thoại và máy tính nối cùng Wi-Fi riêng. Chạy `npm run dev:phone`, cho phép kết nối qua tường lửa trên mạng riêng và mở địa chỉ **Network** dạng `https://192.168.1.20:5173/` bằng Chrome trên Android hoặc Safari trên iPhone. Dùng đúng IP và cổng Vite hiển thị.
- Chứng chỉ thử nghiệm tự ký sẽ gây cảnh báo. Chỉ tiếp tục khi chắc chắn đây là máy của bạn. Trên Android chọn **Nâng cao** rồi tiếp tục, trên iPhone chọn **Hiển thị chi tiết** rồi truy cập nếu có tùy chọn. Nếu máy chặn hoặc camera vẫn bị khóa, cần dùng chứng chỉ HTTPS được thiết bị tin cậy cho đúng địa chỉ máy chủ.
- Trang tự tải bộ nhận dạng khi mở. Số MB là dung lượng đã giải nén. Có thể bấm **Bắt đầu** và cấp quyền camera ngay trong lúc tải. Nếu một tệp ngừng nhận dữ liệu trong 20 giây, hãy kiểm tra mạng rồi thử lại. Tránh trình duyệt trong ứng dụng nhắn tin. Khi chuyển ứng dụng, camera tắt. Bấm **Tiếp tục** khi quay lại.

## Chơi và kiểm tra

Chạm trái hoặc phải để đấm thẳng bằng tay tương ứng. Vuốt ngang để đấm móc, vuốt lên để móc lên. Khi nhấc ngón tay, đòn nhắm vào điểm thả. Tay đấm phụ thuộc vào phía bắt đầu. Ngưỡng vuốt là 32 điểm ảnh CSS. Vuốt xuống không ra đòn. Hồi chiêu riêng cho từng loại đòn. Mỗi nhóm ba đòn liên tiếp cách nhau dưới một giây được thưởng ở đòn thứ ba. Mất dấu từ 300 ms thì ngừng tính đòn và hoàn thể lực cho đòn đang bay. Tùy chọn giảm chuyển động của hệ điều hành giảm hiệu ứng.

Thêm `?debug=1` vào địa chỉ để xem xương, vùng đầu và thân, FPS, số lần nhận dạng mỗi giây, độ trễ trung bình từ khung hình tới kết quả (dùng thời điểm trình chiếu hoặc gọi lại nếu thiếu thời điểm thu hình), GPU/CPU và luồng xử lý. Ưu tiên Worker, thử GPU rồi CPU, sau đó thử lại trên luồng chính.

```sh
npm run check
npm test
npm run build
npm run browser
```

Trên Windows dùng Edge đã cài. Trên Linux hoặc macOS chạy `npx playwright install chromium` trước kiểm thử trình duyệt. Playwright dùng camera giả và thay mô-đun nhận dạng bằng dữ liệu tổng hợp qua chặn yêu cầu trong kiểm thử.

## Giới hạn

Chỉ nhận một người, không đánh trả, không thủ, không tính giờ. Nên để đầu và hai vai trong hình. Hông bị khuất được ước lượng theo vai. Thiếu sáng, góc nghiêng và chuyển động nhanh có thể làm lệch mục tiêu. Mô hình cần thời gian khởi động. Chưa đo độ chính xác, nhiệt độ và hiệu năng trên Android hay iPhone thật. Rung tùy thiết bị. Mỗi lần `main` qua hết kiểm tra, bản mới tự động lên GitHub Pages.
