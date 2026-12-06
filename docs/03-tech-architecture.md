# 03. Công Nghệ Bên Trong / Tech Stack & Architecture — FleetPulse GIS

> Phân tích kiến trúc toàn trình (Frontend WebGL2 + Pure-TS Domain Engines + `.NET 10` Clean Architecture Backend + Spatial Telemetry Infrastructure) dựa trên mã nguồn thực tế của `fleetpulse-gis`.

---

## 1. Bảng Công Nghệ Chính Xác / Exact Technology Stack

### Frontend & Đồ Họa 3D (`package.json`)
| Thành phần / Layer | Công nghệ & Phiên bản / Exact Version | Vai trò kiến trúc / Architectural Role |
| :--- | :--- | :--- |
| **UI Runtime** | `react` `^19.1.0` · `react-dom` `^19.1.0` | Kiến trúc component phân tách rõ State điều phối và vòng lặp 3D imperative không re-render |
| **3D Graphics Engine** | `three` `^0.187.0` (`@types/three` `^0.187.0`) | Dựng cảnh WebGL2, `InstancedMesh`, `BufferGeometryUtils.mergeGeometries`, custom `ShaderMaterial`, PMREM IBL |
| **Ngôn ngữ / Type System** | `typescript` `^5.8.3` | Chế độ `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, `target: ES2022` |
| **Build & Bundler** | `vite` `^6.3.3` · `@vitejs/plugin-react` `^4.4.1` | Code-splitting thành các chunk chuyên biệt (`vendor-react`, `vendor-three`, `graphics-aaa`, `workbench-deep`, `engine-core`, `project-docs`) |
| **Styling System** | `tailwindcss` `^4.1.4` · `@tailwindcss/vite` `^4.1.4` | CSS utility tốc độ cao, zero `backdrop-filter`, phông `Plus Jakarta Sans` & `JetBrains Mono` (`tabular-nums`) |
| **Unit Testing** | `vitest` `^3.1.2` (`environment: 'node'`) | Kiểm thử toàn bộ engine toán học, A*, CVRP, ODE chuỗi lạnh, Living World & parity golden vectors |

### Backend & Hạ Tầng Dữ Liệu (`backend/`, `docker-compose.yml`)
| Thành phần / Layer | Công nghệ & Phiên bản / Exact Version | Vai trò kiến trúc / Architectural Role |
| :--- | :--- | :--- |
| **Web API** | `.NET 10.0` (`net10.0`, `FleetPulse.Api`, `TreatWarningsAsErrors=true`) | Minimal API phơi bày 6 endpoint RESTful hiệu năng cao, `FleetStateStore` thread-safe |
| **Domain Core** | `FleetPulse.Domain` (Clean Architecture) | Đồng bộ thuật toán Haversine, Clarke-Wright + 2-Opt CVRP, Newton Thermal & EV TCO với Frontend |
| **Backend Tests** | xUnit + `WebApplicationFactory<Program>` (`FleetPulse.Api.Tests`) | 34 bài test đơn vị và tích hợp HTTP + kiểm tra đối chiếu `tests/golden_vectors.json` |
| **Spatial & Time-Series DB** | `timescale/timescaledb-ha:pg16-latest` + PostGIS | Lưu trữ hypertable telemetry theo thời gian và chỉ mục không gian GIST (`deploy/timescaledb-init.sql`) |
| **Hot State Cache** | `redis:7.4-alpine` (`--appendonly yes`) | Bộ nhớ đệm trạng thái đội xe nóng và phát hiện biến thiên Geofence |
| **IoT Telemetry Broker** | `eclipse-mosquitto:2.0` (`:1883` MQTT / `:9001` WS) | Tiếp nhận tín hiệu GPS OBD-II, cảm biến BLE thùng lạnh và liên kết UAV |
| **Edge Reverse Proxy** | Multi-stage Node 22 -> Nginx 1.27 (`deploy/nginx.conf`) | Phục vụ SPA tĩnh, reverse proxy `/api` và cưỡng chế các header bảo mật CSP |

---

## 2. Kiến Trúc Phân Tầng & Luồng Dữ Liệu / Modular Architecture & Data Flow

```text
[TopCommandBar + UrbanCityTwin3D + ShiftPlaybackBar + RightControlPanel (React 19)]
        |                                     |
        | Reactive state deltas               | Imperative controller refs (Zero WebGL remount)
        v                                     v
