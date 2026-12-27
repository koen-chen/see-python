import * as THREE from 'three';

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
    fontSize = 36,
    scale = 1.6,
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
    ctx.font = `600 ${Math.round(fontSize * 0.62)}px "PingFang SC", sans-serif`;
    subW = ctx.measureText(subtitle).width;
  }

  const w = Math.max(120, Math.ceil(Math.max(textW, subW) + paddingX * 2));
  const h = subtitle
    ? Math.ceil(fontSize * 1.9 + paddingY * 2)
    : Math.ceil(fontSize * 1.2 + paddingY * 2);

  canvas.width = w;
  canvas.height = h;

  // Rounded pill background
  const r = 18;
  ctx.beginPath();
  ctx.roundRect(4, 4, w - 8, h - 8, r);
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
    ctx.font = `600 ${Math.round(fontSize * 0.6)}px "PingFang SC", sans-serif`;
    ctx.fillStyle = '#4b6178';
    ctx.fillText(subtitle, w / 2, h * 0.74);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  const aspect = w / h;
  sprite.scale.set(scale * aspect * 0.55, scale * 0.55, 1);
  return sprite;
}

export function createRobotMesh(): THREE.Group {
  const group = new THREE.Group();

  // Body
  const bodyGeo = new THREE.BoxGeometry(0.62, 0.56, 0.52);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xffa866,
    roughness: 0.45,
    metalness: 0.08,
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.44;
  body.castShadow = true;
  group.add(body);

  // Head (rounded architectural white)
  const headGeo = new THREE.BoxGeometry(0.84, 0.56, 0.64);
  const headMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.3,
    metalness: 0.05,
  });
  const head = new THREE.Mesh(headGeo, headMat);
  head.position.y = 1.02;
  head.castShadow = true;
  group.add(head);

  // Visor screen (emerald teal)
  const visorGeo = new THREE.BoxGeometry(0.68, 0.3, 0.06);
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0x0c8c6c,
    emissive: 0x074d3b,
    roughness: 0.25,
  });
  const visor = new THREE.Mesh(visorGeo, visorMat);
  visor.position.set(0, 1.02, 0.31);
  group.add(visor);

  // Eyes (bright cream pills)
  const eyeGeo = new THREE.BoxGeometry(0.1, 0.14, 0.04);
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 0.5,
  });
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.16, 1.03, 0.34);
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.16, 1.03, 0.34);
  group.add(leftEye, rightEye);

  // Antenna + glowing amber bulb
  const stemGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.28, 8);
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x132338, roughness: 0.5 });
  const stem = new THREE.Mesh(stemGeo, stemMat);
  stem.position.y = 1.44;
  group.add(stem);

  const bulbGeo = new THREE.SphereGeometry(0.1, 14, 14);
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xf5a524,
    emissive: 0xf5a524,
    emissiveIntensity: 0.55,
    roughness: 0.2,
  });
  const bulb = new THREE.Mesh(bulbGeo, bulbMat);
  bulb.position.y = 1.62;
  bulb.castShadow = true;
  group.add(bulb);

  // Feet
  const footGeo = new THREE.BoxGeometry(0.2, 0.16, 0.32);
  const footMat = new THREE.MeshStandardMaterial({ color: 0x132338, roughness: 0.6 });
  const lFoot = new THREE.Mesh(footGeo, footMat);
  lFoot.position.set(-0.18, 0.08, 0.04);
  const rFoot = new THREE.Mesh(footGeo, footMat);
  rFoot.position.set(0.18, 0.08, 0.04);
  group.add(lFoot, rFoot);

  return group;
}

export function createPineappleBunMesh(): THREE.Group {
  const group = new THREE.Group();

  // Golden base bun
  const baseGeo = new THREE.SphereGeometry(0.36, 18, 14);
  baseGeo.scale(1, 0.62, 1);
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0xf0a04b,
    roughness: 0.65,
  });
  const base = new THREE.Mesh(baseGeo, baseMat);
  base.position.y = 0.2;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // Crispy sugar crust cap
  const capGeo = new THREE.SphereGeometry(0.34, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52);
  capGeo.scale(1, 0.72, 1);
  const capMat = new THREE.MeshStandardMaterial({
    color: 0xffcc70,
    roughness: 0.5,
  });
  const cap = new THREE.Mesh(capGeo, capMat);
  cap.position.y = 0.22;
  cap.castShadow = true;
  group.add(cap);

  return group;
}

export function createCurvedBeam(
  from: THREE.Vector3,
  to: THREE.Vector3,
  colorHex: number,
  arcHeight = 0.7
): THREE.Group {
  const group = new THREE.Group();
  const mid = new THREE.Vector3().addVectors(from, to).multiplyScalar(0.5);
  mid.y += arcHeight;

  const curve = new THREE.QuadraticBezierCurve3(from, mid, to);
  const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.055, 8, false);
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.35,
    roughness: 0.25,
  });
  const tube = new THREE.Mesh(tubeGeo, mat);
  group.add(tube);

  // Cone arrowhead oriented along tangent at end of curve
  const tangent = curve.getTangent(1).normalize();
  const coneGeo = new THREE.ConeGeometry(0.16, 0.34, 10);
  const cone = new THREE.Mesh(coneGeo, mat);
  cone.position.copy(to);
  cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent);
  group.add(cone);

  return group;
}
