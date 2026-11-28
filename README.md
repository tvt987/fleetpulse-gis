# FleetPulse GIS v4.0

**Live 3D Urban Logistics Digital Twin, Autonomous Cold-Chain Delivery Drones & Click-to-Drop Storm/Jam CVRP Command** (`.NET 10` Clean Architecture Backend + `React 19` + `Three.js` WebGL Urban Twin & Interactive GIS Frontend) — engineered for high-density logistics corridors (**Ho Chi Minh City · Binh Duong · Dong Nai**).

- **Live Control Room:** [https://tvt987.github.io/fleetpulse-gis/](https://tvt987.github.io/fleetpulse-gis/)
- **OpenAPI 3.1 Contract:** [`docs/openapi.yaml`](docs/openapi.yaml)
- **Architecture Decision Records:** [`ADR-001 (CVRP Clarke-Wright + 2-Opt)`](docs/ADR-001-CVRP-ClarkeWright-2Opt.md) · [`ADR-002 (MQTT & Cold-Chain Telemetry)`](docs/ADR-002-MQTT-ColdChain-Telemetry.md)

---

## System Architecture

```mermaid
flowchart LR
    subgraph Edge["In-Cab Cold-Chain IoT & UAV Telemetry"]
        GPS["OBD-II GPS, BLE Reefer Probes & UAV Links\n(-18C / +2..+8C / +12C / Ambient · ALT 45-110m)"]
    end

    subgraph ControlRoom["React 19 + Three.js WebGL Digital Twin & GIS (Nginx / GH Pages)"]
        UI["3D Saigon City & Drone Twin (60fps WebGL)\n+ 1-Click 2D Vector GIS Switcher"]
        ENG["Edge Engines: Hazard-Aware A* + Drone Air-Bypass,\nCVRP CW+2-Opt, Cold-Chain USP MKT Lab, EV 60-Mo TCO Lab,\nShift Playback 08:00-17:00, Geofence Log"]
    end

    subgraph Backend[".NET 10 Clean Architecture API"]
        API["FleetPulse.Api (Minimal API v4.0)\n/health · /routes/optimize · /telemetry/ingest\n/fleet/summary · /coldchain/thermal-simulate · /fleet/electrification-roi"]
        DOM["FleetPulse.Domain\nGeoMathCalculator · CvrpSolver · ColdChainTelemetryAnalyzer\nColdChainThermalSimulator · FleetElectrificationAnalyzer"]
    end

    subgraph Infra["Telemetry & Spatial Data Tier (Docker Compose)"]
        MQTT["Eclipse Mosquitto\nMQTT Broker (:1883 / :9001)"]
        REDIS["Redis 7.4\nHot Fleet State & Geofence Diff"]
        TSDB["TimescaleDB + PostGIS (PG16)\nHypertables & GIST Spatial Index"]
    end

    GPS -->|"MQTT QoS 1"| MQTT
    MQTT --> API
    UI <-->|"REST / OpenAPI 3.1"| API
    UI --- ENG
    API --> DOM
    API <--> REDIS
    API --> TSDB
```

---

## v4.0 Masterwork Capabilities

### Live 3D Ho Chi Minh City Digital Twin & Autonomous Drone Command (`src/`)
- **60fps 3D Tilted Urban City Twin (`UrbanCityTwin3D.tsx`, lazy-loaded + `urbanDroneTwinEngine.ts`):**
  - Renders an architectural `deck.gl`-style Ho Chi Minh City digital twin featuring procedurally illuminated skyline towers (**Landmark 81**, **Bitexco Financial Tower** with cantilevered helipad, **Thu Thiem Peninsula**, **Ba Son Cable-Stayed Bridge**, **Saigon River**, **Binh Thanh Sky-Vertiport**, and **Tan Son Nhat Aviation No-Fly Corridor**).
  - Primary Stage Switcher (`[3D CITY & DRONE TWIN | 2D VECTOR GIS]`) makes the interactive 3D Twin the default hero stage while preserving 1-click access to the full 2D Southern Corridor CVRP map.
  - **Direct 3D Click-to-Drop Storm/Jam Hazard Domes & `<1ms` Hazard-Aware A\* Rerouting:** Click any road coordinate in `Drop Flood` / `Drop Jam` mode (or launch 1-Click **`Simulate Monsoon Storm (3 Floods)`**) to spawn pulsing crimson/amber geodesic hazard domes with animated ground ripples; refrigerated delivery vans dynamically detour around flooded intersections in `< 1 ms` while dashed crimson ghosts show abandoned segments.
  - **Autonomous Cold-Chain Quadcopter Fleet (`DRN-01..03`):** Computes elevated 3D Cubic Bezier flight arcs (`45m–110m` altitude) avoiding the Tan Son Nhat No-Fly Cylinder, automatically dispatching luminous **Electric Violet `FLOOD AIR-BYPASS`** arcs directly over flood domes while tracking battery SoC, cold-box temperature (`-18.5°C` / `+3.2°C`), and exact **SLA minutes saved vs ground trucks**.
  - **Interactive `Add Urgent Stop` + Cinematic Follow-Cam (`Isometric | Drone Follow | Street Chase`):** Click anywhere in the 3D city to drop a STAT delivery beacon and splice it straight into ground CVRP + drone dispatch; click any 3D van or quadcopter (or fleet strip chip) to lock a smooth chase camera with floating live telemetry HUD.
- **Live Cold-Chain Thermal Excursion & Spoilage Risk Lab (`coldChainThermalEngine.ts` + lazy `ColdChainThermalPanel.tsx`):**
  - Integrates Newton's Law of Heating/Cooling across a 9-hour delivery shift (`08:00–17:00`) for **`-18°C Frozen Pharma/Seafood`**, **`+2°C–+8°C Vaccine Biologics`**, and **`+12°C Fresh Produce`** under tropical Ho Chi Minh City ambient heat (`24–42°C`, default `34°C`), door-open dwell durations (`2–12 min/stop`), and 1-click fault injection (**`REEFER_FAULT`** & **`DOOR_AJAR`**).
  - Computes exact **USP `<1079>` / ICH Q1A Mean Kinetic Temperature (MKT)** ($\Delta H / R = 10{,}000\text{ K}$), **Time-to-Breach countdown (minutes)**, **Spoilage Risk (`LOW` / `ELEVATED` / `HIGH` / `CRITICAL`)**, and **Cargo Value at Risk (VND & USD)**.
  - Renders an interactive **SVG 9-Hour Cargo Temperature vs Safe Band Chart** with hover scrub inspection and **1-Click Emergency Nearest-Cold-Depot Reroute** (Haversine road-distance matching across 5 Southern Corridor cold hubs with rescued VND/USD mitigation telemetry).
- **Diesel vs Electric Van Fleet Electrification & Scope-1 Carbon Comparator (`evFleetCarbonEngine.ts` + lazy `EvCarbonTradeoffLab.tsx`):**
  - Syncs live with active CVRP optimized route kilometers (`km/day`, fleet size `5–50` vans, Petrolimex diesel `VND/L` vs Vietnam EVN commercial `VND/kWh` tariff, and urban stop-and-go regenerative braking bonus).
  - Quantifies annual fuel/energy savings, **Scope-1 Diesel tailpipe (`2.68 kg/L`) vs Scope-2 Vietnam MONRE grid (`0.6592 kg/kWh`) CO2e abatement (tonnes/year)**, exact **5-year TCO breakeven month**, and renders an interactive **SVG 60-Month Cumulative TCO Crossover Chart** with shaded post-crossover savings wedge.
- **Interactive Click-to-Add Delivery Stop Mode & Full-Shift Playback (`08:00 -> 17:00`):** Click anywhere on the corridor SVG map to project `(x, y) -> (lat, lng)`, drop a weighted cold-chain stop, and re-solve Clarke-Wright + 2-Opt CVRP in `< 1 ms`; scrub across the full shift timeline; edit circular & polygon geofences (`1.5–8.0 km`) live; and manually reorder stops to benchmark Dispatcher Override km vs CVRP Optimal km.
- **Enterprise Exports & Security Hygiene:** Formula-injection-safe (`= + - @`) UTF-8 BOM CSV sheets, ERP/TMS JSON payloads, lazy-loaded printable A4 Driver Dispatch Manifests, EN/VI localization, Daylight + Nautical Night themes, and strict CSP + `Referrer-Policy` headers (zero `dangerouslySetInnerHTML`, zero `innerHTML`, zero `eval`, zero UI emojis, zero custom cursors).

### Clean Architecture `.NET 10` Backend (`backend/`)
- **`backend/src/FleetPulse.Domain/`** — Exact WGS84 Haversine (`R = 6371.0088 km`), regional road tortuosity (`1.28x`), circular & ray-casting polygon geofence containment, Compartment-Partitioned **Clarke-Wright Parallel Savings + Inter-Route Or-1 Relocate + Intra-Route 2-Opt CVRP Solver**, **Newton Cold-Chain Thermal Excursion & USP `<1079>` MKT Simulator**, and **Diesel vs EV 60-Month TCO & Scope-1/Scope-2 Analyzer**.
- **`backend/src/FleetPulse.Api/`** — Minimal API (`net10.0`, `TreatWarningsAsErrors=true`) exposing:
  - `GET /health` — Service health & runtime metadata (`3.0.0`)
  - `POST /api/v1/routes/optimize` — FIFO Baseline vs CVRP Optimized routes, km/fuel/CO2e/USD/VND savings & solve time ms
  - `POST /api/v1/telemetry/ingest` — Live GPS + reefer temperature ingestion with geofence `ENTER`/`EXIT` events & breach severity
  - `GET /api/v1/fleet/summary` — Live fleet health, cold-chain compliance counts, and recent geofence events
  - `POST /api/v1/coldchain/thermal-simulate` — 9-hour Newton thermal excursion curve, USP MKT, Time-to-Breach, Spoilage Risk & Nearest Cold-Depot Reroute ROI
  - `POST /api/v1/fleet/electrification-roi` — Diesel vs EV 60-month cumulative TCO crossover, breakeven month & Scope-1 vs Scope-2 CO2e abatement
- **`backend/tests/FleetPulse.Api.Tests/`** — **34** xUnit + `WebApplicationFactory<Program>` unit and HTTP integration tests.

---

## Repository Layout

```text
fleetpulse-gis/
├── backend/
│   ├── FleetPulse.sln
│   ├── Dockerfile
│   ├── src/
│   │   ├── FleetPulse.Domain/          # Geodesy, CVRP Solver, Cold-Chain USP MKT, EV TCO Analyzer
│   │   └── FleetPulse.Api/             # .NET 10 Minimal API & Thread-Safe Fleet Store
│   └── tests/
│       └── FleetPulse.Api.Tests/       # 34 xUnit + WebApplicationFactory Tests
├── deploy/
│   ├── nginx.conf                      # SPA + /api reverse proxy + CSP headers
│   ├── mosquitto.conf                  # MQTT broker (:1883 / :9001)
│   └── timescaledb-init.sql            # TimescaleDB hypertables + PostGIS GIST DDL
├── docs/
│   ├── openapi.yaml                    # OpenAPI 3.1.0 specification (v3.0.0)
│   ├── ADR-001-CVRP-ClarkeWright-2Opt.md
│   └── ADR-002-MQTT-ColdChain-Telemetry.md
├── src/
│   ├── components/                     # Daylight SVG Map, Playback Bar, Lazy Thermal Lab & EV Lab
│   ├── data/                           # Southern Vietnam Corridor Geometry & 24-Stop Benchmark
│   ├── engines/                        # 8 Pure-TS Engines + 118 Vitest Unit Tests
│   └── i18n/                           # Full EN / VI Localization
├── Dockerfile                          # Multi-stage Node 22 -> Nginx 1.27 Frontend
└── docker-compose.yml                  # 5-Service Stack (web + api + timescaledb + redis + mosquitto)
```

---

## Quick Start

### 1. Full-Stack Production Stack via Docker Compose
```bash
docker compose up --build
```
- Control Room UI: `http://localhost:4173`
- `.NET 10` API Health: `http://localhost:8080/health`
- Cold-Chain Thermal API: `POST http://localhost:8080/api/v1/coldchain/thermal-simulate`
- EV Electrification ROI API: `POST http://localhost:8080/api/v1/fleet/electrification-roi`
- MQTT Broker: `mqtt://localhost:1883` (WebSockets `:9001`)

### 2. Local Standalone Development & Verification
```bash
# Frontend (React 19 + TypeScript 5.8 + Vite 6)
npm ci
npm test
npm run build

# Backend (.NET 10 SDK)
dotnet test backend/FleetPulse.sln
dotnet run --project backend/src/FleetPulse.Api/FleetPulse.Api.csproj
```

---

## Verification & Bundle Benchmarks (v4.0.0)

| Verification Gate | Result | Details |
| :--- | :--- | :--- |
| **Gate 1 · Frontend Unit Tests (`npm test`)** | **146 / 146 PASSED** | 9 Vitest suites (`urbanDroneTwin` [28 tests], `geoMath`, `vrpSolver`, `fleetTelemetry`, `dispatchExport`, `geofenceLog`, `shiftPlayback`, `coldChainThermal`, `evFleetCarbon`) |
| **Gate 2 · Production Bundle (`npm run build`)** | **0 Errors (`index` < 100 kB)** | `index` **72.49 kB** (16.03 kB gz) · `vendor-react` 223.05 kB · Lazy `UrbanCityTwin3D` 36.07 kB · Lazy `engine-urbandrone` 20.53 kB · Lazy `vendor-three` 556.71 kB (138.58 kB gz) · Lazy `CorridorVectorMap` 26.63 kB · `engine-telemetry` 32.27 kB · `corridor-data` 19.06 kB · `engine-vrp` 14.32 kB · `i18n-locales` 10.88 kB · Lazy Labs & Manifest chunks cleanly code-split |
| **Gate 3 · Backend Tests (`dotnet test`)** | **34 / 34 PASSED** | `.NET 10.0` xUnit + `WebApplicationFactory<Program>`, `0` warnings (`TreatWarningsAsErrors=true`), health metadata `4.0.0` |
| **Gate 4 · Playwright E2E (`1440x900` & `390x844`)** | **100% GREEN** | `0` console errors, `0` page errors, `0` failed requests, `0px` horizontal overflow on desktop & mobile; verified 3D Saigon skyline WebGL render, Click-to-Drop Monsoon Flood domes + 1-Click Storm (`3 HAZARDS · 4 REROUTED · DRONES -60m SLA`), Drone Follow-Cam (`DRN-01 · ALT 92m · FLOOD AIR-BYPASS`), Street Chase Cam (`VN-51D-882.19 · A* 0.26ms`), 3D Urgent Stop splice synced into 2D CVRP (`-31.3%`), Strict CSP & zero emojis |

---

Built by **Truong Van Tinh** — Principal Solution Architect & Full-Stack Engineer ([github.com/tvt987](https://github.com/tvt987))
