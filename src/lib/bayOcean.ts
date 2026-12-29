import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import * as THREE from 'three';
import { bayHorizon, moonDirection, blendColor } from './threeHelpers';

// Blender's river(y) is evaluated at y = -z. Keep the canal mesh in charge
// inside the rim and flatten the swell to its exact level at both outlets.
const coast = `
  float shore(vec2 p) {
    vec2 q = abs(p) - vec2(12.9, 7.2);
    return length(max(q, 0.0)) + min(max(q.x,q.y),0.0) - 3.6;
  }
  float mouth(vec2 p) {
    float x = .76*sin(.2 - .395*sign(p.y)*10.8);
    return (1.0-smoothstep(1.02,1.62,abs(p.x-x))) * smoothstep(9.6,10.5,abs(p.y));
  }
`;

const vertexShader = `
  uniform float uTime;
  varying vec3 world;
  ${coast}
  void main() {
    world = (modelMatrix * vec4(position,1.)).xyz;
    vec2 p = world.xz;
    float d = shore(p);
    float swell = sin(dot(p,vec2(.81,1.45))+uTime*1.2)
                + .5*sin(dot(p,vec2(2.4,-1.3))-uTime*1.65);
    world.y += .023*swell*smoothstep(.2,3.,d)*(1.-smoothstep(48.,92.,length(p)))
             + .03*mouth(p)*(1.-smoothstep(.2,1.6,d));
    gl_Position = projectionMatrix * viewMatrix * vec4(world,1.);
  }
`;

// Both materials converge to this linear color before output conversion.
export const inletShader = `
  vec3 inletColor(vec2 p, float t, float night) {
    float wave = sin(6.*p.y - 1.8*t + sin(4.*p.x)) + .55*cos(14.*p.y + 4.*p.x + t);
    return mix(vec3(.042,.58,.68),vec3(.009,.122,.192),night) * (1.+.058*wave);
  }
`;

