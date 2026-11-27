# FleetPulse GIS

**Real-Time Fleet Telemetry, Capacitated Vehicle Routing (CVRP) & Cold-Chain IoT Dispatch Control Room** — engineered for high-density logistics corridors (Ho Chi Minh City · Binh Duong · Dong Nai).

Live Demo: `https://tvt987.github.io/fleetpulse-gis/`

## Architecture & Pure-TypeScript Engines

All computational engines are isolated in deterministic, framework-free TypeScript modules under `src/engines/` with **70 Vitest unit tests**:

- **`src/engines/geoMathEngine.ts`** — Exact Haversine great-circle distance (`R = 6371.0088 km`), regional road tortuosity (`1.28x`), forward azimuth bearing `[0°, 360°)`, circular & ray-casting polygon geofence containment, cosine-corrected SVG projection + exact inverse unprojection, and polyline distance sampling.
- **`src/engines/vrpSolverEngine.ts`** — Genuine Capacitated Vehicle Routing Problem with Time Windows & Cold-Chain Compatibility (**CVRPTW-CC**):
  - Baseline FIFO round-robin dispatcher for transparent `Before vs After` benchmarking.
  - Compartment-partitioned **Clarke-Wright Parallel Savings Heuristic** respecting weight (`kg`), volume (`m³`), cold-chain class (`Frozen -18°C` / `Chilled +4°C` / `Ambient`), and delivery time windows.
  - Inter-route relocate refinement + **Intra-Route 2-Opt Local Search** eliminating route crossings and quantifying exact distance, diesel fuel, USD/VND OpEx, and `kg CO2e` avoided (`2.68 kg CO2e/L`).
  - Dynamic **Urgent Rush Order Insertion** splicing priority cold-chain stops at minimum marginal distance without disturbing completed stops.
- **`src/engines/fleetTelemetryEngine.ts`** — Deterministic live tick simulator advancing 7 vehicles along route polylines with real-time velocity, stop dwell unloading, active geofence tracking, **Newton thermal drift & compressor-fault reefer physics**, and 1-click incident injectors (*Thu Thiem Tunnel Congestion*, *Reefer Compressor Fault*, *Urgent Rush Order*).
- **`src/engines/dispatchExportEngine.ts`** — Generates formula-injection-safe (`= + - @`) **UTF-8 BOM CSV** route sheets, structured **ERP/TMS JSON**, and printable **A4 Driver Dispatch Manifests**.

## Stack & Security Hygiene

- React 19 + TypeScript 5.8 (strict mode) + Tailwind CSS v4 + Vite 6
- Full-viewport Daylight Cartographic GIS Control Room (HTML5 Canvas graticule + interactive pan/zoom vector SVG) with optional Nautical Night Map & EN/VI localization
- Strict Content-Security-Policy & Referrer-Policy meta headers, zero `dangerouslySetInnerHTML`, zero `innerHTML`, zero `unsafe-eval`

## Local Verification

```bash
npm ci
npm test
npm run build
```

---

Built by **Truong Van Tinh** — Solution Architect & Full-Stack Engineer ([github.com/tvt987](https://github.com/tvt987))
