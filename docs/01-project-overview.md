# 01. Tổng Quan Dự Án / Project Overview — FleetPulse GIS

> **Phiên bản / Version:** v4.0.0 Core Engine · Saigon Monsoon 3D Urban Logistics Digital Twin (v5.0 Command Theater)
> **Tác giả / Architect:** Trương Văn Tình (Truong Van Tinh) — Principal Solution Architect & Full-Stack Engineer
> **Phạm vi địa lý / Geographic Corridor:** TP. Hồ Chí Minh (Quận 1, Quận 3, Quận 7, Bình Thạnh, Thủ Thiêm, Tân Sơn Nhất) — Bình Dương (Kho Lạnh Sóng Thần) — Đồng Nai (Biên Hòa / Amata)

---

## 1. Bối Cảnh & Bài Toán Nghiệp Vụ / Domain Problem & Real-World Context

### Tiếng Việt
Các hành lang logistics chuỗi lạnh mật độ cao tại miền Nam Việt Nam (TP.HCM — Bình Dương — Đồng Nai) đối mặt đồng thời với bốn áp lực vận hành nghiêm trọng:

1. **Lãng phí quãng đường do điều phối FIFO thủ công:** Đơn hàng buổi sáng đổ về hệ thống ERP xen kẽ theo thời gian giữa nhiều cụm quận/khu công nghiệp (Cát Lái, Bình Chánh, Amata Biên Hòa, Quận 1, Quận 7). Điều phối tuần tự FIFO khiến đội xe chạy chéo tuyến liên tục, tăng 25%–36% tổng quãng đường, đốt thêm dầu diesel và vi phạm khung giờ giao hàng (Time-Window SLA).
2. **Ngập úng mùa mưa và ùn tắc cục bộ tại TP.HCM:** Triều cường và mưa giông nhiệt đới làm tê liệt nhanh các nút giao trũng thấp khu vực Quận 1 — Thủ Thiêm — ven sông Sài Gòn. Đội xe lạnh không thể cập nhật tuyến tránh ngập kịp thời sẽ kẹt xe kéo dài, làm hỏng hàng dược phẩm và thủy sản đông lạnh.
3. **Rủi ro lệch nhiệt chuỗi lạnh (Cold-Chain Thermal Excursion):** Dưới nền nhiệt ngoài trời 34°C–42°C của TP.HCM, mỗi lần mở cửa bốc dỡ hàng hoặc một sự cố hỏng máy nén (`REEFER_FAULT`) có thể đẩy thùng hàng đông lạnh (`-18°C`) hoặc vắc-xin (`+2°C..+8°C`) vượt ngưỡng an toàn trong chưa đầy 1 giờ, gây thiệt hại hàng trăm triệu đến hàng tỷ đồng mỗi chuyến hàng.
4. **Áp lực chuyển đổi đội xe điện (EV Electrification) & Báo cáo phát thải ESG:** Doanh nghiệp vận tải cần công cụ định lượng chính xác điểm hòa vốn 60 tháng (CapEx cao hơn nhưng OpEx điện EVN thấp hơn dầu diesel) và mức giảm phát thải CO2e ròng giữa Scope-1 (ống xả diesel) và Scope-2 (lưới điện Việt Nam).

### English
High-density cold-chain logistics corridors across Southern Vietnam (Ho Chi Minh City, Binh Duong, and Dong Nai) face four compounding operational challenges:

1. **FIFO Dispatch Zig-Zag Waste:** Morning ERP intake orders arrive interleaved across dispersed districts (Cat Lai Port, Binh Chanh, Amata Bien Hoa, District 1, District 7). Naive First-In-First-Out dispatch produces severe cross-town route overlaps, inflating fleet kilometers by 25%–36%, wasting diesel fuel, and risking time-window SLA penalties.
2. **Tropical Monsoon Flooding & Urban Bottlenecks:** Sudden monsoon squalls and tidal surges inundate low-lying HCMC intersections along the Saigon River corridor. Ground reefers trapped in flooded segments face cascading delays and cold-chain spoilage.
3. **Cold-Chain Thermal Excursions under 34°C–42°C Ambient Heat:** Repeated door-open dwells or a mid-shift compressor failure (`REEFER_FAULT`) can push frozen pharma/seafood (`-18°C`) or vaccine biologics (`+2°C..+8°C`) out of USP/ICH compliance within minutes, exposing high-value cargo to total write-off.
4. **EV Fleet Electrification & Scope-1/Scope-2 ESG Economics:** Logistics operators need deterministic financial modeling to compare 60-month cumulative Total Cost of Ownership (TCO) between Diesel DO and Electric Cargo Vans under real Vietnam Petrolimex diesel prices, EVN commercial tariffs, urban regenerative braking recovery, and MONRE grid emission factors.

---

## 2. Mục Tiêu Hệ Thống & Năng Lực Cốt Lõi / System Goals & Flagship Capabilities

