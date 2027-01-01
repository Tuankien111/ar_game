# AR Boxing • Kế hoạch phát triển

Bản 0.2 • 01/01/2027 • Đã chốt mục tiêu là người, điều khiển bằng chạm và vuốt. Phase 1 chỉ có đối thủ thụ động. Chuyển luật che mặt sang Phase 2. Các ô đã đánh dấu dựa trên kiểm thử máy tính, chưa đo trên điện thoại.

## 1. Ý tưởng

Người chơi mở game trên điện thoại và hướng camera sau vào một người. Game nhận ra người đó và biến họ thành đối thủ trên võ đài. Người chơi chạm, vuốt màn hình để tung găng ảo vào đầu hoặc thân đối thủ. Đối thủ có thanh máu và đánh trả bằng găng ảo.

Người được quay chỉ cần đứng hoặc di chuyển trước camera. Họ không cần cầm điện thoại hay cài gì.

**Một trận mẫu:** mở link → cho phép camera → hướng vào bạn mình → khung ngắm khóa vào người → đếm ngược 3, 2, 1 → đấu 60 giây → màn hình kết quả → đấu lại.

## 2. Quyết định đề xuất

| Vấn đề | Chọn | Lý do |
| --- | --- | --- |
| Nền tảng | Web trên điện thoại, mở bằng link | Chạy trên cả Android và iPhone, không cần cài. Dùng lại được kinh nghiệm TypeScript, Vite và Three.js từ Keneji |
| Nhận dạng đối thủ | MediaPipe Pose Landmarker, chạy trên máy | Trả về 33 điểm trên cơ thể, đủ để biết đầu, thân và tay ở đâu |
| Đồ họa | Three.js vẽ găng và hiệu ứng, đè lên video camera | Găng 3D có chiều sâu, còn video để trình duyệt tự hiển thị |
| Cách đánh | Chạm và vuốt màn hình | Phản hồi nhanh, không phải vung điện thoại hay đấm gần người thật |
| Hướng màn hình | Dọc | Vừa với dáng người đứng, hai ngón cái với tới được cả hai bên |
| Loại đối thủ | Người trước, đồ vật sau | Với người, game biết chính xác đâu là đầu, thân và tay |

### Phương án không chọn

- **WebXR:** Safari trên iPhone chưa hỗ trợ `immersive-ar`. WebXR cũng thiên về đặt vật thể lên mặt phẳng, không giúp bám theo người.
- **Unity và AR Foundation:** phần theo dõi cơ thể chỉ hỗ trợ iOS, nên trên Android vẫn phải tích hợp một bộ nhận dạng khác. Xem lại phương án này nếu Phase 0 cho thấy web quá chậm.
- **Đấm bằng tay thật trước camera sau:** tay che mất đối thủ, tay kia phải giữ máy và dễ va vào người đối diện. Chỉ thử nghiệm sau bản chính.

## 3. Cách chơi

### Điều khiển

| Thao tác | Đòn | Sát thương | Thể lực | Hồi chiêu |
| --- | --- | ---: | ---: | ---: |
| Chạm nửa trái | Đấm thẳng tay trái | 4 | 5 | 250 ms |
| Chạm nửa phải | Đấm thẳng tay phải | 6 | 8 | 400 ms |
| Vuốt ngang | Đấm móc | 9 | 14 | 600 ms |
| Vuốt lên | Đấm móc lên | 12 | 20 | 800 ms |
| Giữ hai ngón | Thủ, giảm 80% sát thương | 0 | 6 mỗi giây | Không |
| Nút né ở hai góc dưới | Né trái hoặc phải | 0 | 10 | 700 ms |

- Găng bay tới **điểm ngón tay chạm**, với cú vuốt là điểm cuối. Người chơi phải nhắm theo đối thủ đang di chuyển.
- Hai bên có 100 máu. Người chơi có 100 thể lực, hồi 15 mỗi giây khi không thủ.
- Các con số trên là giá trị khởi đầu, sẽ chỉnh sau khi chơi thử. Tất cả nằm trong một file cấu hình.

### Trúng đòn

- **Đầu:** sát thương × 1,5.
- **Thân:** sát thương × 1 và trừ 5 thể lực của đối thủ.
- **Đối thủ đưa tay che mặt:** đòn vào đầu chỉ còn 20% sát thương. Nhờ vậy người được quay cũng tham gia được vào trận đấu.
- **Ngoài các vùng trên:** đánh hụt, vẫn mất thể lực.
- Ba đòn trúng liên tiếp, mỗi đòn cách nhau dưới 1 giây, tạo combo và cộng 20% sát thương cho đòn thứ ba.

