import * as THREE from 'three';

function riverCenterXThree(zThree: number): number {
  const yBlender = -zThree;
  return 0.76 * Math.sin(0.395 * yBlender + 0.2);
}

function boardwalkTopY(zThree: number): number {
  const dy = Math.abs(zThree - 9.0);
  if (dy <= 1.25) return 0.016;
  if (dy < 2.85) {
    const t = (dy - 1.25) / 1.6;
    const s = t * t * (3 - 2 * t);
    return 0.016 + 0.03 * s;
  }
  return 0.046;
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

function configureTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

interface TextureTriplet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Fine-grain architectural asphalt textures (mineral aggregate speckles,
 * subtle worn wheel patina, tactile micro-bump & organic roughness).
 */
function createAsphaltTextures(): TextureTriplet {
  const size = 512;
  const aCan = document.createElement('canvas');
  const bCan = document.createElement('canvas');
  const rCan = document.createElement('canvas');
  aCan.width = bCan.width = rCan.width = size;
  aCan.height = bCan.height = rCan.height = size;
  const actx = aCan.getContext('2d')!;
  const bctx = bCan.getContext('2d')!;
  const rctx = rCan.getContext('2d')!;

  const nLow = makePeriodicNoise(6, 401);
  const nMid = makePeriodicNoise(20, 402);
  const nGrain = makePeriodicNoise(96, 403);
  const rand = mulberry32(40404);

  const aImg = actx.createImageData(size, size);
  const bImg = bctx.createImageData(size, size);
  const rImg = rctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const macro = nLow(u, v) * 0.55 + nMid(u, v) * 0.45;
      const grit = nGrain(u, v);
      const salt = rand();
      // Fine mineral aggregate flecks (tiny quartz/slate dots in charcoal tarmac)
      const fleck = salt > 0.92 ? 22 : salt < 0.08 ? -14 : (grit - 0.5) * 18;

      const idx = (y * size + x) * 4;
      const baseR = 46 + macro * 18 + fleck * 0.9;
      const baseG = 58 + macro * 20 + fleck * 0.95;
      const baseB = 76 + macro * 22 + fleck;
      aImg.data[idx] = Math.max(18, Math.min(255, Math.round(baseR)));
      aImg.data[idx + 1] = Math.max(24, Math.min(255, Math.round(baseG)));
      aImg.data[idx + 2] = Math.max(34, Math.min(255, Math.round(baseB)));
      aImg.data[idx + 3] = 255;

      const bh = Math.max(0, Math.min(255, Math.round(122 + (grit - 0.5) * 90 + fleck * 1.4)));
      bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bh;
      bImg.data[idx + 3] = 255;

      const rv = Math.max(165, Math.min(242, Math.round(205 + (1 - macro) * 28 - fleck * 0.6)));
      rImg.data[idx] = rImg.data[idx + 1] = rImg.data[idx + 2] = rv;
      rImg.data[idx + 3] = 255;
    }
  }

  actx.putImageData(aImg, 0, 0);
  bctx.putImageData(bImg, 0, 0);
  rctx.putImageData(rImg, 0, 0);

  const map = configureTexture(aCan, true);
  const bumpMap = configureTexture(bCan, false);
  const roughnessMap = configureTexture(rCan, false);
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
 * Brushed architectural stone & sidewalk concrete paver textures
 * (neutral luminance so each existing stone/curb color multiplies cleanly!).
 */