const fragmentShader = `
  uniform float shoreRadius;
  varying vec3 world;
  uniform float uTime, uNight;
  uniform vec3 uHorizonColor, uMoon;
  ${coast}
  ${inletShader}
  float hash(vec2 p) {
    vec3 a = fract(p.xyx * vec3(.1031,.103,.0973));
    a += dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
  }
  float noise(vec2 p) {
    vec2 i=floor(p), f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
               mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
  }
  // Sum slopes of crossing wave trains with successively shorter wavelengths.
  vec2 slopes(vec2 p, float t) {
    vec2 n = vec2(0.);
    for(int i=0;i<5;i++) {
      float k = float(i);
      vec2 dir = vec2(sin(k*2.31+.45),cos(k*2.31+.45));
      float phase = dot(p,dir)*exp2(k+1.) + t*(1.2+.57*k);
      n += dir*cos(phase + .64*sin(phase*.43)) / (1.+.27*k);
    }
    return n;
  }
  void main() {
    vec2 p=world.xz;
    float d=shore(p);
    if(d<0.) discard;
    float t=uTime;
    float inlet=mouth(p);
    float variation=noise(p*.47+vec2(t*.09,0.));
    vec2 n=slopes(p+variation*.38,t);
    float ripple=noise(p*vec2(2.7,8.)+n*.37+t*.24);
    float depth=smoothstep(.4,6.4,d+1.55*(variation-.5));
    vec3 aqua=mix(vec3(.027,.552,.672),vec3(.078,.687,.73),variation);
    vec3 day=mix(aqua,vec3(.014,.212,.48),depth);
    day=mix(day,vec3(.105,.371,.672),smoothstep(7.,76.,d));
    vec3 night=mix(vec3(.009,.142,.19),vec3(.0037,.023,.074),depth);
    night=mix(night,vec3(.002,.008,.031),smoothstep(6.,55.,d));
    vec3 col=mix(day,night,uNight)*(1.+.065*n.y+.16*(ripple-.5));

    vec3 eye=normalize(cameraPosition-world);
    vec2 bearing=normalize(-eye.xz+vec2(.0001));
    float light=dot(bearing,normalize(uMoon.xz));
    float path=exp((light-1.)*62.)*smoothstep(.12,.95,1.-eye.y);
    float glitter=smoothstep(.8,1.06,ripple+.13*n.x+.09*n.y);
    vec3 normal=normalize(vec3(.16*n.x,1.,.18*n.y));
    float sun=pow(max(dot(normal,normalize(eye+normalize(vec3(-.5,.9,-.6)))),0.),165.);
    col+=mix(vec3(1.,.97,.85)*(.24*sun+.125*glitter),
             vec3(.55,.77,1.)*(path*(.042+.4*glitter+.04*ripple)+.044*glitter),uNight);
    float lamps=smoothstep(.47,.88,noise((p+eye.xz*d*.73)*.78));
    col+=uNight*vec3(1.,.46,.12)*lamps*exp(-d*.55)*(.13+1.1*glitter);

    // Project rippled sightlines onto the curved waterfront for long glints.
    if (p.y < -10.8 && dot(p,p) < shoreRadius*shoreRadius) {
      float along = dot(p,bearing);
      float travel = sqrt(max(0.,along*along+shoreRadius*shoreRadius-dot(p,p)))-along;
      vec2 hit = p+bearing*travel;
      float angle = atan(hit.x,-hit.y);
      float band = angle*62.+.34*n.x+.21*ripple;
      float strand = smoothstep(.44,.92,noise(vec2(band,1.)));
      vec3 lights = mix(vec3(1.,.48,.16),vec3(.18,.62,1.),noise(vec2(band*.72,4.)));
      float fade = smoothstep(10.8,19.,-p.y)*(1.-smoothstep(0.,34.,travel));
      col += lights*uNight*fade*(.115*strand+.08*exp(-travel*.4))*(.14+ripple+.54*glitter);
    }
    // The outer armor course crosses mean water at ~0.65 m from the rim.
    // Keep the marina landing and the bridge gap free of detached foam.
    if(d<.86 && !(p.x>16.5 && p.y> -2.4 && p.y<1.6)
             && !(p.y< -10.8 && abs(p.x+9.2)<.94)) {
      float lace=noise(p*9.+.22*n+t*.17);
      float lap=.66+.055*sin(t*1.45+variation*15.)+.085*(lace-.5);
      float contact=1.-smoothstep(.012,.095,abs(d-lap));
      float foam=(1.-inlet)*contact*smoothstep(.4,.84,lace*.62+ripple*.38);
      col=mix(col,mix(vec3(.72,.92,.91),vec3(.115,.29,.36),uNight),.39*foam);
    }
    col=mix(col,inletColor(p,t,uNight),inlet*(1.-smoothstep(.02,1.35,d)));
    float mist = smoothstep(shoreRadius,shoreRadius+18.,length(p))*smoothstep(0.,14.,-p.y);
    col=mix(col,uHorizonColor,max(mist,smoothstep(61.,191.,length(p))));
    gl_FragColor=vec4(col,mix(.69,1.,max(inlet,smoothstep(.1,1.95,d))));
    #include <colorspace_fragment>
  }
`;

// Concentrate subdivisions where the displacement meets the quays.
function oceanGeometry() {
  const segments = 384;
  const geo = new THREE.RingGeometry(9, 240, segments, 100);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const row = Math.floor(i / (segments + 1));
    const radius = row <= 60 ? 9 + row * .25 : 24 + (row - 60) * 5.4;
    const scale = radius / Math.hypot(pos.getX(i), pos.getY(i));
    pos.setXY(i, pos.getX(i) * scale, pos.getY(i) * scale);
  }
  return geo.rotateX(-Math.PI / 2);
}

