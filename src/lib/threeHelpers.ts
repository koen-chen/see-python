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
 * Ultra-minimalist Ceramic Capsule Robot Guide (Concept A):
 * Pure matte-white porcelain egg torso & rounded capsule head, glossy deep-navy glass visor,
 * luminous mint-emerald dot eyes, warm orange sphere antenna, and smooth floating pill arms.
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

  const ceramicWhite = new THREE.MeshPhysicalMaterial({
    color: 0xf7f9fc,
    roughness: 0.28,
    metalness: 0.02,
    clearcoat: 0.38,
    clearcoatRoughness: 0.22,
  });

  // Smooth revolved egg-capsule torso via LatheGeometry (no clunky boxy feet!)
  const bodyPoints: THREE.Vector2[] = [];
  const segs = 22;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs; // 0 (bottom) -> 1 (top neck)
    const angle = (t - 0.5) * Math.PI;
    // Slight teardrop fullness near bottom-mid, tapering smoothly at base and neck
    const r = Math.cos(angle) * (0.33 - 0.03 * Math.sin(angle));
    const y = 0.02 + t * 0.74;
    bodyPoints.push(new THREE.Vector2(Math.max(0.001, r), y));
  }
  const bodyGeo = new THREE.LatheGeometry(bodyPoints, 36);
  const body = new THREE.Mesh(bodyGeo, ceramicWhite);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Subtle recessed dark-slate neck seam collar
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.2, 0.05, 24),
    new THREE.MeshStandardMaterial({ color: 0x3b4d63, roughness: 0.5 })
  );
  collar.position.y = 0.76;
  group.add(collar);

  // Smooth angled matte-white pill arms (pivoted cleanly from shoulder!)
  const armGeo = new THREE.CapsuleGeometry(0.082, 0.24, 10, 18);
  armGeo.translate(0, -0.12, 0); // pivot at shoulder
  const leftArm = new THREE.Mesh(armGeo, ceramicWhite);
  leftArm.position.set(-0.34, 0.64, 0);
  leftArm.rotation.z = -0.26;
  leftArm.castShadow = true;

  const rightArm = new THREE.Mesh(armGeo, ceramicWhite);
  rightArm.position.set(0.34, 0.64, 0);
  rightArm.rotation.z = 0.26;
  rightArm.castShadow = true;
  group.add(leftArm, rightArm);

  // Sculpted wide-capsule ceramic head assembly
  const head = new THREE.Group();
  head.position.y = 1.07;

  const skullGeo = new THREE.SphereGeometry(0.36, 36, 26);
  skullGeo.scale(1.18, 0.88, 0.96);
  const skull = new THREE.Mesh(skullGeo, ceramicWhite);
  skull.castShadow = true;
  skull.receiveShadow = true;
  head.add(skull);

  // Recessed glossy dark-navy rounded-pill glass visor
  const visorBezel = new THREE.Mesh(
    new RoundedBoxGeometry(0.56, 0.32, 0.16, 5, 0.11),
    new THREE.MeshStandardMaterial({ color: 0xdce4ee, roughness: 0.35 })
  );
  visorBezel.position.set(0, -0.01, 0.255);
  head.add(visorBezel);

  const visor = new THREE.Mesh(
    new RoundedBoxGeometry(0.52, 0.285, 0.16, 5, 0.1),
    new THREE.MeshPhysicalMaterial({
      color: 0x15243a,
      roughness: 0.06,
      metalness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    })
  );
  visor.position.set(0, -0.01, 0.268);
  head.add(visor);

  // Luminous mint-emerald circular dot eyes (clean, iconic, friendly!)
  const eyeGeo = new THREE.SphereGeometry(0.052, 18, 14);
  eyeGeo.scale(1, 1.04, 0.45);
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x8ef7d2,
    emissive: 0x43e6b0,
    emissiveIntensity: 1.55,
    roughness: 0.1,
  });
  const lEye = new THREE.Mesh(eyeGeo, eyeMat);
  lEye.position.set(-0.135, -0.005, 0.348);
  const rEye = new THREE.Mesh(eyeGeo, eyeMat);
  rEye.position.set(0.135, -0.005, 0.348);
  head.add(lEye, rEye);

  // Minimal flared white ceramic stem + warm orange sphere antenna tip
  const stemPts = [
    new THREE.Vector2(0.055, 0.0),
    new THREE.Vector2(0.026, 0.045),
    new THREE.Vector2(0.022, 0.12),
  ];
  const stem = new THREE.Mesh(new THREE.LatheGeometry(stemPts, 18), ceramicWhite);
  stem.position.y = 0.3;
  head.add(stem);

  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xf4963f,
    emissive: 0xe87b1e,
    emissiveIntensity: 0.28,
    roughness: 0.24,
    metalness: 0.04,
  });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.068, 20, 16), bulbMat);
  bulb.position.y = 0.455;
  bulb.castShadow = true;
  head.add(bulb);

  group.add(head);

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
 * Sculpted tactile ceramic-toy tree (smooth rounded multi-sphere canopies matching our ceramic city!)
 */
export function createStylizedTree(variant: 0 | 1 = 0): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.11, 0.52, 12),
    new THREE.MeshStandardMaterial({ color: 0x9c6b49, roughness: 0.78 })
  );
  trunk.position.y = 0.26;
  trunk.castShadow = true;
  g.add(trunk);

  if (variant === 0) {
    // Tiered rounded puff cypress
    const mat1 = new THREE.MeshStandardMaterial({ color: 0x2fb386, roughness: 0.58 });
    const mat2 = new THREE.MeshStandardMaterial({ color: 0x52d1a3, roughness: 0.55 });
    const p1 = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 14), mat1);
    p1.scale.set(1, 0.85, 1);
    p1.position.y = 0.72;
    p1.castShadow = true;
    const p2 = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 14), mat2);
    p2.position.y = 1.1;
    p2.castShadow = true;
    g.add(p1, p2);
  } else {
    // Organic cloud-canopy tree (3 soft overlapping matte spheres)
    const mat = new THREE.MeshStandardMaterial({ color: 0x54cb92, roughness: 0.6 });
    const spots: [number, number, number, number][] = [
      [0, 0.88, 0, 0.36],
      [-0.22, 0.74, 0.14, 0.26],
      [0.24, 0.76, -0.1, 0.25],
    ];
    for (const [x, y, z, r] of spots) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 14), mat);
      puff.position.set(x, y, z);
      puff.castShadow = true;
      g.add(puff);
    }
  }
  return g;
}

/**
 * Miniature Central Plaza Fountain with turquoise water basin & ceramic spire
 */
export function createPlazaFountain(): THREE.Group {
  const f = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: 0xf4f7fb, roughness: 0.45 });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.12, 14, 32), stone);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.16;
  rim.castShadow = true;
  f.add(rim);

  const water = new THREE.Mesh(
    new THREE.CylinderGeometry(0.72, 0.72, 0.12, 28),
    new THREE.MeshPhysicalMaterial({
      color: 0x4cc9f0,
      roughness: 0.08,
      metalness: 0.1,
      clearcoat: 1.0,
    })
  );
  water.position.y = 0.12;
  f.add(water);

  const tier = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.46, 18), stone);
  tier.position.y = 0.32;
  tier.castShadow = true;
  f.add(tier);

  const jet = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 14, 12),
    new THREE.MeshStandardMaterial({
      color: 0xb8f2ff,
      emissive: 0x67e8f9,
      emissiveIntensity: 0.4,
      roughness: 0.15,
    })
  );
  jet.position.y = 0.64;
  f.add(jet);
  return f;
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