function createStonePaverTextures(): TextureTriplet {
  const size = 512;
  const aCan = document.createElement('canvas');
  const bCan = document.createElement('canvas');
  const rCan = document.createElement('canvas');
  aCan.width = bCan.width = rCan.width = size;
  aCan.height = bCan.height = rCan.height = size;
  const actx = aCan.getContext('2d')!;
  const bctx = bCan.getContext('2d')!;
  const rctx = rCan.getContext('2d')!;

  const nLow = makePeriodicNoise(8, 501);
  const nFine = makePeriodicNoise(64, 502);
  const rand = mulberry32(50505);

  const aImg = actx.createImageData(size, size);
  const bImg = bctx.createImageData(size, size);
  const rImg = rctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const m = nLow(u, v);
      const f = nFine(u, v);
      const spec = rand() > 0.94 ? 10 : rand() < 0.06 ? -12 : 0;
      const lum = Math.max(198, Math.min(255, Math.round(230 + (m - 0.5) * 20 + (f - 0.5) * 16 + spec)));
      const idx = (y * size + x) * 4;
      aImg.data[idx] = lum;
      aImg.data[idx + 1] = lum;
      aImg.data[idx + 2] = Math.min(255, lum + 2);
      aImg.data[idx + 3] = 255;

      const bh = Math.max(0, Math.min(255, Math.round(132 + (f - 0.5) * 58 + spec * 1.1)));
      bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bh;
      bImg.data[idx + 3] = 255;

      const rv = Math.max(180, Math.min(244, Math.round(212 + (0.5 - m) * 22 + (f - 0.5) * 18)));
      rImg.data[idx] = rImg.data[idx + 1] = rImg.data[idx + 2] = rv;
      rImg.data[idx + 3] = 255;
    }
  }
  actx.putImageData(aImg, 0, 0);
  bctx.putImageData(bImg, 0, 0);
  rctx.putImageData(rImg, 0, 0);

  // Subtle architectural stone slab expansion seams (4x4 clean pavers per tile)
  const cells = 4;
  const step = size / cells;
  actx.strokeStyle = 'rgba(128, 138, 150, 0.28)';
  actx.lineWidth = 2;
  bctx.strokeStyle = 'rgba(42, 42, 42, 0.72)';
  bctx.lineWidth = 2.5;
  rctx.strokeStyle = 'rgba(248, 248, 248, 0.7)';
  rctx.lineWidth = 2.5;
  for (let i = 0; i < cells; i++) {
    const p = Math.round(i * step) + 0.5;
    for (const ctx of [actx, bctx, rctx]) {
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.stroke();
    }
  }

  const map = configureTexture(aCan, true);
  const bumpMap = configureTexture(bCan, false);
  const roughnessMap = configureTexture(rCan, false);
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
 * Warm cedar/teak wooden boardwalk deck textures (neutral-warm grain so
 * all 4 existing plank colors in the GLB stay rich & varied, with longitudinal
 * wood fibers, crisp transverse plank joints, and tiny countersunk fasteners).
 */