function headlands(radius: number, layer: number) {
  const vertices: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= 512; i++) {
    const a = i * Math.PI / 256 + layer * 1.23;
    const h = (3.1 + 3.7*Math.sin(7*a) + 2.5*Math.cos(13*a) +
      1.4*Math.sin(31*a) + .65*Math.cos(73*a) + .32*Math.sin(149*a)) * (1 + .38*layer);
    const north = THREE.MathUtils.smoothstep(-Math.cos(a),0,.6);
    const r = radius*(1-.31*north) + 3*Math.cos(9*a);
    for (const [distance, y] of [[r-5,-1], [r-3,h*.42], [r,h], [r+4,-1]]) {
      vertices.push(Math.sin(a)*distance, y, Math.cos(a)*distance);
    }
    if (i) for (let j = i*4; j < i*4+3; j++) {
      indices.push(j-4,j,j+1,j-4,j+1,j-3);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geo.setIndex(indices);
  // Bake a light wash on each facet, independent of the city lighting rig.
  const facets = geo.toNonIndexed();
  geo.dispose();
  facets.computeVertexNormals();
  const colors = [];
  const normals = facets.attributes.normal;
  for (let i = 0; i < normals.count; i++) {
    const shade = .88 + .11*normals.getX(i) + .07*Math.abs(normals.getY(i));
    const p = facets.attributes.position;
    const north = THREE.MathUtils.smoothstep(-p.getZ(i),0,15);
    const fade = THREE.MathUtils.smoothstep(p.getY(i),-.15,1+8*north);
    colors.push(shade,shade,shade,fade*(1-.24*north));
  }
  facets.setAttribute('color', new THREE.Float32BufferAttribute(colors, 4));
  const hills = new THREE.Mesh(facets, new THREE.MeshBasicMaterial({
    transparent: true, depthWrite: false,
    vertexColors: true, side: THREE.DoubleSide, fog: false, toneMapped: false,
  }));
  hills.material.forceSinglePass = true;
  hills.renderOrder = -.85-layer*.1;
  return hills;
}

function sailboat() {
  const boat = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6),
    new THREE.MeshStandardMaterial({ color: 0x834735 }));
  hull.scale.set(.54,.09,.16);
  const cloth = new THREE.BufferGeometry();
  cloth.setAttribute('position', new THREE.Float32BufferAttribute([
    -.45,.12,0, -.025,.98,0, -.025,.12,0, .012,.12,0, .012,.8,0, .38,.12,0,
  ],3));
  cloth.computeVertexNormals();
  boat.add(hull, new THREE.Mesh(cloth, new THREE.MeshStandardMaterial({
    color: 0xfff9eb, side: THREE.DoubleSide, emissive: 0x333946,
  })));
  return boat;
}

const bridgeX = -9.2;
const shoreRadius = Math.hypot(bridgeX, 44.5);
type BayUniforms = { uNight: THREE.IUniform<number>; uHorizonColor: THREE.IUniform<THREE.Color> };

