# ADR-002: MQTT Edge Ingestion, Spatial Geofencing & Cold-Chain Thermal Breach Telemetry

- **Status:** Accepted
- **Date:** 2026-11-28
- **Author:** Truong Van Tinh (Principal Solution Architect)
- **Scope:** `backend/src/FleetPulse.Domain/Services/ColdChainTelemetryAnalyzer.cs`, `backend/src/FleetPulse.Api/`, `docker-compose.yml`, `deploy/timescaledb-init.sql`

## 1. Context

Refrigerated cold-chain fleets operating across Southern Vietnam carry high-value perishable cargo (`Frozen -18°C` export seafood, `Chilled +4°C` insulin/vaccines and fresh dairy) through high-heat tropical conditions (`33.5°C` ambient) and intermittent cellular corridors (such as the Thu Thiem Tunnel and Cat Lai port container stacks).

A production fleet telemetry architecture must solve four engineering challenges simultaneously:

1. **Reliable low-bandwidth IoT ingestion** from in-cab OBD-II / GPS gateways and BLE cargo temperature probes.
2. **Real-time spatial geofence state diffing (`ENTER` / `EXIT`)** across both circular perimeters (depots, ports, industrial parks) and concave/convex polygons (CBD truck restriction windows), even when dispatchers dynamically resize geofence perimeters live.
3. **Physics-grounded thermal breach alerting** that distinguishes brief rear-door unloading spikes from catastrophic compressor failures before cargo spoils.
4. **High-throughput time-series persistence and instant shift playback queries (`08:00 -> 17:00`)** without locking operational control-room reads.

## 2. Decision

We implement a **tiered real-time IoT & GIS telemetry topology** reflected directly in `docker-compose.yml` and our `.NET 10` domain services:

1. **MQTT Broker (`eclipse-mosquitto:2.0`, QoS 1) -> `.NET 10` Ingestion API (`POST /api/v1/telemetry/ingest`):**
   - In-cab telemetry units publish compact JSON/Protobuf frames every 5–15 seconds to `fleet/{vehicleId}/telemetry` with MQTT QoS 1 (at-least-once delivery) and persistent local ring-buffering during tunnel cellular blackouts.
   - HTTP `POST /api/v1/telemetry/ingest` exposes the exact same ingestion pipeline for webhook bridges, synthetic load tests, and browser dispatch simulations.
2. **Hot-State Spatial Diffing (Redis / In-Memory Thread-Safe Store):**
   - Each vehicle's latest `VehicleTelemetrySnapshot` and `ActiveGeofenceIds` reside in O(1) hot memory (`FleetStateStore` locally, backed by Redis `HSET` in horizontally scaled clusters).
   - Incoming coordinates are evaluated against circular (`HaversineDistanceKm <= radiusKm`) and polygonal (ray-casting + boundary-segment inclusive) geofences to emit exact `ENTER` and `EXIT` `GeofenceTransitionEvent` records with zero database round-trip latency on the hot path.
3. **Newton Thermal Drift & Severity Classification:**
   - Every temperature reading is classified into `Nominal`, `Warning`, or `Breach` (`None`, `Warning`, `Critical` severity) per cold-chain compartment thresholds (`Frozen: -22..-15°C nominal, >-12°C critical`; `Chilled: +1..+6°C nominal, >+8°C critical`).
   - Using Newton's law of warming toward `33.5°C` ambient ($T(t) = T_{\text{amb}} - (T_{\text{amb}} - T_0)e^{-kt}$), the analyzer computes both instantaneous drift (`°C/min`) and a **15-minute projected temperature**, escalating compressor faults to early `Warning` even before crossing the hard breach limit.
4. **Cold Storage & Historical Shift Playback (TimescaleDB + PostGIS):**
   - `deploy/timescaledb-init.sql` provisions time-partitioned TimescaleDB hypertables (`vehicle_telemetry`, `geofence_events`) indexed by `(vehicle_id, recorded_at DESC)` and PostGIS `GIST (geom)` spatial indexes for instant `08:00 -> 17:00` shift replay queries and compliance audits.

## 3. Alternatives Considered

| Option | Throughput & Latency | Spatial & Time-Series Fit | Operational Complexity | Verdict |
| :--- | :--- | :--- | :--- | :--- |
| **Pure HTTP Polling + Relational Postgres** | Struggles above 2k msg/s without partitioning | Slow range scans on multi-month GPS tables | Low | Rejected for time-series scale |
| **Apache Kafka + Flink + Cassandra** | Massive scale (1M+ msg/s) | Requires separate spatial engine & heavy JVM ops | Very High (overkill for 50–5,000 trucks) | Rejected due to TCO/ops overhead |
| **MQTT (Mosquitto) + .NET 10 + Redis + TimescaleDB/PostGIS** | **5,000+ msg/s @ <10 ms p99** | **Native hypertables + PostGIS GIST + O(1) hot state** | **Lean 5-container stack** | **Accepted** |

## 4. Consequences & Mitigations

- **Positive:**
  - Deterministic, sub-10ms ingestion responses returning active geofences, exact `ENTER`/`EXIT` events, and predictive 15-minute Newton thermal alerts in a single round trip.
  - Seamless offline resilience: out-of-order tunnel-buffered frames carry `timestampUtc`, preserving chronological integrity in TimescaleDB hypertables.
  - Zero vendor lock-in: 100% open-source telemetry stack (`.NET 10`, Mosquitto, Redis, TimescaleDB/PostGIS).
- **Mitigations:**
  - **Idempotency for MQTT QoS 1 duplicates:** Ingestion deduplicates identical `(vehicleId, timestampUtc)` packets before writing to hypertables and guards geofence transition emission against stale out-of-order timestamps.
  - **Alert fatigue suppression:** Control-room alerts suppress duplicate unacknowledged `COLD_CHAIN_BREACH` notifications per vehicle until acknowledged or the reefer returns to `Nominal`.
