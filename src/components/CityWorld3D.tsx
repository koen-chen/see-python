import React, { useEffect, useRef, useState } from 'react';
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
  createSkyDome,
  hasWebGLSupport,
  setupCinemaRenderer,
  updateSkyDome,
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

// Exact Three.js Y-up coordinates exported from our V13 18-building bespoke Blender city (city_diorama.glb)
const BUILDINGS_3D: BuildingSpec3D[] = cityBuildings as BuildingSpec3D[];

// Special completion monument standing on Plot 19 beside Compass Plaza (Blender (5.52, -0.65) -> Three.js (5.52, 0, +0.65))
const MONUMENT_3D = {
  x: 5.52,
  z: 0.65,
  w: 1.45,
  d: 1.45,
  h: 3.53,
};

// Front-door facing offsets matching each building's V13 yaw orientation (0=South +Z, 90=East +X, -90=West -X, 180=North -Z)
const EAST_FACING = new Set([3, 8, 14]);
const WEST_FACING = new Set([11, 12, 13, 16]);
const NORTH_FACING = new Set<number>();

function getBuildingFrontStand(spec: BuildingSpec3D, pad = 0.85): { x: number; z: number } {
  let tx = spec.x;
  let tz = spec.z;
  if (EAST_FACING.has(spec.chapterId)) {
    tx = spec.x + spec.w * 0.5 + pad;
  } else if (WEST_FACING.has(spec.chapterId)) {
    tx = spec.x - spec.w * 0.5 - pad;
  } else if (NORTH_FACING.has(spec.chapterId)) {
    tz = spec.z - spec.d * 0.5 - pad;
  } else {
    tz = Math.min(9.6, spec.z + spec.d * 0.5 + pad);
  }
  return resolveRobotCollision(tx, tz, ROBOT_COLLISION_RADIUS + 0.14);
}

const STAGE_CAMERA_TARGETS: Record<
  number,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  0: { pos: [0.0, 34.0, 29.0], target: [0.0, 0.2, 0.4] },
  1: { pos: [-13.5, 11.8, 17.5], target: [-9.2, 0.5, 5.8] },
  2: { pos: [-8.5, 16.5, 18.5], target: [-3.2, 0.8, 1.0] },
  3: { pos: [2.8, 15.5, 16.5], target: [8.8, 0.8, 2.5] },
  4: { pos: [3.2, 16.8, 11.5], target: [9.0, 1.6, -4.5] },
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

const ROAD_LAMPS: { side: 'W' | 'E'; x: number; z: number }[] = (
  cityColliders.circles ?? []
)
  .filter((c) => /^RoadLamp_[WE]\d{2}$/.test(c.id))
  .map((c) => ({
    side: (c.id.includes('_W') ? 'W' : 'E') as 'W' | 'E',
    x: c.x,
    z: c.z,
  }));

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

function createRiverBoatMesh(): {
  group: THREE.Group;
  wake: THREE.Mesh;
  nightGlow: THREE.Group;
} {
  const boat = new THREE.Group();
  const hullMat = new THREE.MeshPhysicalMaterial({
    color: 0xfaf5ec,
    roughness: 0.25,
    clearcoat: 0.5,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xdd6845, roughness: 0.35 });
  const deckMat = new THREE.MeshStandardMaterial({ color: 0xdbab70, roughness: 0.55 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x72c2e0,
    roughness: 0.1,
    metalness: 0.15,
    transparent: true,
    opacity: 0.82,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0xffe3a3,
    emissive: 0xffd27a,
    emissiveIntensity: 1.1,
  });

  // Tapered futuristic hull oriented facing +Z
  const hull = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.085, 0.58), hullMat);
  hull.position.set(0, 0.035, 0);
  hull.castShadow = true;
  boat.add(hull);

  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.20, 4), hullMat);
  bow.rotation.x = Math.PI / 2;
  bow.rotation.y = Math.PI / 4;
  bow.scale.set(1.0, 1.0, 0.48);
  bow.position.set(0, 0.04, 0.36);
  bow.castShadow = true;
  boat.add(bow);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.232, 0.022, 0.60), trimMat);
  stripe.position.set(0, 0.068, 0.01);
  boat.add(stripe);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.016, 0.52), deckMat);
  deck.position.set(0, 0.082, 0);
  boat.add(deck);

  // Warm-lit panoramic passenger cabin
  const innerCabin = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.085, 0.28), glowMat);
  innerCabin.position.set(0, 0.13, -0.02);
  boat.add(innerCabin);

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.105, 0.34), glassMat);
  canopy.position.set(0, 0.135, -0.02);
  canopy.castShadow = true;
  boat.add(canopy);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.018, 0.30), hullMat);
  roof.position.set(0, 0.194, -0.02);
  boat.add(roof);

  // Trailing water wake ripple behind stern (-Z)
  const wake = new THREE.Mesh(
    new THREE.RingGeometry(0.06, 0.15, 18),
    new THREE.MeshBasicMaterial({
      color: 0xe6fbff,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  wake.rotation.x = -Math.PI / 2;
  wake.position.set(0, 0.006, -0.34);
  boat.add(wake);

  // Nighttime cabin halo + bow searchlight beam across the water
  const nightGlow = new THREE.Group();
  const bowBeam = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 20, -Math.PI / 3, (Math.PI * 2) / 3),
    new THREE.MeshBasicMaterial({
      color: 0xffe4a0,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  bowBeam.rotation.x = -Math.PI / 2;
  bowBeam.rotation.z = -Math.PI / 2;
  bowBeam.position.set(0, 0.014, 0.44);
  nightGlow.add(bowBeam);

  const bowLamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.026, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xfff3c4 })
  );
  bowLamp.position.set(0, 0.095, 0.43);
  nightGlow.add(bowLamp);
  nightGlow.visible = false;
  boat.add(nightGlow);

  return { group: boat, wake, nightGlow };
}

function createDeliveryDroneMesh(accentHex: number): {
  group: THREE.Group;
  rotors: THREE.Mesh[];
} {
  const drone = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xfaf5ec, roughness: 0.28 });
  const armMat = new THREE.MeshStandardMaterial({ color: 0x3f586e, roughness: 0.45, metalness: 0.5 });
  const ledMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 1.8,
  });
  const rotorMat = new THREE.MeshBasicMaterial({
    color: 0xdcf4ff,
    transparent: true,
    opacity: 0.52,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.048, 0.14), bodyMat);
  body.castShadow = true;
  drone.add(body);

  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), ledMat);
  beacon.position.y = 0.032;
  drone.add(beacon);

  // Tiny hanging oak parcel beneath the delivery drone
  const parcel = new THREE.Mesh(
    new THREE.BoxGeometry(0.082, 0.065, 0.082),
    new THREE.MeshStandardMaterial({ color: 0xdbab70, roughness: 0.65 })
  );
  parcel.position.y = -0.06;
  parcel.castShadow = true;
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

    const rotor = new THREE.Mesh(new THREE.RingGeometry(0.012, 0.052, 14), rotorMat);
    rotor.rotation.x = -Math.PI / 2;
    rotor.position.set(sx * 0.095, 0.024, sz * 0.095);
    drone.add(rotor);
    rotors.push(rotor);
  }

  return { group: drone, rotors };
}

