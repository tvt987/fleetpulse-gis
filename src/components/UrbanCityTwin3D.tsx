import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  addHazardToUrbanTwin,
  applyMonsoonStormPreset,
  clearAllHazards,
  createInitialUrbanTwin,
  insertUrgentStopIntoUrbanTwin,
  sampleDroneArcAtProgress,
  samplePolylineXZAtProgress,
  urbanXZToLatLng,
  type UrbanBuildingSpec,
  type UrbanDroneMission,
  type UrbanGroundVan,
  type UrbanHazardKind,
  type UrbanTwinState,
} from '../engines/urbanDroneTwinEngine';
import type { CustomStopInput, FleetSimulationState, LanguageCode } from '../engines/types';
import {
  clampDevicePixelRatio,
  clampFrameDeltaSeconds,
  createFrameTelemetryMeter,
  frameRateIndependentLerp,
} from '../engines/wave9Smoothness';
import {
  AlertTriangleIcon,
  CloudStormIcon,
  CrosshairIcon,
  DroneIcon,
  MapPinPlusIcon,
  RotateCcwIcon,
  SnowflakeIcon,
  TruckIcon,
  VideoCamIcon,
} from './Icons';

export type TwinClickTool = 'DROP_FLOOD' | 'DROP_JAM' | 'ADD_URGENT_STOP' | 'FOLLOW_UNIT';
export type TwinCameraMode = 'ISOMETRIC' | 'DRONE_FOLLOW' | 'STREET_CHASE';

interface UrbanCityTwin3DProps {
  simState: FleetSimulationState;
  lang: LanguageCode;
  selectedVehicleId: string | null;
  onSelectVehicle: (vehicleId: string) => void;
  onAddCustomStop: (input: CustomStopInput) => void;
}

interface ActiveTargetHud {
  kind: 'DRONE' | 'VAN';
  id: string;
  title: string;
  subtitle: string;
  tempLabel: string;
  metricMidLabel: string;
  metricRightLabel: string;
  extraLabel: string;
  badgeText: string;
  accentColor: string;
}

interface DynamicDroneMeshBundle {
  droneId: string;
  root: THREE.Group;
  rotors: THREE.Mesh[];
  dropLine: THREE.Line;
  groundRing: THREE.Mesh;
  hitSphere: THREE.Mesh;
  pulseBead: THREE.Mesh;
}

interface DynamicVanMeshBundle {
  vehicleId: string;
  root: THREE.Group;
  beacon: THREE.Mesh;
  underglow: THREE.Mesh;
  hitSphere: THREE.Mesh;
}

interface DynamicHazardMeshBundle {
  hazardId: string;
  root: THREE.Group;
  dome: THREE.Mesh;
  rippleA: THREE.Mesh;
  rippleB: THREE.Mesh;
  apexBeacon: THREE.Mesh;
  radiusUnits: number;
}

function createWindowFacadeTexture(accentHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#071224';
    ctx.fillRect(0, 0, 64, 128);
    // Crisp architectural horizontal glass floors
    for (let y = 6; y < 122; y += 9) {
      for (let x = 5; x < 58; x += 11) {
        const hash = ((x * 37 + y * 17) % 13) / 13;
        if (hash > 0.34) {
          ctx.fillStyle = hash > 0.78 ? accentHex : 'rgba(125, 211, 252, 0.36)';
          ctx.fillRect(x, y, 7, 4);
        } else {
          ctx.fillStyle = 'rgba(30, 58, 95, 0.45)';
          ctx.fillRect(x, y, 7, 4);
        }
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2);
  tex.minFilter = THREE.LinearFilter;
  return tex;
}

function createTextSprite(
  label: string,
  accentHex: string,
  sublabel?: string,
): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = sublabel ? 76 : 56;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const radius = 12;
    const padX = 10;
    const padY = 6;
    const w = canvas.width - padX * 2;
    const h = canvas.height - padY * 2;

    ctx.fillStyle = 'rgba(6, 14, 29, 0.84)';
    ctx.beginPath();
    ctx.moveTo(padX + radius, padY);
    ctx.lineTo(padX + w - radius, padY);
    ctx.quadraticCurveTo(padX + w, padY, padX + w, padY + radius);
    ctx.lineTo(padX + w, padY + h - radius);
    ctx.quadraticCurveTo(padX + w, padY + h, padX + w - radius, padY + h);
    ctx.lineTo(padX + radius, padY + h);
    ctx.quadraticCurveTo(padX, padY + h, padX, padY + h - radius);
    ctx.lineTo(padX, padY + radius);
    ctx.quadraticCurveTo(padX, padY, padX + radius, padY);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.fillStyle = accentHex;
    ctx.beginPath();
    ctx.arc(padX + 18, sublabel ? 27 : canvas.height / 2, 4.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 20px "JetBrains Mono", "Plus Jakarta Sans", monospace';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, padX + 32, sublabel ? 27 : canvas.height / 2);

    if (sublabel) {
      ctx.fillStyle = '#94A3B8';
      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.fillText(sublabel, padX + 32, 51);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: true,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(7.6, sublabel ? 1.85 : 1.38, 1);
  sprite.renderOrder = 20;
  return sprite;
}

function createLandmarkMesh(
  spec: UrbanBuildingSpec,
  windowTex: THREE.CanvasTexture,
  labelsGroup: THREE.Group,
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(spec.x, 0, spec.z);

  if (spec.landmarkKind === 'LANDMARK_81') {
    const tiers: Array<[number, number, number, number, number]> = [
      [0, 0, 4.4, 4.4, 9.5],
      [0.4, -0.3, 3.4, 3.4, 15.2],
      [-0.35, 0.35, 2.7, 2.7, 19.6],
      [0.15, 0.1, 1.9, 1.9, 23.4],
      [0, 0, 1.15, 1.15, 25.5],
    ];
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x16385c,
      emissive: 0x38bdf8,
      emissiveMap: windowTex,
      emissiveIntensity: 0.72,
      metalness: 0.72,
      roughness: 0.2,
    });
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0x67e8f9,
      transparent: true,
      opacity: 0.9,
    });

    for (const [ox, oz, w, d, h] of tiers) {
      const geo = new THREE.BoxGeometry(w, h, d);
      const mesh = new THREE.Mesh(geo, glassMat);
      mesh.position.set(ox, h / 2, oz);
      group.add(mesh);

      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat);
      edges.position.copy(mesh.position);
      group.add(edges);
    }

    const spire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.2, 3.8, 8),
      new THREE.MeshBasicMaterial({ color: 0x67e8f9 }),
    );
    spire.position.set(0, 27.4, 0);
    group.add(spire);

    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee }),
    );
    orb.position.set(0, 29.4, 0);
    group.add(orb);

    const label = createTextSprite('LANDMARK 81', '#22D3EE', 'BINH THANH · 461m');
    label.position.set(spec.x, 27.2, spec.z);
    labelsGroup.add(label);
    return group;
  }

  if (spec.landmarkKind === 'BITEXCO') {
    const bodyGeo = new THREE.CylinderGeometry(1.15, 2.05, spec.height, 10);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x1d3b5c,
      emissive: 0x38bdf8,
      emissiveMap: windowTex,
      emissiveIntensity: 0.68,
      metalness: 0.75,
      roughness: 0.2,
    });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = spec.height / 2;
    group.add(body);

    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(bodyGeo),
      new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 }),
    );
    edges.position.copy(body.position);
    group.add(edges);

    const helipadArm = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.35, 1.3),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.75,
      }),
    );
    helipadArm.position.set(1.6, 12.2, 0);
    group.add(helipadArm);

    const helipadDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(1.25, 1.15, 0.25, 24),
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.6,
      }),
    );
    helipadDisc.position.set(2.55, 12.35, 0);
    group.add(helipadDisc);

    const heliRing = new THREE.Mesh(
      new THREE.RingGeometry(0.82, 1.15, 24),
      new THREE.MeshBasicMaterial({ color: 0x67e8f9, side: THREE.DoubleSide }),
    );
    heliRing.rotation.x = -Math.PI / 2;
    heliRing.position.set(2.55, 12.52, 0);
    group.add(heliRing);

    const label = createTextSprite('BITEXCO · D1 CBD', '#38BDF8', 'DISTRICT 1 CORE');
    label.position.set(spec.x - 1.5, spec.height + 2.4, spec.z);
    labelsGroup.add(label);
    return group;
  }

  if (spec.landmarkKind === 'THU_THIEM_TOWER') {
    const mat = new THREE.MeshStandardMaterial({
      color: 0x1a3656,
      emissive: 0x2dd4bf,
      emissiveMap: windowTex,
      emissiveIntensity: 0.62,
      metalness: 0.68,
      roughness: 0.22,
    });
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.82,
    });

    const t1Geo = new THREE.BoxGeometry(2.4, spec.height, 2.4);
    const t1 = new THREE.Mesh(t1Geo, mat);
    t1.position.set(-0.9, spec.height / 2, 0);
    group.add(t1);
    const e1 = new THREE.LineSegments(new THREE.EdgesGeometry(t1Geo), edgeMat);
    e1.position.copy(t1.position);
    group.add(e1);

    const t2Geo = new THREE.BoxGeometry(2.0, spec.height * 0.74, 2.2);
    const t2 = new THREE.Mesh(t2Geo, mat);
    t2.position.set(1.4, (spec.height * 0.74) / 2, 0.4);
    group.add(t2);
    const e2 = new THREE.LineSegments(new THREE.EdgesGeometry(t2Geo), edgeMat);
    e2.position.copy(t2.position);
    group.add(e2);

    const label = createTextSprite('THU THIEM HUB', '#2DD4BF', 'EAST PENINSULA');
    label.position.set(spec.x + 1.5, spec.height + 2.3, spec.z + 2.0);
    labelsGroup.add(label);
    return group;
  }

  // VERTIPORT HUB
  const padBaseGeo = new THREE.CylinderGeometry(3.3, 3.8, spec.height, 6);
  const padBase = new THREE.Mesh(
    padBaseGeo,
    new THREE.MeshStandardMaterial({
      color: 0x132c47,
      emissive: 0x0f766e,
      emissiveIntensity: 0.45,
      metalness: 0.65,
      roughness: 0.28,
    }),
  );
  padBase.position.y = spec.height / 2;
  group.add(padBase);

  const ringOuter = new THREE.Mesh(
    new THREE.RingGeometry(2.1, 2.75, 32),
    new THREE.MeshBasicMaterial({ color: 0x14b8a6, side: THREE.DoubleSide }),
  );
  ringOuter.rotation.x = -Math.PI / 2;
  ringOuter.position.y = spec.height + 0.08;
  group.add(ringOuter);

  const ringInner = new THREE.Mesh(
    new THREE.RingGeometry(0.95, 1.3, 24),
    new THREE.MeshBasicMaterial({ color: 0x67e8f9, side: THREE.DoubleSide }),
  );
  ringInner.rotation.x = -Math.PI / 2;
  ringInner.position.y = spec.height + 0.1;
  group.add(ringInner);

  const label = createTextSprite('SKY-VERTIPORT', '#14B8A6', 'DRN-01..03 BAY');
  label.position.set(spec.x + 2.2, spec.height + 2.6, spec.z - 2.0);
  labelsGroup.add(label);
  return group;
}