**FleetPulse GIS** kết hợp một **Sân khấu Bản sao Số Đô thị 3D (3D Urban Digital Twin)** chạy mượt 60 FPS trên WebGL2 cùng bộ **Động cơ Tối ưu Vận hành & Mô phỏng Vật lý xác định (Deterministic Operations Engines)** và **Backend `.NET 10` Clean Architecture**, cho phép điều hành toàn bộ chu trình logistics trong một phòng chỉ huy thống nhất.

| Phân hệ / Module | Chức năng chính (VI) | Core Engineering Capability (EN) | Tệp nguồn / Source Reference |
| :--- | :--- | :--- | :--- |
| **3D Saigon Monsoon Twin** | Bản sao 3D khu lõi 11.5 x 11.5 km TP.HCM: Landmark 81, Bitexco, cầu Ba Sơn, sông Sài Gòn, Thủ Thiêm, sân đáp Bình Thạnh & vùng cấm bay Tân Sơn Nhất | Full-bleed WebGL2 3D urban stage (`WORLD_HALF_EXTENT = 48`, 120 m/unit) with procedural skyline, wet-asphalt terrain PBR, Fresnel river & 4 weather presets | `src/components/UrbanCityTwin3D.tsx`, `src/engines/saigonMonsoonSceneEngine.ts` |
| **Living World Choreography** | 4 pha điều phối sống tự động theo kịch bản với Chỉ huy 3D, xe tải điện EV, xe cấp cứu 115 làn xanh, 6 xe giao hàng & Drone giao hàng mái nhà | Deterministic 4-phase Living Ops Director (`PEAK_DISPATCH`, `MONSOON_REROUTE`, `GREEN_WAVE`, `DRONE_DROP`) cycling every 11s with manual phase override | `src/engines/fleetActivityDirector.ts`, `src/engines/livingSaigonActors.ts` |
| **Hazard-Aware A* & UAV Air-Bypass** | Click trực tiếp trên bản đồ 3D để thả vùng ngập/kẹt xe; tính lại đường vòng A* tránh 100% đoạn ngập và tự động phóng Drone bay vượt vùng ngập | Sub-millisecond A* rerouting over a 49-node HCMC road graph enforcing 0 flooded edges + 3D Cubic Bezier drone corridors (`45m–110m`) avoiding Tan Son Nhat NFZ | `src/engines/urbanDroneTwinEngine.ts` |
| **Compartment CVRP Solver** | Giải bài toán định tuyến đa xe phân khoang nhiệt (`FROZEN`, `CHILLED`, `AMBIENT`) bằng Clarke-Wright Parallel Savings + Or-1 Relocate + 2-Opt | Deterministic CVRP solver across 24 Southern Corridor stops & 7 vehicles from Song Than Cold-Hub (`DEPOT-ST-01`), cutting distance by 22%–36% vs FIFO | `src/engines/vrpSolverEngine.ts`, `backend/src/FleetPulse.Domain/` |
| **Cold-Chain Thermal & USP MKT Lab** | Mô phỏng phương trình truyền nhiệt Newton 9 giờ (08:00–17:00), tính nhiệt độ động học trung bình MKT, đếm ngược tới mốc hỏng hàng & tìm kho lạnh cứu hộ gần nhất | 9-hour Newton heating/cooling ODE with USP 1079 / ICH Q1A MKT (`Delta H / R = 10,000 K`), Time-to-Breach countdown, spoilage VND/USD risk & 1-click Cold-Depot Reroute | `src/engines/coldChainThermalEngine.ts`, `src/components/ColdChainThermalPanel.tsx` |
| **EV 60-Month TCO & Carbon Lab** | So sánh TCO cộng dồn 60 tháng giữa đội xe tải Diesel và xe điện EV (5–50 xe), đồng bộ trực tiếp từ số km/ngày của bộ giải CVRP | Live CVRP-linked 60-month cumulative TCO crossover, breakeven month calculation, Scope-1 (`2.68 kg/L`) vs Vietnam MONRE Scope-2 (`0.6592 kg/kWh`) CO2e abatement | `src/engines/evFleetCarbonEngine.ts`, `src/components/EvCarbonTradeoffLab.tsx` |
| **2D Vector GIS & Shift Playback** | Chuyển nhanh sang lớp Bản đồ Vector 2D đồng bộ 1:1 (biên tập Geofence, thêm điểm giao, tua toàn bộ ca 08:00–17:00) mà không tháo khung WebGL 3D | Persistent-3D synchronized 2D SVG/Canvas corridor map with live geofence radius editing, click-to-add stops, manual stop reordering, and 0%–100% shift scrubbing | `src/components/CorridorVectorMap.tsx`, `src/components/ShiftPlaybackBar.tsx` |
| **Enterprise Exports & Print Manifest** | Xuất chuẩn RFC 7946 GeoJSON, CSV chống lỗi công thức Excel (`= + - @`), JSON cho ERP/TMS và Lệnh Điều Xe khổ A4 sẵn sàng in | Formula-injection-safe UTF-8 BOM CSV, RFC 7946 GeoJSON FeatureCollection, ERP/TMS JSON snapshot, and lazy-loaded printable A4 Driver Dispatch Manifest | `src/engines/dispatchExportEngine.ts`, `src/components/A4PrintManifest.tsx` |