let cachedCityGltfPromise: Promise<THREE.Group | null> | null = null;
let cachedPodGltfPromise: Promise<THREE.Group | null> | null = null;

function loadBlenderCityTemplate(): Promise<THREE.Group | null> {
  if (!cachedCityGltfPromise) {
    cachedCityGltfPromise = new Promise((resolve) => {
      const loader = new GLTFLoader();
      const draco = new DRACOLoader();
      draco.setDecoderPath('./draco/');
      loader.setDRACOLoader(draco);
      loader.load(
        `./models/city_diorama.glb?v=${__ASSET_VER__}`,
        (gltf) => {
          draco.dispose();
          resolve(gltf.scene);
        },
        undefined,
        () => {
          draco.dispose();
          resolve(null);
        }
      );
    });
  }
  return cachedCityGltfPromise;
}

function loadAutonomousPodTemplate(): Promise<THREE.Group | null> {
  if (!cachedPodGltfPromise) {
    cachedPodGltfPromise = new Promise((resolve) => {
      const loader = new GLTFLoader();
      loader.load(
        `./models/autonomous_pod.glb?v=${__ASSET_VER__}`,
        (gltf) => resolve(gltf.scene),
        undefined,
        () => resolve(null)
      );
    });
  }
  return cachedPodGltfPromise;
}

