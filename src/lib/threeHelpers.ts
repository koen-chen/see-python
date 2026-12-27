import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type WorldThemeMode = 'day' | 'night';

export function hasWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

/**
 * Configure filmic ACES tone mapping + studio IBL reflections (RoomEnvironment)
 * so stylized rounded-bevel meshes look like tactile clay / Spline miniatures.
 */
export function setupCinemaRenderer(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene
): THREE.PMREMGenerator {
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.65;
  return pmrem;
}

/**
 * Procedural Sky Dome with smooth vertical zenith-to-horizon gradient
 */
export function createSkyDome(mode: WorldThemeMode): THREE.Mesh {
  const geo = new THREE.SphereGeometry(95, 32, 20);
  const topColor = new THREE.Color(mode === 'day' ? 0x7cb8f7 : 0x0b1429);
  const midColor = new THREE.Color(mode === 'day' ? 0xcce5fc : 0x18284a);
  const botColor = new THREE.Color(mode === 'day' ? 0xf6efe6 : 0x263455);

  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTop: { value: topColor },
      uMid: { value: midColor },
      uBot: { value: botColor },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTop;
      uniform vec3 uMid;
      uniform vec3 uBot;
      varying vec3 vWorldPos;
      void main() {
        float h = normalize(vWorldPos).y;
        vec3 col = h > 0.0
          ? mix(uMid, uTop, pow(clamp(h, 0.0, 1.0), 0.72))
          : mix(uMid, uBot, clamp(-h * 2.5, 0.0, 1.0));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return new THREE.Mesh(geo, mat);
}

export function updateSkyDome(sky: THREE.Mesh, mode: WorldThemeMode): void {
  const mat = sky.material as THREE.ShaderMaterial;
  mat.uniforms.uTop.value.setHex(mode === 'day' ? 0x7cb8f7 : 0x0b1429);
  mat.uniforms.uMid.value.setHex(mode === 'day' ? 0xcce5fc : 0x18284a);
  mat.uniforms.uBot.value.setHex(mode === 'day' ? 0xf6efe6 : 0x263455);
}

/**
 * Procedural crisp diamond-grid bump & color textures for realistic Pineapple Bun crust!
 */
let bunTexCache: { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } | null = null;
function getBunTextures() {
  if (bunTexCache) return bunTexCache;
  const size = 256;
  const c1 = document.createElement('canvas');
  c1.width = c1.height = size;
  const ctx1 = c1.getContext('2d')!;
  ctx1.fillStyle = '#f2ae52';
  ctx1.fillRect(0, 0, size, size);

  const c2 = document.createElement('canvas');
  c2.width = c2.height = size;
  const ctx2 = c2.getContext('2d')!;
  ctx2.fillStyle = '#d0d0d0';
  ctx2.fillRect(0, 0, size, size);

  // Diagonal crispy sugar crust lattice
  const step = 32;
  ctx1.strokeStyle = '#c86f20';
  ctx1.lineWidth = 5;
  ctx2.strokeStyle = '#303030';
  ctx2.lineWidth = 6;
  for (let i = -size; i < size * 2; i += step) {
    ctx1.beginPath();
    ctx1.moveTo(i, 0);
    ctx1.lineTo(i + size, size);
    ctx1.stroke();
    ctx1.beginPath();
    ctx1.moveTo(i + size, 0);
    ctx1.lineTo(i, size);
    ctx1.stroke();

    ctx2.beginPath();
    ctx2.moveTo(i, 0);
    ctx2.lineTo(i + size, size);
    ctx2.stroke();
    ctx2.beginPath();
    ctx2.moveTo(i + size, 0);
    ctx2.lineTo(i, size);
    ctx2.stroke();
  }

  const map = new THREE.CanvasTexture(c1);
  map.colorSpace = THREE.SRGBColorSpace;
  const bump = new THREE.CanvasTexture(c2);
  bunTexCache = { map, bump };
  return bunTexCache;
}

/**
 * Striped fabric awning texture for Bakery & Market stalls
 */
let awningTexCache: THREE.CanvasTexture | null = null;
export function getAwningTexture(stripeHex = '#e85d2a'): THREE.CanvasTexture {
  if (awningTexCache && stripeHex === '#e85d2a') return awningTexCache;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? stripeHex : '#fff9f2';
    ctx.fillRect(i * 32, 0, 32, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (stripeHex === '#e85d2a') awningTexCache = tex;
  return tex;
}

/**
 * Tactile ceramic-toy 3D Robot Character with rounded bevels, expressive eyes, swinging arms & antenna!
 */
export interface RobotRig {
  group: THREE.Group;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  head: THREE.Object3D;
  bulbMat: THREE.MeshStandardMaterial;
}

export function createRobotRig(): RobotRig {
  const group = new THREE.Group();

  // Tactile rounded orange-apricot torso
  const body = new THREE.Mesh(
    new RoundedBoxGeometry(0.66, 0.56, 0.54, 4, 0.14),
    new THREE.MeshStandardMaterial({
      color: 0xff9848,
      roughness: 0.34,
      metalness: 0.08,
    })
  );
  body.position.y = 0.46;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Chest badge LED
  const chest = new THREE.Mesh(
    new RoundedBoxGeometry(0.24, 0.14, 0.06, 2, 0.03),
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 0.45,
      roughness: 0.2,
    })
  );
  chest.position.set(0, 0.48, 0.27);
  group.add(chest);

  // Swinging rounded arms
  const armGeo = new THREE.CapsuleGeometry(0.08, 0.26, 6, 10);
  const armMat = new THREE.MeshStandardMaterial({ color: 0xf0f4f8, roughness: 0.28 });
  const leftArm = new THREE.Mesh(armGeo, armMat);
  leftArm.position.set(-0.42, 0.48, 0);
  leftArm.castShadow = true;
  const rightArm = new THREE.Mesh(armGeo, armMat);
  rightArm.position.set(0.42, 0.48, 0);
  rightArm.castShadow = true;
  group.add(leftArm, rightArm);

  // Head assembly
  const head = new THREE.Group();
  head.position.y = 1.04;

  const skull = new THREE.Mesh(
    new RoundedBoxGeometry(0.88, 0.6, 0.68, 5, 0.18),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.22,
      metalness: 0.06,
    })
  );
  skull.castShadow = true;
  skull.receiveShadow = true;
  head.add(skull);

  // Glossy dark-emerald visor
  const visor = new THREE.Mesh(
    new RoundedBoxGeometry(0.7, 0.34, 0.12, 3, 0.08),
    new THREE.MeshStandardMaterial({
      color: 0x095c48,
      emissive: 0x064032,
      roughness: 0.12,
      metalness: 0.25,
    })
  );
  visor.position.set(0, 0.0, 0.31);
  head.add(visor);

  // Glowing friendly capsule eyes
  const eyeGeo = new THREE.CapsuleGeometry(0.055, 0.07, 4, 8);
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0xfffef5,
    emissive: 0xfff8dc,
    emissiveIntensity: 0.9,
  });
  const lEye = new THREE.Mesh(eyeGeo, eyeMat);
  lEye.position.set(-0.16, 0.01, 0.37);
  const rEye = new THREE.Mesh(eyeGeo, eyeMat);
  rEye.position.set(0.16, 0.01, 0.37);
  head.add(lEye, rEye);

  // Side ear pods
  const earGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.1, 14);
  earGeo.rotateZ(Math.PI / 2);
  const earMat = new THREE.MeshStandardMaterial({ color: 0x1e3550, roughness: 0.35 });
  const lEar = new THREE.Mesh(earGeo, earMat);
  lEar.position.set(-0.46, 0, 0);
  const rEar = new THREE.Mesh(earGeo, earMat);
  rEar.position.set(0.46, 0, 0);
  head.add(lEar, rEar);

  // Antenna + glowing amber beacon
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.035, 0.28, 10),
    earMat
  );
  stem.position.y = 0.42;
  head.add(stem);

  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xffb703,
    emissive: 0xffb703,
    emissiveIntensity: 0.8,
    roughness: 0.15,
  });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), bulbMat);
  bulb.position.y = 0.6;
  bulb.castShadow = true;
  head.add(bulb);

  group.add(head);

  // Rounded dark-navy boots
  const footGeo = new RoundedBoxGeometry(0.22, 0.16, 0.34, 3, 0.06);
  const footMat = new THREE.MeshStandardMaterial({ color: 0x182b42, roughness: 0.4 });
  const lFoot = new THREE.Mesh(footGeo, footMat);
  lFoot.position.set(-0.18, 0.08, 0.04);
  lFoot.castShadow = true;
  const rFoot = new THREE.Mesh(footGeo, footMat);
  rFoot.position.set(0.18, 0.08, 0.04);
  rFoot.castShadow = true;
  group.add(lFoot, rFoot);

  return { group, leftArm, rightArm, head, bulbMat };
}