function buildRefrigeratedVanMesh(van: UrbanGroundVan): DynamicVanMeshBundle {
  const root = new THREE.Group();
  root.scale.setScalar(1.32);
  const accentColor = new THREE.Color(van.color);

  // Glowing ground underglow ring for sharp readability from Isometric view
  const underglow = new THREE.Mesh(
    new THREE.RingGeometry(1.15, 1.75, 24),
    new THREE.MeshBasicMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0.68,
      side: THREE.DoubleSide,
    }),
  );
  underglow.rotation.x = -Math.PI / 2;
  underglow.position.y = 0.09;
  root.add(underglow);

  // Chassis base
  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(1.22, 0.32, 2.65),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 }),
  );
  chassis.position.set(0, 0.24, 0);
  root.add(chassis);

  // Refrigerated insulated cargo box (high contrast white-silver with subtle cold glow)
  const cargoBox = new THREE.Mesh(
    new THREE.BoxGeometry(1.26, 0.92, 1.85),
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      emissive: accentColor,
      emissiveIntensity: 0.28,
      metalness: 0.25,
      roughness: 0.25,
    }),
  );
  cargoBox.position.set(0, 0.84, -0.35);
  root.add(cargoBox);

  // Side accent stripe
  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.2, 1.78),
    new THREE.MeshBasicMaterial({ color: accentColor }),
  );
  stripe.position.set(0, 0.84, -0.35);
  root.add(stripe);

  // Forward aerodynamic cab
  const cab = new THREE.Mesh(
    new THREE.BoxGeometry(1.16, 0.72, 0.78),
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.22,
      metalness: 0.6,
      roughness: 0.25,
    }),
  );
  cab.position.set(0, 0.72, 0.96);
  root.add(cab);

  // Twin bright LED headlights + volumetric light cones
  const headlightMat = new THREE.MeshBasicMaterial({ color: 0xf0f9ff });
  for (const sx of [-0.38, 0.38]) {
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.12), headlightMat);
    lamp.position.set(sx, 0.5, 1.38);
    root.add(lamp);

    const beam = new THREE.Mesh(
      new THREE.ConeGeometry(0.55, 2.6, 12, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xbae6fd,
        transparent: true,
        opacity: 0.18,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    beam.rotation.x = -Math.PI / 2;
    beam.position.set(sx, 0.26, 2.62);
    root.add(beam);
  }

  // Roof cold-chain telemetry beacon
  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 12, 12),
    new THREE.MeshBasicMaterial({ color: van.isRerouted ? 0xf59e0b : accentColor }),
  );
  beacon.position.set(0, 1.48, -0.2);
  root.add(beacon);

  // Invisible larger raycast hit sphere for effortless clicking
  const hitSphere = new THREE.Mesh(
    new THREE.SphereGeometry(2.6, 10, 10),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitSphere.position.set(0, 0.9, 0);
  hitSphere.userData = { unitKind: 'VAN', unitId: van.vehicleId };
  root.add(hitSphere);

  return {
    vehicleId: van.vehicleId,
    root,
    beacon,
    underglow,
    hitSphere,
  };
}

function buildQuadcopterDroneMesh(
  drone: UrbanDroneMission,
  scene: THREE.Scene,
): DynamicDroneMeshBundle {
  const root = new THREE.Group();
  root.scale.setScalar(1.42);
  const accent = new THREE.Color(drone.color);

  // Subtle luminous halo disc so the airborne quadcopter reads crisply against dark towers
  const droneHalo = new THREE.Mesh(
    new THREE.RingGeometry(1.15, 1.55, 24),
    new THREE.MeshBasicMaterial({
      color: accent,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  droneHalo.rotation.x = -Math.PI / 2;
  droneHalo.position.y = -0.15;
  root.add(droneHalo);

  // Central carbon-fiber body
  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.55, 1),
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: accent,
      emissiveIntensity: 0.55,
      metalness: 0.8,
      roughness: 0.2,
    }),
  );
  core.scale.set(1.2, 0.52, 1.4);
  root.add(core);

  // Insulated Cold-Chain Payload Belly Box
  const coldPod = new THREE.Mesh(
    new THREE.BoxGeometry(0.74, 0.44, 0.88),
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: accent,
      emissiveIntensity: 0.75,
      roughness: 0.2,
    }),
  );
  coldPod.position.set(0, -0.42, 0);
  root.add(coldPod);

  // 4 X-Frame Arms + Spinning Glowing Rotors
  const armOffsets: Array<[number, number]> = [
    [-0.95, -0.95],
    [0.95, -0.95],
    [-0.95, 0.95],
    [0.95, 0.95],
  ];
  const rotors: THREE.Mesh[] = [];
  const armMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7 });

  for (const [ax, az] of armOffsets) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 1.45), armMat);
    arm.position.set(ax * 0.5, 0.05, az * 0.5);
    arm.rotation.y = ax * az > 0 ? Math.PI / 4 : -Math.PI / 4;
    root.add(arm);

    // Rotor guard ring
    const guard = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.56, 18),
      new THREE.MeshBasicMaterial({
        color: accent,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
      }),
    );
    guard.rotation.x = -Math.PI / 2;
    guard.position.set(ax, 0.16, az);
    root.add(guard);

    // Spinning rotor blade
    const rotor = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 0.04, 0.14),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc }),
    );
    rotor.position.set(ax, 0.2, az);
    root.add(rotor);
    rotors.push(rotor);
  }

  // Hit sphere for clicking the drone directly in 3D
  const hitSphere = new THREE.Mesh(
    new THREE.SphereGeometry(2.8, 10, 10),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitSphere.userData = { unitKind: 'DRONE', unitId: drone.droneId };
  root.add(hitSphere);
  scene.add(root);

  // Vertical Altitude Laser Drop-Line to Ground
  const lineGeom = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0.08, 0),
    new THREE.Vector3(0, 8, 0),
  ]);
  const dropLine = new THREE.Line(
    lineGeom,
    new THREE.LineDashedMaterial({
      color: accent,
      dashSize: 0.65,
      gapSize: 0.45,
      transparent: true,
      opacity: 0.72,
    }),
  );
  dropLine.computeLineDistances();
  scene.add(dropLine);

  // Ground Target Shadow Ring directly below drone
  const groundRing = new THREE.Mesh(
    new THREE.RingGeometry(0.65, 1.05, 24),
    new THREE.MeshBasicMaterial({
      color: accent,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
    }),
  );
  groundRing.rotation.x = -Math.PI / 2;
  groundRing.position.y = 0.08;
  scene.add(groundRing);

  // Streaming energy packet orb gliding ahead along the drone arc
  const pulseBead = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xf8fafc }),
  );
  scene.add(pulseBead);

  return {
    droneId: drone.droneId,
    root,
    rotors,
    dropLine,
    groundRing,
    hitSphere,
    pulseBead,
  };
}

function disposeObjectTree(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const mat = mesh.material;
    if (Array.isArray(mat)) {
      mat.forEach((m) => m.dispose());
    } else if (mat) {
      const spriteMat = mat as THREE.SpriteMaterial;
      if (spriteMat.map) spriteMat.map.dispose();
      mat.dispose();
    }
  });
}

