CREATE EXTENSION IF NOT EXISTS timescaledb;
CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE IF NOT EXISTS vehicle_telemetry (
    recorded_at TIMESTAMPTZ NOT NULL,
    vehicle_id TEXT NOT NULL,
    plate TEXT NOT NULL,
    cold_chain_class TEXT NOT NULL,
    geom GEOGRAPHY(POINT, 4326) NOT NULL,
    speed_kmh DOUBLE PRECISION NOT NULL,
    reefer_temp_c DOUBLE PRECISION NOT NULL,
    door_open BOOLEAN NOT NULL DEFAULT FALSE,
    compressor_fault BOOLEAN NOT NULL DEFAULT FALSE,
    thermal_status TEXT NOT NULL,
    breach_severity TEXT NOT NULL
);

SELECT create_hypertable('vehicle_telemetry', 'recorded_at', if_not_exists => TRUE);

CREATE INDEX IF NOT EXISTS idx_vehicle_telemetry_vid_time
    ON vehicle_telemetry (vehicle_id, recorded_at DESC);

CREATE INDEX IF NOT EXISTS idx_vehicle_telemetry_geom
    ON vehicle_telemetry USING GIST (geom);

CREATE TABLE IF NOT EXISTS geofence_events (
    event_time TIMESTAMPTZ NOT NULL,
    event_id TEXT NOT NULL,
    vehicle_id TEXT NOT NULL,
    geofence_id TEXT NOT NULL,
    event_type TEXT NOT NULL,
    radius_km DOUBLE PRECISION NOT NULL,
    geom GEOGRAPHY(POINT, 4326) NOT NULL
);

SELECT create_hypertable('geofence_events', 'event_time', if_not_exists => TRUE);
