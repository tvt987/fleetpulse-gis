import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { DisposableRegistry } from '../graphics';
import type { LivingWorldCue } from './fleetActivityDirector';
import { samplePolylineXZAtProgress, type PointXZ } from './urbanDroneTwinEngine';

function mergeStaticParts(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const cleanParts = parts.map((g) => {
    const nonIdx = g.index ? g.toNonIndexed() : g.clone();
    if (!nonIdx.getAttribute('normal')) nonIdx.computeVertexNormals();
    if (!nonIdx.getAttribute('uv')) {
      const count = nonIdx.getAttribute('position').count;
      nonIdx.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(count * 2), 2));
    }
    return nonIdx;
  });
  const merged = mergeGeometries(cleanParts, false);
  for (const g of parts) g.dispose();
  for (const g of cleanParts) g.dispose();
  if (!merged) {
    throw new Error('Failed to merge living actor static parts');
  }
  return merged;
}

// Zero-allocation scratch objects shared across rAF updates
const _scratchVecA = new THREE.Vector3();
const _scratchVecB = new THREE.Vector3();
const _scratchColor = new THREE.Color();
const _scratchDummy = new THREE.Object3D();

export interface LivingSaigonActorsBundle {
  readonly root: THREE.Group;
  update(dt: number, elapsedSec: number, cue: LivingWorldCue, snap?: boolean): void;
  dispose(): void;
}

interface CommanderRig {
  readonly root: THREE.Group;
  readonly torsoPivot: THREE.Group;
  readonly headPivot: THREE.Group;
  readonly leftArmPivot: THREE.Group;
  readonly leftForearmPivot: THREE.Group;
  readonly rightArmPivot: THREE.Group;
  readonly rightForearmPivot: THREE.Group;
  readonly tabletScreenMat: THREE.MeshBasicMaterial;
  readonly badgeStripeMat: THREE.MeshBasicMaterial;
  readonly headsetLedMat: THREE.MeshBasicMaterial;
}

interface EvVanActor {
  readonly root: THREE.Group;
  readonly phaseOffset: number;
  readonly baseSpeed: number;
  progress: number;
  readonly stripeMat: THREE.MeshBasicMaterial;
  readonly brakeMat: THREE.MeshBasicMaterial;
}

interface AmbulanceActor {
  readonly root: THREE.Group;
  progress: number;
  readonly redStrobeMat: THREE.MeshBasicMaterial;
  readonly cyanStrobeMat: THREE.MeshBasicMaterial;
  readonly redHalo: THREE.Mesh;
  readonly cyanHalo: THREE.Mesh;
  readonly redHaloMat: THREE.MeshBasicMaterial;
  readonly cyanHaloMat: THREE.MeshBasicMaterial;
}

interface CourierActor {
  readonly root: THREE.Group;
  readonly phaseOffset: number;
  readonly baseSpeed: number;
  readonly isCrossStreet: boolean;
  progress: number;
  readonly boxMat: THREE.MeshStandardMaterial;
}

interface TrafficGantry {
  readonly primaryLampMat: THREE.MeshBasicMaterial;
  readonly crossLampMat: THREE.MeshBasicMaterial;
  readonly haloMesh: THREE.Mesh;
  readonly haloMat: THREE.MeshBasicMaterial;
  readonly phaseIndex: number;
}

// Elevated Open-Air Glass Traffic Hub in clean right foreground (unobstructed Commander portrait + full skyline)
const HUB_WORLD_X = 36.2;
const HUB_WORLD_Z = 38.2;
const HUB_DECK_Y = 20.8;
const LAUNCH_WING_LOCAL_X = -4.3;
const LAUNCH_WING_LOCAL_Z = -0.9;

// Sleek midground Rooftop Parcel Pad (cleanly clear of Ba Son Bridge & Landmark 81 sightline)
const PAD_TOWER_X = 12.5;
const PAD_TOWER_Z = 24.5;
const PAD_ROOF_Y = 9.2;

// Low-lying central riverfront junction right below Bitexco Tower (100% open & prominent in center-left frame!)
const FLOOD_JUNCTION_X = 0.0;
const FLOOD_JUNCTION_Z = 14.0;

// Real Saigon road corridor loops (matching urbanDroneTwinEngine GRID_COORDS)
const EV_NORMAL_ROUTE: readonly PointXZ[] = [
  { x: -14, z: 14 },
  { x: 0, z: 14 },
  { x: 14, z: 14 },
  { x: 14, z: 0 },
  { x: 0, z: 0 },
  { x: -14, z: 0 },
  { x: -14, z: 14 },
];

// Luminous A* Monsoon Reroute bypass looping completely around flooded junction (0, 14)
const EV_BYPASS_ROUTE: readonly PointXZ[] = [
  { x: -14, z: 28 },
  { x: -14, z: 14 },
  { x: -14, z: 0 },
  { x: 0, z: 0 },
  { x: 14, z: 0 },
  { x: 14, z: 14 },
  { x: 14, z: 28 },
  { x: 0, z: 28 },
  { x: -14, z: 28 },
];

// Priority 115 EMS Ambulance corridor spanning Ba Son Bridge & central District 1 arterials
const AMBULANCE_CORRIDOR_ROUTE: readonly PointXZ[] = [
  { x: -14, z: 0 },
  { x: 0, z: 0 },
  { x: 14, z: 0 },
  { x: 28, z: 0 },
  { x: 28, z: 14 },
  { x: 14, z: 14 },
  { x: 14, z: 0 },
  { x: 0, z: 0 },
  { x: -14, z: 0 },
];

const AMBULANCE_GREEN_WAVE_ROUTE: readonly PointXZ[] = [
  { x: -14, z: 0 },
  { x: 0, z: 0 },
  { x: 14, z: 0 },
  { x: 28, z: 0 },
  { x: 28, z: -14 },
  { x: 0, z: -14 },
  { x: 0, z: 0 },
  { x: -14, z: 0 },
];

const COURIER_CROSS_ROUTE: readonly PointXZ[] = [
  { x: 14, z: 28 },
  { x: 14, z: 14 },
  { x: 14, z: 2.8 },
  { x: 14, z: 14 },
  { x: 0, z: 28 },
  { x: 14, z: 28 },
];

const SMART_GANTRY_SITES: ReadonlyArray<{ x: number; z: number; rotY: number }> = [
  { x: -14, z: 0, rotY: 0 },
  { x: 0, z: 0, rotY: 0 },
  { x: 14, z: 0, rotY: 0 },
  { x: 28, z: 0, rotY: 0 },
  { x: -14, z: 14, rotY: Math.PI / 2 },
  { x: 14, z: 14, rotY: Math.PI / 2 },
];

const GREEN_WAVE_CHEVRON_SITES: ReadonlyArray<{ x: number; z: number; rotY: number }> = [
  { x: -10, z: 0, rotY: Math.PI / 2 },
  { x: -5, z: 0, rotY: Math.PI / 2 },
  { x: 4, z: 0, rotY: Math.PI / 2 },
  { x: 9.5, z: 0, rotY: Math.PI / 2 },
  { x: 18, z: 0, rotY: Math.PI / 2 },
  { x: 23.5, z: 0, rotY: Math.PI / 2 },
  { x: 0, z: -5, rotY: 0 },
  { x: 0, z: -10, rotY: 0 },
  { x: -14, z: 5, rotY: 0 },
  { x: 14, z: 5, rotY: 0 },
];

