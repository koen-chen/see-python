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
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.65;
  return pmrem;
}

export const bayHorizon = { day: 0xc1e8fc, night: 0x293f63 };
export const moonDirection = new THREE.Vector3(.29,.115,-1).normalize();

const blendTarget = new THREE.Color();
export function blendColor(out: THREE.Color, day: number, night: number, blend: number) {
  return out.setHex(day).lerp(blendTarget.setHex(night), blend);
}

export function createBaySky() {
  const sky = new THREE.Mesh(new THREE.SphereGeometry(355, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: {
      horizon: { value: new THREE.Color() }, night: { value: 0 }, moon: { value: moonDirection },
    },
    vertexShader: `
      varying vec3 dir;
      void main(){
        dir = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 dir;
      uniform vec3 horizon, moon;
      uniform float night;
      void main(){
        vec3 ray = normalize(dir);
        float h = pow(max(ray.y,0.),.57);
        vec3 sky = mix(horizon,mix(vec3(.077,.42,.94),vec3(.001,.003,.016),night),
                       smoothstep(0.,mix(.73,.49,night),h));
        float r = distance(ray,moon);
        sky += night * smoothstep(0.,.055,ray.y) * vec3(.72,.85,1.) * (.98*(1.-smoothstep(.017,.018,r))
               + .21*exp(-r*28.) + .056*exp(-r*6.));
        gl_FragColor = vec4(sky,1.);
        #include <colorspace_fragment>
      }`,
  }));
  sky.renderOrder = -3;
  const points = [];
  for (let i = 0; i < 8900; i++) {
    const a = i * 2.39996323;
    const y = .045 + .955*(i + .45*Math.sin(47*i))/8900;
    const r = Math.sqrt(1-y*y);
    points.push(340*r*Math.cos(a),340*y,340*r*Math.sin(a));
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  const stars = new THREE.Points(geo, new THREE.ShaderMaterial({
    depthWrite: false,
    uniforms: { night: sky.material.uniforms.night },
    vertexShader: `
      varying float intensity;
      void main(){
        intensity = smoothstep(.035,.13,position.y/340.)*(.55+.45*sin(position.x));
        gl_PointSize = 1.4 + 1.9*intensity;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: `
      uniform float night;
      varying float intensity;
      void main(){
        gl_FragColor = vec4(.8,.91,1.,night*intensity*(1.-smoothstep(.08,.5,length(gl_PointCoord-.5))));
      }`,
    transparent: true,
  }));
  stars.renderOrder = -2;
  sky.add(stars);
  function setNightBlend(blend: number) {
    sky.material.uniforms.night.value = blend;
    blendColor(sky.material.uniforms.horizon.value, bayHorizon.day, bayHorizon.night, blend);
  }
  return { sky, setNightBlend, dispose() {
    sky.removeFromParent();
    geo.dispose();
    stars.material.dispose();
    sky.geometry.dispose();
    sky.material.dispose();
  }};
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
 * MONO-BIT (Handless Unibody Oblique AI Hardware Capsule Guide):
 * Pure matte warm-light-grey & charcoal-slate unibody capsule with oblique split,
 * flush dark terminal display with crisp luminous mint pixel eyes + underscore cursor,
 * translucent glowing amber AI chip cartridge at top-left, 3 chest LEDs, and minimalist MagLev hover ring.
 */
export interface RobotRig {
  group: THREE.Group;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  head: THREE.Object3D;
  bulbMat: THREE.MeshStandardMaterial;
  armRestZ: { left: number; right: number };
  ready: Promise<void>;
}

let cachedMonoBitBodyTex: THREE.CanvasTexture | null = null;
let cachedMonoBitFaceMaps: { map: THREE.CanvasTexture; emissive: THREE.CanvasTexture } | null = null;

function getMonoBitBodyTexture(): THREE.CanvasTexture {
  if (cachedMonoBitBodyTex) return cachedMonoBitBodyTex;
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Matte warm-light-grey upper shell
  ctx.fillStyle = '#dddad4';
  ctx.fillRect(0, 0, w, h);

  // Seamless 360-deg oblique diagonal charcoal-slate lower wrap
  // At u=0 (front +Z) split is ~37% up from bottom; lower on viewer's left (-X, u=0.75), higher on right (+X, u=0.25)
  ctx.beginPath();
  for (let i = 0; i <= 256; i++) {
    const u = i / 256;
    const x = u * w;
    const vSplit = 0.37 + 0.115 * Math.sin(u * Math.PI * 2);
    const y = (1 - vSplit) * h;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fillStyle = '#2b3038';
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  cachedMonoBitBodyTex = tex;
  return tex;
}

function getMonoBitFaceTextures(): { map: THREE.CanvasTexture; emissive: THREE.CanvasTexture } {
  if (cachedMonoBitFaceMaps) return cachedMonoBitFaceMaps;
  const w = 512;
  const h = 352;

  const drawFace = (emissiveOnly: boolean) => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, w, h);

    // Rounded obsidian-black flush screen silhouette
    const pad = 12;
    const rw = w - pad * 2;
    const rh = h - pad * 2;
    const rad = 76;
    ctx.beginPath();
    ctx.moveTo(pad + rad, pad);
    ctx.lineTo(pad + rw - rad, pad);
    ctx.quadraticCurveTo(pad + rw, pad, pad + rw, pad + rad);
    ctx.lineTo(pad + rw, pad + rh - rad);
    ctx.quadraticCurveTo(pad + rw, pad + rh, pad + rw - rad, pad + rh);
    ctx.lineTo(pad + rad, pad + rh);
    ctx.quadraticCurveTo(pad, pad + rh, pad, pad + rh - rad);
    ctx.lineTo(pad, pad + rad);
    ctx.quadraticCurveTo(pad, pad, pad + rad, pad);
    ctx.closePath();

    if (!emissiveOnly) {
      const grad = ctx.createLinearGradient(0, pad, 0, pad + rh);
      grad.addColorStop(0, '#121820');
      grad.addColorStop(1, '#090d12');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.stroke();
    } else {
      ctx.fillStyle = '#000000';
      ctx.fill();
    }

    // Crisp luminous mint-green 8-bit pixel eyes (0_0) + underscore cursor (_)
    const px = 26;
    const mint = '#52fab4';
    const mintGlow = '#96ffd4';
    ctx.fillStyle = emissiveOnly ? mint : mintGlow;
    ctx.shadowColor = '#2ef0a0';
    ctx.shadowBlur = emissiveOnly ? 18 : 10;

    const drawPixelO = (ox: number, oy: number) => {
      // 3x5 crisp hollow rounded-pixel O
      const cells: [number, number][] = [
        [1, 0],
        [0, 1], [2, 1],
        [0, 2], [2, 2],
        [0, 3], [2, 3],
        [1, 4],
      ];
      for (const [cx, cy] of cells) {
        ctx.fillRect(ox + cx * px, oy + cy * px, px - 2, px - 2);
      }
    };

    drawPixelO(106, 84);
    drawPixelO(328, 84);

    // Underscore cursor mouth _
    ctx.fillRect(216, 232, px * 3 + 2, px - 4);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  };

  cachedMonoBitFaceMaps = {
    map: drawFace(false),
    emissive: drawFace(true),
  };
  return cachedMonoBitFaceMaps;
}

export function createRobotRig(): RobotRig {
  const group = new THREE.Group();

  // Root capsule assembly (assigned to rig.head so idle head-turns tilt/turn the sleek capsule smoothly)
  const capsuleGroup = new THREE.Group();
  group.add(capsuleGroup);

  const a = 0.47; // half-width
  const b = 0.60; // half-height
  const cy = 0.85; // center Y
  const depthScale = 0.82; // sleek slightly flattened front-to-back proportion

  // 1. Plump unibody superellipse capsule (LatheGeometry with exact oblique two-tone CanvasTexture)
  const profile: THREE.Vector2[] = [];
  const segs = 34;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const ny = -1 + 2 * t; // -1..1
    const r = a * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(ny), 2.85)), 1 / 2.85);
    profile.push(new THREE.Vector2(Math.max(0.002, r), cy + ny * b));
  }
  const bodyGeo = new THREE.LatheGeometry(profile, 48);
  bodyGeo.scale(1, 1, depthScale);
  const bodyMat = new THREE.MeshPhysicalMaterial({
    map: getMonoBitBodyTexture(),
    roughness: 0.42,
    metalness: 0.04,
    clearcoat: 0.14,
    clearcoatRoughness: 0.35,
  });
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  capsuleGroup.add(bodyMesh);

  // 2. Flush curved obsidian-black screen hugging the front (+Z) curvature
  const screenW = 0.59;
  const screenH = 0.41;
  const screenCenterY = 0.94;
  const screenGeo = new THREE.PlaneGeometry(screenW, screenH, 20, 14);
  const posAttr = screenGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vy = posAttr.getY(i) + screenCenterY;
    const ny = Math.max(-0.98, Math.min(0.98, (vy - cy) / b));
    const rAtY = a * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(ny), 2.85)), 1 / 2.85);
    const vz = depthScale * Math.sqrt(Math.max(0.005, rAtY * rAtY - vx * vx)) + 0.011;
    posAttr.setXYZ(i, vx, vy, vz);
  }
  screenGeo.computeVertexNormals();
  const faceMaps = getMonoBitFaceTextures();
  const screenMat = new THREE.MeshPhysicalMaterial({
    map: faceMaps.map,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: faceMaps.emissive,
    emissiveIntensity: 1.65,
    transparent: true,
    alphaTest: 0.15,
    roughness: 0.12,
    metalness: 0.05,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  });
  const screenMesh = new THREE.Mesh(screenGeo, screenMat);
  capsuleGroup.add(screenMesh);

  // 3. Three tiny luminous mint status LEDs on the lower charcoal front
  const ledMat = new THREE.MeshStandardMaterial({
    color: 0x52fab4,
    emissive: 0x35f2a2,
    emissiveIntensity: 2.0,
    roughness: 0.2,
  });
  const ledGeo = new THREE.SphereGeometry(0.028, 12, 10);
  ledGeo.scale(1, 1, 0.55);
  for (const lx of [-0.098, 0, 0.098]) {
    const ly = 0.48;
    const ny = (ly - cy) / b;
    const rAtY = a * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(ny), 2.85)), 1 / 2.85);
    const lz = depthScale * Math.sqrt(Math.max(0.005, rAtY * rAtY - lx * lx)) + 0.008;
    const led = new THREE.Mesh(ledGeo, ledMat);
    led.position.set(lx, ly, lz);
    capsuleGroup.add(led);
  }

  // 4. Translucent glowing amber-orange AI chip cartridge slotted cleanly at top-left (-X)
  const chipAssembly = new THREE.Group();
  chipAssembly.position.set(-0.24, 1.40, 0.055);
  chipAssembly.rotation.z = 0.30;

  const slotRim = new THREE.Mesh(
    new RoundedBoxGeometry(0.36, 0.062, 0.145, 3, 0.022),
    new THREE.MeshStandardMaterial({ color: 0x1a1e24, roughness: 0.7 })
  );
  slotRim.position.y = -0.025;
  chipAssembly.add(slotRim);

  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xffa41b,
    emissive: 0xf57c0a,
    emissiveIntensity: 1.05,
    roughness: 0.16,
    metalness: 0.04,
    transparent: true,
    opacity: 0.96,
  });
  const chipSlab = new THREE.Mesh(
    new RoundedBoxGeometry(0.31, 0.29, 0.095, 4, 0.032),
    bulbMat
  );
  chipSlab.position.y = 0.12;
  chipSlab.castShadow = true;
  chipAssembly.add(chipSlab);

  // Minimal glowing square core icon on both front and back of the chip cartridge
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xfff8cc });
  const coreFrame = (zOff: number) => {
    const f = new THREE.Group();
    const s = 0.115;
    const t = 0.020;
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(s, t, 0.008), coreMat);
    topBar.position.set(0, s / 2 - t / 2, zOff);
    const botBar = topBar.clone();
    botBar.position.y = -s / 2 + t / 2;
    const leftBar = new THREE.Mesh(new THREE.BoxGeometry(t, s, 0.008), coreMat);
    leftBar.position.set(-s / 2 + t / 2, 0, zOff);
    const rightBar = leftBar.clone();
    rightBar.position.x = s / 2 - t / 2;
    f.add(topBar, botBar, leftBar, rightBar);
    return f;
  };
  const frontCore = coreFrame(0.050);
  frontCore.position.y = 0.132;
  const backCore = coreFrame(-0.050);
  backCore.position.y = 0.132;
  chipAssembly.add(frontCore, backCore);
  capsuleGroup.add(chipAssembly);

  // 5. Minimalist matte warm-grey MagLev hover ring + luminous mint inner ring
  const hoverPod = new THREE.Group();
  hoverPod.position.y = 0.10;
  const outerRingMat = new THREE.MeshPhysicalMaterial({
    color: 0xd8d5ce,
    roughness: 0.36,
    metalness: 0.04,
    clearcoat: 0.22,
  });
  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.052, 16, 40),
    outerRingMat
  );
  outerRing.rotation.x = Math.PI / 2;
  outerRing.scale.set(1, 1, 0.72);
  outerRing.castShadow = true;
  hoverPod.add(outerRing);

  const innerEmitter = new THREE.Mesh(
    new THREE.TorusGeometry(0.245, 0.028, 12, 36),
    new THREE.MeshStandardMaterial({
      color: 0x62f8b8,
      emissive: 0x45f2a8,
      emissiveIntensity: 1.7,
      roughness: 0.2,
    })
  );
  innerEmitter.rotation.x = Math.PI / 2;
  innerEmitter.position.y = -0.008;
  hoverPod.add(innerEmitter);
  group.add(hoverPod);

  // Handless design: silent no-op arm handles keep existing RobotRig callers 100% compatible
  const leftArm = new THREE.Object3D();
  const rightArm = new THREE.Object3D();

  return {
    group,
    leftArm,
    rightArm,
    head: capsuleGroup,
    bulbMat,
    armRestZ: { left: 0, right: 0 },
    ready: Promise.resolve(),
  };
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