// Batch all stationary parts. Distances increase northwards, heights are
// measured from the island datum (water is at -0.125).
function crossBayBridge(uniforms: BayUniforms) {
  const group = new THREE.Group();
  group.name = 'North cable-stayed bridge';
  const stone: THREE.BufferGeometry[] = [], pavement: THREE.BufferGeometry[] = [], strips: THREE.BufferGeometry[] = [];
  function grade(d: number) {
    if (d > 44.5) return .28;
    const u = (d - 26) / (d < 26 ? 15.2 : 18.5);
    return 1.65 - 1.37*u*u;
  }
  function slab(parts: THREE.BufferGeometry[], x: number, width: number, bottom: number, top: number,
                start: number, end: number, tint = 0xffffff) {
    const geo = new THREE.BoxGeometry(width, top-bottom, end-start);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const d = pos.getZ(i) > 0 ? start : end;
      pos.setXYZ(i, bridgeX+x+pos.getX(i), grade(d)+(bottom+top)/2+pos.getY(i), -d);
    }
    geo.computeVertexNormals();
    if (parts === stone) paint(geo, tint);
    parts.push(geo);
  }
  function paint(geo: THREE.BufferGeometry, tint: number) {
    const colors = new Float32Array(geo.attributes.position.count*3);
    const color = new THREE.Color(tint);
    for (let i=0; i<colors.length; i+=3) color.toArray(colors,i);
    geo.setAttribute('color',new THREE.BufferAttribute(colors,3));
  }
  function beam(a: THREE.Vector3, b: THREE.Vector3, radius: number, foot = radius) {
    const geo = new THREE.CylinderGeometry(radius,foot,a.distanceTo(b),8);
    const axis = b.clone().sub(a).normalize();
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),axis));
    geo.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);
    paint(geo, radius < .02 ? 0xe0e4df : 0xd5d7ce);
    stone.push(geo);
  }

  // Extend slightly into the curved landing so both outside corners bear on land.
  for (let i=0; i<68; i++) {
    const a = 10.8+i*.5, b = Math.min(a+.5,44.68);
    slab(stone,0,1.4,-.18,-.021,a,b,0xc3c9c9);
    slab(pavement,0,.98,-.021,0,a,b);
    for (const side of [-1,1]) {
      slab(stone,side*.595,.21,-.021,.032,a,b,0xc5cfd6);
      slab(stone,side*.67,.06,.032,.14,a,b,0xeee8da);
      slab(strips,side*.67,.062,.14,.16,a,b);
    }
  }
  // Continue the asphalt across the promenade to the first buildings.
  slab(pavement,0,.98,-.021,0,44.68,48);
  for (let d=10.92; d<44.4; d+=.49) slab(stone,0,.035,.001,.006,d-.115,d+.115,0xfff9ed);
  for (const d of [15,26,37,42]) {
    beam(new THREE.Vector3(bridgeX,-.42,-d), new THREE.Vector3(bridgeX,grade(d)-.16,-d),
      d===26 ? .37 : .18);
    slab(stone,0,1.24,-.34,-.18,d-.18,d+.18,0xb9c4c5);
  }
  for (const side of [-1,1]) {
    const foot = new THREE.Vector3(bridgeX+side*.69,1.4,-26);
    const tip = new THREE.Vector3(bridgeX,7.1,-26);
    beam(foot,tip,.068,.115);
    for (let i=0; i<8; i++) {
      const anchor = foot.clone().lerp(tip,.35+i*.087);
      for (const direction of [-1,1]) {
        const d = 26+direction*(3+i*1.12);
        beam(anchor,new THREE.Vector3(bridgeX+side*.67,grade(d)+.15,-d),.012);
      }
    }
  }

  function batch(parts: THREE.BufferGeometry[], material: THREE.Material) {
    const mesh = new THREE.Mesh(mergeGeometries(parts),material);
    parts.forEach(g => g.dispose());
    group.add(mesh);
    return mesh;
  }
  // Apply the same haze after lighting to asphalt, concrete, stays and lamps.
  function haze(mat: THREE.Material) {
    const compile = mat.onBeforeCompile;
    const key = mat.customProgramCacheKey();
    mat.customProgramCacheKey = () => key + '-bay-haze';
    mat.onBeforeCompile = (shader,renderer) => {
      compile.call(mat,shader,renderer);
      shader.uniforms.uHorizonColor = uniforms.uHorizonColor;
      shader.vertexShader = 'varying float north;\n' + shader.vertexShader.replace(
        '#include <project_vertex>', '#include <project_vertex>\n north = -position.z;');
      shader.fragmentShader = 'varying float north; uniform vec3 uHorizonColor;\n' + shader.fragmentShader.replace(
        '#include <colorspace_fragment>', `
          gl_FragColor.rgb = mix(gl_FragColor.rgb,uHorizonColor,.84*smoothstep(24.,48.,north));
          #include <colorspace_fragment>`);
    };
    return mat;
  }
  batch(stone,haze(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.87})));
  const lights = new THREE.MeshBasicMaterial({toneMapped:false});
  batch(strips,haze(lights));
  const road = batch(pavement,haze(new THREE.MeshStandardMaterial({color:0x27364b})));
  const {position,uv} = road.geometry.attributes;
  for (let i=0; i<position.count; i++) uv.setXY(i,position.getX(i)/3.2,position.getZ(i)/3.2);

  function bindRoad(source: THREE.MeshStandardMaterial) {
    road.material.dispose();
    const mat = source.clone();
    mat.onBeforeCompile = source.onBeforeCompile;
    mat.customProgramCacheKey = source.customProgramCacheKey;
    road.material = haze(mat);
    road.receiveShadow = true;
  }
  return {group,lights,bindRoad};
}