### Đối thủ đánh trả

Game tự quyết định lúc ra đòn. Người được quay không cần đấm thật.

1. Cổ tay đối thủ phát sáng trong 600 ms để báo trước.
2. Găng ảo bay từ cổ tay về phía màn hình. Nếu không thấy cổ tay, găng xuất phát từ vai.
3. Người chơi thủ, né đúng hướng hoặc mất máu.

Có ba mức khó, khác nhau ở thời gian báo trước, nhịp ra đòn và sát thương.

### Hình ảnh và âm thanh

- Hiệu ứng theo phong cách truyện tranh: sao, chữ "BỐP!", vòng sóng va chạm, rung nhẹ khung hình.
- Không vẽ máu, vết thương và không làm méo mặt người thật. Trò chơi cần vui với cả người bị quay.
- Có tùy chọn giảm rung, giảm chớp sáng và tắt âm thanh.

## 4. Kiến trúc

```text
Camera sau ──► <video> toàn màn hình ───────────────────┐
    │                                                   │
    └─► Nhận dạng tư thế ─► Làm mượt ─► Vùng trúng đòn    │
                                            │           ▼
Chạm / vuốt ─► Nhận cử chỉ ─────► Luật đấu ─┴──► Three.js + HUD
                                     │
                                     └──► Âm thanh, rung
```

```text
src/
  camera/     xin quyền, chọn camera sau, xử lý khi bị ngắt
  tracking/   MediaPipe, làm mượt, đổi tọa độ, vùng trúng đòn
  input/      chạm, vuốt, giữ
  combat/     luật đấu, đòn đánh, đối thủ, cấu hình chỉ số
  render/     găng, hiệu ứng
  ui/         hướng dẫn, HUD, kết quả
tests/
  fixtures/   chuỗi tọa độ cơ thể đã ghi, không chứa ảnh người
public/
  models/     model và WASM tự lưu trữ
```

`combat/` không phụ thuộc vào camera, MediaPipe hay Three.js. Nhờ đó có thể kiểm thử luật đấu trên máy tính mà không cần điện thoại.

**Công cụ:** TypeScript, Vite, Three.js, `@mediapipe/tasks-vision`, Vitest, Playwright. Triển khai bằng GitHub Pages.

## 5. Các điểm kỹ thuật cần làm đúng

### Đổi tọa độ từ camera ra màn hình

MediaPipe trả tọa độ từ 0 đến 1 theo khung hình gốc, trong khi video bị cắt mép để lấp đầy màn hình (`object-fit: cover`). Bỏ qua bước này thì vùng trúng đòn sẽ lệch khỏi người.

```text
scale = max(manRong / videoRong, manCao / videoCao)
sx = x * videoRong * scale - (videoRong * scale - manRong) / 2
sy = y * videoCao  * scale - (videoCao  * scale - manCao)  / 2
```

### Vùng trúng đòn

- **Cỡ người** `S` là giá trị lớn hơn giữa chiều rộng vai và 0,6 × chiều dài thân. Cách này giữ `S` ổn định khi đối thủ xoay ngang.
- **Đầu:** hình tròn quanh mũi và hai tai, bán kính 0,35 × `S`.
- **Thân:** tứ giác nối hai vai và hai hông. Nếu hông ngoài khung hình thì ước lượng từ vai.
- **Che mặt:** có ít nhất một cổ tay nằm trong 0,5 × `S` tính từ tâm đầu.
- **Khoảng cách:** nếu `S` nhỏ hơn 15% chiều rộng màn hình, hiện "Lại gần hơn". Nếu không thấy đủ đầu và vai, hiện "Lùi lại".

### Độ trễ và rung

- Vẽ hình và nhận dạng chạy ở hai nhịp riêng. Nhận dạng chậm không được làm găng bị giật.
- Làm mượt tọa độ bằng One Euro Filter: giảm rung khi đứng yên mà ít trễ khi di chuyển nhanh.
- Xét trúng đòn lúc găng chạm đích. Nới vùng trúng thêm 10% để bù độ trễ.
- Nhận dạng trên web chạy đồng bộ. Phase 0 cần đo xem có phải chuyển sang Web Worker hay không, và MediaPipe có chạy ổn trong Worker trên Safari không.