[Pure-TS Deterministic Engines]      [SaigonMonsoonSceneController]
  - geoMathEngine.ts (WGS84)           - StudioStageRuntime (Dual-Tier GPU / SwiftShader)
  - vrpSolverEngine.ts (CW + 2-Opt)    - SkyDiurnalPMREM (Pre-baked IBL cubemaps)
  - urbanDroneTwinEngine.ts (A* + UAV) - Procedural PBR & 112x112 Saigon Terrain Foundry
  - coldChainThermalEngine.ts (ODE)    - 5 Custom GLSL Shaders (River, Sky, Parallax, Vol, Flood)
  - evFleetCarbonEngine.ts (60m TCO)   - LivingSaigonActors + FleetActivityDirector (4 Phases)
  - shiftPlaybackEngine.ts
  - dispatchExportEngine.ts
        |
        | resolveFleetApiMode(): 'deterministic-twin' | 'live'
        v
[.NET 10 Minimal API (FleetPulse.Api -> FleetPulse.Domain)]
  - GET  /health
  - POST /api/v1/routes/optimize
  - POST /api/v1/telemetry/ingest
  - GET  /api/v1/fleet/summary
  - POST /api/v1/coldchain/thermal-simulate
  - POST /api/v1/fleet/electrification-roi
        |
        +---> Redis 7.4 (Hot State)  +---> TimescaleDB / PostGIS (Hypertables)  <--- Mosquitto MQTT
