# 02. Hướng Dẫn Sử Dụng / User Guide — FleetPulse GIS

> Tài liệu hướng dẫn thao tác từng bước trên giao diện trực tiếp của **FleetPulse GIS** (hỗ trợ đầy đủ song ngữ **EN / VI**, hoạt động 100% ở chế độ `DETERMINISTIC TWIN` trên trình duyệt hoặc kết nối `LIVE API` tới backend `.NET 10`).

---

## 1. Tổng Quan Bố Cục Phòng Chỉ Huy / Control Room Layout

Giao diện desktop được thiết kế theo bố cục **Single-Drawer 3D Theater** tối ưu không gian quan sát:

1. **Thanh Chỉ Huy Trên Cùng (`TopCommandBar`, cao 50px):**
   - Bên trái: Biểu trưng FleetPulse, nhãn chế độ kết nối (`DETERMINISTIC TWIN` hoặc `LIVE API`), và đồng hồ ca vận hành trực tiếp (`08:00:00` trở đi).
   - Ở giữa (màn hình `xl+`): 3 chỉ số KPI nhanh gồm **Đội xe hoạt động** (`Active Fleet`), **Tổng quãng đường & % tiết kiệm CVRP**, và **Sức khỏe chuỗi lạnh** (`NOMINAL` hoặc số xe đang `BREACH`).
   - Bên phải: Nút **Optimize Routes (CVRP)**, cụm **Chạy/Tạm dừng & Tốc độ (`1x / 2x / 4x`)**, nút xuất **GeoJSON / CSV / A4 Print Manifest**, nút **Docs** mở trình đọc tài liệu kỹ thuật tích hợp, nút phím tắt `?`, nút chuyển ngôn ngữ **`EN / VI`**, và nút thu gọn/mở rộng ngăn điều hành bên phải.
2. **Sân Khấu 3D Sài Gòn (`UrbanCityTwin3D` — chiếm ~76% diện tích):**
   - Hiển thị toàn cảnh WebGL2 TP.HCM mùa mưa với các cụm điều khiển nổi độ tương phản cao, không dùng blur gây giật lag.
3. **Thanh Tua Toàn Ca (`ShiftPlaybackBar`, cao 52px ở đáy sân khấu):**
   - Cho phép kéo trượt thời gian toàn bộ ca giao hàng 9 giờ (`08:00 -> 17:00`) hoặc bấm phát tự động rồi quay về trạng thái trực tiếp (`Return to Live`).
4. **Ngăn Điều Hành Phải (`RightControlPanel`, rộng 340px, đóng mở linh hoạt):**
   - Gồm 4 tab chuyên sâu: **CVRP Optimizer**, **Fleet Manifest**, **Cold-Chain Thermal Lab**, và **EV & Carbon SLA Lab**.
   - Trên thiết bị di động (`< 1024px`), thanh điều hướng dưới cùng chuyển nhanh giữa **Map 3D**, **Fleet**, và **Optimizer** mà không bao giờ tháo khung WebGL 3D.

---

## 2. Điều Khiển Sân Khấu 3D & Camera / 3D Stage & Camera Controls

### Thao tác chuột trực tiếp trên bản đồ 3D / Direct Mouse & Pointer Controls
- **Kéo chuột (Click + Drag):** Xoay quỹ đạo camera quanh trục trung tâm TP.HCM (`yaw` & `pitch` mượt theo giảm chấn hàm mũ).
- **Cuộn chuột (Mouse Wheel):** Thu phóng khoảng cách quan sát; động cơ tự động nhường băng thông GPU `220ms` khi cuộn nhanh để UI luôn mượt.
- **Di chuột (Hover) lên xe hoặc Drone:** Hiển thị thẻ gọi thông tin (`Callout Pin`) chính xác theo tọa độ chiếu 3D mà không làm rối màn hình bằng biển nhãn hàng loạt.
- **Click vào xe tải lạnh hoặc Drone:** Tự động khóa camera bám đuổi (`STREET_CHASE` hoặc `DRONE_FOLLOW`), bật bảng HUD thông số trực tiếp ở cạnh dưới và chọn xe tương ứng trong ngăn điều hành.

