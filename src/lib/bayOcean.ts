import * as THREE from 'three';
import { bayHorizon, moonDirection, type WorldThemeMode } from './threeHelpers';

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
             vec3(.55,.77,1.)*(path*(.064+.84*glitter+.07*ripple)+.044*glitter),uNight);
    float lamps=smoothstep(.47,.88,noise((p+eye.xz*d*.73)*.78));
    col+=uNight*vec3(1.,.46,.12)*lamps*exp(-d*.55)*(.13+1.1*glitter);

    if(d<1.45) {
      float lace=noise(p*7.+.45*n+t*.22);
      float wave=d+.25*variation+.075*lace+.058*sin(t*1.6+p.x);
      float rings=smoothstep(.63,.99,cos(12.*wave+2.*t+lace));
      float foam=(1.-inlet)*(1.-smoothstep(.38,1.45,d))*
        clamp((.63+lace)*rings + (1.-smoothstep(.13,.46,d))*.68 + .32*glitter,0.,1.);
      col=mix(col,mix(vec3(.92,1.,1.),vec3(.18,.44,.56),uNight),foam);
    }
    col=mix(col,inletColor(p,t,uNight),inlet*(1.-smoothstep(.02,1.35,d)));
    col=mix(col,uHorizonColor,smoothstep(61.,191.,length(p)));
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
    const r = radius + 3*Math.cos(9*a);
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
    colors.push(shade,shade,shade);
  }
  facets.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return new THREE.Mesh(facets, new THREE.MeshBasicMaterial({
    vertexColors: true, side: THREE.DoubleSide, fog: false, toneMapped: false,
  }));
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

export function createBayOceanEnvironment(mode: WorldThemeMode) {
  const group = new THREE.Group();
  group.name = 'Coastal bay';
  const uniforms = {
    uTime: { value: 0 }, uNight: { value: 0 }, uMoon: { value: moonDirection },
    uHorizonColor: { value: new THREE.Color() },
  };
  const sea = new THREE.Mesh(oceanGeometry(), new THREE.ShaderMaterial({
    uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false,
  }));
  sea.position.y = -.125;
  sea.renderOrder = -1;
  const far = headlands(148, 1);
  const near = headlands(101, 0);
  const bearings = [-.62, .19, .66];
  const boats = bearings.map(sailboat);
  const lights = [];
  for (let i = 0; i < 96; i++) {
    const a = i * 2.4;
    if (Math.sin(7*a) < .45) continue;
    for (let j = 0; j < 4; j++) {
      lights.push(92*Math.sin(a+j*.006), .23 + .18*Math.cos(i*j), 92*Math.cos(a+j*.006));
    }
  }
  const pins = new THREE.BufferGeometry();
  pins.setAttribute('position', new THREE.Float32BufferAttribute(lights,3));
  const harbor = new THREE.Points(pins, new THREE.PointsMaterial({
    color: 0xffdb91, size: 1.6, sizeAttenuation: false, fog: false, toneMapped: false,
  }));
  group.add(sea, far, near, harbor, ...boats);

  function setTheme(theme: WorldThemeMode) {
    const night = theme === 'night';
    uniforms.uNight.value = Number(night);
    uniforms.uHorizonColor.value.setHex(bayHorizon[theme]);
    near.material.color.setHex(night ? 0x142741 : 0x80b4bf);
    far.material.color.setHex(night ? 0x223956 : 0xa8cde1);
    harbor.visible = night;
  }
  function update(t: number) {
    uniforms.uTime.value = t;
    boats.forEach((boat,i) => {
      const a = bearings[i] + t*(.003+i*.0006);
      const radius = 25 + 5*i;
      boat.position.set(radius*Math.sin(a), -.085+.028*Math.sin(1.4*t+i), -radius*Math.cos(a));
      boat.rotation.set(.055*Math.sin(t+i), -a, .035*Math.sin(t*1.3+i));
    });
  }
  setTheme(mode);
  update(0);
  return { group, update, setTheme, dispose() {
    group.removeFromParent();
    group.traverse(obj => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
        obj.geometry.dispose();
        obj.material.dispose();
      }
    });
  }};
}