```

### Nguyên tắc tách biệt React và WebGL / React-WebGL Decoupling Pattern
- Trong `src/components/UrbanCityTwin3D.tsx`, `SaigonMonsoonSceneController` được khởi tạo **duy nhất một lần** trong `useEffect(..., [])` và giữ nguyên vòng đời khi người dùng chuyển tab ngăn phải, mở `2D GIS Sync` hoặc chuyển tab di động (`opacity/pointer-events` thay vì unmount).
- Mọi thay đổi tham số (thời tiết, lớp phủ, chế độ camera, lỗi máy nén, pha Living World, trạng thái đội xe) được đẩy xuống controller qua các setter chuyên biệt (`updateTwinState`, `setWeatherPreset`, `setOverlays`, `setActivityPhase`) mà không bao giờ khởi tạo lại WebGL context.
- Ngược lại, telemetry tần số cao từ vòng lặp `requestAnimationFrame` cập nhật trực tiếp nút DOM `fpsPillRef.current.textContent` và chỉ đẩy `setCalloutPins` / `setLiveTelemetry` vào React khi tọa độ màn hình lệch vượt ngưỡng (`>= 3px` hoặc `> 1.2m` độ cao), tránh hoàn toàn hiện tượng React render storm 60 lần/giây.

---

## 3. Động Cơ Đồ Họa 3D, Shader GLSL & Chiến Lược 60 FPS / 3D Graphics & 60 FPS Anti-Lag Strategy

### Quy chuẩn 0 PointLights & Hệ Chiếu Sáng 3 Nguồn / Zero-PointLight Lighting Rig
Toàn bộ cảnh Sài Gòn (bao gồm `saigonMonsoonSceneEngine.ts` và `livingSaigonActors.ts`) tuân thủ nghiêm ngặt quy tắc **0 `THREE.PointLight`**:
- Sử dụng đúng 3 nguồn sáng chi phí cố định: `HemisphereLight`, `DirectionalLight` mặt trời chính (có đổ bóng) và `DirectionalLight` ánh trăng phụ.
- Toàn bộ ánh sáng đô thị, đèn xe, đèn chớp cấp cứu, cửa sổ tòa nhà và bảng điều khiển GIS được tạo bằng vật liệu `MeshBasicMaterial` / emissive, kết hợp ánh sáng môi trường IBL từ `SkyDiurnalPMREM` (4 khung cubemap nướng sẵn, chuyển đổi tốn `0 ms` và sai lệch độ sáng dưới 5%).

### 5 Shader GLSL Tùy Biến & Xưởng Vật Liệu PBR Thủ Tục / Custom GLSL & Procedural PBR
1. **`WaterFresnelGLSL` (`src/graphics/glslShaderLibrary.ts`):** Mô phỏng sông Sài Gòn với pháp tuyến sóng Gerstner 4 bậc + FBM 3 bậc, phản xạ lấp lánh GGX mặt trời/trăng, tối đa 12 nguồn phản chiếu đường chân trời giải tích (`uReflectors[12]`) cho Landmark 81, Bitexco, cầu Ba Sơn và vệt sóng chữ V Kelvin theo 2 sà lan hàng hóa (`uBoatPos[3]`).
2. **`AtmosphericSkyGLSL`:** Bầu trời cầu đồng bộ 1:1 giữa `uHorizonColor`, `THREE.FogExp2` và nước sông, loại bỏ hoàn toàn đường cắt chân trời (zero horizon seam) trên cả 4 chế độ `MONSOON_SQUALL`, `TWILIGHT_CLEAR`, `STORM_MIDNIGHT`, `DAWN_BREAK`.
3. **`FloodWaterGLSL` (`saigonMonsoonSceneEngine.ts`):** Shader độ phức tạp `O(1)` một pass cho vùng ngập mặt đường, tạo 3 tâm gợn sóng mưa đồng tâm cùng viền cảnh báo đỏ-xanh lơ.
4. **`InteriorParallaxGLSL` & `VolumetricFieldGLSL`:** Tạo chiều sâu nội thất cửa sổ cao ốc (không tốn hình học thêm) và hào quang hành lang/vùng cấm bay Tân Sơn Nhất.
5. **Procedural Terrain & PBR Foundry (`saigonTerrainFoundry.ts`, `proceduralPbrFoundry.ts`):** Nướng trực tiếp mảng pixel `512x512` `DataTexture` mặt đường nhựa ướt (Albedo, Sobel Normal, Roughness) phủ lên địa hình `112x112` và 4 bộ vật liệu PBR thủ tục (Bê tông kiến trúc, Titan xước, Đá Travertine, Carbon dệt) mà không tải bất kỳ ảnh texture ngoài nào (0 external asset requests).

### Chiến Lược Chống Lag Hai Tầng (`StudioStageRuntime` — `src/graphics/studioStageRuntime.ts`)
| Cơ chế / Mechanism | Tầng `high-gpu` (GPU phần cứng) | Tầng `balanced-swiftshader` (CPU / Headless) |
| :--- | :--- | :--- |
| **Shadow Map** | `2048x2048` `PCFSoftShadowMap`, tự động cập nhật | `512x512` `PCFShadowMap`, `autoUpdate = false` (chỉ bake lại qua `invalidateShadows()`) |
| **Pixel Ratio (DPR)** | Tối đa `1.5` (GPU rời) / `1.25` (GPU tích hợp), tự giảm bậc (`0.85 -> 0.72`) nếu `frameMsEma > 24ms` | Khóa cứng `maxDpr = 1.0` |
| **Post-Processing Bloom** | Half-resolution `0.5x` `UnrealBloomPass` (chỉ bật trên GPU rời) | Tắt hoàn toàn (tương đương thị giác qua emissive GLSL) |
| **Pacing & Backpressure** | Chạy không giới hạn 60 FPS; tự động nhường GPU `220ms` khi đang cuộn chuột | Điều tiết chu kỳ `>= 95–145ms` + hàng rào đồng bộ không chặn `gl.fenceSync` (tối đa 1 frame đang chờ) |
| **Zero-Allocation & Pause** | Bộ nhớ tạm `StageScratchPool` cấp phát 1 lần ngoài `rAF`, khóa `dt <= 0.05s`, tự dừng khi `visibilitychange`, ngoài viewport (`IntersectionObserver`), hoặc nhận sự kiện `tvt:pause-bg-webgl` (0% GPU khi mở Tài liệu) | Giống hệt + xuất chỉ số thực lên `window.__TVT_STAGE_METRICS__` và giải phóng sạch qua `DisposableRegistry` |

---

## 4. Thuật Toán Miền Nghiệp Vụ & Bảo Mật OWASP / Domain Algorithms & OWASP Security

### Động Cơ Toán Học & Mô Phỏng Xác Định
- **CVRP Phân Khoang (`vrpSolverEngine.ts`):** Phân tách tập đơn hàng theo 3 khoang nhiệt (`FROZEN`, `CHILLED`, `AMBIENT`), xây dựng tuyến khởi tạo bằng **Clarke-Wright Parallel Savings**, tiếp theo là tối ưu liên tuyến **Or-1 Relocate** và gỡ nút thắt nội tuyến **2-Opt**, tuân thủ tuyệt đối ràng buộc tải trọng (`maxWeightKg`), thể tích (`maxVolumeM3`) và hệ số quanh co đường bộ miền Nam (`1.28x` trên khoảng cách WGS84 Haversine `R = 6371.0088 km`).
- **Tìm Đường A* Né Ngập (`urbanDroneTwinEngine.ts`):** Đồ thị 49 nút giao đô thị HCMC; bất kỳ cạnh nào cắt qua hình tròn vùng ngập (`pointToSegmentDistanceXZ`) bị gán chi phí phạt ngăn tuyệt đối, đảm bảo 0 cạnh ngập được đi qua, trong khi UAV tính quỹ đạo 3D `CubicBezierCurve3` vòng tránh hình trụ cấm bay Tân Sơn Nhất.
- **Mô Hình Nhiệt Newton & USP MKT (`coldChainThermalEngine.ts`):** Tích phân số theo bước 5 phút suốt 540 phút (9 giờ) với 4 hệ số truyền nhiệt riêng biệt (`closedInsulationKPerMin`, `doorOpenKPerMin`, `compressorPullKPerMin`, `depotRecoveryKPerMin`) và tính chính xác Mean Kinetic Temperature theo phương trình Arrhenius (`Delta H / R = 10,000 K`).
- **TCO 60 Tháng & Carbon (`evFleetCarbonEngine.ts`):** Mô phỏng 61 mốc tháng (`0..60`) kết hợp chênh lệch CapEx (`820M` vs `1,180M VND/xe`), chi phí bảo trì (`1,450` vs `620 VND/km`), phanh tái sinh đô thị và hệ số phát thải lưới điện Việt Nam MONRE (`0.6592 kg CO2e/kWh`).

### Vệ Sinh Bảo Mật OWASP & Zero-XSS
- **Strict Content-Security-Policy (`index.html` & `deploy/nginx.conf`):** Khóa chặt `default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self';` và `Referrer-Policy: strict-origin-when-cross-origin`.
- **Zero Unsafe DOM Injection:** Toàn bộ ứng dụng — bao gồm cả trình đọc Markdown `ProjectDocsDrawer.tsx` — hiển thị 100% qua React JSX thuần; tuyệt đối không dùng `dangerouslySetInnerHTML`, `innerHTML`, hay `eval`.
- **Chống CSV Formula Injection (`dispatchExportEngine.ts`):** Mọi ô dữ liệu bắt đầu bằng `=`, `+`, `-`, `@` khi xuất CSV đều được trung hòa an toàn trước khi đóng gói tệp UTF-8 BOM.
- **Cắt Chunk Tối Ưu (`vite.config.ts`):** Tách `vendor-three`, `graphics-aaa`, `workbench-deep`, `A4PrintManifest`, và `ProjectDocsDrawer` thành các chunk nạp lười độc lập để giữ gói khởi động ban đầu gọn nhẹ và nhanh nhất.