### Mất dấu đối thủ

- Dưới 300 ms: giữ vị trí cuối.
- Từ 300 ms đến 1 giây: làm mờ khung ngắm, đối thủ ngừng ra đòn và đòn của người chơi không tính.
- Trên 1 giây: tạm dừng trận và đồng hồ, yêu cầu hướng camera lại.
- Khi có nhiều người: người chơi chạm để chọn. Game bám theo người gần vị trí cũ nhất.

### Khác biệt giữa các điện thoại

- Camera chỉ hoạt động qua HTTPS hoặc `localhost`. GitHub Pages có sẵn HTTPS.
- Khi phát triển, Android dùng `adb reverse` để mở `localhost`. iPhone cần máy chủ thử có HTTPS.
- Xin camera sau bằng `facingMode: { ideal: "environment" }`. Dùng `exact` có thể gây lỗi trên máy không khớp.
- Video cần `playsinline` và `muted` để chạy ngay trong trang trên iPhone.
- Rung chỉ là phần cộng thêm. Kiểm tra máy có hỗ trợ trước khi gọi, và luôn có hình ảnh, âm thanh thay thế.
- Trình duyệt bên trong Zalo hoặc Facebook có thể chặn camera. Khi lỗi, hướng dẫn mở bằng Chrome hoặc Safari.

## 6. Riêng tư và an toàn

- Mọi khung hình được xử lý trên điện thoại. Không tải ảnh hay video lên máy chủ, không ghi hình.
- Trò chơi chặn yêu cầu gửi thống kê sử dụng của MediaPipe. Model và WASM nằm cùng trang web, không tải từ bên thứ ba khi chơi.
- Trước trận đầu tiên, nhắc người chơi hỏi ý người được quay.
- Nhắc đứng cách đối thủ khoảng 1,5 m, không vung điện thoại và nhìn quanh trước khi di chuyển.
- Tắt camera khi rời trận hoặc chuyển sang ứng dụng khác.
- Dữ liệu kiểm thử chỉ lưu tọa độ, không đưa ảnh hay video người thật vào repo.

## 7. Lộ trình

Mỗi phase có một bản chạy được trên điện thoại. Chỉ sang phase sau khi đạt điều kiện hoàn thành. Chưa ghi thời gian vì khối lượng việc phụ thuộc nhiều vào kết quả Phase 0.

### Phase 0 • Chứng minh nhận dạng đủ nhanh