function buildDispatchCommander(reg: DisposableRegistry): CommanderRig {
  const root = new THREE.Group();

  // Warm illuminated skin so face stays bright, crisp, and expressive under monsoon twilight lighting
  const skinMat = reg.track(
    new THREE.MeshStandardMaterial({
      color: 0xf7cca6,
      emissive: 0x734529,
      emissiveIntensity: 0.42,
      roughness: 0.46,
      metalness: 0.03,
    }),
  );
  const noseSkinMat = reg.track(
    new THREE.MeshStandardMaterial({
      color: 0xedb890,
      emissive: 0x663c22,
      emissiveIntensity: 0.36,
      roughness: 0.5,
      metalness: 0.03,
    }),
  );
  const hairMat = reg.track(
    new THREE.MeshStandardMaterial({
      color: 0x171e2b,
      roughness: 0.62,
      metalness: 0.08,
    }),
  );
  const poloMat = reg.track(
    new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.42,
      roughness: 0.45,
      metalness: 0.08,
    }),
  );
  const collarMat = reg.track(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0x94a3b8,
      emissiveIntensity: 0.24,
      roughness: 0.45,
    }),
  );
  const trouserMat = reg.track(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.72,
      metalness: 0.08,
    }),
  );
  const bootMat = reg.track(
    new THREE.MeshStandardMaterial({
      color: 0x0b1220,
      roughness: 0.6,
      metalness: 0.18,
    }),
  );
  const headsetMat = reg.track(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.32,
      metalness: 0.68,
    }),
  );
  const silverMat = reg.track(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      emissive: 0x475569,
      emissiveIntensity: 0.25,
      roughness: 0.24,
      metalness: 0.75,
    }),
  );
  const scleraMat = reg.track(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const irisMat = reg.track(new THREE.MeshBasicMaterial({ color: 0x0f172a }));
  const catchlightMat = reg.track(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const smileMat = reg.track(new THREE.MeshBasicMaterial({ color: 0xc24949 }));
  const smileHighlightMat = reg.track(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const badgeCardMat = reg.track(new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
  const badgeStripeMat = reg.track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  const headsetLedMat = reg.track(new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
  const tabletScreenMat = reg.track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));

  // 1. Boots + Tailored Trousers (y = 0 .. 0.88)
  const bootGeo = reg.track(new THREE.BoxGeometry(0.115, 0.1, 0.23));
  const legGeo = reg.track(new THREE.CylinderGeometry(0.088, 0.072, 0.78, 10));
  for (const sx of [-1, 1]) {
    const boot = new THREE.Mesh(bootGeo, bootMat);
    boot.position.set(sx * 0.115, 0.05, 0.04);
    boot.castShadow = true;
    root.add(boot);

    const leg = new THREE.Mesh(legGeo, trouserMat);
    leg.position.set(sx * 0.115, 0.48, 0);
    leg.castShadow = true;
    root.add(leg);
  }

  const hipMesh = new THREE.Mesh(
    reg.track(new THREE.CylinderGeometry(0.178, 0.184, 0.18, 12)),
    trouserMat,
  );
  hipMesh.scale.set(1.12, 1, 0.78);
  hipMesh.position.set(0, 0.83, 0);
  root.add(hipMesh);

  // Tactical belt + titanium buckle
  const belt = new THREE.Mesh(
    reg.track(new THREE.CylinderGeometry(0.184, 0.184, 0.055, 12)),
    bootMat,
  );
  belt.scale.set(1.13, 1, 0.8);
  belt.position.set(0, 0.9, 0);
  root.add(belt);

  const buckle = new THREE.Mesh(reg.track(new THREE.BoxGeometry(0.075, 0.055, 0.04)), silverMat);
  buckle.position.set(0, 0.9, 0.145);
  root.add(buckle);

  // 2. Torso Pivot (Crisp Cobalt Operations Polo + Collar + Reflective Badge)
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.91, 0);
  root.add(torsoPivot);

  const chestGeo = reg.track(new THREE.CylinderGeometry(0.215, 0.172, 0.56, 14));
  const chest = new THREE.Mesh(chestGeo, poloMat);
  chest.scale.set(1.14, 1, 0.78);
  chest.position.set(0, 0.28, 0);
  chest.castShadow = true;
  torsoPivot.add(chest);

  const shoulders = new THREE.Mesh(
    reg.track(new THREE.CapsuleGeometry(0.115, 0.32, 6, 10)),
    poloMat,
  );
  shoulders.rotation.z = Math.PI / 2;
  shoulders.scale.set(1, 1, 0.92);
  shoulders.position.set(0, 0.5, 0);
  shoulders.castShadow = true;
  torsoPivot.add(shoulders);

  // White polo collar + front placket
  const collar = new THREE.Mesh(
    reg.track(new THREE.TorusGeometry(0.108, 0.026, 8, 16)),
    collarMat,
  );
  collar.rotation.x = Math.PI / 2 + 0.16;
  collar.position.set(0, 0.57, 0.015);
  torsoPivot.add(collar);

  const placket = new THREE.Mesh(reg.track(new THREE.BoxGeometry(0.048, 0.16, 0.026)), collarMat);
  placket.position.set(0, 0.45, 0.165);
  torsoPivot.add(placket);

  // Reflective Operations Badge on left chest (+X)
  const badgeCard = new THREE.Mesh(
    reg.track(new THREE.BoxGeometry(0.105, 0.135, 0.024)),
    badgeCardMat,
  );
  badgeCard.position.set(0.112, 0.37, 0.164);
  torsoPivot.add(badgeCard);

  const badgeStripe = new THREE.Mesh(
    reg.track(new THREE.BoxGeometry(0.108, 0.04, 0.028)),
    badgeStripeMat,
  );
  badgeStripe.position.set(0.112, 0.41, 0.168);
  torsoPivot.add(badgeStripe);

  // 3. Articulated Arms (Left holds glowing GIS Tablet; Right gestures over Routing Console)
  const sleeveGeo = reg.track(new THREE.CylinderGeometry(0.074, 0.066, 0.2, 10));
  const upperArmGeo = reg.track(new THREE.CylinderGeometry(0.058, 0.052, 0.14, 10));
  const forearmGeo = reg.track(new THREE.CylinderGeometry(0.05, 0.044, 0.28, 10));
  const handGeo = reg.track(new THREE.SphereGeometry(0.054, 10, 8));

  // Left Arm (+X side) + Dispatch Telemetry Tablet
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(0.28, 0.49, 0);
  torsoPivot.add(leftArmPivot);

  const leftSleeve = new THREE.Mesh(sleeveGeo, poloMat);
  leftSleeve.position.set(0, -0.1, 0);
  leftArmPivot.add(leftSleeve);

  const leftUpper = new THREE.Mesh(upperArmGeo, skinMat);
  leftUpper.position.set(0, -0.25, 0);
  leftArmPivot.add(leftUpper);

  const leftForearmPivot = new THREE.Group();
  leftForearmPivot.position.set(0, -0.31, 0);
  leftArmPivot.add(leftForearmPivot);

  const leftForearm = new THREE.Mesh(forearmGeo, skinMat);
  leftForearm.position.set(0, -0.13, 0);
  leftForearmPivot.add(leftForearm);

  const leftHand = new THREE.Mesh(handGeo, skinMat);
  leftHand.position.set(0, -0.28, 0);
  leftForearmPivot.add(leftHand);

  // Glowing Dispatch Tablet cradled cleanly in left hand
  const tabletBody = new THREE.Mesh(
    reg.track(new THREE.BoxGeometry(0.26, 0.026, 0.18)),
    headsetMat,
  );
  tabletBody.position.set(-0.04, -0.29, 0.08);
  tabletBody.rotation.x = 0.28;
  leftForearmPivot.add(tabletBody);

  const tabletScreen = new THREE.Mesh(
    reg.track(new THREE.PlaneGeometry(0.22, 0.145)),
    tabletScreenMat,
  );
  tabletScreen.rotation.x = -Math.PI / 2 + 0.28;
  tabletScreen.position.set(-0.04, -0.274, 0.084);
  leftForearmPivot.add(tabletScreen);

  // Right Arm (-X side) gesturing dynamically over Saigon GIS Routing Console
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(-0.28, 0.49, 0);
  torsoPivot.add(rightArmPivot);

  const rightSleeve = new THREE.Mesh(sleeveGeo, poloMat);
  rightSleeve.position.set(0, -0.1, 0);
  rightArmPivot.add(rightSleeve);

  const rightUpper = new THREE.Mesh(upperArmGeo, skinMat);
  rightUpper.position.set(0, -0.25, 0);
  rightArmPivot.add(rightUpper);

  const rightForearmPivot = new THREE.Group();
  rightForearmPivot.position.set(0, -0.31, 0);
  rightArmPivot.add(rightForearmPivot);

  const rightForearm = new THREE.Mesh(forearmGeo, skinMat);
  rightForearm.position.set(0, -0.13, 0);
  rightForearmPivot.add(rightForearm);

  const rightHand = new THREE.Mesh(handGeo, skinMat);
  rightHand.position.set(0, -0.28, 0);
  rightForearmPivot.add(rightHand);

  // 4. Sculpted Expressive Head (100% open bright smiling face, back-tilted hair NEVER covering +Z!)
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.61, 0);
  torsoPivot.add(headPivot);

  const neck = new THREE.Mesh(
    reg.track(new THREE.CylinderGeometry(0.068, 0.08, 0.12, 10)),
    skinMat,
  );
  neck.position.set(0, 0.02, 0);
  headPivot.add(neck);

  // Slightly generous heroic diorama head proportion so facial expression pops crisply at isometric distance
  const cranium = new THREE.Mesh(reg.track(new THREE.SphereGeometry(0.215, 22, 16)), skinMat);
  cranium.scale.set(0.96, 1.05, 0.96);
  cranium.position.set(0, 0.24, 0);
  cranium.castShadow = true;
  headPivot.add(cranium);

  // Back-tilted hair cap: thetaLength = 0.44 * PI (<= 0.5 * PI), rotation.x = -0.60, z = -0.055
  // Guarantees 100% clear open forehead, brows, eyes, nose, and smiling mouth!
  const hairCap = new THREE.Mesh(
    reg.track(new THREE.SphereGeometry(0.224, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.44)),
    hairMat,
  );
  hairCap.scale.set(0.98, 1.03, 1.0);
  hairCap.position.set(0, 0.27, -0.055);
  hairCap.rotation.x = -0.6;
  headPivot.add(hairCap);

  // Back nape hair strictly behind head (-Z) for clean 360-degree silhouette
  const hairBack = new THREE.Mesh(reg.track(new THREE.SphereGeometry(0.188, 16, 12)), hairMat);
  hairBack.scale.set(0.94, 0.84, 0.68);
  hairBack.position.set(0, 0.215, -0.108);
  headPivot.add(hairBack);

  // Expressive 3D Eyes: White sclera + dark iris + bright white specular catchlight
  const scleraGeo = reg.track(new THREE.SphereGeometry(0.036, 12, 10));
  const irisGeo = reg.track(new THREE.SphereGeometry(0.022, 10, 10));
  const catchGeo = reg.track(new THREE.SphereGeometry(0.0095, 8, 8));
  const browGeo = reg.track(new THREE.TorusGeometry(0.044, 0.0085, 6, 12, Math.PI * 0.65));

  for (const sx of [-1, 1]) {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(sx * 0.072, 0.264, 0.184);

    const sclera = new THREE.Mesh(scleraGeo, scleraMat);
    sclera.scale.set(1.12, 0.94, 0.52);
    eyeGroup.add(sclera);

    const iris = new THREE.Mesh(irisGeo, irisMat);
    iris.scale.set(1.0, 1.0, 0.54);
    iris.position.set(0, 0, 0.013);
    eyeGroup.add(iris);

    const catchlight = new THREE.Mesh(catchGeo, catchlightMat);
    catchlight.position.set(0.009, 0.009, 0.021);
    eyeGroup.add(catchlight);

    headPivot.add(eyeGroup);

    // Arched friendly eyebrow sitting cleanly above sclera
    const brow = new THREE.Mesh(browGeo, hairMat);
    brow.position.set(sx * 0.072, 0.28, 0.19);
    brow.rotation.z = Math.PI * 0.175 + sx * -0.04;
    headPivot.add(brow);
  }

  // Sculpted warm nose
  const nose = new THREE.Mesh(reg.track(new THREE.CapsuleGeometry(0.015, 0.028, 4, 8)), noseSkinMat);
  nose.position.set(0, 0.226, 0.206);
  nose.rotation.x = 0.16;
  headPivot.add(nose);

  // Warm joyful smiling mouth arc (bottom-U smile via rotation.z = 1.14 * PI)
  const smileArc = new THREE.Mesh(
    reg.track(new THREE.TorusGeometry(0.052, 0.011, 8, 14, Math.PI * 0.72)),
    smileMat,
  );
  smileArc.position.set(0, 0.202, 0.19);
  smileArc.rotation.z = Math.PI * 1.14;
  headPivot.add(smileArc);

  const smileShine = new THREE.Mesh(
    reg.track(new THREE.TorusGeometry(0.042, 0.0055, 6, 10, Math.PI * 0.56)),
    smileHighlightMat,
  );
  smileShine.position.set(0, 0.202, 0.196);
  smileShine.rotation.z = Math.PI * 1.22;
  headPivot.add(smileShine);

  // Ears + Radio Dispatch Headset + Silver Boom Mic
  const earGeo = reg.track(new THREE.SphereGeometry(0.036, 8, 8));
  const cupGeo = reg.track(new THREE.CylinderGeometry(0.052, 0.052, 0.038, 12));
  const cupRingGeo = reg.track(new THREE.TorusGeometry(0.042, 0.007, 6, 12));
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(earGeo, skinMat);
    ear.scale.set(0.55, 1.05, 0.8);
    ear.position.set(sx * 0.202, 0.242, -0.006);
    headPivot.add(ear);

    const cup = new THREE.Mesh(cupGeo, headsetMat);
    cup.rotation.z = Math.PI / 2;
    cup.position.set(sx * 0.228, 0.242, -0.008);
    headPivot.add(cup);

    const cupRing = new THREE.Mesh(cupRingGeo, headsetLedMat);
    cupRing.rotation.y = Math.PI / 2;
    cupRing.position.set(sx * 0.248, 0.242, -0.008);
    headPivot.add(cupRing);
  }

  const headband = new THREE.Mesh(
    reg.track(new THREE.TorusGeometry(0.23, 0.015, 8, 18, Math.PI)),
    headsetMat,
  );
  headband.position.set(0, 0.254, -0.02);
  headband.rotation.x = -0.18;
  headPivot.add(headband);

  // Curved boom mic from right earcup (-X) neatly around right cheek (never across mouth/eyes)
  const boomCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.228, 0.224, 0.01),
    new THREE.Vector3(-0.212, 0.19, 0.118),
    new THREE.Vector3(-0.118, 0.168, 0.205),
  ]);
  const boomMesh = new THREE.Mesh(
    reg.track(new THREE.TubeGeometry(boomCurve, 10, 0.0085, 6, false)),
    silverMat,
  );
  headPivot.add(boomMesh);

  const micTip = new THREE.Mesh(reg.track(new THREE.SphereGeometry(0.016, 8, 8)), headsetLedMat);
  micTip.position.set(-0.112, 0.168, 0.21);
  headPivot.add(micTip);

  return {
    root,
    torsoPivot,
    headPivot,
    leftArmPivot,
    leftForearmPivot,
    rightArmPivot,
    rightForearmPivot,
    tabletScreenMat,
    badgeStripeMat,
    headsetLedMat,
  };
}

