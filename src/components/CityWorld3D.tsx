import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Chapter } from '../types';
import {
  createCloudMesh,
  createPlazaFountain,
  createRobotRig,
  createShuttleBusMesh,
  createSkyDome,
  createStylizedTree,
  getAwningTexture,
  hasWebGLSupport,
  setupCinemaRenderer,
  updateSkyDome,
  type WorldThemeMode,
} from '../lib/threeHelpers';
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
  style: 'bakery' | 'shop' | 'lamp' | 'station' | 'tower' | 'hub';
}

const BUILDINGS_3D: BuildingSpec3D[] = [
  // District 1: Market Corner (Persimmon / Warm Apricot)
  { chapterId: 1, x: -7.2, z: 4.1, w: 1.75, d: 1.45, h: 1.7, district: 1, style: 'bakery' },
  { chapterId: 2, x: -5.0, z: 5.4, w: 1.4, d: 1.25, h: 1.35, district: 1, style: 'shop' },
  { chapterId: 3, x: -3.0, z: 4.0, w: 1.35, d: 1.25, h: 1.55, district: 1, style: 'shop' },
  { chapterId: 4, x: -5.2, z: 2.1, w: 1.5, d: 1.3, h: 1.65, district: 1, style: 'shop' },

  // District 2: River & Bus Transit (Cerulean Cobalt)
  { chapterId: 5, x: -1.1, z: 1.6, w: 1.15, d: 1.15, h: 2.15, district: 2, style: 'lamp' },
  { chapterId: 6, x: 0.9, z: 3.4, w: 1.85, d: 1.35, h: 1.45, district: 2, style: 'station' },
  { chapterId: 7, x: 3.0, z: 4.8, w: 1.55, d: 1.2, h: 1.35, district: 2, style: 'station' },
  { chapterId: 8, x: 0.7, z: 0.3, w: 1.55, d: 1.35, h: 1.95, district: 2, style: 'shop' },
  { chapterId: 9, x: -1.8, z: -1.4, w: 1.45, d: 1.3, h: 1.75, district: 2, style: 'shop' },

  // District 3: Service Hall, Archive & Bike Stations (Emerald Celadon)
  { chapterId: 10, x: 2.8, z: -1.0, w: 1.85, d: 1.45, h: 2.35, district: 3, style: 'station' },
  { chapterId: 11, x: 4.9, z: 0.8, w: 1.45, d: 1.3, h: 1.85, district: 3, style: 'shop' },
  { chapterId: 12, x: 6.8, z: 2.3, w: 1.4, d: 1.25, h: 2.0, district: 3, style: 'lamp' },
  { chapterId: 13, x: 4.6, z: -3.0, w: 1.7, d: 1.4, h: 2.25, district: 3, style: 'station' },
  { chapterId: 14, x: 7.0, z: -1.1, w: 1.75, d: 1.35, h: 1.75, district: 3, style: 'bakery' },

  // District 4: Data Tower & City Agent Spire (Indigo-Violet + Gold)
  { chapterId: 15, x: 8.6, z: 0.8, w: 1.45, d: 1.3, h: 2.25, district: 4, style: 'tower' },
  { chapterId: 16, x: 6.1, z: -4.9, w: 1.45, d: 1.3, h: 2.65, district: 4, style: 'tower' },
  { chapterId: 17, x: 8.2, z: -3.5, w: 1.5, d: 1.3, h: 2.45, district: 4, style: 'tower' },
  { chapterId: 18, x: 9.5, z: -1.7, w: 1.4, d: 1.25, h: 2.15, district: 4, style: 'tower' },
  { chapterId: 19, x: 7.8, z: -5.9, w: 2.0, d: 1.8, h: 3.45, district: 4, style: 'hub' },
];

const DISTRICT_COLORS: Record<1 | 2 | 3 | 4, { main: number; roof: number; accent: number }> = {
  1: { main: 0xec6838, roof: 0xffb375, accent: 0xffe4c4 },
  2: { main: 0x2f74e6, roof: 0x82b7ff, accent: 0xdbeafe },
  3: { main: 0x119977, roof: 0x62d9b8, accent: 0xd1fae5 },
  4: { main: 0x6454eb, roof: 0xa698ff, accent: 0xede9fe },
};

