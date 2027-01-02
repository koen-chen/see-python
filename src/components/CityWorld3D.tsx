import { createBayOceanEnvironment } from '../lib/bayOcean';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import type { Chapter } from '../types';
import cityTrafficPaths from '../data/cityTrafficPaths.json';
import cityColliders from '../data/cityColliders.json';
import cityBuildings from '../data/cityBuildings.json';
import {
  ROBOT_COLLISION_RADIUS,
  findCityPath,
  moveRobotWithCollision,
  resolveRobotCollision,
} from '../lib/cityCollision';
import {
  createCloudMesh,
  createRobotRig,
  createBaySky,
  hasWebGLSupport,
  setupCinemaRenderer,
  bayHorizon,
  blendColor,
  type WorldThemeMode,
} from '../lib/threeHelpers';
import {
  createLawnPbrTextures,
  createLivingGrassField,
  enhanceIslandLawnMesh,
  type LivingGrassField,
} from '../lib/grassField';
import { createMonumentCelebration } from '../lib/monumentCelebration';
import {
  enhanceCitySurfacesAndPromenade,
  type CitySurfaceSystem,
} from '../lib/citySurfaces';
import { IsometricCityMap } from './IsometricCityMap';

interface CityWorld3DProps {
  chapters: Chapter[];
  completedEpisodes: Set<number>;
  selectedChapterId: number;
  activeStageFilter: number | null;
  themeMode: WorldThemeMode;
  resetSignal: number;
  suppressInlineLoader?: boolean;
  onLoadProgress?: (percent: number, stageLabel: string) => void;
  onSceneReady?: () => void;
  onSelectChapter: (chapterId: number) => void;
  onEnterChapter: (chapterId: number) => void;
}

interface BuildingSpec3D {
  chapterId: number;
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  district: 1 | 2 | 3 | 4;
}

// Exact Three.js Y-up coordinates exported from our V13 18-building bespoke Blender city (city_v11.glb)
const BUILDINGS_3D: BuildingSpec3D[] = cityBuildings as BuildingSpec3D[];

// Special completion monument standing on Plot 19 beside Compass Plaza (Blender (5.52, -0.65) -> Three.js (5.52, 0, +0.65))
const MONUMENT_3D = {
  x: 5.52,
  z: 0.65,
  w: 1.45,
  d: 1.45,
  h: 4.849703788757324, // Evaluated GLB summit, including the star edging
  logoY: 3.99,
  plaqueY: 0.831,
  plaqueDepth: 0.275,
};

// Four tapered throws in monument-local space. Each fan ends in the plaque
// plane, so even the widest part of the beam cannot overshoot the lettering.
function createPlaqueBeams() {
  const pixels = new Uint8Array(64 * 64 * 4);
  for (let y = 0; y < 64; y++) {
    for (let x = 0; x < 64; x++) {
      const edge = Math.abs((x + 0.5) / 32 - 1);
      const feather = 1 - THREE.MathUtils.smoothstep(edge, 0.15, 1);
      pixels.set([255, 84, 6, 184 * feather * (1 - 0.8 * y / 64)], (64 * y + x) * 4);
    }
  }
  const map = new THREE.DataTexture(pixels, 64, 64);
  map.magFilter = map.minFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  const material = new THREE.MeshBasicMaterial({
    map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide, toneMapped: false,
  });
  material.forceSinglePass = true;
  const positions: number[] = [], uv: number[] = [], indices: number[] = [];
  for (const face of [-1, 1]) {
    const target = new THREE.Vector3(0, MONUMENT_3D.plaqueY, face * MONUMENT_3D.plaqueDepth);
    for (const side of [-1, 1]) {
      const pivot = new THREE.Vector3(side * 0.195, 0.382, face * 0.53);
      const axis = target.clone().sub(pivot).normalize();
      const lens = pivot.addScaledVector(axis, 0.05);
      const right = new THREE.Vector3().crossVectors(axis, THREE.Object3D.DEFAULT_UP).normalize();
      const up = new THREE.Vector3().crossVectors(right, axis);
      // Crossed translucent slices give the cone depth from oblique views.
      for (let i = 0; i < 3; i++) {
        const u = Math.cos(i * Math.PI / 3), v = Math.sin(i * Math.PI / 3);
        const n = positions.length / 3;
        for (const sign of [-1, 1]) {
          const start = lens.clone().addScaledVector(right, sign * u * 0.033)
            .addScaledVector(up, sign * v * 0.033);
          positions.push(...start.toArray(), sign * u * 0.18, target.y + sign * v * 0.085, target.z);
          const s = (sign + 1) / 2;
          uv.push(s, 0, s, 1);
        }
        indices.push(n, n+1, n+2, n+2, n+1, n+3);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  const beams = new THREE.Mesh(geometry, material);
  beams.position.set(MONUMENT_3D.x, 0, MONUMENT_3D.z);
  return beams;
}

function createMonumentMotes() {
  const crownCount = 12, risingCount = 10;
  const mesh = new THREE.InstancedMesh(
    new THREE.OctahedronGeometry(1),
    new THREE.MeshStandardMaterial({ metalness: 0.55, roughness: 0.24, toneMapped: false }),
    crownCount + risingCount
  );
  // StandardMaterial normally applies instance colors to diffuse light only.
  mesh.material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      'totalEmissiveRadiance = diffuseColor.rgb * 1.25;'
    );
  };
  mesh.position.set(MONUMENT_3D.x, 0, MONUMENT_3D.z);
  mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 3, 0), 2.4);
  const mote = new THREE.Object3D();
  const color = new THREE.Color();
  for (let i = 0; i < mesh.count; i++) {
    mesh.setColorAt(i, color.setHex(i % 2 ? 0xffb21a : i < crownCount ? 0x16efee : 0x307aff));
  }
  function update(time: number, fade: number) {
    mesh.visible = fade > 0;
    if (!mesh.visible) return;
    for (let i = 0; i < mesh.count; i++) {
      const crown = i < crownCount;
      const phase = crown ? i / crownCount : (time * 0.14 + i / risingCount) % 1;
      const angle = crown ? phase * Math.PI * 2 + time * 0.35 : i * 2.4 + time * 0.18;
      const radius = crown ? 0.84 : 0.43;
      const y = crown ? MONUMENT_3D.logoY + 0.32 * Math.sin(angle + 0.6) : 1.32 + phase * 2.12;
      const size = fade * (crown ? 0.034 + 0.009 * Math.sin(time * 3 + i) : 0.018 * Math.sin(phase * Math.PI));
      mote.position.set(radius * Math.cos(angle), y, radius * Math.sin(angle));
      mote.rotation.y = angle + time;
      mote.scale.set(size, size * 1.65, size);
      mote.updateMatrix();
      mesh.setMatrixAt(i, mote.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }
  return { mesh, update };
}

// Three.js +Z is south. Rotate the local door offset with the Blender site.
const EAST_FACING = new Set([11]);
const WEST_FACING = new Set([6, 7, 9, 13, 14, 16]);
const NORTH_FACING = new Set([15]);
const DOOR_X: Record<number, number> = { 1: -0.438, 2: -0.26, 4: 0.46, 11: -0.38, 12: 0.32 };

function buildingFront(spec: BuildingSpec3D, pad = 0) {
  const { chapterId: id, x, z, w, d } = spec;
  const offset = DOOR_X[id] ?? 0;
  if (EAST_FACING.has(id)) return { x: x + w / 2 + pad, z: z - offset };
  if (WEST_FACING.has(id)) return { x: x - w / 2 - pad, z: z + offset };
  if (NORTH_FACING.has(id)) return { x: x - offset, z: z - d / 2 - pad };
  return { x: x + offset, z: z + d / 2 + pad };
}

function getBuildingFrontStand(spec: BuildingSpec3D, pad = 0.85) {
  const { x, z } = buildingFront(spec, pad);
  return resolveRobotCollision(x, z, ROBOT_COLLISION_RADIUS + 0.14);
}

const STAGE_CAMERA_TARGETS: Record<
  number,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  0: { pos: [0, 34, 29], target: [0, 0.2, 0.4] },
  1: { pos: [-10, 11.8, 17.5], target: [-8.86, 0.6, 6] },
  2: { pos: [-10, 15, 9], target: [-9.2, 1, -3.8] },
  3: { pos: [11, 16, 17], target: [9.25, 0.8, 4] },
  4: { pos: [12, 17, 9], target: [9.4, 1.35, -4.3] },
};

const RIVER_LAMPS: { num: number; x: number; z: number }[] = (
  cityColliders.circles ?? []
)
  .filter((c) => /^RiverLamp_\d{2}$/.test(c.id))
  .map((c) => ({
    num: parseInt(c.id.slice(-2), 10),
    x: c.x,
    z: c.z,
  }))
  .sort((a, b) => a.num - b.num);

const ROAD_LAMPS = cityColliders.circles.filter(c => /^RoadLamp_[WENS]\d{2}$/.test(c.id));

function createRiverLampBadgeTexture(num: number): THREE.CanvasTexture {
  const size = 96;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const isOdd = num % 2 === 1;

  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 38, 0, Math.PI * 2);
  ctx.fillStyle = isOdd ? 'rgba(245, 158, 11, 0.94)' : 'rgba(6, 182, 212, 0.94)';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();

  ctx.font = '800 42px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillStyle = '#091527';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(num), size / 2, size / 2 + 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const STAGE_SIGN_COLORS: Record<number, { bg: string; glow: string; hex: number }> = {
  1: { bg: '#f59e0b', glow: '#fbbf24', hex: 0xf59e0b },
  2: { bg: '#06b6d4', glow: '#2be8d8', hex: 0x06b6d4 },
  3: { bg: '#8b5cf6', glow: '#a78bfa', hex: 0x8b5cf6 },
  4: { bg: '#10b981', glow: '#4ef5bc', hex: 0x10b981 },
};

function createBuildingSignTexture(
  chapterId: number,
  zoneName: string,
  stageId: number,
  opts: { isNight: boolean; isSelected: boolean; isStageMatch: boolean; isLit: boolean }
): { texture: THREE.CanvasTexture; aspect: number } {
  const numText = String(chapterId).padStart(2, '0');
  const labelText = opts.isLit ? `${zoneName} ★` : zoneName;
  const stagePalette = STAGE_SIGN_COLORS[stageId] ?? STAGE_SIGN_COLORS[1];

  const height = 136;
  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');
  const font = '700 44px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif';
  let textW = labelText.length * 44;
  if (mctx) {
    mctx.font = font;
    textW = Math.ceil(mctx.measureText(labelText).width);
  }
  const badgeW = 78;
  const padX = 24;
  const gap = 18;
  const pillW = padX + badgeW + gap + textW + padX + 8;
  const width = Math.max(320, pillW + 24);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const rx = (width - pillW) / 2;
  const ry = 16;
  const rh = height - 32;
  const radius = rh / 2;

  const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };

  // Soft outer glow & shadow
  ctx.save();
  ctx.shadowColor = opts.isSelected
    ? 'rgba(43, 232, 216, 0.72)'
    : opts.isNight
      ? 'rgba(6, 182, 212, 0.45)'
      : 'rgba(15, 23, 42, 0.35)';
  ctx.shadowBlur = opts.isSelected ? 18 : 12;
  ctx.shadowOffsetY = 3;

  // Frosted dark-sapphire architectural glass plaque (crisp contrast over bright white roofs & night sky)
  roundRect(rx, ry, pillW, rh, radius);
  const bgGrad = ctx.createLinearGradient(rx, ry, rx, ry + rh);
  if (opts.isSelected) {
    bgGrad.addColorStop(0, 'rgba(12, 36, 62, 0.96)');
    bgGrad.addColorStop(1, 'rgba(8, 25, 46, 0.96)');
  } else if (opts.isNight) {
    bgGrad.addColorStop(0, 'rgba(10, 22, 44, 0.93)');
    bgGrad.addColorStop(1, 'rgba(7, 16, 34, 0.93)');
  } else {
    bgGrad.addColorStop(0, 'rgba(18, 33, 56, 0.88)');
    bgGrad.addColorStop(1, 'rgba(12, 24, 44, 0.88)');
  }
  ctx.fillStyle = bgGrad;
  ctx.fill();
  ctx.restore();

  // Crisp luminous border
  roundRect(rx, ry, pillW, rh, radius);
  ctx.lineWidth = opts.isSelected ? 5 : opts.isStageMatch ? 4 : 2.5;
  ctx.strokeStyle = opts.isSelected
    ? '#2be8d8'
    : opts.isStageMatch
      ? '#ff9e44'
      : opts.isNight
        ? stagePalette.glow
        : 'rgba(148, 226, 255, 0.65)';
  ctx.stroke();

  // Left numbered badge pill (01..18)
  const bx = rx + 16;
  const by = ry + 16;
  const bh = rh - 32;
  roundRect(bx, by, badgeW, bh, bh / 2);
  ctx.fillStyle = opts.isSelected ? '#2be8d8' : stagePalette.bg;
  ctx.fill();

  ctx.font = '800 38px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillStyle = opts.isSelected ? '#072235' : '#0b1426';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(numText, bx + badgeW / 2, by + bh / 2 + 1);

  // Building name label
  ctx.font = font;
  ctx.fillStyle = opts.isSelected ? '#ffffff' : '#f1f7ff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(labelText, bx + badgeW + gap, ry + rh / 2 + 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return { texture, aspect: width / height };
}