### 4 Chế Độ Camera (`camera-mode-bar` ở góc dưới trái)
| Chế độ / Mode | Tên EN / VI | Mô tả hoạt động / Behavior |
| :--- | :--- | :--- |
| `ISOMETRIC` | **Monsoon Iso / Toàn Cảnh** | Góc nhìn toàn cảnh bao quát Đài Chỉ Huy Kính, Landmark 81, Bitexco, cầu Ba Sơn và sông Sài Gòn |
| `DRONE_FOLLOW` | **Drone Cam** | Bám theo UAV đang chọn (`DRN-01..03`), hiển thị độ cao `ALT`, pin `BAT`, nhiệt độ hộp lạnh và phút tiết kiệm SLA |
| `STREET_CHASE` | **Reefer Chase / Theo Xe** | Bám sát xe tải lạnh mặt đất (`VEH-F01..`), hiển thị biển số, tài xế, tốc độ, nhiệt độ thùng và độ trễ giải A* (`ms`) |
| `GIS_SYNC` | **2D GIS Sync / 2D GIS** | Mở ngăn bản đồ **2D Vector GIS đồng bộ 1:1** ngay bên phải khung nhìn trong khi khung 3D nền vẫn giữ nguyên trạng thái |

### Khóa nhanh phương tiện & FPS (`twin-fleet-strip` ở góc dưới phải)
- Bấm trực tiếp chip **`DRN-01..03`** hoặc các xe tải mặt đất để chuyển mục tiêu camera tức thì.
- Chỉ báo **FPS & Frame Time (`ms`)** ở cạnh phải cập nhật định kỳ không gây re-render React thừa.

---

## 3. Thanh Điều Phối Sống 4 Pha / Living Ops 4-Phase Choreography

Ngay dưới thanh công cụ thả sự cố (góc trên trái khung 3D) là thanh **`LIVING OPS / VẬN HÀNH`** điều khiển bộ đạo diễn `fleetActivityDirector`:

1. **`Peak Dispatch` / `Điều Phối Cao Điểm` (Pha 1):**
   - Chỉ huy đứng tư thế `MONITOR`, đội xe điện EV và 6 xe máy giao hàng vận hành ổn định (`vanSpeedScale = 1.15`, `98.8% FLOW`).
2. **`Monsoon Reroute` / `Né Ngập Tự Động` (Pha 2):**
   - Vòng cảnh báo ngập đỏ/vàng sáng rực tại nút giao trũng `(0, 14)` dưới chân tháp Bitexco; tuyến đường vòng A* màu xanh lơ (`bypassArcIntensity = 1.0`) hiện lên dẫn đội xe EV né hoàn toàn vùng ngập (`A* BYPASS 0.4ms · 0 FLOODED`).
3. **`Green Wave` / `Làn Xanh Cấp Cứu` (Pha 3):**
   - Chỉ huy chuyển tư thế `GREEN_WAVE_SALUTE`; xe cấp cứu 115 bật đèn chớp `6.5 Hz` tăng tốc `2.1x` chạy dọc 6 cổng đèn xanh ngọc đồng bộ cùng 10 mũi tên dẫn đường, giao thông nhánh tự giảm tốc nhường đường (`sideTrafficYieldFactor = 0.1`).
4. **`Drone Drop` / `Giao Hàng Drone` (Pha 4):**
   - Drone chủ lực `SGN-DROP-01` cất cánh từ đài chỉ huy bay theo cung Bezier tới bãi đáp mái nhà (`PAD LOCKED`), hạ hàng và quay về khi chỉ huy ghi nhận `99.4% SLA LOGGED`.
- **Nút `Auto` / `Tự Động`:** Mặc định bật (tự chuyển pha sau mỗi `11.0 giây`). Khi bạn click thủ công vào bất kỳ pha nào, chế độ `Auto` tự tắt để bạn quan sát kỹ pha đó; bấm lại `Auto` để tiếp tục chu trình tự động.