const STAGE_CAMERA_TARGETS: Record<number, { pos: [number, number, number]; target: [number, number, number] }> = {
  0: { pos: [-11.5, 13.5, 17.5], target: [1.0, 0.5, 0.2] },
  1: { pos: [-11.0, 7.6, 11.2], target: [-5.1, 0.6, 3.8] },
  2: { pos: [-5.2, 8.6, 10.6], target: [0.4, 0.7, 1.8] },
  3: { pos: [1.5, 9.2, 8.2], target: [5.2, 0.9, -0.4] },
  4: { pos: [2.5, 10.2, 4.6], target: [8.0, 1.4, -3.1] },
};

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

  const selectedRef = useRef(selectedChapterId);
  const filterRef = useRef(activeStageFilter);
  const completedRef = useRef(completedEpisodes);
  const themeRef = useRef(themeMode);
  const onSelectRef = useRef(onSelectChapter);
  const onEnterRef = useRef(onEnterChapter);

  const cameraGoalRef = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const robotGoalRef = useRef<THREE.Vector3 | null>(null);
  const rebuildBuildingsRef = useRef<(() => void) | null>(null);
  const applyThemeRef = useRef<((m: WorldThemeMode) => void) | null>(null);

  selectedRef.current = selectedChapterId;
  filterRef.current = activeStageFilter;
  completedRef.current = completedEpisodes;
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
    rebuildBuildingsRef.current?.();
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

  // Move robot & smoothly focus building when selection changes
  useEffect(() => {
    const spec = BUILDINGS_3D.find((b) => b.chapterId === selectedChapterId);
    if (spec) {
      robotGoalRef.current = new THREE.Vector3(spec.x + 1.25, 0.08, spec.z + 1.25);
      if (activeStageFilter === null) {
        cameraGoalRef.current = {
          pos: new THREE.Vector3(spec.x - 7.5, 9.6, spec.z + 10.5),
          target: new THREE.Vector3(spec.x + 0.5, 0.9, spec.z),
        };
      }
    }
    rebuildBuildingsRef.current?.();
  }, [selectedChapterId, activeStageFilter]);

  useEffect(() => {
    rebuildBuildingsRef.current?.();
  }, [completedEpisodes]);

  useEffect(() => {
    applyThemeRef.current?.(themeMode);
    rebuildBuildingsRef.current?.();
  }, [themeMode]);

  useEffect(() => {
    if (!webglOk) return;
    const el = containerRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(themeRef.current === 'day' ? 0xddebf7 : 0x101c36, 0.015);

    const width = el.clientWidth || window.innerWidth;
    const height = el.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(37, width / height, 0.1, 180);
    camera.position.set(-11.5, 13.5, 17.5);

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

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.maxPolarAngle = Math.PI / 2.22;
    controls.minPolarAngle = 0.3;
    controls.minDistance = 6.5;
    controls.maxDistance = 36;
    controls.target.set(1.0, 0.5, 0.2);

    const stopFly = () => {
      cameraGoalRef.current = null;
    };
    controls.addEventListener('start', stopFly);

    // Lighting Rig (Sun + Hemisphere + Rim Backlight)
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x9ec5e6, 0.9);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff3df, 1.55);
    sunLight.position.set(-12, 20, 14);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 55;
    sunLight.shadow.camera.left = -16;
    sunLight.shadow.camera.right = 16;
    sunLight.shadow.camera.top = 14;
    sunLight.shadow.camera.bottom = -14;
    sunLight.shadow.bias = -0.0004;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x7cc4ff, 0.45);
    rimLight.position.set(14, 10, -14);
    scene.add(rimLight);

    // Infinite soft ocean / cloud sea plane below the floating city island
    const seaPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(180, 180),
      new THREE.MeshStandardMaterial({
        color: 0xd4e7f7,
        roughness: 0.75,
        metalness: 0.05,
      })
    );
    seaPlane.rotation.x = -Math.PI / 2;
    seaPlane.position.y = -2.2;
    scene.add(seaPlane);

    // Sculpted Floating 3D City Island (Rounded multi-tier plinth!)
    const islandGrass = new THREE.Mesh(
      new RoundedBoxGeometry(24.5, 0.85, 16.5, 4, 0.35),
      new THREE.MeshStandardMaterial({ color: 0xdfeee2, roughness: 0.85 })
    );
    islandGrass.position.set(1.2, -0.4, -0.2);
    islandGrass.receiveShadow = true;
    scene.add(islandGrass);

    const islandRock = new THREE.Mesh(
      new RoundedBoxGeometry(23.2, 1.15, 15.2, 4, 0.4),
      new THREE.MeshStandardMaterial({ color: 0xb7cadb, roughness: 0.9 })
    );
    islandRock.position.set(1.2, -1.2, -0.2);
    scene.add(islandRock);

    // Ground walkable collider plane (for click-to-walk!)
    const walkPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(23.5, 15.5),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    walkPlane.rotation.x = -Math.PI / 2;
    walkPlane.position.set(1.2, 0.04, -0.2);
    scene.add(walkPlane);

    // 4 District Textured Plazas
    const addPlaza = (x: number, z: number, w: number, d: number, color: number) => {
      const plaza = new THREE.Mesh(
        new RoundedBoxGeometry(w, 0.14, d, 3, 0.06),
        new THREE.MeshStandardMaterial({ color, roughness: 0.88 })
      );
      plaza.position.set(x, 0.02, z);
      plaza.receiveShadow = true;
      scene.add(plaza);
    };
    addPlaza(-5.2, 3.9, 6.8, 5.2, 0xfff0e4);
    addPlaza(0.4, 2.0, 6.6, 8.2, 0xe8f2ff);
    addPlaza(5.1, -0.6, 6.2, 7.0, 0xe4f7f0);
    addPlaza(7.8, -3.1, 5.8, 7.6, 0xefecff);

    // Sparkling 3D Winding River
    const riverCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.0, 0.06, -8.1),
      new THREE.Vector3(-2.3, 0.06, -4.0),
      new THREE.Vector3(-3.3, 0.06, 0.2),
      new THREE.Vector3(-1.9, 0.06, 4.1),
      new THREE.Vector3(-1.1, 0.06, 7.9),
    ]);
    const riverGeo = new THREE.TubeGeometry(riverCurve, 48, 0.65, 10, false);
    riverGeo.scale(1, 0.12, 1);
    const riverMat = new THREE.MeshStandardMaterial({
      color: 0x4ca6ff,
      roughness: 0.12,
      metalness: 0.25,
    });
    const riverMesh = new THREE.Mesh(riverGeo, riverMat);
    riverMesh.position.y = 0.06;
    scene.add(riverMesh);

    // Arched Wooden Bridges with railings
    for (const bz of [-1.4, 3.0]) {
      const bridge = new THREE.Group();
      const deck = new THREE.Mesh(
        new RoundedBoxGeometry(2.1, 0.14, 1.0, 2, 0.04),
        new THREE.MeshStandardMaterial({ color: 0xde9e62, roughness: 0.65 })
      );
      deck.castShadow = true;
      deck.receiveShadow = true;
      bridge.add(deck);

      for (const rz of [-0.44, 0.44]) {
        const rail = new THREE.Mesh(
          new RoundedBoxGeometry(2.0, 0.16, 0.08, 2, 0.02),
          new THREE.MeshStandardMaterial({ color: 0xb8763e, roughness: 0.7 })
        );
        rail.position.set(0, 0.18, rz);
        bridge.add(rail);
      }
      bridge.position.set(-2.55, 0.16, bz);
      scene.add(bridge);
    }

    // Closed City Ring Road (for our cruising 3D Shuttle Bus!)
    const busLoopCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-8.4, 0.06, 5.6),
        new THREE.Vector3(-3.4, 0.06, 6.4),
        new THREE.Vector3(3.6, 0.06, 6.2),
        new THREE.Vector3(9.4, 0.06, 3.2),
        new THREE.Vector3(10.6, 0.06, -3.4),
        new THREE.Vector3(5.2, 0.06, -6.6),
        new THREE.Vector3(-3.2, 0.06, -5.6),
        new THREE.Vector3(-8.6, 0.06, -0.5),
      ],
      true
    );
    const roadGeo = new THREE.TubeGeometry(busLoopCurve, 120, 0.45, 8, true);
    roadGeo.scale(1, 0.07, 1);
    const roadMesh = new THREE.Mesh(
      roadGeo,
      new THREE.MeshStandardMaterial({ color: 0x4b5c6e, roughness: 0.85 })
    );
    roadMesh.position.y = 0.05;
    roadMesh.receiveShadow = true;
    scene.add(roadMesh);

    // Cruising 3D Shuttle Bus + Second Mint Delivery Shuttle (opposite phase)
    const shuttleBus = createShuttleBusMesh();
    scene.add(shuttleBus);
    const shuttleBus2 = createShuttleBusMesh();
    shuttleBus2.scale.setScalar(0.84);
    scene.add(shuttleBus2);

    // Central Park Fountain Landmark on the riverside plaza
    const fountain = createPlazaFountain();
    fountain.position.set(-0.6, 0.08, -3.5);
    scene.add(fountain);

    // Subtle white road lane dashes along the ring road
    const dashMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 });
    for (let i = 0; i < 42; i++) {
      const u = i / 42;
      const pt = busLoopCurve.getPointAt(u);
      const nextPt = busLoopCurve.getPointAt((u + 0.008) % 1);
      const dash = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.42), dashMat);
      dash.position.set(pt.x, 0.1, pt.z);
      dash.lookAt(nextPt.x, 0.1, nextPt.z);
      scene.add(dash);
    }

    // Stylized Trees & Glowing Streetlamps
    const treeSpots: [number, number, 0 | 1][] = [
      [-9.3, 4.9, 0], [-9.2, 1.4, 1], [-7.2, -3.2, 0], [-5.4, -4.8, 1],
      [-0.2, 6.0, 0], [4.6, 5.6, 1], [1.6, -5.2, 0], [10.4, 2.0, 1],
      [11.0, -5.2, 0], [3.5, -5.8, 1], [-7.8, 6.2, 1],
    ];
    for (const [tx, tz, v] of treeSpots) {
      const tree = createStylizedTree(v);
      tree.position.set(tx, 0.05, tz);
      scene.add(tree);
    }

    const lampBulbs: THREE.MeshStandardMaterial[] = [];
    const lampSpots: [number, number][] = [
      [-6.0, 5.8], [-1.0, 4.2], [2.0, 5.6], [6.2, 4.0],
      [9.4, -0.2], [4.6, -5.4], [-3.8, -3.2], [-7.8, 1.6],
    ];
    for (const [lx, lz] of lampSpots) {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.05, 1.15, 8),
        new THREE.MeshStandardMaterial({ color: 0x22364d, roughness: 0.4 })
      );
      post.position.set(lx, 0.62, lz);
      post.castShadow = true;
      scene.add(post);

      const bMat = new THREE.MeshStandardMaterial({
        color: 0xfff3c4,
        emissive: 0xffb703,
        emissiveIntensity: 0.35,
      });
      lampBulbs.push(bMat);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), bMat);
      bulb.position.set(lx, 1.24, lz);
      scene.add(bulb);
    }

    // Fluffy Drifting 3D Clouds
    const clouds: { mesh: THREE.Group; speed: number; baseX: number }[] = [];
    const cloudConfigs: [number, number, number, number][] = [
      [-14, 9.2, -9, 0.25],
      [2, 10.5, -12, 0.18],
      [14, 8.8, -6, 0.22],
      [-8, 10.0, 11, 0.2],
    ];
    for (const [cx, cy, cz, sp] of cloudConfigs) {
      const c = createCloudMesh();
      c.position.set(cx, cy, cz);
      c.scale.setScalar(1.3);
      scene.add(c);
      clouds.push({ mesh: c, speed: sp, baseX: cx });
    }

    // Click-to-walk destination pulse ring
    const destRing = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.48, 28),
      new THREE.MeshBasicMaterial({
        color: 0x0c8c6c,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
      })
    );
    destRing.rotation.x = -Math.PI / 2;
    destRing.position.y = 0.11;
    scene.add(destRing);

    // Apply Day / Night lighting smoothly
    const applyTheme = (mode: WorldThemeMode) => {
      updateSkyDome(skyDome, mode);
      const isNight = mode === 'night';
      scene.fog = new THREE.FogExp2(isNight ? 0x101c36 : 0xddebf7, isNight ? 0.017 : 0.013);
      hemiLight.intensity = isNight ? 0.38 : 0.92;
      hemiLight.color.setHex(isNight ? 0x4c6cb8 : 0xffffff);
      sunLight.intensity = isNight ? 0.42 : 1.55;
      sunLight.color.setHex(isNight ? 0x8bb6ff : 0xfff3df);
      rimLight.intensity = isNight ? 0.75 : 0.45;
      scene.environmentIntensity = isNight ? 0.28 : 0.65;
      (seaPlane.material as THREE.MeshStandardMaterial).color.setHex(
        isNight ? 0x0c172b : 0xd4e7f7
      );
      for (const bm of lampBulbs) {
        bm.emissiveIntensity = isNight ? 2.4 : 0.35;
      }
      for (const cl of clouds) {
        cl.mesh.visible = !isNight;
      }
    };
    applyThemeRef.current = applyTheme;
    applyTheme(themeRef.current);

    // Dynamic 19-Building Group (Architectural Miniature Archetypes: Plinths, Vaults, Pitched Roofs, Stepped Towers & Hub!)
    const buildingsGroup = new THREE.Group();
    scene.add(buildingsGroup);
    const clickableMeshes: THREE.Object3D[] = [];
    let beaconOrb: THREE.Mesh | null = null;
    let hubRing: THREE.Mesh | null = null;
    const chapterMap = new Map(chapters.map((c) => [c.id, c]));

    const buildAllBuildings = () => {
      while (buildingsGroup.children.length) {
        buildingsGroup.remove(buildingsGroup.children[0]);
      }
      clickableMeshes.length = 0;
      beaconOrb = null;
      hubRing = null;
      const isNight = themeRef.current === 'night';

      for (const spec of BUILDINGS_3D) {
        const ch = chapterMap.get(spec.chapterId);
        if (!ch) continue;

        const doneCount = ch.episodeIds.filter((id) =>
          completedRef.current.has(id)
        ).length;
        const isLit = doneCount === ch.episodeIds.length;
        const isSelected = ch.id === selectedRef.current;
        const isDimmed =
          filterRef.current !== null && ch.stageId !== filterRef.current;

        const pal = DISTRICT_COLORS[spec.district];
        const bGroup = new THREE.Group();
        bGroup.position.set(spec.x, isSelected ? 0.24 : 0.08, spec.z);

        const dimProps = { transparent: isDimmed, opacity: isDimmed ? 0.2 : 1 };

        // Grounded pale ceramic foundation plinth
        const plinth = new THREE.Mesh(
          new RoundedBoxGeometry(spec.w + 0.24, 0.16, spec.d + 0.24, 3, 0.05),
          new THREE.MeshStandardMaterial({ color: 0xf6f9fc, roughness: 0.72, ...dimProps })
        );
        plinth.position.y = 0.08;
        plinth.receiveShadow = true;
        bGroup.add(plinth);

        const bodyGeo = new RoundedBoxGeometry(spec.w, spec.h, spec.d, 5, 0.16);
        const mat = new THREE.MeshPhysicalMaterial({
          color: pal.main,
          roughness: isSelected || isLit ? 0.28 : 0.42,
          metalness: 0.04,
          clearcoat: 0.22,
          clearcoatRoughness: 0.35,
          ...dimProps,
        });
        const hitTarget = new THREE.Mesh(bodyGeo, mat);
        hitTarget.position.y = spec.h / 2 + 0.12;
        hitTarget.castShadow = !isDimmed;
        hitTarget.receiveShadow = true;
        bGroup.add(hitTarget);

        // Clean architectural horizontal trim band
        const trim = new THREE.Mesh(
          new RoundedBoxGeometry(spec.w + 0.08, 0.12, spec.d + 0.08, 3, 0.04),
          new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.38, ...dimProps })
        );
        trim.position.y = 0.12 + spec.h * 0.45;
        bGroup.add(trim);

        // Distinct architectural roof silhouette per building style!
        const roofMat = new THREE.MeshPhysicalMaterial({
          color: pal.roof,
          roughness: 0.26,
          clearcoat: 0.28,
          ...dimProps,
        });

        if (spec.style === 'shop') {
          // Sloped architectural hip/pyramid roof
          const pitched = new THREE.Mesh(
            new THREE.ConeGeometry(Math.max(spec.w, spec.d) * 0.74, 0.65, 4),
            roofMat
          );
          pitched.rotation.y = Math.PI / 4;
          pitched.position.y = spec.h + 0.44;
          pitched.castShadow = !isDimmed;
          bGroup.add(pitched);
        } else if (spec.style === 'station') {
          // Curved barrel-vault transit canopy
          const vault = new THREE.Mesh(
            new THREE.CylinderGeometry(spec.d * 0.48, spec.d * 0.48, spec.w + 0.12, 20, 1, false, 0, Math.PI),
            roofMat
          );
          vault.rotation.z = Math.PI / 2;
          vault.rotation.x = -Math.PI / 2;
          vault.position.y = spec.h + 0.12;
          vault.castShadow = !isDimmed;
          bGroup.add(vault);
        } else if (spec.style === 'tower') {
          // Stepped modern penthouse setback + rooftop antenna
          const setback = new THREE.Mesh(
            new RoundedBoxGeometry(spec.w * 0.68, 0.55, spec.d * 0.68, 4, 0.12),
            roofMat
          );
          setback.position.y = spec.h + 0.38;
          setback.castShadow = !isDimmed;
          bGroup.add(setback);

          const mast = new THREE.Mesh(
            new THREE.CylinderGeometry(0.03, 0.05, 0.55, 8),
            new THREE.MeshStandardMaterial({ color: 0x22364d, roughness: 0.3, ...dimProps })
          );
          mast.position.y = spec.h + 0.9;
          bGroup.add(mast);
        } else if (spec.style === 'lamp') {
          // Lighthouse lantern crown
          const cap = new THREE.Mesh(
            new THREE.CylinderGeometry(spec.w * 0.36, spec.w * 0.42, 0.46, 16),
            new THREE.MeshStandardMaterial({
              color: 0xfff3c4,
              emissive: 0xffb703,
              emissiveIntensity: isNight ? 2.0 : 0.75,
              roughness: 0.2,
              ...dimProps,
            })
          );
          cap.position.y = spec.h + 0.34;
          bGroup.add(cap);
          const dome = new THREE.Mesh(new THREE.SphereGeometry(spec.w * 0.38, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), roofMat);
          dome.position.y = spec.h + 0.56;
          bGroup.add(dome);
        } else {
          // Rounded cornice roof (bakery & hub base)
          const roof = new THREE.Mesh(
            new RoundedBoxGeometry(spec.w + 0.2, 0.2, spec.d + 0.2, 4, 0.08),
            roofMat
          );
          roof.position.y = spec.h + 0.18;
          roof.castShadow = !isDimmed;
          bGroup.add(roof);
        }

        // Warm recessed doorway + glowing architectural windows
        const door = new THREE.Mesh(
          new RoundedBoxGeometry(0.36, 0.54, 0.08, 2, 0.05),
          new THREE.MeshStandardMaterial({ color: 0x1e3148, roughness: 0.4, ...dimProps })
        );
        door.position.set(0, 0.4, spec.d / 2 + 0.01);
        bGroup.add(door);

        const windowGlow = isNight || isLit || isSelected || ch.id === 1;
        const winMat = new THREE.MeshStandardMaterial({
          color: windowGlow ? 0xffe484 : 0xf4f9ff,
          emissive: windowGlow ? 0xffb703 : 0x000000,
          emissiveIntensity: isNight ? 1.9 : isLit ? 0.75 : 0.35,
          roughness: 0.18,
          ...dimProps,
        });
        const rows = spec.h > 2.1 ? [0.46, 0.74] : [0.64];
        for (const ry of rows) {
          for (const wx of [-spec.w * 0.27, spec.w * 0.27]) {
            const win = new THREE.Mesh(
              new RoundedBoxGeometry(0.28, 0.3, 0.06, 2, 0.04),
              winMat
            );
            win.position.set(wx, 0.12 + spec.h * ry, spec.d / 2 + 0.02);
            bGroup.add(win);
          }
        }

        // Striped fabric awning + cute miniature chimney on Bakery & Bike Network
        if (spec.style === 'bakery') {
          const awning = new THREE.Mesh(
            new RoundedBoxGeometry(spec.w + 0.08, 0.1, 0.56, 2, 0.04),
            new THREE.MeshStandardMaterial({
              map: getAwningTexture(ch.id === 1 ? '#e85d2a' : '#0c8c6c'),
              roughness: 0.52,
              ...dimProps,
            })
          );
          awning.position.set(0, 0.12 + spec.h * 0.5, spec.d / 2 + 0.25);
          awning.rotation.x = 0.34;
          awning.castShadow = !isDimmed;
          bGroup.add(awning);

          const chimney = new THREE.Mesh(
            new RoundedBoxGeometry(0.26, 0.44, 0.26, 2, 0.05),
            new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, ...dimProps })
          );
          chimney.position.set(spec.w * 0.28, spec.h + 0.42, -spec.d * 0.22);
          bGroup.add(chimney);
        }

        // Golden floating mastery gem when all 5 episodes in this landmark are explored
        if (isLit) {
          const gem = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.24, 0),
            new THREE.MeshStandardMaterial({
              color: 0xffd166,
              emissive: 0xffa600,
              emissiveIntensity: 0.9,
              roughness: 0.15,
            })
          );
          gem.position.y = spec.h + 0.95;
          bGroup.add(gem);
        }

        // City Agent Hub: architectural dome + floating orbital ring + spinning golden beacon
        if (spec.style === 'hub') {
          const hubDome = new THREE.Mesh(
            new THREE.SphereGeometry(0.75, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
            new THREE.MeshPhysicalMaterial({ color: 0xa698ff, roughness: 0.2, clearcoat: 0.5, ...dimProps })
          );
          hubDome.position.y = spec.h + 0.26;
          bGroup.add(hubDome);

          const orb = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.34, 0),
            new THREE.MeshStandardMaterial({
              color: 0xffc300,
              emissive: 0xffa200,
              emissiveIntensity: isNight ? 2.2 : 0.85,
              roughness: 0.15,
              metalness: 0.25,
            })
          );
          orb.position.y = spec.h + 1.48;
          bGroup.add(orb);
          beaconOrb = orb;

          const ring = new THREE.Mesh(
            new THREE.TorusGeometry(0.62, 0.045, 12, 36),
            new THREE.MeshStandardMaterial({
              color: 0x5ad1ae,
              emissive: 0x10b981,
              emissiveIntensity: 0.8,
              roughness: 0.2,
            })
          );
          ring.position.y = spec.h + 1.48;
          ring.rotation.x = Math.PI / 2.6;
          bGroup.add(ring);
          hubRing = ring;
        }

        // Glowing ground selection halo
        if (isSelected) {
          const halo = new THREE.Mesh(
            new THREE.RingGeometry(
              Math.max(spec.w, spec.d) * 0.78,
              Math.max(spec.w, spec.d) * 0.95,
              36
            ),
            new THREE.MeshBasicMaterial({
              color: isNight ? 0xffe066 : 0x132338,
              side: THREE.DoubleSide,
            })
          );
          halo.rotation.x = -Math.PI / 2;
          halo.position.y = -0.04;
          bGroup.add(halo);
        }

        hitTarget.userData = { chapterId: ch.id };
        clickableMeshes.push(hitTarget);
        buildingsGroup.add(bGroup);
      }
    };

    rebuildBuildingsRef.current = buildAllBuildings;
    buildAllBuildings();

    // Playable 3D Robot Character!
    const robotRig = createRobotRig();
    const initSpec =
      BUILDINGS_3D.find((b) => b.chapterId === selectedRef.current) ?? BUILDINGS_3D[0];
    robotRig.group.position.set(initSpec.x + 1.25, 0.08, initSpec.z + 1.25);
    scene.add(robotRig.group);

    // Keyboard WASD / Arrow Controls + Enter/E to enter selected building!
    const pressedKeys = new Set<string>();
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || document.querySelector('dialog[open]')) {
        return;
      }
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        pressedKeys.add(k);
        robotGoalRef.current = null;
        cameraGoalRef.current = null;
      } else if (k === 'e' || k === 'enter') {
        onEnterRef.current(selectedRef.current);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      pressedKeys.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // Raycaster for hovering/clicking buildings & ground click-to-walk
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
        const chId = hits[0].object.userData.chapterId as number;
        renderer.domElement.style.cursor = 'pointer';
        setHoveredChapter(chapterMap.get(chId) ?? null);
      } else {
        renderer.domElement.style.cursor = 'grab';
        setHoveredChapter(null);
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
        const chId = buildingHits[0].object.userData.chapterId as number;
        onSelectRef.current(chId);
        return;
      }

      // Click on open ground -> walk robot there!
      const groundHits = raycaster.intersectObject(walkPlane, false);
      if (groundHits.length > 0) {
        const pt = groundHits[0].point;
        robotGoalRef.current = new THREE.Vector3(
          THREE.MathUtils.clamp(pt.x, -9.8, 11.4),
          0.08,
          THREE.MathUtils.clamp(pt.z, -7.2, 6.8)
        );
        destRing.position.set(robotGoalRef.current.x, 0.11, robotGoalRef.current.z);
        (destRing.material as THREE.MeshBasicMaterial).opacity = 0.85;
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

    const animate = () => {
      animId = window.requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.getElapsedTime();

      // 1. Robot WASD Movement relative to current camera yaw
      let isWalking = false;
      moveVec.set(0, 0, 0);
      camera.getWorldDirection(forward);
      forward.y = 0;
      forward.normalize();
      right.crossVectors(forward, THREE.Object3D.DEFAULT_UP).normalize();

      if (pressedKeys.has('w') || pressedKeys.has('arrowup')) moveVec.add(forward);
      if (pressedKeys.has('s') || pressedKeys.has('arrowdown')) moveVec.sub(forward);
      if (pressedKeys.has('d') || pressedKeys.has('arrowright')) moveVec.add(right);
      if (pressedKeys.has('a') || pressedKeys.has('arrowleft')) moveVec.sub(right);

      if (moveVec.lengthSq() > 0.001) {
        isWalking = true;
        moveVec.normalize().multiplyScalar(5.8 * dt);
        robotRig.group.position.x = THREE.MathUtils.clamp(
          robotRig.group.position.x + moveVec.x,
          -9.8,
          11.4
        );
        robotRig.group.position.z = THREE.MathUtils.clamp(
          robotRig.group.position.z + moveVec.z,
          -7.2,
          6.8
        );
        const targetYaw = Math.atan2(moveVec.x, moveVec.z);
        robotRig.group.rotation.y = targetYaw;

        // Softly follow robot with camera target
        controls.target.lerp(
          new THREE.Vector3(robotRig.group.position.x, 0.7, robotRig.group.position.z),
          0.08
        );

        // Proximity building detection: select nearest building within 2.5 units!
        let nearest: BuildingSpec3D | null = null;
        let minDist = 2.5;
        for (const b of BUILDINGS_3D) {
          const d = Math.hypot(
            b.x - robotRig.group.position.x,
            b.z - robotRig.group.position.z
          );
          if (d < minDist) {
            minDist = d;
            nearest = b;
          }
        }
        if (nearest && nearest.chapterId !== selectedRef.current) {
          onSelectRef.current(nearest.chapterId);
        }
      } else if (robotGoalRef.current) {
        const dx = robotGoalRef.current.x - robotRig.group.position.x;
        const dz = robotGoalRef.current.z - robotRig.group.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.14) {
          isWalking = true;
          const step = Math.min(dist, 6.2 * dt);
          robotRig.group.position.x += (dx / dist) * step;
          robotRig.group.position.z += (dz / dist) * step;
          robotRig.group.rotation.y = Math.atan2(dx, dz);
        } else {
          robotGoalRef.current = null;
        }
      }

      // Expressive ceramic-capsule gliding bounce & swinging pill arms
      if (isWalking) {
        robotRig.group.position.y = 0.1 + Math.abs(Math.sin(t * 11)) * 0.22;
        robotRig.group.rotation.z = Math.sin(t * 11) * 0.07;
        robotRig.leftArm.rotation.x = Math.sin(t * 11) * 0.55;
        robotRig.rightArm.rotation.x = -Math.sin(t * 11) * 0.55;
      } else {
        robotRig.group.position.y = 0.08 + Math.sin(t * 2.4) * 0.04;
        robotRig.group.rotation.z *= 0.86;
        robotRig.leftArm.rotation.x *= 0.85;
        robotRig.rightArm.rotation.x *= 0.85;
        robotRig.head.rotation.y = Math.sin(t * 0.9) * 0.14;
      }

      // Fade click-to-walk ring
      const ringMat = destRing.material as THREE.MeshBasicMaterial;
      if (ringMat.opacity > 0.01) {
        ringMat.opacity *= 0.94;
        const s = 1 + (1 - ringMat.opacity) * 0.6;
        destRing.scale.set(s, s, 1);
      }

      // 2. Cruise twin 3D Shuttle Buses smoothly along city ring road!
      const u = (t * 0.032) % 1;
      const busPos = busLoopCurve.getPointAt(u);
      const busNext = busLoopCurve.getPointAt((u + 0.005) % 1);
      shuttleBus.position.set(busPos.x, 0.08, busPos.z);
      shuttleBus.lookAt(busNext.x, 0.08, busNext.z);

      const u2 = (t * 0.026 + 0.5) % 1;
      const bus2Pos = busLoopCurve.getPointAt(u2);
      const bus2Next = busLoopCurve.getPointAt((u2 + 0.005) % 1);
      shuttleBus2.position.set(bus2Pos.x, 0.08, bus2Pos.z);
      shuttleBus2.lookAt(bus2Next.x, 0.08, bus2Next.z);

      // 3. Drift 3D clouds gently
      for (const cl of clouds) {
        cl.mesh.position.x = ((cl.baseX + t * cl.speed + 24) % 48) - 24;
      }

      // 4. Spin City Agent Spire Beacon + Orbital Ring
      if (beaconOrb) {
        beaconOrb.rotation.y = t * 1.1;
        beaconOrb.position.y = 3.45 + 1.48 + Math.sin(t * 2.4) * 0.1;
      }
      if (hubRing) {
        hubRing.rotation.z = t * 0.8;
      }

      // 5. Smooth camera fly-to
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
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(animId);
      ro.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      controls.removeEventListener('start', stopFly);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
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
        aria-label="全屏可探索的 3D 看见 Python 城市世界"
      />
      {hoveredChapter && (
        <div className="world-hover-pill" aria-live="polite">
          <strong>
            {String(hoveredChapter.id).padStart(2, '0')} · {hoveredChapter.name}
          </strong>
          <span>{hoveredChapter.zone} · 点击选中</span>
        </div>
      )}
    </div>
  );
};
