import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  SkyDiurnalPMREM,
  StudioStageRuntime,
  HoverCalloutManager,
  createArchitecturalConcretePbr,
  createAtmosphericSkyMaterial,
  createBrushedMetalPbr,
  createForgedCarbonPbr,
  createInteriorParallaxMaterial,
  createItalianTravertinePbr,
  createVolumetricFieldMaterial,
  createWaterFresnelMaterial,
  dampValue,
  dampVector3,
  updateInteriorParallaxUniforms,
  updateSkyUniforms,
  updateVolumetricFieldUniforms,
  updateWaterUniforms,
  type CalloutAnchor,
  type ProjectedCalloutPin,
} from '../graphics';
import {
  evaluateMonsoonAtmosphere,
  type MonsoonWeatherPreset,
} from '../graphics/saigonMonsoonAtmosphere';
import {
  bakeSaigonMonsoonTerrainPbr,
  createSaigonDisplacedTerrainGeometry,
} from '../graphics/saigonTerrainFoundry';
import {
  sampleDroneArcAtProgress,
  samplePolylineXZAtProgress,
  type UrbanBuildingSpec,
  type UrbanDroneMission,
  type UrbanGroundVan,
  type UrbanTwinState,
} from './urbanDroneTwinEngine';
import {
  createFleetActivityState,
  evaluateLivingWorldCue,
  selectFleetActivityPhase,
  stepFleetActivityFrame,
  toggleFleetActivityAutoCycle,
  type FleetActivityPhaseId,
  type FleetActivityState,
} from './fleetActivityDirector';
import {
  createLivingSaigonActors,
  type LivingSaigonActorsBundle,
} from './livingSaigonActors';
import {
  createFleetTourState,
  evaluateFleetTourPose,
  jumpToFleetTourStop,
  startFleetTour,
  stepFleetTourState,
  stopFleetTour,
  toggleFleetTour,
  type FleetTourState,
} from './fleetTourEngine';

export type TwinCameraMode = 'ISOMETRIC' | 'DRONE_FOLLOW' | 'STREET_CHASE' | 'GIS_SYNC';

export interface TwinOverlayLayers {
  readonly cvrpRoutes: boolean;
  readonly floodInundation: boolean;
  readonly thermalDrift: boolean;
  readonly droneGeofences: boolean;
}

export interface SaigonSceneCallbacks {
  readonly onUnitPicked: (kind: 'DRONE' | 'VAN', id: string) => void;
  readonly onGroundClicked: (x: number, z: number) => void;
  readonly onHoverChanged: (id: string | null) => void;
  readonly onActivityStateChanged?: (state: FleetActivityState) => void;
  readonly onTourStateChanged?: (state: FleetTourState, stopChanged: boolean) => void;
  readonly onTelemetryTick: (payload: {
    fps: number;
    frameTimeMs: number;
    altitudeM: number;
    headingDeg: number;
    calloutPins: ProjectedCalloutPin[];
  }) => void;
}

interface DynamicVanBundle {
  readonly vehicleId: string;
  readonly root: THREE.Group;
  readonly strobeMat: THREE.MeshBasicMaterial;
  readonly thermalAura: THREE.Mesh;
  readonly thermalAuraMat: THREE.ShaderMaterial;
  readonly hitMesh: THREE.Mesh;
  readonly lastPos: THREE.Vector3;
  lastHeading: number;
}

interface DynamicDroneBundle {
  readonly droneId: string;
  readonly root: THREE.Group;
  readonly rotorInstanced: THREE.InstancedMesh;
  readonly rotorOffsets: ReadonlyArray<readonly [number, number]>;
  rotorAngle: number;
  readonly dropLine: THREE.Line;
  readonly dropLineMat: THREE.LineDashedMaterial;
  readonly groundRing: THREE.Mesh;
  readonly groundRingMat: THREE.MeshBasicMaterial;
  readonly hitMesh: THREE.Mesh;
  readonly lastPos: THREE.Vector3;
  lastHeading: number;
  lastAltM: number;
}

interface DynamicFloodBundle {
  readonly hazardId: string;
  readonly kind: 'FLOOD_ZONE' | 'TRAFFIC_JAM';
  readonly root: THREE.Group;
  readonly ringMesh: THREE.Mesh;
  readonly barrierMat: THREE.ShaderMaterial;
  readonly waterMat?: THREE.ShaderMaterial;
}

interface TrafficAgent {
  ax: number;
  az: number;
  bx: number;
  bz: number;
  offset: number;
  speed: number;
  laneOffset: number;
  isTail: boolean;
}

interface RainDropSeed {
  x: number;
  y: number;
  z: number;
  speed: number;
  len: number;
}

// Reusable scratch objects outside rAF (ZERO new THREE.* inside onFrame!)
const _dummyObj = new THREE.Object3D();
const _desiredCamPos = new THREE.Vector3();
const _desiredLookAt = new THREE.Vector3();
const _currentLookAt = new THREE.Vector3(6, 4.5, 4);
const _ndc = new THREE.Vector2();
const _groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _hitPt = new THREE.Vector3();

const FLOOD_WATER_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const FLOOD_WATER_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uDeepColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uEdgeColor;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vec2 centered = (vUv - 0.5) * 2.0;
    float r = length(centered);
    if (r > 1.0) discard;

    // Concentric monsoon raindrop ripples (O(1) single-pass SwiftShader fast!)
    float rip1 = sin(r * 18.0 - uTime * 3.8) * 0.5 + 0.5;
    float rip2 = sin(length(centered - vec2(0.28, -0.22)) * 22.0 - uTime * 4.6) * 0.5 + 0.5;
    float rip3 = sin(length(centered + vec2(0.32, 0.18)) * 20.0 - uTime * 4.1) * 0.5 + 0.5;
    float ripple = (rip1 * 0.48 + rip2 * 0.28 + rip3 * 0.24);

    vec3 V = normalize(cameraPosition - vWorldPos);
    float fresnel = 0.08 + 0.92 * pow(1.0 - max(V.y, 0.05), 3.6);
    vec3 waterCol = mix(uDeepColor, uHorizonColor * 1.15, clamp(fresnel * 0.72 + ripple * 0.22, 0.0, 0.92));

    // Glowing red-cyan flood crest shoreline rim
    float rim = smoothstep(0.76, 0.98, r);
    vec3 col = mix(waterCol, uEdgeColor, rim * 0.82);
    float alpha = (1.0 - smoothstep(0.92, 1.0, r)) * (0.76 + rim * 0.22);

    gl_FragColor = vec4(col, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function createFloodWaterShaderMaterial(): THREE.ShaderMaterial {
  const mat = new THREE.ShaderMaterial({
    vertexShader: FLOOD_WATER_VERT,
    fragmentShader: FLOOD_WATER_FRAG,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uDeepColor: { value: new THREE.Color('#092947') },
      uHorizonColor: { value: new THREE.Color('#3886b8') },
      uEdgeColor: { value: new THREE.Color('#f87171') },
    },
  });
  mat.userData.tvtCustomShader = 'FloodWaterGLSL';
  return mat;
}
const _boatTuples: Array<[number, number, number, number]> = [
  [0, 0, 0, 1],
  [0, 0, 0, 1],
  [0, 0, 0, 0],
];

function disposeSubtree(group: THREE.Object3D): void {
  group.traverse((child) => {
    if (child instanceof THREE.Mesh || child instanceof THREE.Line) {
      child.geometry?.dispose();
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      for (const mat of mats) {
        if (mat && !mat.userData?.sharedMaterial) {
          mat.dispose();
        }
      }
    }
  });
}

function createCurvedSaigonRiverGeometry(
  riverPoints: ReadonlyArray<{ x: number; z: number }>,
  lengthSegs = 112,
  widthSegs = 6,
  halfWidth = 3.55,
): { geometry: THREE.BufferGeometry; curve: THREE.CatmullRomCurve3 } {
  const vecs = riverPoints.map((p) => new THREE.Vector3(p.x, -0.22, p.z));
  const curve = new THREE.CatmullRomCurve3(vecs);
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const pt = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const side = new THREE.Vector3();

  for (let i = 0; i <= lengthSegs; i++) {
    const u = i / lengthSegs;
    curve.getPoint(u, pt);
    curve.getTangent(u, tan).normalize();
    side.set(-tan.z, 0, tan.x).normalize();

    for (let j = 0; j <= widthSegs; j++) {
      const v = j / widthSegs;
      const offset = (v - 0.5) * 2 * halfWidth;
      positions.push(pt.x + side.x * offset, -0.22, pt.z + side.z * offset);
      normals.push(0, 1, 0);
      uvs.push(u * 12, v);
    }
  }

  const rowStride = widthSegs + 1;
  for (let i = 0; i < lengthSegs; i++) {
    for (let j = 0; j < widthSegs; j++) {
      const a = i * rowStride + j;
      const b = a + 1;
      const c = (i + 1) * rowStride + j;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return { geometry: geo, curve };
}

function createChamferedTowerGeometry(): THREE.ExtrudeGeometry {
  const s = 0.5;
  const c = 0.085;
  const shape = new THREE.Shape();
  shape.moveTo(-s + c, -s);
  shape.lineTo(s - c, -s);
  shape.lineTo(s, -s + c);
  shape.lineTo(s, s - c);
  shape.lineTo(s - c, s);
  shape.lineTo(-s + c, s);
  shape.lineTo(-s, s - c);
  shape.lineTo(-s, -s + c);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 1,
    bevelEnabled: false,
    curveSegments: 1,
  });
  // Extrude is along +Z [0..1]; rotate so height is along +Y [0..1]
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function buildLandmark81Group(
  spec: UrbanBuildingSpec,
  glassMat: THREE.ShaderMaterial,
  titaniumMat: THREE.MeshStandardMaterial,
  concreteMat: THREE.MeshStandardMaterial,
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(spec.x, 0, spec.z);

  // Authentic 25-tube bundled bamboo-inspired stepped skyscraper (5x5 clustered shafts)
  const heightProfile = [
    [9.2, 12.6, 15.8, 12.2, 8.8],
    [13.4, 18.2, 22.1, 17.5, 12.4],
    [16.2, 22.6, 26.2, 21.4, 15.2],
    [12.8, 17.8, 21.6, 16.8, 11.8],
    [8.6, 12.0, 15.0, 11.6, 8.2],
  ];

  const shaftGeo = new THREE.BoxGeometry(0.84, 1.0, 0.84);
  const finGeo = new THREE.BoxGeometry(0.92, 1.0, 0.14);
  const shafts = new THREE.InstancedMesh(shaftGeo, glassMat, 25);
  const fins = new THREE.InstancedMesh(finGeo, titaniumMat, 25);
  shafts.castShadow = true;
  shafts.receiveShadow = true;

  let idx = 0;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      const ox = (c - 2) * 0.88;
      const oz = (r - 2) * 0.88;
      const h = heightProfile[r][c];
      _dummyObj.position.set(ox, h * 0.5, oz);
      _dummyObj.rotation.set(0, 0, 0);
      _dummyObj.scale.set(1, h, 1);
      _dummyObj.updateMatrix();
      shafts.setMatrixAt(idx, _dummyObj.matrix);

      _dummyObj.position.set(ox, h * 0.5 + 0.08, oz);
      _dummyObj.scale.set(1, h + 0.15, 1);
      _dummyObj.updateMatrix();
      fins.setMatrixAt(idx, _dummyObj.matrix);
      idx += 1;
    }
  }
  shafts.instanceMatrix.needsUpdate = true;
  fins.instanceMatrix.needsUpdate = true;
  group.add(shafts, fins);

  // Podium base plaza
  const podium = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.8, 5.6), concreteMat);
  podium.position.y = 0.9;
  podium.castShadow = true;
  podium.receiveShadow = true;
  group.add(podium);

  // Slender stainless architectural crown spire + subtle FAA aviation beacon
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.22, 4.4, 10), titaniumMat);
  spire.position.set(0, 28.2, 0);
  group.add(spire);

  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xf87171 }),
  );
  beacon.position.set(0, 30.5, 0);
  group.add(beacon);

  return group;
}