---

## 4. Các Kịch Bản Tương Tác Chuyên Sâu / Core Interactive Workflows

### A. Thả Vùng Ngập, Kẹt Xe & Đơn Hàng Hỏa Tốc Trên Bản Đồ 3D
1. Trên thanh công cụ góc trên trái (`twin-tool-toolbar`), chọn một trong 4 công cụ:
   - **`Drop Flood` / `Thả Ngập`:** Click vào bất kỳ tuyến đường nào để tạo vùng ngập tròn kèm shader sóng mưa; các xe bị ảnh hưởng tự động chạy lại A* tìm đường vòng trong `< 1 ms`, đồng thời Drone chuyển sang trạng thái `FLOOD_AIR_BYPASS`.
   - **`Jam` / `Kẹt Xe`:** Click lên mặt đường để tạo điểm ùn tắc màu hổ phách và quan sát độ lệch quãng đường `detourKm`.
   - **`Urgent Stop` / `Hỏa Tốc`:** Click vào khu vực bất kỳ để chèn điểm giao STAT mới (`340 kg`, nhóm `CHILLED`), tự động đồng bộ vào cả bản đồ 3D lẫn bộ giải CVRP 2D.
   - **`Follow` / `Theo Dõi`:** Chuyển con trỏ sang chế độ chọn mục tiêu và xoay tự do mà không thả thêm sự cố.
2. **Kích hoạt nhanh 1-Click:**
   - Bấm **`Monsoon Storm (3)` / `Bão Ngập (3)`** để kích hoạt đồng thời 3 vùng ngập chiến lược và theo dõi cảnh báo tổng hợp (`HAZARDS · A* REROUTED · DRONE SLA`).
   - Bấm **`Reefer -4°C` / `Lỗi Lạnh -4°C`** để tiêm sự cố hỏng máy nén lên xe `VEH-F01` và tự động bật lớp phủ nhiệt `Thermal`.
   - Bấm **`Clear` / `Xóa`** để dọn toàn bộ vùng ngập/kẹt xe về trạng thái sạch.

### B. Chuyển Khí Quyển & 4 Lớp Phủ Dữ Liệu 3D (Góc trên phải)
- **4 Chế độ thời tiết (`weather-preset-bar`):** `Monsoon` (Mưa giông mặc định), `Twilight` (Chạng vạng xanh), `Midnight` (Đêm bão), và `Dawn` (Bình minh).
- **4 Lớp phủ bản đồ (`overlay-layers-bar`):** Bật/tắt độc lập tuyến **`CVRP`**, vùng **`Flood` (Ngập)**, hào quang nhiệt **`Thermal` (-18°C)**, và vùng cấm bay/hàng rào **`Geofence`**.

### C. Bốn Tab Nghiệp Vụ Trong Ngăn Điều Hành Phải (`RightControlPanel`)
1. **Tab 1 — `CVRP Optimizer`:** So sánh trực quan quãng đường, nhiên liệu, chi phí USD/VND và CO2e giữa tuyến **Baseline FIFO** và **Optimized Clarke-Wright + 2-Opt**; bật/tắt sự cố kẹt cầu Thủ Thiêm, tiêm đơn hàng hỏa tốc `URGENT_RUSH_ORDER`, hoặc đặt lại toàn ca (`Reset Shift`).
2. **Tab 2 — `Fleet Manifest`:** Kiểm tra từng xe trong 7 xe hành lang miền Nam, xem nhật ký vào/ra `Geofence`, sửa máy nén khi có sự cố, hoặc **đảo thứ tự điểm giao thủ công** để so sánh quãng đường Dispatcher Override với mốc tối ưu CVRP rồi bấm **Restore Optimal**.
3. **Tab 3 — `Cold-Chain Thermal Lab`:** Chọn 1 trong 3 hồ sơ hàng (`Frozen -18°C`, `Vaccine +2..+8°C`, `Fresh +12°C`), kéo thanh trượt nhiệt độ môi trường (`24°C–42°C`) và thời gian mở cửa (`2–12 phút/điểm`), tiêm lỗi `REEFER_FAULT` / `DOOR_AJAR`, rê chuột soi biểu đồ 9 giờ và bấm **Emergency Nearest-Cold-Depot Reroute** để tính cứu hộ hàng hóa.
4. **Tab 4 — `EV & Carbon Lab`:** Điều chỉnh quy mô đội xe (`5–50` xe), giá dầu diesel VND/L, giá điện EVN VND/kWh và hệ số phanh tái sinh đô thị (`0–30%`) để xem biểu đồ điểm cắt TCO 60 tháng và mức giảm phát thải ròng hàng năm.