- [x] Khởi tạo dự án, kiểm tra tự động và triển khai [GitHub Pages](https://tuankien111.github.io/ar_game/).
- [ ] Mở camera sau và xử lý khi người dùng từ chối quyền.
- [x] Vẽ khung xương lên người, hiện tốc độ vẽ, tốc độ nhận dạng và độ trễ.
- [ ] So sánh model `lite` và `full`, chạy trên luồng chính và trong Worker.
- [ ] Thử trong phòng sáng, phòng tối, ngược sáng, ở 1,5 m và 3 m.

**Hoàn thành khi** một máy Android tầm trung và một iPhone đều đạt:

| Chỉ số | Mục tiêu | Tối thiểu |
| --- | ---: | ---: |
| Tốc độ vẽ | 60 FPS | 30 FPS |
| Tốc độ nhận dạng | 30 lần/giây | 15 lần/giây |
| Độ trễ của khung xương | 80 ms | 150 ms |
| Chạy liên tục | 10 phút | 5 phút không tụt dưới mức tối thiểu |

**Nếu không đạt:** giảm độ phân giải đầu vào, rồi giảm nhịp nhận dạng và dự đoán vị trí giữa hai lần. Nếu vẫn không đạt, chuyển sang ứng dụng native và cập nhật lại kế hoạch này.

### Phase 1 • Đấm trúng người

- [x] Nhận chạm và vuốt, phân biệt bốn đòn đấm.
- [x] Hai găng 3D bay tới điểm chạm.
- [x] Vùng đầu, thân và chế độ hiển thị vùng để gỡ lỗi.
- [ ] Hiệu ứng, âm thanh, thanh máu và thể lực.
- [x] Kiểm thử đổi tọa độ, vùng trúng đòn và luật sát thương.

**Hoàn thành khi** đối thủ đứng yên, 50 cú chạm vào đầu hoặc thân có ít nhất 45 cú được nhận đúng vùng. Khi đối thủ đi ngang chậm, ít nhất 35 trên 50.

### Phase 2 • Trận đấu hoàn chỉnh, bản MVP

- [ ] Đối thủ che mặt để giảm sát thương.
- [ ] Đối thủ đánh trả, người chơi thủ và né.
- [ ] Vòng trận: khóa mục tiêu, đếm ngược, đấu, kết quả, đấu lại.
- [ ] Xử lý mất dấu, nhiều người trong hình, cuộc gọi đến và chuyển ứng dụng.
- [ ] Ba mức khó, hướng dẫn ngắn, lời nhắc riêng tư và an toàn.

**Hoàn thành khi** năm người chưa từng chơi tự hoàn thành một trận mà không cần giải thích, và ít nhất ba người muốn chơi lại.

### Phase 3 • Hoàn thiện

- [ ] Cân bằng chỉ số theo kết quả chơi thử.
- [ ] Tự hạ chất lượng khi máy nóng hoặc chậm.
- [ ] Các tùy chọn giảm rung, giảm chớp sáng, âm lượng và tay thuận.
- [ ] Cài lên màn hình chính và chơi khi mất mạng.
- [ ] Giao diện găng, võ đài và lưu kỷ lục trên máy.

### Phase 4 • Mở rộng, chọn sau MVP

- **Đánh đồ vật:** người chơi khoanh một vật như gối hoặc gấu bông, game bám theo và gắn mặt hoạt hình lên. Chỉ có một vùng trúng đòn.
- **Đối thủ đấm thật vào không khí:** nhận cú đấm từ chuyển động cổ tay thay cho đòn tự động.
- **Hai điện thoại:** hai người quay nhau và đấu cùng lúc. Cần máy chủ đồng bộ nên là một dự án riêng.
- **Dùng tay thật:** đặt điện thoại lên giá, dùng camera trước và đấm vào đối thủ ảo.

## 8. Ngoài phạm vi MVP

Tài khoản, bảng xếp hạng trực tuyến, chơi qua mạng, quay và chia sẻ video, thanh toán, phát hành trên App Store và Google Play.

## 9. Rủi ro

| Rủi ro | Ảnh hưởng | Cách xử lý |
| --- | --- | --- |
| Nhận dạng chậm hoặc làm nóng máy | Không chơi được | Đo ở Phase 0 trước khi làm gameplay, có phương án native |
| Vùng trúng đòn lệch khỏi người | Cảm giác đánh sai | Kiểm thử đổi tọa độ, chế độ hiển thị vùng, nới vùng 10% |
| Thiếu sáng hoặc bị che khuất | Mất dấu liên tục | Báo lý do cụ thể, tạm dừng công bằng cho cả hai bên |
| iPhone khác Android | Lỗi chỉ xuất hiện trên một loại máy | Thử cả hai ở cuối mỗi phase |
| Người bị quay không thoải mái | Trò chơi gây khó chịu | Hỏi ý trước, hiệu ứng hoạt hình, không ghi hình |
| Cầm máy lâu bị mỏi | Bỏ giữa chừng | Trận 60 giây, có nghỉ giữa các trận |

## 10. Quyết định và việc còn mở

1. **Đối thủ trong MVP là người hay đồ vật?** Đã chọn người.
2. **Điều khiển bằng chạm và vuốt có đúng ý không?** Đã chọn chạm và vuốt.
3. **Dùng máy nào để thử?** Cần ít nhất một Android tầm trung và một iPhone.
4. **Repo để công khai hay riêng tư?** Đã chọn công khai để dùng GitHub Pages.

## 11. Nguồn tham khảo

- [MediaPipe Pose Landmarker](https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker): 33 điểm cơ thể, các model và cách chạy trên web.
- [WebKit bug 208988](https://bugs.webkit.org/show_bug.cgi?id=208988) và [diễn đàn Apple](https://developer.apple.com/forums/thread/767133): tình trạng WebXR trên Safari.
- [AR Foundation 6.3, Body tracking](https://docs.unity3d.com/Packages/com.unity.xr.arfoundation@6.3/manual/samples/features/body-tracking.html): chỉ hỗ trợ iOS.
- [MDN, getUserMedia](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia): yêu cầu HTTPS và quyền camera.
