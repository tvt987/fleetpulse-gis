import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import {
  CARTO_RIVERS,
  CARTO_ROADS,
  CARTO_ZONES,
  CORRIDOR_BOUNDS,
  MAP_REGION_LABELS,
} from '../data/corridorData';
import {
  kmToSvgRadius,
  projectLatLngToSvg,
  unprojectSvgToLatLng,
} from '../engines/geoMathEngine';
import { getActiveSolution } from '../engines/fleetTelemetryEngine';
import { formatMinutesAsClock } from '../engines/dispatchExportEngine';
import type {
  CustomStopDeltaInfo,
  CustomStopInput,
  DeliveryStop,
  FleetSimulationState,
  GeofenceEvent,
  LanguageCode,
  LatLng,
  Point2D,
  VehicleTelemetryState,
} from '../engines/types';
import type { Translations } from '../i18n/translations';
import { AddStopPopover } from './AddStopPopover';
import {
  CrosshairIcon,
  LayersIcon,
  MapPinPlusIcon,
  MinusIcon,
  PlusIcon,
  RadarIcon,
  XIcon,
} from './Icons';

const GeofenceEditorCard = lazy(() => import('./GeofenceEditorCard'));

const MAP_W = 840;
const MAP_H = 840;
const MAP_PAD = 32;

interface CorridorVectorMapProps {
  state: FleetSimulationState;
  displayVehicles: Readonly<Record<string, VehicleTelemetryState>>;
  displayGeofenceLog: readonly GeofenceEvent[];
  t: Translations;
  lang: LanguageCode;
  nightMap: boolean;
  selectedVehicleId: string | null;
  showBaselineGhost: boolean;
  onToggleBaselineGhost: () => void;
  onSelectVehicle: (vehicleId: string) => void;
  onAddCustomStop: (input: CustomStopInput) => void;
  onChangeGeofenceRadius: (geofenceId: string, radiusKm: number) => void;
  lastCustomStopDelta: CustomStopDeltaInfo | null;
  onDismissDelta: () => void;
}