function buildBitexcoGroup(
  spec: UrbanBuildingSpec,
  glassMat: THREE.ShaderMaterial,
  titaniumMat: THREE.MeshStandardMaterial,
  concreteMat: THREE.MeshStandardMaterial,
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(spec.x, 0, spec.z);

  // Sculpted lotus-bud tapered elliptical profile via LatheGeometry (ZERO raw cylinder!)
  const profilePts: THREE.Vector2[] = [
    new THREE.Vector2(2.25, 0.0),
    new THREE.Vector2(2.18, 3.2),
    new THREE.Vector2(2.02, 7.2),
    new THREE.Vector2(1.78, 11.4),
    new THREE.Vector2(1.42, 15.2),
    new THREE.Vector2(0.95, 17.6),
    new THREE.Vector2(0.52, 18.4),
    new THREE.Vector2(0.01, 18.55),
  ];
  const lotusGeo = new THREE.LatheGeometry(profilePts, 18);
  lotusGeo.scale(1.08, 1.0, 0.82);
  const lotus = new THREE.Mesh(lotusGeo, glassMat);
  lotus.castShadow = true;
  lotus.receiveShadow = true;
  group.add(lotus);

  // Architectural podium collar
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.75, 1.4, 16), concreteMat);
  base.scale.set(1.05, 1.0, 0.85);
  base.position.y = 0.7;
  base.receiveShadow = true;
  group.add(base);

  // Iconic Floor-52 Cantilevered Circular Helipad + Steel Under-Truss Struts (merged: 1 draw call!)
  const padParts: THREE.BufferGeometry[] = [];
  const padDeckG = new THREE.CylinderGeometry(1.38, 1.24, 0.24, 18);
  padDeckG.translate(2.55, 12.6, 0);
  padParts.push(padDeckG);
  for (const sz of [-0.52, 0.52]) {
    const strutG = new THREE.CylinderGeometry(0.09, 0.11, 2.55, 7);
    strutG.rotateZ(-0.68);
    strutG.translate(1.85, 11.65, sz);
    padParts.push(strutG);
  }
  const padDeck = new THREE.Mesh(mergeParts(padParts), titaniumMat);
  padDeck.castShadow = true;
  group.add(padDeck);

  const padRing = new THREE.Mesh(
    new THREE.RingGeometry(0.95, 1.18, 18),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide }),
  );
  padRing.rotation.x = -Math.PI / 2;
  padRing.position.set(2.55, 12.74, 0);
  group.add(padRing);

  return group;
}

function buildBaSonBridgeGroup(
  concreteMat: THREE.MeshStandardMaterial,
  titaniumMat: THREE.MeshStandardMaterial,
  amberLampMat: THREE.MeshBasicMaterial,
): THREE.Group {
  const group = new THREE.Group();

  // Merged roadway deck + 3 concrete piers anchored into riverbed (1 draw call!)
  const bridgeConcreteParts: THREE.BufferGeometry[] = [];
  const deckG = new THREE.BoxGeometry(15.2, 0.36, 2.15);
  deckG.translate(7.0, 1.05, 0);
  bridgeConcreteParts.push(deckG);
  for (const px of [2.6, 8.6, 12.4]) {
    const pierG = new THREE.CylinderGeometry(0.42, 0.54, 1.9, 8);
    pierG.translate(px, 0.15, 0);
    bridgeConcreteParts.push(pierG);
  }
  const deck = new THREE.Mesh(mergeParts(bridgeConcreteParts), concreteMat);
  deck.castShadow = true;
  deck.receiveShadow = true;
  group.add(deck);

  // Merged asymmetric leaning wishbone pylon legs + upper crown cap (1 draw call!)
  const pylonParts: THREE.BufferGeometry[] = [];
  for (const sz of [-0.95, 0.95]) {
    const legG = new THREE.CylinderGeometry(0.26, 0.42, 9.8, 10);
    legG.rotateX(sz > 0 ? -0.1 : 0.1);
    legG.rotateZ(-0.24);
    legG.translate(8.8, 5.4, sz * 0.52);
    pylonParts.push(legG);
  }
  const crownG = new THREE.BoxGeometry(0.75, 0.55, 1.05);
  crownG.rotateZ(-0.24);
  crownG.translate(9.95, 9.95, 0);
  pylonParts.push(crownG);
  const pylonMesh = new THREE.Mesh(mergeParts(pylonParts), titaniumMat);
  pylonMesh.castShadow = true;
  group.add(pylonMesh);

  // Dual-plane tensioned stay cables batched into ONE InstancedMesh (ZERO thin lines!)
  const anchors = [1.4, 2.6, 3.8, 5.0, 6.2, 7.4, 10.6, 11.8, 13.0];
  const cableGeo = new THREE.CylinderGeometry(0.032, 0.032, 1.0, 6);
  const cables = new THREE.InstancedMesh(cableGeo, titaniumMat, anchors.length * 2);
  const startV = new THREE.Vector3();
  const endV = new THREE.Vector3();
  const midV = new THREE.Vector3();
  const dirV = new THREE.Vector3();
  const upV = new THREE.Vector3(0, 1, 0);
  const q = new THREE.Quaternion();

  let cIdx = 0;
  for (let i = 0; i < anchors.length; i++) {
    const ax = anchors[i];
    const pylonH = 9.7 - Math.abs(i - 3.5) * 0.32;
    const pylonX = 8.8 + (pylonH - 5.4) * 0.24;
    for (const sz of [-0.92, 0.92]) {
      startV.set(pylonX, pylonH, sz * 0.18);
      endV.set(ax, 1.22, sz);
      midV.addVectors(startV, endV).multiplyScalar(0.5);
      dirV.subVectors(endV, startV);
      const len = dirV.length();
      q.setFromUnitVectors(upV, dirV.normalize());
      _dummyObj.position.copy(midV);
      _dummyObj.quaternion.copy(q);
      _dummyObj.scale.set(1, len, 1);
      _dummyObj.updateMatrix();
      cables.setMatrixAt(cIdx++, _dummyObj.matrix);
    }
  }
  cables.instanceMatrix.needsUpdate = true;
  group.add(cables);

  // Warm amber architectural bridge deck lamps
  const lampGeo = new THREE.BoxGeometry(0.28, 0.1, 0.14);
  const lamps = new THREE.InstancedMesh(lampGeo, amberLampMat, 12);
  for (let i = 0; i < 6; i++) {
    const lx = 1.0 + i * 2.4;
    for (let s = 0; s < 2; s++) {
      _dummyObj.position.set(lx, 1.52, s === 0 ? -0.96 : 0.96);
      _dummyObj.rotation.set(0, 0, 0);
      _dummyObj.scale.set(1, 1, 1);
      _dummyObj.updateMatrix();
      lamps.setMatrixAt(i * 2 + s, _dummyObj.matrix);
    }
  }
  lamps.instanceMatrix.needsUpdate = true;
  group.add(lamps);

  return group;
}

function buildSkyVertiportGroup(
  spec: UrbanBuildingSpec,
  concreteMat: THREE.MeshStandardMaterial,
  titaniumMat: THREE.MeshStandardMaterial,
  glassMat: THREE.ShaderMaterial,
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(spec.x, 0, spec.z);

  // Multi-tier octagonal cold-storage hub & rooftop autonomous drone vertiport
  const baseBody = new THREE.Mesh(
    new THREE.CylinderGeometry(3.55, 3.95, spec.height * 0.62, 8),
    concreteMat,
  );
  baseBody.position.y = spec.height * 0.31;
  baseBody.castShadow = true;
  baseBody.receiveShadow = true;
  group.add(baseBody);

  const glassBelt = new THREE.Mesh(
    new THREE.CylinderGeometry(3.38, 3.45, spec.height * 0.38, 8),
    glassMat,
  );
  glassBelt.position.y = spec.height * 0.81;
  glassBelt.castShadow = true;
  group.add(glassBelt);

  // Cantilevered rooftop brushed-titanium landing deck
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(4.15, 3.85, 0.38, 16), titaniumMat);
  deck.position.y = spec.height + 0.19;
  deck.castShadow = true;
  deck.receiveShadow = true;
  group.add(deck);

  // Emerald-cyan illuminated drone landing target rings
  const ringOuter = new THREE.Mesh(
    new THREE.RingGeometry(2.65, 3.1, 32),
    new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide }),
  );
  ringOuter.rotation.x = -Math.PI / 2;
  ringOuter.position.y = spec.height + 0.42;
  group.add(ringOuter);

  const ringInner = new THREE.Mesh(
    new THREE.RingGeometry(1.1, 1.4, 24),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide }),
  );
  ringInner.rotation.x = -Math.PI / 2;
  ringInner.position.y = spec.height + 0.43;
  group.add(ringInner);

  return group;
}

function mergeParts(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const nonIndexed = parts.map((g) => {
    const clean = g.index ? g.toNonIndexed() : g.clone();
    if (!clean.getAttribute('normal')) clean.computeVertexNormals();
    if (!clean.getAttribute('uv')) {
      const count = clean.getAttribute('position').count;
      clean.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(count * 2), 2));
    }
    return clean;
  });
  const merged = mergeGeometries(nonIndexed, false);
  for (const g of parts) g.dispose();
  for (const g of nonIndexed) g.dispose();
  if (!merged) {
    throw new Error('Failed to merge procedural parts');
  }
  return merged;
}

