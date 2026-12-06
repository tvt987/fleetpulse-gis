# 04. Kỹ Năng Kỹ Thuật Đã Dùng / Engineering Skills Matrix — FleetPulse GIS

> Ma trận năng lực kỹ thuật cấp độ **Principal Solution Architect & Senior/Master Full-Stack Graphics Engineer** được chứng minh trực tiếp bằng mã nguồn, thuật toán và quy trình kiểm chứng trong dự án `fleetpulse-gis`.

---

## 1. Kiến Trúc Hệ Thống & Thiết Kế Giải Pháp / Solution Architecture & System Design

| Kỹ năng / Skill | Biểu hiện thực tế trong mã nguồn / Concrete Evidence in Codebase | Giá trị kiến trúc / Architectural Value |
| :--- | :--- | :--- |
| **Clean Architecture & Polyglot Parity** | Tách biệt `FleetPulse.Domain` khỏi `FleetPulse.Api` (`.NET 10`) và đối chiếu 1:1 với 8 động cơ thuần TypeScript qua bộ kiểm thử chung `tests/golden_vectors.json` | Đảm bảo kết quả tối ưu CVRP, nhiệt chuỗi lạnh và TCO giống hệt nhau ở cả Edge/Browser và Backend API |
| **Zero-Failure Dual-Mode Client** | `resolveFleetApiMode()` trong `src/engines/apiClient.ts` tự nhận diện môi trường tĩnh (`DETERMINISTIC TWIN`) vs có máy chủ (`LIVE API`), triệt tiêu 100% lỗi mạng `localhost` | Trình diễn mượt trên hạ tầng tĩnh (GitHub Pages / CDN) nhưng sẵn sàng chuyển sang cụm Docker Compose 5 dịch vụ tức thì |
| **Imperative-Declarative UI Bridging** | Gắn `SaigonMonsoonSceneController` một lần duy nhất trong `UrbanCityTwin3D.tsx`, đồng bộ delta qua setter và cô lập hoàn toàn vòng lặp 60 FPS khỏi cây hòa giải React | Tránh sụt khung hình do re-render React và giữ nguyên WebGL context xuyên suốt thao tác chuyển tab/ngăn |
| **Event-Driven IoT & Spatial Data Design** | Kiến trúc Docker Compose tích hợp **Mosquitto MQTT** (`:1883/:9001`), **Redis 7.4 AOF** và **TimescaleDB + PostGIS (PG16)** kèm `deploy/timescaledb-init.sql` và 2 tài liệu `ADR-001`, `ADR-002` | Sẵn sàng mở rộng tiếp nhận telemetry GPS/BLE thực tế tần suất cao với chỉ mục không gian GIST |

---

## 2. Toán Học Ứng Dụng, Thuật Toán Tối Ưu & GIS / Applied Math, Optimization & Geospatial Engineering

| Kỹ năng / Skill | Biểu hiện thực tế trong mã nguồn / Concrete Evidence in Codebase | Độ khó kỹ thuật / Technical Depth |
| :--- | :--- | :--- |
| **Metaheuristic Routing (CVRP)** | Triển khai từ đầu **Clarke-Wright Parallel Savings + Or-1 Relocate + 2-Opt** phân khoang nhiệt (`src/engines/vrpSolverEngine.ts` & `CvrpSolver.cs`) | Giải quyết ràng buộc đa chiều (trọng lượng, thể tích, lớp nhiệt, khung giờ SLA, chèn đơn khẩn giữa ca) trong dưới 5ms |
| **Hazard-Aware Graph Pathfinding (A*)** | Thuật toán A* trên đồ thị 49 nút TP.HCM kết hợp hình học khoảng cách điểm-đoạn `pointToSegmentDistanceXZ` (`src/engines/urbanDroneTwinEngine.ts`) | Chặn tuyệt đối cạnh đi qua vùng ngập (`0 flooded edges`) với độ trễ giải `~0.26–0.40 ms` |
| **Geodesy & Dual Coordinate Projection** | Công thức Haversine trên hình cầu WGS84 (`R = 6371.0088 km`), ray-casting kiểm tra đa giác Geofence, phép chiếu hai chiều `LatLng <-> SVG` và `LatLng <-> 3D XZ` | Bảo toàn đồng bộ vị trí chính xác khi người dùng click thả điểm giao trên cả không gian 3D lẫn bản đồ Vector 2D |
| **Thermodynamic ODE & Pharma Standards** | Giải phương trình vi phân truyền nhiệt Newton theo bước thời gian rời rạc và công thức Arrhenius cho **USP 1079 / ICH Q1A Mean Kinetic Temperature** (`coldChainThermalEngine.ts`) | Chuyển hóa dữ liệu cảm biến thành chỉ số kinh doanh hành động được (Time-to-Breach, rủi ro VND/USD, cứu hộ kho gần nhất) |
| **Financial & ESG Carbon Modeling** | Mô hình dòng tiền TCO 60 tháng và cân bằng phát thải **Scope-1 Diesel vs Scope-2 lưới điện MONRE** (`evFleetCarbonEngine.ts`) | Hỗ trợ ra quyết định đầu tư đội xe điện dựa trên dữ liệu quãng đường thực từ bộ giải CVRP |

---