function buildEvDeliveryVan(
  reg: DisposableRegistry,
  phaseOffset: number,
  baseSpeed: number,
  accentHex: number,
): EvVanActor {
  const root = new THREE.Group();
  root.scale.setScalar(1.68);

  const bodyMat = reg.track(
    new THREE.MeshStandardMaterial({
      color: 0xeef6ff,
      roughness: 0.26,
      metalness: 0.28,
    }),
  );
  const skirtMat = reg.track(
    new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      emissive: 0x102a63,
      emissiveIntensity: 0.28,
      roughness: 0.36,
      metalness: 0.42,
    }),
  );
  const glassMat = reg.track(
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.14,
      metalness: 0.82,
    }),
  );
  const wheelMat = reg.track(
    new THREE.MeshStandardMaterial({ color: 0x0b1220, roughness: 0.78, metalness: 0.2 }),
  );
  const headlightMat = reg.track(new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  const coneMat = reg.track(
    new THREE.MeshBasicMaterial({
      color: 0xfef9c3,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  const brakeMat = reg.track(new THREE.MeshBasicMaterial({ color: 0xef4444 }));
  const stripeMat = reg.track(new THREE.MeshBasicMaterial({ color: accentHex }));

  const lowerBody = new THREE.Mesh(reg.track(new THREE.BoxGeometry(1.18, 0.34, 2.58)), skirtMat);
  lowerBody.position.set(0, 0.34, 0);
  lowerBody.castShadow = true;
  root.add(lowerBody);

  // Merged upper cargo + cab (1 draw call!)
  const upperCargoG = new THREE.BoxGeometry(1.16, 0.68, 1.82);
  upperCargoG.translate(0, 0.84, -0.34);
  const cabG = new THREE.BoxGeometry(1.1, 0.6, 0.72);
  cabG.translate(0, 0.8, 0.88);
  const upperBody = new THREE.Mesh(reg.track(mergeStaticParts([upperCargoG, cabG])), bodyMat);
  upperBody.castShadow = true;
  root.add(upperBody);

  const windshield = new THREE.Mesh(reg.track(new THREE.BoxGeometry(1.04, 0.36, 0.14)), glassMat);
  windshield.position.set(0, 0.86, 1.22);
  windshield.rotation.x = -0.26;
  root.add(windshield);

  // Merged side stripe + roof pod (1 draw call!)
  const sideStripeG = new THREE.BoxGeometry(1.21, 0.08, 1.66);
  sideStripeG.translate(0, 0.56, -0.26);
  const roofPodG = new THREE.BoxGeometry(0.68, 0.12, 0.36);
  roofPodG.translate(0, 1.24, 0.45);
  root.add(new THREE.Mesh(reg.track(mergeStaticParts([sideStripeG, roofPodG])), stripeMat));

  // Merged 4 wheels (1 draw call!)
  const wheelParts: THREE.BufferGeometry[] = [];
  for (const [wx, wz] of [
    [-0.58, 0.8],
    [0.58, 0.8],
    [-0.58, -0.82],
    [0.58, -0.82],
  ]) {
    const wg = new THREE.CylinderGeometry(0.22, 0.22, 0.16, 10);
    wg.rotateZ(Math.PI / 2);
    wg.translate(wx, 0.22, wz);
    wheelParts.push(wg);
  }
  root.add(new THREE.Mesh(reg.track(mergeStaticParts(wheelParts)), wheelMat));

  // Merged headlights & brake lights (2 draw calls instead of 4!)
  const hlParts: THREE.BufferGeometry[] = [];
  const tlParts: THREE.BufferGeometry[] = [];
  for (const sx of [-0.36, 0.36]) {
    const hlg = new THREE.BoxGeometry(0.22, 0.11, 0.07);
    hlg.translate(sx, 0.46, 1.3);
    hlParts.push(hlg);

    const tlg = new THREE.BoxGeometry(0.22, 0.11, 0.07);
    tlg.translate(sx, 0.48, -1.3);
    tlParts.push(tlg);
  }
  root.add(new THREE.Mesh(reg.track(mergeStaticParts(hlParts)), headlightMat));
  root.add(new THREE.Mesh(reg.track(mergeStaticParts(tlParts)), brakeMat));

  const beamGeo = reg.track(new THREE.PlaneGeometry(0.92, 2.2));
  beamGeo.rotateX(-Math.PI / 2);
  const headBeam = new THREE.Mesh(beamGeo, coneMat);
  headBeam.position.set(0, 0.08, 2.45);
  root.add(headBeam);

  return {
    root,
    phaseOffset,
    baseSpeed,
    progress: phaseOffset,
    stripeMat,
    brakeMat,
  };
}

function buildPriorityAmbulance(reg: DisposableRegistry): AmbulanceActor {
  const root = new THREE.Group();
  root.scale.setScalar(1.88);

  const whiteMat = reg.track(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0x334155,
      emissiveIntensity: 0.24,
      roughness: 0.24,
      metalness: 0.2,
    }),
  );
  const crimsonMat = reg.track(
    new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.44,
      roughness: 0.32,
      metalness: 0.22,
    }),
  );
  const glassMat = reg.track(
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.14, metalness: 0.85 }),
  );
  const wheelMat = reg.track(
    new THREE.MeshStandardMaterial({ color: 0x090f1d, roughness: 0.78, metalness: 0.18 }),
  );
  const headlightMat = reg.track(new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  const brakeMat = reg.track(new THREE.MeshBasicMaterial({ color: 0xff2a44 }));
  const redStrobeMat = reg.track(new THREE.MeshBasicMaterial({ color: 0xff2a44 }));
  const cyanStrobeMat = reg.track(new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
  const redHaloMat = reg.track(
    new THREE.MeshBasicMaterial({
      color: 0xff2a44,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  const cyanHaloMat = reg.track(
    new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  const beamMat = reg.track(
    new THREE.MeshBasicMaterial({
      color: 0xfef9c3,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );

  const box = new THREE.Mesh(reg.track(new THREE.BoxGeometry(1.22, 0.96, 1.98)), whiteMat);
  box.position.set(0, 0.76, -0.28);
  box.castShadow = true;
  root.add(box);

  const cab = new THREE.Mesh(reg.track(new THREE.BoxGeometry(1.16, 0.68, 0.86)), whiteMat);
  cab.position.set(0, 0.64, 1.06);
  cab.castShadow = true;
  root.add(cab);

  const windshield = new THREE.Mesh(reg.track(new THREE.BoxGeometry(1.06, 0.34, 0.12)), glassMat);
  windshield.position.set(0, 0.82, 1.46);
  windshield.rotation.x = -0.24;
  root.add(windshield);

  const stripe = new THREE.Mesh(reg.track(new THREE.BoxGeometry(1.26, 0.2, 2.74)), crimsonMat);
  stripe.position.set(0, 0.5, 0.04);
  root.add(stripe);

  const crossA = new THREE.Mesh(reg.track(new THREE.BoxGeometry(0.64, 0.06, 0.18)), crimsonMat);
  crossA.position.set(0, 1.27, -0.32);
  root.add(crossA);
  const crossB = new THREE.Mesh(reg.track(new THREE.BoxGeometry(0.18, 0.06, 0.64)), crimsonMat);
  crossB.position.set(0, 1.27, -0.32);
  root.add(crossB);

  const barBase = new THREE.Mesh(reg.track(new THREE.BoxGeometry(0.96, 0.08, 0.24)), wheelMat);
  barBase.position.set(0, 1.26, 0.66);
  root.add(barBase);

  const redPod = new THREE.Mesh(reg.track(new THREE.BoxGeometry(0.42, 0.16, 0.22)), redStrobeMat);
  redPod.position.set(-0.24, 1.36, 0.66);
  root.add(redPod);

  const cyanPod = new THREE.Mesh(reg.track(new THREE.BoxGeometry(0.42, 0.16, 0.22)), cyanStrobeMat);
  cyanPod.position.set(0.24, 1.36, 0.66);
  root.add(cyanPod);

  const haloGeo = reg.track(new THREE.RingGeometry(0.24, 0.96, 18));
  haloGeo.rotateX(-Math.PI / 2);
  const redHalo = new THREE.Mesh(haloGeo, redHaloMat);
  redHalo.position.set(-0.28, 1.42, 0.66);
  root.add(redHalo);

  const cyanHalo = new THREE.Mesh(haloGeo, cyanHaloMat);
  cyanHalo.position.set(0.28, 1.42, 0.66);
  root.add(cyanHalo);

  const wheelGeo = reg.track(new THREE.CylinderGeometry(0.23, 0.23, 0.18, 10));
  for (const [wx, wz] of [
    [-0.6, 0.94],
    [0.6, 0.94],
    [-0.6, -0.78],
    [0.6, -0.78],
  ]) {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(wx, 0.23, wz);
    root.add(w);
  }

  const lampGeo = reg.track(new THREE.BoxGeometry(0.24, 0.12, 0.08));
  for (const sx of [-0.38, 0.38]) {
    const hl = new THREE.Mesh(lampGeo, headlightMat);
    hl.position.set(sx, 0.44, 1.5);
    root.add(hl);

    const tl = new THREE.Mesh(lampGeo, brakeMat);
    tl.position.set(sx, 0.48, -1.28);
    root.add(tl);
  }

  const beamGeo = reg.track(new THREE.PlaneGeometry(1.1, 2.7));
  beamGeo.rotateX(-Math.PI / 2);
  const headBeam = new THREE.Mesh(beamGeo, beamMat);
  headBeam.position.set(0, 0.08, 2.85);
  root.add(headBeam);

  return {
    root,
    progress: 0.18,
    redStrobeMat,
    cyanStrobeMat,
    redHalo,
    cyanHalo,
    redHaloMat,
    cyanHaloMat,
  };
}

function buildCourierMotorbike(
  reg: DisposableRegistry,
  phaseOffset: number,
  baseSpeed: number,
  isCrossStreet: boolean,
  liveryHex: number,
): CourierActor {
  const root = new THREE.Group();
  root.scale.setScalar(1.56);

  const frameMat = reg.track(
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55, metalness: 0.42 }),
  );
  const jacketMat = reg.track(
    new THREE.MeshStandardMaterial({
      color: liveryHex,
      emissive: liveryHex,
      emissiveIntensity: 0.24,
      roughness: 0.5,
    }),
  );
  const boxMat = reg.track(
    new THREE.MeshStandardMaterial({
      color: liveryHex,
      emissive: liveryHex,
      emissiveIntensity: 0.38,
      roughness: 0.35,
    }),
  );
  const helmetMat = reg.track(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.2 }),
  );
  const hlMat = reg.track(new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  const tlMat = reg.track(new THREE.MeshBasicMaterial({ color: 0xef4444 }));

  // Merged bike frame + 2 wheels (1 draw call instead of 3!)
  const bikeParts: THREE.BufferGeometry[] = [];
  const bodyG = new THREE.BoxGeometry(0.32, 0.34, 1.18);
  bodyG.translate(0, 0.32, 0);
  bikeParts.push(bodyG);
  for (const wz of [0.44, -0.44]) {
    const wg = new THREE.CylinderGeometry(0.18, 0.18, 0.1, 8);
    wg.rotateZ(Math.PI / 2);
    wg.translate(0, 0.18, wz);
    bikeParts.push(wg);
  }
  root.add(new THREE.Mesh(reg.track(mergeStaticParts(bikeParts)), frameMat));

  // Merged fairing + rider jacket + parcel box (1 draw call instead of 3!)
  const fairingG = new THREE.BoxGeometry(0.3, 0.42, 0.24);
  fairingG.rotateX(-0.22);
  fairingG.translate(0, 0.52, 0.46);
  const riderG = new THREE.CapsuleGeometry(0.14, 0.26, 4, 8);
  riderG.rotateX(0.18);
  riderG.translate(0, 0.72, 0.06);
  const parcelG = new THREE.BoxGeometry(0.46, 0.42, 0.46);
  parcelG.translate(0, 0.68, -0.38);
  root.add(new THREE.Mesh(reg.track(mergeStaticParts([fairingG, riderG, parcelG])), boxMat));

  const hl = new THREE.Mesh(reg.track(new THREE.BoxGeometry(0.16, 0.1, 0.06)), hlMat);
  hl.position.set(0, 0.58, 0.6);
  root.add(hl);

  const tl = new THREE.Mesh(reg.track(new THREE.BoxGeometry(0.14, 0.08, 0.06)), tlMat);
  tl.position.set(0, 0.42, -0.6);
  root.add(tl);

  const helmet = new THREE.Mesh(reg.track(new THREE.SphereGeometry(0.145, 10, 8)), helmetMat);
  helmet.position.set(0, 1.04, 0.1);
  root.add(helmet);

  void jacketMat;

  return {
    root,
    phaseOffset,
    baseSpeed,
    isCrossStreet,
    progress: phaseOffset,
    boxMat,
  };
}

export function createLivingSaigonActors(
  scene: THREE.Scene,
  reg: DisposableRegistry,
): LivingSaigonActorsBundle {
  const root = new THREE.Group();
  root.name = 'LivingSaigonWorld';

  // Shared high-craft architectural materials (ZERO PointLights!)
  const hubConcreteMat = reg.track(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.2 }),
  );
  const hubTitaniumMat = reg.track(
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.82 }),
  );
  const deckFloorMat = reg.track(
    new THREE.MeshStandardMaterial({
      color: 0x0f1e36,
      emissive: 0x0c1e38,
      emissiveIntensity: 0.42,
      roughness: 0.54,
      metalness: 0.24,
    }),
  );
  const glassRailMat = reg.track(
    new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.28,
      transparent: true,
      opacity: 0.26,
      roughness: 0.12,
      metalness: 0.18,
      side: THREE.DoubleSide,
    }),
  );
  const hubAccentMat = reg.track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));

  // =========================================================================
  // 1. OPEN-AIR ELEVATED GLASS TRAFFIC HUB + DISPATCH COMMANDER + GIS CONSOLE
  // =========================================================================
  const hubGroup = new THREE.Group();
  hubGroup.position.set(HUB_WORLD_X, 0, HUB_WORLD_Z);
  root.add(hubGroup);

  // Sculpted octagonal architectural support tower rising cleanly from ground y = 0
  const coreShaft = new THREE.Mesh(
    reg.track(new THREE.CylinderGeometry(1.35, 1.78, HUB_DECK_Y - 0.25, 8)),
    hubConcreteMat,
  );
  coreShaft.position.y = (HUB_DECK_Y - 0.25) * 0.5;
  coreShaft.castShadow = true;
  coreShaft.receiveShadow = true;
  hubGroup.add(coreShaft);

  // Merged 4 cantilevered steel buttress struts + deck slab + wing bridge + launch pad + twin masts (1 draw call!)
  const hubTitaniumParts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const sg = new THREE.CylinderGeometry(0.15, 0.22, 8.2, 8);
    sg.rotateX(Math.sin(ang) * 0.34);
    sg.rotateZ(-Math.cos(ang) * 0.34);
    sg.translate(Math.cos(ang) * 2.25, HUB_DECK_Y - 3.8, Math.sin(ang) * 2.25);
    hubTitaniumParts.push(sg);
  }
  const deckSlabG = new THREE.CylinderGeometry(4.15, 3.78, 0.4, 8);
  deckSlabG.translate(0, HUB_DECK_Y - 0.2, 0);
  hubTitaniumParts.push(deckSlabG);

  for (const [mx, mz] of [
    [-2.1, -3.1],
    [2.1, -3.0],
  ]) {
    const mg = new THREE.CylinderGeometry(0.06, 0.09, 4.4, 8);
    mg.translate(mx, HUB_DECK_Y + 2.2, mz);
    hubTitaniumParts.push(mg);
  }
  const wingBridgeG = new THREE.BoxGeometry(2.6, 0.24, 1.5);
  wingBridgeG.translate(LAUNCH_WING_LOCAL_X * 0.58, HUB_DECK_Y - 0.14, LAUNCH_WING_LOCAL_Z * 0.65);
  hubTitaniumParts.push(wingBridgeG);

  const launchPadG = new THREE.CylinderGeometry(1.62, 1.48, 0.24, 16);
  launchPadG.translate(LAUNCH_WING_LOCAL_X, HUB_DECK_Y - 0.12, LAUNCH_WING_LOCAL_Z);
  hubTitaniumParts.push(launchPadG);

  const hubTitaniumMerged = new THREE.Mesh(reg.track(mergeStaticParts(hubTitaniumParts)), hubTitaniumMat);
  hubTitaniumMerged.castShadow = true;
  hubTitaniumMerged.receiveShadow = true;
  hubGroup.add(hubTitaniumMerged);

  // Merged 4 vertical data-conduit fiber strips + deck rim + 2 mast beacon tips (1 draw call!)
  const hubAccentParts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2;
    const stripG = new THREE.BoxGeometry(0.12, HUB_DECK_Y - 1.2, 0.12);
    stripG.translate(Math.cos(ang) * 1.5, (HUB_DECK_Y - 1.2) * 0.5, Math.sin(ang) * 1.5);
    hubAccentParts.push(stripG);
  }
  const deckRimG = new THREE.TorusGeometry(3.98, 0.07, 6, 16);
  deckRimG.rotateX(Math.PI / 2);
  deckRimG.translate(0, HUB_DECK_Y + 0.05, 0);
  hubAccentParts.push(deckRimG);
  for (const [mx, mz] of [
    [-2.1, -3.1],
    [2.1, -3.0],
  ]) {
    const tipG = new THREE.SphereGeometry(0.14, 10, 8);
    tipG.translate(mx, HUB_DECK_Y + 4.45, mz);
    hubAccentParts.push(tipG);
  }
  hubGroup.add(new THREE.Mesh(reg.track(mergeStaticParts(hubAccentParts)), hubAccentMat));

  const deckFloor = new THREE.Mesh(
    reg.track(new THREE.CylinderGeometry(3.82, 3.82, 0.08, 8)),
    deckFloorMat,
  );
  deckFloor.position.y = HUB_DECK_Y + 0.02;
  deckFloor.receiveShadow = true;
  hubGroup.add(deckFloor);

  // Sleek low panoramic glass balustrade strictly on rear/side arc + ultra-low front skirt (merged: 1 draw call!)
  const rearGlassG = new THREE.CylinderGeometry(3.86, 3.86, 1.05, 16, 1, true, Math.PI * 0.62, Math.PI * 0.92);
  rearGlassG.translate(0, HUB_DECK_Y + 0.56, 0);
  const lowSkirtG = new THREE.CylinderGeometry(3.86, 3.86, 0.42, 16, 1, true);
  lowSkirtG.translate(0, HUB_DECK_Y + 0.24, 0);
  hubGroup.add(new THREE.Mesh(reg.track(mergeStaticParts([rearGlassG, lowSkirtG])), glassRailMat));

  const launchRingMat = reg.track(
    new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide }),
  );
  const launchRing = new THREE.Mesh(
    reg.track(new THREE.RingGeometry(1.05, 1.34, 20)),
    launchRingMat,
  );
  launchRing.rotation.x = -Math.PI / 2;
  launchRing.position.set(LAUNCH_WING_LOCAL_X, HUB_DECK_Y + 0.04, LAUNCH_WING_LOCAL_Z);
  hubGroup.add(launchRing);

  // Sculpted 3D Saigon Fleet Dispatch Commander (100% open sky above head -> smiling face & eyes crystal clear!)
  const commander = buildDispatchCommander(reg);
  commander.root.scale.setScalar(2.42);
  commander.root.position.set(1.08, HUB_DECK_Y + 0.06, 0.05);
  commander.root.rotation.y = -0.14;
  hubGroup.add(commander.root);

  // Illuminated 3D Saigon GIS Routing Console beside Commander
  const consoleGroup = new THREE.Group();
  consoleGroup.position.set(-1.35, HUB_DECK_Y + 0.06, 0.62);
  consoleGroup.rotation.y = 0.34;
  hubGroup.add(consoleGroup);

  const consoleDesk = new THREE.Mesh(
    reg.track(new THREE.BoxGeometry(2.65, 1.32, 1.32)),
    hubConcreteMat,
  );
  consoleDesk.position.set(0, 0.66, 0);
  consoleDesk.castShadow = true;
  consoleGroup.add(consoleDesk);

  const consoleTrim = new THREE.Mesh(
    reg.track(new THREE.BoxGeometry(2.76, 0.12, 1.42)),
    hubTitaniumMat,
  );
  consoleTrim.position.set(0, 1.34, 0);
  consoleGroup.add(consoleTrim);

  const consoleMapBgMat = reg.track(new THREE.MeshBasicMaterial({ color: 0x082f49 }));
  const consoleMapBg = new THREE.Mesh(
    reg.track(new THREE.PlaneGeometry(2.42, 1.14)),
    consoleMapBgMat,
  );
  consoleMapBg.rotation.x = -Math.PI / 2 + 0.14;
  consoleMapBg.position.set(0, 1.44, 0.02);
  consoleGroup.add(consoleMapBg);

  const miniRiverCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.98, 1.5, -0.32),
    new THREE.Vector3(-0.26, 1.49, -0.04),
    new THREE.Vector3(0.32, 1.48, 0.14),
    new THREE.Vector3(0.98, 1.47, 0.38),
  ]);
  const miniRiverMesh = new THREE.Mesh(
    reg.track(new THREE.TubeGeometry(miniRiverCurve, 14, 0.042, 5, false)),
    reg.track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 })),
  );
  consoleGroup.add(miniRiverMesh);

  const consolePhaseMat = reg.track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  const miniRouteMesh = new THREE.Mesh(
    reg.track(new THREE.BoxGeometry(1.96, 0.04, 0.065)),
    consolePhaseMat,
  );
  miniRouteMesh.position.set(0, 1.49, -0.04);
  consoleGroup.add(miniRouteMesh);

  const consoleHoloMat = reg.track(
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  const consoleHoloRing = new THREE.Mesh(
    reg.track(new THREE.RingGeometry(0.42, 0.56, 20)),
    consoleHoloMat,
  );
  consoleHoloRing.rotation.x = -Math.PI / 2;
  consoleHoloRing.position.set(0, 1.84, 0);
  consoleGroup.add(consoleHoloRing);

  const consoleHoloSpire = new THREE.Mesh(
    reg.track(new THREE.OctahedronGeometry(0.16, 0)),
    consolePhaseMat,
  );
  consoleHoloSpire.position.set(0, 1.98, 0);
  consoleGroup.add(consoleHoloSpire);

  for (const [mx, rotY] of [
    [-0.84, 0.28],
    [0.84, -0.28],
  ]) {
    const monHousing = new THREE.Mesh(
      reg.track(new THREE.BoxGeometry(0.84, 0.5, 0.07)),
      hubConcreteMat,
    );
    monHousing.position.set(mx, 1.76, -0.56);
    monHousing.rotation.y = rotY;
    monHousing.rotation.x = -0.14;
    consoleGroup.add(monHousing);

    const monScreen = new THREE.Mesh(
      reg.track(new THREE.PlaneGeometry(0.74, 0.4)),
      consolePhaseMat,
    );
    monScreen.position.set(mx, 1.76, -0.52);
    monScreen.rotation.y = rotY;
    monScreen.rotation.x = -0.14;
    consoleGroup.add(monScreen);
  }

  // =========================================================================
  // 2. SLEEK ROOFTOP PARCEL DROP PAD TOWER & HERO LAST-MILE DELIVERY DRONE
  // =========================================================================
  const padTowerGroup = new THREE.Group();
  padTowerGroup.position.set(PAD_TOWER_X, 0, PAD_TOWER_Z);
  root.add(padTowerGroup);

  const padTowerBody = new THREE.Mesh(
    reg.track(new THREE.CylinderGeometry(1.75, 2.05, PAD_ROOF_Y - 0.3, 8)),
    hubConcreteMat,
  );
  padTowerBody.position.y = (PAD_ROOF_Y - 0.3) * 0.5;
  padTowerBody.castShadow = true;
  padTowerBody.receiveShadow = true;
  padTowerGroup.add(padTowerBody);

  const padDeck = new THREE.Mesh(
    reg.track(new THREE.CylinderGeometry(2.55, 2.25, 0.34, 16)),
    hubTitaniumMat,
  );
  padDeck.position.y = PAD_ROOF_Y - 0.14;
  padDeck.castShadow = true;
  padTowerGroup.add(padDeck);

  const padRingMat = reg.track(
    new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    }),
  );
  const padRingOuter = new THREE.Mesh(
    reg.track(new THREE.RingGeometry(1.5, 2.08, 24)),
    padRingMat,
  );
  padRingOuter.rotation.x = -Math.PI / 2;
  padRingOuter.position.y = PAD_ROOF_Y + 0.06;
  padTowerGroup.add(padRingOuter);

  const padPulseMat = reg.track(
    new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  const padBeaconCylinder = new THREE.Mesh(
    reg.track(new THREE.CylinderGeometry(1.95, 1.95, 3.2, 20, 1, true)),
    padPulseMat,
  );
  padBeaconCylinder.position.y = PAD_ROOF_Y + 1.65;
  padTowerGroup.add(padBeaconCylinder);

  // Cubic Bezier flight arc from Elevated Hub Launch Wing to Rooftop Parcel Pad
  const droneLaunchWorld = new THREE.Vector3(
    HUB_WORLD_X + LAUNCH_WING_LOCAL_X,
    HUB_DECK_Y + 0.9,
    HUB_WORLD_Z + LAUNCH_WING_LOCAL_Z,
  );
  const dronePadWorld = new THREE.Vector3(PAD_TOWER_X, PAD_ROOF_Y + 0.9, PAD_TOWER_Z);
  const droneDropCurve = new THREE.CubicBezierCurve3(
    droneLaunchWorld.clone(),
    new THREE.Vector3(25.5, 24.4, 32.5),
    new THREE.Vector3(18.0, 20.5, 27.5),
    dronePadWorld.clone(),
  );

  const droneArcMat = reg.track(
    new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    }),
  );
  const droneArcTube = new THREE.Mesh(
    reg.track(new THREE.TubeGeometry(droneDropCurve, 32, 0.2, 6, false)),
    droneArcMat,
  );
  root.add(droneArcTube);

  // Sculpted Hero Autonomous Last-Mile Delivery Drone (SGN-DROP-01)
  const heroDroneGroup = new THREE.Group();
  heroDroneGroup.scale.setScalar(1.75);
  root.add(heroDroneGroup);

  const droneCarbonMat = reg.track(
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.28, metalness: 0.72 }),
  );
  const droneDuctMat = reg.track(
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0x10b981,
      emissiveIntensity: 0.9,
      roughness: 0.25,
      metalness: 0.65,
    }),
  );
  const droneParcelMat = reg.track(
    new THREE.MeshStandardMaterial({
      color: 0xf0fdf4,
      emissive: 0x10b981,
      emissiveIntensity: 0.34,
      roughness: 0.28,
    }),
  );
  const droneBladeMat = reg.track(new THREE.MeshBasicMaterial({ color: 0xe2e8f0 }));

  const droneBody = new THREE.Mesh(
    reg.track(new THREE.CylinderGeometry(0.45, 0.56, 0.34, 8)),
    droneCarbonMat,
  );
  droneBody.scale.set(1.08, 1, 1.32);
  heroDroneGroup.add(droneBody);

  const droneParcel = new THREE.Mesh(
    reg.track(new THREE.BoxGeometry(0.64, 0.44, 0.76)),
    droneParcelMat,
  );
  droneParcel.position.set(0, -0.38, 0);
  heroDroneGroup.add(droneParcel);

  const droneDropBeamMat = reg.track(
    new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  const droneDropBeam = new THREE.Mesh(
    reg.track(new THREE.ConeGeometry(0.9, 3.2, 14, 1, true)),
    droneDropBeamMat,
  );
  droneDropBeam.position.set(0, -2.0, 0);
  heroDroneGroup.add(droneDropBeam);

  const rotorOffsets: ReadonlyArray<readonly [number, number]> = [
    [-0.96, -0.96],
    [0.96, -0.96],
    [-0.96, 0.96],
    [0.96, 0.96],
  ];
  // Merged 4 carbon arms + merged 4 glowing rotor ducts (2 draw calls instead of 8!)
  const armParts: THREE.BufferGeometry[] = [];
  const ductParts: THREE.BufferGeometry[] = [];
  for (const [rx, rz] of rotorOffsets) {
    const ag = new THREE.CylinderGeometry(0.055, 0.065, 1.42, 6);
    ag.rotateZ(Math.PI / 2);
    ag.rotateY(rx * rz > 0 ? -Math.PI / 4 : Math.PI / 4);
    ag.translate(rx * 0.5, 0.06, rz * 0.5);
    armParts.push(ag);

    const dg = new THREE.TorusGeometry(0.48, 0.058, 6, 14);
    dg.rotateX(Math.PI / 2);
    dg.translate(rx, 0.15, rz);
    ductParts.push(dg);
  }
  heroDroneGroup.add(new THREE.Mesh(reg.track(mergeStaticParts(armParts)), droneCarbonMat));
  heroDroneGroup.add(new THREE.Mesh(reg.track(mergeStaticParts(ductParts)), droneDuctMat));

  const bladeGeo = reg.track(new THREE.BoxGeometry(0.82, 0.03, 0.12));
  const heroDroneRotorsInstanced = new THREE.InstancedMesh(bladeGeo, droneBladeMat, rotorOffsets.length);
  heroDroneGroup.add(heroDroneRotorsInstanced);

  // =========================================================================
  // 3. ANIMATED SAIGON FLEET ACTORS (EV VANS + AMBULANCE + 6 COURIER BIKES)
  // =========================================================================
  const evVans: EvVanActor[] = [
    buildEvDeliveryVan(reg, 0.12, 0.056, 0x22d3ee),
    buildEvDeliveryVan(reg, 0.58, 0.052, 0x38bdf8),
  ];
  for (const v of evVans) root.add(v.root);

  const ambulance = buildPriorityAmbulance(reg);
  root.add(ambulance.root);

  const courierColors = [0x14b8a6, 0x0ea5e9, 0x10b981, 0x38bdf8, 0x06b6d4, 0x22c55e];
  const couriers: CourierActor[] = courierColors.map((col, idx) => {
    const isCross = idx >= 4;
    const c = buildCourierMotorbike(
      reg,
      (idx * 0.17 + 0.08) % 1,
      isCross ? 0.068 : 0.074 + (idx % 3) * 0.01,
      isCross,
      col,
    );
    root.add(c.root);
    return c;
  });

  // =========================================================================
  // 4. DYNAMIC GREEN-WAVE TRAFFIC SIGNAL CORRIDORS
  // =========================================================================
  const gantries: TrafficGantry[] = [];
  const gantryPoleGeo = reg.track(new THREE.CylinderGeometry(0.11, 0.14, 3.8, 8));
  const gantryArmGeo = reg.track(new THREE.BoxGeometry(2.6, 0.14, 0.16));
  const lampHeadGeo = reg.track(new THREE.BoxGeometry(0.58, 0.36, 0.24));
  const gantryHaloGeo = reg.track(new THREE.RingGeometry(1.55, 2.25, 20));
  gantryHaloGeo.rotateX(-Math.PI / 2);

  SMART_GANTRY_SITES.forEach((site, idx) => {
    const gGroup = new THREE.Group();
    gGroup.position.set(site.x, 0, site.z);
    gGroup.rotation.y = site.rotY;
    root.add(gGroup);

    const pole = new THREE.Mesh(gantryPoleGeo, hubTitaniumMat);
    pole.position.set(1.85, 1.9, 1.85);
    gGroup.add(pole);

    const arm = new THREE.Mesh(gantryArmGeo, hubTitaniumMat);
    arm.position.set(0.65, 3.75, 1.85);
    gGroup.add(arm);

    const primaryLampMat = reg.track(new THREE.MeshBasicMaterial({ color: 0x10b981 }));
    const crossLampMat = reg.track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));

    const primaryLamp = new THREE.Mesh(lampHeadGeo, primaryLampMat);
    primaryLamp.position.set(0.25, 3.68, 1.85);
    gGroup.add(primaryLamp);

    const crossLamp = new THREE.Mesh(lampHeadGeo, crossLampMat);
    crossLamp.position.set(1.25, 3.68, 1.85);
    gGroup.add(crossLamp);

    const haloMat = reg.track(
      new THREE.MeshBasicMaterial({
        color: 0x10b981,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    const haloMesh = new THREE.Mesh(gantryHaloGeo, haloMat);
    haloMesh.position.set(0, 0.18, 0);
    gGroup.add(haloMesh);

    gantries.push({
      primaryLampMat,
      crossLampMat,
      haloMesh,
      haloMat,
      phaseIndex: idx,
    });
  });

  const greenWaveChevrons: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; idx: number }> = [];
  const chevronGeo = reg.track(new THREE.ConeGeometry(0.82, 1.45, 3));
  chevronGeo.rotateX(Math.PI / 2);
  chevronGeo.scale(1, 0.14, 1);

  GREEN_WAVE_CHEVRON_SITES.forEach((site, idx) => {
    const mat = reg.track(
      new THREE.MeshBasicMaterial({
        color: 0x10b981,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
      }),
    );
    const mesh = new THREE.Mesh(chevronGeo, mat);
    mesh.position.set(site.x, 0.3, site.z);
    mesh.rotation.y = site.rotY;
    root.add(mesh);
    greenWaveChevrons.push({ mesh, mat, idx });
  });

  // =========================================================================
  // 5. MONSOON REROUTE FLOOD WARNING HALO & TRANSLUCENT CYAN A* BYPASS ARC
  // =========================================================================
  const floodGroup = new THREE.Group();
  floodGroup.position.set(FLOOD_JUNCTION_X, 0.2, FLOOD_JUNCTION_Z);
  root.add(floodGroup);

  const floodBasinMat = reg.track(
    new THREE.MeshBasicMaterial({
      color: 0x0369a1,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  const floodBasin = new THREE.Mesh(reg.track(new THREE.CircleGeometry(6.2, 28)), floodBasinMat);
  floodBasin.rotation.x = -Math.PI / 2;
  floodGroup.add(floodBasin);

  const floodHaloInnerMat = reg.track(
    new THREE.MeshBasicMaterial({
      color: 0xf87171,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  const floodHaloInner = new THREE.Mesh(
    reg.track(new THREE.RingGeometry(4.4, 5.9, 32)),
    floodHaloInnerMat,
  );
  floodHaloInner.rotation.x = -Math.PI / 2;
  floodHaloInner.position.y = 0.08;
  floodGroup.add(floodHaloInner);

  const floodHaloOuterMat = reg.track(
    new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  const floodHaloOuter = new THREE.Mesh(
    reg.track(new THREE.RingGeometry(5.9, 7.1, 32)),
    floodHaloOuterMat,
  );
  floodHaloOuter.rotation.x = -Math.PI / 2;
  floodHaloOuter.position.y = 0.1;
  floodGroup.add(floodHaloOuter);

  const floodCollarMat = reg.track(
    new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  const floodCollar = new THREE.Mesh(
    reg.track(new THREE.CylinderGeometry(6.1, 6.1, 4.4, 28, 1, true)),
    floodCollarMat,
  );
  floodCollar.position.y = 2.2;
  floodGroup.add(floodCollar);

  // Elevated glowing crimson warning rim at top of flood barrier so flood zone reads cleanly above street facades
  const floodTopRim = new THREE.Mesh(
    reg.track(new THREE.TorusGeometry(6.1, 0.16, 8, 32)),
    floodHaloInnerMat,
  );
  floodTopRim.rotation.x = Math.PI / 2;
  floodTopRim.position.y = 4.35;
  floodGroup.add(floodTopRim);

  // Floating vertical crimson flood beacon diamond hovering cleanly above flooded junction (0, 14)
  const floodAlertDiamondMat = reg.track(
    new THREE.MeshBasicMaterial({
      color: 0xf87171,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    }),
  );
  const floodAlertDiamond = new THREE.Mesh(
    reg.track(new THREE.OctahedronGeometry(1.35, 0)),
    floodAlertDiamondMat,
  );
  floodAlertDiamond.position.set(0, 5.8, 0);
  floodGroup.add(floodAlertDiamond);

  // Luminous Translucent Cyan A* Bypass Routing Arc sweeping cleanly around flooded junction (0, 14)
  const bypassPts = EV_BYPASS_ROUTE.map((p) => new THREE.Vector3(p.x, 0.95, p.z));
  const bypassCurve = new THREE.CatmullRomCurve3(bypassPts, false, 'catmullrom', 0.14);

  const bypassGlowMat = reg.track(
    new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    }),
  );
  const bypassOuterTube = new THREE.Mesh(
    reg.track(new THREE.TubeGeometry(bypassCurve, 72, 0.65, 7, false)),
    bypassGlowMat,
  );
  root.add(bypassOuterTube);

  const bypassCoreMat = reg.track(
    new THREE.MeshBasicMaterial({
      color: 0xcffafe,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    }),
  );
  const bypassCoreTube = new THREE.Mesh(
    reg.track(new THREE.TubeGeometry(bypassCurve, 72, 0.25, 6, false)),
    bypassCoreMat,
  );
  root.add(bypassCoreTube);

  // 10 animated glowing cyan directional pulses batched into 1 InstancedMesh (1 draw call instead of 10!)
  const bypassBeaconCount = 10;
  const bypassBeaconMat = reg.track(
    new THREE.MeshBasicMaterial({
      color: 0x67e8f9,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    }),
  );
  const bypassBeaconGeo = reg.track(new THREE.OctahedronGeometry(0.68, 0));
  const bypassBeaconsInstanced = new THREE.InstancedMesh(
    bypassBeaconGeo,
    bypassBeaconMat,
    bypassBeaconCount,
  );
  bypassBeaconsInstanced.visible = false;
  root.add(bypassBeaconsInstanced);

  scene.add(root);

  let smoothFlood = 0;
  let smoothBypass = 0;
  let smoothGreenWave = 0.28;
  let smoothDroneBeacon = 0.24;
  let heroRotorAngle = 0;

  return {
    root,
    update(rawDt: number, elapsedSec: number, cue: LivingWorldCue, snap = false): void {
      const dt = Math.min(0.05, Math.max(0, rawDt));
      const lerpAlpha = snap ? 1.0 : 1 - Math.exp(-7.0 * dt);

      smoothFlood += (cue.floodHaloIntensity - smoothFlood) * lerpAlpha;
      smoothBypass += (cue.bypassArcIntensity - smoothBypass) * lerpAlpha;
      smoothGreenWave += (cue.greenWaveIntensity - smoothGreenWave) * lerpAlpha;
      smoothDroneBeacon += (cue.dronePadBeaconIntensity - smoothDroneBeacon) * lerpAlpha;

      // 1. Update Hub, Console & Commander Accent Lighting (ZERO PointLights!)
      _scratchColor.set(cue.consoleAccentHex);
      hubAccentMat.color.lerp(_scratchColor, lerpAlpha);
      consolePhaseMat.color.lerp(_scratchColor, lerpAlpha);
      consoleHoloMat.color.lerp(_scratchColor, lerpAlpha);
      commander.tabletScreenMat.color.lerp(_scratchColor, lerpAlpha);
      commander.badgeStripeMat.color.lerp(_scratchColor, lerpAlpha);
      commander.headsetLedMat.color.lerp(_scratchColor, lerpAlpha);

      consoleHoloRing.rotation.z = elapsedSec * (cue.vanBypassActive ? 2.4 : 1.1);
      const holoScale = 1 + Math.sin(elapsedSec * 3.2) * 0.1;
      consoleHoloRing.scale.set(holoScale, holoScale, 1);
      consoleHoloSpire.rotation.y = elapsedSec * 2.0;
      consoleHoloSpire.position.y = 1.98 + Math.sin(elapsedSec * 2.8) * 0.08;

      // 2. Animate 3D Dispatch Commander (warm upward gaze toward camera + breathing + phase gestures)
      const breath = Math.sin(elapsedSec * 2.1);
      commander.torsoPivot.position.y = 0.91 + breath * 0.012;
      commander.torsoPivot.rotation.z = Math.sin(elapsedSec * 0.9) * 0.02;

      if (cue.commanderPosture === 'REROUTE_DIRECT') {
        commander.headPivot.rotation.y = Math.sin(elapsedSec * 1.9) * 0.18 - 0.08;
        commander.headPivot.rotation.x = -0.18 + Math.sin(elapsedSec * 1.3) * 0.04;
        commander.rightArmPivot.rotation.x = -1.12 + Math.sin(elapsedSec * 3.2) * 0.18;
        commander.rightArmPivot.rotation.z = -0.4 + Math.cos(elapsedSec * 2.6) * 0.16;
        commander.rightForearmPivot.rotation.x = -0.48;
        commander.leftArmPivot.rotation.x = -0.68;
        commander.leftArmPivot.rotation.z = 0.16;
        commander.leftForearmPivot.rotation.x = -0.78;
      } else if (cue.commanderPosture === 'GREEN_WAVE_SALUTE') {
        commander.headPivot.rotation.y = Math.sin(elapsedSec * 1.5) * 0.16 + 0.06;
        commander.headPivot.rotation.x = -0.2;
        commander.rightArmPivot.rotation.x = -1.35 + Math.sin(elapsedSec * 2.8) * 0.1;
        commander.rightArmPivot.rotation.z = -0.46;
        commander.rightForearmPivot.rotation.x = -1.02 + Math.sin(elapsedSec * 3.6) * 0.08;
        commander.leftArmPivot.rotation.x = -0.55;
        commander.leftArmPivot.rotation.z = 0.18;
        commander.leftForearmPivot.rotation.x = -0.75;
      } else if (cue.commanderPosture === 'DRONE_SLA_LOG') {
        commander.headPivot.rotation.y = -0.18 + Math.sin(elapsedSec * 1.2) * 0.12;
        commander.headPivot.rotation.x = -0.24 + Math.sin(elapsedSec * 1.4) * 0.04;
        commander.leftArmPivot.rotation.x = -0.94 + Math.sin(elapsedSec * 2.0) * 0.06;
        commander.leftArmPivot.rotation.z = 0.22;
        commander.leftForearmPivot.rotation.x = -0.92;
        commander.rightArmPivot.rotation.x = -0.82 + Math.sin(elapsedSec * 2.6) * 0.12;
        commander.rightArmPivot.rotation.z = -0.2;
        commander.rightForearmPivot.rotation.x = -0.64;
      } else {
        // Peak Dispatch: confident smiling watch over Saigon corridor & console
        commander.headPivot.rotation.y = Math.sin(elapsedSec * 1.15) * 0.16;
        commander.headPivot.rotation.x = -0.2 + Math.sin(elapsedSec * 0.8) * 0.03;
        commander.rightArmPivot.rotation.x = -0.74 + Math.sin(elapsedSec * 1.8) * 0.1;
        commander.rightArmPivot.rotation.z = -0.22;
        commander.rightForearmPivot.rotation.x = -0.56;
        commander.leftArmPivot.rotation.x = -0.65;
        commander.leftArmPivot.rotation.z = 0.15;
        commander.leftForearmPivot.rotation.x = -0.82;
      }

      // 3. Animate Electric Delivery Vans (normal arterial vs glowing cyan A* bypass around flood!)
      const activeVanRoute = cue.vanBypassActive ? EV_BYPASS_ROUTE : EV_NORMAL_ROUTE;
      for (let i = 0; i < evVans.length; i++) {
        const van = evVans[i];
        van.progress = (van.progress + dt * van.baseSpeed * cue.vanSpeedScale) % 1;
        const sample = samplePolylineXZAtProgress(activeVanRoute, van.progress);
        van.root.position.set(sample.x, 0.12, sample.z);
        van.root.rotation.y = sample.headingRad;
        van.stripeMat.color.setHex(cue.vanBypassActive ? 0x67e8f9 : 0x22d3ee);
      }

      // 4. Animate Priority Medical Ambulance + Alternating Cyan/Red Emergency Strobe Bar
      const activeAmbRoute = cue.ambulancePriority
        ? AMBULANCE_GREEN_WAVE_ROUTE
        : AMBULANCE_CORRIDOR_ROUTE;
      ambulance.progress = (ambulance.progress + dt * 0.048 * cue.ambulanceSpeedScale) % 1;
      const ambSample = samplePolylineXZAtProgress(activeAmbRoute, ambulance.progress);
      ambulance.root.position.set(ambSample.x, 0.14, ambSample.z);
      ambulance.root.rotation.y = ambSample.headingRad;

      const strobeWave = Math.sin(elapsedSec * Math.PI * 2 * cue.ambulanceStrobeRateHz);
      const redOn = strobeWave >= 0;
      const strobeBoost = cue.ambulancePriority ? 1.0 : 0.48;
      ambulance.redStrobeMat.color.setHex(redOn ? 0xff2a44 : 0x450a0a);
      ambulance.cyanStrobeMat.color.setHex(redOn ? 0x083344 : 0x22d3ee);
      ambulance.redHaloMat.opacity = redOn ? 0.78 * strobeBoost : 0.06;
      ambulance.cyanHaloMat.opacity = !redOn ? 0.78 * strobeBoost : 0.06;
      const haloSc = cue.ambulancePriority ? 1.55 + Math.abs(strobeWave) * 0.45 : 0.92;
      ambulance.redHalo.scale.set(haloSc, haloSc, 1);
      ambulance.cyanHalo.scale.set(haloSc, haloSc, 1);

      // 5. Animate 6 Saigon Courier Motorbikes (detour around flood + yield during Green Wave)
      for (let i = 0; i < couriers.length; i++) {
        const courier = couriers[i];
        const route = courier.isCrossStreet
          ? COURIER_CROSS_ROUTE
          : cue.vanBypassActive
            ? EV_BYPASS_ROUTE
            : EV_NORMAL_ROUTE;
        const yieldScale = courier.isCrossStreet ? cue.sideTrafficYieldFactor : cue.vanSpeedScale;
        courier.progress = (courier.progress + dt * courier.baseSpeed * yieldScale) % 1;
        const cSample = samplePolylineXZAtProgress(route, courier.progress);
        const laneShift = (i % 2 === 0 ? 1 : -1) * 0.72;
        const px = cSample.x + Math.cos(cSample.headingRad) * laneShift;
        const pz = cSample.z - Math.sin(cSample.headingRad) * laneShift;
        courier.root.position.set(px, 0.1, pz);
        courier.root.rotation.y = cSample.headingRad;
      }

      // 6. Animate Smart-Intersection Traffic Gantries & Emerald Green-Wave Chevrons
      for (let i = 0; i < gantries.length; i++) {
        const g = gantries[i];
        const wave = 0.5 + 0.5 * Math.sin(elapsedSec * 5.2 - g.phaseIndex * 0.9);
        if (cue.ambulancePriority) {
          g.primaryLampMat.color.setHex(0x10b981);
          g.crossLampMat.color.setHex(0xef4444);
          g.haloMat.color.setHex(0x10b981);
          g.haloMat.opacity = (0.48 + wave * 0.45) * smoothGreenWave;
          const sc = 0.98 + wave * 0.44;
          g.haloMesh.scale.set(sc, sc, 1);
        } else {
          g.primaryLampMat.color.setHex(cue.vanBypassActive ? 0x22d3ee : 0x34d399);
          g.crossLampMat.color.setHex(0xfbbf24);
          g.haloMat.color.setHex(cue.vanBypassActive ? 0x22d3ee : 0x10b981);
          g.haloMat.opacity = 0.18 + smoothGreenWave * 0.26;
          g.haloMesh.scale.set(1, 1, 1);
        }
      }

      for (let i = 0; i < greenWaveChevrons.length; i++) {
        const ch = greenWaveChevrons[i];
        const ripple = 0.5 + 0.5 * Math.sin(elapsedSec * 6.5 - ch.idx * 0.65);
        ch.mat.opacity = cue.ambulancePriority
          ? (0.34 + ripple * 0.64) * smoothGreenWave
          : 0.08 * smoothGreenWave;
        const sc = cue.ambulancePriority ? 1.05 + ripple * 0.36 : 0.85;
        ch.mesh.scale.set(sc, 1, sc);
      }

      // 7. Animate Monsoon Flood Warning Halo & Translucent Cyan A* Bypass Arc at open junction (0, 14)
      const floodVisible = smoothFlood > 0.02;
      floodGroup.visible = floodVisible;
      if (floodVisible) {
        const pulse = (elapsedSec * 0.72) % 1;
        floodBasinMat.opacity = 0.62 * smoothFlood;
        floodHaloInnerMat.opacity = (0.68 + Math.sin(elapsedSec * 4.2) * 0.24) * smoothFlood;
        floodHaloOuterMat.opacity = (1 - pulse) * 0.92 * smoothFlood;
        const outerSc = 0.9 + pulse * 0.38;
        floodHaloOuter.scale.set(outerSc, outerSc, 1);
        floodCollarMat.opacity = (0.32 + Math.sin(elapsedSec * 3.4) * 0.12) * smoothFlood;
        floodAlertDiamondMat.opacity = 0.94 * smoothFlood;
        floodAlertDiamond.rotation.y = elapsedSec * 2.8;
        floodAlertDiamond.position.y = 5.8 + Math.sin(elapsedSec * 3.6) * 0.45;
      }

      const bypassVisible = smoothBypass > 0.02;
      bypassOuterTube.visible = bypassVisible;
      bypassCoreTube.visible = bypassVisible;
      bypassBeaconsInstanced.visible = bypassVisible;
      if (bypassVisible) {
        bypassGlowMat.opacity = (0.48 + Math.sin(elapsedSec * 3.6) * 0.14) * smoothBypass;
        bypassCoreMat.opacity = 0.94 * smoothBypass;
        bypassBeaconMat.opacity = 0.96 * smoothBypass;
        for (let i = 0; i < bypassBeaconCount; i++) {
          const u = (elapsedSec * 0.15 + i / bypassBeaconCount) % 1;
          bypassCurve.getPoint(u, _scratchVecA);
          _scratchDummy.position.set(_scratchVecA.x, _scratchVecA.y + 0.42, _scratchVecA.z);
          _scratchDummy.rotation.set(0, elapsedSec * 3.4 + i, 0);
          _scratchDummy.scale.set(1, 1, 1);
          _scratchDummy.updateMatrix();
          bypassBeaconsInstanced.setMatrixAt(i, _scratchDummy.matrix);
        }
        bypassBeaconsInstanced.instanceMatrix.needsUpdate = true;
      }

      // 8. Animate Hero Autonomous Last-Mile Delivery Drone & Rooftop Parcel Pad
      const padPulse = 0.5 + 0.5 * Math.sin(elapsedSec * 4.5);
      padRingMat.opacity = 0.48 + smoothDroneBeacon * 0.5;
      padPulseMat.opacity = (0.12 + padPulse * 0.4) * smoothDroneBeacon;
      padBeaconCylinder.scale.set(1, 0.52 + smoothDroneBeacon * 0.68, 1);
      droneArcMat.opacity = 0.18 + smoothDroneBeacon * 0.72;

      const uDrone =
        cue.phase === 'DRONE_DROP'
          ? cue.droneDropProgress01
          : 0.42 + 0.24 * Math.sin(elapsedSec * 0.46);
      const clampedU = Math.max(0.01, Math.min(0.99, uDrone));
      droneDropCurve.getPoint(clampedU, _scratchVecA);
      droneDropCurve.getTangent(clampedU, _scratchVecB).normalize();

      const hoverBob = Math.sin(elapsedSec * 3.8) * 0.18;
      heroDroneGroup.position.set(_scratchVecA.x, _scratchVecA.y + hoverBob, _scratchVecA.z);
      heroDroneGroup.rotation.y = Math.atan2(_scratchVecB.x, _scratchVecB.z);
      heroDroneGroup.rotation.x = cue.phase === 'DRONE_DROP' && clampedU > 0.92 ? 0.02 : 0.12;

      droneDropBeam.visible = cue.phase === 'DRONE_DROP' && clampedU > 0.7;
      droneDropBeamMat.opacity = (0.3 + padPulse * 0.28) * smoothDroneBeacon;

      heroRotorAngle += dt * 36;
      for (let i = 0; i < rotorOffsets.length; i++) {
        const [rx, rz] = rotorOffsets[i];
        _scratchDummy.position.set(rx, 0.19, rz);
        _scratchDummy.rotation.set(0, i % 2 === 0 ? heroRotorAngle : -heroRotorAngle, 0);
        _scratchDummy.scale.set(1, 1, 1);
        _scratchDummy.updateMatrix();
        heroDroneRotorsInstanced.setMatrixAt(i, _scratchDummy.matrix);
      }
      heroDroneRotorsInstanced.instanceMatrix.needsUpdate = true;
    },

    dispose(): void {
      scene.remove(root);
    },
  };
}
