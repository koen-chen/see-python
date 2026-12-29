import { blendColor } from './threeHelpers';
import * as THREE from 'three';
import cityColliders from '../data/cityColliders.json';

function riverCenterXThree(zThree: number): number {
  const yBlender = -zThree;
  return 0.76 * Math.sin(0.395 * yBlender + 0.2);
}

function islandHalfX(zThree: number): number {
  const X = 16.5;
  const Y = 10.8;
  const R = 3.6;
  const dy = Math.max(0, Math.abs(zThree) - (Y - R));
  return X - R + Math.sqrt(Math.max(0, R * R - dy * dy));
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Smooth periodic 2D value noise for seamless tileable grass textures
function makePeriodicNoise(gridSize: number, seed: number) {
  const rand = mulberry32(seed);
  const grid = new Float32Array(gridSize * gridSize);
  for (let i = 0; i < grid.length; i++) grid[i] = rand();

  const at = (ix: number, iy: number) => {
    const x = ((ix % gridSize) + gridSize) % gridSize;
    const y = ((iy % gridSize) + gridSize) % gridSize;
    return grid[y * gridSize + x];
  };

  return (u: number, v: number): number => {
    const fx = u * gridSize;
    const fy = v * gridSize;
    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const tx = fx - x0;
    const ty = fy - y0;
    const sx = tx * tx * (3 - 2 * tx);
    const sy = ty * ty * (3 - 2 * ty);

    const n00 = at(x0, y0);
    const n10 = at(x0 + 1, y0);
    const n01 = at(x0, y0 + 1);
    const n11 = at(x0 + 1, y0 + 1);
    const nx0 = n00 + (n10 - n00) * sx;
    const nx1 = n01 + (n11 - n01) * sx;
    return nx0 + (nx1 - nx0) * sy;
  };
}

export interface LawnPbrTextures {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Generates seamless 1024x1024 botanical lawn PBR textures (albedo, bump, roughness)
 * with multi-scale meadow mottling, fine grass-blade fibers, and clover speckles.
 */
export function createLawnPbrTextures(): LawnPbrTextures {
  const size = 512;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const actx = albedoCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d')!;

  const nLow = makePeriodicNoise(6, 101);
  const nMid = makePeriodicNoise(16, 202);
  const nFine = makePeriodicNoise(48, 303);

  const albedoImg = actx.createImageData(size, size);
  const bumpImg = bctx.createImageData(size, size);
  const roughImg = rctx.createImageData(size, size);
  const aData = albedoImg.data;
  const bData = bumpImg.data;
  const rData = roughImg.data;

  // Base organic meadow mottling + soft park turf contour
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const fbm = nLow(u, v) * 0.52 + nMid(u, v) * 0.32 + nFine(u, v) * 0.16;
      const micro = nFine(u * 2.0, v * 2.0);
      // Very subtle diagonal manicured park lawn mowing wave
      const mow = Math.sin((u * 2.0 + v * 2.0) * Math.PI * 2) * 0.028;

      // Blend rich velvety emerald (#6aa453), sunlit spring meadow (#8ec262), & deep clover (#538947)
      const t = Math.max(0, Math.min(1, fbm + mow));
      const r = Math.round(92 + t * 48 + (micro - 0.5) * 14);
      const g = Math.round(145 + t * 46 + (micro - 0.5) * 16);
      const b = Math.round(74 + t * 24 + (micro - 0.5) * 10);

      const idx = (y * size + x) * 4;
      aData[idx] = Math.max(0, Math.min(255, r));
      aData[idx + 1] = Math.max(0, Math.min(255, g));
      aData[idx + 2] = Math.max(0, Math.min(255, b));
      aData[idx + 3] = 255;

      const bh = Math.round(108 + (micro - 0.5) * 65 + (fbm - 0.5) * 35);
      const bc = Math.max(0, Math.min(255, bh));
      bData[idx] = bc;
      bData[idx + 1] = bc;
      bData[idx + 2] = bc;
      bData[idx + 3] = 255;

      // Natural velvety matte roughness (0.82..0.97)
      const rv = Math.round(218 + (1 - fbm) * 28 + (micro - 0.5) * 12);
      const rc = Math.max(198, Math.min(250, rv));
      rData[idx] = rc;
      rData[idx + 1] = rc;
      rData[idx + 2] = rc;
      rData[idx + 3] = 255;
    }
  }
  actx.putImageData(albedoImg, 0, 0);
  bctx.putImageData(bumpImg, 0, 0);
  rctx.putImageData(roughImg, 0, 0);

  // Paint thousands of fine tile-wrapped botanical grass blade fibers & micro-clover specks
  const rand = mulberry32(88421);
  const drawWrappedLine = (
    ctx: CanvasRenderingContext2D,
    x0: number,
    y0: number,
    dx: number,
    dy: number,
    color: string,
    lw: number
  ) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    for (const ox of [-size, 0, size]) {
      const px = x0 + ox;
      if (px < -16 || px > size + 16) continue;
      for (const oy of [-size, 0, size]) {
        const py = y0 + oy;
        if (py < -16 || py > size + 16) continue;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + dx, py + dy);
        ctx.stroke();
      }
    }
  };

  actx.lineCap = 'round';
  bctx.lineCap = 'round';

  const bladePalette = [
    'rgba(164, 212, 108, 0.52)', // sunlit tender tip
    'rgba(138, 192, 92, 0.48)',  // warm spring grass
    'rgba(104, 162, 78, 0.46)',  // mid park turf
    'rgba(74, 128, 62, 0.44)',   // shaded deeper blade
    'rgba(182, 216, 122, 0.34)', // golden dry/sunlit straw glint
  ];

  for (let i = 0; i < 6500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const angle = (rand() - 0.5) * 1.15 - Math.PI * 0.5;
    const len = 3.2 + rand() * 5.8;
    const dx = Math.cos(angle) * len;
    const dy = Math.sin(angle) * len;
    const col = bladePalette[Math.floor(rand() * bladePalette.length)];
    const lw = 0.75 + rand() * 0.85;
    drawWrappedLine(actx, x, y, dx, dy, col, lw);

    const bLight = rand() > 0.35 ? 'rgba(235,235,235,0.42)' : 'rgba(65,65,65,0.38)';
    drawWrappedLine(bctx, x, y, dx, dy, bLight, lw);
  }

  // Subtle clover / meadow leaf dots for rich close-up organic texture
  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 0.9 + rand() * 1.4;
    actx.fillStyle =
      rand() > 0.25 ? 'rgba(72, 132, 66, 0.38)' : 'rgba(185, 224, 132, 0.36)';
    actx.beginPath();
    actx.arc(x, y, rad, 0, Math.PI * 2);
    actx.fill();
  }

  const configureTex = (canvas: HTMLCanvasElement, isColor: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 8;
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  const map = configureTex(albedoCanvas, true);
  const bumpMap = configureTex(bumpCanvas, false);
  const roughnessMap = configureTex(roughCanvas, false);

  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Enhances the island's flat City.84bc82 grass mesh with world-space planar UVs,
 * PBR micro-turf maps, and a world-space macro-variation shader (sunlit meadow patches
 * + lush damp riverbank richness, zero tile repetition).
 */
export function enhanceIslandLawnMesh(
  mesh: THREE.Mesh,
  mat: THREE.MeshStandardMaterial,
  textures: LawnPbrTextures
): void {
  const geom = mesh.geometry;
  const pos = geom.getAttribute('position');
  if (pos) {
    // Compute world-space planar UVs (1 tile = 4.6m x 4.6m)
    const uvs = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uvs[i * 2] = pos.getX(i) / 4.6;
      uvs[i * 2 + 1] = pos.getZ(i) / 4.6;
    }
    geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  }

  // Neutral white tint so the rich PBR albedo shines cleanly without double-darkening
  mat.color.setHex(0xffffff);
  mat.map = textures.map;
  mat.bumpMap = textures.bumpMap;
  mat.bumpScale = 0.042;
  mat.roughnessMap = textures.roughnessMap;
  mat.roughness = 0.94;
  mat.metalness = 0.0;

  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vLawnWorldPos;`
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vLawnWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vLawnWorldPos;
        float lawnHash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }
        float lawnNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = lawnHash(i);
          float b = lawnHash(i + vec2(1.0, 0.0));
          float c = lawnHash(i + vec2(0.0, 1.0));
          float d = lawnHash(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }`
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        // World-space macro meadow color patches (eliminates any tiling from high camera)
        vec2 wp = vLawnWorldPos.xz;
        float macro1 = lawnNoise(wp * 0.16);
        float macro2 = lawnNoise(wp * 0.42 + vec2(17.3, 9.1));
        float patchVal = macro1 * 0.65 + macro2 * 0.35;

        // Warm sunlit meadow vs cool lush clover patch modulation
        vec3 warmSun = vec3(1.10, 1.06, 0.88);
        vec3 coolLush = vec3(0.84, 0.97, 0.92);
        vec3 macroTint = mix(coolLush, warmSun, smoothstep(0.24, 0.78, patchVal));

        // Subtle moisture-rich deeper emerald tint close to the S-curve riverbanks
        float rCenter = 0.76 * sin(-0.395 * wp.y + 0.2);
        float distRiver = abs(wp.x - rCenter);
        float riverRich = 1.0 - smoothstep(1.75, 4.2, distRiver);
        macroTint = mix(macroTint, vec3(0.82, 0.96, 0.86), riverRich * 0.45);

        diffuseColor.rgb *= macroTint;`
      );
  };
  mat.customProgramCacheKey = () => 'see-python-world-lawn-v1';
  mat.needsUpdate = true;
}

/**
 * Builds a low-poly 5-blade 3D grass tuft geometry with vertical AO/sunlight vertex colors
 * (darker rooted base, brighter sunlit tips) for instanced rendering.
 */
function createGrassTuftGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const colors: number[] = [];

  const bladeConfigs = [
    { angle: 0.0, lean: 0.036, h: 0.088, w: 0.018, ox: 0.0, oz: 0.0 },
    { angle: 1.28, lean: 0.042, h: 0.078, w: 0.017, ox: 0.012, oz: -0.008 },
    { angle: 2.52, lean: 0.038, h: 0.094, w: 0.018, ox: -0.011, oz: -0.006 },
    { angle: 3.78, lean: 0.044, h: 0.072, w: 0.016, ox: -0.009, oz: 0.011 },
    { angle: 5.05, lean: 0.035, h: 0.082, w: 0.017, ox: 0.01, oz: 0.01 },
  ];

  const baseCol = new THREE.Color(0x4b7d3e);
  const midCol = new THREE.Color(0x7cb856);
  const tipCol = new THREE.Color(0xbce078);

  const pushTri = (
    a: [number, number, number],
    b: [number, number, number],
    c: [number, number, number],
    ca: THREE.Color,
    cb: THREE.Color,
    cc: THREE.Color
  ) => {
    positions.push(...a, ...b, ...c);
    // Soft upward-biased normals so grass tufts blend seamlessly into the sunlit lawn
    normals.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
    colors.push(ca.r, ca.g, ca.b, cb.r, cb.g, cb.b, cc.r, cc.g, cc.b);
  };

  for (const cfg of bladeConfigs) {
    const ca = Math.cos(cfg.angle);
    const sa = Math.sin(cfg.angle);
    // Blade width perpendicular to lean direction
    const px = -sa * cfg.w * 0.5;
    const pz = ca * cfg.w * 0.5;
    const lx = ca * cfg.lean;
    const lz = sa * cfg.lean;

    const bL: [number, number, number] = [cfg.ox - px, 0, cfg.oz - pz];
    const bR: [number, number, number] = [cfg.ox + px, 0, cfg.oz + pz];
    const mL: [number, number, number] = [
      cfg.ox + lx * 0.35 - px * 0.55,
      cfg.h * 0.52,
      cfg.oz + lz * 0.35 - pz * 0.55,
    ];
    const mR: [number, number, number] = [
      cfg.ox + lx * 0.35 + px * 0.55,
      cfg.h * 0.52,
      cfg.oz + lz * 0.35 + pz * 0.55,
    ];
    const tip: [number, number, number] = [cfg.ox + lx, cfg.h, cfg.oz + lz];

    pushTri(bL, bR, mR, baseCol, baseCol, midCol);
    pushTri(bL, mR, mL, baseCol, midCol, midCol);
    pushTri(mL, mR, tip, midCol, midCol, tipCol);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return geom;
}

/**
 * Tiny 3-blossom wildflower sprig geometry (delicate park daisies / buttercups).
 */
function createWildflowerGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];

  const florets = [
    { x: 0.0, y: 0.072, z: 0.0, r: 0.017 },
    { x: 0.026, y: 0.058, z: 0.018, r: 0.014 },
    { x: -0.022, y: 0.062, z: -0.016, r: 0.015 },
  ];

  for (const f of florets) {
    const segs = 5;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      positions.push(
        f.x,
        f.y + 0.005,
        f.z,
        f.x + Math.cos(a0) * f.r,
        f.y,
        f.z + Math.sin(a0) * f.r,
        f.x + Math.cos(a1) * f.r,
        f.y,
        f.z + Math.sin(a1) * f.r
      );
      normals.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  return geom;
}

function pointInExpandedPolygon(
  px: number,
  pz: number,
  pts: number[][],
  pad: number
): boolean {
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const [x, z] of pts) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  if (px < minX - pad || px > maxX + pad || pz < minZ - pad || pz > maxZ + pad) {
    return false;
  }

  // Ray-casting inside check
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0];
    const zi = pts[i][1];
    const xj = pts[j][0];
    const zj = pts[j][1];
    if (zi > pz !== zj > pz && px < ((xj - xi) * (pz - zi)) / (zj - zi) + xi) {
      inside = !inside;
    }
  }
  if (inside) return true;

  // Distance to edges <= pad
  const padSq = pad * pad;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const ax = pts[j][0];
    const az = pts[j][1];
    const bx = pts[i][0];
    const bz = pts[i][1];
    const abx = bx - ax;
    const abz = bz - az;
    const lenSq = abx * abx + abz * abz;
    const t =
      lenSq > 1e-8
        ? Math.max(0, Math.min(1, ((px - ax) * abx + (pz - az) * abz) / lenSq))
        : 0;
    const dx = px - (ax + abx * t);
    const dz = pz - (az + abz * t);
    if (dx * dx + dz * dz <= padSq) return true;
  }
  return false;
}

export interface LivingGrassField {
  group: THREE.Group;
  windUniform: { value: number };
  setNightBlend: (blend: number) => void;
  dispose: () => void;
}

const PAVING_MARGIN = 0.22;

// build_city_v11_preview.py: streets() and plots(), with Blender Y mapped to -Z.
const OUT = 15.05, IN = 3.35, NORTH = -9, SOUTH = 9;
const NORTH_R = 2.65, SOUTH_R = 1.9;
const ROAD_MARGIN = 0.7 + PAVING_MARGIN; // EDGE includes both sidewalks.
const walksAndPlazas = [
  // [minX, maxX, minZ, maxZ]
  [-10.35, -8.05, -10.8, -8.3], // North bridge approach
  [-14.35, -4.05, -4.1, -3.2], // Fountain promenade
  [-9.65, -8.75, -3.2, 2.3], // Fountain approaches
  [-10.78, -7.62, -2.93, 0.23], // Fountain square
  [4.05, 14.35, 3.55, 4.55], // Transit promenade
  [7.63, 8.53, -2.3, 3.55], // Compass approaches
  [6.91, 9.25, 0.98, 3.32], // Compass square
  [11.42, 12.02, -2.3, 8.3], // Maker north and south
];

function nearPaving(x: number, z: number): boolean {
  // Include the outer stone lip and allow for the river's maximum slope.
  const deck = 1.73 + 0.048;
  if (Math.abs(x - riverCenterXThree(z)) <= deck + PAVING_MARGIN * Math.hypot(1, 0.76 * 0.395)) {
    return true;
  }
  for (const [left, right, top, bottom] of walksAndPlazas) {
    if (x >= left - PAVING_MARGIN && x <= right + PAVING_MARGIN &&
        z >= top - PAVING_MARGIN && z <= bottom + PAVING_MARGIN) return true;
  }

  // Fold the two loops onto the east side. Only the transverse streets differ.
  const u = Math.abs(x);
  const northZ = NORTH + NORTH_R;
  const southZ = SOUTH - SOUTH_R;
  const outerX = OUT - NORTH_R;
  const innerX = IN + NORTH_R;
  const southX = OUT - SOUTH_R;
  if (u <= southX && Math.abs(z - SOUTH) <= ROAD_MARGIN) return true;
  if (u >= IN && u <= OUT && Math.abs(z + Math.sign(x) * 3) <= ROAD_MARGIN) return true;
  if (z >= northZ && z <= SOUTH && Math.abs(u - IN) <= ROAD_MARGIN) return true;
  if (z >= northZ && z <= southZ && Math.abs(u - OUT) <= ROAD_MARGIN) return true;
  if (u >= innerX && u <= outerX && Math.abs(z - NORTH) <= ROAD_MARGIN) return true;

  // Quarter circles, restricted to their actual quadrants.
  if (z <= northZ && (u <= innerX || u >= outerX)) {
    const cx = u <= innerX ? innerX : outerX;
    return Math.abs(Math.hypot(u - cx, z - northZ) - NORTH_R) <= ROAD_MARGIN;
  }
  return z >= southZ && u >= southX &&
    Math.abs(Math.hypot(u - southX, z - southZ) - SOUTH_R) <= ROAD_MARGIN;
}

// Index the GLB once in metre-wide cells. Raycasting every paving tile for
// every probe would scan hundreds of thousands of triangles per lawn point.
function createPavingProbe(cityModel: THREE.Object3D) {
  const pavedObstacles: THREE.Mesh[] = [];
  cityModel.updateMatrixWorld(true);
  cityModel.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    for (let cur: THREE.Object3D | null = obj; cur; cur = cur.parent) {
      const name = cur.name.toLowerCase().replace(/[\s_]+/g, ' ').trim();
      if (name === 'limestone island and timber promenades') {
        if (/^City\.84bc82\b/i.test(obj.material.name)) return;
      } else if (name !== 'charcoal avenues and concrete sidewalks' &&
                 name !== 'entry courts' && name !== 'south bridge') continue;
      pavedObstacles.push(obj);
      return;
    }
  });
  if (!pavedObstacles.length) throw new Error('City GLB has no recognized paving meshes');

  const cells = new Map<number, THREE.Triangle[]>();
  const cellKey = (x: number, z: number) => Math.floor(x) * 64 + Math.floor(z);
  for (const mesh of pavedObstacles) {
    const { index, attributes } = mesh.geometry;
    const pos = attributes.position;
    const vertices = Array.from({ length: pos.count }, (_, i) =>
      new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld)
    );
    const vertex = (i: number) => vertices[index ? index.getX(i) : i];
    for (let i = 0; i < (index?.count ?? pos.count); i += 3) {
      const a = vertex(i), b = vertex(i + 1), c = vertex(i + 2);
      // The limestone base extends under the entire lawn. Stop at grass level.
      if (Math.max(a.y, b.y, c.y) <= 0) continue;
      const tri = new THREE.Triangle(a, b, c);
      for (let x = Math.floor(Math.min(a.x, b.x, c.x)); x <= Math.max(a.x, b.x, c.x); x++) {
        for (let z = Math.floor(Math.min(a.z, b.z, c.z)); z <= Math.max(a.z, b.z, c.z); z++) {
          const key = cellKey(x, z);
          const bucket = cells.get(key);
          if (bucket) bucket.push(tri);
          else cells.set(key, [tri]);
        }
      }
    }
  }

  const ray = new THREE.Ray(new THREE.Vector3(), new THREE.Vector3(0, -1, 0));
  const hit = new THREE.Vector3();
  const offsets = [0, -PAVING_MARGIN, PAVING_MARGIN];
  return (x: number, z: number) => {
    // Center, four sides and four corners also cover diagonal court edges.
    for (const dx of offsets) {
      for (const dz of offsets) {
        ray.origin.set(x + dx, 1.8, z + dz);
        const nearby = cells.get(cellKey(x + dx, z + dz));
        if (!nearby) continue;
        for (const { a, b, c } of nearby) {
          if (ray.intersectTriangle(a, b, c, false, hit) && hit.y >= 0) return true;
        }
      }
    }
    return false;
  };
}

export function createLivingGrassField(
  cityModel: THREE.Object3D
): LivingGrassField {
  const group = new THREE.Group();
  group.name = 'LivingGrassField';
  const windUniform = { value: 0 };

  const hitsPaving = createPavingProbe(cityModel);

  // Separate colliders: buildings/plazas/benches/cafe sets get generous clearance; tree trunks get tight clearance so grass clusters naturally around trees!
  const solidPolys: { pts: number[][]; pad: number }[] = [];
  const treeCenters: { x: number; z: number }[] = [];
  for (const col of cityColliders.colliders ?? []) {
    const pts = col.points;
    if (col.id.startsWith('Tree')) {
      let cx = 0;
      let cz = 0;
      for (const [x, z] of pts) {
        cx += x;
        cz += z;
      }
      if (pts.length > 0) {
        treeCenters.push({ x: cx / pts.length, z: cz / pts.length });
      }
      solidPolys.push({ pts, pad: 0.14 });
    } else if (col.id.startsWith('Building_') || col.id === 'Python_Monument') {
      solidPolys.push({ pts, pad: 0.34 });
    } else {
      solidPolys.push({ pts, pad: 0.2 });
    }
  }
  const lampCircles = (cityColliders.circles ?? []).map((c) => ({
    x: c.x,
    z: c.z,
    r: c.r + 0.18,
  }));

  const isOpenLawn = (x: number, z: number): boolean => {
    // Inside island rounded rim with clean margin
    if (Math.abs(z) > 10.38) return false;
    if (Math.abs(x) > islandHalfX(z) - 0.36) return false;

    if (nearPaving(x, z)) return false;

    // Outside all streetlamps
    for (const c of lampCircles) {
      if (Math.hypot(x - c.x, z - c.z) < c.r) return false;
    }

    // Outside all building/bench/cafe/monument/trunk footprints
    for (const poly of solidPolys) {
      if (pointInExpandedPolygon(x, z, poly.pts, poly.pad)) return false;
    }

    return !hitsPaving(x, z);
  };

  const rand = mulberry32(20261229);
  const tuftSpots: { x: number; z: number; scale: number; rot: number; tint: number }[] = [];
  const flowerSpots: { x: number; z: number; scale: number; rot: number; colorIdx: number }[] = [];

  // A) Natural botanical clusters hugging tree bases & riverbanks (where real city parks are lushest!)
  for (const tc of treeCenters) {
    const count = 4 + Math.floor(rand() * 3);
    for (let k = 0; k < count; k++) {
      const a = rand() * Math.PI * 2;
      const dist = 0.28 + rand() * 0.58;
      const x = tc.x + Math.cos(a) * dist;
      const z = tc.z + Math.sin(a) * dist;
      if (!isOpenLawn(x, z)) continue;
      tuftSpots.push({
        x,
        z,
        scale: 0.85 + rand() * 0.55,
        rot: rand() * Math.PI * 2,
        tint: rand(),
      });
      if (rand() < 0.26) {
        const fx = x + (rand() - 0.5) * 0.08;
        const fz = z + (rand() - 0.5) * 0.08;
        if (!isOpenLawn(fx, fz)) continue;
        flowerSpots.push({
          x: fx,
          z: fz,
          scale: 0.78 + rand() * 0.45,
          rot: rand() * Math.PI * 2,
          colorIdx: Math.floor(rand() * 4),
        });
      }
    }
  }

  // B) Evenly jittered open-meadow grass tufts & wildflowers across the whole island
  const step = 0.68;
  for (let gx = -15.8; gx <= 15.8; gx += step) {
    for (let gz = -10.1; gz <= 10.1; gz += step) {
      // Gentle clumping probability (organic meadow patches rather than uniform grid)
      const clump =
        Math.sin(gx * 0.52 + 0.7) * Math.cos(gz * 0.48 - 0.3) * 0.5 + 0.5;
      if (rand() > 0.34 + clump * 0.42) continue;

      const x = gx + (rand() - 0.5) * step * 0.85;
      const z = gz + (rand() - 0.5) * step * 0.85;
      if (!isOpenLawn(x, z)) continue;

      const nearRiver = Math.abs(x - riverCenterXThree(z)) < 3.4;
      tuftSpots.push({
        x,
        z,
        scale: (nearRiver ? 0.95 : 0.78) + rand() * 0.52,
        rot: rand() * Math.PI * 2,
        tint: rand(),
      });

      if (rand() < (nearRiver ? 0.24 : 0.16)) {
        const fx = x + (rand() - 0.5) * 0.1;
        const fz = z + (rand() - 0.5) * 0.1;
        if (!isOpenLawn(fx, fz)) continue;
        flowerSpots.push({
          x: fx,
          z: fz,
          scale: 0.75 + rand() * 0.48,
          rot: rand() * Math.PI * 2,
          colorIdx: Math.floor(rand() * 4),
        });
      }
    }
  }

  // Attach gentle wind-sway vertex shader to an instanced MeshStandardMaterial
  const attachWindSway = (
    mat: THREE.MeshStandardMaterial,
    key: string,
    amp: number
  ) => {
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uWindTime = windUniform;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform float uWindTime;`
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          #ifdef USE_INSTANCING
            vec3 instWorld = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
          #else
            vec3 instWorld = vec3(0.0);
          #endif
          float swayWave = sin(uWindTime * 1.55 + instWorld.x * 0.48 + instWorld.z * 0.36);
          float swayFlutter = cos(uWindTime * 2.8 + instWorld.x * 1.1 - instWorld.z * 0.9) * 0.25;
          float swayWeight = clamp(position.y / 0.085, 0.0, 1.0);
          swayWeight *= swayWeight;
          transformed.x += (swayWave + swayFlutter) * ${amp.toFixed(4)} * swayWeight;
          transformed.z += (swayWave * 0.65 - swayFlutter * 0.5) * ${amp.toFixed(4)} * swayWeight;`
        );
    };
    mat.customProgramCacheKey = () => key;
  };

  // Instanced 3D Grass Tufts (1 single draw call!)
  const tuftGeo = createGrassTuftGeometry();
  const tuftMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.88,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  attachWindSway(tuftMat, 'see-python-grass-tuft-wind-v1', 0.022);

  const tuftMesh = new THREE.InstancedMesh(tuftGeo, tuftMat, tuftSpots.length);
  tuftMesh.receiveShadow = true;
  tuftMesh.castShadow = false;

  const dummy = new THREE.Object3D();
  const colTmp = new THREE.Color();
  const cWarm = new THREE.Color(0xbce27a);
  const cMid = new THREE.Color(0x95cc6b);
  const cDeep = new THREE.Color(0x74b262);

  for (let i = 0; i < tuftSpots.length; i++) {
    const s = tuftSpots[i];
    dummy.position.set(s.x, 0.001, s.z);
    dummy.rotation.set(0, s.rot, 0);
    dummy.scale.set(s.scale, s.scale * (0.9 + s.tint * 0.28), s.scale);
    dummy.updateMatrix();
    tuftMesh.setMatrixAt(i, dummy.matrix);

    if (s.tint < 0.35) {
      colTmp.copy(cDeep).lerp(cMid, s.tint / 0.35);
    } else {
      colTmp.copy(cMid).lerp(cWarm, (s.tint - 0.35) / 0.65);
    }
    tuftMesh.setColorAt(i, colTmp);
  }
  tuftMesh.instanceMatrix.needsUpdate = true;
  if (tuftMesh.instanceColor) tuftMesh.instanceColor.needsUpdate = true;
  group.add(tuftMesh);

  // 2. Instanced Delicate Park Wildflowers (1 single draw call!)
  const flowerGeo = createWildflowerGeometry();
  const flowerMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.72,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  attachWindSway(flowerMat, 'see-python-wildflower-wind-v1', 0.024);

  const flowerMesh = new THREE.InstancedMesh(
    flowerGeo,
    flowerMat,
    flowerSpots.length
  );
  flowerMesh.receiveShadow = true;
  flowerMesh.castShadow = false;

  const flowerPalette = [
    new THREE.Color(0xfffdf0), // daisy white
    new THREE.Color(0xffe169), // buttercup gold
    new THREE.Color(0xc5e6ff), // forget-me-not sky blue
    new THREE.Color(0xffd6e7), // soft park blossom pink
  ];

  for (let i = 0; i < flowerSpots.length; i++) {
    const s = flowerSpots[i];
    dummy.position.set(s.x, 0.002, s.z);
    dummy.rotation.set(0, s.rot, 0);
    dummy.scale.setScalar(s.scale);
    dummy.updateMatrix();
    flowerMesh.setMatrixAt(i, dummy.matrix);
    flowerMesh.setColorAt(i, flowerPalette[s.colorIdx]);
  }
  flowerMesh.instanceMatrix.needsUpdate = true;
  if (flowerMesh.instanceColor) flowerMesh.instanceColor.needsUpdate = true;
  group.add(flowerMesh);

  return {
    group,
    windUniform,
    setNightBlend: (blend: number) => {
      blendColor(tuftMat.color, 0xffffff, 0x7ea696, blend);
      blendColor(flowerMat.color, 0xffffff, 0xb7cde6, blend);
    },
    dispose: () => {
      tuftGeo.dispose();
      tuftMat.dispose();
      flowerGeo.dispose();
      flowerMat.dispose();
    },
  };
}