function buildSculptedReeferVan(
  van: UrbanGroundVan,
  bodyMat: THREE.MeshStandardMaterial,
  cabMat: THREE.MeshStandardMaterial,
  wheelMat: THREE.MeshStandardMaterial,
  headlightMat: THREE.MeshBasicMaterial,
): DynamicVanBundle {
  const root = new THREE.Group();
  root.scale.setScalar(1.36);

  // 1. Merged chassis + 4 wheels (1 draw call!)
  const chassisParts: THREE.BufferGeometry[] = [];
  const chassisG = new THREE.BoxGeometry(1.18, 0.24, 2.75);
  chassisG.translate(0, 0.28, 0);
  chassisParts.push(chassisG);
  for (const [wx, wz] of [
    [-0.6, 0.82],
    [0.6, 0.82],
    [-0.6, -0.84],
    [0.6, -0.84],
  ]) {
    const wg = new THREE.CylinderGeometry(0.22, 0.22, 0.18, 10);
    wg.rotateZ(Math.PI / 2);
    wg.translate(wx, 0.22, wz);
    chassisParts.push(wg);
  }
  const chassisMesh = new THREE.Mesh(mergeParts(chassisParts), wheelMat);
  chassisMesh.castShadow = true;
  root.add(chassisMesh);

  // 2. Insulated ribbed refrigerated cargo box (1 draw call + direct raycast target!)
  const cargo = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.94, 1.88), bodyMat);
  cargo.position.set(0, 0.88, -0.36);
  cargo.castShadow = true;
  cargo.receiveShadow = true;
  cargo.userData = { unitKind: 'VAN', unitId: van.vehicleId };
  root.add(cargo);

  // 3. Merged forward cab + roof-mounted ThermoKing evaporator shroud (1 draw call!)
  const cabG = new THREE.BoxGeometry(1.14, 0.72, 0.82);
  cabG.translate(0, 0.76, 0.96);
  const coolerG = new THREE.BoxGeometry(0.86, 0.26, 0.56);
  coolerG.translate(0, 1.44, 0.24);
  const cabMesh = new THREE.Mesh(mergeParts([cabG, coolerG]), cabMat);
  cabMesh.castShadow = true;
  root.add(cabMesh);

  // 4. Merged dual warm headlights (1 draw call!)
  const hlLeft = new THREE.BoxGeometry(0.22, 0.12, 0.08);
  hlLeft.translate(-0.36, 0.52, 1.38);
  const hlRight = new THREE.BoxGeometry(0.22, 0.12, 0.08);
  hlRight.translate(0.36, 0.52, 1.38);
  root.add(new THREE.Mesh(mergeParts([hlLeft, hlRight]), headlightMat));

  // 5. Live thermal status roof strobe (1 draw call!)
  const strobeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(van.color) });
  const strobe = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.16, 8), strobeMat);
  strobe.position.set(0, 1.62, 0.24);
  root.add(strobe);

  // Toggleable VolumetricFieldGLSL Cold-Chain Thermal Envelope Aura
  const thermalAuraMat = createVolumetricFieldMaterial({
    mode: 'fresnel-barrier',
    primaryColorHex: van.coldChainClass === 'FROZEN' ? '#22d3ee' : '#38bdf8',
    accentColorHex: '#ef4444',
    opacity: 0.42,
    additive: true,
  });
  const thermalAura = new THREE.Mesh(new THREE.SphereGeometry(1.75, 12, 8), thermalAuraMat);
  thermalAura.position.set(0, 0.85, -0.15);
  thermalAura.scale.set(0.95, 0.72, 1.35);
  thermalAura.visible = false;
  root.add(thermalAura);

  return {
    vehicleId: van.vehicleId,
    root,
    strobeMat,
    thermalAura,
    thermalAuraMat,
    hitMesh: cargo,
    lastPos: new THREE.Vector3(),
    lastHeading: 0,
  };
}

function buildSculptedQuadDrone(
  drone: UrbanDroneMission,
  carbonMat: THREE.MeshStandardMaterial,
  podMat: THREE.MeshStandardMaterial,
  scene: THREE.Scene,
): DynamicDroneBundle {
  const root = new THREE.Group();
  root.scale.setScalar(1.48);
  const accent = new THREE.Color(drone.color);
  const offsets: ReadonlyArray<readonly [number, number]> = [
    [-0.95, -0.95],
    [0.95, -0.95],
    [-0.95, 0.95],
    [0.95, 0.95],
  ];

  // 1. Merged carbon fuselage + 4 diagonal arms (1 draw call + direct raycast target!)
  const carbonParts: THREE.BufferGeometry[] = [];
  const fuseG = new THREE.CylinderGeometry(0.46, 0.56, 0.34, 8);
  fuseG.scale(1.1, 1.0, 1.35);
  carbonParts.push(fuseG);
  for (const [ax, az] of offsets) {
    const armG = new THREE.CylinderGeometry(0.055, 0.065, 1.42, 6);
    armG.rotateZ(Math.PI / 2);
    armG.rotateY(ax * az > 0 ? -Math.PI / 4 : Math.PI / 4);
    armG.translate(ax * 0.5, 0.05, az * 0.5);
    carbonParts.push(armG);
  }
  const frameMesh = new THREE.Mesh(mergeParts(carbonParts), carbonMat);
  frameMesh.castShadow = true;
  frameMesh.userData = { unitKind: 'DRONE', unitId: drone.droneId };
  root.add(frameMesh);

  // 2. Merged 4 shrouded circular rotor ducts (1 draw call!)
  const ductParts: THREE.BufferGeometry[] = [];
  for (const [ax, az] of offsets) {
    const ductG = new THREE.TorusGeometry(0.48, 0.055, 6, 12);
    ductG.rotateX(Math.PI / 2);
    ductG.translate(ax, 0.14, az);
    ductParts.push(ductG);
  }
  const ductMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    emissive: accent,
    emissiveIntensity: 0.52,
    metalness: 0.72,
    roughness: 0.25,
  });
  root.add(new THREE.Mesh(mergeParts(ductParts), ductMat));

  // 3. Underslung insulated cryo-biologics payload pod (1 draw call!)
  const pod = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.42, 0.86), podMat);
  pod.position.set(0, -0.36, 0);
  root.add(pod);

  // 4. All 4 spinning rotors batched into 1 InstancedMesh (1 draw call!)
  const bladeGeo = new THREE.BoxGeometry(0.82, 0.03, 0.12);
  const bladeMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
  const rotorInstanced = new THREE.InstancedMesh(bladeGeo, bladeMat, 4);
  offsets.forEach(([ax, az], idx) => {
    _dummyObj.position.set(ax, 0.18, az);
    _dummyObj.rotation.set(0, idx * 0.7, 0);
    _dummyObj.scale.set(1, 1, 1);
    _dummyObj.updateMatrix();
    rotorInstanced.setMatrixAt(idx, _dummyObj.matrix);
  });
  rotorInstanced.instanceMatrix.needsUpdate = true;
  root.add(rotorInstanced);
  scene.add(root);

  // 5. Subtle nadir altitude drop-line + 6. ground landing ring
  const lineGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0.08, 0),
    new THREE.Vector3(0, 8, 0),
  ]);
  const dropLineMat = new THREE.LineDashedMaterial({
    color: accent,
    dashSize: 0.65,
    gapSize: 0.45,
    transparent: true,
    opacity: 0.6,
  });
  const dropLine = new THREE.Line(lineGeo, dropLineMat);
  dropLine.computeLineDistances();
  scene.add(dropLine);

  const groundRingMat = new THREE.MeshBasicMaterial({
    color: accent,
    transparent: true,
    opacity: 0.65,
    side: THREE.DoubleSide,
  });
  const groundRing = new THREE.Mesh(new THREE.RingGeometry(0.68, 1.04, 16), groundRingMat);
  groundRing.rotation.x = -Math.PI / 2;
  groundRing.position.y = 0.09;
  scene.add(groundRing);

  return {
    droneId: drone.droneId,
    root,
    rotorInstanced,
    rotorOffsets: offsets,
    rotorAngle: 0,
    dropLine,
    dropLineMat,
    groundRing,
    groundRingMat,
    hitMesh: frameMesh,
    lastPos: new THREE.Vector3(),
    lastHeading: 0,
    lastAltM: drone.peakAltitudeM,
  };
}

export class SaigonMonsoonSceneController {
  public readonly runtime: StudioStageRuntime;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly pmrem: SkyDiurnalPMREM;
  private readonly sunLight: THREE.DirectionalLight;
  private readonly moonLight: THREE.DirectionalLight;
  private readonly hemiLight: THREE.HemisphereLight;
  private readonly fog: THREE.FogExp2;

  private readonly skyMat: THREE.ShaderMaterial;
  private readonly riverMat: THREE.ShaderMaterial;
  private readonly parallaxMats: THREE.ShaderMaterial[] = [];
  private readonly corridorVolMats: THREE.ShaderMaterial[] = [];
  private readonly nfzMat: THREE.ShaderMaterial;
  private readonly terrainMat: THREE.MeshStandardMaterial;

  private readonly riverCurve: THREE.CatmullRomCurve3;
  private readonly bargeMeshes: THREE.Group[] = [];
  private readonly rainInstanced: THREE.InstancedMesh;
  private readonly rainSeeds: RainDropSeed[] = [];
  private readonly trafficInstanced: THREE.InstancedMesh;
  private readonly trafficAgents: TrafficAgent[] = [];

  private readonly routesGroup = new THREE.Group();
  private readonly stopsGroup = new THREE.Group();
  private readonly hazardsGroup = new THREE.Group();
  private readonly droneArcsGroup = new THREE.Group();
  private readonly geofenceGroup = new THREE.Group();

  private readonly vanBundles: DynamicVanBundle[] = [];
  private readonly droneBundles: DynamicDroneBundle[] = [];
  private floodBundles: DynamicFloodBundle[] = [];
  private readonly hitMeshes: THREE.Object3D[] = [];
  private readonly calloutManager = new HoverCalloutManager();
  private readonly livingActors: LivingSaigonActorsBundle;

  private twinState: UrbanTwinState;
  private activityState: FleetActivityState = createFleetActivityState({
    initialPhase: 'PEAK_DISPATCH',
    autoCycle: true,
  });
  private tourState: FleetTourState = createFleetTourState(false);
  private weatherPreset: MonsoonWeatherPreset = 'MONSOON_SQUALL';
  private shiftProgressPct = 15;
  private cameraMode: TwinCameraMode = 'ISOMETRIC';
  private followedUnit: { kind: 'DRONE' | 'VAN'; id: string } = { kind: 'DRONE', id: 'DRN-01' };
  private overlays: TwinOverlayLayers = {
    cvrpRoutes: true,
    floodInundation: true,
    thermalDrift: false,
    droneGeofences: true,
  };
  private reeferFaultActive = false;
  private running = true;
  private speedMultiplier = 1;
  private hoveredId: string | null = null;
  private selectedId: string | null = null;
  private simClock = 12.5;
  private hudSyncAccum = 0;

  // Orbit control state (frames Elevated Glass Hub + Commander + Saigon Corridor cleanly)
  private yaw = 0.54;
  private pitch = 0.52;
  private distance = 76;
  private readonly orbitTarget = new THREE.Vector3(6, 4.5, 4);
  private isPointerDown = false;
  private didDrag = false;
  private downX = 0;
  private downY = 0;
  private startYaw = 0.54;
  private startPitch = 0.52;

  private readonly callbacks: SaigonSceneCallbacks;