// A single prefiltered mask per depth layer. R holds the massing, G and B
// hold warm and cool lights. No per-frame blur pass or individual window meshes.
function skylineMask(layer: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 3072;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = 'black';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.translate(0,canvas.height);
  ctx.scale(1,-1);
  let seed = 257+layer;
  const random = () => (seed = seed*16807 % 2147483647)/2147483647;
  const red = '#ff0000';
  function tower(x: number,w: number,h: number) {
    ctx.fillStyle = red;
    ctx.fillRect(x,0,w,h);
    if (random()>.5) ctx.fillRect(x+w*.17,h-1,w*.66,4+random()*10);
    for (let y=7; y<h-4; y+=5+random()*8) {
      if (random()<.45) continue;
      ctx.fillStyle = random()<.55 ? '#ffff00' : '#ff00ff';
      ctx.fillRect(x+w*.1,y,w*(.25+random()*.65),1.5+random()*2);
    }
  }
  for (let x=0; x<canvas.width;) {
    const a = (x/canvas.width-.5)*3.1;
    const cluster = Math.pow(.5+.5*Math.cos(13*a+layer*.72),2);
    const w = 12+random()*32;
    const h = (38+random()*(64+cluster*104))*(layer ? 1.1 : .81);
    tower(x,w,h);
    x += w+random()*10;
  }
  if (!layer) {
    const center = canvas.width*.5;
    for (let i=0; i<4; i++) tower(center-19+4*i,38-i*8,194+i*32);
    ctx.fillStyle = red;
    ctx.fillRect(center-2,285,4,59);
    const x=center+445, y=70, radius=55;
    ctx.fillStyle='black';
    ctx.fillRect(x-radius-4,0,2*radius+8,144);
    ctx.strokeStyle='#ff00bb';
    ctx.lineWidth=3.5;
    ctx.beginPath();
    ctx.arc(x,y,radius,0,2*Math.PI);
    ctx.stroke();
    ctx.strokeStyle=red;
    for (let i=0; i<16; i++) {
      const a=i*Math.PI/8;
      ctx.lineWidth=1.2;
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.lineTo(x+radius*Math.cos(a),y+radius*Math.sin(a));
      ctx.stroke();
    }
    ctx.lineWidth=6;
    ctx.beginPath();
    ctx.moveTo(x-28,0);
    ctx.lineTo(x,y);
    ctx.lineTo(x+28,0);
    ctx.stroke();
  }
  const filtered = canvas.cloneNode() as HTMLCanvasElement;
  const out = filtered.getContext('2d')!;
  out.filter = 'blur('+(layer ? 4 : 2.45)+'px)';
  out.drawImage(canvas,0,0);
  const mask = new THREE.CanvasTexture(filtered);
  mask.colorSpace = THREE.NoColorSpace;
  return mask;
}

function mainland(uniforms: BayUniforms) {
  const group = new THREE.Group();
  group.name = 'Mainland waterfront';
  const masks = [skylineMask(0), skylineMask(1)];
  function arc(radius: number, y: number, outer: number, top: number) {
    const geo = new THREE.PlaneGeometry(1,1,192,1);
    const {position,uv} = geo.attributes;
    for (let i=0; i<position.count; i++) {
      const a = (uv.getX(i)-.5)*3.1;
      const r = uv.getY(i) ? outer : radius;
      position.setXYZ(i,r*Math.sin(a),uv.getY(i) ? top : y,-r*Math.cos(a));
    }
    return geo;
  }
  const wall = new THREE.MeshBasicMaterial({side:THREE.DoubleSide,toneMapped:false});
  const ribbon = new THREE.MeshBasicMaterial({side:THREE.DoubleSide,toneMapped:false});
  group.add(new THREE.Mesh(arc(shoreRadius,-.6,shoreRadius,.27),wall),
    new THREE.Mesh(arc(shoreRadius,.27,shoreRadius+18,.27),wall),
    new THREE.Mesh(arc(shoreRadius-.02,.12,shoreRadius-.02,.22),ribbon));
  masks.forEach((mask,layer) => {
    const radius = shoreRadius+3+layer*7;
    const skyline = new THREE.Mesh(arc(radius,.26,radius,19),new THREE.ShaderMaterial({
      transparent:true, depthWrite:false, side:THREE.DoubleSide,
      uniforms:{uMask:{value:mask},uNightBlend:uniforms.uNight,horizon:uniforms.uHorizonColor},
      vertexShader:`
        varying vec2 vUv;
        varying float range;
        void main(){
          vUv=uv;
          vec4 p=modelViewMatrix*vec4(position,1.);
          range=length(p.xyz);
          gl_Position=projectionMatrix*p;
        }`,
      fragmentShader:`
        varying vec2 vUv;
        varying float range;
        uniform sampler2D uMask;
        uniform float uNightBlend;
        uniform vec3 horizon;
        void main(){
          vec3 mask=texture2D(uMask,vUv).rgb;
          float haze=.16+.42*smoothstep(36.,110.,range)
                    +.26*(1.-smoothstep(0.,.21,vUv.y))+.32*smoothstep(.42,.95,vUv.y);
          vec3 ink=mix(vec3(.15,.37,.53),vec3(.003,.007,.035),uNightBlend);
          vec3 col=mix(ink,horizon,min(.92,haze));
          col+=uNightBlend*(mask.g*vec3(.88,.43,.14)+mask.b*vec3(.15,.55,.87));
          float endFade=smoothstep(0.,.05,min(vUv.x,1.-vUv.x));
          gl_FragColor=vec4(col,mask.r*endFade*${layer ? '.56' : '.87'});
          #include <colorspace_fragment>
        }`,
    }));
    skyline.material.forceSinglePass = true;
    // Draw behind foreground transparencies, but over the depth-write-free ocean.
    skyline.renderOrder = -.5-layer*.25;
    group.add(skyline);
  });
  return {group,wall,ribbon,masks};
}

