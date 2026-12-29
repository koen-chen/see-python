import * as THREE from 'three';

interface RibbonParticle {
  active: boolean;
  age: number;
  life: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  vrx: number;
  vry: number;
  vrz: number;
  scaleX: number;
  scaleY: number;
  swayPhase: number;
  colorIndex: number;
}

interface FireworkSpark {
  active: boolean;
  age: number;
  life: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  baseScale: number;
  colorIndex: number;
}

export interface MonumentCelebration {
  group: THREE.Group;
  setActive: (active: boolean) => void;
  setNightMode: (isNight: boolean) => void;
  triggerBurst: () => void;
  update: (dt: number) => void;
  dispose: () => void;
}

const FESTIVE_COLORS = [
  0x2f7cf6, // Python Blue
  0xffc933, // Python Gold
  0xff5470, // Festive Coral Red
  0x18e0cf, // Luminous Mint Cyan
  0xa855f7, // Celebratory Violet
  0xff8a2b, // Warm Tangerine
  0x4ade80, // Fresh Spring Emerald
  0xfff3b0, // Champagne Sparkle
];

/**
 * Celebratory summit fireworks & 3D tumbling confetti ribbons bursting above
 * the Python Monument (designed to read crisply and vibrantly in BOTH Day & Night).
 */