function pointsToSvgPath(pts: readonly Point2D[], closed = false): string {
  if (pts.length === 0) return '';
  const cmds = pts.map(
    (p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`,
  );
  return closed ? `${cmds.join(' ')} Z` : cmds.join(' ');
}

function clientToWorldSvg(
  svg: SVGSVGElement,
  clientX: number,
  clientY: number,
  zoom: number,
  pan: Point2D,
): Point2D {
  let relX = MAP_W / 2;
  let relY = MAP_H / 2;
  let usedCtm = false;
  try {
    const ctm = svg.getScreenCTM();
    if (ctm) {
      const pt = svg.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const svgPt = pt.matrixTransform(ctm.inverse());
      if (Number.isFinite(svgPt.x) && Number.isFinite(svgPt.y)) {
        relX = svgPt.x;
        relY = svgPt.y;
        usedCtm = true;
      }
    }
  } catch {
    usedCtm = false;
  }
  if (!usedCtm) {
    const rect = svg.getBoundingClientRect();
    const scale = Math.min(rect.width / MAP_W, rect.height / MAP_H);
    const drawnW = MAP_W * scale;
    const drawnH = MAP_H * scale;
    const offX = rect.left + (rect.width - drawnW) / 2;
    const offY = rect.top + (rect.height - drawnH) / 2;
    relX = (clientX - offX) / Math.max(1e-6, scale);
    relY = (clientY - offY) / Math.max(1e-6, scale);
  }
  return {
    x: (relX - MAP_W / 2 - pan.x) / zoom + MAP_W / 2,
    y: (relY - MAP_H / 2 - pan.y) / zoom + MAP_H / 2,
  };
}

export const CorridorVectorMap: React.FC<CorridorVectorMapProps> = ({
  state,
  displayVehicles,
  displayGeofenceLog,
  t,
  lang,
  nightMap,
  selectedVehicleId,
  showBaselineGhost,
  onToggleBaselineGhost,
  onSelectVehicle,
  onAddCustomStop,
  onChangeGeofenceRadius,
  lastCustomStopDelta,
  onDismissDelta,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<Point2D>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const onReset = () => {
      setZoom(1);
      setPan({ x: 0, y: 0 });
    };
    window.addEventListener('fleetpulse:reset-camera', onReset);
    return () => window.removeEventListener('fleetpulse:reset-camera', onReset);
  }, []);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(
    null,
  );

  const [showGeofences, setShowGeofences] = useState(true);
  const [showStopLabels, setShowStopLabels] = useState(true);
  const [showTraffic, setShowTraffic] = useState(true);
  const [cursorCoord, setCursorCoord] = useState<LatLng>(state.depot.position);
  const [addStopMode, setAddStopMode] = useState(false);
  const [draftStopCoord, setDraftStopCoord] = useState<LatLng | null>(null);
  const [editingGeofenceId, setEditingGeofenceId] = useState<string | null>(null);
  const [inspectedStop, setInspectedStop] = useState<{
    stop: DeliveryStop;
    vehiclePlate: string;
    sequence: number;
    arrivalMin: number;
    onTime: boolean;
  } | null>(null);

  const project = useMemo(
    () => (coord: LatLng) =>
      projectLatLngToSvg(coord, CORRIDOR_BOUNDS, MAP_W, MAP_H, MAP_PAD),
    [],
  );

  const activeSolution = getActiveSolution(state);
  const specMap = useMemo(
    () => new Map(state.vehicleSpecs.map((s) => [s.id, s])),
    [state.vehicleSpecs],
  );

  // Precompute static cartography paths
  const staticCarto = useMemo(() => {
    const zones = CARTO_ZONES.map((z) => ({
      ...z,
      d: pointsToSvgPath(z.vertices.map(project), true),
    }));
    const rivers = CARTO_RIVERS.map((r) => ({
      ...r,
      d: pointsToSvgPath(r.points.map(project)),
    }));
    const roads = CARTO_ROADS.map((road) => {
      const pts = road.points.map(project);
      const midPt = pts[Math.floor(pts.length / 2)] ?? pts[0];
      return {
        ...road,
        d: pointsToSvgPath(pts),
        shieldPt: midPt,
      };
    });
    const labels = MAP_REGION_LABELS.map((lbl) => ({
      ...lbl,
      pt: project(lbl.position),
    }));
    const depotPt = project(state.depot.position);
    const fiveKmPx = kmToSvgRadius(5, CORRIDOR_BOUNDS, MAP_W, MAP_H, MAP_PAD);
    return { zones, rivers, roads, labels, depotPt, fiveKmPx };
  }, [project, state.depot.position]);

  // Draw crisp cartographic lat/lng graticule on HTML5 Canvas underlay
  useEffect(() => {
    const canvas = canvasRef.current;
    const host = containerRef.current;
    if (!canvas || !host) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = host.getBoundingClientRect();
    const cw = Math.max(1, Math.floor(rect.width));
    const ch = Math.max(1, Math.floor(rect.height));

    canvas.width = cw * dpr;
    canvas.height = ch * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, cw, ch);

    // Subtle cartographic dot-grid & coordinate lines
    const gridSpacing = Math.max(28, 48 * zoom);
    const offsetX = ((pan.x % gridSpacing) + gridSpacing) % gridSpacing;
    const offsetY = ((pan.y % gridSpacing) + gridSpacing) % gridSpacing;

    ctx.strokeStyle = nightMap
      ? 'rgba(148, 163, 184, 0.08)'
      : 'rgba(100, 116, 139, 0.10)';
    ctx.lineWidth = 1;

    ctx.beginPath();
    for (let x = offsetX; x < cw; x += gridSpacing) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, ch);
    }
    for (let y = offsetY; y < ch; y += gridSpacing) {
      ctx.moveTo(0, y);
      ctx.lineTo(cw, y);
    }
    ctx.stroke();

    // Subtle registration crosshairs every 2 grid cells
    ctx.strokeStyle = nightMap
      ? 'rgba(45, 212, 191, 0.14)'
      : 'rgba(13, 148, 136, 0.15)';
    for (let x = offsetX; x < cw; x += gridSpacing * 2) {
      for (let y = offsetY; y < ch; y += gridSpacing * 2) {
        ctx.beginPath();
        ctx.moveTo(x - 3, y);
        ctx.lineTo(x + 3, y);
        ctx.moveTo(x, y - 3);
        ctx.lineTo(x, y + 3);
        ctx.stroke();
      }
    }
    ctx.restore();
  }, [zoom, pan, nightMap]);

  const handleZoomBy = (delta: number) => {
    setZoom((prev) => Number(Math.min(2.6, Math.max(0.85, prev + delta)).toFixed(2)));
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as Element;

    if (addStopMode && svgRef.current) {
      // Only ignore clicks on floating HTML buttons/popovers, allow clicking anywhere on the map SVG
      if (
        target.closest('button') ||
        target.closest('[data-testid="add-stop-popover"]') ||
        target.closest('[data-testid="geofence-editor-card"]') ||
        target.closest('[data-testid="stop-inspector-card"]')
      ) {
        return;
      }

      const worldPt = clientToWorldSvg(svgRef.current, e.clientX, e.clientY, zoom, pan);
      const rawCoord = unprojectSvgToLatLng(
        worldPt,
        CORRIDOR_BOUNDS,
        MAP_W,
        MAP_H,
        MAP_PAD,
      );
      const clampedCoord: LatLng = {
        lat: Number(
          Math.min(
            CORRIDOR_BOUNDS.maxLat - 0.004,
            Math.max(CORRIDOR_BOUNDS.minLat + 0.004, rawCoord.lat),
          ).toFixed(5),
        ),
        lng: Number(
          Math.min(
            CORRIDOR_BOUNDS.maxLng - 0.004,
            Math.max(CORRIDOR_BOUNDS.minLng + 0.004, rawCoord.lng),
          ).toFixed(5),
        ),
      };
      setDraftStopCoord(clampedCoord);
      setInspectedStop(null);
      setEditingGeofenceId(null);
      return;
    }

    // Ignore clicks on buttons or interactive SVG elements when panning
    if (target.closest('button') || target.closest('[data-interactive="true"]')) {
      return;
    }

    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (svgRef.current) {
      const worldPt = clientToWorldSvg(svgRef.current, e.clientX, e.clientY, zoom, pan);
      const coord = unprojectSvgToLatLng(
        worldPt,
        CORRIDOR_BOUNDS,
        MAP_W,
        MAP_H,
        MAP_PAD,
      );
      setCursorCoord(coord);
    }

    if (isDragging && dragStartRef.current) {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      setPan({
        x: Math.max(-420, Math.min(420, dragStartRef.current.panX + dx)),
        y: Math.max(-320, Math.min(320, dragStartRef.current.panY + dy)),
      });
    }
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!(e.ctrlKey || e.metaKey || e.altKey)) return;
    handleZoomBy(e.deltaY < 0 ? 0.15 : -0.15);
  };

  // Theme palette tokens (Samsara x Mapbox Daylight Cartography vs Nautical Night)
  const palette = nightMap
    ? {
        canvasBg: '#0C1829',
        urbanFill: '#122238',
        industrialFill: '#162942',
        portFill: '#142A47',
        greenFill: '#0F2A2A',
        zoneStroke: '#1E3A5F',
        riverBank: '#153454',
        riverFill: '#071324',
        roadCase: '#1E293B',
        roadFill: '#293B54',
        arterialFill: '#22324A',
        shieldBg: '#0F172A',
        shieldBorder: '#334155',
        shieldText: '#CBD5E1',
        regionPrimary: '#94A3B8',
        regionSecondary: '#64748B',
        routeHalo: '#0C1829',
        floatCard: 'bg-[#0F172A]/95 border-[#1E293B] text-[#F8FAFC]',
      }
    : {
        canvasBg: '#EEF3F8',
        urbanFill: '#E3ECF5',
        industrialFill: '#E6EEF5',
        portFill: '#DCE8F5',
        greenFill: '#D9EDE5',
        zoneStroke: '#CFDCEB',
        riverBank: '#A5C8EA',
        riverFill: '#CBE1F5',
        roadCase: '#CBD5E1',
        roadFill: '#FFFFFF',
        arterialFill: '#F8FAFC',
        shieldBg: '#FFFFFF',
        shieldBorder: '#CBD5E1',
        shieldText: '#475569',
        regionPrimary: '#64748B',
        regionSecondary: '#94A3B8',
        routeHalo: '#FFFFFF',
        floatCard: 'bg-[#FFFFFF]/95 border-[#E2E8F0] text-[#0F172A]',
      };

  const isOptimized = state.activeRouteView === 'OPTIMIZED';

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onWheel={handleWheel}
      data-testid="corridor-vector-map"
      className={`relative w-full h-full overflow-hidden select-none ${
        addStopMode
          ? 'cursor-crosshair'
          : isDragging
            ? 'cursor-grabbing'
            : 'cursor-grab'
      }`}
      style={{ backgroundColor: palette.canvasBg }}
    >
      {/* HTML5 Canvas Cartographic Graticule Layer */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Interactive SVG Vector Map */}
      <svg
        ref={svgRef}
        viewBox={`0 0 ${MAP_W} ${MAP_H}`}
        preserveAspectRatio="xMidYMid meet"
        className="relative w-full h-full block"
      >
        <defs>
          <pattern
            id="fp-hazard-stripes"
            width="10"
            height="10"
            patternTransform="rotate(45 0 0)"
            patternUnits="userSpaceOnUse"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="10"
              stroke="#D97706"
              strokeWidth="3"
              strokeOpacity="0.28"
            />
          </pattern>
        </defs>

        <g
          transform={`translate(${MAP_W / 2 + pan.x}, ${MAP_H / 2 + pan.y}) scale(${zoom}) translate(${-MAP_W / 2}, ${-MAP_H / 2})`}
        >
          {/* 1. Cartographic Urban / Industrial / Port Polygons */}
          <g>
            {staticCarto.zones.map((zone) => {
              const fill =
                zone.kind === 'GREEN'
                  ? palette.greenFill
                  : zone.kind === 'PORT'
                    ? palette.portFill
                    : zone.kind === 'INDUSTRIAL'
                      ? palette.industrialFill
                      : palette.urbanFill;
              return (
                <path
                  key={zone.id}
                  d={zone.d}
                  fill={fill}
                  stroke={palette.zoneStroke}
                  strokeWidth={1}
                />
              );
            })}
          </g>

          {/* 2. Saigon River, Dong Nai River & Canals */}
          <g>
            {staticCarto.rivers.map((river) => (
              <g key={river.id}>
                <path
                  d={river.d}
                  fill="none"
                  stroke={palette.riverBank}
                  strokeWidth={river.widthPx + 3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={river.d}
                  fill="none"
                  stroke={palette.riverFill}
                  strokeWidth={river.widthPx}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            ))}
          </g>

          {/* 3. Freight Expressways & Arterial Road Network */}
          <g>
            {staticCarto.roads.map((road) => (
              <g key={road.id}>
                <path
                  d={road.d}
                  fill="none"
                  stroke={palette.roadCase}
                  strokeWidth={road.tier === 'EXPRESSWAY' ? 7.5 : 5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={road.d}
                  fill="none"
                  stroke={
                    road.tier === 'EXPRESSWAY'
                      ? palette.roadFill
                      : palette.arterialFill
                  }
                  strokeWidth={road.tier === 'EXPRESSWAY' ? 4.8 : 3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Highway Shield Pill */}
                <g transform={`translate(${road.shieldPt.x}, ${road.shieldPt.y})`}>
                  <rect
                    x={-17}
                    y={-8}
                    width={34}
                    height={16}
                    rx={4}
                    fill={palette.shieldBg}
                    stroke={palette.shieldBorder}
                    strokeWidth={0.9}
                  />
                  <text
                    x={0}
                    y={3}
                    textAnchor="middle"
                    fontSize={7.8}
                    fontWeight={700}
                    className="font-mono-tech"
                    fill={palette.shieldText}
                  >
                    {road.shield}
                  </text>
                </g>
              </g>
            ))}
          </g>

          {/* 4. Cartographic Region Labels */}
          <g className="pointer-events-none">
            {staticCarto.labels.map((lbl) => (
              <text
                key={lbl.id}
                x={lbl.pt.x}
                y={lbl.pt.y}
                textAnchor="middle"
                fontSize={lbl.tier === 'PRIMARY' ? 11 : 9.5}
                fontWeight={lbl.tier === 'PRIMARY' ? 800 : 600}
                letterSpacing={lbl.tier === 'PRIMARY' ? '0.14em' : '0.04em'}
                fill={
                  lbl.tier === 'PRIMARY'
                    ? palette.regionPrimary
                    : palette.regionSecondary
                }
              >
                {lang === 'vi' ? lbl.nameVi : lbl.name}
              </text>
            ))}
          </g>

          {/* 5. Geofence Perimeters (Circles & District 1 CBD Polygon) */}
          {showGeofences && (
            <g>
              {state.geofences.map((zone) => {
                const isEditing = editingGeofenceId === zone.id;
                const handleGeofenceClick = (e: React.MouseEvent) => {
                  if (addStopMode) return;
                  e.stopPropagation();
                  setEditingGeofenceId(zone.id);
                  setInspectedStop(null);
                };

                if (zone.geometry.type === 'CIRCLE') {
                  const centerPt = project(zone.geometry.center);
                  const radPx = kmToSvgRadius(
                    zone.geometry.radiusKm,
                    CORRIDOR_BOUNDS,
                    MAP_W,
                    MAP_H,
                    MAP_PAD,
                  );
                  return (
                    <g
                      key={zone.id}
                      data-interactive={addStopMode ? undefined : 'true'}
                      data-testid={`map-geofence-${zone.id}`}
                      data-radius-km={zone.geometry.radiusKm.toFixed(1)}
                      onClick={handleGeofenceClick}
                      className={addStopMode ? undefined : 'cursor-pointer'}
                    >
                      <circle
                        cx={centerPt.x}
                        cy={centerPt.y}
                        r={radPx}
                        fill={zone.color}
                        fillOpacity={isEditing ? 0.18 : nightMap ? 0.1 : 0.06}
                        stroke={zone.color}
                        strokeWidth={isEditing ? 2.4 : 1.3}
                        strokeDasharray="5 4"
                        strokeOpacity={isEditing ? 0.95 : 0.75}
                      />
                      <text
                        x={centerPt.x}
                        y={centerPt.y - radPx - 5}
                        textAnchor="middle"
                        fontSize={8.5}
                        fontWeight={700}
                        className="font-mono-tech"
                        fill={zone.color}
                      >
                        {zone.code} · {zone.geometry.radiusKm.toFixed(1)}km
                      </text>
                    </g>
                  );
                }

                const pts = zone.geometry.vertices.map(project);
                const d = pointsToSvgPath(pts, true);
                const topPt = pts[0];
                return (
                  <g
                    key={zone.id}
                    data-interactive={addStopMode ? undefined : 'true'}
                    data-testid={`map-geofence-${zone.id}`}
                    data-radius-km={(zone.currentRadiusKm ?? 1.8).toFixed(1)}
                    onClick={handleGeofenceClick}
                    className={addStopMode ? undefined : 'cursor-pointer'}
                  >
                    <path
                      d={d}
                      fill={zone.color}
                      fillOpacity={isEditing ? 0.18 : nightMap ? 0.1 : 0.07}
                      stroke={zone.color}
                      strokeWidth={isEditing ? 2.4 : 1.4}
                      strokeDasharray="6 4"
                      strokeOpacity={isEditing ? 0.95 : 0.8}
                    />
                    <text
                      x={topPt.x + 4}
                      y={topPt.y - 5}
                      fontSize={8.5}
                      fontWeight={700}
                      className="font-mono-tech"
                      fill={zone.color}
                    >
                      {zone.code}
                    </text>
                  </g>
                );
              })}
            </g>
          )}

          {/* 6. Active Traffic Incident Zone (Thu Thiem Tunnel Congestion) */}
          {showTraffic &&
            state.incidents
              .filter((inc) => inc.active)
              .map((inc) => {
                const pt = project(inc.center);
                const radPx = kmToSvgRadius(
                  inc.radiusKm,
                  CORRIDOR_BOUNDS,
                  MAP_W,
                  MAP_H,
                  MAP_PAD,
                );
                return (
                  <g key={inc.id} data-testid={`map-incident-${inc.id}`}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={radPx}
                      fill="url(#fp-hazard-stripes)"
                      stroke="#D97706"
                      strokeWidth={2}
                      strokeDasharray="6 3"
                    />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={14}
                      fill="#D97706"
                      fillOpacity={0.3}
                      className="fp-pulse-ring"
                    />
                    <g transform={`translate(${pt.x}, ${pt.y - radPx - 12})`}>
                      <rect
                        x={-72}
                        y={-11}
                        width={144}
                        height={20}
                        rx={6}
                        fill="#D97706"
                      />
                      <text
                        x={0}
                        y={2.5}
                        textAnchor="middle"
                        fontSize={8.5}
                        fontWeight={800}
                        className="font-mono-tech"
                        fill="#FFFFFF"
                      >
                        -74% SPD · {inc.code}
                      </text>
                    </g>
                  </g>
                );
              })}

          {/* 7. Optional Baseline FIFO Ghost Comparison Overlay (Before vs After Diff) */}
          {showBaselineGhost && isOptimized && (
            <g data-testid="baseline-ghost-layer">
              {state.baselineSolution.routes.map((route) => {
                if (route.stops.length === 0) return null;
                if (selectedVehicleId && selectedVehicleId !== route.vehicleId) {
                  return null;
                }
                const d = pointsToSvgPath(route.polyline.map(project));
                return (
                  <path
                    key={`ghost-${route.vehicleId}`}
                    d={d}
                    fill="none"
                    stroke="#DC2626"
                    strokeWidth={1.6}
                    strokeOpacity={selectedVehicleId ? 0.45 : 0.24}
                    strokeDasharray="6 5"
                  />
                );
              })}
            </g>
          )}

          {/* 8. Active Fleet Route Polylines */}
          <g data-testid="active-routes-layer">
            {activeSolution.routes.map((route) => {
              if (route.stops.length === 0) return null;
              const spec = specMap.get(route.vehicleId);
              if (!spec) return null;

              const isSelected = selectedVehicleId === route.vehicleId;
              const dimmed = selectedVehicleId !== null && !isSelected;
              const d = pointsToSvgPath(route.polyline.map(project));
              const strokeColor = isOptimized ? spec.routeColor : '#64748B';

              return (
                <g
                  key={`route-${route.vehicleId}`}
                  data-interactive={addStopMode ? undefined : 'true'}
                  onClick={() => {
                    if (addStopMode) return;
                    onSelectVehicle(route.vehicleId);
                  }}
                  className={addStopMode ? undefined : 'cursor-pointer'}
                >
                  {/* Contrast halo */}
                  <path
                    d={d}
                    fill="none"
                    stroke={palette.routeHalo}
                    strokeWidth={isSelected ? 7.5 : 4.8}
                    strokeOpacity={dimmed ? 0.25 : 0.85}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Primary route polyline */}
                  <path
                    d={d}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth={isSelected ? 4 : 2.5}
                    strokeOpacity={dimmed ? 0.3 : 0.92}
                    strokeDasharray={isOptimized ? undefined : '7 5'}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Animated flow highlight for selected vehicle */}
                  {isSelected && (
                    <path
                      d={d}
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth={1.8}
                      strokeOpacity={0.85}
                      strokeDasharray="5 13"
                      className="fp-route-flow"
                    />
                  )}
                </g>
              );
            })}
          </g>

          {/* 9. Delivery Stop Markers */}
          <g>
            {activeSolution.routes.map((route) => {
              const spec = specMap.get(route.vehicleId);
              const live = displayVehicles[route.vehicleId];
              if (!spec || !live) return null;

              const isSelected = selectedVehicleId === route.vehicleId;
              const dimmed = selectedVehicleId !== null && !isSelected;

              return route.stops.map((stop, idx) => {
                const pt = project(stop.position);
                const completed = live.completedStopIds.includes(stop.id);
                const etaEntry = route.etaEntries[idx];
                const isRush = stop.priority === 'RUSH';
                const pinFill = isRush
                  ? '#DC2626'
                  : completed
                    ? '#0D9488'
                    : isOptimized
                      ? spec.routeColor
                      : '#475569';

                return (
                  <g
                    key={stop.id}
                    transform={`translate(${pt.x}, ${pt.y})`}
                    opacity={dimmed ? 0.35 : 1}
                    data-interactive="true"
                    data-testid={`map-stop-${stop.id}`}
                    className="cursor-pointer"
                    onClick={(e) => {
                      if (addStopMode) return;
                      e.stopPropagation();
                      onSelectVehicle(route.vehicleId);
                      setInspectedStop({
                        stop,
                        vehiclePlate: spec.plate,
                        sequence: idx + 1,
                        arrivalMin: etaEntry?.arrivalMin ?? stop.timeWindowStartMin,
                        onTime: etaEntry?.onTime ?? true,
                      });
                    }}
                  >
                    {isRush && (
                      <circle
                        r={15}
                        fill="#DC2626"
                        fillOpacity={0.28}
                        className="fp-pulse-ring"
                      />
                    )}
                    <circle
                      r={isSelected || isRush ? 9.5 : 7.5}
                      fill={pinFill}
                      stroke="#FFFFFF"
                      strokeWidth={2}
                    />
                    <text
                      x={0}
                      y={3}
                      textAnchor="middle"
                      fontSize={isSelected || isRush ? 8.5 : 7.5}
                      fontWeight={800}
                      className="font-mono-tech"
                      fill="#FFFFFF"
                    >
                      {idx + 1}
                    </text>

                    {showStopLabels && (isSelected || isRush) && (
                      <g transform="translate(12, -4)">
                        <rect
                          x={0}
                          y={-9}
                          width={Math.min(148, stop.code.length * 6.5 + 16)}
                          height={17}
                          rx={4}
                          fill={nightMap ? '#0F172A' : '#FFFFFF'}
                          fillOpacity={0.94}
                          stroke={pinFill}
                          strokeWidth={1}
                        />
                        <text
                          x={6}
                          y={2.5}
                          fontSize={8}
                          fontWeight={700}
                          className="font-mono-tech"
                          fill={nightMap ? '#F8FAFC' : '#0F172A'}
                        >
                          {stop.code}
                        </text>
                      </g>
                    )}
                  </g>
                );
              });
            })}
          </g>

          {/* 10. Song Than Cold-Hub Central Depot */}
          <g
            transform={`translate(${staticCarto.depotPt.x}, ${staticCarto.depotPt.y})`}
            data-testid="map-depot-marker"
          >
            <polygon
              points="0,-16 11,-11 16,0 11,11 0,16 -11,11 -16,0 -11,-11"
              fill="#0F172A"
              stroke="#0D9488"
              strokeWidth={2.5}
            />
            <rect x={-5} y={-5} width={10} height={10} rx={2} fill="#0D9488" />
            <g transform="translate(0, -24)">
              <rect
                x={-68}
                y={-11}
                width={136}
                height={19}
                rx={5}
                fill="#0F172A"
                stroke="#0D9488"
                strokeWidth={1}
              />
              <text
                x={0}
                y={1.5}
                textAnchor="middle"
                fontSize={8.5}
                fontWeight={800}
                className="font-mono-tech"
                fill="#FFFFFF"
              >
                {state.depot.code} · DEPOT
              </text>
            </g>
          </g>

          {/* 11. Animated Directional Fleet Vehicles */}
          <g>
            {state.vehicleSpecs.map((spec) => {
              const live = displayVehicles[spec.id];
              if (!live) return null;
              const pt = project(live.position);
              const isSelected = selectedVehicleId === spec.id;
              const isBreach = live.thermalStatus === 'BREACH';
              const isDelayed = live.status === 'DELAYED';
              const isServicing = live.status === 'SERVICING';

              const bodyFill = isBreach
                ? '#DC2626'
                : isDelayed
                  ? '#D97706'
                  : isServicing
                    ? '#0D9488'
                    : '#1D4ED8';

              return (
                <g
                  key={spec.id}
                  transform={`translate(${pt.x}, ${pt.y})`}
                  data-interactive="true"
                  data-testid={`map-truck-${spec.id}`}
                  data-lat={live.position.lat.toFixed(5)}
                  data-lng={live.position.lng.toFixed(5)}
                  className="cursor-pointer"
                  onClick={(e) => {
                    if (addStopMode) return;
                    e.stopPropagation();
                    onSelectVehicle(spec.id);
                  }}
                >
                  {/* Breach or Selected Halo */}
                  {(isBreach || isSelected) && (
                    <circle
                      r={isBreach ? 19 : 16}
                      fill={isBreach ? '#DC2626' : '#1D4ED8'}
                      fillOpacity={0.26}
                      className="fp-pulse-ring"
                    />
                  )}

                  {/* Outer crisp white ring */}
                  <circle
                    r={isSelected ? 13 : 11}
                    fill={bodyFill}
                    stroke="#FFFFFF"
                    strokeWidth={2.5}
                  />

                  {/* Directional Heading Arrow rotated to real bearingDeg */}
                  <g transform={`rotate(${live.bearingDeg})`}>
                    <polygon
                      points="0,-6.5 4.8,5 0,2.5 -4.8,5"
                      fill="#FFFFFF"
                    />
                  </g>

                  {/* Compact Plate & Temp Telemetry Tag */}
                  <g transform="translate(14, -10)">
                    <rect
                      x={0}
                      y={-8}
                      width={isBreach || isSelected ? 108 : 66}
                      height={17}
                      rx={4}
                      fill={isBreach ? '#DC2626' : nightMap ? '#0F172A' : '#FFFFFF'}
                      fillOpacity={0.95}
                      stroke={isBreach ? '#991B1B' : bodyFill}
                      strokeWidth={1.1}
                    />
                    <text
                      x={5}
                      y={3}
                      fontSize={8}
                      fontWeight={700}
                      className="font-mono-tech"
                      fill={isBreach ? '#FFFFFF' : nightMap ? '#F8FAFC' : '#0F172A'}
                    >
                      {spec.plate}
                      {isBreach || isSelected
                        ? ` · ${live.currentTempC.toFixed(1)}°C`
                        : ''}
                    </text>
                  </g>
                </g>
              );
            })}
          </g>

          {/* 12. Draft Pin Preview when dropping new custom stop on map */}
          {draftStopCoord && (
            <g
              transform={`translate(${project(draftStopCoord).x}, ${project(draftStopCoord).y})`}
              data-testid="draft-stop-pin"
            >
              <circle
                r={18}
                fill="#0D9488"
                fillOpacity={0.25}
                className="fp-pulse-ring"
              />
              <circle
                r={9}
                fill="#0D9488"
                stroke="#FFFFFF"
                strokeWidth={2.5}
              />
              <text
                x={0}
                y={3.2}
                textAnchor="middle"
                fontSize={10}
                fontWeight={800}
                fill="#FFFFFF"
              >
                +
              </text>
            </g>
          )}
        </g>
      </svg>

      {/* Floating Top-Left Layer Controls */}
      <div
        data-interactive="true"
        className={`absolute top-3 left-3 flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl border shadow-sm backdrop-blur-xs max-w-[calc(100%-64px)] ${palette.floatCard}`}
      >
        <span className="hidden sm:inline-flex items-center gap-1 px-1.5 text-[10px] font-bold uppercase tracking-wider opacity-70">
          <LayersIcon className="w-3.5 h-3.5" />
        </span>

        {/* v2.0 Add Stop on Map Mode Toggle */}
        <button
          type="button"
          onClick={() => {
            setAddStopMode((prev) => {
              const next = !prev;
              if (!next) setDraftStopCoord(null);
              else setEditingGeofenceId(null);
              return next;
            });
          }}
          data-testid="toggle-add-stop-mode-btn"
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
            addStopMode
              ? 'bg-[#0D9488] border-[#0D9488] text-white ring-2 ring-[#0D9488]/30'
              : nightMap
                ? 'bg-[#162234] border-[#334155] text-[#5EEAD4] hover:border-[#0D9488]'
                : 'bg-[#F0FDFA] border-[#99F6E4] text-[#0F766E] hover:bg-[#CCFBF1]'
          }`}
        >
          <MapPinPlusIcon className="w-3.5 h-3.5 shrink-0" />
          <span>{t.addStopOnMap}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowGeofences((v) => !v)}
          className={`px-2 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
            showGeofences
              ? 'bg-[#0D9488] border-[#0D9488] text-white'
              : 'border-transparent opacity-70 hover:opacity-100'
          }`}
        >
          {t.layerGeofences}
        </button>

        <button
          type="button"
          onClick={() => {
            setShowGeofences(true);
            setAddStopMode(false);
            setDraftStopCoord(null);
            setEditingGeofenceId((prev) =>
              prev ? null : (state.geofences[1]?.id ?? state.geofences[0]?.id ?? null),
            );
          }}
          data-testid="open-geofence-editor-btn"
          title={t.geofenceEditorTitle}
          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
            editingGeofenceId
              ? 'bg-[#0284C7] border-[#0284C7] text-white'
              : 'border-transparent opacity-80 hover:opacity-100'
          }`}
        >
          <RadarIcon className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Radius</span>
        </button>

        <button
          type="button"
          onClick={onToggleBaselineGhost}
          data-testid="toggle-diff-overlay-btn"
          className={`px-2 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
            showBaselineGhost
              ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
              : 'border-transparent opacity-70 hover:opacity-100'
          }`}
        >
          {t.layerDiff}
        </button>

        <button
          type="button"
          onClick={() => setShowStopLabels((v) => !v)}
          className={`hidden md:inline-flex px-2 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
            showStopLabels
              ? 'bg-[#0F172A] border-[#0F172A] text-white'
              : 'border-transparent opacity-70 hover:opacity-100'
          }`}
        >
          {t.layerLabels}
        </button>

        <button
          type="button"
          onClick={() => setShowTraffic((v) => !v)}
          className={`hidden md:inline-flex px-2 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
            showTraffic
              ? 'bg-[#D97706] border-[#D97706] text-white'
              : 'border-transparent opacity-70 hover:opacity-100'
          }`}
        >
          {t.layerTraffic}
        </button>
      </div>

      {/* Add-Stop Mode Instruction Pill */}
      {addStopMode && !draftStopCoord && (
        <div
          data-testid="add-stop-hint-banner"
          className="absolute top-16 left-3 z-20 px-3 py-1.5 rounded-lg bg-[#0D9488] text-white text-[11px] font-bold shadow-md flex items-center gap-2 pointer-events-none"
        >
          <MapPinPlusIcon className="w-3.5 h-3.5 shrink-0" />
          <span>{t.addStopHint}</span>
        </div>
      )}

      {/* Custom Stop CVRP Re-Optimization Delta Toast */}
      {lastCustomStopDelta && !draftStopCoord && (
        <div
          data-testid="custom-stop-delta-banner"
          data-interactive="true"
          className={`absolute top-16 left-3 z-20 px-3 py-2 rounded-xl border shadow-lg text-[11px] flex items-center gap-2.5 max-w-[calc(100%-64px)] ${palette.floatCard}`}
        >
          <span className="font-mono-tech text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[#0D9488] text-white shrink-0">
            {lastCustomStopDelta.stopCode}
          </span>
          <div className="min-w-0 font-mono-tech">
            <span className="font-bold">
              {lastCustomStopDelta.assignedVehiclePlate ?? 'Unassigned'}
            </span>
            <span className="mx-1.5 opacity-40">·</span>
            <span className="font-extrabold text-[#1D4ED8]" data-testid="custom-stop-km-delta">
              {lastCustomStopDelta.kmDelta >= 0 ? '+' : ''}
              {lastCustomStopDelta.kmDelta.toFixed(1)} km
            </span>
            <span className="mx-1.5 opacity-40">·</span>
            <span className="text-[#0D9488] font-bold">
              {lastCustomStopDelta.solveTimeMs.toFixed(2)}ms
            </span>
          </div>
          <button
            type="button"
            onClick={onDismissDelta}
            aria-label={t.closePreview}
            className="p-0.5 rounded hover:bg-black/10 cursor-pointer shrink-0"
          >
            <XIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Inline Popover for Dropping New Delivery Stop */}
      {draftStopCoord && (
        <AddStopPopover
          position={draftStopCoord}
          nightMap={nightMap}
          t={t}
          onConfirm={(input) => {
            onAddCustomStop(input);
            setDraftStopCoord(null);
            setAddStopMode(false);
          }}
          onCancel={() => setDraftStopCoord(null)}
        />
      )}

      {/* Lazy-Loaded Geofence Radius Editor & Live Entry/Exit Log */}
      {editingGeofenceId && (
        <Suspense fallback={null}>
          <GeofenceEditorCard
            geofences={state.geofences}
            selectedGeofenceId={editingGeofenceId}
            vehicles={displayVehicles}
            geofenceLog={displayGeofenceLog}
            dispatchStartMin={state.dispatchStartMin}
            lang={lang}
            nightMap={nightMap}
            t={t}
            onSelectGeofence={(gid) => setEditingGeofenceId(gid)}
            onChangeRadius={onChangeGeofenceRadius}
            onClose={() => setEditingGeofenceId(null)}
          />
        </Suspense>
      )}

      {/* Floating Top-Right Zoom Controls */}
      <div
        className={`absolute top-3 right-3 flex flex-col rounded-xl border shadow-sm overflow-hidden ${palette.floatCard}`}
      >
        <button
          type="button"
          onClick={() => handleZoomBy(0.2)}
          aria-label={t.zoomIn}
          title={t.zoomIn}
          className="p-2 hover:bg-black/5 transition-colors cursor-pointer"
        >
          <PlusIcon className="w-4 h-4" />
        </button>
        <div className="px-1.5 py-0.5 text-center font-mono-tech text-[10px] font-bold border-y border-current/10">
          {Math.round(zoom * 100)}%
        </div>
        <button
          type="button"
          onClick={() => handleZoomBy(-0.2)}
          aria-label={t.zoomOut}
          title={t.zoomOut}
          className="p-2 hover:bg-black/5 transition-colors cursor-pointer"
        >
          <MinusIcon className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleResetView}
          aria-label={t.resetView}
          title={t.resetView}
          className="p-2 border-t border-current/10 hover:bg-black/5 transition-colors cursor-pointer"
        >
          <CrosshairIcon className="w-4 h-4" />
        </button>
      </div>

      {/* Floating Stop Inspection Popover */}
      {inspectedStop && (
        <div
          className={`absolute bottom-14 left-3 z-20 w-72 p-3 rounded-xl border shadow-lg ${palette.floatCard}`}
          data-testid="stop-inspector-card"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-mono-tech text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#1D4ED8] text-white">
                  #{inspectedStop.sequence} · {inspectedStop.stop.code}
                </span>
                <span className="font-mono-tech text-[10px] font-semibold opacity-75">
                  {inspectedStop.vehiclePlate}
                </span>
              </div>
              <h3 className="text-xs font-bold mt-1 leading-snug">
                {lang === 'vi'
                  ? inspectedStop.stop.customerNameVi
                  : inspectedStop.stop.customerName}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setInspectedStop(null)}
              aria-label="Close stop details"
              className="p-1 rounded hover:bg-black/5 cursor-pointer"
            >
              <XIcon className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-[11px] opacity-75 mt-1">
            {lang === 'vi'
              ? inspectedStop.stop.cargoSummaryVi
              : inspectedStop.stop.cargoSummary}
          </p>
          <div className="grid grid-cols-3 gap-1.5 mt-2 pt-2 border-t border-current/10 font-mono-tech text-[10px]">
            <div>
              <div className="opacity-60">{t.weightLoad}</div>
              <div className="font-bold">{inspectedStop.stop.weightKg} kg</div>
            </div>
            <div>
              <div className="opacity-60">{t.etaLabel}</div>
              <div className="font-bold">
                {formatMinutesAsClock(inspectedStop.arrivalMin)}
              </div>
            </div>
            <div>
              <div className="opacity-60">SLA</div>
              <div
                className={`font-bold ${
                  inspectedStop.onTime ? 'text-[#0D9488]' : 'text-[#DC2626]'
                }`}
              >
                {inspectedStop.onTime ? t.onTimeBadge : t.lateBadge}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom-Left Scale Bar + Live WGS84 Coordinate Readout */}
      <div
        className={`absolute bottom-3 left-3 flex items-center gap-3 px-2.5 py-1.5 rounded-lg border text-[10px] font-mono-tech shadow-xs ${palette.floatCard}`}
      >
        <div className="flex items-center gap-1.5">
          <span
            className="inline-block h-1.5 border-x border-b border-current"
            style={{
              width: `${Math.max(28, Math.min(84, (staticCarto.fiveKmPx / 3.4) * zoom))}px`,
            }}
          />
          <span className="font-bold">5 km</span>
        </div>
        <span className="opacity-30">|</span>
        <span data-testid="map-cursor-coords">
          {cursorCoord.lat.toFixed(4)}°N, {cursorCoord.lng.toFixed(4)}°E
        </span>
      </div>

      {/* Bottom-Right Compact Cartographic Legend */}
      <div
        className={`hidden md:flex absolute bottom-3 right-3 items-center gap-3 px-3 py-1.5 rounded-lg border text-[10px] font-semibold shadow-xs ${palette.floatCard}`}
      >
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#0F172A] border border-[#0D9488]" />
          {t.legendDepot}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3.5 h-0.5 bg-[#0D9488]" />
          {t.legendOptimal}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#1D4ED8]" />
          {t.legendTruck}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#D97706]" />
          {t.legendDelay}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626]" />
          {t.legendBreach}
        </span>
      </div>
    </div>
  );
};
