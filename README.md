# FleetPulse GIS v2.0

**Full-Stack Real-Time Fleet Telemetry, Capacitated Vehicle Routing (CVRP) & Cold-Chain IoT Dispatch Control Room** (`.NET 10` Clean Architecture Backend + `React 19` Interactive GIS Frontend) — engineered for high-density logistics corridors (**Ho Chi Minh City · Binh Duong · Dong Nai**).

- **Live Control Room:** [https://tvt987.github.io/fleetpulse-gis/](https://tvt987.github.io/fleetpulse-gis/)
- **OpenAPI 3.1 Contract:** [`docs/openapi.yaml`](docs/openapi.yaml)
- **Architecture Decision Records:** [`ADR-001 (CVRP Clarke-Wright + 2-Opt)`](docs/ADR-001-CVRP-ClarkeWright-2Opt.md) · [`ADR-002 (MQTT & Cold-Chain Telemetry)`](docs/ADR-002-MQTT-ColdChain-Telemetry.md)

---

## System Architecture

```mermaid
flowchart LR
    subgraph Edge["In-Cab Cold-Chain IoT"]
        GPS["OBD-II GPS & BLE Reefer Probes\n(-18C / +4C / Ambient)"]
    end

    subgraph ControlRoom["React 19 + TypeScript GIS Frontend (Nginx / GH Pages)"]
        UI["Daylight Cartographic Map\n(Canvas Graticule + Pan/Zoom SVG)"]
        ENG["Edge Engines: CVRP CW+2-Opt,\nShift Playback 08:00-17:00, Geofence Log"]
    end

    subgraph Backend[".NET 10 Clean Architecture API"]
        API["FleetPulse.Api (Minimal API)\n/health · /routes/optimize · /telemetry/ingest · /fleet/summary"]
        DOM["FleetPulse.Domain\nGeoMathCalculator · CvrpSolver · ColdChainTelemetryAnalyzer"]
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

## v2.0 Key Capabilities

### Frontend Cartographic Control Room (`src/`)
- **Interactive Click-to-Add Delivery Stop Mode:** Toggle **"Add Stop on Map"**, click anywhere across the HCMC–Binh Duong–Dong Nai SVG corridor to project `(x, y) -> (lat, lng)`, set cargo weight (`kg`) and cold-chain tier (`Frozen -18°C` / `Chilled +4°C` / `Ambient`), drop the pin, and re-run Clarke-Wright + 2-Opt CVRP in `< 1 ms` with live km delta telemetry.
- **Full-Shift Animated Playback Scrub Bar (`08:00 -> 17:00`):** Scrub smoothly across `0%..100%` of the 9-hour delivery shift to inspect truck positions, completed stops, cumulative diesel fuel burn, CO2e emissions, and cold-chain thermal histories at any exact minute.
- **Interactive Geofence Radius Editor & Live Entry/Exit Stream:** Click any corridor geofence (`Song Than Depot`, `Cat Lai Port`, `CBD District 1`, `Amata Industrial`) directly on the map to adjust its perimeter (`1.5 km – 8.0 km`) live and stream real-time `ENTER` / `EXIT` events.
- **Dispatcher Manual Stop Reorder Override:** Move stops Up/Down inside a truck's Stop Manifest to compare **Dispatcher Manual Override km** vs **CVRP Optimal km** in real time, with 1-click restoration to the mathematically optimal route.
- **Enterprise Exports & Security Hygiene:** Formula-injection-safe (`= + - @`) UTF-8 BOM CSV sheets, ERP/TMS JSON payloads, lazy-loaded printable A4 Driver Dispatch Manifests, EN/VI localization, Daylight + Nautical Night themes, and strict CSP + Referrer-Policy headers (zero `dangerouslySetInnerHTML`, zero `innerHTML`, zero `eval`).

### Clean Architecture `.NET 10` Backend (`backend/`)
- **`backend/src/FleetPulse.Domain/`** — Exact WGS84 Haversine (`R = 6371.0088 km`), regional road tortuosity (`1.28x`), circular & ray-casting polygon geofence containment, Compartment-Partitioned **Clarke-Wright Parallel Savings + Inter-Route Or-1 Relocate + Intra-Route 2-Opt CVRP Solver**, and **Newton Warming Cold-Chain Breach Analyzer**.
- **`backend/src/FleetPulse.Api/`** — Minimal API (`net10.0`) exposing:
  - `GET /health` — Service health & runtime metadata
  - `POST /api/v1/routes/optimize` — FIFO Baseline vs CVRP Optimized routes, km/fuel/CO2e/USD/VND savings & solve time ms
  - `POST /api/v1/telemetry/ingest` — Live GPS + reefer temperature ingestion with geofence `ENTER`/`EXIT` events & breach severity
  - `GET /api/v1/fleet/summary` — Live fleet health, cold-chain compliance counts, and recent geofence events
- **`backend/tests/FleetPulse.Api.Tests/`** — 20 xUnit + `WebApplicationFactory<Program>` unit and HTTP integration tests.

---

## Repository Layout

```text
fleetpulse-gis/
├── backend/
│   ├── FleetPulse.sln
│   ├── Dockerfile
│   ├── src/
│   │   ├── FleetPulse.Domain/          # Geodesy, CVRP Solver, Cold-Chain Physics
│   │   └── FleetPulse.Api/             # .NET 10 Minimal API & Thread-Safe Fleet Store
│   └── tests/
│       └── FleetPulse.Api.Tests/       # 20 xUnit + WebApplicationFactory Tests
├── deploy/
│   ├── nginx.conf                      # SPA + /api reverse proxy + CSP headers
│   ├── mosquitto.conf                  # MQTT broker (:1883 / :9001)
│   └── timescaledb-init.sql            # TimescaleDB hypertables + PostGIS GIST DDL
├── docs/
│   ├── openapi.yaml                    # OpenAPI 3.1.0 specification
│   ├── ADR-001-CVRP-ClarkeWright-2Opt.md
│   └── ADR-002-MQTT-ColdChain-Telemetry.md
├── src/
│   ├── components/                     # Daylight SVG Map, Playback Bar, Geofence Editor, Lazy A4/Charts
│   ├── data/                           # Southern Vietnam Corridor Geometry & 24-Stop Benchmark
│   ├── engines/                        # 6 Pure-TS Engines + 93 Vitest Unit Tests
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
- Fleet Summary API: `http://localhost:8080/api/v1/fleet/summary`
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

## Verification & Bundle Benchmarks

| Verification Gate | Result | Details |
| :--- | :--- | :--- |
| **Frontend Unit Tests (`npm test`)** | **93 / 93 PASSED** | 6 Vitest suites (`geoMath`, `vrpSolver`, `fleetTelemetry`, `dispatchExport`, `geofenceLog`, `shiftPlayback`) |
| **Backend Tests (`dotnet test`)** | **20 / 20 PASSED** | `.NET 10.0` xUnit + `WebApplicationFactory<Program>`, `0` warnings (`TreatWarningsAsErrors=true`) |
| **Production Bundle (`npm run build`)** | **0 Errors** | `index` 102.19 kB (25.45 kB gz) · `vendor-react` 223.05 kB · `engine-telemetry` 32.27 kB · `engine-vrp` 14.32 kB · Lazy `A4PrintManifest` 7.25 kB · Lazy `GeofenceEditorCard` 4.72 kB · Lazy `ThermalChart` 3.18 kB |
| **Playwright E2E (`1440x900` & `390x844`)** | **100% GREEN** | `0` console errors, `0` page errors, `0` failed requests, `0px` horizontal overflow across desktop & mobile; verified Click-to-Add Stop (`+4.5 km` CVRP re-opt), Geofence Slider (`1.5–7.8 km` live `ENTER`/`EXIT`), Playback Scrub (`08:00->17:00`), and Manual Stop Reorder Override |

---

Built by **Truong Van Tinh** — Principal Solution Architect & Full-Stack Engineer ([github.com/tvt987](https://github.com/tvt987))
