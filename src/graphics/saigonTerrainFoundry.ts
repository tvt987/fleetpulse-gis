import * as THREE from 'three';
import {
  SAIGON_RIVER_CENTERLINE,
  pointToSegmentDistanceXZ,
  type UrbanRoadEdge,
  type UrbanRoadNode,
} from '../engines/urbanDroneTwinEngine';
import type { DisposableRegistry, PbrTextureStack } from './proceduralPbrFoundry';

export interface SaigonTerrainBakeResult {
  readonly textures: PbrTextureStack;
  readonly terrainHalfSize: number;
  readonly heightData: Float32Array;
  readonly size: number;
}

const TERRAIN_WORLD_SIZE = 192; // Covers [-96, +96] seamlessly with outer delta apron skirt

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function clampByte(v: number): number {
  const n = Math.round(v * 255);
  return n < 0 ? 0 : n > 255 ? 255 : n;
}

function hash2(ix: number, iy: number): number {
  let h = (ix * 374761393 + iy * 668265263 + 1442695041) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  h = h ^ (h >>> 16);
  return (h >>> 0) / 4294967295;
}

function smoothNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm2(x: number, y: number): number {
  return (
    smoothNoise(x, y) * 0.62 +
    smoothNoise(x * 2.07 + 13.4, y * 2.07 - 7.1) * 0.28 +
    smoothNoise(x * 4.19 - 5.2, y * 4.19 + 19.3) * 0.1
  );
}

function distanceToRiver(wx: number, wz: number): number {
  let minDist = Infinity;
  for (let i = 0; i < SAIGON_RIVER_CENTERLINE.length - 1; i++) {
    const a = SAIGON_RIVER_CENTERLINE[i];
    const b = SAIGON_RIVER_CENTERLINE[i + 1];
    const d = pointToSegmentDistanceXZ(wx, wz, a.x, a.z, b.x, b.z);
    if (d < minDist) minDist = d;
  }
  return minDist;
}

function buildNormalBuffer(height: Float32Array, size: number, strength: number): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(new ArrayBuffer(size * size * 4));
  const at = (x: number, y: number) => {
    const cx = x < 0 ? 0 : x >= size ? size - 1 : x;
    const cy = y < 0 ? 0 : y >= size ? size - 1 : y;
    return height[cy * size + cx];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const tl = at(x - 1, y - 1);
      const t = at(x, y - 1);
      const tr = at(x + 1, y - 1);
      const l = at(x - 1, y);
      const r = at(x + 1, y);
      const bl = at(x - 1, y + 1);
      const b = at(x, y + 1);
      const br = at(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const nx = -dx;
      const ny = -dy;
      const nz = 1.0;
      const inv = 1 / Math.hypot(nx, ny, nz);

      const idx = (y * size + x) * 4;
      out[idx] = clampByte(nx * inv * 0.5 + 0.5);
      out[idx + 1] = clampByte(ny * inv * 0.5 + 0.5);
      out[idx + 2] = clampByte(nz * inv * 0.5 + 0.5);
      out[idx + 3] = 255;
    }
  }
  return out;
}