function createTimberBoardwalkTextures(): TextureTriplet {
  const size = 512;
  const aCan = document.createElement('canvas');
  const bCan = document.createElement('canvas');
  const rCan = document.createElement('canvas');
  aCan.width = bCan.width = rCan.width = size;
  aCan.height = bCan.height = rCan.height = size;
  const actx = aCan.getContext('2d')!;
  const bctx = bCan.getContext('2d')!;
  const rctx = rCan.getContext('2d')!;

  const nFiber = makePeriodicNoise(12, 601);
  const nGrain = makePeriodicNoise(32, 602);
  const rand = mulberry32(60606);

  const aImg = actx.createImageData(size, size);
  const bImg = bctx.createImageData(size, size);
  const rImg = rctx.createImageData(size, size);

  // Horizontal timber deck planks running perpendicular to the riverside walk (u = cross-river, v = along-river)
  const plankRows = 16;
  const plankH = size / plankRows;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    const rowIdx = Math.floor(y / plankH);
    const localY = (y % plankH) / plankH;
    // Slight tone variation per individual wooden slat
    const slatTone = ((rowIdx * 37) % 11) / 11 - 0.5;
    const isGroove = localY < 0.085 || localY > 0.935;

    for (let x = 0; x < size; x++) {
      const u = x / size;
      // Elongated wood-grain rings running along X (across the walkway width)
      const warp = nFiber(u * 1.5, v * 5.0) * 0.65;
      const ringWave = Math.sin((v * 42 + warp * 5.5 + rowIdx * 1.7) * Math.PI * 2) * 0.5 + 0.5;
      const fineStreaks = nGrain(u * 2.0, v * 12.0);
      const grain = ringWave * 0.58 + fineStreaks * 0.42;

      const idx = (y * size + x) * 4;
      if (isGroove) {
        aImg.data[idx] = 112;
        aImg.data[idx + 1] = 98;
        aImg.data[idx + 2] = 86;
        aImg.data[idx + 3] = 255;
        bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = 32;
        bImg.data[idx + 3] = 255;
        rImg.data[idx] = rImg.data[idx + 1] = rImg.data[idx + 2] = 248;
        rImg.data[idx + 3] = 255;
      } else {
        const lum = 220 + (grain - 0.5) * 42 + slatTone * 22;
        aImg.data[idx] = Math.max(150, Math.min(255, Math.round(lum + 6)));
        aImg.data[idx + 1] = Math.max(142, Math.min(255, Math.round(lum + 1)));
        aImg.data[idx + 2] = Math.max(132, Math.min(255, Math.round(lum - 7)));
        aImg.data[idx + 3] = 255;

        const bh = Math.max(60, Math.min(245, Math.round(145 + (grain - 0.5) * 74)));
        bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bh;
        bImg.data[idx + 3] = 255;

        // Satin weathered deck oil finish (smoother on raised grain, rougher in pores)
        const rv = Math.max(145, Math.min(230, Math.round(182 - (grain - 0.5) * 42)));
        rImg.data[idx] = rImg.data[idx + 1] = rImg.data[idx + 2] = rv;
        rImg.data[idx + 3] = 255;
      }
    }
  }
  actx.putImageData(aImg, 0, 0);
  bctx.putImageData(bImg, 0, 0);
  rctx.putImageData(rImg, 0, 0);

  // Subtle brass deck screw/nail dots near plank ends for architectural maquette craftsmanship
  for (let row = 0; row < plankRows; row++) {
    const cy = (row + 0.5) * plankH;
    const staggerX = ((row % 2) * 0.5 + 0.08) * size;
    for (const bx of [staggerX, (staggerX + size * 0.5) % size]) {
      actx.fillStyle = 'rgba(95, 72, 50, 0.45)';
      actx.beginPath();
      actx.arc(bx, cy - 3, 1.5, 0, Math.PI * 2);
      actx.arc(bx, cy + 3, 1.5, 0, Math.PI * 2);
      actx.fill();
      if (rand() > 0.5) {
        bctx.fillStyle = 'rgba(55, 55, 55, 0.55)';
        bctx.beginPath();
        bctx.arc(bx, cy - 3, 1.6, 0, Math.PI * 2);
        bctx.arc(bx, cy + 3, 1.6, 0, Math.PI * 2);
        bctx.fill();
      }
    }
  }

  const map = configureTexture(aCan, true);
  const bumpMap = configureTexture(bCan, false);
  const roughnessMap = configureTexture(rCan, false);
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

export interface CitySurfaceSystem {
  lifeGroup: THREE.Group;
  update: (dt: number, elapsed: number) => void;
  setNightMode: (isNight: boolean) => void;
  dispose: () => void;
}

const TIMBER_MAT_RE = /^City\.(d7a778|c68e61|d09b70|deb388)\b/i;
const STONE_PAVER_MAT_RE =
  /^City\.(c5cfd6|dfd2b8|ede2ce|ece1ce|e7e1d6|e3ebef|dfe6ee|e2e6e8)\b/i;

function assignPlanarUVs(mesh: THREE.Mesh, scaleU: number, scaleV: number): void {
  const pos = mesh.geometry.getAttribute('position');
  if (!pos) return;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uvs[i * 2] = pos.getX(i) / scaleU;
    uvs[i * 2 + 1] = pos.getZ(i) / scaleV;
  }
  mesh.geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}

