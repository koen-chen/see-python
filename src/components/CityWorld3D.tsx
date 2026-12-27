import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RotateCcw } from 'lucide-react';
import type { Chapter } from '../types';
import {
  createRobotMesh,
  createTextSprite,
  hasWebGLSupport,
} from '../lib/threeHelpers';
import { IsometricCityMap } from './IsometricCityMap';

interface CityWorld3DProps {
  chapters: Chapter[];
  completedEpisodes: Set<number>;
  selectedChapterId: number;
  activeStageFilter: number | null;
  onSelectChapter: (chapterId: number) => void;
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
  // District 1: Market Corner (front-left)
  { chapterId: 1, x: -6.8, z: 3.8, w: 1.5, d: 1.3, h: 1.6, district: 1, style: 'bakery' },
  { chapterId: 2, x: -4.8, z: 4.9, w: 1.25, d: 1.15, h: 1.25, district: 1, style: 'shop' },
  { chapterId: 3, x: -2.9, z: 3.7, w: 1.25, d: 1.15, h: 1.45, district: 1, style: 'shop' },
  { chapterId: 4, x: -4.9, z: 2.1, w: 1.35, d: 1.2, h: 1.55, district: 1, style: 'shop' },

  // District 2: River & Bus Transit (center-left to center)
  { chapterId: 5, x: -1.3, z: 1.5, w: 1.0, d: 1.0, h: 1.95, district: 2, style: 'lamp' },
  { chapterId: 6, x: 0.5, z: 3.2, w: 1.7, d: 1.2, h: 1.35, district: 2, style: 'station' },
  { chapterId: 7, x: 2.5, z: 4.4, w: 1.4, d: 1.1, h: 1.25, district: 2, style: 'station' },
  { chapterId: 8, x: 0.4, z: 0.4, w: 1.45, d: 1.3, h: 1.85, district: 2, style: 'shop' },
  { chapterId: 9, x: -1.8, z: -1.2, w: 1.35, d: 1.2, h: 1.65, district: 2, style: 'shop' },

  // District 3: Service Hall, Archive & Bike Stations (center-right)
  { chapterId: 10, x: 2.3, z: -0.9, w: 1.65, d: 1.35, h: 2.2, district: 3, style: 'station' },
  { chapterId: 11, x: 4.3, z: 0.7, w: 1.35, d: 1.2, h: 1.75, district: 3, style: 'shop' },
  { chapterId: 12, x: 6.1, z: 2.1, w: 1.3, d: 1.2, h: 1.9, district: 3, style: 'lamp' },
  { chapterId: 13, x: 4.1, z: -2.6, w: 1.55, d: 1.3, h: 2.1, district: 3, style: 'station' },
  { chapterId: 14, x: 6.3, z: -1.0, w: 1.6, d: 1.25, h: 1.65, district: 3, style: 'bakery' },

  // District 4: Data Tower & City Agent Spire (back-right)
  { chapterId: 15, x: 7.7, z: 0.6, w: 1.35, d: 1.2, h: 2.05, district: 4, style: 'tower' },
  { chapterId: 16, x: 5.5, z: -4.4, w: 1.35, d: 1.25, h: 2.45, district: 4, style: 'tower' },
  { chapterId: 17, x: 7.4, z: -3.2, w: 1.4, d: 1.25, h: 2.3, district: 4, style: 'tower' },
  { chapterId: 18, x: 8.6, z: -1.6, w: 1.3, d: 1.2, h: 2.0, district: 4, style: 'tower' },
  { chapterId: 19, x: 7.1, z: -5.3, w: 1.85, d: 1.65, h: 3.15, district: 4, style: 'hub' },
];

const DISTRICT_COLORS: Record<1 | 2 | 3 | 4, { main: number; roof: number; hex: string }> = {
  1: { main: 0xe85d2a, roof: 0xffa866, hex: '#e85d2a' },
  2: { main: 0x276be0, roof: 0x74aeff, hex: '#276be0' },
  3: { main: 0x0c8c6c, roof: 0x5ad1ae, hex: '#0c8c6c' },
  4: { main: 0x5b4be7, roof: 0x9b8cff, hex: '#5b4be7' },
};