/**
 * Baked Golden 3D Pineapple Bun with diamond-lattice bump texture
 */
export function createPineappleBunMesh(): THREE.Group {
  const group = new THREE.Group();
  const { map, bump } = getBunTextures();

  const baseGeo = new THREE.SphereGeometry(0.37, 22, 16);
  baseGeo.scale(1, 0.58, 1);
  const base = new THREE.Mesh(
    baseGeo,
    new THREE.MeshStandardMaterial({ color: 0xe69745, roughness: 0.68 })
  );
  base.position.y = 0.19;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const capGeo = new THREE.SphereGeometry(
    0.365,
    24,
    14,
    0,
    Math.PI * 2,
    0,
    Math.PI * 0.52
  );
  capGeo.scale(1, 0.72, 1);
  const cap = new THREE.Mesh(
    capGeo,
    new THREE.MeshStandardMaterial({
      map,
      bumpMap: bump,
      bumpScale: 0.035,
      roughness: 0.42,
      metalness: 0.04,
    })
  );
  cap.position.y = 0.22;
  cap.castShadow = true;
  group.add(cap);

  return group;
}

/**
 * Fluffy low-poly stylized 3D cloud
 */
export function createCloudMesh(): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.9,
    transparent: true,
    opacity: 0.88,
  });
  const puffs: [number, number, number, number][] = [
    [0, 0, 0, 0.95],
    [-0.75, -0.1, 0.12, 0.68],
    [0.8, -0.12, -0.08, 0.72],
    [0.25, 0.28, -0.1, 0.58],
  ];
  for (const [x, y, z, r] of puffs) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), mat);
    m.position.set(x, y, z);
    g.add(m);
  }
  return g;
}

