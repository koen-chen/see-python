import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Chapter, VisualStep } from '../types';
import type { PyRunResult } from '../lib/pyodideRunner';
import {
  createCurvedBeam,
  createPineappleBunMesh,
  createRobotRig,
  createSkyDome,
  createTextSprite,
  getAwningTexture,
  hasWebGLSupport,
  setupCinemaRenderer,
  updateSkyDome,
  type WorldThemeMode,
} from '../lib/threeHelpers';

export interface LessonWorld3DProps {
  mode: 'bakery-step' | 'bakery-qa' | 'district-live';
  step?: VisualStep;
  qaSold?: number;
  liveRun?: PyRunResult | null;
  chapter: Chapter;
  themeMode: WorldThemeMode;
  resetSignal: number;
}

export const LessonWorld3D: React.FC<LessonWorld3DProps> = ({
  mode,
  step,
  qaSold = 0,
  liveRun,
  chapter,
  themeMode,
  resetSignal,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglOk] = useState(() => hasWebGLSupport());
  const rebuildRef = useRef<(() => void) | null>(null);
  const applyThemeRef = useRef<((m: WorldThemeMode) => void) | null>(null);
  const resetCamRef = useRef<(() => void) | null>(null);

  const propsRef = useRef({ mode, step, qaSold, liveRun, chapter, themeMode });
  propsRef.current = { mode, step, qaSold, liveRun, chapter, themeMode };

  useEffect(() => {
    rebuildRef.current?.();
  }, [mode, step, qaSold, liveRun, chapter.id]);

  useEffect(() => {
    applyThemeRef.current?.(themeMode);
  }, [themeMode]);

  useEffect(() => {
    if (resetSignal > 0) resetCamRef.current?.();
  }, [resetSignal]);

  useEffect(() => {
    if (!webglOk) return;
    const el = containerRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(themeRefValue(propsRef.current.themeMode), 0.02);

    const width = el.clientWidth || window.innerWidth;
    const height = el.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 140);
    camera.position.set(0.2, 5.4, 9.6);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const pmrem = setupCinemaRenderer(renderer, scene);

    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    const skyDome = createSkyDome(propsRef.current.themeMode);
    scene.add(skyDome);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2.12;
    controls.minPolarAngle = 0.25;
    controls.minDistance = 4.8;
    controls.maxDistance = 19;
    controls.target.set(0, 0.9, 0.2);

    resetCamRef.current = () => {
      camera.position.set(0.2, 5.4, 9.6);
      controls.target.set(0, 0.9, 0.2);
    };

    const hemi = new THREE.HemisphereLight(0xffffff, 0xa8c8e8, 0.95);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff4e0, 1.5);
    sun.position.set(6, 12, 9);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0004;
    scene.add(sun);

    const rim = new THREE.DirectionalLight(0x74aeff, 0.5);
    rim.position.set(-8, 6, -9);
    scene.add(rim);

    // Sculpted Floating Diorama Studio Stage Plinth
    const plinthTop = new THREE.Mesh(
      new THREE.CylinderGeometry(6.4, 6.7, 0.42, 48),
      new THREE.MeshStandardMaterial({ color: 0xf8fbfe, roughness: 0.78 })
    );
    plinthTop.position.y = -0.21;
    plinthTop.receiveShadow = true;
    scene.add(plinthTop);

    const plinthBase = new THREE.Mesh(
      new THREE.CylinderGeometry(6.2, 5.4, 0.85, 48),
      new THREE.MeshStandardMaterial({ color: 0xbfd0df, roughness: 0.88 })
    );
    plinthBase.position.y = -0.82;
    scene.add(plinthBase);

    // Subtle striped bakery wall backdrop for Chapter 1!
    const backdropGroup = new THREE.Group();
    scene.add(backdropGroup);

    const dynamicGroup = new THREE.Group();
    scene.add(dynamicGroup);

    const robotRig = createRobotRig();
    robotRig.group.position.set(-3.7, 0, 1.9);
    robotRig.group.rotation.y = 0.6;
    scene.add(robotRig.group);

    let celebrateTimer = 0;

    const applyTheme = (m: WorldThemeMode) => {
      updateSkyDome(skyDome, m);
      const isNight = m === 'night';
      scene.fog = new THREE.FogExp2(isNight ? 0x101c36 : 0xe4eff9, 0.018);
      hemi.intensity = isNight ? 0.45 : 0.95;
      sun.intensity = isNight ? 0.5 : 1.5;
      scene.environmentIntensity = isNight ? 0.35 : 0.65;
    };
    applyThemeRef.current = applyTheme;
    applyTheme(propsRef.current.themeMode);

    const rebuildScene = () => {
      while (dynamicGroup.children.length) dynamicGroup.remove(dynamicGroup.children[0]);
      while (backdropGroup.children.length) backdropGroup.remove(backdropGroup.children[0]);

      const { mode: m, step: curStep, qaSold: sold, liveRun: run, chapter: ch } =
        propsRef.current;

      // Chapter 1 architectural bakery awning arch in background
      if (ch.id === 1) {
        const wall = new THREE.Mesh(
          new RoundedBoxGeometry(7.2, 2.8, 0.3, 3, 0.1),
          new THREE.MeshStandardMaterial({ color: 0xfff3e6, roughness: 0.85 })
        );
        wall.position.set(0, 1.4, -3.5);
        wall.receiveShadow = true;
        backdropGroup.add(wall);

        const awning = new THREE.Mesh(
          new RoundedBoxGeometry(7.4, 0.16, 1.1, 3, 0.05),
          new THREE.MeshStandardMaterial({
            map: getAwningTexture('#e85d2a'),
            roughness: 0.55,
          })
        );
        awning.position.set(0, 2.65, -2.9);
        awning.rotation.x = 0.25;
        awning.castShadow = true;
        backdropGroup.add(awning);
      }

      // Helper: Tactile wooden bakery counter tray with bump-mapped 3D Pineapple Buns
      const addBakeryTray = (x: number, z: number, count: number, hideAll = false) => {
        const tray = new THREE.Mesh(
          new RoundedBoxGeometry(2.9, 0.18, 1.85, 3, 0.06),
          new THREE.MeshStandardMaterial({ color: 0xd99b62, roughness: 0.65 })
        );
        tray.position.set(x, 0.09, z);
        tray.receiveShadow = true;
        tray.castShadow = true;
        dynamicGroup.add(tray);

        const clamped = Math.max(0, Math.min(6, Math.round(count)));
        for (let i = 0; i < 6; i++) {
          const bun = createPineappleBunMesh();
          const col = i % 3;
          const row = Math.floor(i / 3);
          bun.position.set(x - 0.86 + col * 0.86, 0.16, z - 0.42 + row * 0.84);
          if (i >= clamped || hideAll) {
            bun.scale.setScalar(0.001);
          }
          dynamicGroup.add(bun);
        }
      };

      // MODE 1: Bakery Step / Live Python Override
      if (m === 'bakery-step') {
        const liveVars = run?.ok && run.vars.length > 0 ? run.vars : null;

        if (liveVars) {
          const stockVar = liveVars.find((v) => v.name === 'stock');
          const countVar = liveVars.find((v) => v.name === 'count');
          const bunCount =
            typeof stockVar?.numericValue === 'number'
              ? stockVar.numericValue
              : typeof countVar?.numericValue === 'number'
              ? countVar.numericValue
              : 6;

          addBakeryTray(0, 2.1, bunCount, false);

          liveVars.slice(0, 4).forEach((v, idx) => {
            const zPos = -1.6 + idx * 1.15;
            const varBlock = new THREE.Mesh(
              new RoundedBoxGeometry(1.45, 0.7, 0.78, 4, 0.14),
              new THREE.MeshStandardMaterial({ color: 0x0c8c6c, roughness: 0.28 })
            );
            varBlock.position.set(-2.2, 0.44, zPos);
            varBlock.castShadow = true;
            dynamicGroup.add(varBlock);

            const vLabel = createTextSprite(v.name, {
              bg: '#e3f7f1',
              color: '#076b52',
              border: '#0c8c6c',
              fontSize: 32,
              scale: 1.05,
            });
            vLabel.position.set(-2.2, 1.32, zPos);
            dynamicGroup.add(vLabel);

            const valBlock = new THREE.Mesh(
              new RoundedBoxGeometry(1.55, 0.82, 0.82, 4, 0.14),
              new THREE.MeshStandardMaterial({ color: 0xe85d2a, roughness: 0.28 })
            );
            valBlock.position.set(2.2, 0.5, zPos);
            valBlock.castShadow = true;
            dynamicGroup.add(valBlock);

            const valLabel = createTextSprite(v.value, {
              bg: '#fff0e5',
              color: '#c24115',
              border: '#e85d2a',
              fontSize: 32,
              subtitle: v.pyType,
              scale: 1.15,
            });
            valLabel.position.set(2.2, 1.5, zPos);
            dynamicGroup.add(valLabel);

            dynamicGroup.add(
              createCurvedBeam(
                new THREE.Vector3(-1.38, 0.62, zPos),
                new THREE.Vector3(1.32, 0.62, zPos),
                0x10b981,
                0.72
              )
            );
          });
          celebrateTimer = 1.1;
          return;
        }

        const bunCount = curStep?.bunsOnTray ?? 6;
        const hideTray = curStep?.showPhoto === false;
        addBakeryTray(0, 2.1, bunCount, hideTray);

        const valPositions = new Map<string, THREE.Vector3>();
        const vals = curStep?.values ?? [];
        const vars = curStep?.vars ?? [];

        vals.forEach((val, i) => {
          const z = vals.length === 1 ? -0.4 : -1.55 + i * 1.48;
          const x = vars.length > 0 ? 2.2 : -1.4 + i * 1.95;
          const isDim = val.highlight === 'dim';
          const box = new THREE.Mesh(
            new RoundedBoxGeometry(1.45, 0.82, 0.84, 4, 0.14),
            new THREE.MeshStandardMaterial({
              color: isDim ? 0xcad6e2 : 0xe85d2a,
              roughness: 0.3,
              transparent: isDim,
              opacity: isDim ? 0.42 : 1,
            })
          );
          box.position.set(x, 0.5, z);
          box.castShadow = !isDim;
          dynamicGroup.add(box);
          valPositions.set(val.id, new THREE.Vector3(x - 0.82, 0.62, z));

          const label = createTextSprite(
            `${val.value}${val.unit ? ` ${val.unit}` : ''}`,
            {
              bg: isDim ? '#f5f8fb' : '#fff0e5',
              color: isDim ? '#64748b' : '#c24115',
              border: isDim ? '#94a3b8' : '#e85d2a',
              fontSize: 32,
              subtitle: val.pyType,
              scale: 1.15,
            }
          );
          label.position.set(x, 1.56, z);
          dynamicGroup.add(label);
        });

        vars.forEach((v, i) => {
          const z = vars.length === 1 ? -0.4 : -1.55 + i * 1.48;
          const isStale = v.highlight === 'stale';
          const block = new THREE.Mesh(
            new RoundedBoxGeometry(1.42, 0.7, 0.78, 4, 0.14),
            new THREE.MeshStandardMaterial({
              color: isStale ? 0xe85d2a : 0x0c8c6c,
              roughness: 0.28,
            })
          );
          block.position.set(-2.2, 0.44, z);
          block.castShadow = true;
          dynamicGroup.add(block);

          const label = createTextSprite(v.name, {
            bg: isStale ? '#fff0e5' : '#e3f7f1',
            color: isStale ? '#c24115' : '#076b52',
            border: isStale ? '#e85d2a' : '#0c8c6c',
            fontSize: 32,
            subtitle: v.badge,
            scale: 1.1,
          });
          label.position.set(-2.2, 1.45, z);
          dynamicGroup.add(label);

          const targetPos = valPositions.get(v.targetId);
          if (targetPos) {
            dynamicGroup.add(
              createCurvedBeam(
                new THREE.Vector3(-1.42, 0.62, z),
                targetPos,
                isStale ? 0xe85d2a : 0x10b981,
                0.76
              )
            );
          }
        });
        return;
      }

      // MODE 2: Episode 005 Dual-Counter AI QA Arena
      if (m === 'bakery-qa') {
        const realStock = 6 - sold;
        const realVal = realStock * 10;
        const candAVal = 6 * (10 - sold);
        const candBVal = 10 * (6 - sold);
        const caught = candAVal !== realVal;

        addBakeryTray(0, 2.05, realStock, false);
        const realLabel = createTextSprite(`真实盘子：${realVal} 元`, {
          bg: '#fff0e5',
          color: '#c24115',
          border: '#e85d2a',
          fontSize: 30,
          subtitle: `剩 ${realStock} 个 × 10 元`,
          scale: 1.25,
        });
        realLabel.position.set(0, 1.55, 2.05);
        dynamicGroup.add(realLabel);

        const counterA = new THREE.Mesh(
          new RoundedBoxGeometry(2.5, 1.45, 1.45, 4, 0.16),
          new THREE.MeshStandardMaterial({
            color: caught ? 0xc42828 : 0xf5a524,
            roughness: 0.35,
          })
        );
        counterA.position.set(-2.5, 0.72, -1.2);
        counterA.castShadow = true;
        dynamicGroup.add(counterA);

        const labelA = createTextSprite(`甲程序：${candAVal} 元`, {
          bg: caught ? '#feeceb' : '#fff7e6',
          color: caught ? '#c42828' : '#b45309',
          border: caught ? '#c42828' : '#f5a524',
          fontSize: 32,
          subtitle: caught ? '反例抓现形！' : '暂时蒙混过关',
          scale: 1.25,
        });
        labelA.position.set(-2.5, 2.35, -1.2);
        dynamicGroup.add(labelA);

        const counterB = new THREE.Mesh(
          new RoundedBoxGeometry(2.5, 1.45, 1.45, 4, 0.16),
          new THREE.MeshStandardMaterial({ color: 0x0c8c6c, roughness: 0.32 })
        );
        counterB.position.set(2.5, 0.72, -1.2);
        counterB.castShadow = true;
        dynamicGroup.add(counterB);

        const labelB = createTextSprite(`乙程序：${candBVal} 元`, {
          bg: '#e3f7f1',
          color: '#076b52',
          border: '#0c8c6c',
          fontSize: 32,
          subtitle: caught ? '验收通过 ✓' : '符合初始 60 元',
          scale: 1.25,
        });
        labelB.position.set(2.5, 2.35, -1.2);
        dynamicGroup.add(labelB);

        if (caught) celebrateTimer = 1.6;
        return;
      }

      // MODE 3: District Live 3D Stage (Ch02–19)
      const colorMap: Record<number, number> = {
        1: 0xec6838,
        2: 0x2f74e6,
        3: 0x119977,
        4: 0x6454eb,
      };
      const baseColor = colorMap[ch.stageId] ?? 0x2f74e6;

      if (ch.engine === 'loop-stepper') {
        const litCount = run?.ok
          ? Math.min(8, run.stdout.trim().split('\n').filter(Boolean).length)
          : 4;
        for (let i = 0; i < 8; i++) {
          const lx = -3.15 + i * 0.9;
          const pole = new THREE.Mesh(
            new THREE.CylinderGeometry(0.05, 0.06, 1.9, 10),
            new THREE.MeshStandardMaterial({ color: 0x1e3550, roughness: 0.4 })
          );
          pole.position.set(lx, 0.95, -1.2);
          pole.castShadow = true;
          dynamicGroup.add(pole);

          const isOn = i < litCount;
          const bulb = new THREE.Mesh(
            new THREE.SphereGeometry(0.2, 16, 16),
            new THREE.MeshStandardMaterial({
              color: isOn ? 0xffe484 : 0xcad6e2,
              emissive: isOn ? 0xffa800 : 0x000000,
              emissiveIntensity: 1.4,
              roughness: 0.2,
            })
          );
          bulb.position.set(lx, 1.98, -1.2);
          dynamicGroup.add(bulb);
        }
      } else {
        const landmark = new THREE.Mesh(
          new RoundedBoxGeometry(2.8, 1.65, 1.9, 4, 0.18),
          new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.35 })
        );
        landmark.position.set(0, 0.82, -1.4);
        landmark.castShadow = true;
        dynamicGroup.add(landmark);

        const roofLabel = createTextSprite(ch.zone, {
          bg: '#ffffff',
          color: '#132338',
          border: '#132338',
          fontSize: 30,
          subtitle: ch.workFile,
          scale: 1.25,
        });
        roofLabel.position.set(0, 2.5, -1.4);
        dynamicGroup.add(roofLabel);
      }

      const vars = run?.ok ? run.vars.slice(0, 4) : [];
      if (vars.length > 0) {
        vars.forEach((v, idx) => {
          const x = -2.4 + idx * 1.65;
          const cube = new THREE.Mesh(
            new RoundedBoxGeometry(1.15, 0.7, 0.84, 4, 0.14),
            new THREE.MeshStandardMaterial({ color: 0x0c8c6c, roughness: 0.3 })
          );
          cube.position.set(x, 0.38, 1.5);
          cube.castShadow = true;
          dynamicGroup.add(cube);

          const spr = createTextSprite(`${v.name} = ${v.value}`, {
            bg: '#e3f7f1',
            color: '#076b52',
            border: '#0c8c6c',
            fontSize: 28,
            subtitle: v.pyType,
            scale: 1.15,
          });
          spr.position.set(x, 1.38, 1.5);
          dynamicGroup.add(spr);
        });
        celebrateTimer = 1.0;
      }
    };

    rebuildRef.current = rebuildScene;
    rebuildScene();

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
    const animate = () => {
      animId = window.requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.getElapsedTime();

      if (celebrateTimer > 0) {
        celebrateTimer = Math.max(0, celebrateTimer - dt);
        robotRig.group.position.y = Math.abs(Math.sin(t * 11)) * 0.45;
        robotRig.leftArm.rotation.z = 0.7;
        robotRig.rightArm.rotation.z = -0.7;
      } else {
        robotRig.group.position.y = Math.sin(t * 2.4) * 0.04;
        robotRig.leftArm.rotation.z *= 0.85;
        robotRig.rightArm.rotation.z *= 0.85;
      }
      robotRig.head.rotation.y = Math.sin(t * 1.0) * 0.15;

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(animId);
      ro.disconnect();
      controls.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [webglOk]);

  if (!webglOk) return null;

  return (
    <div className="fullscreen-world3d">
      <div
        ref={containerRef}
        className="fullscreen-world3d__canvas"
        aria-label="全屏可拖拽旋转的 3D Python 教学世界"
      />
    </div>
  );
};

function themeRefValue(m: WorldThemeMode): number {
  return m === 'night' ? 0x101c36 : 0xe4eff9;
}