export const UrbanCityTwin3D: React.FC<UrbanCityTwin3DProps> = ({
  simState,
  lang,
  selectedVehicleId,
  onSelectVehicle,
  onAddCustomStop,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const fpsPillRef = useRef<HTMLSpanElement | null>(null);
  const [twinState, setTwinState] = useState<UrbanTwinState>(() =>
    createInitialUrbanTwin(),
  );
  const [activeTool, setActiveTool] = useState<TwinClickTool>('DROP_FLOOD');
  const [cameraMode, setCameraMode] = useState<TwinCameraMode>('ISOMETRIC');
  const [followedUnit, setFollowedUnit] = useState<{
    kind: 'DRONE' | 'VAN';
    id: string;
  }>({ kind: 'DRONE', id: 'DRN-01' });
  const [webglError, setWebglError] = useState<string | null>(null);
  const [liveTelemetry, setLiveTelemetry] = useState<{
    altitudeM: number;
    headingDeg: number;
  }>({ altitudeM: 86.2, headingDeg: 142 });

  // Refs synced into the 60fps Three.js loop without re-creating the WebGL context
  const twinStateRef = useRef<UrbanTwinState>(twinState);
  const activeToolRef = useRef<TwinClickTool>(activeTool);
  const cameraModeRef = useRef<TwinCameraMode>(cameraMode);
  const followedUnitRef = useRef(followedUnit);
  const runningRef = useRef(simState.running);
  const speedMultRef = useRef(simState.speedMultiplier);

  useEffect(() => {
    twinStateRef.current = twinState;
  }, [twinState]);

  useEffect(() => {
    activeToolRef.current = activeTool;
  }, [activeTool]);

  useEffect(() => {
    cameraModeRef.current = cameraMode;
  }, [cameraMode]);

  useEffect(() => {
    followedUnitRef.current = followedUnit;
  }, [followedUnit]);

  useEffect(() => {
    runningRef.current = simState.running;
    speedMultRef.current = simState.speedMultiplier;
  }, [simState.running, simState.speedMultiplier]);

  // Sync external roster click if user selects a vehicle in Left Panel
  useEffect(() => {
    if (!selectedVehicleId) return;
    const match = twinStateRef.current.vans.find(
      (v) => v.vehicleId === selectedVehicleId,
    );
    if (match) {
      setFollowedUnit({ kind: 'VAN', id: match.vehicleId });
    }
  }, [selectedVehicleId]);

  // Camera orbit parameters controlled via pointer drag & wheel
  const orbitRef = useRef({
    yaw: 0.54,
    pitch: 0.67,
    distance: 84,
    target: new THREE.Vector3(3, 3.5, 2),
    desiredTarget: new THREE.Vector3(3, 3.5, 2),
    isPointerDown: false,
    didDrag: false,
    downX: 0,
    downY: 0,
    startYaw: 0.54,
    startPitch: 0.67,
  });

  // Scene dynamic layer refs for instantaneous incremental rebuilds when hazards/stops change
  const sceneLayersRef = useRef<{
    scene: THREE.Scene;
    routesGroup: THREE.Group;
    hazardsGroup: THREE.Group;
    stopsGroup: THREE.Group;
    droneArcsGroup: THREE.Group;
    vanBundles: DynamicVanMeshBundle[];
    droneBundles: DynamicDroneMeshBundle[];
    hazardBundles: DynamicHazardMeshBundle[];
    hitMeshes: THREE.Object3D[];
    rebuildDynamicLayers: (state: UrbanTwinState) => void;
  } | null>(null);

  // Trigger incremental 3D rebuild whenever twinState changes (new flood dome, urgent stop, clear)
  useEffect(() => {
    sceneLayersRef.current?.rebuildDynamicLayers(twinState);
  }, [twinState]);

  // Main WebGL Scene Initialization & 60fps Render Loop
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('WebGL context unavailable in this browser.');
      return;
    }

    const width = Math.max(320, host.clientWidth || 900);
    const height = Math.max(240, host.clientHeight || 600);
    renderer.setPixelRatio(clampDevicePixelRatio(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060e1d);
    scene.fog = new THREE.FogExp2(0x060e1d, 0.0046);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.5, 420);

    // 3-Point Architectural Tactical Lighting
    const hemiLight = new THREE.HemisphereLight(0x7dd3fc, 0x0b1528, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 1.55);
    keyLight.position.set(52, 78, -34);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.68);
    rimLight.position.set(-48, 36, 46);
    scene.add(rimLight);

    const accentPoint = new THREE.PointLight(0x22d3ee, 2.2, 65);
    accentPoint.position.set(15, 22, -12);
    scene.add(accentPoint);

    const d1Point = new THREE.PointLight(0x38bdf8, 1.6, 55);
    d1Point.position.set(-4, 15, 6);
    scene.add(d1Point);

    // 1. Tactical Ground Plate + Multi-Tier Cartographic Grid
    const groundMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(180, 180),
      new THREE.MeshStandardMaterial({
        color: 0x081326,
        roughness: 0.9,
        metalness: 0.12,
      }),
    );
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.position.y = -0.05;
    scene.add(groundMesh);

    const minorGrid = new THREE.GridHelper(112, 32, 0x1e3a5f, 0x0e203a);
    minorGrid.position.y = 0.01;
    scene.add(minorGrid);

    // 2. Saigon River Reflective Water Ribbon + Glowing Shorelines
    const initTwin = twinStateRef.current;
    const riverVecs = initTwin.riverPoints.map((p) => new THREE.Vector3(p.x, 0.04, p.z));
    const riverCurve = new THREE.CatmullRomCurve3(riverVecs);
    const riverSamples = riverCurve.getPoints(64);
    const riverHalfW = 3.1;
    const riverPositions: number[] = [];
    const riverIndices: number[] = [];
    const leftBankPts: THREE.Vector3[] = [];
    const rightBankPts: THREE.Vector3[] = [];

    for (let i = 0; i < riverSamples.length; i++) {
      const curr = riverSamples[i];
      const next = riverSamples[Math.min(riverSamples.length - 1, i + 1)];
      const prev = riverSamples[Math.max(0, i - 1)];
      const tangent = new THREE.Vector3().subVectors(next, prev).normalize();
      const normal = new THREE.Vector3(-tangent.z, 0, tangent.x);

      const left = curr.clone().addScaledVector(normal, riverHalfW);
      const right = curr.clone().addScaledVector(normal, -riverHalfW);
      leftBankPts.push(new THREE.Vector3(left.x, 0.07, left.z));
      rightBankPts.push(new THREE.Vector3(right.x, 0.07, right.z));

      riverPositions.push(left.x, 0.03, left.z, right.x, 0.03, right.z);
      if (i < riverSamples.length - 1) {
        const base = i * 2;
        riverIndices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
      }
    }

    const riverGeom = new THREE.BufferGeometry();
    riverGeom.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(riverPositions, 3),
    );
    riverGeom.setIndex(riverIndices);
    riverGeom.computeVertexNormals();

    const riverMesh = new THREE.Mesh(
      riverGeom,
      new THREE.MeshStandardMaterial({
        color: 0x072b47,
        emissive: 0x0369a1,
        emissiveIntensity: 0.28,
        metalness: 0.78,
        roughness: 0.16,
      }),
    );
    scene.add(riverMesh);

    const bankMat = new THREE.LineBasicMaterial({
      color: 0x0ea5e9,
      transparent: true,
      opacity: 0.65,
    });
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(leftBankPts), bankMat));
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(rightBankPts), bankMat));

    // Iconic Cable-Stayed Ba Son Bridge silhouette spanning Saigon River (x=0..14, z=0)
    const bridgeGroup = new THREE.Group();
    const bridgeDeck = new THREE.Mesh(
      new THREE.BoxGeometry(13.6, 0.24, 1.35),
      new THREE.MeshStandardMaterial({
        color: 0x1e3a5f,
        emissive: 0x0284c7,
        emissiveIntensity: 0.35,
      }),
    );
    bridgeDeck.position.set(7.2, 0.52, 0);
    bridgeGroup.add(bridgeDeck);

    const pylon = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 7.6, 0.65),
      new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.6,
      }),
    );
    pylon.position.set(8.2, 4.1, 0);
    pylon.rotation.z = -0.22;
    bridgeGroup.add(pylon);

    const cableMat = new THREE.LineBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.72,
    });
    for (const anchorX of [2.2, 4.0, 5.8, 10.6, 12.4]) {
      const cableGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(7.4, 7.3, 0),
        new THREE.Vector3(anchorX, 0.64, 0.55),
      ]);
      bridgeGroup.add(new THREE.Line(cableGeo, cableMat));
    }
    scene.add(bridgeGroup);

    // 3. Base Arterial Road Network (Subtle Glowing Blueprint Lanes)
    const nodeMap = new Map(initTwin.nodes.map((n) => [n.id, n]));
    const roadGroup = new THREE.Group();
    const expMat = new THREE.LineBasicMaterial({
      color: 0x1d4ed8,
      transparent: true,
      opacity: 0.58,
    });
    const artMat = new THREE.LineBasicMaterial({
      color: 0x1e3a5f,
      transparent: true,
      opacity: 0.68,
    });
    const brgMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.75,
    });

    for (const edge of initTwin.edges) {
      const u = nodeMap.get(edge.from);
      const v = nodeMap.get(edge.to);
      if (!u || !v) continue;
      const y = edge.roadClass === 'BRIDGE' ? 0.34 : 0.08;
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(u.x, y, u.z),
        new THREE.Vector3(v.x, y, v.z),
      ]);
      const mat =
        edge.roadClass === 'BRIDGE'
          ? brgMat
          : edge.roadClass === 'EXPRESSWAY'
            ? expMat
            : artMat;
      roadGroup.add(new THREE.Line(geo, mat));
    }
    scene.add(roadGroup);

    // 4. Extruded Architectural HCMC Skyline (PBR Slate-Navy Towers + Illuminated Window Facades + Crisp Cyan Rim Edges)
    const skylineGroup = new THREE.Group();
    const landmarkLabelsGroup = new THREE.Group();
    const windowTexCyan = createWindowFacadeTexture('rgba(56, 189, 248, 0.72)');
    const windowTexTeal = createWindowFacadeTexture('rgba(45, 212, 191, 0.62)');

    const matHigh = new THREE.MeshStandardMaterial({
      color: 0x172b47,
      emissive: 0x38bdf8,
      emissiveMap: windowTexCyan,
      emissiveIntensity: 0.52,
      metalness: 0.6,
      roughness: 0.3,
    });
    const matMid = new THREE.MeshStandardMaterial({
      color: 0x12233b,
      emissive: 0x0ea5e9,
      emissiveMap: windowTexTeal,
      emissiveIntensity: 0.32,
      metalness: 0.45,
      roughness: 0.42,
    });
    const matLow = new THREE.MeshStandardMaterial({
      color: 0x0f1d32,
      emissive: 0x071324,
      emissiveIntensity: 0.25,
      metalness: 0.35,
      roughness: 0.55,
    });
    const rimEdgeHigh = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.45,
    });
    const rimEdgeMid = new THREE.LineBasicMaterial({
      color: 0x1e40af,
      transparent: true,
      opacity: 0.38,
    });
    const rooftopCapMat = new THREE.MeshBasicMaterial({
      color: 0x0ea5e9,
      transparent: true,
      opacity: 0.28,
    });

    for (const b of initTwin.buildings) {
      if (b.tier === 'LANDMARK') {
        skylineGroup.add(createLandmarkMesh(b, windowTexCyan, landmarkLabelsGroup));
        continue;
      }

      const geo = new THREE.BoxGeometry(b.width, b.height, b.depth);
      const mat =
        b.tier === 'HIGHRISE' ? matHigh : b.tier === 'MIDRISE' ? matMid : matLow;
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(b.x, b.height / 2, b.z);
      skylineGroup.add(mesh);

      if (b.tier === 'HIGHRISE' || b.tier === 'MIDRISE') {
        const edges = new THREE.LineSegments(
          new THREE.EdgesGeometry(geo),
          b.tier === 'HIGHRISE' ? rimEdgeHigh : rimEdgeMid,
        );
        edges.position.copy(mesh.position);
        skylineGroup.add(edges);
      }

      if (b.tier === 'HIGHRISE') {
        const roof = new THREE.Mesh(
          new THREE.PlaneGeometry(b.width * 0.78, b.depth * 0.78),
          rooftopCapMat,
        );
        roof.rotation.x = -Math.PI / 2;
        roof.position.set(b.x, b.height + 0.04, b.z);
        skylineGroup.add(roof);
      }
    }
    scene.add(skylineGroup);
    scene.add(landmarkLabelsGroup);

    // 5. Tan Son Nhat Restricted No-Fly Airspace Cylinder
    for (const nfz of initTwin.noFlyZones) {
      const nfzGroup = new THREE.Group();
      nfzGroup.position.set(nfz.x, 0, nfz.z);

      const cyl = new THREE.Mesh(
        new THREE.CylinderGeometry(nfz.radiusUnits, nfz.radiusUnits, 11.5, 32, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0xf59e0b,
          transparent: true,
          opacity: 0.08,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      cyl.position.y = 5.75;
      nfzGroup.add(cyl);

      const groundCircle = new THREE.Mesh(
        new THREE.RingGeometry(nfz.radiusUnits - 0.35, nfz.radiusUnits, 48),
        new THREE.MeshBasicMaterial({
          color: 0xf59e0b,
          transparent: true,
          opacity: 0.55,
          side: THREE.DoubleSide,
        }),
      );
      groundCircle.rotation.x = -Math.PI / 2;
      groundCircle.position.y = 0.07;
      nfzGroup.add(groundCircle);

      const nfzLabel = createTextSprite('TSN NO-FLY ZONE', '#F59E0B', 'UAV AVOIDANCE');
      nfzLabel.position.set(0, 13.0, 0);
      nfzGroup.add(nfzLabel);
      scene.add(nfzGroup);
    }

    // Dynamic Layer Containers
    const routesGroup = new THREE.Group();
    const stopsGroup = new THREE.Group();
    const hazardsGroup = new THREE.Group();
    const droneArcsGroup = new THREE.Group();
    scene.add(routesGroup);
    scene.add(stopsGroup);
    scene.add(hazardsGroup);
    scene.add(droneArcsGroup);

    // Build Persistent Ground Vans & Airborne Drones
    const vanBundles: DynamicVanMeshBundle[] = [];
    for (const van of initTwin.vans) {
      const bundle = buildRefrigeratedVanMesh(van);
      scene.add(bundle.root);
      vanBundles.push(bundle);
    }

    const droneBundles: DynamicDroneMeshBundle[] = [];
    for (const drone of initTwin.drones) {
      const bundle = buildQuadcopterDroneMesh(drone, scene);
      droneBundles.push(bundle);
    }

    const layerStore = {
      scene,
      routesGroup,
      hazardsGroup,
      stopsGroup,
      droneArcsGroup,
      vanBundles,
      droneBundles,
      hazardBundles: [] as DynamicHazardMeshBundle[],
      hitMeshes: [
        ...vanBundles.map((v) => v.hitSphere),
        ...droneBundles.map((d) => d.hitSphere),
      ] as THREE.Object3D[],
      rebuildDynamicLayers: (nextTwin: UrbanTwinState) => {
        // Clear existing dynamic groups cleanly
        while (routesGroup.children.length > 0) {
          const child = routesGroup.children[0];
          routesGroup.remove(child);
          disposeObjectTree(child);
        }
        while (stopsGroup.children.length > 0) {
          const child = stopsGroup.children[0];
          stopsGroup.remove(child);
          disposeObjectTree(child);
        }
        while (hazardsGroup.children.length > 0) {
          const child = hazardsGroup.children[0];
          hazardsGroup.remove(child);
          disposeObjectTree(child);
        }
        while (droneArcsGroup.children.length > 0) {
          const child = droneArcsGroup.children[0];
          droneArcsGroup.remove(child);
          disposeObjectTree(child);
        }
        layerStore.hazardBundles = [];

        // A. Active Ground Routes (Glowing Elevated Tubes) + Ghost Blocked Detour Paths
        for (const van of nextTwin.vans) {
          if (van.waypointsXZ.length >= 2) {
            const pts = van.waypointsXZ.map((w) => new THREE.Vector3(w.x, 0.28, w.z));
            const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.12);
            const tubeGeo = new THREE.TubeGeometry(
              curve,
              Math.max(24, pts.length * 8),
              van.isRerouted ? 0.34 : 0.24,
              6,
              false,
            );
            const tubeColor = van.isRerouted ? 0x2dd4bf : new THREE.Color(van.color).getHex();
            const tubeMesh = new THREE.Mesh(
              tubeGeo,
              new THREE.MeshBasicMaterial({
                color: tubeColor,
                transparent: true,
                opacity: van.isRerouted ? 0.96 : 0.78,
              }),
            );
            routesGroup.add(tubeMesh);
          }

          // When rerouted, draw the abandoned blocked baseline path in dashed crimson!
          if (van.isRerouted && van.baselineWaypointsXZ.length >= 2) {
            const ghostPts = van.baselineWaypointsXZ.map(
              (w) => new THREE.Vector3(w.x, 0.16, w.z),
            );
            const ghostGeo = new THREE.BufferGeometry().setFromPoints(ghostPts);
            const ghostLine = new THREE.Line(
              ghostGeo,
              new THREE.LineDashedMaterial({
                color: 0xef4444,
                dashSize: 0.9,
                gapSize: 0.65,
                transparent: true,
                opacity: 0.65,
              }),
            );
            ghostLine.computeLineDistances();
            routesGroup.add(ghostLine);
          }

          // Update van roof beacon color
          const bundle = vanBundles.find((vb) => vb.vehicleId === van.vehicleId);
          if (bundle) {
            const mat = bundle.beacon.material as THREE.MeshBasicMaterial;
            mat.color.set(van.isRerouted ? 0xf59e0b : van.color);
          }
        }

        // B. Delivery Stop Pillars & Urgent Emerald Drop Beacons
        for (const stop of nextTwin.stops) {
          const stopColor = stop.isCustom
            ? 0x10b981
            : stop.coldChainClass === 'FROZEN'
              ? 0x22d3ee
              : 0x38bdf8;
          const pillarH = stop.isCustom ? 4.4 : 2.1;

          const pillar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.28, 0.48, pillarH, 6),
            new THREE.MeshBasicMaterial({
              color: stopColor,
              transparent: true,
              opacity: stop.isCustom ? 0.95 : 0.72,
            }),
          );
          pillar.position.set(stop.x, pillarH / 2, stop.z);
          stopsGroup.add(pillar);

          const halo = new THREE.Mesh(
            new THREE.RingGeometry(0.65, stop.isCustom ? 1.55 : 1.05, 20),
            new THREE.MeshBasicMaterial({
              color: stopColor,
              transparent: true,
              opacity: stop.isCustom ? 0.9 : 0.55,
              side: THREE.DoubleSide,
            }),
          );
          halo.rotation.x = -Math.PI / 2;
          halo.position.set(stop.x, 0.1, stop.z);
          stopsGroup.add(halo);

          if (stop.isCustom) {
            const tag = createTextSprite(stop.code, '#10B981', 'URGENT STAT DROP');
            tag.position.set(stop.x, pillarH + 2.2, stop.z);
            stopsGroup.add(tag);
          }
        }

        // C. Pulsing Crimson / Amber Storm-Flood & Traffic Jam Hazard Domes
        for (const hz of nextTwin.hazards) {
          const isFlood = hz.kind === 'FLOOD_ZONE';
          const hex = isFlood ? 0xef4444 : 0xf59e0b;
          const root = new THREE.Group();
          root.position.set(hz.x, 0, hz.z);

          // Translucent glowing hemisphere dome
          const domeGeo = new THREE.SphereGeometry(
            hz.radiusUnits,
            28,
            16,
            0,
            Math.PI * 2,
            0,
            Math.PI / 2,
          );
          const dome = new THREE.Mesh(
            domeGeo,
            new THREE.MeshBasicMaterial({
              color: hex,
              transparent: true,
              opacity: isFlood ? 0.28 : 0.24,
              side: THREE.DoubleSide,
              depthWrite: false,
            }),
          );
          root.add(dome);

          // Crisp geodesic dome wireframe cage
          const wire = new THREE.Mesh(
            new THREE.SphereGeometry(
              hz.radiusUnits * 1.01,
              14,
              8,
              0,
              Math.PI * 2,
              0,
              Math.PI / 2,
            ),
            new THREE.MeshBasicMaterial({
              color: isFlood ? 0xf87171 : 0xfbbf24,
              wireframe: true,
              transparent: true,
              opacity: 0.42,
              depthWrite: false,
            }),
          );
          root.add(wire);

          // Ground hazard flood basin disc
          const baseDisc = new THREE.Mesh(
            new THREE.CircleGeometry(hz.radiusUnits, 32),
            new THREE.MeshBasicMaterial({
              color: hex,
              transparent: true,
              opacity: 0.22,
              side: THREE.DoubleSide,
              depthWrite: false,
            }),
          );
          baseDisc.rotation.x = -Math.PI / 2;
          baseDisc.position.y = 0.06;
          root.add(baseDisc);

          // Expanding animated ripple rings
          const rippleA = new THREE.Mesh(
            new THREE.RingGeometry(hz.radiusUnits * 0.88, hz.radiusUnits, 36),
            new THREE.MeshBasicMaterial({
              color: isFlood ? 0xfca5a5 : 0xfde68a,
              transparent: true,
              opacity: 0.85,
              side: THREE.DoubleSide,
              depthWrite: false,
            }),
          );
          rippleA.rotation.x = -Math.PI / 2;
          rippleA.position.y = 0.11;
          root.add(rippleA);

          const rippleB = new THREE.Mesh(
            new THREE.RingGeometry(hz.radiusUnits * 0.42, hz.radiusUnits * 0.54, 36),
            new THREE.MeshBasicMaterial({
              color: hex,
              transparent: true,
              opacity: 0.72,
              side: THREE.DoubleSide,
              depthWrite: false,
            }),
          );
          rippleB.rotation.x = -Math.PI / 2;
          rippleB.position.y = 0.12;
          root.add(rippleB);

          // Floating tactical hazard diamond beacon at dome apex
          const apexBeacon = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.95, 0),
            new THREE.MeshBasicMaterial({ color: isFlood ? 0xf87171 : 0xfbbf24 }),
          );
          apexBeacon.position.y = hz.radiusUnits * 0.75 + 1.2;
          root.add(apexBeacon);

          const tag = createTextSprite(
            isFlood ? 'FLOOD ZONE' : 'TRAFFIC JAM',
            isFlood ? '#F87171' : '#FBBF24',
            `${hz.radiusM}m · A* AVOID`,
          );
          tag.scale.set(6.2, 1.5, 1);
          tag.position.set(0, hz.radiusUnits * 0.86 + 2.6, 0);
          root.add(tag);

          hazardsGroup.add(root);
          layerStore.hazardBundles.push({
            hazardId: hz.id,
            root,
            dome,
            rippleA,
            rippleB,
            apexBeacon,
            radiusUnits: hz.radiusUnits,
          });
        }

        // D. Elevated 3D Glowing Bezier Drone Flight Corridors (Cyan / Electric Violet Air-Bypass!)
        for (const drone of nextTwin.drones) {
          const [p0, p1, p2, p3] = drone.controlPoints3D;
          const bezier = new THREE.CubicBezierCurve3(
            new THREE.Vector3(p0.x, p0.y, p0.z),
            new THREE.Vector3(p1.x, p1.y, p1.z),
            new THREE.Vector3(p2.x, p2.y, p2.z),
            new THREE.Vector3(p3.x, p3.y, p3.z),
          );
          const arcColor = new THREE.Color(drone.color);
          const isBypass = drone.status === 'FLOOD_AIR_BYPASS';

          // Primary luminous flight ribbon
          const tube = new THREE.Mesh(
            new THREE.TubeGeometry(bezier, 48, isBypass ? 0.24 : 0.16, 8, false),
            new THREE.MeshBasicMaterial({
              color: arcColor,
              transparent: true,
              opacity: isBypass ? 0.95 : 0.82,
            }),
          );
          droneArcsGroup.add(tube);

          // Outer glow sheath for dramatic volumetric bloom feel
          const outerGlow = new THREE.Mesh(
            new THREE.TubeGeometry(bezier, 48, isBypass ? 0.56 : 0.36, 8, false),
            new THREE.MeshBasicMaterial({
              color: arcColor,
              transparent: true,
              opacity: isBypass ? 0.24 : 0.14,
              depthWrite: false,
            }),
          );
          droneArcsGroup.add(outerGlow);

          // Destination Air-Drop Landing Ring
          const landingRing = new THREE.Mesh(
            new THREE.RingGeometry(1.1, 1.75, 24),
            new THREE.MeshBasicMaterial({
              color: arcColor,
              transparent: true,
              opacity: 0.88,
              side: THREE.DoubleSide,
            }),
          );
          landingRing.rotation.x = -Math.PI / 2;
          landingRing.position.set(drone.destination.x, 0.14, drone.destination.z);
          droneArcsGroup.add(landingRing);

          // Update drone's vertical drop-line & ground ring color to match bypass status
          const dBundle = droneBundles.find((b) => b.droneId === drone.droneId);
          if (dBundle) {
            (dBundle.dropLine.material as THREE.LineDashedMaterial).color.copy(arcColor);
            (dBundle.groundRing.material as THREE.MeshBasicMaterial).color.copy(arcColor);
          }
        }
      },
    };

    sceneLayersRef.current = layerStore;
    layerStore.rebuildDynamicLayers(initTwin);

    // Raycaster + Ground Plane for Direct 3D Click Interaction
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hitPoint = new THREE.Vector3();

    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      orbitRef.current.isPointerDown = true;
      orbitRef.current.didDrag = false;
      orbitRef.current.downX = e.clientX;
      orbitRef.current.downY = e.clientY;
      orbitRef.current.startYaw = orbitRef.current.yaw;
      orbitRef.current.startPitch = orbitRef.current.pitch;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!orbitRef.current.isPointerDown) return;
      const dx = e.clientX - orbitRef.current.downX;
      const dy = e.clientY - orbitRef.current.downY;
      if (Math.hypot(dx, dy) > 5) {
        orbitRef.current.didDrag = true;
        if (cameraModeRef.current === 'ISOMETRIC') {
          orbitRef.current.yaw = orbitRef.current.startYaw - dx * 0.0065;
          orbitRef.current.pitch = Math.max(
            0.28,
            Math.min(1.22, orbitRef.current.startPitch + dy * 0.0055),
          );
        }
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      const wasDrag = orbitRef.current.didDrag;
      orbitRef.current.isPointerDown = false;
      if (wasDrag) return;

      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);

      // First check if user clicked directly on a 3D Truck or Airborne Drone!
      const unitHits = raycaster.intersectObjects(layerStore.hitMeshes, false);
      if (unitHits.length > 0) {
        const meta = unitHits[0].object.userData as {
          unitKind?: 'DRONE' | 'VAN';
          unitId?: string;
        };
        if (meta.unitKind && meta.unitId) {
          setFollowedUnit({ kind: meta.unitKind, id: meta.unitId });
          setCameraMode(meta.unitKind === 'DRONE' ? 'DRONE_FOLLOW' : 'STREET_CHASE');
          if (meta.unitKind === 'VAN') {
            onSelectVehicle(meta.unitId);
          }
          return;
        }
      }

      // Ground plane click based on active interactive tool
      const tool = activeToolRef.current;
      if (tool === 'FOLLOW_UNIT') return;

      if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
        const gx = Number(Math.max(-42, Math.min(42, hitPoint.x)).toFixed(2));
        const gz = Number(Math.max(-42, Math.min(42, hitPoint.z)).toFixed(2));

        if (tool === 'DROP_FLOOD' || tool === 'DROP_JAM') {
          const hazardKind: UrbanHazardKind =
            tool === 'DROP_FLOOD' ? 'FLOOD_ZONE' : 'TRAFFIC_JAM';
          setTwinState((prev) =>
            addHazardToUrbanTwin(prev, {
              x: gx,
              z: gz,
              kind: hazardKind,
            }),
          );
        } else if (tool === 'ADD_URGENT_STOP') {
          setTwinState((prev) => {
            const { state: next, insertedStop } = insertUrgentStopIntoUrbanTwin(prev, {
              x: gx,
              z: gz,
              coldChainClass: 'CHILLED',
            });
            const latLng = urbanXZToLatLng({ x: insertedStop.x, z: insertedStop.z });
            onAddCustomStop({
              position: latLng,
              weightKg: 340,
              coldChainClass: 'CHILLED',
              customerName: insertedStop.name,
              customerNameVi: insertedStop.name,
              district: insertedStop.district,
            });
            return next;
          });
        }
      }
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      orbitRef.current.distance = Math.max(
        34,
        Math.min(125, orbitRef.current.distance + (e.deltaY > 0 ? 4.5 : -4.5)),
      );
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    domEl.addEventListener('wheel', handleWheel, { passive: false });

    // Responsive ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const rw = Math.max(240, Math.floor(entry.contentRect.width));
      const rh = Math.max(200, Math.floor(entry.contentRect.height));
      camera.aspect = rw / rh;
      camera.updateProjectionMatrix();
      renderer.setSize(rw, rh);
    });
    resizeObserver.observe(host);

    // 60fps / 120Hz Animation Loop with visibilitychange + IntersectionObserver GPU Zero-Waste Gating
    let rafId = 0;
    let simClock = 14.5; // Start offset so drones and trucks are mid-corridor immediately on frame 1!
    let lastTs = performance.now();
    let hudSyncAccum = 0;
    let isVisibleInViewport = true;
    let isLoopActive = false;
    const motionQuery =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    let reducedMotion = motionQuery ? motionQuery.matches : false;
    const fpsMeter = createFrameTelemetryMeter(500);

    const desiredCamPos = new THREE.Vector3();
    const desiredLookAt = new THREE.Vector3();
    const currentLookAt = new THREE.Vector3(3, 3.5, 2);
    // Initial camera position on frame 0 matching Isometric framing
    camera.position.set(38, 56, 60);
    camera.lookAt(currentLookAt);

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      isLoopActive = false;
      if (fpsPillRef.current) fpsPillRef.current.textContent = 'IDLE · 0 GPU';
    };

    const animate = (now: number) => {
      if (document.hidden || !isVisibleInViewport) {
        stopLoop();
        return;
      }

      const dt = clampFrameDeltaSeconds(now, lastTs, 0.05);
      lastTs = now;
      const sample = fpsMeter.recordFrame(now);
      if (sample && fpsPillRef.current) {
        fpsPillRef.current.textContent = `${sample.fps} FPS · ${sample.frameTimeMs.toFixed(1)}ms`;
      }

      const motionScale = reducedMotion ? 0.25 : 1;

      if (runningRef.current) {
        simClock += dt * motionScale * (0.65 + speedMultRef.current * 0.25);
      }

      const currTwin = twinStateRef.current;

      // 1. Animate Ground Refrigerated Vans along A* / CVRP Routes
      const vanPositions = new Map<string, { pos: THREE.Vector3; heading: number }>();
      for (const van of currTwin.vans) {
        const bundle = layerStore.vanBundles.find((b) => b.vehicleId === van.vehicleId);
        if (!bundle || van.waypointsXZ.length < 2) continue;

        const speedFactor = (van.speedKmh / 44) * 0.019;
        const progress = (van.progressOffset + simClock * speedFactor) % 1;
        const sample = samplePolylineXZAtProgress(van.waypointsXZ, progress);

        bundle.root.position.set(sample.x, 0.14, sample.z);
        bundle.root.rotation.y = sample.headingRad;

        const pulse = reducedMotion
          ? 1
          : 1 + Math.sin(now * 0.008 + van.progressOffset * 10) * 0.18;
        bundle.underglow.scale.set(pulse, pulse, 1);

        vanPositions.set(van.vehicleId, {
          pos: bundle.root.position.clone(),
          heading: sample.headingRad,
        });
      }

      // 2. Animate Autonomous Quadcopter Cold-Chain Drones along 3D Bezier Arcs
      const dronePositions = new Map<
        string,
        { pos: THREE.Vector3; heading: number; altM: number }
      >();
      for (const drone of currTwin.drones) {
        const bundle = layerStore.droneBundles.find((b) => b.droneId === drone.droneId);
        if (!bundle || drone.sampledArc3D.length < 2) continue;

        // Smooth airborne cruise oscillation across [0.22, 0.80] so quadcopters stay dramatically aloft
        const cycle = (drone.phaseOffset * Math.PI * 2 + simClock * 0.34);
        const raw = 0.22 + 0.58 * (0.5 - 0.5 * Math.cos(cycle));
        const forward = Math.sin(cycle) >= 0;
        const sample = sampleDroneArcAtProgress(drone.sampledArc3D, raw);
        const heading = forward ? sample.headingRad : sample.headingRad + Math.PI;

        bundle.root.position.set(sample.x, sample.y, sample.z);
        bundle.root.rotation.y = heading;
        bundle.root.rotation.x = 0.15;

        // Spin all 4 rotors rapidly (calmed cleanly under prefers-reduced-motion)
        for (let rIdx = 0; rIdx < bundle.rotors.length; rIdx++) {
          bundle.rotors[rIdx].rotation.y += dt * motionScale * (rIdx % 2 === 0 ? 36 : -36);
        }

        // Update vertical altitude drop-line to ground
        const linePos = bundle.dropLine.geometry.attributes
          .position as THREE.BufferAttribute;
        linePos.setXYZ(0, sample.x, 0.08, sample.z);
        linePos.setXYZ(1, sample.x, sample.y - 0.55, sample.z);
        linePos.needsUpdate = true;
        bundle.dropLine.computeLineDistances();

        bundle.groundRing.position.set(sample.x, 0.09, sample.z);

        // Leading luminous packet bead streaming ahead along arc
        const beadT = Math.max(0.06, Math.min(0.94, raw + (forward ? 0.12 : -0.12)));
        const beadSample = sampleDroneArcAtProgress(drone.sampledArc3D, beadT);
        bundle.pulseBead.position.set(beadSample.x, beadSample.y, beadSample.z);

        dronePositions.set(drone.droneId, {
          pos: bundle.root.position.clone(),
          heading,
          altM: sample.altitudeM,
        });
      }

      // 3. Animate Pulsing Storm-Flood & Traffic Jam Hazard Domes
      for (let i = 0; i < layerStore.hazardBundles.length; i++) {
        const hb = layerStore.hazardBundles[i];
        if (reducedMotion) {
          hb.rippleA.scale.set(0.85, 0.85, 1);
          (hb.rippleA.material as THREE.MeshBasicMaterial).opacity = 0.45;
          hb.rippleB.scale.set(0.6, 0.6, 1);
          (hb.rippleB.material as THREE.MeshBasicMaterial).opacity = 0.3;
          (hb.dome.material as THREE.MeshBasicMaterial).opacity = 0.24;
        } else {
          const phase = (now * 0.00085 + i * 0.33) % 1;
          const scaleA = 0.45 + phase * 0.72;
          hb.rippleA.scale.set(scaleA, scaleA, 1);
          (hb.rippleA.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.9;

          const phaseB = (phase + 0.5) % 1;
          const scaleB = 0.45 + phaseB * 0.72;
          hb.rippleB.scale.set(scaleB, scaleB, 1);
          (hb.rippleB.material as THREE.MeshBasicMaterial).opacity = (1 - phaseB) * 0.75;

          const domePulse = 0.22 + Math.sin(now * 0.004 + i) * 0.07;
          (hb.dome.material as THREE.MeshBasicMaterial).opacity = domePulse;
          hb.apexBeacon.rotation.y += dt * 1.8;
        }
      }

      // 4. Smooth Camera Controller (ISOMETRIC | DRONE FOLLOW | STREET CHASE)
      const mode = cameraModeRef.current;
      const targetRef = followedUnitRef.current;
      landmarkLabelsGroup.visible = mode === 'ISOMETRIC';

      if (mode === 'DRONE_FOLLOW') {
        const dId =
          targetRef.kind === 'DRONE' ? targetRef.id : currTwin.drones[0]?.droneId ?? 'DRN-01';
        const dState = dronePositions.get(dId);
        if (dState) {
          // Dramatic cinematic 3/4 aerial pursuit framing drone + violet arc + skyline/floods below
          const backX = -Math.sin(dState.heading) * 15.5;
          const backZ = -Math.cos(dState.heading) * 15.5;
          const sideX = Math.cos(dState.heading) * 9.0;
          const sideZ = -Math.sin(dState.heading) * 9.0;
          desiredCamPos.set(
            dState.pos.x + backX + sideX,
            dState.pos.y + 8.5,
            dState.pos.z + backZ + sideZ,
          );
          desiredLookAt.set(
            dState.pos.x + Math.sin(dState.heading) * 3.2,
            dState.pos.y - 2.6,
            dState.pos.z + Math.cos(dState.heading) * 3.2,
          );

          hudSyncAccum += dt;
          if (hudSyncAccum > 0.2) {
            hudSyncAccum = 0;
            const deg = ((dState.heading * 180) / Math.PI + 360) % 360;
            setLiveTelemetry({
              altitudeM: Number(Math.max(45, Math.min(110, dState.altM)).toFixed(1)),
              headingDeg: Math.round(deg),
            });
          }
        }
      } else if (mode === 'STREET_CHASE') {
        const vId =
          targetRef.kind === 'VAN' ? targetRef.id : currTwin.vans[1]?.vehicleId ?? 'VEH-F02';
        const vState = vanPositions.get(vId);
        if (vState) {
          const backX = -Math.sin(vState.heading) * 13.5;
          const backZ = -Math.cos(vState.heading) * 13.5;
          const sideX = Math.cos(vState.heading) * 5.5;
          const sideZ = -Math.sin(vState.heading) * 5.5;
          desiredCamPos.set(
            vState.pos.x + backX + sideX,
            9.0,
            vState.pos.z + backZ + sideZ,
          );
          desiredLookAt.set(
            vState.pos.x + Math.sin(vState.heading) * 4.5,
            1.6,
            vState.pos.z + Math.cos(vState.heading) * 4.5,
          );
        }
      } else {
        // ISOMETRIC tactical command overview
        const orb = orbitRef.current;
        const rHoriz = orb.distance * Math.cos(orb.pitch);
        const camY = orb.distance * Math.sin(orb.pitch);
        desiredCamPos.set(
          orb.target.x + Math.sin(orb.yaw) * rHoriz,
          camY,
          orb.target.z + Math.cos(orb.yaw) * rHoriz,
        );
        desiredLookAt.copy(orb.target);
      }

      const lerpAlpha = frameRateIndependentLerp(5.8, dt);
      camera.position.lerp(desiredCamPos, lerpAlpha);
      currentLookAt.lerp(desiredLookAt, lerpAlpha);
      camera.lookAt(currentLookAt);

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    };

    const startLoop = () => {
      if (isLoopActive || document.hidden || !isVisibleInViewport) return;
      isLoopActive = true;
      lastTs = performance.now();
      fpsMeter.reset(lastTs);
      rafId = window.requestAnimationFrame(animate);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    const handleReducedMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
    };

    const intersectionObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry) return;
              isVisibleInViewport = entry.isIntersecting;
              if (isVisibleInViewport && !document.hidden) {
                startLoop();
              } else {
                stopLoop();
              }
            },
            { threshold: 0.05 },
          )
        : null;
    intersectionObserver?.observe(host);

    document.addEventListener('visibilitychange', handleVisibilityChange);
    motionQuery?.addEventListener('change', handleReducedMotionChange);
    startLoop();

    return () => {
      stopLoop();
      intersectionObserver?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      motionQuery?.removeEventListener('change', handleReducedMotionChange);
      resizeObserver.disconnect();
      domEl.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      domEl.removeEventListener('wheel', handleWheel);
      sceneLayersRef.current = null;
      windowTexCyan.dispose();
      windowTexTeal.dispose();
      disposeObjectTree(scene);
      renderer.dispose();
      if (domEl.parentNode === host) {
        host.removeChild(domEl);
      }
    };
  }, [onAddCustomStop, onSelectVehicle]);

  const handleSimulateMonsoon = useCallback(() => {
    setTwinState((prev) => applyMonsoonStormPreset(prev));
  }, []);

  const handleClearHazards = useCallback(() => {
    setTwinState((prev) => clearAllHazards(prev));
  }, []);

  const handleResetCamera = useCallback(() => {
    orbitRef.current.yaw = 0.54;
    orbitRef.current.pitch = 0.67;
    orbitRef.current.distance = 84;
    setCameraMode('ISOMETRIC');
  }, []);

  useEffect(() => {
    const onReset = () => handleResetCamera();
    window.addEventListener('fleetpulse:reset-camera', onReset);
    return () => window.removeEventListener('fleetpulse:reset-camera', onReset);
  }, [handleResetCamera]);

  const handleSelectTarget = useCallback(
    (kind: 'DRONE' | 'VAN', id: string) => {
      setFollowedUnit({ kind, id });
      setCameraMode(kind === 'DRONE' ? 'DRONE_FOLLOW' : 'STREET_CHASE');
      if (kind === 'VAN') {
        onSelectVehicle(id);
      }
    },
    [onSelectVehicle],
  );

  // Build Floating Target Telemetry HUD when following a Drone or Van
  const activeTargetHud = useMemo<ActiveTargetHud | null>(() => {
    if (cameraMode === 'ISOMETRIC') return null;

    if (cameraMode === 'DRONE_FOLLOW') {
      const drone =
        twinState.drones.find(
          (d) => followedUnit.kind === 'DRONE' && d.droneId === followedUnit.id,
        ) ?? twinState.drones[0];
      if (!drone) return null;
      const isBypass = drone.status === 'FLOOD_AIR_BYPASS';
      const displayAlt = Math.max(52, Math.min(drone.peakAltitudeM, liveTelemetry.altitudeM));
      return {
        kind: 'DRONE',
        id: drone.droneId,
        title: `${drone.droneId} · ${drone.callsign}`,
        subtitle: `${drone.origin.label} -> ${drone.destination.stopCode}`,
        tempLabel: `${drone.coldBoxTempC.toFixed(1)}°C`,
        metricMidLabel: `ALT ${displayAlt.toFixed(0)}m`,
        metricRightLabel: `BAT ${drone.batterySocPct}%`,
        extraLabel: isBypass
          ? `Bypassing Flood · -${drone.slaMinutesSaved.toFixed(0)}m SLA`
          : `Air Express · -${drone.slaMinutesSaved.toFixed(0)}m SLA`,
        badgeText: isBypass
          ? 'FLOOD AIR-BYPASS'
          : drone.status === 'URGENT_AIR_DROP'
            ? 'URGENT STAT DROP'
            : 'AIRSPACE CRUISE',
        accentColor: drone.color,
      };
    }

    const van =
      twinState.vans.find(
        (v) => followedUnit.kind === 'VAN' && v.vehicleId === followedUnit.id,
      ) ?? twinState.vans[1] ?? twinState.vans[0];
    if (!van) return null;

    return {
      kind: 'VAN',
      id: van.vehicleId,
      title: `${van.plate} · ${van.driver}`,
      subtitle: `${van.coldChainClass} REEFER · ${van.stopIds.length} stops · ${van.activeDistanceKm.toFixed(1)} km`,
      tempLabel: `${van.currentTempC.toFixed(1)}°C`,
      metricMidLabel: `${van.speedKmh} km/h`,
      metricRightLabel: van.isRerouted
        ? `+${van.detourKm.toFixed(1)} km`
        : `A* ${van.solveLatencyMs.toFixed(2)}ms`,
      extraLabel: van.isRerouted
        ? `Rerouted around hazard in ${van.solveLatencyMs.toFixed(2)}ms`
        : `Express Corridor · ${van.activeDistanceKm.toFixed(1)} km`,
      badgeText: van.isRerouted ? 'HAZARD REROUTED' : 'NOMINAL CORRIDOR',
      accentColor: van.isRerouted ? '#F59E0B' : van.color,
    };
  }, [cameraMode, followedUnit, twinState.drones, twinState.vans, liveTelemetry.altitudeM]);

  const { kpis } = twinState;
  const cursorClass =
    activeTool === 'FOLLOW_UNIT' ? 'cursor-grab' : 'cursor-crosshair';

  return (
    <div
      data-testid="urban-city-twin-3d"
      className="relative w-full h-full overflow-hidden bg-[#060E1D] select-none"
    >
      {/* 60fps Three.js WebGL Stage */}
      <div
        ref={hostRef}
        data-testid="urban-twin-canvas-host"
        className={`w-full h-full ${cursorClass}`}
      />

      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#060E1D] text-[#E2E8F0] p-6 text-center">
          <div className="max-w-sm rounded-xl border border-[#1E3A5F] bg-[#0B1528] p-4">
            <p className="text-sm font-bold text-[#38BDF8]">3D WebGL Stage Unavailable</p>
            <p className="text-xs text-[#94A3B8] mt-1">{webglError}</p>
          </div>
        </div>
      )}

      {/* COMPACT SLEEK TOP OVERLAY: Row 1 KPI + Storm Alert | Row 2 Single-Row Tool & Storm Controls */}
      <div className="pointer-events-none absolute top-2 left-2.5 right-2.5 z-10 flex flex-col gap-1.5">
        {/* Row 1: Compact Telemetry KPI Strip + Active Hazard Badge */}
        <div
          className="flex flex-wrap items-center justify-between gap-1.5"
          data-testid="twin-kpi-strip"
        >
          <div className="pointer-events-auto flex flex-wrap items-center gap-x-2 gap-y-0.5 px-2.5 py-1 rounded-lg bg-[#071122]/88 backdrop-blur-md border border-[#1E3A5F] shadow-lg text-[#F8FAFC]">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#22D3EE] animate-pulse shrink-0" />
              <span className="font-mono-tech text-[10px] font-bold whitespace-nowrap">
                {kpis.activeGroundVans} VANS + {kpis.airborneDrones} DRONES
              </span>
            </div>
            <span className="text-[#334155]">|</span>
            <span className="font-mono-tech text-[10px] font-bold text-[#34D399] whitespace-nowrap">
              -{kpis.distanceSavedPct.toFixed(1)}% DIST
            </span>
            <span className="hidden sm:inline text-[#334155]">|</span>
            <span
              data-testid="twin-solve-latency"
              className="hidden sm:inline font-mono-tech text-[10px] font-bold text-[#38BDF8] whitespace-nowrap"
            >
              A* {kpis.rerouteSolveLatencyMs.toFixed(2)}ms
            </span>
            <span className="hidden xl:inline text-[#334155]">|</span>
            <span className="hidden xl:inline font-mono-tech text-[10px] font-bold text-[#67E8F9] whitespace-nowrap">
              COLD {kpis.coldChainCompliancePct}%
            </span>
            <span className="hidden xl:inline text-[#334155]">|</span>
            <span className="hidden xl:inline font-mono-tech text-[10px] font-bold text-[#C084FC] whitespace-nowrap">
              SLA {kpis.slaOnTimeRatePct.toFixed(1)}%
            </span>
            <span className="text-[#334155]">|</span>
            <span
              data-testid="twin-fps-pill"
              className="inline-flex items-center gap-1 font-mono-tech text-[10px] font-bold text-[#34D399] whitespace-nowrap"
              title="Throttled 500ms WebGL frame telemetry (zero 60Hz React re-renders)"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#34D399] shrink-0" />
              <span ref={fpsPillRef}>60 FPS · 16.7ms</span>
            </span>
          </div>

          {kpis.activeHazards > 0 && (
            <div
              data-testid="twin-hazard-alert-pill"
              className="pointer-events-auto flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#450A0A]/92 backdrop-blur-md border border-[#EF4444]/75 text-[#FECACA] shadow-lg font-mono-tech text-[10px] font-bold whitespace-nowrap"
            >
              <AlertTriangleIcon className="w-3.5 h-3.5 text-[#F87171] shrink-0" />
              <span>
                {kpis.activeHazards} HAZARDS · {kpis.reroutedVansCount} REROUTED · DRONES -
                {kpis.totalSlaMinutesSaved.toFixed(0)}m SLA
              </span>
            </div>
          )}
        </div>

        {/* Row 2: Unified Single-Row Click Tool Selector + 1-Click Monsoon Storm & Clear */}
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div
            data-testid="twin-tool-toolbar"
            className="pointer-events-auto inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-[#071122]/88 backdrop-blur-md border border-[#1E3A5F] shadow-lg"
          >
            <button
              type="button"
              onClick={() => setActiveTool('DROP_FLOOD')}
              data-testid="tool-drop-flood"
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                activeTool === 'DROP_FLOOD'
                  ? 'bg-[#DC2626] text-white shadow-sm'
                  : 'text-[#CBD5E1] hover:bg-[#132542]'
              }`}
            >
              <CloudStormIcon className="w-3 h-3 shrink-0" />
              <span>{lang === 'vi' ? 'Thả Ngập' : 'Drop Flood'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTool('DROP_JAM')}
              data-testid="tool-drop-jam"
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                activeTool === 'DROP_JAM'
                  ? 'bg-[#D97706] text-white shadow-sm'
                  : 'text-[#CBD5E1] hover:bg-[#132542]'
              }`}
            >
              <AlertTriangleIcon className="w-3 h-3 shrink-0" />
              <span>{lang === 'vi' ? 'Kẹt Xe' : 'Jam'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTool('ADD_URGENT_STOP')}
              data-testid="tool-add-urgent-stop"
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                activeTool === 'ADD_URGENT_STOP'
                  ? 'bg-[#059669] text-white shadow-sm'
                  : 'text-[#CBD5E1] hover:bg-[#132542]'
              }`}
            >
              <MapPinPlusIcon className="w-3 h-3 shrink-0" />
              <span className="hidden sm:inline">
                {lang === 'vi' ? 'Điểm Hỏa Tốc' : 'Urgent Stop'}
              </span>
              <span className="sm:hidden">Stop</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTool('FOLLOW_UNIT')}
              data-testid="tool-follow-unit"
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                activeTool === 'FOLLOW_UNIT'
                  ? 'bg-[#0284C7] text-white shadow-sm'
                  : 'text-[#CBD5E1] hover:bg-[#132542]'
              }`}
            >
              <CrosshairIcon className="w-3 h-3 shrink-0" />
              <span className="hidden md:inline">
                {lang === 'vi' ? 'Theo Dõi' : 'Follow'}
              </span>
            </button>
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleSimulateMonsoon}
              data-testid="simulate-monsoon-btn"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#991B1B]/95 hover:bg-[#B91C1C] border border-[#F87171]/60 text-white text-[10px] font-extrabold whitespace-nowrap shadow-lg transition-all cursor-pointer"
            >
              <CloudStormIcon className="w-3 h-3 text-[#FCA5A5] shrink-0" />
              <span className="hidden sm:inline">
                {lang === 'vi'
                  ? 'Bão Mùa Mưa (3 Vùng Ngập)'
                  : 'Simulate Monsoon Storm (3 Floods)'}
              </span>
              <span className="sm:hidden">Monsoon Storm (3)</span>
            </button>

            {kpis.activeHazards > 0 && (
              <button
                type="button"
                onClick={handleClearHazards}
                data-testid="clear-hazards-btn"
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[#0B172A]/92 hover:bg-[#162945] border border-[#334155] text-[#E2E8F0] text-[10px] font-bold whitespace-nowrap shadow-lg transition-all cursor-pointer"
              >
                <RotateCcwIcon className="w-3 h-3 shrink-0" />
                <span>{lang === 'vi' ? 'Xóa' : 'Clear'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* FLOATING LIVE TARGET TELEMETRY HUD (visible in Drone Follow / Street Chase) */}
      {activeTargetHud && (
        <div
          data-testid="follow-target-hud"
          className="absolute bottom-14 left-1/2 -translate-x-1/2 z-20 w-[min(92%,440px)] rounded-xl bg-[#071122]/92 backdrop-blur-md border shadow-2xl px-3.5 py-2.5 text-[#F8FAFC]"
          style={{ borderColor: activeTargetHud.accentColor }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0 animate-pulse"
                style={{ backgroundColor: activeTargetHud.accentColor }}
              />
              <span className="font-mono-tech text-xs sm:text-sm font-extrabold truncate">
                {activeTargetHud.title}
              </span>
            </div>
            <span
              className="font-mono-tech text-[9px] sm:text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 text-[#04101F]"
              style={{ backgroundColor: activeTargetHud.accentColor }}
            >
              {activeTargetHud.badgeText}
            </span>
          </div>

          <p className="text-[10.5px] text-[#94A3B8] font-mono-tech truncate mt-0.5">
            {activeTargetHud.subtitle}
          </p>

          <div className="grid grid-cols-3 gap-1.5 mt-2 pt-2 border-t border-[#1E3A5F]/80 font-mono-tech text-[10.5px]">
            <div className="flex items-center gap-1 text-[#67E8F9] font-bold">
              <SnowflakeIcon className="w-3 h-3 shrink-0" />
              <span>{activeTargetHud.tempLabel}</span>
            </div>
            <div className="text-center text-[#E2E8F0] font-bold">
              {activeTargetHud.metricMidLabel}
            </div>
            <div className="text-right text-[#C084FC] font-bold truncate">
              {activeTargetHud.metricRightLabel}
            </div>
          </div>

          <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono-tech">
            <span className="text-[#34D399] font-bold truncate">
              {activeTargetHud.extraLabel}
            </span>
            <button
              type="button"
              onClick={handleResetCamera}
              data-testid="exit-follow-cam-btn"
              className="text-[#94A3B8] hover:text-white underline cursor-pointer shrink-0 ml-2"
            >
              Overview
            </button>
          </div>
        </div>
      )}

      {/* BOTTOM BAR: Crisp Single-Line Camera Presets + Compact Drone/Van Follow Strip */}
      <div className="absolute bottom-2 left-2.5 right-2.5 z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 pointer-events-none">
        {/* Camera Mode Pills */}
        <div
          data-testid="camera-mode-bar"
          className="pointer-events-auto inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-[#071122]/90 backdrop-blur-md border border-[#1E3A5F] shadow-lg self-start shrink-0"
        >
          <span className="hidden lg:inline-flex items-center gap-1 px-1.5 text-[9.5px] font-bold uppercase tracking-wider text-[#64748B]">
            <VideoCamIcon className="w-3 h-3 text-[#38BDF8]" />
          </span>
          {(
            [
              ['ISOMETRIC', 'Isometric'],
              ['DRONE_FOLLOW', 'Drone Follow'],
              ['STREET_CHASE', 'Street Chase'],
            ] as const
          ).map(([modeKey, label]) => (
            <button
              key={modeKey}
              type="button"
              onClick={() => {
                if (modeKey === 'DRONE_FOLLOW' && followedUnit.kind !== 'DRONE') {
                  setFollowedUnit({ kind: 'DRONE', id: 'DRN-01' });
                } else if (modeKey === 'STREET_CHASE' && followedUnit.kind !== 'VAN') {
                  setFollowedUnit({ kind: 'VAN', id: 'VEH-F02' });
                }
                setCameraMode(modeKey);
              }}
              data-testid={`cam-mode-${modeKey.toLowerCase()}`}
              className={`px-2 py-1 rounded-md text-[10px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                cameraMode === modeKey
                  ? 'bg-[#0EA5E9] text-[#04101F]'
                  : 'text-[#CBD5E1] hover:bg-[#132542]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Clickable Autonomous Drone + Reefer Van Quick-Lock Strip */}
        <div
          data-testid="twin-fleet-strip"
          className="pointer-events-auto flex items-center gap-1 overflow-x-auto max-w-full p-0.5 rounded-lg bg-[#071122]/90 backdrop-blur-md border border-[#1E3A5F] shadow-lg"
        >
          {twinState.drones.map((drone) => {
            const locked =
              cameraMode === 'DRONE_FOLLOW' &&
              followedUnit.kind === 'DRONE' &&
              followedUnit.id === drone.droneId;
            return (
              <button
                key={drone.droneId}
                type="button"
                onClick={() => handleSelectTarget('DRONE', drone.droneId)}
                data-testid={`follow-chip-${drone.droneId}`}
                className={`inline-flex items-center gap-1 px-1.5 py-1 rounded-md font-mono-tech text-[9.5px] font-bold whitespace-nowrap transition-all cursor-pointer border ${
                  locked
                    ? 'bg-[#3B0764] border-[#C084FC] text-[#F3E8FF]'
                    : 'bg-[#0F1E36]/80 border-[#1E3A5F] text-[#CBD5E1] hover:border-[#38BDF8]'
                }`}
              >
                <DroneIcon className="w-3 h-3 shrink-0" />
                <span>{drone.droneId}</span>
                <span className="text-[9px] text-[#C084FC]">
                  {drone.peakAltitudeM.toFixed(0)}m
                </span>
              </button>
            );
          })}

          {twinState.vans.slice(1, 2).map((van) => {
            const locked =
              cameraMode === 'STREET_CHASE' &&
              followedUnit.kind === 'VAN' &&
              followedUnit.id === van.vehicleId;
            return (
              <button
                key={van.vehicleId}
                type="button"
                onClick={() => handleSelectTarget('VAN', van.vehicleId)}
                data-testid={`follow-chip-${van.vehicleId}`}
                className={`hidden sm:inline-flex items-center gap-1 px-1.5 py-1 rounded-md font-mono-tech text-[9.5px] font-bold whitespace-nowrap transition-all cursor-pointer border ${
                  locked
                    ? 'bg-[#0F3F47] border-[#2DD4BF] text-[#CCFBF1]'
                    : 'bg-[#0F1E36]/80 border-[#1E3A5F] text-[#CBD5E1] hover:border-[#14B8A6]'
                }`}
              >
                <TruckIcon className="w-3 h-3 shrink-0" />
                <span>{van.plate.replace('VN-', '')}</span>
                {van.isRerouted && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Subtle Bottom-Center Live Action Hint (Desktop only, non-blocking) */}
      <div className="pointer-events-none hidden 2xl:flex absolute bottom-12 left-1/2 -translate-x-1/2 z-10 px-3 py-1 rounded-full bg-[#071122]/80 border border-[#1E3A5F]/70 text-[10.5px] font-mono-tech text-[#94A3B8]">
        {twinState.lastEventMessage}
      </div>
    </div>
  );
};

export default UrbanCityTwin3D;