  public constructor(
    container: HTMLElement,
    initialTwin: UrbanTwinState,
    callbacks: SaigonSceneCallbacks,
  ) {
    this.twinState = initialTwin;
    this.callbacks = callbacks;

    this.scene = new THREE.Scene();
    const rect = container.getBoundingClientRect();
    const initW = Math.max(320, rect.width || 960);
    const initH = Math.max(240, rect.height || 640);
    this.camera = new THREE.PerspectiveCamera(44, initW / initH, 0.5, 420);

    this.runtime = new StudioStageRuntime({
      container,
      scene: this.scene,
      camera: this.camera,
      hasRaycast: true,
      enablePostBloomOnHighGpu: true,
      bloomOptions: { strength: 0.24, radius: 0.42, threshold: 1.08 },
      preserveDrawingBuffer: false,
    });

    const reg = this.runtime.registry;
    const isSwiftShader = this.runtime.renderTier === 'balanced-swiftshader';
    this.pmrem = new SkyDiurnalPMREM(this.runtime.renderer, 'summer');
    reg.track(this.pmrem);

    // 3-Light Monsoon Storm Rig (ZERO PointLights -> SwiftShader 60 FPS safe!)
    this.fog = new THREE.FogExp2('#3c5a7d', 0.0031);
    this.scene.fog = this.fog;

    this.hemiLight = new THREE.HemisphereLight('#4f7cb0', '#1a2333', 0.86);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight('#8ec5f0', 1.85);
    this.sunLight.position.set(-68, 56, -52);
    this.sunLight.castShadow = true;
    const shadowRes = this.runtime.tierProfile.shadowMapSize; // 512 BasicShadowMap SW / 2048 PCFSoft GPU
    this.sunLight.shadow.mapSize.set(shadowRes, shadowRes);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 220;
    const shadowExtent = isSwiftShader ? 48 : 56;
    this.sunLight.shadow.camera.left = -shadowExtent;
    this.sunLight.shadow.camera.right = shadowExtent;
    this.sunLight.shadow.camera.top = shadowExtent;
    this.sunLight.shadow.camera.bottom = -shadowExtent;
    this.sunLight.shadow.bias = -0.0006;
    this.scene.add(this.sunLight);

    this.moonLight = new THREE.DirectionalLight('#7dd3fc', 0.78);
    this.moonLight.position.set(58, 48, 54);
    this.scene.add(this.moonLight);

    // 1. Atmospheric Sky Dome (AtmosphericSkyGLSL)
    this.skyMat = createAtmosphericSkyMaterial(0.84);
    reg.track(this.skyMat);
    const skyGeo = reg.track(new THREE.SphereGeometry(270, isSwiftShader ? 14 : 20, isSwiftShader ? 10 : 14));
    const skyMesh = new THREE.Mesh(skyGeo, this.skyMat);
    skyMesh.frustumCulled = false;
    this.scene.add(skyMesh);

    // 2. Displaced Saigon Terrain + Baked Wet-Asphalt DataTexture Stack (LOD-scaled for SwiftShader 60 FPS)
    const terrainBake = bakeSaigonMonsoonTerrainPbr(
      initialTwin.nodes,
      initialTwin.edges,
      reg,
      isSwiftShader ? 256 : 512,
    );
    const terrainGeo = reg.track(
      createSaigonDisplacedTerrainGeometry(terrainBake, isSwiftShader ? 68 : 112),
    );
    this.terrainMat = reg.track(
      new THREE.MeshStandardMaterial({
        map: terrainBake.textures.map,
        normalMap: terrainBake.textures.normalMap,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughnessMap: terrainBake.textures.roughnessMap,
        roughness: 0.74,
        metalness: 0.16,
      }),
    );
    const terrainMesh = new THREE.Mesh(terrainGeo, this.terrainMat);
    terrainMesh.receiveShadow = true;
    this.scene.add(terrainMesh);

    // Seamless continuous outer Saigon Mekong Delta basin skirt (2 tris — eliminates floating tabletop edge!)
    const apronGeo = reg.track(new THREE.PlaneGeometry(660, 660));
    apronGeo.rotateX(-Math.PI / 2);
    const apronMat = reg.track(
      new THREE.MeshStandardMaterial({
        color: 0x0b192c,
        roughness: 0.76,
        metalness: 0.12,
      }),
    );
    const apronMesh = new THREE.Mesh(apronGeo, apronMat);
    apronMesh.position.y = -0.32;
    this.scene.add(apronMesh);

    // 3. Procedural PBR Material Foundry Stacks (Concrete, Titanium, Travertine, Forged Carbon)
    const concretePbr = createArchitecturalConcretePbr({ size: 256, repeatX: 2, repeatY: 2, registry: reg });
    const titaniumPbr = createBrushedMetalPbr({ preset: 'brushed-titanium', size: 256, registry: reg });
    const travertinePbr = createItalianTravertinePbr({ size: 256, repeatX: 2, repeatY: 2, registry: reg });
    const carbonPbr = createForgedCarbonPbr({ pattern: 'twill', size: 256, registry: reg });

    const concreteMat = reg.track(
      new THREE.MeshStandardMaterial({
        map: concretePbr.map,
        normalMap: concretePbr.normalMap,
        roughnessMap: concretePbr.roughnessMap,
        color: 0x94a3b8,
        roughness: 0.76,
        metalness: 0.12,
      }),
    );
    const titaniumMat = reg.track(
      new THREE.MeshStandardMaterial({
        map: titaniumPbr.map,
        normalMap: titaniumPbr.normalMap,
        roughnessMap: titaniumPbr.roughnessMap,
        metalnessMap: titaniumPbr.metalnessMap,
        roughness: 0.34,
        metalness: 0.86,
      }),
    );
    const travertineMat = reg.track(
      new THREE.MeshStandardMaterial({
        map: travertinePbr.map,
        normalMap: travertinePbr.normalMap,
        roughnessMap: travertinePbr.roughnessMap,
        color: 0x8a95a6,
        roughness: 0.62,
        metalness: 0.1,
      }),
    );
    const carbonMat = reg.track(
      new THREE.MeshStandardMaterial({
        map: carbonPbr.map,
        normalMap: carbonPbr.normalMap,
        roughnessMap: carbonPbr.roughnessMap,
        metalnessMap: carbonPbr.metalnessMap,
        roughness: 0.32,
        metalness: 0.52,
      }),
    );

    // 4. Saigon River WaterFresnelGLSL + Analytic Skyline Reflections + River Barges
    this.riverMat = createWaterFresnelMaterial({
      waveScale: 0.34,
      waveSpeed: 1.25,
      shorelineZ: 0,
      shorelineWidth: 2.2,
      reflectors: [
        { x: 15.5, z: -11.5, width: 4.5, heightWeight: 2.4, colorHex: '#ffba6b' },
        { x: -4.2, z: 5.5, width: 3.8, heightWeight: 1.9, colorHex: '#60c4ff' },
        { x: 19.5, z: 6.5, width: 4.2, heightWeight: 2.0, colorHex: '#2dd4bf' },
        { x: 8.8, z: 0.0, width: 6.5, heightWeight: 1.35, colorHex: '#f5b041' },
        { x: 19.2, z: -21.5, width: 4.6, heightWeight: 1.1, colorHex: '#10b981' },
        { x: -12.0, z: -10.0, width: 5.0, heightWeight: 1.2, colorHex: '#f4a261' },
      ],
    });
    reg.track(this.riverMat);
    const { geometry: riverGeo, curve: riverCurve } = createCurvedSaigonRiverGeometry(
      initialTwin.riverPoints,
      72,
      4,
      3.7,
    );
    this.riverCurve = riverCurve;
    reg.track(riverGeo);
    const riverMesh = new THREE.Mesh(riverGeo, this.riverMat);
    this.scene.add(riverMesh);

    // 2 sculpted Saigon River freight barges generating live Kelvin V-wakes (merged: 2 draw calls/barge!)
    const bargeHullMat = reg.track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.4 }));
    const containerMatA = reg.track(new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.48, metalness: 0.35 }));
    const containerMatB = reg.track(new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.5, metalness: 0.3 }));
    for (let i = 0; i < 2; i++) {
      const barge = new THREE.Group();
      const hullG = new THREE.BoxGeometry(1.15, 0.36, 3.1);
      hullG.translate(0, 0.08, 0);
      const bowG = new THREE.ConeGeometry(0.62, 0.9, 4);
      bowG.rotateX(Math.PI / 2);
      bowG.rotateY(Math.PI / 4);
      bowG.translate(0, 0.08, 1.95);
      barge.add(new THREE.Mesh(mergeParts([hullG, bowG]), bargeHullMat));

      const c1G = new THREE.BoxGeometry(0.86, 0.44, 1.1);
      c1G.translate(0, 0.46, 0.35);
      const c2G = new THREE.BoxGeometry(0.86, 0.44, 0.95);
      c2G.translate(0, 0.46, -0.78);
      barge.add(new THREE.Mesh(mergeParts([c1G, c2G]), i === 0 ? containerMatA : containerMatB));

      this.scene.add(barge);
      this.bargeMeshes.push(barge);
    }

    // 5. InteriorParallaxGLSL Materials (Hero Landmarks + Instanced CBD Urban Towers)
    const heroGlassMat = createInteriorParallaxMaterial({
      gridCols: 4,
      gridRows: 10,
      roomDepth: 0.65,
      seed: 19,
      occupancyRatio: 0.60,
      mullionWidth: 0.055,
      transomWidth: 0.045,
      mullionColorHex: '#0d192c',
    });
    const instancedGlassMat = createInteriorParallaxMaterial({
      gridCols: 2,
      gridRows: 5,
      roomDepth: 0.62,
      seed: 73,
      occupancyRatio: 0.52,
      mullionWidth: 0.06,
      transomWidth: 0.05,
      mullionColorHex: '#0c1626',
    });
    reg.trackMany([heroGlassMat, instancedGlassMat]);
    this.parallaxMats.push(heroGlassMat, instancedGlassMat);

    // 6. Sculpted Landmarks & Bridges
    const amberLampMat = reg.track(new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
    this.scene.add(buildBaSonBridgeGroup(concreteMat, titaniumMat, amberLampMat));

    // Additional Saigon River bridge decks along BRIDGE edges (Saigon Bridge, Thu Thiem, Phu My)
    const nodeMap = new Map(initialTwin.nodes.map((n) => [n.id, n]));
    const bridgeDeckGeo = reg.track(new THREE.BoxGeometry(1, 0.3, 1.75));
    const sideBridges = initialTwin.edges.filter((e) => e.roadClass === 'BRIDGE' && e.name !== 'Ba Son Bridge');
    if (sideBridges.length > 0) {
      const bridgeInst = new THREE.InstancedMesh(bridgeDeckGeo, concreteMat, sideBridges.length);
      bridgeInst.castShadow = true;
      bridgeInst.receiveShadow = true;
      sideBridges.forEach((e, idx) => {
        const u = nodeMap.get(e.from);
        const v = nodeMap.get(e.to);
        if (!u || !v) return;
        const len = Math.hypot(v.x - u.x, v.z - u.z);
        _dummyObj.position.set((u.x + v.x) * 0.5, 0.85, (u.z + v.z) * 0.5);
        _dummyObj.rotation.set(0, -Math.atan2(v.z - u.z, v.x - u.x), 0);
        _dummyObj.scale.set(len, 1, 1);
        _dummyObj.updateMatrix();
        bridgeInst.setMatrixAt(idx, _dummyObj.matrix);
      });
      bridgeInst.instanceMatrix.needsUpdate = true;
      this.scene.add(bridgeInst);
    }

    const glassBuildings: UrbanBuildingSpec[] = [];
    const depotBuildings: UrbanBuildingSpec[] = [];

    for (const b of initialTwin.buildings) {
      if (b.tier === 'LANDMARK') {
        if (b.landmarkKind === 'LANDMARK_81') {
          this.scene.add(buildLandmark81Group(b, heroGlassMat, titaniumMat, concreteMat));
        } else if (b.landmarkKind === 'BITEXCO') {
          this.scene.add(buildBitexcoGroup(b, heroGlassMat, titaniumMat, concreteMat));
        } else if (b.landmarkKind === 'VERTIPORT_HUB') {
          this.scene.add(buildSkyVertiportGroup(b, concreteMat, titaniumMat, heroGlassMat));
        } else {
          // Thu Thiem Empire Twin Stepped Spire
          const ttGroup = new THREE.Group();
          ttGroup.position.set(b.x, 0, b.z);
          const ttGeoA = reg.track(createChamferedTowerGeometry());
          const t1 = new THREE.Mesh(ttGeoA, heroGlassMat);
          t1.scale.set(2.8, b.height, 2.8);
          t1.position.set(-1.1, 0, -0.3);
          t1.castShadow = true;
          t1.receiveShadow = true;
          const t2 = new THREE.Mesh(ttGeoA, heroGlassMat);
          t2.scale.set(2.3, b.height * 0.72, 2.5);
          t2.position.set(1.5, 0, 0.4);
          t2.castShadow = true;
          t2.receiveShadow = true;
          const ttPod = new THREE.Mesh(reg.track(new THREE.BoxGeometry(6.0, 1.5, 4.2)), travertineMat);
          ttPod.position.set(0.2, 0.75, 0.05);
          ttGroup.add(t1, t2, ttPod);
          this.scene.add(ttGroup);
        }
      } else if (b.tier === 'HIGHRISE' || b.tier === 'MIDRISE') {
        glassBuildings.push(b);
      } else {
        depotBuildings.push(b);
      }
    }

    // 7. Instanced Saigon Urban Fabric (1 draw call for ALL glass towers + 1 for cold-storage depots + 1 for rooftops!)
    const chamferGeo = reg.track(createChamferedTowerGeometry());
    if (glassBuildings.length > 0) {
      const glassInst = new THREE.InstancedMesh(chamferGeo, instancedGlassMat, glassBuildings.length);
      glassInst.castShadow = true;
      glassInst.receiveShadow = true;

      const mechGeo = reg.track(new THREE.BoxGeometry(0.45, 0.55, 0.45));
      const mechInst = new THREE.InstancedMesh(mechGeo, titaniumMat, glassBuildings.length);

      glassBuildings.forEach((b, i) => {
        _dummyObj.position.set(b.x, 0, b.z);
        _dummyObj.rotation.set(0, 0, 0);
        _dummyObj.scale.set(b.width, b.height, b.depth);
        _dummyObj.updateMatrix();
        glassInst.setMatrixAt(i, _dummyObj.matrix);

        _dummyObj.position.set(b.x + b.width * 0.14, b.height + 0.27, b.z - b.depth * 0.12);
        _dummyObj.scale.set(b.width * 0.45, 1.0, b.depth * 0.42);
        _dummyObj.updateMatrix();
        mechInst.setMatrixAt(i, _dummyObj.matrix);
      });
      glassInst.instanceMatrix.needsUpdate = true;
      mechInst.instanceMatrix.needsUpdate = true;
      this.scene.add(glassInst, mechInst);
    }

    if (depotBuildings.length > 0) {
      const depotGeo = reg.track(new THREE.BoxGeometry(1, 1, 1));
      const depotInst = new THREE.InstancedMesh(depotGeo, travertineMat, depotBuildings.length);
      depotInst.castShadow = true;
      depotInst.receiveShadow = true;
      depotBuildings.forEach((b, i) => {
        _dummyObj.position.set(b.x, b.height * 0.5, b.z);
        _dummyObj.rotation.set(0, 0, 0);
        _dummyObj.scale.set(b.width, b.height, b.depth);
        _dummyObj.updateMatrix();
        depotInst.setMatrixAt(i, _dummyObj.matrix);
      });
      depotInst.instanceMatrix.needsUpdate = true;
      this.scene.add(depotInst);
    }

    // 8. Instanced Riverfront Tropical Palms (Curved Trunks + Layered Fronds — ZERO lollipop spheres!)
    const palmPositions: Array<[number, number]> = [];
    for (let i = 4; i < 96; i += 4) {
      const u = i / 100;
      const p = riverCurve.getPoint(u);
      const t = riverCurve.getTangent(u).normalize();
      const sideX = -t.z;
      const sideZ = t.x;
      const s = i % 8 === 0 ? 1 : -1;
      const px = p.x + sideX * 4.9 * s;
      const pz = p.z + sideZ * 4.9 * s;
      if (Math.abs(px) < 42 && Math.abs(pz) < 42 && Math.abs(pz) > 2.8) {
        palmPositions.push([px, pz]);
      }
    }
    if (palmPositions.length > 0) {
      const trunkGeo = reg.track(new THREE.CylinderGeometry(0.08, 0.16, 2.3, 7));
      const trunkMat = reg.track(new THREE.MeshStandardMaterial({ color: 0x3b2f26, roughness: 0.85 }));
      const frondGeo = reg.track(new THREE.ConeGeometry(0.95, 0.58, 6));
      const frondMat = reg.track(new THREE.MeshStandardMaterial({ color: 0x154734, roughness: 0.72, metalness: 0.05 }));

      const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, palmPositions.length);
      const fronds = new THREE.InstancedMesh(frondGeo, frondMat, palmPositions.length * 2);
      palmPositions.forEach(([px, pz], i) => {
        const tilt = ((i % 5) - 2) * 0.05;
        _dummyObj.position.set(px, 1.15, pz);
        _dummyObj.rotation.set(tilt, i * 1.1, tilt * 0.8);
        _dummyObj.scale.set(1, 0.9 + (i % 3) * 0.14, 1);
        _dummyObj.updateMatrix();
        trunks.setMatrixAt(i, _dummyObj.matrix);

        _dummyObj.position.set(px + tilt * 1.1, 2.35, pz + tilt * 0.8);
        _dummyObj.rotation.set(0, i * 0.9, 0);
        _dummyObj.scale.set(1.15, 0.85, 1.15);
        _dummyObj.updateMatrix();
        fronds.setMatrixAt(i * 2, _dummyObj.matrix);

        _dummyObj.position.set(px + tilt * 1.1, 2.68, pz + tilt * 0.8);
        _dummyObj.rotation.set(0, i * 0.9 + 0.5, 0);
        _dummyObj.scale.set(0.75, 0.95, 0.75);
        _dummyObj.updateMatrix();
        fronds.setMatrixAt(i * 2 + 1, _dummyObj.matrix);
      });
      trunks.instanceMatrix.needsUpdate = true;
      fronds.instanceMatrix.needsUpdate = true;
      this.scene.add(trunks, fronds);
    }

    // 9. Instanced Boulevard Streetlights + Animated Glowing Amber/Crimson Traffic Ribbons
    const lampSpots: Array<[number, number]> = [];
    for (const e of initialTwin.edges) {
      if (e.roadClass !== 'EXPRESSWAY') continue;
      const u = nodeMap.get(e.from);
      const v = nodeMap.get(e.to);
      if (!u || !v) continue;
      lampSpots.push([(u.x + v.x) * 0.5, (u.z + v.z) * 0.5]);
      this.trafficAgents.push(
        { ax: u.x, az: u.z, bx: v.x, bz: v.z, offset: (this.trafficAgents.length * 0.19) % 1, speed: 0.18 + (this.trafficAgents.length % 4) * 0.04, laneOffset: 0.42, isTail: false },
        { ax: v.x, az: v.z, bx: u.x, bz: u.z, offset: (this.trafficAgents.length * 0.37 + 0.4) % 1, speed: 0.16 + (this.trafficAgents.length % 3) * 0.05, laneOffset: 0.42, isTail: true },
      );
    }

    const cappedLamps = lampSpots.slice(0, 44);
    if (cappedLamps.length > 0) {
      const poleGeo = reg.track(new THREE.CylinderGeometry(0.04, 0.06, 2.2, 5));
      const bulbGeo = reg.track(new THREE.OctahedronGeometry(0.14, 0));
      const poles = new THREE.InstancedMesh(poleGeo, titaniumMat, cappedLamps.length);
      const bulbs = new THREE.InstancedMesh(bulbGeo, amberLampMat, cappedLamps.length);
      cappedLamps.forEach(([lx, lz], i) => {
        _dummyObj.position.set(lx + 1.4, 1.1, lz + 1.4);
        _dummyObj.rotation.set(0, 0, 0);
        _dummyObj.scale.set(1, 1, 1);
        _dummyObj.updateMatrix();
        poles.setMatrixAt(i, _dummyObj.matrix);

        _dummyObj.position.set(lx + 1.4, 2.24, lz + 1.4);
        _dummyObj.updateMatrix();
        bulbs.setMatrixAt(i, _dummyObj.matrix);
      });
      poles.instanceMatrix.needsUpdate = true;
      bulbs.instanceMatrix.needsUpdate = true;
      this.scene.add(poles, bulbs);
    }

    const cappedTraffic = this.trafficAgents.slice(0, 42);
    this.trafficAgents.length = 0;
    this.trafficAgents.push(...cappedTraffic);
    const trafficGeo = reg.track(new THREE.BoxGeometry(0.28, 0.12, 1.35));
    const trafficMat = reg.track(new THREE.MeshBasicMaterial({ color: 0xffffff }));
    this.trafficInstanced = new THREE.InstancedMesh(trafficGeo, trafficMat, Math.max(1, this.trafficAgents.length));
    const amberCol = new THREE.Color(0xfbbf24);
    const tailCol = new THREE.Color(0xf97316);
    this.trafficAgents.forEach((ag, i) => {
      this.trafficInstanced.setColorAt(i, ag.isTail ? tailCol : amberCol);
    });
    if (this.trafficInstanced.instanceColor) this.trafficInstanced.instanceColor.needsUpdate = true;
    this.scene.add(this.trafficInstanced);

    // 10. Instanced Slanted Monsoon Squall Rain Streaks (1 draw call, scaled for SwiftShader 60 FPS)
    const rainCount = isSwiftShader ? 56 : 110;
    const rainGeo = reg.track(new THREE.PlaneGeometry(0.05, 1.75));
    const rainMat = reg.track(
      new THREE.MeshBasicMaterial({
        color: 0xbfe3ff,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    this.rainInstanced = new THREE.InstancedMesh(rainGeo, rainMat, rainCount);
    for (let i = 0; i < rainCount; i++) {
      const sx = ((i * 73.13) % 92) - 46;
      const sz = ((i * 41.79) % 92) - 46;
      const sy = (i * 17.3) % 36;
      this.rainSeeds.push({
        x: sx,
        y: sy,
        z: sz,
        speed: 22 + (i % 7) * 2.8,
        len: 0.8 + (i % 4) * 0.25,
      });
    }
    this.scene.add(this.rainInstanced);

    // 11. Tan Son Nhat No-Fly Geofence (VolumetricFieldGLSL fresnel-barrier)
    this.nfzMat = createVolumetricFieldMaterial({
      mode: 'fresnel-barrier',
      primaryColorHex: '#f59e0b',
      accentColorHex: '#fbbf24',
      opacity: 0.32,
      additive: true,
    });
    reg.track(this.nfzMat);
    for (const nfz of initialTwin.noFlyZones) {
      const nfzMesh = new THREE.Mesh(
        reg.track(new THREE.CylinderGeometry(nfz.radiusUnits, nfz.radiusUnits, 10.5, 32, 1, true)),
        this.nfzMat,
      );
      nfzMesh.position.set(nfz.x, 5.25, nfz.z);
      this.geofenceGroup.add(nfzMesh);

      const nfzRing = new THREE.Mesh(
        reg.track(new THREE.RingGeometry(nfz.radiusUnits - 0.35, nfz.radiusUnits, 48)),
        reg.track(new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })),
      );
      nfzRing.rotation.x = -Math.PI / 2;
      nfzRing.position.set(nfz.x, 0.08, nfz.z);
      this.geofenceGroup.add(nfzRing);
    }
    this.scene.add(this.geofenceGroup);

    // 12. Dynamic Containers + Sculpted Reefer Vans + Autonomous Quad-Rotor Drones
    this.scene.add(this.routesGroup, this.stopsGroup, this.hazardsGroup, this.droneArcsGroup);

    const vanBodyMat = reg.track(
      new THREE.MeshStandardMaterial({
        map: titaniumPbr.map,
        normalMap: titaniumPbr.normalMap,
        roughnessMap: titaniumPbr.roughnessMap,
        color: 0xe8f1f8,
        roughness: 0.28,
        metalness: 0.36,
      }),
    );
    const vanCabMat = reg.track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.32, metalness: 0.62 }));
    const wheelMat = reg.track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.78, metalness: 0.2 }));
    const hlMat = reg.track(new THREE.MeshBasicMaterial({ color: 0xfef3c7 }));
    const podMat = reg.track(new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.24, metalness: 0.3 }));

    for (const van of initialTwin.vans) {
      const vb = buildSculptedReeferVan(van, vanBodyMat, vanCabMat, wheelMat, hlMat);
      this.scene.add(vb.root);
      this.vanBundles.push(vb);
      this.hitMeshes.push(vb.hitMesh);
    }

    for (const drone of initialTwin.drones) {
      const db = buildSculptedQuadDrone(drone, carbonMat, podMat, this.scene);
      this.droneBundles.push(db);
      this.hitMeshes.push(db.hitMesh);
    }

    // 13. Wave 18 Living Saigon Actors (Elevated Glass Hub + Commander + EV Vans + Ambulance + Couriers + Drone Drop)
    this.livingActors = createLivingSaigonActors(this.scene, reg);

    this.rebuildDynamicLayers(initialTwin);
    this.applyAtmosphere(0);

    // Initial hero camera framing (Elevated Dispatch Hub + Dramatic Monsoon Twilight Saigon Corridor)
    this.camera.position.set(39.9, 37.8, 60.6);
    _currentLookAt.set(6, 4.5, 4);
    this.camera.lookAt(_currentLookAt);

    this.attachPointerListeners();
    this.runtime.start((dt, elapsedSec) => this.onFrame(dt, elapsedSec));
    this.runtime.renderSingleFrame(0.016);
  }

  public setActivityPhase(phaseId: FleetActivityPhaseId): void {
    this.activityState = selectFleetActivityPhase(this.activityState, phaseId);
    this.callbacks.onActivityStateChanged?.(this.activityState);
    this.livingActors.update(0.016, this.simClock, evaluateLivingWorldCue(this.activityState), true);
  }

  public toggleActivityAutoCycle(): void {
    this.activityState = toggleFleetActivityAutoCycle(this.activityState);
    this.callbacks.onActivityStateChanged?.(this.activityState);
  }

  public getActivityState(): FleetActivityState {
    return this.activityState;
  }

  public toggleTour(): FleetTourState {
    this.tourState = toggleFleetTour(this.tourState);
    if (this.tourState.active) {
      this.cameraMode = 'ISOMETRIC';
      this.selectedId = null;
    }
    this.callbacks.onTourStateChanged?.(this.tourState, this.tourState.active);
    return this.tourState;
  }

  public setTourActive(active: boolean, startIndex = 0): FleetTourState {
    this.tourState = active
      ? startFleetTour(this.tourState, startIndex)
      : stopFleetTour(this.tourState);
    if (this.tourState.active) {
      this.cameraMode = 'ISOMETRIC';
      this.selectedId = null;
    }
    this.callbacks.onTourStateChanged?.(this.tourState, this.tourState.active);
    return this.tourState;
  }

  public jumpToTourStop(stopIndex: number): FleetTourState {
    this.tourState = jumpToFleetTourStop(this.tourState, stopIndex);
    this.cameraMode = 'ISOMETRIC';
    this.selectedId = null;
    this.callbacks.onTourStateChanged?.(this.tourState, true);
    return this.tourState;
  }

  public getTourState(): FleetTourState {
    return this.tourState;
  }

  private disengageTourIfActive(): void {
    if (!this.tourState.active) return;
    this.tourState = stopFleetTour(this.tourState);
    this.callbacks.onTourStateChanged?.(this.tourState, false);
  }

  public updateTwinState(next: UrbanTwinState): void {
    this.twinState = next;
    this.rebuildDynamicLayers(next);
    this.runtime.invalidateShadows();
  }

  public setWeatherPreset(preset: MonsoonWeatherPreset): void {
    this.weatherPreset = preset;
    this.applyAtmosphere(this.simClock);
    this.runtime.invalidateShadows();
  }

  public setShiftProgressPct(pct: number): void {
    this.shiftProgressPct = Math.max(0, Math.min(100, pct));
    this.applyAtmosphere(this.simClock);
  }

  public setCameraMode(mode: TwinCameraMode): void {
    if (mode !== 'ISOMETRIC') {
      this.disengageTourIfActive();
    }
    this.cameraMode = mode;
    this.selectedId = mode === 'ISOMETRIC' ? null : this.followedUnit.id;
  }

  public setFollowedUnit(kind: 'DRONE' | 'VAN', id: string): void {
    this.followedUnit = { kind, id };
    if (this.cameraMode !== 'ISOMETRIC') {
      this.selectedId = id;
    }
  }

  public setOverlays(overlays: TwinOverlayLayers): void {
    this.overlays = overlays;
    this.routesGroup.visible = overlays.cvrpRoutes;
    this.hazardsGroup.visible = overlays.floodInundation;
    this.geofenceGroup.visible = overlays.droneGeofences;
    for (const vb of this.vanBundles) {
      vb.thermalAura.visible = overlays.thermalDrift || this.reeferFaultActive;
    }
  }

  public setReeferFaultActive(faultActive: boolean): void {
    this.reeferFaultActive = faultActive;
    for (const vb of this.vanBundles) {
      const isFaultTarget = faultActive && vb.vehicleId === 'VEH-F01';
      vb.thermalAura.visible = this.overlays.thermalDrift || isFaultTarget;
      (vb.thermalAuraMat.uniforms.uPrimaryColor.value as THREE.Color).set(
        isFaultTarget ? '#ef4444' : '#22d3ee',
      );
      if (isFaultTarget) {
        vb.strobeMat.color.set('#ef4444');
      }
    }
  }

  public setSimulationMotion(running: boolean, speedMultiplier: number): void {
    this.running = running;
    this.speedMultiplier = speedMultiplier;
  }

  public resetCamera(): void {
    this.disengageTourIfActive();
    this.yaw = 0.54;
    this.pitch = 0.52;
    this.distance = 76;
    this.orbitTarget.set(6, 4.5, 4);
    this.cameraMode = 'ISOMETRIC';
  }

  private applyAtmosphere(timeSec: number): void {
    const profile = evaluateMonsoonAtmosphere(this.weatherPreset, this.shiftProgressPct);
    const atm = profile.atmosphere;

    this.pmrem.applyToScene(this.scene, this.runtime.renderer, atm.hours, atm.season, {
      sunLight: this.sunLight,
      moonLight: this.moonLight,
      hemiLight: this.hemiLight,
      fog: this.fog,
      sunDistance: 120,
    });

    // Lock our bespoke Monsoon palette onto lights & fog (overriding standard golden stops)
    this.sunLight.color.set(atm.sunColorHex);
    this.sunLight.intensity = atm.sunIntensity;
    this.moonLight.color.set(atm.moonColorHex);
    this.moonLight.intensity = atm.moonIntensity;
    this.hemiLight.color.set(atm.ambientSkyHex);
    this.hemiLight.groundColor.set(atm.ambientGroundHex);
    this.hemiLight.intensity = atm.hemiIntensity;
    this.fog.color.set(atm.fogColorHex);
    this.fog.density = atm.fogDensity;
    this.scene.environmentIntensity = atm.envIntensity;
    this.runtime.renderer.toneMappingExposure = atm.exposure;

    this.skyMat.uniforms.uCloudCoverage.value = profile.cloudCoverage;
    updateSkyUniforms(this.skyMat, atm, timeSec);
    updateWaterUniforms(this.riverMat, atm, timeSec, _boatTuples);

    for (const pm of this.parallaxMats) {
      updateInteriorParallaxUniforms(pm, atm);
    }

    // Wet asphalt responds dynamically to storm rain intensity
    this.terrainMat.roughness = 0.92 - profile.asphaltWetness * 0.34;
    const rainMat = this.rainInstanced.material as THREE.MeshBasicMaterial;
    rainMat.opacity = profile.rainIntensity * 0.28;
    this.rainInstanced.visible = profile.rainIntensity > 0.1;

    for (const fb of this.floodBundles) {
      if (fb.waterMat) {
        fb.waterMat.uniforms.uTime.value = timeSec;
        (fb.waterMat.uniforms.uDeepColor.value as THREE.Color).set(atm.waterDeepHex);
        (fb.waterMat.uniforms.uHorizonColor.value as THREE.Color).set(atm.horizonColorHex);
      }
    }
  }

  private rebuildDynamicLayers(next: UrbanTwinState): void {
    while (this.routesGroup.children.length > 0) {
      const c = this.routesGroup.children[0];
      this.routesGroup.remove(c);
      disposeSubtree(c);
    }
    while (this.stopsGroup.children.length > 0) {
      const c = this.stopsGroup.children[0];
      this.stopsGroup.remove(c);
      disposeSubtree(c);
    }
    while (this.hazardsGroup.children.length > 0) {
      const c = this.hazardsGroup.children[0];
      this.hazardsGroup.remove(c);
      disposeSubtree(c);
    }
    while (this.droneArcsGroup.children.length > 0) {
      const c = this.droneArcsGroup.children[0];
      this.droneArcsGroup.remove(c);
      disposeSubtree(c);
    }
    this.corridorVolMats.length = 0;
    this.floodBundles = [];

    const atm = evaluateMonsoonAtmosphere(this.weatherPreset, this.shiftProgressPct).atmosphere;

    // A. Active Ground A* / CVRP Routes + Abandoned Flooded Ghost Path
    for (const van of next.vans) {
      if (van.waypointsXZ.length >= 2) {
        const pts = van.waypointsXZ.map((w) => new THREE.Vector3(w.x, 0.26, w.z));
        const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.12);
        const tubeGeo = new THREE.TubeGeometry(curve, Math.max(16, pts.length * 5), van.isRerouted ? 0.28 : 0.20, 5, false);
        const routeMat = new THREE.MeshBasicMaterial({
          color: van.isRerouted ? 0x10b981 : new THREE.Color(van.color).getHex(),
          transparent: true,
          opacity: van.isRerouted ? 0.92 : 0.78,
        });
        this.routesGroup.add(new THREE.Mesh(tubeGeo, routeMat));
      }

      if (van.isRerouted && van.baselineWaypointsXZ.length >= 2) {
        const ghostPts = van.baselineWaypointsXZ.map((w) => new THREE.Vector3(w.x, 0.18, w.z));
        const ghostLine = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(ghostPts),
          new THREE.LineDashedMaterial({
            color: 0xef4444,
            dashSize: 0.9,
            gapSize: 0.6,
            transparent: true,
            opacity: 0.72,
          }),
        );
        ghostLine.computeLineDistances();
        this.routesGroup.add(ghostLine);
      }

      const vb = this.vanBundles.find((b) => b.vehicleId === van.vehicleId);
      if (vb) {
        const isFault = this.reeferFaultActive && van.vehicleId === 'VEH-F01';
        vb.strobeMat.color.set(isFault ? '#ef4444' : van.isRerouted ? '#f59e0b' : van.color);
      }
    }

    // B. Delivery Stops batched into 2 InstancedMesh draw calls (pins + ground rings!)
    if (next.stops.length > 0) {
      const pinGeo = new THREE.CylinderGeometry(0.18, 0.34, 1.0, 6);
      const pinMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.35,
        roughness: 0.3,
        metalness: 0.35,
      });
      const pinInst = new THREE.InstancedMesh(pinGeo, pinMat, next.stops.length);

      const padGeo = new THREE.RingGeometry(0.58, 1.0, 14);
      padGeo.rotateX(-Math.PI / 2);
      const padMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.8,
      });
      const padInst = new THREE.InstancedMesh(padGeo, padMat, next.stops.length);

      const tmpCol = this.runtime.scratch.colorA;
      next.stops.forEach((stop, idx) => {
        const stopHex = stop.isCustom ? 0x10b981 : stop.coldChainClass === 'FROZEN' ? 0x22d3ee : 0x38bdf8;
        const h = stop.isCustom ? 3.8 : 1.7;
        _dummyObj.position.set(stop.x, h * 0.5, stop.z);
        _dummyObj.rotation.set(0, 0, 0);
        _dummyObj.scale.set(1, h, 1);
        _dummyObj.updateMatrix();
        pinInst.setMatrixAt(idx, _dummyObj.matrix);
        tmpCol.setHex(stopHex);
        pinInst.setColorAt(idx, tmpCol);

        const rScale = stop.isCustom ? 1.45 : 1.0;
        _dummyObj.position.set(stop.x, 0.09, stop.z);
        _dummyObj.scale.set(rScale, 1, rScale);
        _dummyObj.updateMatrix();
        padInst.setMatrixAt(idx, _dummyObj.matrix);
        padInst.setColorAt(idx, tmpCol);
      });
      pinInst.instanceMatrix.needsUpdate = true;
      padInst.instanceMatrix.needsUpdate = true;
      if (pinInst.instanceColor) pinInst.instanceColor.needsUpdate = true;
      if (padInst.instanceColor) padInst.instanceColor.needsUpdate = true;
      this.stopsGroup.add(pinInst, padInst);
    }

    // C. Rising Refractive Monsoon Floodwater Pools (Single-pass FloodWaterGLSL + VolumetricFieldGLSL!)
    for (const hz of next.hazards) {
      const isFlood = hz.kind === 'FLOOD_ZONE';
      const root = new THREE.Group();
      root.position.set(hz.x, 0, hz.z);

      let waterMat: THREE.ShaderMaterial | undefined;
      if (isFlood) {
        waterMat = createFloodWaterShaderMaterial();
        waterMat.uniforms.uTime.value = this.simClock;
        (waterMat.uniforms.uDeepColor.value as THREE.Color).set(atm.waterDeepHex);
        (waterMat.uniforms.uHorizonColor.value as THREE.Color).set(atm.horizonColorHex);
        const poolGeo = new THREE.PlaneGeometry(hz.radiusUnits * 2.0, hz.radiusUnits * 2.0);
        poolGeo.rotateX(-Math.PI / 2);
        const poolMesh = new THREE.Mesh(poolGeo, waterMat);
        poolMesh.position.y = 0.11;
        root.add(poolMesh);
      }

      const barrierMat = createVolumetricFieldMaterial({
        mode: 'fresnel-barrier',
        primaryColorHex: isFlood ? '#0ea5e9' : '#f59e0b',
        accentColorHex: isFlood ? '#ef4444' : '#fde047',
        opacity: isFlood ? 0.42 : 0.44,
        additive: true,
      });
      const curtain = new THREE.Mesh(
        new THREE.CylinderGeometry(hz.radiusUnits, hz.radiusUnits * 1.02, isFlood ? 1.35 : 1.9, 20, 1, true),
        barrierMat,
      );
      curtain.position.y = isFlood ? 0.72 : 0.96;
      root.add(curtain);

      const ringMesh = new THREE.Mesh(
        new THREE.RingGeometry(hz.radiusUnits * 0.88, hz.radiusUnits, 24),
        new THREE.MeshBasicMaterial({
          color: isFlood ? 0xf87171 : 0xfbbf24,
          transparent: true,
          opacity: 0.82,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      ringMesh.rotation.x = -Math.PI / 2;
      ringMesh.position.y = 0.14;
      root.add(ringMesh);

      this.hazardsGroup.add(root);
      this.floodBundles.push({
        hazardId: hz.id,
        kind: hz.kind,
        root,
        ringMesh,
        barrierMat,
        waterMat,
      });
    }

    // D. Sleek Emerald-Cyan Parabolic Rooftop Drone Air-Corridors (VolumetricFieldGLSL streamline-ribbon!)
    if (next.drones.length > 0) {
      const landingRingGeo = new THREE.RingGeometry(1.02, 1.56, 18);
      landingRingGeo.rotateX(-Math.PI / 2);
      const landingRingMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.82,
        side: THREE.DoubleSide,
      });
      const landingInst = new THREE.InstancedMesh(landingRingGeo, landingRingMat, next.drones.length);
      const tmpCol = this.runtime.scratch.colorA;

      next.drones.forEach((drone, dIdx) => {
        const [p0, p1, p2, p3] = drone.controlPoints3D;
        const bezier = new THREE.CubicBezierCurve3(
          new THREE.Vector3(p0.x, p0.y, p0.z),
          new THREE.Vector3(p1.x, p1.y, p1.z),
          new THREE.Vector3(p2.x, p2.y, p2.z),
          new THREE.Vector3(p3.x, p3.y, p3.z),
        );
        const isBypass = drone.status === 'FLOOD_AIR_BYPASS';
        const primaryHex = isBypass ? '#059669' : '#0284c7';
        const accentHex = isBypass ? '#34d399' : '#38bdf8';

        const corridorMat = createVolumetricFieldMaterial({
          mode: 'streamline-ribbon',
          primaryColorHex: primaryHex,
          accentColorHex: accentHex,
          opacity: isBypass ? 0.78 : 0.64,
          additive: false,
        });
        this.corridorVolMats.push(corridorMat);

        const tube = new THREE.Mesh(
          new THREE.TubeGeometry(bezier, 28, isBypass ? 0.21 : 0.16, 6, false),
          corridorMat,
        );
        this.droneArcsGroup.add(tube);

        _dummyObj.position.set(drone.destination.x, 0.12, drone.destination.z);
        _dummyObj.rotation.set(0, 0, 0);
        _dummyObj.scale.set(1, 1, 1);
        _dummyObj.updateMatrix();
        landingInst.setMatrixAt(dIdx, _dummyObj.matrix);
        tmpCol.set(accentHex);
        landingInst.setColorAt(dIdx, tmpCol);

        const db = this.droneBundles.find((b) => b.droneId === drone.droneId);
        if (db) {
          db.dropLineMat.color.set(accentHex);
          db.groundRingMat.color.set(accentHex);
        }
      });
      landingInst.instanceMatrix.needsUpdate = true;
      if (landingInst.instanceColor) landingInst.instanceColor.needsUpdate = true;
      this.droneArcsGroup.add(landingInst);
    }

    this.routesGroup.visible = this.overlays.cvrpRoutes;
    this.hazardsGroup.visible = this.overlays.floodInundation;
    this.geofenceGroup.visible = this.overlays.droneGeofences;
  }

  private onFrame(dt: number, elapsedSec: number): void {
    const s = this.runtime.scratch;
    if (this.running) {
      this.simClock += dt * (0.62 + this.speedMultiplier * 0.24);
    }

    const prevPhase = this.activityState.activePhase;
    const nextActivity = stepFleetActivityFrame(
      this.activityState,
      this.running ? dt : dt * 0.35,
    );
    this.activityState = nextActivity;
    if (nextActivity.activePhase !== prevPhase) {
      this.callbacks.onActivityStateChanged?.(nextActivity);
    }
    this.livingActors.update(dt, elapsedSec, evaluateLivingWorldCue(nextActivity));

    const curr = this.twinState;

    // 1. Animate Saigon River Barges + Kelvin Wakes (ZERO allocations)
    for (let i = 0; i < this.bargeMeshes.length; i++) {
      const t = ((this.simClock * 0.018 + i * 0.48) % 0.88) + 0.06;
      this.riverCurve.getPoint(t, s.vec3A);
      this.riverCurve.getTangent(t, s.vec3B).normalize();
      const heading = Math.atan2(s.vec3B.x, s.vec3B.z);
      this.bargeMeshes[i].position.set(s.vec3A.x, -0.18, s.vec3A.z);
      this.bargeMeshes[i].rotation.y = heading;
      _boatTuples[i][0] = s.vec3A.x;
      _boatTuples[i][1] = s.vec3A.z;
      _boatTuples[i][2] = Math.atan2(s.vec3B.z, s.vec3B.x);
      _boatTuples[i][3] = 0.92;
    }

    // 2. Update Water, Sky, Volumetric & Flood Shaders
    const profile = evaluateMonsoonAtmosphere(this.weatherPreset, this.shiftProgressPct);
    const atm = profile.atmosphere;
    updateSkyUniforms(this.skyMat, atm, elapsedSec);
    updateWaterUniforms(this.riverMat, atm, elapsedSec, _boatTuples);
    updateVolumetricFieldUniforms(this.nfzMat, elapsedSec, {
      pulseRadius: (elapsedSec * 2.5) % 12,
    });
    for (let i = 0; i < this.corridorVolMats.length; i++) {
      updateVolumetricFieldUniforms(this.corridorVolMats[i], elapsedSec);
    }
    for (let i = 0; i < this.floodBundles.length; i++) {
      const fb = this.floodBundles[i];
      updateVolumetricFieldUniforms(fb.barrierMat, elapsedSec, {
        pulseRadius: ((elapsedSec * 2.2 + i * 2.1) % 8.5),
      });
      if (fb.waterMat) {
        fb.waterMat.uniforms.uTime.value = elapsedSec;
      }
      const phase = (elapsedSec * 0.55 + i * 0.31) % 1;
      const sc = 0.7 + phase * 0.42;
      fb.ringMesh.scale.set(sc, sc, 1);
      (fb.ringMesh.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.85;
    }

    // 3. Animate Instanced Wet-Boulevard Amber Traffic Ribbons (ZERO allocations)
    for (let i = 0; i < this.trafficAgents.length; i++) {
      const ag = this.trafficAgents[i];
      const u = (ag.offset + this.simClock * ag.speed) % 1;
      const dx = ag.bx - ag.ax;
      const dz = ag.bz - ag.az;
      const len = Math.hypot(dx, dz) || 1;
      const perpX = (-dz / len) * ag.laneOffset;
      const perpZ = (dx / len) * ag.laneOffset;
      _dummyObj.position.set(ag.ax + dx * u + perpX, 0.14, ag.az + dz * u + perpZ);
      _dummyObj.rotation.set(0, Math.atan2(dx, dz), 0);
      _dummyObj.scale.set(1, 1, 1);
      _dummyObj.updateMatrix();
      this.trafficInstanced.setMatrixAt(i, _dummyObj.matrix);
    }
    this.trafficInstanced.instanceMatrix.needsUpdate = true;

    // 4. Animate Slanted Monsoon Rain Streaks (1 InstancedMesh draw call)
    if (this.rainInstanced.visible) {
      for (let i = 0; i < this.rainSeeds.length; i++) {
        const drop = this.rainSeeds[i];
        let y = (drop.y - elapsedSec * drop.speed) % 36;
        if (y < 0) y += 36;
        const drift = (36 - y) * 0.14;
        _dummyObj.position.set(drop.x + drift, y, drop.z + drift * 0.4);
        _dummyObj.rotation.set(0.06, 0, -0.14);
        _dummyObj.scale.set(1, drop.len, 1);
        _dummyObj.updateMatrix();
        this.rainInstanced.setMatrixAt(i, _dummyObj.matrix);
      }
      this.rainInstanced.instanceMatrix.needsUpdate = true;
    }

    // 5. Animate 4 Sculpted Refrigerated Vans along A* / CVRP Routes
    const shiftBoost = this.shiftProgressPct * 0.008;
    for (let i = 0; i < curr.vans.length; i++) {
      const van = curr.vans[i];
      const bundle = this.vanBundles[i];
      if (!bundle || van.waypointsXZ.length < 2) continue;

      const speedFactor = (van.speedKmh / 44) * 0.017;
      const progress = (van.progressOffset + shiftBoost + this.simClock * speedFactor) % 1;
      const sample = samplePolylineXZAtProgress(van.waypointsXZ, progress);

      bundle.root.position.set(sample.x, 0.08, sample.z);
      bundle.root.rotation.y = sample.headingRad;
      bundle.lastPos.set(sample.x, 0.08, sample.z);
      bundle.lastHeading = sample.headingRad;

      if (bundle.thermalAura.visible) {
        updateVolumetricFieldUniforms(bundle.thermalAuraMat, elapsedSec, {
          pulseRadius: (elapsedSec * 1.6) % 2.2,
        });
      }
    }

    // 6. Animate 3 Sculpted Quad-Rotor Drones along Emerald-Cyan Bezier Air-Corridors
    for (let i = 0; i < curr.drones.length; i++) {
      const drone = curr.drones[i];
      const bundle = this.droneBundles[i];
      if (!bundle || drone.sampledArc3D.length < 2) continue;

      const cycle = drone.phaseOffset * Math.PI * 2 + this.simClock * 0.34;
      const raw = 0.22 + 0.58 * (0.5 - 0.5 * Math.cos(cycle));
      const forward = Math.sin(cycle) >= 0;
      const sample = sampleDroneArcAtProgress(drone.sampledArc3D, raw);
      const heading = forward ? sample.headingRad : sample.headingRad + Math.PI;

      bundle.root.position.set(sample.x, sample.y, sample.z);
      bundle.root.rotation.y = heading;
      bundle.root.rotation.x = 0.14;
      bundle.lastPos.set(sample.x, sample.y, sample.z);
      bundle.lastHeading = heading;
      bundle.lastAltM = sample.altitudeM;

      bundle.rotorAngle += dt * 32;
      for (let rIdx = 0; rIdx < bundle.rotorOffsets.length; rIdx++) {
        const [ax, az] = bundle.rotorOffsets[rIdx];
        _dummyObj.position.set(ax, 0.18, az);
        _dummyObj.rotation.set(0, rIdx % 2 === 0 ? bundle.rotorAngle : -bundle.rotorAngle, 0);
        _dummyObj.scale.set(1, 1, 1);
        _dummyObj.updateMatrix();
        bundle.rotorInstanced.setMatrixAt(rIdx, _dummyObj.matrix);
      }
      bundle.rotorInstanced.instanceMatrix.needsUpdate = true;

      const lineAttr = bundle.dropLine.geometry.attributes.position as THREE.BufferAttribute;
      lineAttr.setXYZ(0, sample.x, 0.08, sample.z);
      lineAttr.setXYZ(1, sample.x, sample.y - 0.52, sample.z);
      lineAttr.needsUpdate = true;
      bundle.dropLine.computeLineDistances();
      bundle.groundRing.position.set(sample.x, 0.09, sample.z);
    }

    // 7. Exponentially Damped Camera Controller (GUIDED TOUR | ISOMETRIC | DRONE_FOLLOW | STREET_CHASE | GIS_SYNC)
    let activeAltM = 86;
    let activeHeadingDeg = 142;

    if (this.tourState.active && this.cameraMode === 'ISOMETRIC') {
      const prevTourIdx = this.tourState.currentIndex;
      this.tourState = stepFleetTourState(this.tourState, dt);
      if (this.tourState.currentIndex !== prevTourIdx) {
        this.callbacks.onTourStateChanged?.(this.tourState, true);
      }
      const pose = evaluateFleetTourPose(this.tourState);
      _desiredCamPos.set(pose.cameraX, pose.cameraY, pose.cameraZ);
      _desiredLookAt.set(pose.lookAtX, pose.lookAtY, pose.lookAtZ);
    } else if (this.cameraMode === 'DRONE_FOLLOW') {
      const db =
        this.droneBundles.find((d) => this.followedUnit.kind === 'DRONE' && d.droneId === this.followedUnit.id) ??
        this.droneBundles[0];
      if (db) {
        const backX = -Math.sin(db.lastHeading) * 19.0;
        const backZ = -Math.cos(db.lastHeading) * 19.0;
        const sideX = Math.cos(db.lastHeading) * 11.2;
        const sideZ = -Math.sin(db.lastHeading) * 11.2;
        _desiredCamPos.set(db.lastPos.x + backX + sideX, db.lastPos.y + 9.5, db.lastPos.z + backZ + sideZ);
        _desiredLookAt.set(
          db.lastPos.x + Math.sin(db.lastHeading) * 4.5,
          db.lastPos.y - 3.6,
          db.lastPos.z + Math.cos(db.lastHeading) * 4.5,
        );
        activeAltM = db.lastAltM;
        activeHeadingDeg = Math.round(((db.lastHeading * 180) / Math.PI + 360) % 360);
      }
    } else if (this.cameraMode === 'STREET_CHASE') {
      const vb =
        this.vanBundles.find((v) => this.followedUnit.kind === 'VAN' && v.vehicleId === this.followedUnit.id) ??
        this.vanBundles[0];
      if (vb) {
        const backX = -Math.sin(vb.lastHeading) * 11.5;
        const backZ = -Math.cos(vb.lastHeading) * 11.5;
        const sideX = Math.cos(vb.lastHeading) * 4.8;
        const sideZ = -Math.sin(vb.lastHeading) * 4.8;
        _desiredCamPos.set(vb.lastPos.x + backX + sideX, 7.2, vb.lastPos.z + backZ + sideZ);
        _desiredLookAt.set(
          vb.lastPos.x + Math.sin(vb.lastHeading) * 5.0,
          1.4,
          vb.lastPos.z + Math.cos(vb.lastHeading) * 5.0,
        );
        activeHeadingDeg = Math.round(((vb.lastHeading * 180) / Math.PI + 360) % 360);
      }
    } else if (this.cameraMode === 'GIS_SYNC') {
      _desiredCamPos.set(4, 102, 22);
      _desiredLookAt.set(4, 0, 2);
    } else {
      const rHoriz = this.distance * Math.cos(this.pitch);
      const camY = this.distance * Math.sin(this.pitch);
      _desiredCamPos.set(
        this.orbitTarget.x + Math.sin(this.yaw) * rHoriz,
        camY,
        this.orbitTarget.z + Math.cos(this.yaw) * rHoriz,
      );
      _desiredLookAt.copy(this.orbitTarget);
    }

    dampVector3(this.camera.position, _desiredCamPos, 6.2, dt);
    dampVector3(_currentLookAt, _desiredLookAt, 6.2, dt);
    this.camera.lookAt(_currentLookAt);

    // Throttled HUD & Hover-Only Callout Pin Projection (zero 60Hz React churn!)
    this.hudSyncAccum += dt;
    if (this.hudSyncAccum >= 0.35) {
      this.hudSyncAccum = 0;
      const metrics = window.__TVT_STAGE_METRICS__;
      const fps = metrics ? Math.round(metrics.fpsRolling) : 60;
      const frameTimeMs = fps > 0 ? 1000 / fps : 16.7;

      const anchors: CalloutAnchor[] = [];
      for (const vb of this.vanBundles) {
        const van = curr.vans.find((v) => v.vehicleId === vb.vehicleId);
        if (!van) continue;
        anchors.push({
          id: van.vehicleId,
          worldPos: [vb.lastPos.x, vb.lastPos.y + 2.5, vb.lastPos.z],
          title: van.plate,
          subtitle: `${van.currentTempC.toFixed(1)}°C · ${van.speedKmh} km/h`,
          badge: van.isRerouted ? 'A* DETOUR' : van.coldChainClass,
        });
      }
      for (const db of this.droneBundles) {
        const dr = curr.drones.find((d) => d.droneId === db.droneId);
        if (!dr) continue;
        anchors.push({
          id: dr.droneId,
          worldPos: [db.lastPos.x, db.lastPos.y + 1.8, db.lastPos.z],
          title: `${dr.droneId} · ${dr.callsign}`,
          subtitle: `ALT ${db.lastAltM.toFixed(0)}m · ${dr.coldBoxTempC.toFixed(1)}°C`,
          badge: dr.status === 'FLOOD_AIR_BYPASS' ? 'AIR-BYPASS' : 'EXPRESS',
        });
      }

      const rect = this.runtime.container.getBoundingClientRect();
      const calloutPins = this.calloutManager.projectVisiblePins(
        anchors,
        { hoveredId: this.hoveredId, selectedId: this.selectedId, maxCompared: 0 },
        this.camera,
        Math.max(320, rect.width),
        Math.max(240, rect.height),
      );

      this.callbacks.onTelemetryTick({
        fps,
        frameTimeMs,
        altitudeM: Number(dampValue(activeAltM, activeAltM, 1, dt).toFixed(1)),
        headingDeg: activeHeadingDeg,
        calloutPins,
      });
    }
  }

  private readonly handlePointerDown = (e: PointerEvent): void => {
    if (e.button !== 0) return;
    this.isPointerDown = true;
    this.didDrag = false;
    this.downX = e.clientX;
    this.downY = e.clientY;
    this.startYaw = this.yaw;
    this.startPitch = this.pitch;
  };

  private lastHoverRaycastMs = 0;

  private readonly handlePointerMove = (e: PointerEvent): void => {
    if (this.isPointerDown) {
      const dx = e.clientX - this.downX;
      const dy = e.clientY - this.downY;
      if (Math.hypot(dx, dy) > 5) {
        this.didDrag = true;
        this.disengageTourIfActive();
        if (this.cameraMode === 'ISOMETRIC') {
          this.yaw = this.startYaw - dx * 0.006;
          this.pitch = Math.max(0.26, Math.min(1.18, this.startPitch + dy * 0.005));
        }
      }
      return;
    }

    const _nowH = performance.now();
    if (_nowH - this.lastHoverRaycastMs < 45) return;
    this.lastHoverRaycastMs = _nowH;
    const dom = this.runtime.renderer.domElement;
    const rect = dom.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
      return;
    }
    _ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    this.runtime.scratch.raycaster.setFromCamera(_ndc, this.camera);
    const hits = this.runtime.scratch.raycaster.intersectObjects(this.hitMeshes, false);
    const nextHover = hits.length > 0 ? ((hits[0].object.userData as { unitId?: string }).unitId ?? null) : null;
    if (nextHover !== this.hoveredId) {
      this.hoveredId = nextHover;
      this.callbacks.onHoverChanged(nextHover);
    }
  };

  private readonly handlePointerUp = (e: PointerEvent): void => {
    const wasDrag = this.didDrag;
    const wasDown = this.isPointerDown;
    this.isPointerDown = false;
    if (!wasDown || wasDrag) return;

    const dom = this.runtime.renderer.domElement;
    const rect = dom.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
      return;
    }

    _ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    const ray = this.runtime.scratch.raycaster;
    ray.setFromCamera(_ndc, this.camera);

    const unitHits = ray.intersectObjects(this.hitMeshes, false);
    if (unitHits.length > 0) {
      const meta = unitHits[0].object.userData as { unitKind?: 'DRONE' | 'VAN'; unitId?: string };
      if (meta.unitKind && meta.unitId) {
        this.selectedId = meta.unitId;
        this.callbacks.onUnitPicked(meta.unitKind, meta.unitId);
        return;
      }
    }

    if (ray.ray.intersectPlane(_groundPlane, _hitPt)) {
      const gx = Number(Math.max(-42, Math.min(42, _hitPt.x)).toFixed(2));
      const gz = Number(Math.max(-42, Math.min(42, _hitPt.z)).toFixed(2));
      this.callbacks.onGroundClicked(gx, gz);
    }
  };

  private readonly handleWheel = (e: WheelEvent): void => {
    if (!(e.ctrlKey || e.metaKey || e.altKey)) return;
    e.preventDefault();
    this.distance = Math.max(32, Math.min(126, this.distance + (e.deltaY > 0 ? 4.5 : -4.5)));
  };

  private attachPointerListeners(): void {
    const dom = this.runtime.renderer.domElement;
    dom.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove, { passive: true });
    window.addEventListener('pointerup', this.handlePointerUp);
    dom.addEventListener('wheel', this.handleWheel, { passive: false });
  }

  public dispose(): void {
    const dom = this.runtime.renderer.domElement;
    dom.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    dom.removeEventListener('wheel', this.handleWheel);
    this.livingActors.dispose();
    this.runtime.dispose();
  }
}