/**
 * Multi-tier lush stylized tree (Monument Valley / Animal Crossing vibe)
 */
export function createStylizedTree(variant: 0 | 1 = 0): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.13, 0.5, 8),
    new THREE.MeshStandardMaterial({ color: 0x8f5b3a, roughness: 0.85 })
  );
  trunk.position.y = 0.25;
  trunk.castShadow = true;
  g.add(trunk);

  if (variant === 0) {
    const c1 = new THREE.Mesh(
      new THREE.ConeGeometry(0.46, 0.78, 8),
      new THREE.MeshStandardMaterial({ color: 0x2ea87f, roughness: 0.7 })
    );
    c1.position.y = 0.76;
    c1.castShadow = true;
    const c2 = new THREE.Mesh(
      new THREE.ConeGeometry(0.34, 0.62, 8),
      new THREE.MeshStandardMaterial({ color: 0x45c498, roughness: 0.68 })
    );
    c2.position.y = 1.18;
    c2.castShadow = true;
    g.add(c1, c2);
  } else {
    const foliage = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.45, 1),
      new THREE.MeshStandardMaterial({ color: 0x52c788, roughness: 0.72 })
    );
    foliage.position.y = 0.82;
    foliage.castShadow = true;
    g.add(foliage);
  }
  return g;
}

/**
 * Cute 3D City Shuttle Bus that cruises around the city ring road!
 */