function createMonumentSignTexture(
  doneCount: number,
  totalCount: number,
  opts: { isNight: boolean; isLit: boolean; isPreviewing: boolean }
): { texture: THREE.CanvasTexture; aspect: number } {
  const badgeText = opts.isLit ? '★' : 'PY';
  const labelText = opts.isLit
    ? opts.isPreviewing
      ? 'Python 纪念碑 · 点亮预览'
      : 'Python 纪念碑 · 已点亮'
    : `Python 纪念碑 · ${doneCount}/${totalCount}`;

  const height = 136;
  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');
  const font = '700 42px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif';
  let textW = labelText.length * 40;
  if (mctx) {
    mctx.font = font;
    textW = Math.ceil(mctx.measureText(labelText).width);
  }
  const badgeW = 78;
  const padX = 24;
  const gap = 16;
  const pillW = padX + badgeW + gap + textW + padX + 8;
  const width = Math.max(360, pillW + 24);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const rx = (width - pillW) / 2;
  const ry = 16;
  const rh = height - 32;
  const radius = rh / 2;

  const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };

  ctx.save();
  ctx.shadowColor = opts.isLit
    ? 'rgba(255, 201, 51, 0.78)'
    : opts.isNight
      ? 'rgba(126, 246, 232, 0.35)'
      : 'rgba(15, 23, 42, 0.35)';
  ctx.shadowBlur = opts.isLit ? 20 : 12;
  ctx.shadowOffsetY = 3;

  roundRect(rx, ry, pillW, rh, radius);
  const bgGrad = ctx.createLinearGradient(rx, ry, rx, ry + rh);
  if (opts.isLit) {
    bgGrad.addColorStop(0, 'rgba(16, 40, 74, 0.96)');
    bgGrad.addColorStop(1, 'rgba(10, 24, 52, 0.96)');
  } else {
    bgGrad.addColorStop(0, 'rgba(22, 34, 52, 0.88)');
    bgGrad.addColorStop(1, 'rgba(14, 23, 38, 0.88)');
  }
  ctx.fillStyle = bgGrad;
  ctx.fill();
  ctx.restore();

  roundRect(rx, ry, pillW, rh, radius);
  ctx.lineWidth = opts.isLit ? 5 : 2.5;
  ctx.strokeStyle = opts.isLit ? '#ffc933' : 'rgba(186, 205, 228, 0.58)';
  ctx.stroke();

  const bx = rx + 16;
  const by = ry + 16;
  const bh = rh - 32;
  roundRect(bx, by, badgeW, bh, bh / 2);
  if (opts.isLit) {
    const bGrad = ctx.createLinearGradient(bx, by, bx + badgeW, by + bh);
    bGrad.addColorStop(0, '#2f7cf6');
    bGrad.addColorStop(1, '#ffc933');
    ctx.fillStyle = bGrad;
  } else {
    ctx.fillStyle = '#475b75';
  }
  ctx.fill();

  ctx.font = '800 36px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillStyle = opts.isLit ? '#07172b' : '#e2ecf8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, bx + badgeW / 2, by + bh / 2 + 1);

  ctx.font = font;
  ctx.fillStyle = opts.isLit ? '#fff7d6' : '#dce8f6';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(labelText, bx + badgeW + gap, ry + rh / 2 + 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return { texture, aspect: width / height };
}

function riverCenterXThree(zThree: number): number {
  const yBlender = -zThree;
  return 0.76 * Math.sin(0.395 * yBlender + 0.2);
}

const BRIDGE_X = 0.76 * Math.sin(0.395 * -9.0 + 0.2);
const BRIDGE_Z = 9.0;
const BRIDGE_HALF_L = BRIDGE_X - -2.65;
const BRIDGE_HALF_R = 2.65 - BRIDGE_X;
const BRIDGE_PLATEAU = 0.16;
const BRIDGE_ARCH = 0.54;
const BRIDGE_RAMP_N = 1.8;

function smoothstep01(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function getBridgeRise(x: number, z: number): number {
  // Match north_approach() from the avenue lane edge to the seawall.
  if (Math.abs(x + 9.2) <= .7 && z < -9.49 && z >= -10.8) {
    const t = (-z - 9.49) / 1.31;
    return .259 * (.55 * t + .45 * smoothstep01(t));
  }
  // Blender y = -z, SOUTH = -9.0 -> Three.js BRIDGE_Z = +9.0; north of T-junction is z < 8.3
  if (z < BRIDGE_Z - 0.7) {
    const ax = Math.abs(x);
    if (ax >= 2.6 && ax <= 4.1 && z > BRIDGE_Z - 0.7 - BRIDGE_RAMP_N) {
      const t = 1 - (BRIDGE_Z - 0.7 - z) / BRIDGE_RAMP_N;
      return BRIDGE_PLATEAU * smoothstep01(t);
    }
    return 0;
  }
  if (x >= -2.65 && x <= 2.65) {
    const u =
      x < BRIDGE_X
        ? (BRIDGE_X - x) / BRIDGE_HALF_L
        : (x - BRIDGE_X) / BRIDGE_HALF_R;
    const t = 1 - Math.pow(u, 1.25);
    return BRIDGE_PLATEAU + (BRIDGE_ARCH - BRIDGE_PLATEAU) * smoothstep01(t);
  }
  if ((x >= -4.05 && x < -2.65) || (x > 2.65 && x <= 4.05)) {
    return BRIDGE_PLATEAU;
  }
  if (x > -6.05 && x < -4.05) {
    return BRIDGE_PLATEAU * smoothstep01((x - -6.05) / 2.0);
  }
  if (x > 4.05 && x < 5.15) {
    return BRIDGE_PLATEAU * smoothstep01((5.15 - x) / 1.1);
  }
  return 0;
}

function createRadialGlowTexture(
  innerColor: string,
  midColor: string
): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.32, midColor);
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createRiverChannelBuoy() {
  const root = new THREE.Group();
  root.name = 'RiverChannelBuoy';
  const float = new THREE.Group();
  root.add(float);
  const paint = new THREE.MeshStandardMaterial({
    color: 0xe82b22, roughness: 0.32,
  });
  const stripe = new THREE.MeshStandardMaterial({ color: 0xfff9e8 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x506577, metalness: 0.72, roughness: 0.3 });
  const beacon = new THREE.MeshStandardMaterial({ color: 0xffe4a4, emissive: 0xffb343 });
  function part(geometry: THREE.BufferGeometry, material: THREE.Material, y: number) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.y = y;
    float.add(mesh);
    return mesh;
  }
  part(new THREE.SphereGeometry(0.08, 24, 12), paint, 0.018).scale.y = 0.62;
  part(new THREE.CylinderGeometry(0.064, 0.076, 0.034, 24), paint, 0.05);
  part(new THREE.CylinderGeometry(0.05, 0.064, 0.04, 24), stripe, 0.087);
  part(new THREE.CylinderGeometry(0.037, 0.05, 0.036, 24), paint, 0.125);
  for (let i = 0; i < 4; i++) {
    const angle = i * Math.PI / 2;
    const post = part(new THREE.CylinderGeometry(0.003, 0.004, 0.063, 8), steel, 0.174);
    post.position.set(0.026 * Math.cos(angle), post.position.y, 0.026 * Math.sin(angle));
  }
  part(new THREE.CylinderGeometry(0.037, 0.037, 0.011, 16), steel, 0.207);
  part(new THREE.SphereGeometry(0.024, 16, 12), beacon, 0.236);

  // Anchor the waves to the canal surface, independent of the rocking float.
  const rings = [0, 0.5].map(() => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 48),
      new THREE.MeshBasicMaterial({ color: 0xc4ffff, transparent: true, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2;
    root.add(ring);
    return ring;
  });
  return { root, float, beacon, rings, dispose() {
    root.removeFromParent();
    root.traverse(obj => {
      if (obj instanceof THREE.Mesh) obj.geometry.dispose();
    });
    for (const mat of [paint, stripe, steel, beacon, ...rings.map(r => r.material)]) mat.dispose();
  }};
}

function createDeliveryDrone(glow: THREE.Texture) {
  const store = BUILDINGS_3D.find(b => b.chapterId === 2)!;
  const hub = BUILDINGS_3D.find(b => b.chapterId === 15)!;
  const dx = hub.x - store.x;
  const dz = hub.z - store.z;
  const heading = Math.atan2(dx, dz);
  const speed = 2.1;
  const ramp = 1.2;
  const lift = 1.7;
  const hoverY = 2.6;
  const cruiseY = 5.4; // Clear the 4.85 m monument even with the hanging parcel.
  const dwell = 1.8;
  const flight = Math.hypot(dx, dz) / speed + ramp;
  const leg = 2 * lift + flight + dwell;

  const drone = new THREE.Group();
  drone.name = 'DeliveryDrone';
  drone.scale.setScalar(2.6);
  const accentHex = 0x28eedc;
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xfaf5ec, roughness: 0.28 });
  const armMat = new THREE.MeshStandardMaterial({ color: 0x3f586e, roughness: 0.45, metalness: 0.5 });
  const ledMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 1.8,
  });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.048, 0.14), bodyMat);
  body.castShadow = true;
  drone.add(body);

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(.116, .014, .144), armMat);
  chassis.position.y = -.02;
  drone.add(chassis);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(.022, 10, 10), ledMat);
  beacon.position.set(0, -.026, .077);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glow, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  halo.scale.setScalar(0.19);
  beacon.add(halo);
  drone.add(beacon);

  // Kraft parcel with a wraparound packing strap
  const parcel = new THREE.Mesh(
    new THREE.BoxGeometry(0.082, 0.065, 0.082),
    new THREE.MeshStandardMaterial({ color: 0xe39642, roughness: 0.65, emissive: 0x492404 })
  );
  parcel.position.y = -0.06;
  parcel.castShadow = true;
  parcel.add(new THREE.Mesh(new THREE.BoxGeometry(.016, .067, .084), bodyMat));
  drone.add(parcel);

  const rotors: THREE.Mesh[] = [];
  for (const [sx, sz] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.012, 0.13), armMat);
    arm.position.set(sx * 0.06, 0.01, sz * 0.06);
    arm.rotation.y = sx * sz > 0 ? Math.PI / 4 : -Math.PI / 4;
    drone.add(arm);

    const rotor = new THREE.Mesh(new THREE.BoxGeometry(.116, .005, .016), armMat);
    rotor.position.set(sx * .095, .024, sz * .095);
    rotor.add(new THREE.Mesh(new THREE.CylinderGeometry(.011, .011, .026, 10), bodyMat));
    drone.add(rotor);
    rotors.push(rotor);
  }

  // Integral of smoothstep velocity, joining constant-speed cruise at ramp.
  function distanceTime(seconds: number) {
    if (seconds >= ramp) return seconds - ramp / 2;
    const u = seconds / ramp;
    return ramp * u ** 3 * (1 - u / 2);
  }

  function update(t: number, night: number) {
    const phase = t % leg;
    const returning = Math.floor(t / leg) % 2 === 1;
    const elapsed = THREE.MathUtils.clamp(phase - lift, 0, flight);
    const remaining = flight - elapsed;
    const progress = elapsed < flight / 2
      ? distanceTime(elapsed) / (flight - ramp)
      : 1 - distanceTime(remaining) / (flight - ramp);
    const along = returning ? 1 - progress : progress;
    const height = smoothstep01(Math.min(phase, leg - dwell - phase) / lift);
    const turn = smoothstep01((phase - leg + dwell) / dwell);
    const pitch = .105 * smoothstep01(Math.min(elapsed, remaining) / ramp);
    const altitude = THREE.MathUtils.lerp(hoverY, cruiseY, height) + .026 * Math.sin(t * 2);
    drone.position.set(store.x + along * dx, altitude, store.z + along * dz);
    drone.rotation.set(pitch, heading + Math.PI * (returning ? 1 - turn : turn), 0, 'YXZ');
    rotors.forEach((rotor, i) => {
      rotor.rotation.y = t * (i === 0 || i === 3 ? 13 : -13);
    });
    halo.material.opacity = .46 + .32 * night + .09 * Math.sin(t * 3);
  }

  function dispose() {
    drone.traverse(child => {
      if (child instanceof THREE.Mesh) child.geometry.dispose();
    });
    for (const mat of [bodyMat, armMat, ledMat, parcel.material, halo.material]) mat.dispose();
  }
  return { group: drone, update, dispose };
}

