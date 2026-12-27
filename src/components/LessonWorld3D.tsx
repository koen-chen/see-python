import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RotateCcw } from 'lucide-react';
import type { Chapter, VisualStep } from '../types';
import type { PyRunResult } from '../lib/pyodideRunner';
import {
  createCurvedBeam,
  createPineappleBunMesh,
  createRobotMesh,
  createTextSprite,
  hasWebGLSupport,
} from '../lib/threeHelpers';

export interface World3DState {
  mode: 'bakery-step' | 'bakery-qa' | 'district-live';
  step?: VisualStep;
  qaSold?: number;
  liveRun?: PyRunResult | null;
  chapter: Chapter;
}

export const LessonWorld3D: React.FC<World3DState> = ({
  mode,
  step,
  qaSold = 0,
  liveRun,
  chapter,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglOk] = useState(() => hasWebGLSupport());
  const rebuildRef = useRef<(() => void) | null>(null);
  const resetCamRef = useRef<(() => void) | null>(null);

  const propsRef = useRef({ mode, step, qaSold, liveRun, chapter });
  propsRef.current = { mode, step, qaSold, liveRun, chapter };

  useEffect(() => {
    rebuildRef.current?.();
  }, [mode, step, qaSold, liveRun, chapter.id]);

  useEffect(() => {
    if (!webglOk) return;
    const el = containerRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf0f5fa);

    const width = el.clientWidth || 680;
    const height = el.clientHeight || 360;
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 80);
    camera.position.set(0, 5.2, 8.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2.15;
    controls.minDistance = 4.5;
    controls.maxDistance = 16;
    controls.target.set(0, 0.9, 0);

    resetCamRef.current = () => {
      camera.position.set(0, 5.2, 8.6);
      controls.target.set(0, 0.9, 0);
    };

    const hemi = new THREE.HemisphereLight(0xffffff, 0xcadbed, 1.0);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff7ea, 1.3);
    sun.position.set(5, 10, 7);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    scene.add(sun);

    // Architectural studio floor plinth
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(5.8, 6.1, 0.35, 36),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 })
    );
    floor.position.y = -0.18;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(18, 18, 0xc8d8e6, 0xe1ebf3);
    grid.position.y = -0.36;
    scene.add(grid);

    const dynamicGroup = new THREE.Group();
    scene.add(dynamicGroup);

    const robot = createRobotMesh();
    robot.position.set(-3.6, 0, 1.5);
    robot.rotation.y = 0.65;
    scene.add(robot);

    let celebrateTimer = 0;

    const rebuildScene = () => {
      while (dynamicGroup.children.length) {
        dynamicGroup.remove(dynamicGroup.children[0]);
      }

      const { mode: m, step: curStep, qaSold: sold, liveRun: run, chapter: ch } =
        propsRef.current;

      // Helper: build a 3D wooden bakery tray with N pineapple buns
      const addBakeryTray = (x: number, z: number, count: number, dimAll = false) => {
        const tray = new THREE.Mesh(
          new THREE.BoxGeometry(2.7, 0.14, 1.7),
          new THREE.MeshStandardMaterial({ color: 0xd99b66, roughness: 0.75 })
        );
        tray.position.set(x, 0.08, z);
        tray.receiveShadow = true;
        tray.castShadow = true;
        dynamicGroup.add(tray);

        const clamped = Math.max(0, Math.min(6, Math.round(count)));
        for (let i = 0; i < 6; i++) {
          const bun = createPineappleBunMesh();
          const col = i % 3;
          const row = Math.floor(i / 3);
          bun.position.set(x - 0.82 + col * 0.82, 0.14, z - 0.4 + row * 0.8);
          if (i >= clamped || dimAll) {
            bun.scale.setScalar(0.001);
          }
          dynamicGroup.add(bun);
        }
      };

      // MODE 1: Live Python Run overrides Bakery Step when user runs their own code!
      if (m === 'bakery-step') {
        const liveVars = run?.ok && run.vars.length > 0 ? run.vars : null;

        if (liveVars) {
          // Real Python code drives the 3D Bakery!
          const stockVar = liveVars.find((v) => v.name === 'stock');
          const countVar = liveVars.find((v) => v.name === 'count');
          const bunCount =
            typeof stockVar?.numericValue === 'number'
              ? stockVar.numericValue
              : typeof countVar?.numericValue === 'number'
              ? countVar.numericValue
              : 6;

          addBakeryTray(0, 1.85, bunCount, false);

          const liveBadge = createTextSprite('你的 Python 代码正在驱动 3D 场景', {
            bg: '#e3f7f1',
            color: '#076b52',
            border: '#0c8c6c',
            fontSize: 28,
            scale: 1.4,
          });
          liveBadge.position.set(0, 3.15, -1.2);
          dynamicGroup.add(liveBadge);

          liveVars.slice(0, 4).forEach((v, idx) => {
            const zPos = -1.6 + idx * 1.1;
            const varBlock = new THREE.Mesh(
              new THREE.BoxGeometry(1.4, 0.65, 0.72),
              new THREE.MeshStandardMaterial({ color: 0x0c8c6c, roughness: 0.35 })
            );
            varBlock.position.set(-2.1, 0.42, zPos);
            varBlock.castShadow = true;
            dynamicGroup.add(varBlock);

            const vLabel = createTextSprite(v.name, {
              bg: '#e3f7f1',
              color: '#076b52',
              border: '#0c8c6c',
              fontSize: 32,
              scale: 1.05,
            });
            vLabel.position.set(-2.1, 1.28, zPos);
            dynamicGroup.add(vLabel);

            const valBlock = new THREE.Mesh(
              new THREE.BoxGeometry(1.5, 0.75, 0.75),
              new THREE.MeshStandardMaterial({ color: 0xe85d2a, roughness: 0.35 })
            );
            valBlock.position.set(2.1, 0.48, zPos);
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
            valLabel.position.set(2.1, 1.45, zPos);
            dynamicGroup.add(valLabel);

            const beam = createCurvedBeam(
              new THREE.Vector3(-1.3, 0.55, zPos),
              new THREE.Vector3(1.25, 0.55, zPos),
              0x0c8c6c,
              0.65
            );
            dynamicGroup.add(beam);
          });
          celebrateTimer = 1.0;
          return;
        }

        // Step-by-step animated 3D Bakery state
        const bunCount = curStep?.bunsOnTray ?? 6;
        const hideTray = curStep?.showPhoto === false;
        addBakeryTray(0, 1.9, bunCount, hideTray);

        const valPositions = new Map<string, THREE.Vector3>();
        const vals = curStep?.values ?? [];
        const vars = curStep?.vars ?? [];

        vals.forEach((val, i) => {
          const z = vals.length === 1 ? -0.4 : -1.5 + i * 1.45;
          const x = vars.length > 0 ? 2.15 : -1.4 + i * 1.9;
          const isDim = val.highlight === 'dim';
          const box = new THREE.Mesh(
            new THREE.BoxGeometry(1.35, 0.78, 0.8),
            new THREE.MeshStandardMaterial({
              color: isDim ? 0xcad6e2 : 0xe85d2a,
              roughness: 0.4,
              transparent: isDim,
              opacity: isDim ? 0.45 : 1,
            })
          );
          box.position.set(x, 0.48, z);
          box.castShadow = !isDim;
          dynamicGroup.add(box);
          valPositions.set(val.id, new THREE.Vector3(x - 0.75, 0.58, z));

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
          label.position.set(x, 1.5, z);
          dynamicGroup.add(label);
        });

        vars.forEach((v, i) => {
          const z = vars.length === 1 ? -0.4 : -1.5 + i * 1.45;
          const isStale = v.highlight === 'stale';
          const block = new THREE.Mesh(
            new THREE.BoxGeometry(1.35, 0.65, 0.74),
            new THREE.MeshStandardMaterial({
              color: isStale ? 0xe85d2a : 0x0c8c6c,
              roughness: 0.35,
            })
          );
          block.position.set(-2.15, 0.42, z);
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
          label.position.set(-2.15, 1.4, z);
          dynamicGroup.add(label);

          const targetPos = valPositions.get(v.targetId);
          if (targetPos) {
            const beam = createCurvedBeam(
              new THREE.Vector3(-1.42, 0.58, z),
              targetPos,
              isStale ? 0xe85d2a : 0x0c8c6c,
              0.72
            );
            dynamicGroup.add(beam);
          }
        });
        return;
      }

      // MODE 2: Episode 005 — 3D Dual-Counter AI QA Arena!
      if (m === 'bakery-qa') {
        const realStock = 6 - sold;
        const realVal = realStock * 10;
        const candAVal = 6 * (10 - sold);
        const candBVal = 10 * (6 - sold);
        const caught = candAVal !== realVal;

        // Center front reality tray
        addBakeryTray(0, 1.9, realStock, false);
        const realLabel = createTextSprite(`真实盘子：${realVal} 元`, {
          bg: '#fff0e5',
          color: '#c24115',
          border: '#e85d2a',
          fontSize: 30,
          subtitle: `剩 ${realStock} 个 × 10 元`,
          scale: 1.25,
        });
        realLabel.position.set(0, 1.55, 1.9);
        dynamicGroup.add(realLabel);

        // Left Counter A (Buggy)
        const counterA = new THREE.Mesh(
          new THREE.BoxGeometry(2.4, 1.35, 1.4),
          new THREE.MeshStandardMaterial({
            color: caught ? 0xc42828 : 0xf5a524,
            roughness: 0.45,
          })
        );
        counterA.position.set(-2.45, 0.68, -1.1);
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
        labelA.position.set(-2.45, 2.25, -1.1);
        dynamicGroup.add(labelA);

        // Right Counter B (Correct)
        const counterB = new THREE.Mesh(
          new THREE.BoxGeometry(2.4, 1.35, 1.4),
          new THREE.MeshStandardMaterial({
            color: 0x0c8c6c,
            roughness: 0.4,
          })
        );
        counterB.position.set(2.45, 0.68, -1.1);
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
        labelB.position.set(2.45, 2.25, -1.1);
        dynamicGroup.add(labelB);

        if (caught) celebrateTimer = 1.6;
        return;
      }

      // MODE 3: Ch02–Ch19 — 3D District Diorama + Live Python Variable Holograms!
      const colorMap: Record<number, number> = {
        1: 0xe85d2a,
        2: 0x276be0,
        3: 0x0c8c6c,
        4: 0x5b4be7,
      };
      const baseColor = colorMap[ch.stageId] ?? 0x276be0;

      if (ch.engine === 'loop-stepper') {
        // 3D Streetlight Row! Lights up according to stdout line count when user runs Python!
        const litCount = run?.ok
          ? Math.min(8, run.stdout.trim().split('\n').filter(Boolean).length)
          : 4;
        for (let i = 0; i < 8; i++) {
          const lx = -3.15 + i * 0.9;
          const pole = new THREE.Mesh(
            new THREE.CylinderGeometry(0.05, 0.06, 1.8, 8),
            new THREE.MeshStandardMaterial({ color: 0x132338 })
          );
          pole.position.set(lx, 0.9, -1.1);
          dynamicGroup.add(pole);

          const isOn = i < litCount;
          const bulb = new THREE.Mesh(
            new THREE.SphereGeometry(0.18, 12, 12),
            new THREE.MeshStandardMaterial({
              color: isOn ? 0xffe066 : 0xcad6e2,
              emissive: isOn ? 0xf5a524 : 0x000000,
              emissiveIntensity: 0.9,
            })
          );
          bulb.position.set(lx, 1.88, -1.1);
          dynamicGroup.add(bulb);
        }
      } else {
        // District landmark centerpiece block
        const landmark = new THREE.Mesh(
          new THREE.BoxGeometry(2.6, 1.5, 1.8),
          new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.45 })
        );
        landmark.position.set(0, 0.75, -1.35);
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
        roofLabel.position.set(0, 2.35, -1.35);
        dynamicGroup.add(roofLabel);
      }

      // Live Python Variable Cubes from real Pyodide execution
      const vars = run?.ok ? run.vars.slice(0, 4) : [];
      if (vars.length > 0) {
        vars.forEach((v, idx) => {
          const x = -2.4 + idx * 1.65;
          const cube = new THREE.Mesh(
            new THREE.BoxGeometry(1.1, 0.65, 0.8),
            new THREE.MeshStandardMaterial({ color: 0x0c8c6c, roughness: 0.35 })
          );
          cube.position.set(x, 0.35, 1.4);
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
          spr.position.set(x, 1.28, 1.4);
          dynamicGroup.add(spr);
        });
        celebrateTimer = 1.0;
      } else {
        const promptSprite = createTextSprite('点击下方「运行代码」让 3D 场景实时响应', {
          bg: '#ffffff',
          color: '#132338',
          border: '#276be0',
          fontSize: 28,
          scale: 1.35,
        });
        promptSprite.position.set(0, 1.05, 1.5);
        dynamicGroup.add(promptSprite);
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
      const dt = clock.getDelta();
      const t = clock.getElapsedTime();

      if (celebrateTimer > 0) {
        celebrateTimer = Math.max(0, celebrateTimer - dt);
        robot.position.y = Math.abs(Math.sin(t * 11)) * 0.45;
      } else {
        robot.position.y = Math.sin(t * 2.5) * 0.04;
      }
      robot.rotation.y = 0.65 + Math.sin(t * 1.1) * 0.16;

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(animId);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
    };
  }, [webglOk]);

  if (!webglOk) return null;

  return (
    <div className="lesson-world3d-wrap">
      <div
        ref={containerRef}
        className="lesson-world3d-canvas"
        aria-label="可拖拽旋转的 3D Python 教学互动世界"
      />
      <div className="world3d-hud-bottom">
        <span className="world3d-hint">
          可拖拽旋转 3D 场景 · 运行你的 Python 代码可实时改变画面
        </span>
        <button
          type="button"
          className="hud-reset-btn"
          onClick={() => resetCamRef.current?.()}
        >
          <RotateCcw size={13} aria-hidden="true" />
          复位视角
        </button>
      </div>
    </div>
  );
};