export function createShuttleBusMesh(): THREE.Group {
  const bus = new THREE.Group();
  const body = new THREE.Mesh(
    new RoundedBoxGeometry(0.62, 0.42, 1.24, 3, 0.1),
    new THREE.MeshStandardMaterial({ color: 0xffb703, roughness: 0.35 })
  );
  body.position.y = 0.32;
  body.castShadow = true;
  bus.add(body);

  const roof = new THREE.Mesh(
    new RoundedBoxGeometry(0.56, 0.1, 1.12, 2, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })
  );
  roof.position.y = 0.54;
  bus.add(roof);

  // Windshield + side windows
  const glass = new THREE.Mesh(
    new RoundedBoxGeometry(0.64, 0.16, 0.92, 2, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x1b3a5c, roughness: 0.15, metalness: 0.3 })
  );
  glass.position.set(0, 0.36, 0.04);
  bus.add(glass);

  // Glowing headlights
  const hlMat = new THREE.MeshStandardMaterial({
    color: 0xfff8d6,
    emissive: 0xffe066,
    emissiveIntensity: 1.2,
  });
  for (const hx of [-0.18, 0.18]) {
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), hlMat);
    hl.position.set(hx, 0.22, 0.62);
    bus.add(hl);
  }

  // Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12);
  wheelGeo.rotateZ(Math.PI / 2);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1a2636, roughness: 0.7 });
  for (const [wx, wz] of [
    [-0.31, 0.36],
    [0.31, 0.36],
    [-0.31, -0.36],
    [0.31, -0.36],
  ]) {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.position.set(wx, 0.11, wz);
    bus.add(w);
  }
  return bus;
}

/**
 * Clean 3D Label Sprite (used selectively inside Lesson 3D stages, NOT cluttering the overworld!)
 */
export function createTextSprite(
  text: string,
  options: {
    bg?: string;
    color?: string;
    border?: string;
    fontSize?: number;
    scale?: number;
    subtitle?: string;
  } = {}
): THREE.Sprite {
  const {
    bg = '#ffffff',
    color = '#132338',
    border = '#0c8c6c',
    fontSize = 34,
    scale = 1.45,
    subtitle,
  } = options;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  const paddingX = 28;
  const paddingY = 18;

  ctx.font = `700 ${fontSize}px "JetBrains Mono", "PingFang SC", sans-serif`;
  const textW = ctx.measureText(text).width;
  let subW = 0;
  if (subtitle) {
    ctx.font = `600 ${Math.round(fontSize * 0.6)}px "PingFang SC", sans-serif`;
    subW = ctx.measureText(subtitle).width;
  }

  const w = Math.max(120, Math.ceil(Math.max(textW, subW) + paddingX * 2));
  const h = subtitle
    ? Math.ceil(fontSize * 1.9 + paddingY * 2)
    : Math.ceil(fontSize * 1.2 + paddingY * 2);

  canvas.width = w;
  canvas.height = h;

  ctx.beginPath();
  ctx.roundRect(4, 4, w - 8, h - 8, 18);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = border;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.font = `700 ${fontSize}px "JetBrains Mono", "PingFang SC", sans-serif`;
  ctx.fillText(text, w / 2, subtitle ? h * 0.38 : h / 2 + 1);

  if (subtitle) {
    ctx.font = `600 ${Math.round(fontSize * 0.58)}px "PingFang SC", sans-serif`;
    ctx.fillStyle = '#4b6178';
    ctx.fillText(subtitle, w / 2, h * 0.74);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  const aspect = w / h;
  sprite.scale.set(scale * aspect * 0.52, scale * 0.52, 1);
  return sprite;
}

/**
 * Glowing 3D curved energy beam connecting a Variable Pedestal to a Value Cube
 */
export function createCurvedBeam(
  from: THREE.Vector3,
  to: THREE.Vector3,
  colorHex: number,
  arcHeight = 0.75
): THREE.Group {
  const group = new THREE.Group();
  const mid = new THREE.Vector3().addVectors(from, to).multiplyScalar(0.5);
  mid.y += arcHeight;

  const curve = new THREE.QuadraticBezierCurve3(from, mid, to);
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.6,
    roughness: 0.2,
  });
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.055, 10, false), mat);
  group.add(tube);

  const tangent = curve.getTangent(1).normalize();
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 12), mat);
  cone.position.copy(to);
  cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent);
  group.add(cone);

  return group;
}