### D. Bản Đồ 2D Vector GIS Đồng Bộ (`2D GIS Sync`)
- Khi mở `2D GIS Sync`, bạn có thể phóng to/thu nhỏ, bật lớp tuyến bóng ma FIFO (`Baseline Ghost`), click nút thêm điểm giao mới trên lưới tọa độ thật (`Lat/Lng`), hoặc bấm vào từng vùng `Geofence` để kéo thay đổi bán kính (`1.5–8.0 km`) theo thời gian thực.

---

## 5. Phím Tắt Studio & Xử Lý Sự Cố / Keyboard Shortcuts & Troubleshooting

### Phím Tắt Nhanh / Studio Keyboard Shortcuts
| Phím / Key | Chức năng (VI) | Action (EN) |
| :--- | :--- | :--- |
| `1`, `2`, `3`, `4` | Chuyển nhanh 4 tab ngăn phải (CVRP / Đội xe / Nhiệt / EV) | Switch right workbench tabs (Optimizer / Manifest / Thermal / Carbon) |
| `Space` | Chạy hoặc tạm dừng mô phỏng thời gian thực | Play or pause live fleet telemetry simulation |
| `R` | Đặt lại góc máy 3D toàn cảnh Sài Gòn & reset zoom 2D GIS | Reset 3D Saigon camera and 2D GIS viewport |
| `L` | Chuyển nhanh ngôn ngữ giao diện Tiếng Anh / Tiếng Việt | Toggle UI localization between EN and VI |
| `?` | Mở hoặc đóng bảng tra cứu phím tắt ở góc dưới phải | Toggle keyboard shortcuts legend popover |
| `Escape` | Đóng hộp thoại Tài liệu, Bảng phím tắt hoặc Bản xem trước A4 | Close Docs Reader, Shortcuts Popover, or A4 Print Modal |

### Xử Lý Sự Cố Thường Gặp / Troubleshooting
- **Hiển thị `DETERMINISTIC TWIN` thay vì `LIVE API`:** Đây là chế độ thiết kế chủ đích khi chạy bản tĩnh (như GitHub Pages hoặc `vite preview` không kèm backend `.NET 10`) nhằm tránh hoàn toàn các lỗi gọi `localhost` thất bại; toàn bộ thuật toán CVRP, A*, Newton Thermal và EV TCO chạy cục bộ với kết quả trùng khớp golden vectors của backend.
- **Trình duyệt báo thiếu WebGL2 (`3D WebGL Stage Unavailable`):** Bật tăng tốc phần cứng (Hardware Acceleration) trong cài đặt trình duyệt hoặc chuyển sang chế độ `2D GIS Sync` để tiếp tục điều phối trên bản đồ Vector 2D.
- **Mở trình đọc Tài Liệu (`Docs`) thấy khung 3D nền đứng yên:** Đây là cơ chế tối ưu hiệu năng chủ đích (`tvt:pause-bg-webgl`), tạm dừng vòng lặp WebGL nền để giảm tải GPU về 0% trong khi bạn đọc tài liệu và tự động chạy mượt trở lại ngay khi đóng cửa sổ tài liệu.