function makeDataTex(
  rgba: Uint8Array<ArrayBuffer>,
  size: number,
  colorSpace: THREE.ColorSpace,
): THREE.DataTexture {
  const tex = new THREE.DataTexture(rgba, size, size, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.colorSpace = colorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Bakes static Saigon–Thu Thiem–Binh Duong topography, river embankment,
 * rain-slicked arterial asphalt boulevards, puddle roughness, and riparian park
 * weights ONCE at init into a 512x512 procedural DataTexture stack (0 per-fragment
 * terrain FBM cost on SwiftShader!).
 */
export function bakeSaigonMonsoonTerrainPbr(
  nodes: readonly UrbanRoadNode[],
  edges: readonly UrbanRoadEdge[],
  registry?: DisposableRegistry,
  size = 512,
): SaigonTerrainBakeResult {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const roadSegs: Array<{
    ax: number;
    az: number;
    bx: number;
    bz: number;
    halfWidth: number;
    isExpress: boolean;
  }> = [];

  for (const e of edges) {
    if (e.roadClass === 'BRIDGE') continue; // Bridges cross above water on 3D decks
    const u = nodeMap.get(e.from);
    const v = nodeMap.get(e.to);
    if (!u || !v) continue;
    roadSegs.push({
      ax: u.x,
      az: u.z,
      bx: v.x,
      bz: v.z,
      halfWidth: e.roadClass === 'EXPRESSWAY' ? 1.55 : 1.05,
      isExpress: e.roadClass === 'EXPRESSWAY',
    });
  }

  const albedo = new Uint8Array(new ArrayBuffer(size * size * 4));
  const rough = new Uint8Array(new ArrayBuffer(size * size * 4));
  const height = new Float32Array(size * size);
  const bump = new Float32Array(size * size);

  const half = TERRAIN_WORLD_SIZE * 0.5;

  for (let py = 0; py < size; py++) {
    const v = py / (size - 1);
    const wz = (v - 0.5) * TERRAIN_WORLD_SIZE;
    for (let px = 0; px < size; px++) {
      const u = px / (size - 1);
      const wx = (u - 0.5) * TERRAIN_WORLD_SIZE;

      const riverDist = distanceToRiver(wx, wz);
      const macroNoise = fbm2(wx * 0.045 + 11, wz * 0.045 - 8);
      const microNoise = fbm2(wx * 0.28 - 4, wz * 0.28 + 7);
      const puddleNoise = fbm2(wx * 0.16 + 31, wz * 0.16 + 17);

      // Terrain vertical elevation (world units):
      // - Recessed Saigon River trough (y = -0.95)
      // - Flat urbanized CBD plateau (y = 0.0)
      // - Subtle elevated Binh Duong / Thu Duc outer hills beyond |x|,|z| > 46
      const outerDist = Math.max(0, Math.hypot(wx, wz) - 47);
      const outerHills = Math.min(2.6, outerDist * 0.055 * (0.45 + macroNoise * 0.9));

      let elev = outerHills;
      if (riverDist < 4.2) {
        const t = clamp01((riverDist - 2.6) / 1.6);
        const smooth = t * t * (3 - 2 * t);
        elev = -0.95 * (1 - smooth);
      }

      // Check proximity to arterial boulevards inside core corridor
      let roadDist = 99;
      let roadHalfW = 1.1;
      let isExpress = false;
      if (Math.abs(wx) < 46 && Math.abs(wz) < 46 && riverDist > 3.2) {
        for (let i = 0; i < roadSegs.length; i++) {
          const s = roadSegs[i];
          // Quick bounding reject for fast init bake
          const minX = (s.ax < s.bx ? s.ax : s.bx) - 2.2;
          const maxX = (s.ax > s.bx ? s.ax : s.bx) + 2.2;
          if (wx < minX || wx > maxX) continue;
          const minZ = (s.az < s.bz ? s.az : s.bz) - 2.2;
          const maxZ = (s.az > s.bz ? s.az : s.bz) + 2.2;
          if (wz < minZ || wz > maxZ) continue;

          const d = pointToSegmentDistanceXZ(wx, wz, s.ax, s.az, s.bx, s.bz);
          if (d < roadDist) {
            roadDist = d;
            roadHalfW = s.halfWidth;
            isExpress = s.isExpress;
          }
        }
      }

      const idx = (py * size + px) * 4;
      let r = 0.13;
      let g = 0.16;
      let b = 0.21;
      let rg = 0.54;
      let bh = 0.5 + (microNoise - 0.5) * 0.16;

      if (riverDist < 3.45) {
        // Submerged dark storm-teal riverbed beneath WaterFresnelGLSL
        r = 0.03 + microNoise * 0.02;
        g = 0.09 + microNoise * 0.04;
        b = 0.16 + microNoise * 0.05;
        rg = 0.82;
        bh = 0.25;
      } else if (riverDist < 4.55) {
        // Honed Saigon Riverfront granite quay embankment & wet promenade
        const slabJoint = Math.abs(Math.sin(wx * 2.2)) < 0.06 || Math.abs(Math.sin(wz * 2.2)) < 0.06 ? 0.05 : 0;
        r = 0.14 + microNoise * 0.04 - slabJoint;
        g = 0.19 + microNoise * 0.05 - slabJoint;
        b = 0.26 + microNoise * 0.06 - slabJoint;
        rg = 0.24 + microNoise * 0.14;
        bh = 0.72 - slabJoint * 2.0;
      } else if (roadDist <= roadHalfW) {
        // Rain-slicked dark storm-asphalt boulevard with crisp amber/cyan lane divider
        const normD = roadDist / roadHalfW;
        const centerLine = normD < 0.08 && Math.sin((wx + wz) * 1.9) > -0.15;
        const curbEdge = normD > 0.86;
        const wetSheen = puddleNoise > 0.50 ? 0.07 : 0.16;
        if (centerLine) {
          r = isExpress ? 0.66 : 0.44;
          g = isExpress ? 0.52 : 0.56;
          b = isExpress ? 0.22 : 0.68;
          rg = 0.22;
          bh = 0.58;
        } else if (curbEdge) {
          r = 0.15;
          g = 0.20;
          b = 0.27;
          rg = 0.36;
          bh = 0.74;
        } else {
          // Dark rain-soaked asphalt catching crisp storm-blue & amber specular sheen
          const grit = (microNoise - 0.5) * 0.03;
          r = 0.055 + grit;
          g = 0.078 + grit;
          b = 0.115 + grit;
          rg = wetSheen + microNoise * 0.08;
          bh = 0.42 + microNoise * 0.08;
        }
      } else if (outerDist > 2.5 || (riverDist >= 4.55 && riverDist < 6.4 && macroNoise > 0.40)) {
        // Rain-soaked tropical riparian parklands & Binh Duong / Thu Duc storm-emerald green belt
        const veg = 0.45 + macroNoise * 0.55;
        r = 0.045 + veg * 0.035;
        g = 0.125 + veg * 0.085;
        b = 0.115 + veg * 0.065;
        rg = 0.58 + microNoise * 0.18;
        bh = 0.58 + macroNoise * 0.22;
      } else {
        // Urban city parcel dark storm-slate paving + rain-slicked puddles
        const tileGrid =
          Math.abs((wx * 0.5) % 1) < 0.04 || Math.abs((wz * 0.5) % 1) < 0.04 ? 0.028 : 0;
        const puddle = puddleNoise > 0.64 ? clamp01((puddleNoise - 0.64) * 4.5) : 0;
        r = (0.078 + microNoise * 0.035 - tileGrid) * (1 - puddle * 0.35);
        g = (0.110 + microNoise * 0.042 - tileGrid) * (1 - puddle * 0.24);
        b = (0.162 + microNoise * 0.052 - tileGrid) * (1 - puddle * 0.10);
        rg = (0.44 + microNoise * 0.14) * (1 - puddle * 0.84) + puddle * 0.06;
        bh = 0.55 - tileGrid * 2.5 - puddle * 0.18;
      }

      albedo[idx] = clampByte(r);
      albedo[idx + 1] = clampByte(g);
      albedo[idx + 2] = clampByte(b);
      albedo[idx + 3] = 255;

      const rb = clampByte(clamp01(rg));
      rough[idx] = rb;
      rough[idx + 1] = rb;
      rough[idx + 2] = rb;
      rough[idx + 3] = 255;

      height[py * size + px] = elev;
      bump[py * size + px] = clamp01(bh);
    }
  }

  const normalRgba = buildNormalBuffer(bump, size, 2.5);
  const map = makeDataTex(albedo, size, THREE.SRGBColorSpace);
  const normalMap = makeDataTex(normalRgba, size, THREE.NoColorSpace);
  const roughnessMap = makeDataTex(rough, size, THREE.NoColorSpace);
  const allTex = [map, normalMap, roughnessMap];
  registry?.trackMany(allTex);

  const stack: PbrTextureStack = {
    id: 'saigon-monsoon-terrain',
    size,
    map,
    normalMap,
    roughnessMap,
    heightData: height,
    setRepeat(): PbrTextureStack {
      return stack;
    },
    dispose(): void {
      for (const tex of allTex) {
        tex.dispose();
      }
    },
  };

  return {
    textures: stack,
    terrainHalfSize: half,
    heightData: height,
    size,
  };
}

/**
 * Builds the 112x112 (25,088 tris) displaced Saigon corridor terrain mesh
 * sampling our baked 512x512 elevation field once at init.
 */
export function createSaigonDisplacedTerrainGeometry(
  bake: SaigonTerrainBakeResult,
  segments = 112,
): THREE.PlaneGeometry {
  const geo = new THREE.PlaneGeometry(
    bake.terrainHalfSize * 2,
    bake.terrainHalfSize * 2,
    segments,
    segments,
  );
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  const size = bake.size;
  const hData = bake.heightData;

  for (let i = 0; i < pos.count; i++) {
    const u = clamp01(uv.getX(i));
    // PlaneGeometry rotated -PI/2 around X maps uv.y=1 to -Z and uv.y=0 to +Z
    const v = clamp01(1 - uv.getY(i));
    const px = Math.min(size - 1, Math.round(u * (size - 1)));
    const py = Math.min(size - 1, Math.round(v * (size - 1)));
    pos.setY(i, hData[py * size + px]);
  }
  // Flip UV Y to match DataTexture row 0 = -Z orientation
  for (let i = 0; i < uv.count; i++) {
    uv.setY(i, 1 - uv.getY(i));
  }

  pos.needsUpdate = true;
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}