/**
 * Computes curved UVs along the S-shaped river promenade so wood planks and
 * cedar grain naturally follow the riverbank curves from north to south.
 */
function assignRiverAlignedUVs(mesh: THREE.Mesh): void {
  const pos = mesh.geometry.getAttribute('position');
  if (!pos) return;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const localOffset = x - riverCenterXThree(z);
    uvs[i * 2] = localOffset / 0.95;
    uvs[i * 2 + 1] = z / 1.95;
  }
  mesh.geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}

function createStrollerFigure(coatHex: number, hatHex: number): {
  root: THREE.Group;
  body: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
} {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const coatMat = new THREE.MeshStandardMaterial({
    color: coatHex,
    roughness: 0.45,
    metalness: 0.05,
  });
  const headMat = new THREE.MeshStandardMaterial({
    color: 0xfbe7d3,
    roughness: 0.5,
  });
  const hatMat = new THREE.MeshStandardMaterial({
    color: hatHex,
    roughness: 0.42,
  });
  const legMat = new THREE.MeshStandardMaterial({
    color: 0x2c3c52,
    roughness: 0.65,
  });

  // Ground shadow disc
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.068, 14),
    new THREE.MeshBasicMaterial({
      color: 0x0f172a,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.004;
  root.add(shadow);

  // Cute architectural-scale legs (human scale ~0.34m tall beside the 0.52m hover robot)
  const legGeo = new THREE.CapsuleGeometry(0.015, 0.065, 4, 8);
  const leftLeg = new THREE.Mesh(legGeo, legMat);
  leftLeg.position.set(-0.022, 0.055, 0);
  body.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeo, legMat);
  rightLeg.position.set(0.022, 0.055, 0);
  body.add(rightLeg);

  // Rounded modern jacket torso
  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.044, 0.088, 6, 12),
    coatMat
  );
  torso.position.y = 0.165;
  torso.castShadow = true;
  body.add(torso);

  // Head + cute cap / hair bun
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), headMat);
  head.position.y = 0.275;
  head.castShadow = true;
  body.add(head);

  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.046, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
    hatMat
  );
  cap.position.y = 0.281;
  body.add(cap);

  return { root, body, leftLeg, rightLeg };
}

/**
 * Enhances all road, sidewalk, plaza, wooden riverside promenade, and river water
 * materials in-place on the loaded city GLB, and adds lively boardwalk strollers,
 * waterfront deck footlights, road lane studs, and gentle riverside sparkles/fireflies.
 */