let cachedCityGltfPromise: Promise<THREE.Group | null> | null = null;
let cachedPodGltfPromise: Promise<THREE.Group | null> | null = null;
const modelProgressListeners = new Map<string, Set<(ratio: number) => void>>();
const modelProgressState = new Map<string, number>();

function loadDracoModel(
  name: string,
  onProgress?: (ratio: number) => void
): Promise<THREE.Group | null> {
  if (onProgress) {
    const existing = modelProgressState.get(name);
    if (existing !== undefined) onProgress(existing);
    let set = modelProgressListeners.get(name);
    if (!set) {
      set = new Set();
      modelProgressListeners.set(name, set);
    }
    set.add(onProgress);
  }

  const startLoad = async (): Promise<THREE.Group | null> => {
    const draco = new DRACOLoader().setDecoderPath('./draco/');
    try {
      const loader = new GLTFLoader().setDRACOLoader(draco);
      const gltf = await loader.loadAsync(
        `./models/${name}.glb?v=${__ASSET_VER__}`,
        (evt) => {
          const ratio =
            evt.lengthComputable && evt.total > 0
              ? Math.min(1, evt.loaded / evt.total)
              : Math.min(0.92, evt.loaded / (name === 'city_v11' ? 2_200_000 : 350_000));
          modelProgressState.set(name, ratio);
          modelProgressListeners.get(name)?.forEach((cb) => cb(ratio));
        }
      );
      modelProgressState.set(name, 1);
      modelProgressListeners.get(name)?.forEach((cb) => cb(1));
      return gltf.scene;
    } catch {
      modelProgressState.set(name, 1);
      modelProgressListeners.get(name)?.forEach((cb) => cb(1));
      return null;
    } finally {
      draco.dispose();
    }
  };

  if (name === 'city_v11') {
    return (cachedCityGltfPromise ??= startLoad());
  }
  if (name === 'autonomous_pod') {
    return (cachedPodGltfPromise ??= startLoad());
  }
  return startLoad();
}