export function createBayOceanEnvironment() {
  const group = new THREE.Group();
  group.name = 'Coastal bay';
  const uniforms = {
    shoreRadius: {value:shoreRadius}, uTime: { value: 0 }, uNight: { value: 0 }, uMoon: { value: moonDirection },
    uHorizonColor: { value: new THREE.Color() },
  };
  const sea = new THREE.Mesh(oceanGeometry(), new THREE.ShaderMaterial({
    uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false,
  }));
  sea.position.y = -.125;
  sea.renderOrder = -1;
  const far = headlands(148, 1);
  const near = headlands(101, 0);
  const bridge = crossBayBridge(uniforms);
  const city = mainland(uniforms);
  group.add(bridge.group,city.group);
  const bearings = [-.62, .19, .66];
  const boats = bearings.map(sailboat);
  const lights = [];
  for (let i = 0; i < 96; i++) {
    const a = i * 2.4;
    if (Math.cos(a)<0 || Math.sin(7*a) < .45) continue;
    for (let j = 0; j < 4; j++) {
      lights.push(92*Math.sin(a+j*.006), .23 + .18*Math.cos(i*j), 92*Math.cos(a+j*.006));
    }
  }
  const pins = new THREE.BufferGeometry();
  pins.setAttribute('position', new THREE.Float32BufferAttribute(lights,3));
  const harbor = new THREE.Points(pins, new THREE.PointsMaterial({
    transparent: true, depthWrite: false, color: 0xffdb91, size: 1.6, sizeAttenuation: false, fog: false, toneMapped: false,
  }));
  group.add(sea, far, near, harbor, ...boats);

  function setNightBlend(blend: number) {
    uniforms.uNight.value = blend;
    blendColor(bridge.lights.color,0xe9e4d8,0xffbd70,blend);
    blendColor(city.wall.color,0x94bfce,0x213659,blend);
    blendColor(city.ribbon.color,0xcce1e7,0xffbd78,blend);
    blendColor(uniforms.uHorizonColor.value, bayHorizon.day, bayHorizon.night, blend);
    blendColor(near.material.color, 0xa4cfdb, 0x203350, blend);
    blendColor(far.material.color, 0xb4d9eb, 0x253a59, blend);
    harbor.material.opacity = blend;
  }
  function update(t: number) {
    uniforms.uTime.value = t;
    boats.forEach((boat,i) => {
      const a = bearings[i] + .13*Math.sin(t*(.026+i*.005));
      const radius = 25 + 5*i;
      boat.position.set(radius*Math.sin(a), -.085+.028*Math.sin(1.4*t+i), -radius*Math.cos(a));
      boat.rotation.set(.055*Math.sin(t+i), -a, .035*Math.sin(t*1.3+i));
    });
  }
  update(0);
  return { group, update, setNightBlend, bindRoad:bridge.bindRoad, dispose() {
    city.masks.forEach(mask => mask.dispose());
    group.removeFromParent();
    group.traverse(obj => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
        obj.geometry.dispose();
        obj.material.dispose();
      }
    });
  }};
}