export function createMonumentCelebration(
  originX: number,
  originY: number,
  originZ: number
): MonumentCelebration {
  const group = new THREE.Group();
  group.name = 'MonumentCelebration';
  group.visible = false;

  const palette = FESTIVE_COLORS.map((hex) => new THREE.Color(hex));

  // 1. 3D Curved Confetti Ribbons / Streamers (120 instances, 1 draw call)
  const RIBBON_COUNT = 120;
  const ribbonGeo = new THREE.PlaneGeometry(0.055, 0.145, 1, 3);
  // Subtle S-curve bend so each ribbon catches light organically as it tumbles
  const rPos = ribbonGeo.getAttribute('position');
  for (let i = 0; i < rPos.count; i++) {
    const y = rPos.getY(i);
    rPos.setZ(i, Math.sin(y * 24) * 0.014);
  }
  ribbonGeo.computeVertexNormals();

  const ribbonMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.35,
    metalness: 0.18,
    emissive: 0x222222,
    emissiveIntensity: 0.35,
    side: THREE.DoubleSide,
  });

  const ribbonMesh = new THREE.InstancedMesh(ribbonGeo, ribbonMat, RIBBON_COUNT);
  ribbonMesh.frustumCulled = false;
  ribbonMesh.castShadow = false;
  ribbonMesh.receiveShadow = false;
  group.add(ribbonMesh);

  // 2. Crisp Colorful Firework Sparks (160 instances, 1 draw call — vivid in daylight & night!)
  const SPARK_COUNT = 160;
  const sparkGeo = new THREE.OctahedronGeometry(0.036, 0);
  const sparkMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
  });
  const sparkMesh = new THREE.InstancedMesh(sparkGeo, sparkMat, SPARK_COUNT);
  sparkMesh.frustumCulled = false;
  sparkMesh.renderOrder = 16;
  group.add(sparkMesh);

  const ribbons: RibbonParticle[] = Array.from({ length: RIBBON_COUNT }, (_, i) => ({
    active: false,
    age: 0,
    life: 2.5,
    x: originX,
    y: originY,
    z: originZ,
    vx: 0,
    vy: 0,
    vz: 0,
    rx: 0,
    ry: 0,
    rz: 0,
    vrx: 0,
    vry: 0,
    vrz: 0,
    scaleX: 1,
    scaleY: 1,
    swayPhase: i * 0.7,
    colorIndex: i % palette.length,
  }));

  const sparks: FireworkSpark[] = Array.from({ length: SPARK_COUNT }, (_, i) => ({
    active: false,
    age: 0,
    life: 1.2,
    x: originX,
    y: originY,
    z: originZ,
    vx: 0,
    vy: 0,
    vz: 0,
    baseScale: 1,
    colorIndex: i % palette.length,
  }));

  const dummy = new THREE.Object3D();
  const hideAllInstances = () => {
    dummy.position.set(0, -100, 0);
    dummy.scale.set(0, 0, 0);
    dummy.updateMatrix();
    for (let i = 0; i < RIBBON_COUNT; i++) {
      ribbonMesh.setMatrixAt(i, dummy.matrix);
      ribbonMesh.setColorAt(i, palette[i % palette.length]);
    }
    for (let i = 0; i < SPARK_COUNT; i++) {
      sparkMesh.setMatrixAt(i, dummy.matrix);
      sparkMesh.setColorAt(i, palette[i % palette.length]);
    }
    ribbonMesh.instanceMatrix.needsUpdate = true;
    sparkMesh.instanceMatrix.needsUpdate = true;
    if (ribbonMesh.instanceColor) ribbonMesh.instanceColor.needsUpdate = true;
    if (sparkMesh.instanceColor) sparkMesh.instanceColor.needsUpdate = true;
  };
  hideAllInstances();

  let ribbonCursor = 0;
  let sparkCursor = 0;

  const spawnRibbonFountain = (count: number) => {
    for (let k = 0; k < count; k++) {
      const p = ribbons[ribbonCursor % RIBBON_COUNT];
      ribbonCursor++;
      const theta = Math.random() * Math.PI * 2;
      const radialSpeed = 0.42 + Math.random() * 1.15;
      p.active = true;
      p.age = 0;
      p.life = 2.35 + Math.random() * 1.15;
      p.x = originX + (Math.random() - 0.5) * 0.14;
      p.y = originY + 0.04 + Math.random() * 0.12;
      p.z = originZ + (Math.random() - 0.5) * 0.14;
      p.vx = Math.cos(theta) * radialSpeed;
      p.vy = 1.65 + Math.random() * 1.55;
      p.vz = Math.sin(theta) * radialSpeed;
      p.rx = Math.random() * Math.PI * 2;
      p.ry = Math.random() * Math.PI * 2;
      p.rz = Math.random() * Math.PI * 2;
      p.vrx = (Math.random() - 0.5) * 9.5;
      p.vry = (Math.random() - 0.5) * 8.5;
      p.vrz = (Math.random() - 0.5) * 9.5;
      p.scaleX = 0.72 + Math.random() * 0.65;
      p.scaleY = 0.8 + Math.random() * 0.85;
      p.swayPhase = Math.random() * Math.PI * 2;
      p.colorIndex = Math.floor(Math.random() * palette.length);
      ribbonMesh.setColorAt(
        (ribbonCursor - 1) % RIBBON_COUNT,
        palette[p.colorIndex]
      );
    }
    if (ribbonMesh.instanceColor) ribbonMesh.instanceColor.needsUpdate = true;
  };

  const spawnFireworkBlossom = (
    cx: number,
    cy: number,
    cz: number,
    sparkCount: number,
    primaryColorIdx: number,
    secondaryColorIdx: number
  ) => {
    for (let k = 0; k < sparkCount; k++) {
      const idx = sparkCursor % SPARK_COUNT;
      sparkCursor++;
      const s = sparks[idx];
      // Fibonacci-like jittered spherical burst for crisp firework bloom
      const u = Math.random() * 2 - 1;
      const phi = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.max(0, 1 - u * u));
      const speed = 1.05 + Math.random() * 0.95;

      s.active = true;
      s.age = 0;
      s.life = 0.95 + Math.random() * 0.55;
      s.x = cx;
      s.y = cy;
      s.z = cz;
      s.vx = r * Math.cos(phi) * speed;
      s.vy = u * speed * 0.92 + 0.35;
      s.vz = r * Math.sin(phi) * speed;
      s.baseScale = 0.72 + Math.random() * 0.78;
      s.colorIndex = k % 3 === 0 ? secondaryColorIdx : primaryColorIdx;
      sparkMesh.setColorAt(idx, palette[s.colorIndex]);
    }
    if (sparkMesh.instanceColor) sparkMesh.instanceColor.needsUpdate = true;
  };

  let isActive = false;
  let burstTimer = 0;
  let delayedSecondPop = -1;
  let burstCounter = 0;
  let roundsRemaining = 0;

  const fireOneRound = () => {
    burstCounter++;
    const c1 = (burstCounter * 2) % palette.length;
    const c2 = (burstCounter * 2 + 1) % palette.length;
    // Main confetti ribbon fountain right out of the summit
    spawnRibbonFountain(48);
    // Primary firework blossom right above the top star
    spawnFireworkBlossom(
      originX + (Math.random() - 0.5) * 0.25,
      originY + 0.95 + Math.random() * 0.32,
      originZ + (Math.random() - 0.5) * 0.25,
      54,
      c1,
      c2
    );
    // Schedule a lively staggered second firework blossom 0.36s later
    delayedSecondPop = 0.36;
  };

  const triggerBurst = () => {
    // Replay a fresh 3-round celebratory sequence
    group.visible = true;
    roundsRemaining = 2; // 1 fired immediately + 2 more rounds = 3 total
    burstTimer = 2.35;
    fireOneRound();
  };

  const setActive = (active: boolean) => {
    if (active === isActive) return;
    isActive = active;
    group.visible = active;
    if (active) {
      triggerBurst();
    } else {
      roundsRemaining = 0;
      delayedSecondPop = -1;
      for (const p of ribbons) p.active = false;
      for (const s of sparks) s.active = false;
      hideAllInstances();
    }
  };

  const setNightMode = (isNight: boolean) => {
    ribbonMat.emissiveIntensity = isNight ? 0.65 : 0.32;
    sparkMat.opacity = isNight ? 1.0 : 0.92;
  };

  const update = (dt: number) => {
    if (!isActive) return;

    if (roundsRemaining > 0) {
      burstTimer -= dt;
      if (burstTimer <= 0) {
        roundsRemaining--;
        burstTimer = 2.35;
        fireOneRound();
      }
    }

    if (delayedSecondPop > 0) {
      delayedSecondPop -= dt;
      if (delayedSecondPop <= 0) {
        delayedSecondPop = -1;
        const sideAngle = Math.random() * Math.PI * 2;
        const offsetR = 0.52 + Math.random() * 0.32;
        const c1 = (burstCounter * 3 + 2) % palette.length;
        const c2 = (burstCounter * 3 + 4) % palette.length;
        spawnFireworkBlossom(
          originX + Math.cos(sideAngle) * offsetR,
          originY + 1.25 + Math.random() * 0.35,
          originZ + Math.sin(sideAngle) * offsetR,
          44,
          c1,
          c2
        );
        spawnRibbonFountain(24);
      }
    }

    let anyAlive = roundsRemaining > 0 || delayedSecondPop > 0;

    // Update 3D tumbling confetti ribbons (buoyant air drag + gentle fluttering fall)
    const dragRibbon = Math.exp(-1.55 * dt);
    for (let i = 0; i < RIBBON_COUNT; i++) {
      const p = ribbons[i];
      if (!p.active) {
        dummy.position.set(0, -100, 0);
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        ribbonMesh.setMatrixAt(i, dummy.matrix);
        continue;
      }

      p.age += dt;
      if (p.age >= p.life) {
        p.active = false;
        dummy.position.set(0, -100, 0);
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        ribbonMesh.setMatrixAt(i, dummy.matrix);
        continue;
      }
      anyAlive = true;

      p.vx *= dragRibbon;
      p.vz *= dragRibbon;
      p.vy = (p.vy - 1.55 * dt) * Math.exp(-0.95 * dt);
      const flutter = Math.sin(p.age * 6.2 + p.swayPhase) * 0.24;
      p.x += (p.vx + flutter) * dt;
      p.y += p.vy * dt;
      p.z += (p.vz + Math.cos(p.age * 5.4 + p.swayPhase) * 0.22) * dt;
      p.rx += p.vrx * dt;
      p.ry += p.vry * dt;
      p.rz += p.vrz * dt;

      const tNorm = p.age / p.life;
      const popIn = Math.min(1, p.age * 10);
      const fadeOut = tNorm > 0.7 ? Math.max(0, 1 - (tNorm - 0.7) / 0.3) : 1;
      const s = popIn * fadeOut;

      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rx, p.ry, p.rz);
      dummy.scale.set(p.scaleX * s, p.scaleY * s, s);
      dummy.updateMatrix();
      ribbonMesh.setMatrixAt(i, dummy.matrix);
    }
    ribbonMesh.instanceMatrix.needsUpdate = true;

    // Update colorful firework sparks (crisp radial blossom -> gravity arc -> twinkle fade)
    const dragSpark = Math.exp(-2.1 * dt);
    for (let i = 0; i < SPARK_COUNT; i++) {
      const s = sparks[i];
      if (!s.active) {
        dummy.position.set(0, -100, 0);
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        sparkMesh.setMatrixAt(i, dummy.matrix);
        continue;
      }

      s.age += dt;
      if (s.age >= s.life) {
        s.active = false;
        dummy.position.set(0, -100, 0);
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        sparkMesh.setMatrixAt(i, dummy.matrix);
        continue;
      }
      anyAlive = true;

      s.vx *= dragSpark;
      s.vz *= dragSpark;
      s.vy = (s.vy - 1.85 * dt) * dragSpark;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.z += s.vz * dt;

      const tNorm = s.age / s.life;
      const twinkle = 0.8 + 0.2 * Math.sin(s.age * 26 + i);
      const sc = s.baseScale * Math.pow(1 - tNorm, 0.85) * twinkle;

      dummy.position.set(s.x, s.y, s.z);
      dummy.rotation.set(s.age * 4, s.age * 5, 0);
      // Slight stretch along velocity for spark-streak crispness
      const speed = Math.hypot(s.vx, s.vy, s.vz);
      dummy.scale.set(sc, sc * (1 + Math.min(1.6, speed * 0.7)), sc);
      dummy.updateMatrix();
      sparkMesh.setMatrixAt(i, dummy.matrix);
    }
    sparkMesh.instanceMatrix.needsUpdate = true;
    if (!anyAlive) {
      group.visible = false;
    }
  };

  return {
    group,
    setActive,
    setNightMode,
    triggerBurst,
    update,
    dispose: () => {
      ribbonGeo.dispose();
      ribbonMat.dispose();
      sparkGeo.dispose();
      sparkMat.dispose();
    },
  };
}