export const CityWorld3D: React.FC<CityWorld3DProps> = ({
  chapters,
  completedEpisodes,
  selectedChapterId,
  activeStageFilter,
  themeMode,
  resetSignal,
  suppressInlineLoader = false,
  onLoadProgress,
  onSceneReady,
  onSelectChapter,
  onEnterChapter,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglOk] = useState<boolean>(() => hasWebGLSupport());
  const [hoveredChapter, setHoveredChapter] = useState<Chapter | null>(null);
  const [hoveredMonument, setHoveredMonument] = useState(false);
  const [monumentCardOpen, setMonumentCardOpen] = useState(false);
  const [previewMonumentLit, setPreviewMonumentLit] = useState(false);
  const [cityLoaded, setCityLoaded] = useState(false);

  const totalEpisodesCount = chapters.reduce(
    (sum, ch) => sum + ch.episodeIds.length,
    0
  );
  const completedCount = completedEpisodes.size;
  const isAllCoursesCompleted =
    totalEpisodesCount > 0 && completedCount >= totalEpisodesCount;
  const effectiveMonumentLit = isAllCoursesCompleted || previewMonumentLit;

  const selectedRef = useRef(selectedChapterId);
  const filterRef = useRef(activeStageFilter);
  const completedRef = useRef(completedEpisodes);
  const monumentLitRef = useRef(effectiveMonumentLit);
  const monumentPreviewRef = useRef(previewMonumentLit);
  const themeRef = useRef(themeMode);
  const onSelectRef = useRef(onSelectChapter);
  const onEnterRef = useRef(onEnterChapter);
  const onLoadProgressRef = useRef(onLoadProgress);
  const onSceneReadyRef = useRef(onSceneReady);

  const cameraGoalRef = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const robotPathRef = useRef<{ x: number; z: number }[]>([]);
  const rebuildOverlaysRef = useRef<(() => void) | null>(null);
  const applyMonumentStateRef = useRef<(() => void) | null>(null);

  selectedRef.current = selectedChapterId;
  filterRef.current = activeStageFilter;
  completedRef.current = completedEpisodes;
  monumentLitRef.current = effectiveMonumentLit;
  monumentPreviewRef.current = previewMonumentLit;
  // Submit the first blend frame in the same commit as the theme button.
  const renderThemeRef = useRef<(() => void) | null>(null);
  useLayoutEffect(() => {
    themeRef.current = themeMode;
    renderThemeRef.current?.();
  }, [themeMode]);
  onSelectRef.current = onSelectChapter;
  onEnterRef.current = onEnterChapter;
  onLoadProgressRef.current = onLoadProgress;
  onSceneReadyRef.current = onSceneReady;

  useEffect(() => {
    if (!webglOk) {
      onLoadProgressRef.current?.(100, '城市地图已就绪');
      onSceneReadyRef.current?.();
    }
  }, [webglOk]);

  // Stage spotlight fly-to
  useEffect(() => {
    const preset = STAGE_CAMERA_TARGETS[activeStageFilter ?? 0];
    cameraGoalRef.current = {
      pos: new THREE.Vector3(...preset.pos),
      target: new THREE.Vector3(...preset.target),
    };
    rebuildOverlaysRef.current?.();
  }, [activeStageFilter]);

  // Reset full-city overview on button click
  useEffect(() => {
    if (resetSignal === 0) return;
    const preset = STAGE_CAMERA_TARGETS[0];
    cameraGoalRef.current = {
      pos: new THREE.Vector3(...preset.pos),
      target: new THREE.Vector3(...preset.target),
    };
  }, [resetSignal]);

  // Mount and returning from a stage must leave the overview preset intact.
  const previousChapter = useRef(selectedChapterId);
  useEffect(() => {
    const spec = BUILDINGS_3D.find((b) => b.chapterId === selectedChapterId);
    const changed = previousChapter.current !== selectedChapterId;
    previousChapter.current = selectedChapterId;
    if (changed && spec && activeStageFilter === null) {
      cameraGoalRef.current = {
        pos: new THREE.Vector3(spec.x - 4.2, 11.2, spec.z + 12.2),
        target: new THREE.Vector3(spec.x + 0.6, 0.7, spec.z),
      };
    }
    rebuildOverlaysRef.current?.();
  }, [selectedChapterId, activeStageFilter]);

  useEffect(() => {
    rebuildOverlaysRef.current?.();
    applyMonumentStateRef.current?.();
  }, [completedEpisodes, previewMonumentLit]);

  useEffect(() => {
    if (!webglOk) return;
    const el = containerRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    const width = el.clientWidth || window.innerWidth;
    const height = el.clientHeight || window.innerHeight;
    // Reserve space on either side of the centered view for the desktop HUD.
    // Widen the lens only when the side panels would cover the outer chapters.
    const framingFov = (w: number, h: number) => {
      const side = w > 900 ? 350 + 18 : 0;
      const aspect = (w - 2 * side) / h;
      const fov = 2 * Math.atan(Math.tan(Math.PI / 12) * 1.32 / aspect);
      return THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(fov), 30, 44);
    };
    const camera = new THREE.PerspectiveCamera(framingFov(width, height), width / height, 0.1, 400);
    camera.position.set(...STAGE_CAMERA_TARGETS[0].pos);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const pmrem = setupCinemaRenderer(renderer, scene);

    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    // Sky Dome
    let themeProgress = Number(themeRef.current === 'night');
    let nightBlend = themeProgress;
    const skyDome = createBaySky();
    const bay = createBayOceanEnvironment();
    scene.add(skyDome.sky, bay.group);

    // OrbitControls — supports smooth horizontal ground panning (Right-drag / Shift+drag / Space+drag) & top-down overview
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.enablePan = true;
    controls.screenSpacePanning = false;
    controls.panSpeed = 1.2;
    controls.maxPolarAngle = Math.PI / 2 - .105;
    controls.minPolarAngle = 0.08;
    controls.minDistance = 7.5;
    controls.maxDistance = 68;
    controls.target.set(...STAGE_CAMERA_TARGETS[0].target);

    const stopFly = () => {
      cameraGoalRef.current = null;
    };
    controls.addEventListener('start', stopFly);

    // Crisp sunlit Silicon Valley architectural maquette lighting rig
    const hemiLight = new THREE.HemisphereLight(0xf6fbff, 0xa2bc9a, 0.94);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff7ec, 1.88);
    sunLight.position.set(-14, 24, 16);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 80;
    sunLight.shadow.camera.left = -21;
    sunLight.shadow.camera.right = 21;
    sunLight.shadow.camera.top = 17;
    sunLight.shadow.camera.bottom = -17;
    sunLight.shadow.bias = -0.00035;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0xb8dcff, 0.55);
    rimLight.position.set(14, 14, -14);
    scene.add(rimLight);

    // Ground walkable collider plane covering the 33m x 21.6m V13 island (for click-to-walk!)
    const walkPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(32.5, 21.2),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    walkPlane.rotation.x = -Math.PI / 2;
    walkPlane.position.set(0, 0.04, 0);
    scene.add(walkPlane);

    // Subtle drifting 3D clouds high above the skyline
    const clouds: { mesh: THREE.Group; speed: number; baseX: number }[] = [];
    const cloudConfigs: [number, number, number, number][] = [
      [-16, 16.0, -11, 0.22],
      [3, 17.2, -13, 0.16],
      [16, 15.6, -7, 0.2],
      [-9, 16.4, -18, 0.18],
    ];
    for (const [cx, cy, cz, sp] of cloudConfigs) {
      const c = createCloudMesh();
      c.position.set(cx, cy, cz);
      c.scale.setScalar(1.35);
      scene.add(c);
      clouds.push({ mesh: c, speed: sp, baseX: cx });
    }

    // Click-to-walk destination pulse ring
    const destRing = new THREE.Mesh(
      new THREE.RingGeometry(0.192, 0.288, 32),
      new THREE.MeshBasicMaterial({
        color: 0x2be8d8,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
      })
    );
    destRing.rotation.x = -Math.PI / 2;
    destRing.position.y = 0.09;
    scene.add(destRing);

    // Selection Halos, Stage Highlights & Mastery Gems overlay group
    const overlaysGroup = new THREE.Group();
    scene.add(overlaysGroup);
    let activeHalo: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial> | null = null;
    const masteryGems: THREE.Mesh[] = [];

    const chapterMap = new Map(chapters.map((c) => [c.id, c]));
    const clickableMeshes: THREE.Object3D[] = [];

    // Fallback invisible hitboxes immediately active even during the ~300ms GLB load
    const hitboxGroup = new THREE.Group();
    scene.add(hitboxGroup);
    for (const spec of BUILDINGS_3D) {
      const hb = new THREE.Mesh(
        new THREE.BoxGeometry(spec.w, Math.max(1.2, spec.h), spec.d),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hb.position.set(spec.x, Math.max(1.2, spec.h) / 2, spec.z);
      hb.userData = { chapterId: spec.chapterId };
      hitboxGroup.add(hb);
      clickableMeshes.push(hb);
    }
    // Invisible hitbox for Python_Monument (Plot 19 beside Compass Plaza)
    const monumentHb = new THREE.Mesh(
      new THREE.BoxGeometry(MONUMENT_3D.w, MONUMENT_3D.h, MONUMENT_3D.d),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    monumentHb.position.set(MONUMENT_3D.x, MONUMENT_3D.h / 2, MONUMENT_3D.z);
    monumentHb.userData = { isMonument: true };
    hitboxGroup.add(monumentHb);
    clickableMeshes.push(monumentHb);

    // Load our V13 18-Building Bespoke Blender City GLB + Night Illumination & Python Monument Registry
    const cityHolder = new THREE.Group();
    scene.add(cityHolder);
    let disposed = false;

    const WARM_BUILDINGS = new Set([1, 3, 5, 6, 7, 8, 9, 13]);
    type NightEmissiveRec = {
      mat: THREE.MeshStandardMaterial;
      baseIntensity: number;
      kind:
        | 'lamp'
        | 'lampAccent'
        | 'cabin'
        | 'sign24Bg'
        | 'sign24Logo'
        | 'building'
        | 'fountain'
        | 'compass';
    };
    type NightGlassRec = {
      mat: THREE.MeshStandardMaterial;
      warm: boolean;
    };
    type MonumentRole = 'blue' | 'gold' | 'beacon' | 'strip' | 'text' | 'lens';
    const monumentRoles = new Map<string, MonumentRole>([
      ['City.2f7cf6', 'blue'],
      ['City.ffc933', 'gold'],
      ['City.7ef6e8', 'beacon'],
      ['City.ffd978', 'strip'],
      ['City.fff7df', 'text'],
      ['City.ffe8a6', 'lens'],
    ] as const);
    type MonumentEmissiveRec = {
      mat: THREE.MeshStandardMaterial;
      role: MonumentRole;
      litColor: THREE.Color;
    };
    const nightEmissives: NightEmissiveRec[] = [];
    const nightGlasses: NightGlassRec[] = [];
    const monumentEmissives: MonumentEmissiveRec[] = [];
    let eastYachtNode: THREE.Object3D | null = null;
    let baseY = 0;
    let monumentLogoNode: THREE.Object3D | null = null;
    const lawnTextures = createLawnPbrTextures();
    let livingGrass: LivingGrassField | null = null;
    let lawnMaterial: THREE.MeshStandardMaterial | null = null;
    let citySurfaces: CitySurfaceSystem | null = null;

    // Keep the shader light counts constant even in broad daylight.
    const nightLightsGroup = new THREE.Group();
    const nightDecorGroup = new THREE.Group();
    scene.add(nightLightsGroup, nightDecorGroup);

    const glowTexWarm = createRadialGlowTexture(
      'rgba(255, 244, 198, 1)',
      'rgba(255, 196, 86, 0.48)'
    );
    const glowTexCyan = createRadialGlowTexture(
      'rgba(210, 255, 250, 0.95)',
      'rgba(56, 224, 245, 0.44)'
    );
    const glowTexIndigo = createRadialGlowTexture(
      'rgba(218, 224, 255, 0.95)',
      'rgba(116, 132, 255, 0.45)'
    );
    const glowTexCoral = createRadialGlowTexture(
      'rgba(255, 220, 200, 0.95)',
      'rgba(255, 108, 72, 0.46)'
    );
    const nightPoolGeo = new THREE.CircleGeometry(1, 24);
    const nightDecor = new Map<THREE.Material, number>();

    const addNightPool = (
      x: number,
      z: number,
      radius: number,
      tex: THREE.CanvasTexture,
      opacity = 0.52,
      y = 0.034
    ) => {
      const m = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      nightDecor.set(m, opacity);
      const disc = new THREE.Mesh(nightPoolGeo, m);
      disc.rotation.x = -Math.PI / 2;
      disc.position.set(x, y, z);
      disc.scale.setScalar(radius);
      nightDecorGroup.add(disc);
    };

    const addNightHalo = (
      x: number,
      y: number,
      z: number,
      scale: number,
      tex: THREE.CanvasTexture,
      opacity = 0.92
    ) => {
      const m = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      nightDecor.set(m, opacity);
      const sp = new THREE.Sprite(m);
      sp.position.set(x, y, z);
      sp.scale.set(scale, scale, 1);
      sp.renderOrder = 12;
      nightDecorGroup.add(sp);
    };

    // Bollard lenses in pier(), converted from Blender Y to Three.js Z.
    for (const [x, z] of [[16.79, 1.18], [17.12, 0.31], [17.53, -2.12], [18.28, -1.16], [19.68, -1.17]]) {
      addNightHalo(x, 0.325, z, 0.48, glowTexWarm, 0.82);
    }
    const pierLight = new THREE.PointLight(0xffc277, 1.15, 3.1, 2);
    pierLight.position.set(18.52, 0.86, -0.68);
    nightLightsGroup.add(pierLight);

    // 1) All 10 Riverfront Streetlamps (RiverLamp_01..10): bulb halo + golden boardwalk ground spill + paired PointLights
    for (const rl of RIVER_LAMPS) {
      const isWest = rl.num % 2 === 1;
      const headX = rl.x;
      addNightHalo(headX, 1.06, rl.z, 0.72, glowTexWarm, 0.95);
      addNightPool(headX, rl.z, 1.35, glowTexWarm, 0.56, 0.036);
      if (isWest) {
        const pairLight = new THREE.PointLight(0xffcf78, 2.35, 7.2, 1.7);
        pairLight.position.set(riverCenterXThree(rl.z), 1.65, rl.z);
        nightLightsGroup.add(pairLight);
      }
    }

    // Blender lamp heads extend 0.214 along local +X, towards the avenue.
    for (const { id, x, z } of ROAD_LAMPS) {
      const horizontal = /^RoadLamp_[NS]/.test(id);
      const dx = horizontal ? 0 : -Math.sign(x);
      const dz = horizontal ? -Math.sign(z) : 0;
      const headX = x + dx * 0.214;
      const headZ = z + dz * 0.214;
      addNightHalo(headX, 1.09, headZ, 0.74, glowTexWarm, 0.96);
      addNightPool(headX + dx * 0.36, headZ + dz * 0.36, 1.65, glowTexWarm, 0.54, 0.036);
      if (horizontal) {
        const light = new THREE.PointLight(0xffcf78, 1.65, 3.8, 1.7);
        light.position.set(headX, 1.04, headZ);
        nightLightsGroup.add(light);
      }
    }
    for (const [lx, lz] of [
      [-15.1, -3.8],
      [-15.1, 3.6],
      [15.1, -3.8],
      [15.1, 3.6],
    ] as const) {
      const roadLight = new THREE.PointLight(0xffcf78, 2.4, 9.0, 1.7);
      roadLight.position.set(lx, 1.75, lz);
      nightLightsGroup.add(roadLight);
    }

    // 2) All 18 Buildings: front doorway spill pool + front fascia signage wash halo + iconic landmark beacons
    for (const spec of BUILDINGS_3D) {
      const isWarm = WARM_BUILDINGS.has(spec.chapterId);
      const tex =
        spec.chapterId === 18
          ? glowTexIndigo
          : isWarm
            ? glowTexWarm
            : glowTexCyan;

      // Ground light spill right outside each building's real front entrance door
      const front = buildingFront(spec, 0.34);
      addNightPool(front.x, front.z, 1.18, tex, 0.44, 0.033);

      // Subtle architectural fascia wash (skip 02 Convenience Store so its backlit 24 sign stays razor-sharp)
      if (spec.chapterId !== 2) {
        const signY = Math.min(spec.h * 0.72, 1.38);
        const { x: signX, z: signZ } = buildingFront(spec);
        addNightHalo(signX, signY, signZ, 0.74, tex, 0.26);
      }
    }

    // Iconic landmark night beacons & plaza lighting
    const b02 = BUILDINGS_3D.find((b) => b.chapterId === 2);
    if (b02) {
      // Soft downward storefront light below the 24h awning (no additive sprite over the 24 letters!)
      const storeLight = new THREE.PointLight(0xfff0d4, 1.45, 4.2, 1.8);
      storeLight.position.set(b02.x - 0.15, 0.86, b02.z + 1.05);
      nightLightsGroup.add(storeLight);
    }
    const b05 = BUILDINGS_3D.find((b) => b.chapterId === 5);
    if (b05) {
      addNightHalo(b05.x, 3.28, b05.z, 1.35, glowTexWarm, 0.98);
      const beaconLight = new THREE.PointLight(0xffcb66, 3.2, 8.5, 1.7);
      beaconLight.position.set(b05.x, 3.32, b05.z);
      nightLightsGroup.add(beaconLight);
    }
    const b16 = BUILDINGS_3D.find((b) => b.chapterId === 16);
    if (b16) {
      addNightHalo(b16.x, 3.54, b16.z, 0.65, glowTexCoral, 0.95);
      addNightHalo(b16.x, 2.38, b16.z, 1.15, glowTexCyan, 0.72);
    }
    const b18 = BUILDINGS_3D.find((b) => b.chapterId === 18);
    if (b18) {
      addNightHalo(b18.x, 4.18, b18.z, 1.45, glowTexWarm, 0.88);
      const hqLight = new THREE.PointLight(0xffd27a, 3.0, 9.5, 1.6);
      hqLight.position.set(b18.x, 4.25, b18.z);
      nightLightsGroup.add(hqLight);
    }
    // Fountain & Compass plaza ambient night pools
    addNightPool(-9.2, -1.35, 2.2, glowTexCyan, 0.5, 0.04);
    addNightPool(8.08, 2.15, 2.0, glowTexWarm, 0.42, 0.04);

    // A soft horizontal slit masks the steep uplight so it misses the stone below the text.
    const slit = new Uint8Array(64 * 4);
    for (let row = 0; row < 64; row++) {
      const edge = Math.abs((row + 0.5) / 64 - 0.5);
      const transmission = 1 - THREE.MathUtils.smoothstep(edge, 0.056, 0.075);
      slit.fill(Math.round(255 * transmission), row * 4, (row + 1) * 4);
    }
    const plaqueMask = new THREE.DataTexture(slit, 1, 64);
    plaqueMask.minFilter = plaqueMask.magFilter = THREE.LinearFilter;
    plaqueMask.needsUpdate = true;

    // One short throw per pair of bollards. The target sits on the lettering plane.
    const plaqueLights = [-1, 1].map((face) => {
      const { x, z, plaqueY, plaqueDepth } = MONUMENT_3D;
      const light = new THREE.SpotLight(0xffcf82, 0, 0.76, 0.72, 0.12, 2);
      light.map = plaqueMask;
      light.shadow.camera.near = 0.01;
      light.position.set(x, 0.382, z + face * 0.53);
      light.target.position.set(x, plaqueY, z + face * plaqueDepth);
      scene.add(light, light.target);
      return light;
    });

    const beams = createPlaqueBeams();
    const motes = createMonumentMotes();
    scene.add(beams, motes.mesh);

    const monumentBasePoolMat = new THREE.MeshBasicMaterial({
      map: glowTexWarm,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const monumentBasePool = new THREE.Mesh(nightPoolGeo, monumentBasePoolMat);
    monumentBasePool.rotation.x = -Math.PI / 2;
    monumentBasePool.position.set(MONUMENT_3D.x, 0.036, MONUMENT_3D.z);
    monumentBasePool.scale.setScalar(1.6);
    scene.add(monumentBasePool);

    // Top-of-monument fireworks blossoms & 3D tumbling colorful confetti ribbons (plays 3 rounds per ignition)
    const monumentCelebration = createMonumentCelebration(
      MONUMENT_3D.x,
      MONUMENT_3D.h + 0.04,
      MONUMENT_3D.z
    );
    scene.add(monumentCelebration.group);

    // 5 strategic district architectural uplights so Chinese signboards & shopfronts glow warmly at night
    const districtLights: [number, number, number, number, number, number][] = [
      [-8.86, 2.6, 6, 0xffd082, 2.4, 10.5],  // SW commercial row (01-04)
      [-9.2, 3.0, -3.8, 0x9ce2ff, 2.0, 10.5], // West Fountain Park (05–09)
      [9.25, 2.6, 6.2, 0xffd488, 2.3, 10.5],   // SE Transit & workshops (10–13)
      [9.4, 2.8, 0.8, 0xa8d8ff, 2.1, 10.0],   // East Compass Plaza (14/15)
      [9.4, 3.4, -5.8, 0x9be6ff, 2.4, 10.5],  // NE Tech Skyline (16–18)
    ];
    for (const [lx, ly, lz, col, inten, dist] of districtLights) {
      const pl = new THREE.PointLight(col, inten, dist, 1.7);
      pl.position.set(lx, ly, lz);
      nightLightsGroup.add(pl);
    }

    let cityDone = false;
    let podDone = false;
    let robotDone = false;
    let signaledReady = false;
    let cityDownloadRatio = 0;
    let podDownloadRatio = 0;
    let readyRaf1 = 0;
    let readyRaf2 = 0;
    let secondaryFallbackTimer: number | undefined;

    const emitLoadProgress = (overrideLabel?: string, overridePct?: number) => {
      if (disposed || signaledReady) return;
      const computed = Math.round(
        10 +
          cityDownloadRatio * 56 +
          (cityDone ? 14 : 0) +
          podDownloadRatio * 6 +
          (podDone ? 4 : 0) +
          (robotDone ? 5 : 0)
      );
      const pct = overridePct ?? Math.min(95, computed);
      const label =
        overrideLabel ??
        (!cityDone
          ? cityDownloadRatio < 0.85
            ? '正在加载 3D 城市建筑与海湾地貌…'
            : '正在装配草坪纹理与街景灯光…'
          : !podDone || !robotDone
            ? '正在唤醒陪学小猫「小墨」与城市街景…'
            : '正在编译光影着色器并渲染首帧…');
      onLoadProgressRef.current?.(pct, label);
    };

    const trySignalSceneReady = () => {
      if (disposed || signaledReady || !cityDone || !podDone || !robotDone) return;
      signaledReady = true;
      window.clearTimeout(secondaryFallbackTimer);
      onLoadProgressRef.current?.(97, '正在编译光影着色器并渲染首帧…');
      applyTheme();
      applyMonumentStateRef.current?.();
      nightDecorGroup.visible = true;
      renderer.compile(scene, camera);
      renderer.render(scene, camera);
      nightDecorGroup.visible = nightBlend > 0;
      renderer.render(scene, camera);
      readyRaf1 = window.requestAnimationFrame(() => {
        if (disposed) return;
        readyRaf2 = window.requestAnimationFrame(() => {
          if (disposed) return;
          onLoadProgressRef.current?.(100, '所有场景已渲染完成，欢迎漫游！');
          onSceneReadyRef.current?.();
        });
      });
    };

    const onCityProgress = (ratio: number) => {
      cityDownloadRatio = Math.max(cityDownloadRatio, ratio);
      emitLoadProgress();
    };
    const onPodProgress = (ratio: number) => {
      podDownloadRatio = Math.max(podDownloadRatio, ratio);
      emitLoadProgress();
    };
    emitLoadProgress('正在加载 3D 城市建筑与海湾地貌…', 12);

    void loadDracoModel('city_v11', onCityProgress).then((template) => {
      if (disposed) return;
      if (!template) {
        cityReady = true;
        cityDone = true;
        setCityLoaded(true);
        trySignalSceneReady();
        return;
      }
      const cityModel = template.clone(true);
      const clonedMatMap = new Map<string, THREE.Material>();

      // Walk the GLB hierarchy, enable shadows, clone materials for live Day/Night switching, and tag Building_01..18!
      cityModel.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.castShadow = true;
          mesh.receiveShadow = true;

          // Identify owner node (Building_XX, Python_Monument, RiverLamp_XX, Fountain, Compass)
          let ownerKind:
            | 'lamp'
            | 'yacht'
            | 'building'
            | 'monument'
            | 'fountain'
            | 'compass'
            | 'other' = 'other';
          let buildingId = 0;
          let cur: THREE.Object3D | null = mesh;
          while (cur) {
            const bm = cur.name.match(/^Building_(\d{2})/);
            if (bm) {
              buildingId = parseInt(bm[1], 10);
              ownerKind = 'building';
              mesh.userData = { chapterId: buildingId };
              clickableMeshes.push(mesh);
              break;
            }
            if (cur.name === 'Python_Monument_Logo') {
              monumentLogoNode = cur;
            }
            if (cur.name === 'Python_Monument' || cur.name === 'Python_Monument_Logo') {
              ownerKind = 'monument';
              mesh.userData = { isMonument: true };
              clickableMeshes.push(mesh);
              break;
            }
            if (cur.name === 'East_Yacht') {
              eastYachtNode = cur;
              baseY = cur.position.y;
              ownerKind = 'yacht';
              break;
            }
            if (cur.name === 'East_Yacht_Marina' || /^(RiverLamp|RoadLamp)_/.test(cur.name)) {
              ownerKind = 'lamp';
              break;
            }
            if (cur.name === 'Fountain') {
              ownerKind = 'fountain';
              break;
            }
            if (cur.name === 'Compass') {
              ownerKind = 'compass';
              break;
            }
            cur = cur.parent;
          }

          // Clone material(s) per owner & template material so lamps, fountain, monument, and each building toggle independently
          const processMat = (raw: THREE.Material): THREE.Material => {
            const matKey = `${ownerKind}:${buildingId}:${raw.uuid}`;
            const existing = clonedMatMap.get(matKey);
            if (existing) return existing;
            const cloned = raw.clone();
            clonedMatMap.set(matKey, cloned);
            if ((cloned as THREE.MeshStandardMaterial).isMeshStandardMaterial) {
              const std = cloned as THREE.MeshStandardMaterial;
              if (ownerKind === 'monument') {
                const role = monumentRoles.get(std.name);
                if (role) {
                  if (role !== 'text' && role !== 'lens') {
                    // Scale overbright RGB together so amber stays amber instead of clipping to yellow.
                    std.onBeforeCompile = (shader) => {
                      shader.fragmentShader = shader.fragmentShader.replace(
                        '#include <tonemapping_fragment>',
                        'gl_FragColor.rgb /= max(1.0, max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b)));'
                      );
                    };
                  }
                  monumentEmissives.push({ mat: std, role, litColor: new THREE.Color(monumentPalette[role].lit) });
                }
                return cloned;
              }
              if (ownerKind === 'yacht') {
                const glass = std.name.startsWith('City.123651');
                if (glass) std.emissive.setHex(0xffb456);
                if (glass || std.emissive.getHex() !== 0) {
                  nightEmissives.push({
                    mat: std, baseIntensity: std.emissiveIntensity, kind: glass ? 'cabin' : 'lampAccent',
                  });
                }
                return cloned;
              }
              const hasEmissive =
                std.emissive &&
                (std.emissive.r > 0.005 || std.emissive.g > 0.005 || std.emissive.b > 0.005);
              if (hasEmissive) {
                const isLampBulb =
                  ownerKind === 'lamp' && std.name.startsWith('City.ffe2a2');
                const isLampAccent =
                  ownerKind === 'lamp' && !isLampBulb;
                const isSign24Bg =
                  ownerKind === 'building' &&
                  buildingId === 2 &&
                  /^City\.fffff6\b/.test(std.name);
                const isSign24Logo =
                  ownerKind === 'building' &&
                  buildingId === 2 &&
                  /^City\.(008f4c|f2540c|00c972|ff7426)\b/.test(std.name);
                nightEmissives.push({
                  mat: std,
                  baseIntensity: std.emissiveIntensity || 1.0,
                  kind: isLampBulb
                    ? 'lamp'
                    : isLampAccent
                      ? 'lampAccent'
                      : isSign24Bg
                        ? 'sign24Bg'
                        : isSign24Logo
                          ? 'sign24Logo'
                          : ownerKind === 'fountain'
                            ? 'fountain'
                            : ownerKind === 'compass'
                              ? 'compass'
                              : 'building',
                });
              } else if (
                ownerKind === 'building' &&
                std.transparent &&
                std.opacity < 0.72
              ) {
                nightGlasses.push({
                  mat: std,
                  warm: WARM_BUILDINGS.has(buildingId),
                });
              }
            }
            return cloned;
          };

          if (Array.isArray(mesh.material)) {
            mesh.material = mesh.material.map(processMat);
          } else if (mesh.material) {
            mesh.material = processMat(mesh.material);
            if (
              (mesh.material as THREE.MeshStandardMaterial).isMeshStandardMaterial &&
              /^City\.84bc82\b/i.test(mesh.material.name)
            ) {
              const grassMat = mesh.material as THREE.MeshStandardMaterial;
              enhanceIslandLawnMesh(mesh, grassMat, lawnTextures);
              lawnMaterial = grassMat;
            }
          }
        }
      });

      cityHolder.add(cityModel);
      cityModel.updateMatrixWorld(true);
      citySurfaces = enhanceCitySurfacesAndPromenade(cityModel);
      const road = Array.from(clonedMatMap.values()).find(mat => /^City\.27364b\b/i.test(mat.name));
      if (road instanceof THREE.MeshStandardMaterial) bay.bindRoad(road);
      cityHolder.add(citySurfaces.lifeGroup);
      livingGrass = createLivingGrassField(cityModel);
      cityHolder.add(livingGrass.group);
      applyTheme();
      applyMonumentStateRef.current?.();
      // Draw zero-opacity decorations once to upload glow maps and buffers
      // that compile() alone doesn't initialize for hidden meshes.
      nightDecorGroup.visible = true;
      renderer.compile(scene, camera);
      renderer.render(scene, camera);
      nightDecorGroup.visible = nightBlend > 0;
      cityReady = true;
      cityDone = true;
      scheduleSignWarmup();
      setCityLoaded(true);
      emitLoadProgress();
      if (!podDone || !robotDone) {
        secondaryFallbackTimer = window.setTimeout(() => {
          podDone = true;
          robotDone = true;
          trySignalSceneReady();
        }, 6000);
      }
      trySignalSceneReady();
    });

    // One robotaxi. Use the route tangent for steering and both axle contacts
    // for pitch, so the car stays planted across the bridge crest.
    const trafficCurve = new THREE.CatmullRomCurve3(
      cityTrafficPaths.grandLoop.points.map(([x, z], i, points) => {
        // Ease 8 cm towards the centre line at the two tight bridge turns
        // to keep the front and rear overhangs clear of the outer curb.
        const distance = Math.hypot(Math.abs(x) - 3.35, z - BRIDGE_Z);
        const inset = 0.08 * (1 - THREE.MathUtils.smoothstep(distance, 0.7, 2));
        const [ax, az] = points[(i + points.length - 1) % points.length];
        const [bx, bz] = points[(i + 1) % points.length];
        const k = inset / Math.hypot(bx - ax, bz - az);
        return new THREE.Vector3(x + (bz - az) * k, 0, z - (bx - ax) * k);
      }),
      true, 'centripetal'
    );
    trafficCurve.arcLengthDivisions = cityTrafficPaths.grandLoop.points.length * 4;
    const trafficSpeedU = 1.35 / trafficCurve.getLength();
    const podRoot = new THREE.Group();
    const podAhead = new THREE.Vector3();
    const podLeds: THREE.MeshStandardMaterial[] = [];
    function positionPod(u: number) {
      const pos = trafficCurve.getPointAt(u, podRoot.position);
      const dir = trafficCurve.getTangentAt(u, podAhead);
      const axle = 0.302;
      const front = getBridgeRise(pos.x + axle * dir.x, pos.z + axle * dir.z);
      const rear = getBridgeRise(pos.x - axle * dir.x, pos.z - axle * dir.z);
      pos.y = cityTrafficPaths.asphaltY + (front + rear) / 2;
      dir.y = (front - rear) / (2 * axle);
      podRoot.lookAt(dir.add(pos));
    }

    const buoy = createRiverChannelBuoy();
    const buoyHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexWarm, blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    buoyHalo.position.y = 0.236;
    buoyHalo.scale.setScalar(0.53);
    buoy.float.add(buoyHalo);
    scene.add(buoy.root);

    const drone = createDeliveryDrone(glowTexCyan);
    scene.add(drone.group);

    const beamMat = new THREE.MeshBasicMaterial({
      map: glowTexWarm, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 1.04), beamMat);
    beam.rotation.x = -Math.PI / 2;
    beam.position.set(0, 0.014, 0.81);
    nightDecor.set(beamMat, 0.48);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: glowTexWarm, color: 0x101521, transparent: true, opacity: 0.85, depthWrite: false,
    });
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.59, 1.29), shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.009;
    // Low, soft spill from the two LED strips. Keep the sprites attached
    // through daylight so switching themes only changes opacity.
    for (const front of [true, false]) {
      const mat = new THREE.SpriteMaterial({
        map: glowTexWarm, color: front ? 0xf1fbff : 0xff1422,
        blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0,
      });
      nightDecor.set(mat, front ? 0.42 : 0.66);
      for (const x of [-0.14, 0, 0.14]) {
        const glow = new THREE.Sprite(mat);
        glow.position.set(x, front ? 0.136 : 0.193, front ? 0.498 : -0.489);
        glow.scale.setScalar(0.21);
        podRoot.add(glow);
      }
    }
    void loadDracoModel('autonomous_pod', onPodProgress).then((template) => {
      if (disposed) return;
      if (template) {
        const car = template.clone(true);
        car.traverse((obj) => {
          if (!(obj instanceof THREE.Mesh)) return;
          obj.castShadow = obj.receiveShadow = true;
          if (/^Robotaxi_(Front|Rear)LED/.test(obj.material.name)) {
            obj.material = obj.material.clone();
            obj.material.toneMapped = false;
            podLeds.push(obj.material);
          }
        });
        podRoot.add(car, shadow, beam);
        scene.add(podRoot);
        applyTheme();
      }
      podDone = true;
      emitLoadProgress();
      trySignalSceneReady();
    });

    // Persistent holographic architectural signboards (01..18 + building name) above every building!
    const signboardsGroup = new THREE.Group();
    scene.add(signboardsGroup);
    const signTextureCache = new Map<string, { texture: THREE.CanvasTexture; aspect: number }>();
    const riverLampTexCache = new Map<number, THREE.CanvasTexture>();
    const signEntries: {
      chapterId: number;
      spec: BuildingSpec3D;
      sprite: THREE.Sprite;
      stemMat: THREE.MeshBasicMaterial;
      dotMat: THREE.MeshBasicMaterial;
    }[] = [];

    const stemGeo = new THREE.CylinderGeometry(0.013, 0.013, 0.44, 8);
    const dotGeo = new THREE.SphereGeometry(0.04, 10, 10);

    for (const spec of BUILDINGS_3D) {
      const ch = chapterMap.get(spec.chapterId);
      if (!ch) continue;
      const stageColor = (STAGE_SIGN_COLORS[ch.stageId] ?? STAGE_SIGN_COLORS[1]).hex;

      const stemMat = new THREE.MeshBasicMaterial({
        color: stageColor,
        transparent: true,
        opacity: 0.72,
      });
      const anchor = buildingFront(spec);
      const stem = new THREE.Mesh(stemGeo, stemMat);
      stem.position.set(anchor.x, spec.h + 0.18, anchor.z);
      signboardsGroup.add(stem);

      const dotMat = new THREE.MeshBasicMaterial({ color: stageColor });
      const dot = new THREE.Mesh(dotGeo, dotMat);
      dot.position.set(anchor.x, spec.h - 0.02, anchor.z);
      signboardsGroup.add(dot);

      const spriteMat = new THREE.SpriteMaterial({
        transparent: true,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(spriteMat);
      sprite.position.set(anchor.x, spec.h + 0.58, anchor.z);
      sprite.userData = { chapterId: spec.chapterId };
      signboardsGroup.add(sprite);
      clickableMeshes.push(sprite);

      signEntries.push({ chapterId: spec.chapterId, spec, sprite, stemMat, dotMat });
    }

    // Floating signboard above Python_Monument showing completion progress or lit celebration
    const monumentStemMat = new THREE.MeshBasicMaterial({
      color: 0x94a8c4,
      transparent: true,
      opacity: 0.72,
    });
    const monumentStem = new THREE.Mesh(stemGeo, monumentStemMat);
    monumentStem.position.set(MONUMENT_3D.x, MONUMENT_3D.h + 0.22, MONUMENT_3D.z);
    signboardsGroup.add(monumentStem);

    const monumentDotMat = new THREE.MeshBasicMaterial({ color: 0x94a8c4 });
    const monumentDot = new THREE.Mesh(dotGeo, monumentDotMat);
    monumentDot.position.set(MONUMENT_3D.x, MONUMENT_3D.h + 0.02, MONUMENT_3D.z);
    signboardsGroup.add(monumentDot);

    const monumentSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ transparent: true, depthWrite: false })
    );
    monumentSprite.position.set(MONUMENT_3D.x, MONUMENT_3D.h + 0.62, MONUMENT_3D.z);
    monumentSprite.userData = { isMonument: true };
    signboardsGroup.add(monumentSprite);
    clickableMeshes.push(monumentSprite);

    const monumentPalette = {
      blue:   { dormant: 0x4e6078, lit: 0x2f7cf6, glow: 0x1668ff, day: 1.05, night: 1.35 },
      gold:   { dormant: 0x8c8168, lit: 0xffc933, glow: 0xffa600, day: 0.95, night: 1.25 },
      beacon: { dormant: 0x7d929e, lit: 0x5cf5e6, glow: 0x1ae8d8, day: 1.45, night: 1.85 },
      strip:  { dormant: 0x263242, lit: 0xffd04a, glow: 0xff9f1a, day: 1.85, night: 2.20 },
      text:   { dormant: 0xfff7df, lit: 0xfff7df, glow: 0xffe4a0, day: 0.95, night: 1.55 },
      lens:   { dormant: 0x948264, lit: 0xffe8a6, glow: 0xffcf65, day: 2.40, night: 3.20 },
    };
    let ignition = 0;
    const updateMonumentLighting = (dt: number, time: number) => {
      const night = nightBlend;
      ignition = THREE.MathUtils.clamp(ignition + (monumentLitRef.current ? dt : -dt) / 0.7, 0, 1);
      const fade = THREE.MathUtils.smoothstep(ignition, 0, 1);
      for (const { mat, role, litColor } of monumentEmissives) {
        const palette = monumentPalette[role];
        mat.color.setHex(palette.dormant).lerp(litColor, fade);
        mat.emissive.setHex(palette.glow);
        mat.emissiveIntensity = THREE.MathUtils.lerp(
          role === 'lens' ? 0.3 * night : 0, THREE.MathUtils.lerp(palette.day, palette.night, night), fade
        );
        if (role === 'blue' || role === 'gold') {
          mat.roughness = THREE.MathUtils.lerp(0.55, 0.18, fade);
        }
      }
      for (const light of plaqueLights) {
        light.intensity = THREE.MathUtils.lerp(0.32 * night, 3.6 - 0.8 * night, fade);
      }
      beams.visible = fade > 0;
      beams.material.opacity = (0.24 + 0.14 * night) * fade;
      motes.update(time, fade);
      monumentBasePool.visible = fade > 0;
      monumentBasePoolMat.opacity = (0.06 + 0.26 * night) * fade;
    };

    const applyMonumentState = () => {
      updateMonumentLighting(0, 0);
      monumentCelebration.setNightMode(themeRef.current === 'night');
      monumentCelebration.setActive(monumentLitRef.current);
    };
    applyMonumentStateRef.current = applyMonumentState;
    applyMonumentState();

    // Bind the current signs immediately, then rasterize and upload one alternate
    // per task. A very early toggle can use the current map until its pair is ready.
    let cityReady = false;
    let warmTimer: number | undefined;
    let signsNight = nightBlend >= 0.5;
    const signJobs: (() => void)[] = [];
    const signMaps = new Map<THREE.SpriteMaterial, Partial<Record<WorldThemeMode, THREE.Texture>>>();
    const scheduleSignWarmup = () => {
      if (!cityReady || warmTimer !== undefined || !signJobs.length) return;
      warmTimer = window.setTimeout(() => {
        warmTimer = undefined;
        signJobs.shift()?.();
        scheduleSignWarmup();
      }, 0);
    };
    const bindSign = (
      mat: THREE.SpriteMaterial, key: string,
      draw: (isNight: boolean) => { texture: THREE.CanvasTexture; aspect: number }
    ) => {
      const maps: Partial<Record<WorldThemeMode, THREE.Texture>> = {};
      signMaps.set(mat, maps);
      const prepare = (night: boolean) => {
        const mode = night ? 'night' : 'day';
        const id = key + mode;
        let entry = signTextureCache.get(id);
        if (!entry) {
          entry = draw(night);
          signTextureCache.set(id, entry);
          renderer.initTexture(entry.texture);
        }
        maps[mode] = entry.texture;
        if (signsNight === night) mat.map = entry.texture;
        return entry;
      };
      const alternate = !signsNight;
      if (signTextureCache.has(key + (alternate ? 'night' : 'day'))) prepare(alternate);
      else signJobs.push(() => prepare(alternate));
      return prepare(signsNight);
    };

    const rebuildOverlays = () => {
      signJobs.length = 0;
      signMaps.clear();
      while (overlaysGroup.children.length) {
        overlaysGroup.remove(overlaysGroup.children[0]);
      }
      activeHalo = null;
      masteryGems.length = 0;
      const isNight = signsNight;

      for (const spec of BUILDINGS_3D) {
        const ch = chapterMap.get(spec.chapterId);
        if (!ch) continue;

        const doneCount = ch.episodeIds.filter((id) =>
          completedRef.current.has(id)
        ).length;
        const isLit = doneCount === ch.episodeIds.length;
        const isSelected = ch.id === selectedRef.current;
        const isStageMatch =
          filterRef.current !== null && ch.stageId === filterRef.current;

        // Update cached signboard sprite texture & highlight state
        const anchor = buildingFront(spec);
        const signEntry = signEntries.find((s) => s.chapterId === ch.id);
        if (signEntry) {
          const key = `${ch.id}_${isSelected}_${isStageMatch}_${isLit}`;
          const cached = bindSign(signEntry.sprite.material, key, (isNight) =>
            createBuildingSignTexture(ch.id, ch.zone, ch.stageId, {
              isNight, isSelected, isStageMatch, isLit,
            })
          );
          const baseH = isSelected ? 0.52 : 0.43;
          signEntry.sprite.scale.set(baseH * cached.aspect, baseH, 1);
          signEntry.sprite.position.set(
            anchor.x,
            spec.h + (isSelected ? 0.64 : 0.58),
            anchor.z
          );
          signEntry.sprite.renderOrder = isSelected ? 20 : 10;

          const accentHex = isSelected
            ? 0x2be8d8
            : isStageMatch
              ? 0xff9e44
              : (STAGE_SIGN_COLORS[ch.stageId] ?? STAGE_SIGN_COLORS[1]).hex;
          signEntry.stemMat.color.setHex(accentHex);
          signEntry.stemMat.opacity = isSelected ? 0.96 : 0.68;
          signEntry.dotMat.color.setHex(accentHex);
        }

        const radius = Math.max(spec.w, spec.d) * 0.62;

        if (isSelected) {
          // Futuristic glowing cyan double ring around the selected building!
          const halo = new THREE.Mesh(
            new THREE.RingGeometry(radius, radius + 0.24, 44),
            new THREE.MeshBasicMaterial({
              color: isNight ? 0x4ef5bc : 0x0ec5b8,
              side: THREE.DoubleSide,
              transparent: true,
              opacity: 0.92,
            })
          );
          halo.rotation.x = -Math.PI / 2;
          halo.position.set(spec.x, 0.08, spec.z);
          overlaysGroup.add(halo);
          activeHalo = halo;

          // Subtle vertical selection pointer crystal floating cleanly above signboard
          const marker = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.22, 0),
            new THREE.MeshStandardMaterial({
              color: 0x2be8d8,
              emissive: 0x10d4c4,
              emissiveIntensity: 1.4,
              roughness: 0.15,
            })
          );
          marker.position.set(anchor.x, spec.h + 1.12, anchor.z);
          overlaysGroup.add(marker);
          masteryGems.push(marker);
        } else if (isStageMatch) {
          const ring = new THREE.Mesh(
            new THREE.RingGeometry(radius * 0.92, radius * 1.05, 36),
            new THREE.MeshBasicMaterial({
              color: 0xff9e44,
              side: THREE.DoubleSide,
              transparent: true,
              opacity: 0.65,
            })
          );
          ring.rotation.x = -Math.PI / 2;
          ring.position.set(spec.x, 0.075, spec.z);
          overlaysGroup.add(ring);
        }

        if (isLit) {
          const gem = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.22, 0),
            new THREE.MeshStandardMaterial({
              color: 0xffd166,
              emissive: 0xffa600,
              emissiveIntensity: 1.2,
              roughness: 0.15,
            })
          );
          gem.position.set(anchor.x, spec.h + (isSelected ? 1.45 : 1.05), anchor.z);
          overlaysGroup.add(gem);
          masteryGems.push(gem);
        }
      }

      // Highlight the 10 riverfront lamps (1,3,5,7,9 West bank; 2,4,6,8,10 East bank) when Chapter 05 is selected!
      if (selectedRef.current === 5) {
        for (const rl of RIVER_LAMPS) {
          let tex = riverLampTexCache.get(rl.num);
          if (!tex) {
            tex = createRiverLampBadgeTexture(rl.num);
            riverLampTexCache.set(rl.num, tex);
          }
          const badge = new THREE.Sprite(
            new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })
          );
          badge.position.set(rl.x, 1.42, rl.z);
          badge.scale.set(0.36, 0.36, 1);
          badge.renderOrder = 18;
          overlaysGroup.add(badge);

          const pool = new THREE.Mesh(
            new THREE.RingGeometry(0.14, 0.24, 24),
            new THREE.MeshBasicMaterial({
              color: rl.num % 2 === 1 ? 0xf59e0b : 0x2be8d8,
              side: THREE.DoubleSide,
              transparent: true,
              opacity: 0.78,
            })
          );
          pool.rotation.x = -Math.PI / 2;
          pool.position.set(rl.x, 0.045, rl.z);
          overlaysGroup.add(pool);
        }
      }

      // Refresh Python_Monument floating progress / lit signboard
      const mDone = completedRef.current.size;
      const mTotal = chapters.reduce((acc, c) => acc + c.episodeIds.length, 0);
      const mLit = monumentLitRef.current;
      const mPreview = monumentPreviewRef.current && mDone < mTotal;
      const mKey = `monument_${mDone}_${mTotal}_${mLit}_${mPreview}`;
      const mCached = bindSign(monumentSprite.material, mKey, (isNight) =>
        createMonumentSignTexture(mDone, mTotal, {
          isNight, isLit: mLit, isPreviewing: mPreview,
        })
      );
      scheduleSignWarmup();
      const mBaseH = mLit ? 0.48 : 0.41;
      monumentSprite.scale.set(mBaseH * mCached.aspect, mBaseH, 1);
      monumentSprite.renderOrder = mLit ? 22 : 12;
      const mAccent = mLit ? 0xffc933 : 0x94a8c4;
      monumentStemMat.color.setHex(mAccent);
      monumentStemMat.opacity = mLit ? 0.96 : 0.65;
      monumentDotMat.color.setHex(mAccent);
    };

    rebuildOverlaysRef.current = rebuildOverlays;
    rebuildOverlays();

    const fog = new THREE.FogExp2(bayHorizon.day, 0.0045);
    scene.fog = fog;
    const pointLights = nightLightsGroup.children
      .filter((light): light is THREE.PointLight => light instanceof THREE.PointLight)
      .map(light => ({ light, intensity: light.intensity }));
    const mix = (day: number, night: number) => THREE.MathUtils.lerp(day, night, nightBlend);
    const applyTheme = () => {
      skyDome.setNightBlend(nightBlend);
      bay.setNightBlend(nightBlend);
      blendColor(fog.color, bayHorizon.day, bayHorizon.night, nightBlend);
      fog.density = mix(0.0045, 0.006);
      hemiLight.intensity = mix(0.94, 0.48);
      blendColor(hemiLight.color, 0xf6fbff, 0x4b70be, nightBlend);
      sunLight.intensity = mix(1.88, 0.46);
      blendColor(sunLight.color, 0xfff7ec, 0x86b8ff, nightBlend);
      rimLight.intensity = mix(0.55, 0.78);
      scene.environmentIntensity = mix(0.58, 0.28);
      for (const cl of clouds) {
        cl.mesh.visible = nightBlend < 1;
        for (const puff of cl.mesh.children) {
          if (puff instanceof THREE.Mesh) puff.material.opacity = 0.88 * (1 - nightBlend);
        }
      }
      for (const { light, intensity } of pointLights) light.intensity = intensity * nightBlend;
      nightDecorGroup.visible = nightBlend > 0;
      for (const [mat, opacity] of nightDecor) mat.opacity = opacity * nightBlend;
      if (lawnMaterial) blendColor(lawnMaterial.color, 0xffffff, 0xb4cec0, nightBlend);
      livingGrass?.setNightBlend(nightBlend);
      citySurfaces?.setNightBlend(nightBlend);
      for (const led of podLeds) led.emissiveIntensity = mix(1.1, 6);
      if (activeHalo) {
        blendColor(activeHalo.material.color, 0x0ec5b8, 0x4ef5bc, nightBlend);
      }
      if (signsNight !== (nightBlend >= 0.5)) {
        signsNight = nightBlend >= 0.5;
        monumentCelebration.setNightMode(signsNight);
        for (const [mat, maps] of signMaps) {
          const map = signsNight ? maps.night : maps.day;
          if (map) mat.map = map;
        }
      }
      for (const rec of nightEmissives) {
        if (rec.kind === 'lamp') {
          rec.mat.emissiveIntensity = mix(0.06, 4.8);
        } else if (rec.kind === 'cabin') {
          rec.mat.emissiveIntensity = mix(0, 0.68);
        } else if (rec.kind === 'lampAccent') {
          rec.mat.emissiveIntensity = mix(0.12, 2.4);
        } else if (rec.kind === 'sign24Bg') {
          rec.mat.emissiveIntensity = mix(0.0, 1.05);
        } else if (rec.kind === 'sign24Logo') {
          rec.mat.emissiveIntensity = mix(0.0, 0.55);
        } else if (rec.kind === 'fountain' || rec.kind === 'compass') {
          rec.mat.emissiveIntensity = mix(Math.min(0.4, rec.baseIntensity * 0.3), 2.8);
        } else {
          rec.mat.emissiveIntensity = mix(
            Math.min(1.1, rec.baseIntensity * 0.48), Math.max(2.6, rec.baseIntensity * 2.4)
          );
        }
      }
      for (const g of nightGlasses) {
        g.mat.emissive.setHex(g.warm ? 0xffcb70 : 0x9be7ff);
        g.mat.emissiveIntensity = nightBlend * (g.warm ? 0.78 : 0.62);
      }
    };
    applyTheme();

    // Scale the ceramic robot and its hover effects together, keeping the glow above the pavement.
    const robotRoot = new THREE.Group();
    const initSpec =
      BUILDINGS_3D.find((b) => b.chapterId === selectedRef.current) ?? BUILDINGS_3D[0];
    const initStand = getBuildingFrontStand(initSpec, 0.78);
    robotRoot.position.set(initStand.x, 0, initStand.z);

    const navigateRobotTo = (gx: number, gz: number) => {
      robotPathRef.current = findCityPath(
        robotRoot.position.x,
        robotRoot.position.z,
        gx,
        gz
      );
    };

    const robotRig = createRobotRig();
    // Proportionate miniature cat scale relative to 3D city doorways (~0.46) and cars (~0.34)
    robotRig.group.scale.setScalar(0.165);
    robotRig.group.position.y = 0.014;
    robotRoot.add(robotRig.group);
    void robotRig.ready.then(() => {
      if (disposed) return;
      robotDone = true;
      emitLoadProgress();
      trySignalSceneReady();
    });

    // Soft mint-aqua companion halo resting gently beneath 小墨's paws
    const hoverRingMat = new THREE.MeshStandardMaterial({
      color: 0x6ee7d8,
      emissive: 0x45d9c4,
      emissiveIntensity: 0.92,
      roughness: 0.3,
      transparent: true,
      opacity: 0.42,
    });
    const hoverRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.074, 0.005, 10, 32),
      hoverRingMat
    );
    hoverRing.rotation.x = Math.PI / 2;
    hoverRing.position.y = 0.015;
    robotRoot.add(hoverRing);

    const hoverGlowDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.074, 28),
      new THREE.MeshBasicMaterial({
        color: 0x162236,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
      })
    );
    hoverGlowDisc.rotation.x = -Math.PI / 2;
    hoverGlowDisc.position.y = 0.011;
    robotRoot.add(hoverGlowDisc);

    scene.add(robotRoot);

    // Keyboard WASD / Arrow Controls + Enter/E to enter selected building!
    const pressedKeys = new Set<string>();
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || document.querySelector('dialog[open]')) {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement)?.isContentEditable) return;
      const k = e.key.toLowerCase();
      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        controls.mouseButtons.LEFT = THREE.MOUSE.PAN;
        renderer.domElement.style.cursor = 'move';
        return;
      }
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        pressedKeys.add(k);
        e.preventDefault();
        cameraGoalRef.current = null;
      } else if (k === 'e' || k === 'enter') {
        onEnterRef.current(selectedRef.current);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === ' ') {
        controls.mouseButtons.LEFT = THREE.MOUSE.ROTATE;
        renderer.domElement.style.cursor = 'grab';
        return;
      }
      pressedKeys.delete(e.key.toLowerCase());
    };
    const clearKeys = () => pressedKeys.clear();
    window.addEventListener('blur', clearKeys);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // Raycaster for hovering/clicking V7 GLB buildings & ground click-to-walk
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const updatePointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const hitData = hits[0].object.userData;
        renderer.domElement.style.cursor = 'pointer';
        if (hitData.isMonument) {
          setHoveredMonument(true);
          setHoveredChapter(null);
        } else {
          const chId = hitData.chapterId as number;
          setHoveredMonument(false);
          setHoveredChapter(chapterMap.get(chId) ?? null);
        }
      } else {
        renderer.domElement.style.cursor = 'grab';
        setHoveredChapter(null);
        setHoveredMonument(false);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(
        e.clientX - pointerDownPos.x,
        e.clientY - pointerDownPos.y
      );
      if (dist > 6) return;
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);

      const buildingHits = raycaster.intersectObjects(clickableMeshes, false);
      if (buildingHits.length > 0) {
        const hitData = buildingHits[0].object.userData;
        if (hitData.isMonument) {
          setMonumentCardOpen(true);
          if (monumentLitRef.current) {
            monumentCelebration.triggerBurst();
          }
          cameraGoalRef.current = {
            pos: new THREE.Vector3(MONUMENT_3D.x - 2.4, 5.2, MONUMENT_3D.z + 10.6),
            target: new THREE.Vector3(MONUMENT_3D.x, MONUMENT_3D.h * 0.53, MONUMENT_3D.z),
          };
          const stand = resolveRobotCollision(
            MONUMENT_3D.x,
            MONUMENT_3D.z + 1.25,
            ROBOT_COLLISION_RADIUS + 0.14
          );
          navigateRobotTo(stand.x, stand.z);
          return;
        }
        const chId = hitData.chapterId as number;
        setMonumentCardOpen(false);
        const spec = BUILDINGS_3D.find(b => b.chapterId === chId);
        if (spec) {
          const stand = getBuildingFrontStand(spec, 0.85);
          navigateRobotTo(stand.x, stand.z);
        }
        onSelectRef.current(chId);
        return;
      }

      // Click on open ground -> glide ceramic robot around buildings to that spot!
      const groundHits = raycaster.intersectObject(walkPlane, false);
      if (groundHits.length > 0) {
        const pt = groundHits[0].point;
        const safeDest = resolveRobotCollision(
          pt.x,
          pt.z,
          ROBOT_COLLISION_RADIUS + 0.06
        );
        navigateRobotTo(safeDest.x, safeDest.z);
        destRing.position.set(safeDest.x, 0.09, safeDest.z);
        (destRing.material as THREE.MeshBasicMaterial).opacity = 0.9;
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const ro = new ResizeObserver(() => {
      const nw = el.clientWidth;
      const nh = el.clientHeight;
      if (nw > 0 && nh > 0) {
        camera.aspect = nw / nh;
        camera.fov = framingFov(nw, nh);
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
      }
    });
    ro.observe(el);

    let animId = 0;
    const clock = new THREE.Timer();
    clock.connect(document);
    const offset = new THREE.Vector3();
    const right = new THREE.Vector3();
    const animate = () => {
      animId = window.requestAnimationFrame(animate);
      clock.update();
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.getElapsed();

      const targetBlend = Number(themeRef.current === 'night');
      if (themeProgress !== targetBlend) {
        const step = dt / 0.38;
        themeProgress += THREE.MathUtils.clamp(targetBlend - themeProgress, -step, step);
        nightBlend = smoothstep01(themeProgress);
        applyTheme();
      }

      if (pressedKeys.size) {
        cameraGoalRef.current = null;
        const zoom = Number(pressedKeys.has('s') || pressedKeys.has('arrowdown'))
          - Number(pressedKeys.has('w') || pressedKeys.has('arrowup'));
        const pan = Number(pressedKeys.has('d') || pressedKeys.has('arrowright'))
          - Number(pressedKeys.has('a') || pressedKeys.has('arrowleft'));
        offset.subVectors(camera.position, controls.target);
        const distance = THREE.MathUtils.clamp(
          offset.length() * Math.exp(zoom * dt), controls.minDistance, controls.maxDistance
        );
        right.crossVectors(camera.up, offset).normalize();
        controls.target.addScaledVector(right, pan * distance * 0.48 * dt);
        camera.position.copy(controls.target).add(offset.setLength(distance));
      }

      // Only pointer destinations drive the robot.
      let isGliding = false;
      const steerTowards = (targetYaw: number) => {
        let diff = targetYaw - robotRoot.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        robotRoot.rotation.y += diff * 0.12;
      };

      const CLICK_GLIDE_SPEED = 2.35;

      if (robotPathRef.current.length > 0) {
        const nextWp = robotPathRef.current[0];
        const dx = nextWp.x - robotRoot.position.x;
        const dz = nextWp.z - robotRoot.position.z;
        const dist = Math.hypot(dx, dz);
        const isFinalWp = robotPathRef.current.length === 1;
        const arriveThreshold = isFinalWp ? 0.1 : 0.22;

        if (dist > arriveThreshold) {
          // Gentle ease-out deceleration when approaching final destination
          const speed = isFinalWp
            ? Math.min(CLICK_GLIDE_SPEED, Math.max(0.65, dist * 2.8))
            : CLICK_GLIDE_SPEED;
          const step = Math.min(dist, speed * dt);
          const prevX = robotRoot.position.x;
          const prevZ = robotRoot.position.z;
          const resolved = moveRobotWithCollision(
            prevX,
            prevZ,
            prevX + (dx / dist) * step,
            prevZ + (dz / dist) * step,
            ROBOT_COLLISION_RADIUS
          );
          robotRoot.position.x = resolved.x;
          robotRoot.position.z = resolved.z;

          const movedX = resolved.x - prevX;
          const movedZ = resolved.z - prevZ;
          const movedDist = Math.hypot(movedX, movedZ);
          if (movedDist > step * 0.15) {
            isGliding = true;
            steerTowards(Math.atan2(movedX, movedZ));
          } else {
            // Physically blocked by a building wall -> stop cleanly
            robotPathRef.current = [];
          }
        } else {
          robotPathRef.current.shift();
        }
      }

      // Keep robot elevation aligned smoothly with the arched south bridge
      robotRoot.position.y = getBridgeRise(
        robotRoot.position.x,
        robotRoot.position.z
      );

      // Lively cat trot bounce + real 4-bone smooth skeletal tail sway for 小墨 · Nova!
      robotRig.updateAnimation?.(dt, isGliding);
      const trotPhase = t * 12.5;
      const hoverWave = Math.sin(t * 2.6);
      const targetY = isGliding ? 0.014 + Math.abs(Math.sin(trotPhase)) * 0.016 : 0.014;
      robotRig.group.position.y = THREE.MathUtils.lerp(
        robotRig.group.position.y,
        targetY,
        0.24
      );
      robotRig.group.rotation.x = THREE.MathUtils.lerp(
        robotRig.group.rotation.x,
        isGliding ? 0.06 : 0,
        0.15
      );
      robotRig.group.rotation.z = THREE.MathUtils.lerp(
        robotRig.group.rotation.z,
        isGliding ? Math.sin(trotPhase) * 0.045 : 0,
        0.16
      );
      const stride = isGliding ? Math.sin(trotPhase) * 0.46 : 0;
      robotRig.leftArm.rotation.x = THREE.MathUtils.lerp(robotRig.leftArm.rotation.x, stride, 0.25);
      robotRig.rightArm.rotation.x = THREE.MathUtils.lerp(robotRig.rightArm.rotation.x, -stride, 0.25);
      if (robotRig.backLeftPaw) {
        robotRig.backLeftPaw.rotation.x = THREE.MathUtils.lerp(robotRig.backLeftPaw.rotation.x, -stride, 0.25);
      }
      if (robotRig.backRightPaw) {
        robotRig.backRightPaw.rotation.x = THREE.MathUtils.lerp(robotRig.backRightPaw.rotation.x, stride, 0.25);
      }
      if (robotRig.tail) {
        const wagFreq = isGliding ? 8.5 : 3.2;
        const wagAmp = isGliding ? 0.28 : 0.16;
        robotRig.tail.rotation.z = Math.sin(t * wagFreq) * wagAmp;
      }
      robotRig.head.rotation.y = THREE.MathUtils.lerp(
        robotRig.head.rotation.y,
        isGliding ? 0 : Math.sin(t * 0.95) * 0.18,
        0.12
      );
      robotRig.head.rotation.z = THREE.MathUtils.lerp(
        robotRig.head.rotation.z,
        isGliding ? 0 : Math.sin(t * 0.95 + 0.6) * 0.06,
        0.1
      );

      // Soft companion ground halo breathing beneath 小墨
      const ringScale = (isGliding ? 1.08 : 1.0) + hoverWave * 0.04;
      hoverRing.scale.set(ringScale, ringScale, 1);
      hoverGlowDisc.scale.set(ringScale, ringScale, 1);
      hoverRingMat.emissiveIntensity = isGliding ? 1.35 : 0.85 + hoverWave * 0.18;

      // Fade click-to-walk pulse ring
      const ringMat = destRing.material as THREE.MeshBasicMaterial;
      if (ringMat.opacity > 0.01) {
        ringMat.opacity *= 0.94;
        // The relative pulse scales with the smaller radii, including its travel distance.
        const s = 1 + (1 - ringMat.opacity) * 0.65;
        destRing.scale.set(s, s, 1);
      }

      // Slowly spin the top 3D Python emblem clockwise (viewed from above, -Y rotation in Three.js Y-up)
      if (monumentLogoNode) {
        monumentLogoNode.rotation.y -= dt * 0.36;
      }

      // Gently animate rolling breeze across the 3D lawn grass tufts & wildflowers
      if (livingGrass) {
        livingGrass.windUniform.value = t;
      }
      citySurfaces?.update(dt, t);

      // Gently pulse active selection halo, Python Monument crown, fireworks & spin floating crystals
      if (activeHalo) {
        const s = 1 + Math.sin(t * 3.2) * 0.045;
        activeHalo.scale.set(s, s, 1);
      }
      updateMonumentLighting(dt, t);
      monumentCelebration.update(dt);
      for (const gem of masteryGems) {
        gem.rotation.y = t * 1.4;
      }

      positionPod((0.025 + t * trafficSpeedU) % 1);

      if (eastYachtNode) {
        eastYachtNode.position.y = baseY + Math.sin(t * 1.35) * 0.015;
        eastYachtNode.rotation.z = Math.sin(t * 1.05 + 0.6) * 0.014;
        eastYachtNode.rotation.x = Math.cos(t * 0.9) * 0.008;
      }
      const buoyZ = Math.sin(t * 0.42) * 0.9;
      buoy.root.position.set(riverCenterXThree(buoyZ), -0.091, buoyZ);
      buoy.float.position.y = 0.009 * Math.sin(t * 2.1);
      buoy.float.rotation.z = 0.065 * Math.sin(t * 1.7);
      buoy.float.rotation.x = 0.04 * Math.cos(t * 1.4);
      const pulse = 0.5 + 0.5 * Math.sin(t * 3);
      buoy.beacon.emissiveIntensity = mix(0.12, 1.5 + 2 * pulse);
      buoyHalo.material.opacity = nightBlend * (0.60 + 0.38 * pulse);
      buoy.rings.forEach((ring, i) => {
        const age = (t * 0.52 + i * 0.5) % 1;
        ring.scale.setScalar(0.09 + age * 0.3);
        ring.material.opacity = 0.42 * (1 - age);
      });

      drone.update(t, nightBlend);

      // Drift 3D clouds gently
      for (const cl of clouds) {
        cl.mesh.position.x = ((cl.baseX + t * cl.speed + 26) % 52) - 26;
      }

      // Smooth camera fly-to
      if (cameraGoalRef.current) {
        camera.position.lerp(cameraGoalRef.current.pos, 0.055);
        controls.target.lerp(cameraGoalRef.current.target, 0.065);
        if (
          camera.position.distanceTo(cameraGoalRef.current.pos) < 0.08 &&
          controls.target.distanceTo(cameraGoalRef.current.target) < 0.08
        ) {
          camera.position.copy(cameraGoalRef.current.pos);
          controls.target.copy(cameraGoalRef.current.target);
          cameraGoalRef.current = null;
        }
      }

      controls.update();
      // Keep pan target cleanly bounded over the 33m x 21.6m island without skewing camera angle
      const clampedX = THREE.MathUtils.clamp(controls.target.x, -16, 16);
      const clampedZ = THREE.MathUtils.clamp(controls.target.z, -11, 11);
      const clampedY = THREE.MathUtils.clamp(controls.target.y, 0, 3.5);
      if (
        clampedX !== controls.target.x ||
        clampedZ !== controls.target.z ||
        clampedY !== controls.target.y
      ) {
        camera.position.x += clampedX - controls.target.x;
        camera.position.z += clampedZ - controls.target.z;
        camera.position.y += clampedY - controls.target.y;
        controls.target.set(clampedX, clampedY, clampedZ);
      }
      skyDome.sky.position.copy(camera.position);
      bay.update(t);
      renderer.render(scene, camera);
    };
    animate();
    renderThemeRef.current = () => {
      // Replace the queued frame, keeping one clock and one animation loop.
      window.cancelAnimationFrame(animId);
      animate();
    };

    return () => {
      renderThemeRef.current = null;
      disposed = true;
      modelProgressListeners.get('city_v11')?.delete(onCityProgress);
      modelProgressListeners.get('autonomous_pod')?.delete(onPodProgress);
      window.cancelAnimationFrame(readyRaf1);
      window.cancelAnimationFrame(readyRaf2);
      window.clearTimeout(secondaryFallbackTimer);
      window.cancelAnimationFrame(animId);
      clock.dispose();
      ro.disconnect();
      window.clearTimeout(warmTimer);
      window.removeEventListener('blur', clearKeys);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      controls.removeEventListener('start', stopFly);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      for (const entry of signTextureCache.values()) {
        entry.texture.dispose();
      }
      signTextureCache.clear();
      for (const tex of riverLampTexCache.values()) {
        tex.dispose();
      }
      riverLampTexCache.clear();
      stemGeo.dispose();
      dotGeo.dispose();
      monumentStemMat.dispose();
      monumentDotMat.dispose();
      (monumentSprite.material as THREE.SpriteMaterial).dispose();
      for (const light of plaqueLights) light.dispose();
      plaqueMask.dispose();
      beams.material.map?.dispose();
      beams.material.dispose();
      beams.geometry.dispose();
      motes.mesh.dispose();
      motes.mesh.geometry.dispose();
      motes.mesh.material.dispose();
      buoyHalo.material.dispose();
      buoy.dispose();
      drone.dispose();
      for (const { light } of pointLights) light.dispose();
      monumentBasePoolMat.dispose();
      nightPoolGeo.dispose();
      beam.geometry.dispose();
      shadow.geometry.dispose();
      shadowMat.dispose();
      for (const led of podLeds) led.dispose();
      glowTexWarm.dispose();
      glowTexCyan.dispose();
      glowTexIndigo.dispose();
      glowTexCoral.dispose();
      for (const m of nightDecor.keys()) {
        m.dispose();
      }
      monumentCelebration.dispose();
      citySurfaces?.dispose();
      livingGrass?.dispose();
      lawnTextures.dispose();
      bay.dispose();
      skyDome.dispose();
      controls.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [webglOk, chapters]);

  if (!webglOk) {
    return (
      <div className="fallback-map-wrap">
        <IsometricCityMap
          chapters={chapters}
          completedEpisodes={completedEpisodes}
          selectedChapterId={selectedChapterId}
          activeStageFilter={activeStageFilter}
          onSelectChapter={onSelectChapter}
        />
      </div>
    );
  }

  return (
    <div className="fullscreen-world3d">
      <div
        ref={containerRef}
        className="fullscreen-world3d__canvas"
        aria-label="全屏可探索的 3D 未来科技看见 Python 城市沙盘"
      />
      {!cityLoaded && !suppressInlineLoader && (
        <div className="world-loading-pill" aria-live="polite">
          正在加载 3D 未来科技城市沙盘…
        </div>
      )}
      {hoveredChapter && (
        <div className="world-hover-pill" aria-live="polite">
          <strong>
            {String(hoveredChapter.id).padStart(2, '0')} · {hoveredChapter.name}
          </strong>
          <span>{hoveredChapter.zone} · 点击选中</span>
        </div>
      )}
      {hoveredMonument && !hoveredChapter && (
        <div className="world-hover-pill world-hover-pill--monument" aria-live="polite">
          <strong>
            ★ Python 纪念碑{isAllCoursesCompleted ? '（已点亮）' : ''}
          </strong>
          <span>
            {isAllCoursesCompleted
              ? `全部 ${totalEpisodesCount}/${totalEpisodesCount} 课通关 · 点击瞻仰`
              : `已完成 ${completedCount}/${totalEpisodesCount} 课 · 全部通关即可点亮`}
          </span>
        </div>
      )}
      {monumentCardOpen && (
        <aside
          className={`monument-status-card ${effectiveMonumentLit ? 'is-lit' : ''}`}
          aria-label="Python 纪念碑点亮状态"
        >
          <div className="monument-status-card__head">
            <span className="monument-status-card__badge">
              {isAllCoursesCompleted
                ? '★ 通关荣耀 · 已点亮'
                : previewMonumentLit
                  ? '✦ 点亮效果预览中'
                  : '✦ 终极地标 · 等待点亮'}
            </span>
            <button
              type="button"
              className="monument-status-card__close"
              onClick={() => {
                setMonumentCardOpen(false);
                setPreviewMonumentLit(false);
              }}
              aria-label="关闭纪念碑面板"
            >
              ×
            </button>
          </div>
          <h3>Python 纪念碑</h3>
          <p className="monument-status-card__desc">
            {isAllCoursesCompleted
              ? `恭喜你完成全部 18 章（${totalEpisodesCount}/${totalEpisodesCount} 课）Python 旅程！碑顶 Python 徽标已从内部柔和点亮，顶部烟花彩带正为你绽放！`
              : `碑身两侧刻有 18 级黄铜章节进度。完成全部 ${totalEpisodesCount} 节课程后，Python 徽标将从内部通透亮灯，顶部绽放烟花与彩带！`}
          </p>
          <div className="monument-status-card__progress">
            <div className="monument-status-card__progress-meta">
              <span>课程总进度</span>
              <strong>
                {completedCount} / {totalEpisodesCount} 课（
                {totalEpisodesCount > 0
                  ? Math.round((completedCount / totalEpisodesCount) * 100)
                  : 0}
                %）
              </strong>
            </div>
            <div className="monument-status-card__bar" aria-hidden="true">
              <div
                style={{
                  width: `${
                    totalEpisodesCount > 0
                      ? Math.min(100, Math.round((completedCount / totalEpisodesCount) * 100))
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>
          {!isAllCoursesCompleted && (
            <div className="monument-status-card__actions">
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={() => setPreviewMonumentLit((v) => !v)}
              >
                {previewMonumentLit ? '恢复待机状态' : '✨ 预览通关点亮效果'}
              </button>
            </div>
          )}
        </aside>
      )}
    </div>
  );
};