const STAGE_CAMERA_TARGETS: Record<number, { pos: [number, number, number]; target: [number, number, number] }> = {
  0: { pos: [-11.5, 13.5, 16.5], target: [1.0, 0.4, 0.2] },
  1: { pos: [-10.5, 7.2, 10.2], target: [-4.8, 0.6, 3.6] },
  2: { pos: [-4.8, 8.2, 9.8], target: [0.0, 0.7, 1.6] },
  3: { pos: [1.8, 8.8, 7.6], target: [4.6, 0.9, -0.3] },
  4: { pos: [2.8, 9.8, 4.2], target: [7.2, 1.4, -2.8] },
};

export const CityWorld3D: React.FC<CityWorld3DProps> = ({
  chapters,
  completedEpisodes,
  selectedChapterId,
  activeStageFilter,
  onSelectChapter,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglOk] = useState<boolean>(() => hasWebGLSupport());
  const [hoveredChapter, setHoveredChapter] = useState<Chapter | null>(null);

  // Refs for reactive updates without recreating the WebGL context
  const selectedRef = useRef(selectedChapterId);
  const filterRef = useRef(activeStageFilter);
  const completedRef = useRef(completedEpisodes);
  const onSelectRef = useRef(onSelectChapter);
  const cameraGoalRef = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const rebuildBuildingsRef = useRef<(() => void) | null>(null);

  selectedRef.current = selectedChapterId;
  filterRef.current = activeStageFilter;
  completedRef.current = completedEpisodes;
  onSelectRef.current = onSelectChapter;

  // Fly camera when stage filter changes
  useEffect(() => {
    const preset = STAGE_CAMERA_TARGETS[activeStageFilter ?? 0];
    cameraGoalRef.current = {
      pos: new THREE.Vector3(...preset.pos),
      target: new THREE.Vector3(...preset.target),
    };
    rebuildBuildingsRef.current?.();
  }, [activeStageFilter]);

  // Smoothly focus camera target & walk robot when selected chapter changes
  useEffect(() => {
    const spec = BUILDINGS_3D.find((b) => b.chapterId === selectedChapterId);
    if (spec && activeStageFilter === null) {
      cameraGoalRef.current = {
        pos: new THREE.Vector3(spec.x - 6.8, 9.2, spec.z + 9.4),
        target: new THREE.Vector3(spec.x, 0.8, spec.z),
      };
    }
    rebuildBuildingsRef.current?.();
  }, [selectedChapterId, activeStageFilter]);

  useEffect(() => {
    rebuildBuildingsRef.current?.();
  }, [completedEpisodes]);

  useEffect(() => {
    if (!webglOk) return;
    const el = containerRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xeef4f9);
    scene.fog = new THREE.Fog(0xeef4f9, 24, 52);

    const width = el.clientWidth || 760;
    const height = el.clientHeight || 520;
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 120);
    camera.position.set(-11.5, 13.5, 16.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2.25;
    controls.minPolarAngle = 0.35;
    controls.minDistance = 7;
    controls.maxDistance = 32;
    controls.target.set(1.0, 0.4, 0.2);

    // Stop camera fly-to when user manually drags/zooms
    const stopFly = () => {
      cameraGoalRef.current = null;
    };
    controls.addEventListener('start', stopFly);

    // Sunlit Monument-Valley lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0xbfd4e8, 0.95);
    scene.add(hemi);

    const dirLight = new THREE.DirectionalLight(0xfff5e6, 1.35);
    dirLight.position.set(-10, 18, 12);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 2;
    dirLight.shadow.camera.far = 45;
    dirLight.shadow.camera.left = -14;
    dirLight.shadow.camera.right = 14;
    dirLight.shadow.camera.top = 12;
    dirLight.shadow.camera.bottom = -12;
    dirLight.shadow.bias = -0.0005;
    scene.add(dirLight);

    // Subtle architectural drafting floor grid under island
    const grid = new THREE.GridHelper(48, 36, 0xc3d3e2, 0xd8e4ee);
    grid.position.y = -0.82;
    scene.add(grid);

    // Floating 3D City Island Slab
    const islandTop = new THREE.Mesh(
      new THREE.BoxGeometry(21.5, 0.65, 14.5),
      new THREE.MeshStandardMaterial({ color: 0xf8fbfe, roughness: 0.85 })
    );
    islandTop.position.set(1.0, -0.33, 0.0);
    islandTop.receiveShadow = true;
    scene.add(islandTop);

    const islandBase = new THREE.Mesh(
      new THREE.BoxGeometry(21.2, 0.42, 14.2),
      new THREE.MeshStandardMaterial({ color: 0xc2d2e0, roughness: 0.9 })
    );
    islandBase.position.set(1.0, -0.78, 0.0);
    scene.add(islandBase);

    // 4 District Colored Ground Pads
    const addPad = (x: number, z: number, w: number, d: number, color: number) => {
      const pad = new THREE.Mesh(
        new THREE.BoxGeometry(w, 0.08, d),
        new THREE.MeshStandardMaterial({ color, roughness: 0.9 })
      );
      pad.position.set(x, 0.02, z);
      pad.receiveShadow = true;
      scene.add(pad);
    };
    addPad(-5.0, 3.6, 6.2, 4.6, 0xfff0e5);
    addPad(0.1, 1.8, 6.0, 7.6, 0xeaf3ff);
    addPad(4.6, -0.5, 5.4, 6.4, 0xe3f7f1);
    addPad(7.2, -2.9, 5.2, 6.8, 0xf0eeff);

    // Shimmering 3D Winding River cutting through the island
    const riverPoints = [
      new THREE.Vector3(-2.6, 0.06, -6.9),
      new THREE.Vector3(-2.2, 0.06, -3.5),
      new THREE.Vector3(-3.0, 0.06, 0.2),
      new THREE.Vector3(-1.8, 0.06, 3.8),
      new THREE.Vector3(-1.1, 0.06, 6.9),
    ];
    const riverCurve = new THREE.CatmullRomCurve3(riverPoints);
    const riverGeo = new THREE.TubeGeometry(riverCurve, 40, 0.55, 8, false);
    riverGeo.scale(1, 0.12, 1);
    const riverMat = new THREE.MeshStandardMaterial({
      color: 0x5ca9fa,
      roughness: 0.18,
      metalness: 0.15,
    });
    const riverMesh = new THREE.Mesh(riverGeo, riverMat);
    riverMesh.position.y = 0.05;
    scene.add(riverMesh);

    // Scenic wooden bridges over the river
    for (const bz of [-1.2, 2.8]) {
      const bridge = new THREE.Mesh(
        new THREE.BoxGeometry(1.7, 0.14, 0.85),
        new THREE.MeshStandardMaterial({ color: 0xe6a868, roughness: 0.7 })
      );
      bridge.position.set(-2.35, 0.15, bz);
      bridge.castShadow = true;
      bridge.receiveShadow = true;
      scene.add(bridge);
    }

    // Connecting glowing city learning path
    const routePts = BUILDINGS_3D.map((b) => new THREE.Vector3(b.x, 0.08, b.z));
    const routeCurve = new THREE.CatmullRomCurve3(routePts, false, 'catmullrom', 0.18);
    const routeGeo = new THREE.TubeGeometry(routeCurve, 90, 0.07, 6, false);
    const routeMat = new THREE.MeshStandardMaterial({
      color: 0x132338,
      opacity: 0.22,
      transparent: true,
    });
    scene.add(new THREE.Mesh(routeGeo, routeMat));

    // Stylized low-poly trees scattered around plazas
    const treeCoords: [number, number][] = [
      [-8.3, 4.8], [-7.5, 1.2], [-6.2, -2.5], [-0.5, 5.2], [3.6, 5.0],
      [1.8, -4.5], [8.8, 3.4], [9.8, -4.6], [3.0, -5.2],
    ];
    for (const [tx, tz] of treeCoords) {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.11, 0.4, 6),
        new THREE.MeshStandardMaterial({ color: 0x8b5a3c })
      );
      trunk.position.y = 0.2;
      const crown = new THREE.Mesh(
        new THREE.ConeGeometry(0.38, 0.85, 6),
        new THREE.MeshStandardMaterial({ color: 0x3eb489, roughness: 0.75 })
      );
      crown.position.y = 0.72;
      crown.castShadow = true;
      tree.add(trunk, crown);
      tree.position.set(tx, 0.04, tz);
      scene.add(tree);
    }

    // Dynamic 19-building group
    const buildingsGroup = new THREE.Group();
    scene.add(buildingsGroup);
    const clickableMeshes: THREE.Object3D[] = [];
    let beaconOrb: THREE.Mesh | null = null;

    const chapterMap = new Map(chapters.map((c) => [c.id, c]));

    const buildAllBuildings = () => {
      while (buildingsGroup.children.length) {
        buildingsGroup.remove(buildingsGroup.children[0]);
      }
      clickableMeshes.length = 0;
      beaconOrb = null;

      for (const spec of BUILDINGS_3D) {
        const ch = chapterMap.get(spec.chapterId);
        if (!ch) continue;

        const doneCount = ch.episodeIds.filter((id) =>
          completedRef.current.has(id)
        ).length;
        const isLit = doneCount === ch.episodeIds.length;
        const isSelected = ch.id === selectedRef.current;
        const isSolid = isLit || doneCount > 0 || ch.id === 1 || isSelected;
        const isDimmed =
          filterRef.current !== null && ch.stageId !== filterRef.current;

        const pal = DISTRICT_COLORS[spec.district];
        const bGroup = new THREE.Group();
        bGroup.position.set(spec.x, isSelected ? 0.22 : 0.04, spec.z);

        const bodyGeo = new THREE.BoxGeometry(spec.w, spec.h, spec.d);
        let bodyMesh: THREE.Mesh;

        if (isSolid) {
          const mat = new THREE.MeshStandardMaterial({
            color: pal.main,
            roughness: 0.45,
            metalness: 0.06,
            transparent: isDimmed,
            opacity: isDimmed ? 0.22 : 1,
          });
          bodyMesh = new THREE.Mesh(bodyGeo, mat);
          bodyMesh.position.y = spec.h / 2;
          bodyMesh.castShadow = !isDimmed;
          bodyMesh.receiveShadow = true;
          bGroup.add(bodyMesh);

          // Colored roof cap
          const roof = new THREE.Mesh(
            new THREE.BoxGeometry(spec.w + 0.14, 0.16, spec.d + 0.14),
            new THREE.MeshStandardMaterial({
              color: pal.roof,
              roughness: 0.35,
              transparent: isDimmed,
              opacity: isDimmed ? 0.22 : 1,
            })
          );
          roof.position.y = spec.h + 0.08;
          roof.castShadow = !isDimmed;
          bGroup.add(roof);

          // Warm glowing windows on front face
          const winMat = new THREE.MeshStandardMaterial({
            color: isLit || ch.id === 1 ? 0xffe484 : 0xffffff,
            emissive: isLit || ch.id === 1 ? 0xffb703 : 0x000000,
            emissiveIntensity: 0.65,
          });
          for (const wx of [-spec.w * 0.24, spec.w * 0.24]) {
            const win = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.32, 0.05), winMat);
            win.position.set(wx, spec.h * 0.54, spec.d / 2 + 0.02);
            bGroup.add(win);
          }

          // Bakery striped awning
          if (spec.style === 'bakery') {
            const awning = new THREE.Mesh(
              new THREE.BoxGeometry(spec.w + 0.1, 0.1, 0.45),
              new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })
            );
            awning.position.set(0, spec.h * 0.56, spec.d / 2 + 0.22);
            awning.rotation.x = 0.35;
            bGroup.add(awning);
          }

          // City Agent Hub golden beacon orb
          if (spec.style === 'hub') {
            const spire = new THREE.Mesh(
              new THREE.CylinderGeometry(0.05, 0.08, 0.7, 8),
              new THREE.MeshStandardMaterial({ color: 0x132338 })
            );
            spire.position.y = spec.h + 0.5;
            bGroup.add(spire);

            const orb = new THREE.Mesh(
              new THREE.OctahedronGeometry(0.32, 0),
              new THREE.MeshStandardMaterial({
                color: 0xf5a524,
                emissive: 0xf5a524,
                emissiveIntensity: 0.65,
                roughness: 0.2,
              })
            );
            orb.position.y = spec.h + 1.05;
            bGroup.add(orb);
            beaconOrb = orb;
          }
        } else {
          // Translucent holographic blueprint wireframe building
          const fillMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: isDimmed ? 0.12 : 0.48,
            roughness: 0.6,
          });
          bodyMesh = new THREE.Mesh(bodyGeo, fillMat);
          bodyMesh.position.y = spec.h / 2;
          bGroup.add(bodyMesh);

          const edges = new THREE.EdgesGeometry(bodyGeo);
          const wire = new THREE.LineSegments(
            edges,
            new THREE.LineBasicMaterial({
              color: pal.main,
              transparent: true,
              opacity: isDimmed ? 0.18 : 0.72,
            })
          );
          wire.position.y = spec.h / 2;
          bGroup.add(wire);
        }

        // Selection base halo ring
        if (isSelected) {
          const halo = new THREE.Mesh(
            new THREE.RingGeometry(
              Math.max(spec.w, spec.d) * 0.72,
              Math.max(spec.w, spec.d) * 0.9,
              32
            ),
            new THREE.MeshBasicMaterial({
              color: 0x132338,
              side: THREE.DoubleSide,
            })
          );
          halo.rotation.x = -Math.PI / 2;
          halo.position.y = -0.14;
          bGroup.add(halo);
        }

        // Floating crisp chapter number plaque
        const plaque = createTextSprite(String(ch.id).padStart(2, '0'), {
          bg: isSelected ? '#132338' : '#ffffff',
          color: isSelected ? '#ffffff' : '#132338',
          border: isSelected ? '#132338' : pal.hex,
          fontSize: 34,
          scale: isSelected ? 1.15 : 0.92,
        });
        plaque.position.set(0, spec.h + (spec.style === 'hub' ? 1.75 : 0.72), 0);
        bGroup.add(plaque);

        bodyMesh.userData = { chapterId: ch.id };
        clickableMeshes.push(bodyMesh);
        buildingsGroup.add(bGroup);
      }
    };

    rebuildBuildingsRef.current = buildAllBuildings;
    buildAllBuildings();

    // Animated 3D Robot Character walking smoothly to the selected building!
    const robot = createRobotMesh();
    const initSpec =
      BUILDINGS_3D.find((b) => b.chapterId === selectedRef.current) ?? BUILDINGS_3D[0];
    robot.position.set(initSpec.x + 1.15, 0.05, initSpec.z + 1.05);
    scene.add(robot);

    // Raycaster for hover + click on 3D buildings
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
      if (dist > 6) return; // Ignore orbit drags
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const chId = hits[0].object.userData.chapterId as number;
        onSelectRef.current(chId);
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Resize observer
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

    // Animation loop
    let animId = 0;
    const clock = new THREE.Clock();
    const targetRobotPos = new THREE.Vector3();

    const animate = () => {
      animId = window.requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Smoothly move robot to selected building entrance
      const activeSpec =
        BUILDINGS_3D.find((b) => b.chapterId === selectedRef.current) ??
        BUILDINGS_3D[0];
      targetRobotPos.set(activeSpec.x + 1.15, 0.05, activeSpec.z + 1.05);
      const moveDist = robot.position.distanceTo(targetRobotPos);
      robot.position.lerp(targetRobotPos, 0.07);
      // Little hop while walking, gentle idle bob when standing
      robot.position.y =
        moveDist > 0.15
          ? 0.05 + Math.abs(Math.sin(t * 10)) * 0.25
          : 0.05 + Math.sin(t * 2.4) * 0.04;
      robot.rotation.y = Math.sin(t * 0.9) * 0.25 - 0.5;

      // Rotate city agent hub beacon
      if (beaconOrb) {
        beaconOrb.rotation.y = t * 1.1;
        beaconOrb.position.y = 3.15 + 1.05 + Math.sin(t * 2.2) * 0.08;
      }

      // Smooth camera fly-to transition
      if (cameraGoalRef.current) {
        camera.position.lerp(cameraGoalRef.current.pos, 0.06);
        controls.target.lerp(cameraGoalRef.current.target, 0.07);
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
      controls.removeEventListener('start', stopFly);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      renderer.dispose();
    };
  }, [webglOk, chapters]);

  if (!webglOk) {
    return (
      <IsometricCityMap
        chapters={chapters}
        completedEpisodes={completedEpisodes}
        selectedChapterId={selectedChapterId}
        activeStageFilter={activeStageFilter}
        onSelectChapter={onSelectChapter}
      />
    );
  }

  return (
    <div className="world3d-viewport">
      <div
        ref={containerRef}
        className="world3d-canvas"
        aria-label="可拖拽旋转缩放的 3D 微缩城市世界"
      />

      <div className="world3d-hud-bottom">
        <span className="world3d-hint">
          拖拽 360° 旋转 · 滚轮缩放 · 点击 3D 建筑让机器人走过去
        </span>
        <button
          type="button"
          className="hud-reset-btn"
          onClick={() => {
            const preset = STAGE_CAMERA_TARGETS[0];
            cameraGoalRef.current = {
              pos: new THREE.Vector3(...preset.pos),
              target: new THREE.Vector3(...preset.target),
            };
          }}
        >
          <RotateCcw size={13} aria-hidden="true" />
          俯瞰全城
        </button>
      </div>

      {hoveredChapter && (
        <div className="world3d-hover-tip" aria-live="polite">
          <strong>
            {String(hoveredChapter.id).padStart(2, '0')} · {hoveredChapter.name}
          </strong>
          <span>{hoveredChapter.zone}</span>
        </div>
      )}
    </div>
  );
};