---

## 3. Các Thực Thể 3D Thế Giới Sống / Living World 3D Actors

Sân khấu Sài Gòn không phải mô hình tĩnh mà là một **hệ sinh thái vận hành sống (Living World)** được điều khiển bởi `fleetActivityDirector.ts` và dựng hình không-PointLight tại `livingSaigonActors.ts`:

- **Chỉ huy Điều phối 3D (Dispatch Commander Rig):** Đứng trên đài điều hành kính bát giác trên cao (`y = 20.8`) tại tiền cảnh bên phải, có khớp xoay đầu, thân, vai và khuỷu tay; tay trái cầm máy tính bảng GIS phát sáng, tay phải ra hiệu trên bàn điều khiển định tuyến 3D với bản đồ sông Sài Gòn thu nhỏ và biểu tượng hologram thay đổi màu theo pha vận hành.
- **Đội Xe Tải Điện EV & Xe Lạnh Mặt Đất:** 2 xe tải giao hàng EV chạy tuần hoàn quanh trục trung tâm và tự động chuyển sang tuyến vòng `EV_BYPASS_ROUTE` khi nút giao ven sông `(0, 14)` bị đánh dấu ngập; song hành cùng 7 xe tải lạnh CVRP mặt đất bám mạng lưới 49 nút giao.
- **Xe Cấp Cứu Ưu Tiên 115 (Priority EMS Ambulance):** Trang bị đèn chớp hai màu đỏ/xanh lơ (tăng tần số nháy lên `6.5 Hz` và tốc độ `2.1x` trong pha `GREEN_WAVE`), phối hợp cùng **6 cổng đèn tín hiệu thông minh (`SMART_GANTRY_SITES`)** và **10 mũi tên dẫn làn xanh ngọc** trên mặt đường trong khi 6 xe máy giao hàng (4 xe trục chính + 2 xe trục ngang) tự động giảm tốc nhường đường (`sideTrafficYieldFactor = 0.1`).
- **Drone Giao Hàng Mái Nhà (`SGN-DROP-01`) & Đội UAV Chuỗi Lạnh (`DRN-01..DRN-03`):** Drone chính cất cánh từ cánh phóng bên hông đài chỉ huy theo đường cong Cubic Bezier tới bãi đáp mái nhà cao tầng (có vòng đèn dẫn hướng xanh ngọc), thực hiện chu trình bay ra — hạ độ cao bàn giao — bay về mượt theo hàm nội suy Hermite, trong khi đội `DRN-01..03` bay hành lang 45m–110m để vượt vùng ngập cho hàng lạnh khẩn cấp.
- **Hạ Tầng Sông Sài Gòn & Khí Quyển Mùa Mưa:** 2 sà lan hàng hóa di chuyển dọc đường cong sông Sài Gòn tạo vệt sóng Kelvin trên shader mặt nước `WaterFresnelGLSL`, kết hợp mưa giông instanced và 4 chế độ khí quyển (`Monsoon`, `Twilight`, `Midnight`, `Dawn`).

---

## 4. Giá Trị Kinh Doanh & Chỉ Số Hiệu Quả / Business & Engineering ROI

| Chỉ số / Metric | Kết quả định lượng / Quantified Outcome | Ý nghĩa thực tiễn / Operational Impact |
| :--- | :--- | :--- |
| **Giảm quãng đường CVRP / Route Distance Saved** | **-22% đến -36%** so với điều phối FIFO cơ sở | Giảm trực tiếp chi phí dầu diesel, hao mòn xe và giờ lái xe trên 24 điểm giao miền Nam |
| **Tốc độ tái định tuyến tránh ngập / Hazard A* Solve Time** | **Dưới 1 ms (`~0.26 ms – 0.40 ms`)**, **0 cạnh ngập** | Phản ứng tức thời khi phát sinh điểm ngập mùa mưa hoặc đơn hàng hỏa tốc giữa ca |
| **Tiết kiệm SLA bằng UAV / Drone Air-Bypass SLA** | Tiết kiệm **15–60 phút SLA** khi giao hàng vượt vùng ngập | Bảo vệ khung giờ giao dược phẩm/mẫu xét nghiệm khẩn cấp tại Quận 1 — Thủ Thiêm |
| **Phòng ngừa tổn thất chuỗi lạnh / Cold-Chain Rescue** | Cảnh báo sớm **Time-to-Breach** & chuyển kho lạnh gần nhất | Giảm rủi ro hủy lô hàng đông lạnh trị giá hàng trăm triệu VND khi lỗi máy nén |
| **Độ tin cậy kỹ thuật / Verification Rigor** | **165+ Vitest FE tests + 34 xUnit BE tests**, **0 lỗi CSP/Console** | Đồng bộ toán học giữa TypeScript và `.NET 10` qua bộ `tests/golden_vectors.json` |