## 3. Đồ Họa Thời Gian Thực 3D, GLSL & Tối Ưu Hiệu Năng / 3D Graphics, GLSL & Performance Engineering

| Kỹ năng / Skill | Biểu hiện thực tế trong mã nguồn / Concrete Evidence in Codebase | Kết quả kỹ thuật / Engineering Outcome |
| :--- | :--- | :--- |
| **Custom GLSL Shader Authoring** | Viết 5 shader GLSL chuyên dụng (`WaterFresnelGLSL`, `AtmosphericSkyGLSL`, `FloodWaterGLSL`, `InteriorParallaxGLSL`, `VolumetricFieldGLSL`) | Sông Sài Gòn có sóng Gerstner, phản xạ đường chân trời giải tích và vệt sóng sà lan ở chi phí một pass |
| **Procedural PBR & Geometry Optimization** | Nướng texture đất/nhựa ướt 512x512 (`saigonTerrainFoundry.ts`), vật liệu PBR thủ tục (`proceduralPbrFoundry.ts`), gộp lưới bằng `mergeGeometries` và nhân bản bằng `InstancedMesh` (25 ống tháp Landmark 81 chỉ tốn 2 draw call) | Đạt độ chi tiết kiến trúc cao với 0 yêu cầu tải ảnh ngoài và số lượng draw call cực thấp |
| **Procedural Character Rigging & Choreography** | Dựng nhân vật Chỉ huy 3D đa khớp (`livingSaigonActors.ts`) điều khiển bằng máy trạng thái xác định 4 pha (`fleetActivityDirector.ts`) cùng đường cong `CubicBezierCurve3` và nội suy Hermite | Biến mô phỏng kỹ thuật thành một "Thế giới sống" trực quan, dễ hiểu cho cả lãnh đạo nghiệp vụ lẫn kỹ sư |
| **Dual-Tier 60 FPS & Anti-Lag Engineering** | `StudioStageRuntime` phát hiện phần cứng GPU vs SwiftShader, dùng `StageScratchPool` không cấp phát rác trong `rAF`, `dt <= 0.05s`, `0 PointLights`, `gl.fenceSync` chống nghẽn hàng đợi GPU, và lắng nghe `tvt:pause-bg-webgl` | Trải nghiệm 60 FPS mượt trên máy người dùng đồng thời ổn định tuyệt đối trong môi trường headless CI/CD không có GPU rời |
| **Bundle Architecture & Lazy Loading** | Cấu hình `manualChunks` trong `vite.config.ts` kết hợp `React.lazy` cho `UrbanCityTwin3D`, `RightControlPanel`, `CorridorVectorMap`, `ColdChainThermalPanel`, `EvCarbonTradeoffLab`, `A4PrintManifest` và `ProjectDocsDrawer` | Giữ bundle khởi động siêu nhẹ, tách biệt rõ thư viện `three` và các phòng thí nghiệm chuyên sâu |

---

## 4. Kiểm Thử Tự Động, Bảo Mật & Kỹ Luật Chất Lượng / Testing Rigor, Security & DevOps Discipline

| Kỹ năng / Skill | Biểu hiện thực tế trong mã nguồn / Concrete Evidence in Codebase | Bằng chứng kiểm chứng / Verification Proof |
| :--- | :--- | :--- |
| **Comprehensive Automated Unit Testing** | **13 bộ kiểm thử Vitest** bao phủ toàn bộ 8 engine miền, Living World director, Wave 9 smoothness, Golden Vectors parity và hệ thống Docs Reader; cộng thêm **34 bài test xUnit + `WebApplicationFactory`** phía `.NET 10` | `npm test` chạy dưới 6 giây, 100% bài test xanh; backend bật `TreatWarningsAsErrors=true` |
| **Visual & Cross-Viewport Playwright QA** | Kiểm chứng tự động bằng Chromium headless trên cả **Desktop `1440x900`** và **Mobile `390x844`**: kiểm tra `0px` horizontal overflow, `0` lỗi console/pageerror, tương tác mở/chuyển tab tài liệu và kiểm duyệt ảnh chụp trực quan | Đảm bảo chất lượng hiển thị thực tế (Zero-Proxy Verification) thay vì chỉ tin mã thoát build |
| **OWASP Web Security & Zero-XSS** | Chính sách CSP nghiêm ngặt (`index.html`, `deploy/nginx.conf`), trình kết xuất Markdown thuần React JSX không dùng `dangerouslySetInnerHTML`/`innerHTML`/`eval`, và bộ lọc chống công thức độc hại CSV (`= + - @`) | Triệt tiêu bề mặt tấn công XSS và CSV injection trên các báo cáo xuất ra Excel doanh nghiệp |
| **Internationalization & Accessibility** | Hỗ trợ đầy đủ song ngữ **EN / VI** (`src/i18n/translations.ts` + toàn bộ 4 tài liệu kỹ thuật), điều khiển bàn phím hoàn chỉnh (`1–4`, `Space`, `R`, `L`, `?`, `Escape`), hỗ trợ `prefers-reduced-motion`, thuộc tính `aria-*` và nhãn `data-testid` chuẩn hóa | Thân thiện vận hành thực tế cho cả đội điều phối Việt Nam lẫn đối tác kỹ thuật quốc tế |