export function enhanceCitySurfacesAndPromenade(
  cityModel: THREE.Object3D
): CitySurfaceSystem {
  const asphaltTex = createAsphaltTextures();
  const stoneTex = createStonePaverTextures();
  const timberTex = createTimberBoardwalkTextures();

  const waterTimeUniform = { value: 0 };
  const nightMixUniform = { value: 0 };
  let asphaltMatRef: THREE.MeshStandardMaterial | null = null;
  let waterMatRef: THREE.MeshStandardMaterial | null = null;

  cityModel.traverse((obj) => {
    if (!(obj as THREE.Mesh).isMesh) return;
    const mesh = obj as THREE.Mesh;
    const mat = mesh.material;
    if (Array.isArray(mat) || !(mat as THREE.MeshStandardMaterial)?.isMeshStandardMaterial) {
      return;
    }
    const std = mat as THREE.MeshStandardMaterial;

    // 1. City Asphalt Roads (City.27364b)
    if (/^City\.27364b\b/i.test(std.name)) {
      assignPlanarUVs(mesh, 3.2, 3.2);
      std.color.setHex(0xffffff);
      std.map = asphaltTex.map;
      std.bumpMap = asphaltTex.bumpMap;
      std.bumpScale = 0.022;
      std.roughnessMap = asphaltTex.roughnessMap;
      std.roughness = 0.84;
      std.metalness = 0.05;
      std.onBeforeCompile = (shader) => {
        shader.uniforms.uRoadNight = nightMixUniform;
        shader.vertexShader = shader.vertexShader
          .replace(
            '#include <common>',
            `#include <common>
            varying vec3 vRoadWorldPos;`
          )
          .replace(
            '#include <worldpos_vertex>',
            `#include <worldpos_vertex>
            vRoadWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
          );
        shader.fragmentShader = shader.fragmentShader
          .replace(
            '#include <common>',
            `#include <common>
            uniform float uRoadNight;
            varying vec3 vRoadWorldPos;
            float roadHash(vec2 p) {
              return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
            }
            float roadNoise(vec2 p) {
              vec2 i = floor(p);
              vec2 f = fract(p);
              f = f * f * (3.0 - 2.0 * f);
              return mix(
                mix(roadHash(i), roadHash(i + vec2(1.0, 0.0)), f.x),
                mix(roadHash(i + vec2(0.0, 1.0)), roadHash(i + vec2(1.0, 1.0)), f.x),
                f.y
              );
            }`
          )
          .replace(
            '#include <map_fragment>',
            `#include <map_fragment>
            // Subtle macro tarmac weathering variation across the whole city loop
            float wPatch = roadNoise(vRoadWorldPos.xz * 0.28);
            float wMicro = roadNoise(vRoadWorldPos.xz * 1.15 + vec2(8.2, 3.7));
            float wear = mix(0.89, 1.11, wPatch * 0.7 + wMicro * 0.3);
            diffuseColor.rgb *= wear;`
          )
          .replace(
            '#include <roughnessmap_fragment>',
            `#include <roughnessmap_fragment>
            // Slightly silkier evening dew-damp tarmac response at night so streetlamps reflect gracefully
            roughnessFactor = mix(roughnessFactor, roughnessFactor * 0.76, uRoadNight);`
          );
      };
      std.customProgramCacheKey = () => 'see-python-asphalt-v1';
      std.needsUpdate = true;
      asphaltMatRef = std;
      return;
    }

    // 2. Riverside S-Curve Cedar Timber Boardwalks (4 plank tones)
    if (TIMBER_MAT_RE.test(std.name)) {
      assignRiverAlignedUVs(mesh);
      std.map = timberTex.map;
      std.bumpMap = timberTex.bumpMap;
      std.bumpScale = 0.032;
      std.roughnessMap = timberTex.roughnessMap;
      std.roughness = 0.72;
      std.metalness = 0.04;
      std.needsUpdate = true;
      return;
    }

    // 3. Concrete Sidewalks, Riverside Stone Coping & Architectural Plaza Pavers
    if (STONE_PAVER_MAT_RE.test(std.name)) {
      const isSidewalk = /^City\.c5cfd6\b/i.test(std.name);
      assignPlanarUVs(mesh, isSidewalk ? 2.1 : 2.6, isSidewalk ? 2.1 : 2.6);
      std.map = stoneTex.map;
      std.bumpMap = stoneTex.bumpMap;
      std.bumpScale = isSidewalk ? 0.018 : 0.014;
      std.roughnessMap = stoneTex.roughnessMap;
      std.roughness = 0.86;
      std.metalness = 0.02;
      std.needsUpdate = true;
      return;
    }

    // 4. Flowing Animated Turquoise River Water (City.0ba8b9) right beside the riverside promenade!
    if (/^City\.0ba8b9\b/i.test(std.name)) {
      std.roughness = 0.16;
      std.metalness = 0.12;
      std.onBeforeCompile = (shader) => {
        shader.uniforms.uWaterTime = waterTimeUniform;
        shader.uniforms.uWaterNight = nightMixUniform;
        shader.vertexShader = shader.vertexShader
          .replace(
            '#include <common>',
            `#include <common>
            varying vec3 vWaterWorldPos;`
          )
          .replace(
            '#include <worldpos_vertex>',
            `#include <worldpos_vertex>
            vWaterWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
          );
        shader.fragmentShader = shader.fragmentShader
          .replace(
            '#include <common>',
            `#include <common>
            uniform float uWaterTime;
            uniform float uWaterNight;
            varying vec3 vWaterWorldPos;`
          )
          .replace(
            '#include <map_fragment>',
            `#include <map_fragment>
            vec2 wp = vWaterWorldPos.xz;
            float rCenter = 0.76 * sin(-0.395 * wp.y + 0.2);
            float bankDist = abs(wp.x - rCenter);
            // Flowing longitudinal ripples drifting gently south along the canal
            float wave1 = sin(wp.y * 4.6 - uWaterTime * 1.85 + sin(wp.x * 3.8) * 1.4);
            float wave2 = cos(wp.y * 8.2 - uWaterTime * 2.4 - wp.x * 5.2);
            float shimmer = smoothstep(0.55, 0.98, wave1 * 0.55 + wave2 * 0.45);
            // Deeper teal-turquoise channel center, brighter aqua shallows & delicate edge foam along quay walls
            float shallow = smoothstep(0.45, 0.99, bankDist);
            float foamEdge = smoothstep(0.88, 1.01, bankDist) * (0.55 + 0.45 * sin(wp.y * 9.0 - uWaterTime * 2.2));
            vec3 deepCol = mix(vec3(0.04, 0.52, 0.64), vec3(0.03, 0.22, 0.38), uWaterNight);
            vec3 shallowCol = mix(vec3(0.16, 0.78, 0.84), vec3(0.07, 0.36, 0.48), uWaterNight);
            vec3 waterCol = mix(deepCol, shallowCol, shallow);
            waterCol += vec3(0.32, 0.48, 0.50) * shimmer * mix(0.28, 0.16, uWaterNight);
            waterCol = mix(waterCol, vec3(0.82, 0.96, 0.98), foamEdge * mix(0.38, 0.18, uWaterNight));
            diffuseColor.rgb = waterCol;`
          );
      };
      std.customProgramCacheKey = () => 'see-python-river-water-v1';
      std.needsUpdate = true;
      waterMatRef = std;
    }
  });

  // =========================================================================
  // Lively Promenade & Road Details Group (instanced studs + riverside strollers + fireflies)
  // =========================================================================
  const lifeGroup = new THREE.Group();
  lifeGroup.name = 'PromenadeAndRoadLife';

  // A) Recessed Waterfront Boardwalk Edge Footlights (along both banks of the S-curve boardwalk!)
  const studPositions: [number, number, number][] = [];
  for (let z = -9.6; z <= 9.6; z += 1.2) {
    const rx = riverCenterXThree(z);
    const by = boardwalkTopY(z);
    studPositions.push([rx - 1.09, by + 0.008, z]);
    studPositions.push([rx + 1.09, by + 0.008, z]);
  }
  const studGeo = new THREE.CylinderGeometry(0.026, 0.03, 0.014, 10);
  const studMat = new THREE.MeshStandardMaterial({
    color: 0xd9a85c,
    emissive: 0xffcf70,
    emissiveIntensity: 0.12,
    roughness: 0.35,
    metalness: 0.55,
  });
  const studMesh = new THREE.InstancedMesh(studGeo, studMat, studPositions.length);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < studPositions.length; i++) {
    const [x, y, z] = studPositions[i];
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    studMesh.setMatrixAt(i, dummy.matrix);
  }
  studMesh.instanceMatrix.needsUpdate = true;
  lifeGroup.add(studMesh);

  // B) Sleek Reflective Road Cat's-Eye Studs along avenue edges (skipping all T-junction openings!)
  const catEyePositions: [number, number, number][] = [];
  for (const xLine of [-15.05, -3.35, 3.35, 15.05]) {
    const isWest = xLine < 0;
    const isInner = Math.abs(xLine) < 5;
    for (let z = -5.8; z <= 6.2; z += 1.5) {
      const nearWestTee = isWest && Math.abs(z - 3.0) < 0.95;
      const nearEastTee = !isWest && Math.abs(z + 3.0) < 0.95;
      // Place studs only on unbroken curb edges (never across a T-junction entrance)
      const skipLeft = (isWest && isInner && nearWestTee) || (!isWest && !isInner && nearEastTee);
      const skipRight = (isWest && !isInner && nearWestTee) || (!isWest && isInner && nearEastTee);
      if (!skipLeft) catEyePositions.push([xLine - 0.45, 0.025, z]);
      if (!skipRight) catEyePositions.push([xLine + 0.45, 0.025, z]);
    }
  }
  const catEyeGeo = new THREE.BoxGeometry(0.024, 0.008, 0.044);
  const catEyeMat = new THREE.MeshStandardMaterial({
    color: 0xd8e6f5,
    emissive: 0x62e8ff,
    emissiveIntensity: 0.08,
    roughness: 0.25,
    metalness: 0.4,
  });
  const catEyeMesh = new THREE.InstancedMesh(
    catEyeGeo,
    catEyeMat,
    catEyePositions.length
  );
  for (let i = 0; i < catEyePositions.length; i++) {
    const [x, y, z] = catEyePositions[i];
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    catEyeMesh.setMatrixAt(i, dummy.matrix);
  }
  catEyeMesh.instanceMatrix.needsUpdate = true;
  lifeGroup.add(catEyeMesh);

  // C) 6 Charming Miniature Park Strollers walking calmly along BOTH West & East riverside wooden boardwalks!
  const strollerConfigs = [
    { bank: -1, lane: -1.36, zMin: -9.4, zMax: 9.4, z: -5.2, dir: 1, speed: 0.42, coat: 0xe86f51, hat: 0x264653, phase: 0.0 },
    { bank: -1, lane: -1.52, zMin: -9.4, zMax: 9.4, z: 3.4, dir: -1, speed: 0.36, coat: 0x2a9d8f, hat: 0xf4a261, phase: 1.7 },
    { bank: -1, lane: -1.42, zMin: -9.4, zMax: 7.4, z: 6.2, dir: -1, speed: 0.39, coat: 0xe9c46a, hat: 0x3b4d63, phase: 3.1 },
    { bank: 1, lane: 1.38, zMin: -9.4, zMax: 9.4, z: -2.6, dir: 1, speed: 0.40, coat: 0x457b9d, hat: 0xf1faee, phase: 0.8 },
    { bank: 1, lane: 1.54, zMin: -9.4, zMax: 9.4, z: 5.8, dir: -1, speed: 0.35, coat: 0xd96b96, hat: 0x2c3e50, phase: 2.5 },
    { bank: 1, lane: 1.44, zMin: -9.4, zMax: 7.4, z: -7.6, dir: 1, speed: 0.44, coat: 0x6c8ef5, hat: 0xffcf56, phase: 4.2 },
  ];

  const strollers = strollerConfigs.map((cfg) => {
    const fig = createStrollerFigure(cfg.coat, cfg.hat);
    lifeGroup.add(fig.root);
    return { ...cfg, ...fig };
  });

  // D) Drifting Waterfront Ambience Motes (sunlit pollen/water glints by day, warm golden fireflies by night!)
  const MOTE_COUNT = 34;
  const moteGeo = new THREE.SphereGeometry(0.022, 8, 8);
  const moteMat = new THREE.MeshBasicMaterial({
    color: 0xfff5c2,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  });
  const moteMesh = new THREE.InstancedMesh(moteGeo, moteMat, MOTE_COUNT);
  const rand = mulberry32(99123);
  const motes = Array.from({ length: MOTE_COUNT }, (_, i) => ({
    bank: i % 2 === 0 ? -1 : 1,
    offset: 0.85 + rand() * 1.15,
    baseZ: -9.2 + rand() * 18.4,
    baseY: 0.22 + rand() * 0.72,
    speed: 0.55 + rand() * 0.75,
    phase: rand() * Math.PI * 2,
  }));
  lifeGroup.add(moteMesh);

  let isNightState = false;

  const setNightMode = (isNight: boolean) => {
    isNightState = isNight;
    nightMixUniform.value = isNight ? 1.0 : 0.0;
    studMat.emissiveIntensity = isNight ? 2.4 : 0.12;
    catEyeMat.emissiveIntensity = isNight ? 1.35 : 0.08;
    moteMat.color.setHex(isNight ? 0xffe478 : 0xfffbe6);
    moteMat.opacity = isNight ? 0.86 : 0.36;
    if (asphaltMatRef) {
      asphaltMatRef.needsUpdate = false;
    }
    if (waterMatRef) {
      waterMatRef.roughness = isNight ? 0.11 : 0.16;
    }
  };

  const update = (dt: number, elapsed: number) => {
    waterTimeUniform.value = elapsed;

    // Advance strollers smoothly along the S-curve timber promenades
    for (const st of strollers) {
      st.z += st.dir * st.speed * dt;
      if (st.z >= st.zMax) {
        st.z = st.zMax;
        st.dir = -1;
      } else if (st.z <= st.zMin) {
        st.z = st.zMin;
        st.dir = 1;
      }
      const x = riverCenterXThree(st.z) + st.lane;
      const y = boardwalkTopY(st.z);
      st.root.position.set(x, y, st.z);

      const aheadZ = st.z + st.dir * 0.15;
      const aheadX = riverCenterXThree(aheadZ) + st.lane;
      const yaw = Math.atan2(aheadX - x, aheadZ - st.z);
      st.root.rotation.y = yaw;

      // Gentle walking stride bob & leg swing
      const stride = elapsed * st.speed * 13.5 + st.phase;
      st.leftLeg.rotation.x = Math.sin(stride) * 0.42;
      st.rightLeg.rotation.x = -Math.sin(stride) * 0.42;
      st.body.position.y = Math.abs(Math.sin(stride)) * 0.014;
    }

    // Float gentle waterfront sparkles / night fireflies
    for (let i = 0; i < MOTE_COUNT; i++) {
      const m = motes[i];
      const z = m.baseZ + Math.sin(elapsed * 0.25 * m.speed + m.phase) * 0.55;
      const x =
        riverCenterXThree(z) +
        m.bank * (m.offset + Math.cos(elapsed * 0.65 * m.speed + m.phase) * 0.22);
      const y = m.baseY + Math.sin(elapsed * 1.35 * m.speed + m.phase) * 0.14;
      const twinkle =
        (isNightState ? 0.72 : 0.45) +
        0.48 * Math.sin(elapsed * 2.6 * m.speed + m.phase);
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(Math.max(0.12, twinkle));
      dummy.updateMatrix();
      moteMesh.setMatrixAt(i, dummy.matrix);
    }
    moteMesh.instanceMatrix.needsUpdate = true;
  };

  return {
    lifeGroup,
    update,
    setNightMode,
    dispose: () => {
      asphaltTex.dispose();
      stoneTex.dispose();
      timberTex.dispose();
      studGeo.dispose();
      studMat.dispose();
      catEyeGeo.dispose();
      catEyeMat.dispose();
      moteGeo.dispose();
      moteMat.dispose();
      for (const st of strollers) {
        st.root.traverse((o) => {
          if ((o as THREE.Mesh).isMesh) {
            const mesh = o as THREE.Mesh;
            mesh.geometry.dispose();
            if (Array.isArray(mesh.material)) {
              mesh.material.forEach((m) => m.dispose());
            } else {
              mesh.material.dispose();
            }
          }
        });
      }
    },
  };
}