export const CityWorld3D: React.FC<CityWorld3DProps> = ({
  chapters,
  completedEpisodes,
  selectedChapterId,
  activeStageFilter,
  themeMode,
  resetSignal,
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

  const cameraGoalRef = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const robotPathRef = useRef<{ x: number; z: number }[]>([]);
  const navigateRobotToRef = useRef<((gx: number, gz: number) => void) | null>(null);
  const selectionFromWalkRef = useRef(false);
  const rebuildOverlaysRef = useRef<(() => void) | null>(null);
  const applyThemeRef = useRef<((m: WorldThemeMode) => void) | null>(null);
  const applyMonumentStateRef = useRef<(() => void) | null>(null);

  selectedRef.current = selectedChapterId;
  filterRef.current = activeStageFilter;
  completedRef.current = completedEpisodes;
  monumentLitRef.current = effectiveMonumentLit;
  monumentPreviewRef.current = previewMonumentLit;
  themeRef.current = themeMode;
  onSelectRef.current = onSelectChapter;
  onEnterRef.current = onEnterChapter;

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

  // Move ceramic robot & smoothly frame building when selection changes
  useEffect(() => {
    const fromWalk = selectionFromWalkRef.current;
    selectionFromWalkRef.current = false;
    const spec = BUILDINGS_3D.find((b) => b.chapterId === selectedChapterId);
    if (spec && !fromWalk) {
      const stand = getBuildingFrontStand(spec, 0.85);
      navigateRobotToRef.current?.(stand.x, stand.z);
      if (activeStageFilter === null) {
        cameraGoalRef.current = {
          pos: new THREE.Vector3(spec.x - 4.2, 11.2, spec.z + 12.2),
          target: new THREE.Vector3(spec.x + 0.6, 0.7, spec.z),
        };
      }
    }
    rebuildOverlaysRef.current?.();
  }, [selectedChapterId, activeStageFilter]);

  useEffect(() => {
    rebuildOverlaysRef.current?.();
    applyMonumentStateRef.current?.();
  }, [completedEpisodes, previewMonumentLit]);

  useEffect(() => {
    applyThemeRef.current?.(themeMode);
    applyMonumentStateRef.current?.();
    rebuildOverlaysRef.current?.();
  }, [themeMode]);

  useEffect(() => {
    if (!webglOk) return;
    const el = containerRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(
      themeRef.current === 'day' ? 0xd8e5f0 : 0x0b152a,
      0.0072
    );

    const width = el.clientWidth || window.innerWidth;
    const height = el.clientHeight || window.innerHeight;
    // Narrow 30-deg architectural-maquette FOV for crisp isometric Silicon Valley diorama clarity
    const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 220);
    camera.position.set(0.0, 34.0, 29.0);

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
    const skyDome = createSkyDome(themeRef.current);
    scene.add(skyDome);

    // OrbitControls — supports smooth horizontal ground panning (Right-drag / Shift+drag / Space+drag) & top-down overview
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.enablePan = true;
    controls.screenSpacePanning = false;
    controls.panSpeed = 1.2;
    controls.maxPolarAngle = Math.PI / 2.22;
    controls.minPolarAngle = 0.08;
    controls.minDistance = 7.5;
    controls.maxDistance = 68;
    controls.target.set(0.0, 0.2, 0.4);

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

    // Infinite soft cloud-sea backdrop below the floating futuristic island
    const seaPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(220, 220),
      new THREE.MeshStandardMaterial({
        color: 0xd0e2f2,
        roughness: 0.78,
        metalness: 0.04,
      })
    );
    seaPlane.rotation.x = -Math.PI / 2;
    seaPlane.position.y = -2.6;
    scene.add(seaPlane);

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
      [-16, 11.0, -11, 0.22],
      [3, 12.2, -13, 0.16],
      [16, 10.6, -7, 0.2],
      [-9, 11.4, 12, 0.18],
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
      new THREE.RingGeometry(0.32, 0.48, 32),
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
    let activeHalo: THREE.Mesh | null = null;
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
    type MonumentEmissiveRec = {
      mat: THREE.MeshStandardMaterial;
      role: 'blue' | 'gold' | 'beacon';
      baseColor: THREE.Color;
      baseEmissive: THREE.Color;
    };
    const nightEmissives: NightEmissiveRec[] = [];
    const nightGlasses: NightGlassRec[] = [];
    const monumentEmissives: MonumentEmissiveRec[] = [];
    let monumentLogoNode: THREE.Object3D | null = null;
    const lawnTextures = createLawnPbrTextures();
    let livingGrass: LivingGrassField | null = null;
    let lawnMaterial: THREE.MeshStandardMaterial | null = null;
    let citySurfaces: CitySurfaceSystem | null = null;

    // Dedicated Night-Mode lighting group (streetlamp halos/pools, building doorway & signboard glows, landmark PointLights)
    const nightLightsGroup = new THREE.Group();
    nightLightsGroup.visible = themeRef.current === 'night';
    scene.add(nightLightsGroup);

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
    const nightPoolMats: THREE.Material[] = [];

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
      nightPoolMats.push(m);
      const disc = new THREE.Mesh(nightPoolGeo, m);
      disc.rotation.x = -Math.PI / 2;
      disc.position.set(x, y, z);
      disc.scale.setScalar(radius);
      nightLightsGroup.add(disc);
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
      nightPoolMats.push(m);
      const sp = new THREE.Sprite(m);
      sp.position.set(x, y, z);
      sp.scale.set(scale, scale, 1);
      sp.renderOrder = 12;
      nightLightsGroup.add(sp);
    };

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

    // 1b) East & West Outer Boulevard Streetlamps (RoadLamp_W01..W04, RoadLamp_E01..E04)
    for (const rl of ROAD_LAMPS) {
      const inward = rl.side === 'W' ? 1 : -1;
      const headX = rl.x + inward * 0.214;
      addNightHalo(headX, 1.09, rl.z, 0.74, glowTexWarm, 0.96);
      addNightPool(headX + inward * 0.36, rl.z, 1.65, glowTexWarm, 0.54, 0.036);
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
      const front = getBuildingFrontStand(spec, 0.34);
      addNightPool(front.x, front.z, 1.18, tex, 0.44, 0.033);

      // Subtle architectural fascia wash (skip 02 Convenience Store so its backlit 24 sign stays razor-sharp)
      if (spec.chapterId !== 2) {
        const signY = Math.min(spec.h * 0.72, 1.38);
        const signX = spec.x + (front.x - spec.x) * 0.48;
        const signZ = spec.z + (front.z - spec.z) * 0.48;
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

    // Permanent subtle architectural base inlay so Python_Monument stands out cleanly in the city even before 90/90
    const monumentDaisTrimMat = new THREE.MeshStandardMaterial({
      color: 0xd9a84e,
      emissive: 0xffc933,
      emissiveIntensity: 0.22,
      roughness: 0.34,
      metalness: 0.45,
    });
    nightPoolMats.push(monumentDaisTrimMat);
    const monumentDaisTrimGeo = new THREE.TorusGeometry(0.76, 0.018, 10, 64);
    const monumentDaisTrim = new THREE.Mesh(monumentDaisTrimGeo, monumentDaisTrimMat);
    monumentDaisTrim.rotation.x = Math.PI / 2;
    monumentDaisTrim.position.set(MONUMENT_3D.x, 0.032, MONUMENT_3D.z);
    scene.add(monumentDaisTrim);

    // Celebratory Python Monument Ignition Rig: multi-tier luminous base LED light strips, uplight wash, subtle star glint & 3-round fireworks
    const monumentLitGroup = new THREE.Group();
    monumentLitGroup.visible = monumentLitRef.current;
    scene.add(monumentLitGroup);

    const monumentStarHaloMat = new THREE.SpriteMaterial({
      map: glowTexCyan,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    nightPoolMats.push(monumentStarHaloMat);
    const monumentStarHalo = new THREE.Sprite(monumentStarHaloMat);
    monumentStarHalo.position.set(MONUMENT_3D.x, 3.44, MONUMENT_3D.z);
    monumentStarHalo.scale.set(0.46, 0.46, 1);
    monumentStarHalo.renderOrder = 14;
    monumentLitGroup.add(monumentStarHalo);

    const monumentBasePoolMat = new THREE.MeshBasicMaterial({
      map: glowTexCyan,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    nightPoolMats.push(monumentBasePoolMat);
    const monumentBasePool = new THREE.Mesh(nightPoolGeo, monumentBasePoolMat);
    monumentBasePool.rotation.x = -Math.PI / 2;
    monumentBasePool.position.set(MONUMENT_3D.x, 0.036, MONUMENT_3D.z);
    monumentBasePool.scale.setScalar(1.95);
    monumentLitGroup.add(monumentBasePool);

    // Tier-0: Bold luminous Python Gold recessed outer plaza light strip (highly prominent from city overview in Day & Night!)
    const monumentOuterRingMat = new THREE.MeshStandardMaterial({
      color: 0xffd24c,
      emissive: 0xffb81c,
      emissiveIntensity: 1.35,
      roughness: 0.2,
      metalness: 0.1,
      side: THREE.DoubleSide,
    });
    nightPoolMats.push(monumentOuterRingMat);
    const monumentOuterRing = new THREE.Mesh(
      new THREE.RingGeometry(0.84, 0.96, 64),
      monumentOuterRingMat
    );
    monumentOuterRing.rotation.x = -Math.PI / 2;
    monumentOuterRing.position.set(MONUMENT_3D.x, 0.046, MONUMENT_3D.z);
    monumentLitGroup.add(monumentOuterRing);

    // Tier-1: Wrap-around Aqua-Cyan LED tube hugging the circular lower dais lip (r = 0.735, y = 0.072)
    const monumentBaseStrip1Mat = new THREE.MeshStandardMaterial({
      color: 0x7ef6e8,
      emissive: 0x2be8d8,
      emissiveIntensity: 1.45,
      roughness: 0.18,
      metalness: 0.05,
    });
    nightPoolMats.push(monumentBaseStrip1Mat);
    const monumentBaseStrip1Geo = new THREE.TorusGeometry(0.735, 0.021, 12, 64);
    const monumentBaseStrip1 = new THREE.Mesh(monumentBaseStrip1Geo, monumentBaseStrip1Mat);
    monumentBaseStrip1.rotation.x = Math.PI / 2;
    monumentBaseStrip1.position.set(MONUMENT_3D.x, 0.072, MONUMENT_3D.z);
    monumentLitGroup.add(monumentBaseStrip1);

    // Tier-2: Wrap-around Python Blue LED tube hugging the upper circular dais step (r = 0.648, y = 0.138)
    const monumentBaseStrip2Mat = new THREE.MeshStandardMaterial({
      color: 0x4d96ff,
      emissive: 0x2f7cf6,
      emissiveIntensity: 1.45,
      roughness: 0.18,
      metalness: 0.05,
    });
    nightPoolMats.push(monumentBaseStrip2Mat);
    const monumentBaseStrip2Geo = new THREE.TorusGeometry(0.648, 0.018, 12, 64);
    const monumentBaseStrip2 = new THREE.Mesh(monumentBaseStrip2Geo, monumentBaseStrip2Mat);
    monumentBaseStrip2.rotation.x = Math.PI / 2;
    monumentBaseStrip2.position.set(MONUMENT_3D.x, 0.138, MONUMENT_3D.z);
    monumentLitGroup.add(monumentBaseStrip2);

    // Tier-3: Luminous pedestal collar accent strip right below the obelisk shaft (y = 0.885)
    const monumentCollarStripGeo = new THREE.BoxGeometry(0.72, 0.022, 0.52);
    const monumentCollarStripMat = new THREE.MeshStandardMaterial({
      color: 0xffdf7a,
      emissive: 0xffc133,
      emissiveIntensity: 1.15,
      roughness: 0.2,
    });
    nightPoolMats.push(monumentCollarStripMat);
    const monumentCollarStrip = new THREE.Mesh(monumentCollarStripGeo, monumentCollarStripMat);
    monumentCollarStrip.position.set(MONUMENT_3D.x, 0.888, MONUMENT_3D.z);
    monumentLitGroup.add(monumentCollarStrip);

    // 4 soft architectural uplight beam cones rising from the 4 brass bollards around the dais
    const monumentUplightGeo = new THREE.ConeGeometry(0.24, 1.35, 16, 1, true);
    const monumentUplightMat = new THREE.MeshBasicMaterial({
      color: 0x7ef6e8,
      transparent: true,
      opacity: 0.12,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    nightPoolMats.push(monumentUplightMat);
    for (const [ux, uz] of [
      [-0.22, -0.53],
      [0.22, -0.53],
      [-0.22, 0.53],
      [0.22, 0.53],
    ] as const) {
      const beam = new THREE.Mesh(monumentUplightGeo, monumentUplightMat);
      beam.rotation.x = Math.PI; // flare wider upward
      beam.position.set(MONUMENT_3D.x + ux * 0.78, 0.92, MONUMENT_3D.z + uz * 0.78);
      monumentLitGroup.add(beam);
    }

    // Gentle local rim lights + warm base architectural wash so the entire monument pops proudly in the city
    const monumentBeaconLight = new THREE.PointLight(0x7ef6e8, 0.85, 6.2, 1.7);
    monumentBeaconLight.position.set(MONUMENT_3D.x, 3.38, MONUMENT_3D.z + 0.3);
    monumentLitGroup.add(monumentBeaconLight);

    const monumentGoldLight = new THREE.PointLight(0xffcf56, 0.65, 5.5, 1.7);
    monumentGoldLight.position.set(MONUMENT_3D.x, 2.72, MONUMENT_3D.z + 0.55);
    monumentLitGroup.add(monumentGoldLight);

    const monumentBaseLight = new THREE.PointLight(0x52e8dc, 1.4, 6.8, 1.6);
    monumentBaseLight.position.set(MONUMENT_3D.x, 0.65, MONUMENT_3D.z + 0.45);
    monumentLitGroup.add(monumentBaseLight);

    // Top-of-monument fireworks blossoms & 3D tumbling colorful confetti ribbons (plays 3 rounds per ignition)
    const monumentCelebration = createMonumentCelebration(
      MONUMENT_3D.x,
      MONUMENT_3D.h + 0.04,
      MONUMENT_3D.z
    );
    scene.add(monumentCelebration.group);

    // 5 strategic district architectural uplights so Chinese signboards & shopfronts glow warmly at night
    const districtLights: [number, number, number, number, number, number][] = [
      [-9.2, 2.6, 6.2, 0xffd082, 2.4, 10.5],  // SW commercial row (01-04)
      [-9.2, 3.0, -2.8, 0x9ce2ff, 2.0, 10.5], // West Fountain Park (08/09/13/17)
      [8.5, 2.6, 6.2, 0xffd488, 2.3, 10.5],   // SE Transit & Bike Hub (06/07/12/14)
      [9.4, 2.8, 0.8, 0xa8d8ff, 2.1, 10.0],   // East Compass Plaza & Metro (10/11)
      [9.4, 3.4, -5.8, 0x9be6ff, 2.4, 10.5],  // NE Tech Skyline (15/16/18)
    ];
    for (const [lx, ly, lz, col, inten, dist] of districtLights) {
      const pl = new THREE.PointLight(col, inten, dist, 1.7);
      pl.position.set(lx, ly, lz);
      nightLightsGroup.add(pl);
    }

    void loadBlenderCityTemplate().then((template) => {
      if (disposed || !template) return;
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
            if (/^(RiverLamp|RoadLamp)_/.test(cur.name)) {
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
                const role: 'blue' | 'gold' | 'beacon' | null =
                  /^City\.2f7cf6\b/i.test(std.name)
                    ? 'blue'
                    : /^City\.ffc933\b/i.test(std.name)
                      ? 'gold'
                      : /^City\.7ef6e8\b/i.test(std.name)
                        ? 'beacon'
                        : null;
                if (role) {
                  monumentEmissives.push({
                    mat: std,
                    role,
                    baseColor: std.color.clone(),
                    baseEmissive:
                      std.emissive &&
                      (std.emissive.r > 0.01 ||
                        std.emissive.g > 0.01 ||
                        std.emissive.b > 0.01)
                        ? std.emissive.clone()
                        : std.color.clone(),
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
      cityHolder.add(citySurfaces.lifeGroup);
      livingGrass = createLivingGrassField(cityModel);
      cityHolder.add(livingGrass.group);
      applyThemeRef.current?.(themeRef.current);
      applyMonumentStateRef.current?.();
      setCityLoaded(true);
    });

    // Dynamic Autonomous Pod Fleet cruising smoothly along the exact curved road loop & arched river bridge!
    const trafficCurve = new THREE.CatmullRomCurve3(
      cityTrafficPaths.grandLoop.points.map(
        ([x, z]) =>
          new THREE.Vector3(
            x,
            cityTrafficPaths.asphaltY + getBridgeRise(x, z),
            z
          )
      ),
      true,
      'centripetal'
    );
    const trafficSpeedU = 1.35 / cityTrafficPaths.grandLoop.length; // ~1.35 m/s serene cruising pace
    const trafficPods: {
      root: THREE.Group;
      phase: number;
      underglowMat: THREE.MeshBasicMaterial;
      headlights: THREE.Group;
    }[] = [];
    const trafficGroup = new THREE.Group();
    scene.add(trafficGroup);

    // 1. Autonomous River Sightseeing Boat cruising a smooth closed U-turn loop inside the S-curve river
    const riverBoat = createRiverBoatMesh();
    scene.add(riverBoat.group);
    const riverBoatPts: THREE.Vector3[] = [];
    {
      const zMin = -7.6;
      const zMax = 6.2; // stays cleanly north of the southern bridge (edge z ≈ +8.51)
      const laneOffset = 0.40; // river half-width is 1.02m -> generous margin on both banks
      const straightSteps = 44;
      const turnSteps = 18;
      const yWater = -0.095;

      // Southbound along west channel (lat = -laneOffset)
      for (let i = 0; i < straightSteps; i++) {
        const z = zMin + ((zMax - zMin) * i) / straightSteps;
        riverBoatPts.push(new THREE.Vector3(riverCenterXThree(z) - laneOffset, yWater, z));
      }
      // Smooth south semicircular U-turn (west -> south apex -> east)
      for (let i = 0; i < turnSteps; i++) {
        const a = Math.PI - (Math.PI * i) / turnSteps; // PI -> 0
        const lat = Math.cos(a) * laneOffset;
        const z = zMax + Math.sin(a) * laneOffset;
        riverBoatPts.push(new THREE.Vector3(riverCenterXThree(z) + lat, yWater, z));
      }
      // Northbound along east channel (lat = +laneOffset)
      for (let i = 0; i < straightSteps; i++) {
        const z = zMax - ((zMax - zMin) * i) / straightSteps;
        riverBoatPts.push(new THREE.Vector3(riverCenterXThree(z) + laneOffset, yWater, z));
      }
      // Smooth north semicircular U-turn (east -> north apex -> west)
      for (let i = 0; i < turnSteps; i++) {
        const a = (Math.PI * i) / turnSteps; // 0 -> PI
        const lat = Math.cos(a) * laneOffset;
        const z = zMin - Math.sin(a) * laneOffset;
        riverBoatPts.push(new THREE.Vector3(riverCenterXThree(z) + lat, yWater, z));
      }
    }
    const riverBoatCurve = new THREE.CatmullRomCurve3(riverBoatPts, true, 'centripetal');
    const riverBoatSpeedU = 0.95 / riverBoatCurve.getLength(); // serene ~0.95 m/s cruising speed
    const boatPos = new THREE.Vector3();
    const boatAhead = new THREE.Vector3();

    // 2. Two Low-Altitude Mini Delivery Drones patrolling above Delivery Hub (04) & East Plaza
    const drones = [
      {
        ...createDeliveryDroneMesh(0x2be8d8),
        cx: -10.5,
        cz: 5.5,
        rx: 2.6,
        rz: 1.8,
        baseY: 2.35,
        speed: 0.34,
        phase: 0.0,
      },
      {
        ...createDeliveryDroneMesh(0xff9e44),
        cx: 9.2,
        cz: -1.8,
        rx: 3.1,
        rz: 2.1,
        baseY: 2.95,
        speed: 0.26,
        phase: 2.2,
      },
    ];
    for (const d of drones) {
      scene.add(d.group);
    }

    void loadAutonomousPodTemplate().then((podTemplate) => {
      if (disposed || !podTemplate) return;
      const initialPhases = [0.025, 0.525]; // 2 passenger-scale autonomous shuttles cruising opposite halves of the city loop
      for (const phase of initialPhases) {
        const podRoot = new THREE.Group();
        const podMesh = podTemplate.clone(true);
        podMesh.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
          }
        });
        podRoot.add(podMesh);

        // Grounded soft contact shadow in Day mode, gentle warm light pool in Night mode
        const underglowMat = new THREE.MeshBasicMaterial({
          color: themeRef.current === 'night' ? 0xffe082 : 0x1a202c,
          transparent: true,
          opacity: themeRef.current === 'night' ? 0.30 : 0.22,
          depthWrite: false,
        });
        const underglow = new THREE.Mesh(
          new THREE.PlaneGeometry(0.33, 0.88),
          underglowMat
        );
        underglow.rotation.x = -Math.PI / 2;
        underglow.position.y = 0.008;
        podRoot.add(underglow);

        // Nighttime shuttle headlights + taillight bar
        const headlights = new THREE.Group();
        const beamMat = new THREE.MeshBasicMaterial({
          map: glowTexWarm,
          transparent: true,
          opacity: 0.52,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        nightPoolMats.push(beamMat);
        const beam = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 1.05), beamMat);
        beam.rotation.x = -Math.PI / 2;
        beam.position.set(0, 0.022, 0.82);
        headlights.add(beam);
        for (const sx of [-0.11, 0.11]) {
          const orb = new THREE.Mesh(
            new THREE.SphereGeometry(0.024, 8, 8),
            new THREE.MeshBasicMaterial({ color: 0xfff4c2 })
          );
          orb.position.set(sx, 0.17, 0.48);
          headlights.add(orb);
        }
        const tailBar = new THREE.Mesh(
          new THREE.BoxGeometry(0.24, 0.026, 0.018),
          new THREE.MeshBasicMaterial({ color: 0xff3b30 })
        );
        tailBar.position.set(0, 0.18, -0.48);
        headlights.add(tailBar);
        headlights.visible = themeRef.current === 'night';
        podRoot.add(headlights);

        const initPos = trafficCurve.getPointAt(phase);
        const initAhead = trafficCurve.getPointAt((phase + 0.004) % 1);
        podRoot.position.copy(initPos);
        podRoot.lookAt(initAhead);

        trafficGroup.add(podRoot);
        trafficPods.push({ root: podRoot, phase, underglowMat, headlights });
      }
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
      const stem = new THREE.Mesh(stemGeo, stemMat);
      stem.position.set(spec.x, spec.h + 0.18, spec.z);
      signboardsGroup.add(stem);

      const dotMat = new THREE.MeshBasicMaterial({ color: stageColor });
      const dot = new THREE.Mesh(dotGeo, dotMat);
      dot.position.set(spec.x, spec.h - 0.02, spec.z);
      signboardsGroup.add(dot);

      const spriteMat = new THREE.SpriteMaterial({
        transparent: true,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(spriteMat);
      sprite.position.set(spec.x, spec.h + 0.58, spec.z);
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

    const dormantMonumentColors: Record<'blue' | 'gold' | 'beacon', number> = {
      blue: 0x52657d,
      gold: 0x8e836a,
      beacon: 0x8fa3ad,
    };

    const monumentInternalEmissiveHex: Record<'blue' | 'gold' | 'beacon', number> = {
      blue: 0x1d6ef5,
      gold: 0xffae1a,
      beacon: 0x4ff0df,
    };

    const getMonumentTargetIntensity = (
      role: 'blue' | 'gold' | 'beacon',
      isNight: boolean
    ): number => {
      if (role === 'beacon') return isNight ? 1.45 : 0.92;
      if (role === 'blue') return isNight ? 1.15 : 0.78;
      return isNight ? 1.05 : 0.68;
    };

    const applyMonumentState = () => {
      const isLit = monumentLitRef.current;
      const isNight = themeRef.current === 'night';
      monumentLitGroup.visible = isLit;
      monumentDaisTrimMat.emissiveIntensity = isLit
        ? isNight
          ? 1.85
          : 1.15
        : isNight
          ? 0.48
          : 0.22;
      monumentStarHaloMat.opacity = isNight ? 0.56 : 0.34;
      monumentBasePoolMat.opacity = isNight ? 0.56 : 0.26;
      monumentUplightMat.opacity = isNight ? 0.16 : 0.07;
      monumentOuterRingMat.emissiveIntensity = isNight ? 1.8 : 1.15;
      monumentBaseStrip1Mat.emissiveIntensity = isNight ? 2.1 : 1.3;
      monumentBaseStrip2Mat.emissiveIntensity = isNight ? 2.0 : 1.25;
      monumentCollarStripMat.emissiveIntensity = isNight ? 1.65 : 1.0;
      monumentBeaconLight.intensity = isNight ? 2.1 : 0.75;
      monumentGoldLight.intensity = isNight ? 1.6 : 0.58;
      monumentBaseLight.intensity = isNight ? 2.8 : 1.05;
      monumentCelebration.setNightMode(isNight);
      monumentCelebration.setActive(isLit);

      for (const rec of monumentEmissives) {
        if (isLit) {
          rec.mat.color.copy(rec.baseColor);
          rec.mat.emissive.setHex(monumentInternalEmissiveHex[rec.role]);
          rec.mat.emissiveIntensity = getMonumentTargetIntensity(rec.role, isNight);
          rec.mat.roughness = 0.24;
        } else {
          rec.mat.color.setHex(dormantMonumentColors[rec.role]);
          rec.mat.emissive.copy(rec.baseEmissive);
          rec.mat.emissiveIntensity = isNight ? 0.05 : 0.0;
          rec.mat.roughness = 0.42;
        }
        rec.mat.needsUpdate = true;
      }
    };
    applyMonumentStateRef.current = applyMonumentState;
    applyMonumentState();

    const rebuildOverlays = () => {
      while (overlaysGroup.children.length) {
        overlaysGroup.remove(overlaysGroup.children[0]);
      }
      activeHalo = null;
      masteryGems.length = 0;
      const isNight = themeRef.current === 'night';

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
        const signEntry = signEntries.find((s) => s.chapterId === ch.id);
        if (signEntry) {
          const cacheKey = `${ch.id}_${isNight ? 'n' : 'd'}_${isSelected ? 1 : 0}_${isStageMatch ? 1 : 0}_${isLit ? 1 : 0}`;
          let cached = signTextureCache.get(cacheKey);
          if (!cached) {
            cached = createBuildingSignTexture(ch.id, ch.zone, ch.stageId, {
              isNight,
              isSelected,
              isStageMatch,
              isLit,
            });
            signTextureCache.set(cacheKey, cached);
          }
          const mat = signEntry.sprite.material as THREE.SpriteMaterial;
          mat.map = cached.texture;
          mat.needsUpdate = true;

          const baseH = isSelected ? 0.52 : 0.43;
          signEntry.sprite.scale.set(baseH * cached.aspect, baseH, 1);
          signEntry.sprite.position.set(
            spec.x,
            spec.h + (isSelected ? 0.64 : 0.58),
            spec.z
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
          marker.position.set(spec.x, spec.h + 1.12, spec.z);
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
          gem.position.set(spec.x, spec.h + (isSelected ? 1.45 : 1.05), spec.z);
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
      const mKey = `monument_${isNight ? 'n' : 'd'}_${mDone}_${mTotal}_${mLit ? 1 : 0}_${mPreview ? 1 : 0}`;
      let mCached = signTextureCache.get(mKey);
      if (!mCached) {
        mCached = createMonumentSignTexture(mDone, mTotal, {
          isNight,
          isLit: mLit,
          isPreviewing: mPreview,
        });
        signTextureCache.set(mKey, mCached);
      }
      const mMat = monumentSprite.material as THREE.SpriteMaterial;
      mMat.map = mCached.texture;
      mMat.needsUpdate = true;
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

    // Apply Day / Night lighting smoothly (sunlit maquette in Day; lit streetlamps, glowing building lamps/signs/windows in Night!)
    const applyTheme = (mode: WorldThemeMode) => {
      updateSkyDome(skyDome, mode);
      const isNight = mode === 'night';
      scene.fog = new THREE.FogExp2(
        isNight ? 0x0b152a : 0xd8e5f0,
        isNight ? 0.011 : 0.0072
      );
      hemiLight.intensity = isNight ? 0.48 : 0.94;
      hemiLight.color.setHex(isNight ? 0x4b70be : 0xf6fbff);
      sunLight.intensity = isNight ? 0.46 : 1.88;
      sunLight.color.setHex(isNight ? 0x86b8ff : 0xfff7ec);
      rimLight.intensity = isNight ? 0.78 : 0.55;
      scene.environmentIntensity = isNight ? 0.28 : 0.58;
      (seaPlane.material as THREE.MeshStandardMaterial).color.setHex(
        isNight ? 0x091326 : 0xcbdbe9
      );
      for (const cl of clouds) {
        cl.mesh.visible = !isNight;
      }
      nightLightsGroup.visible = isNight;
      riverBoat.nightGlow.visible = isNight;
      if (lawnMaterial) {
        lawnMaterial.color.setHex(isNight ? 0xb4cec0 : 0xffffff);
      }
      livingGrass?.setNightMode(isNight);
      citySurfaces?.setNightMode(isNight);
      for (const tp of trafficPods) {
        tp.underglowMat.color.setHex(isNight ? 0xffe082 : 0x1a202c);
        tp.underglowMat.opacity = isNight ? 0.34 : 0.22;
        tp.headlights.visible = isNight;
      }

      // Toggle all GLB streetlamp bulbs, 24h convenience signboard, building lamps, LED screens & beacons!
      for (const rec of nightEmissives) {
        if (rec.kind === 'lamp') {
          rec.mat.emissiveIntensity = isNight ? 4.8 : 0.06;
        } else if (rec.kind === 'lampAccent') {
          rec.mat.emissiveIntensity = isNight ? 2.4 : 0.12;
        } else if (rec.kind === 'sign24Bg') {
          rec.mat.emissiveIntensity = isNight ? 1.05 : 0.0;
        } else if (rec.kind === 'sign24Logo') {
          rec.mat.emissiveIntensity = isNight ? 0.55 : 0.0;
        } else if (rec.kind === 'fountain' || rec.kind === 'compass') {
          rec.mat.emissiveIntensity = isNight ? 2.8 : Math.min(0.4, rec.baseIntensity * 0.3);
        } else {
          rec.mat.emissiveIntensity = isNight
            ? Math.max(2.6, rec.baseIntensity * 2.4)
            : Math.min(1.1, rec.baseIntensity * 0.48);
        }
      }
      for (const g of nightGlasses) {
        if (isNight) {
          g.mat.emissive.setHex(g.warm ? 0xffcb70 : 0x9be7ff);
          g.mat.emissiveIntensity = g.warm ? 0.78 : 0.62;
        } else {
          g.mat.emissive.setHex(0x000000);
          g.mat.emissiveIntensity = 0;
        }
      }
    };
    applyThemeRef.current = applyTheme;
    applyTheme(themeRef.current);

    // Playable Human-Scale Hovering Blender Ceramic Capsule Robot (~0.52m tall = realistic human scale!)
    const robotRoot = new THREE.Group();
    const initSpec =
      BUILDINGS_3D.find((b) => b.chapterId === selectedRef.current) ?? BUILDINGS_3D[0];
    const initStand = getBuildingFrontStand(initSpec, 0.78);
    robotRoot.position.set(initStand.x, 0, initStand.z);

    navigateRobotToRef.current = (gx: number, gz: number) => {
      robotPathRef.current = findCityPath(
        robotRoot.position.x,
        robotRoot.position.z,
        gx,
        gz
      );
    };

    const robotRig = createRobotRig();
    robotRig.group.scale.setScalar(0.34);
    robotRig.group.position.y = 0.15;
    robotRoot.add(robotRig.group);

    // Subtle glowing mint-cyan hovering repulsor ring floating beneath the ceramic capsule!
    const hoverRingMat = new THREE.MeshStandardMaterial({
      color: 0x4ef5bc,
      emissive: 0x2be8d8,
      emissiveIntensity: 1.6,
      roughness: 0.15,
      transparent: true,
      opacity: 0.88,
    });
    const hoverRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.155, 0.016, 10, 32),
      hoverRingMat
    );
    hoverRing.rotation.x = Math.PI / 2;
    hoverRing.position.y = 0.065;
    robotRoot.add(hoverRing);

    const hoverGlowDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.19, 28),
      new THREE.MeshBasicMaterial({
        color: 0x2be8d8,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
      })
    );
    hoverGlowDisc.rotation.x = -Math.PI / 2;
    hoverGlowDisc.position.y = 0.045;
    robotRoot.add(hoverGlowDisc);

    scene.add(robotRoot);

    // Keyboard WASD / Arrow Controls + Enter/E to enter selected building!
    const pressedKeys = new Set<string>();
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || document.querySelector('dialog[open]')) {
        return;
      }
      const k = e.key.toLowerCase();
      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        controls.mouseButtons.LEFT = THREE.MOUSE.PAN;
        renderer.domElement.style.cursor = 'move';
        return;
      }
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        pressedKeys.add(k);
        robotPathRef.current = [];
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
            pos: new THREE.Vector3(MONUMENT_3D.x - 4.0, 6.2, MONUMENT_3D.z + 9.4),
            target: new THREE.Vector3(MONUMENT_3D.x, 1.85, MONUMENT_3D.z),
          };
          const stand = resolveRobotCollision(
            MONUMENT_3D.x,
            MONUMENT_3D.z + 1.25,
            ROBOT_COLLISION_RADIUS + 0.14
          );
          navigateRobotToRef.current?.(stand.x, stand.z);
          return;
        }
        const chId = hitData.chapterId as number;
        setMonumentCardOpen(false);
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
        robotPathRef.current = findCityPath(
          robotRoot.position.x,
          robotRoot.position.z,
          safeDest.x,
          safeDest.z
        );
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
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
      }
    });
    ro.observe(el);

    let animId = 0;
    const clock = new THREE.Clock();
    const moveVec = new THREE.Vector3();
    const forward = new THREE.Vector3();
    const right = new THREE.Vector3();
    const podPos = new THREE.Vector3();
    const podAhead = new THREE.Vector3();

    const animate = () => {
      animId = window.requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.getElapsedTime();

      // 1. Robot WASD / Click-to-Glide Movement relative to current camera yaw
      let isGliding = false;
      moveVec.set(0, 0, 0);
      camera.getWorldDirection(forward);
      forward.y = 0;
      forward.normalize();
      right.crossVectors(forward, THREE.Object3D.DEFAULT_UP).normalize();

      if (pressedKeys.has('w') || pressedKeys.has('arrowup')) moveVec.add(forward);
      if (pressedKeys.has('s') || pressedKeys.has('arrowdown')) moveVec.sub(forward);
      if (pressedKeys.has('d') || pressedKeys.has('arrowright')) moveVec.add(right);
      if (pressedKeys.has('a') || pressedKeys.has('arrowleft')) moveVec.sub(right);

      const steerTowards = (targetYaw: number) => {
        let diff = targetYaw - robotRoot.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        robotRoot.rotation.y += diff * 0.12;
      };

      const WASD_SPEED = 2.1; // Calm, controllable human-scale hovering pace
      const CLICK_GLIDE_SPEED = 2.35;

      if (moveVec.lengthSq() > 0.001) {
        moveVec.normalize().multiplyScalar(WASD_SPEED * dt);
        const prevX = robotRoot.position.x;
        const prevZ = robotRoot.position.z;
        const resolved = moveRobotWithCollision(
          prevX,
          prevZ,
          prevX + moveVec.x,
          prevZ + moveVec.z,
          ROBOT_COLLISION_RADIUS
        );
        robotRoot.position.x = resolved.x;
        robotRoot.position.z = resolved.z;

        const movedX = resolved.x - prevX;
        const movedZ = resolved.z - prevZ;
        const movedDist = Math.hypot(movedX, movedZ);
        if (movedDist > 0.002) {
          isGliding = true;
          steerTowards(Math.atan2(movedX, movedZ));
        } else {
          // Blocked straight-on by a building: face desired direction without leaning forward
          steerTowards(Math.atan2(moveVec.x, moveVec.z));
        }

        controls.target.lerp(
          new THREE.Vector3(robotRoot.position.x, 0.55, robotRoot.position.z),
          0.075
        );

        let nearest: BuildingSpec3D | null = null;
        let minDist = 2.4;
        for (const b of BUILDINGS_3D) {
          const d = Math.hypot(
            b.x - robotRoot.position.x,
            b.z - robotRoot.position.z
          );
          if (d < minDist) {
            minDist = d;
            nearest = b;
          }
        }
        if (nearest && nearest.chapterId !== selectedRef.current) {
          selectionFromWalkRef.current = true;
          onSelectRef.current(nearest.chapterId);
        }
      } else if (robotPathRef.current.length > 0) {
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

      // Silky aerodynamic floating hover & forward-lean glide (NO footstep bouncing or marching!)
      const hoverWave = Math.sin(t * 2.8);
      const targetHoverY = (isGliding ? 0.175 : 0.145) + hoverWave * 0.03;
      robotRig.group.position.y = THREE.MathUtils.lerp(
        robotRig.group.position.y,
        targetHoverY,
        0.15
      );
      // Aerodynamic forward tilt while gliding, upright when hovering
      robotRig.group.rotation.x = THREE.MathUtils.lerp(
        robotRig.group.rotation.x,
        isGliding ? 0.16 : 0,
        0.12
      );
      robotRig.group.rotation.z = THREE.MathUtils.lerp(
        robotRig.group.rotation.z,
        0,
        0.14
      );
      // Both arms tuck smoothly back while gliding, relax when hovering
      const armGlideX = isGliding ? -0.28 : 0;
      robotRig.leftArm.rotation.x = THREE.MathUtils.lerp(
        robotRig.leftArm.rotation.x,
        armGlideX,
        0.12
      );
      robotRig.rightArm.rotation.x = THREE.MathUtils.lerp(
        robotRig.rightArm.rotation.x,
        armGlideX,
        0.12
      );
      robotRig.head.rotation.y = THREE.MathUtils.lerp(
        robotRig.head.rotation.y,
        isGliding ? 0 : Math.sin(t * 0.9) * 0.16,
        0.1
      );

      // Pulse glowing hover repulsor ring beneath the robot
      const ringScale = (isGliding ? 1.15 : 1.0) + hoverWave * 0.07;
      hoverRing.scale.set(ringScale, ringScale, 1);
      hoverGlowDisc.scale.set(ringScale, ringScale, 1);
      hoverRingMat.emissiveIntensity = isGliding ? 2.1 : 1.45 + hoverWave * 0.25;

      // Fade click-to-walk pulse ring
      const ringMat = destRing.material as THREE.MeshBasicMaterial;
      if (ringMat.opacity > 0.01) {
        ringMat.opacity *= 0.94;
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

      // Gently pulse active selection halo, Python Monument internal breathing glow, fireworks & spin floating crystals
      if (activeHalo) {
        const s = 1 + Math.sin(t * 3.2) * 0.045;
        activeHalo.scale.set(s, s, 1);
      }
      if (monumentLitGroup.visible) {
        const breath = 1 + Math.sin(t * 2.2) * 0.1;
        const isNightNow = themeRef.current === 'night';
        for (const rec of monumentEmissives) {
          rec.mat.emissiveIntensity =
            getMonumentTargetIntensity(rec.role, isNightNow) * breath;
        }
        const stripBreath = 1 + Math.sin(t * 2.5 + 0.6) * 0.12;
        monumentBaseStrip1Mat.emissiveIntensity = (isNightNow ? 2.1 : 1.3) * stripBreath;
        monumentBaseStrip2Mat.emissiveIntensity = (isNightNow ? 2.0 : 1.25) * (1 + Math.cos(t * 2.5) * 0.12);
        monumentOuterRingMat.emissiveIntensity = (isNightNow ? 1.8 : 1.15) * breath;
        const starPulse = 1 + Math.sin(t * 2.8) * 0.08;
        monumentStarHalo.scale.set(0.46 * starPulse, 0.46 * starPulse, 1);
        const rPulse = 1 + Math.sin(t * 2.6) * 0.025;
        monumentOuterRing.scale.set(rPulse, rPulse, 1);
      }
      monumentCelebration.update(dt);
      for (const gem of masteryGems) {
        gem.rotation.y = t * 1.4;
      }

      // Cruise autonomous capsule pods smoothly along the exact V7 curved road loop & river bridge
      for (const tp of trafficPods) {
        const u = (tp.phase + t * trafficSpeedU) % 1;
        trafficCurve.getPointAt(u, podPos);
        trafficCurve.getPointAt((u + 0.004) % 1, podAhead);
        tp.root.position.copy(podPos);
        tp.root.lookAt(podAhead);
      }

      // Cruise river sightseeing boat along smooth closed U-turn loop inside the turquoise river
      const boatU = (t * riverBoatSpeedU) % 1;
      riverBoatCurve.getPointAt(boatU, boatPos);
      riverBoatCurve.getPointAt((boatU + 0.008) % 1, boatAhead);
      const bobY = Math.sin(t * 2.4) * 0.008;
      riverBoat.group.position.set(boatPos.x, boatPos.y + bobY, boatPos.z);
      riverBoat.group.lookAt(boatAhead.x, boatPos.y + bobY, boatAhead.z);
      const wakeScale = 0.85 + ((t * 0.9) % 1) * 0.6;
      riverBoat.wake.scale.set(wakeScale, wakeScale, 1);

      // Gently hover & patrol 2 low-altitude mini delivery drones above Delivery Hub & Market
      for (const d of drones) {
        const a = t * d.speed + d.phase;
        const dx = d.cx + Math.cos(a) * d.rx;
        const dz = d.cz + Math.sin(a) * d.rz;
        const dy = d.baseY + Math.sin(t * 1.6 + d.phase) * 0.11;
        const nx = d.cx + Math.cos(a + 0.05) * d.rx;
        const nz = d.cz + Math.sin(a + 0.05) * d.rz;
        d.group.position.set(dx, dy, dz);
        d.group.lookAt(nx, dy - 0.04, nz);
        for (const r of d.rotors) {
          r.rotation.z = t * 24;
        }
      }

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
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(animId);
      ro.disconnect();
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
      monumentOuterRing.geometry.dispose();
      monumentDaisTrimGeo.dispose();
      monumentBaseStrip1Geo.dispose();
      monumentBaseStrip2Geo.dispose();
      monumentCollarStripGeo.dispose();
      monumentUplightGeo.dispose();
      nightPoolGeo.dispose();
      glowTexWarm.dispose();
      glowTexCyan.dispose();
      glowTexIndigo.dispose();
      glowTexCoral.dispose();
      for (const m of nightPoolMats) {
        m.dispose();
      }
      monumentCelebration.dispose();
      citySurfaces?.dispose();
      livingGrass?.dispose();
      lawnTextures.dispose();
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
      {!cityLoaded && (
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
