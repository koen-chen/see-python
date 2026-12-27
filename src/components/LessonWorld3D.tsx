import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  CSS2DRenderer,
  CSS2DObject,
} from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import type { Chapter, GuidedStep, TextbookLesson, VisualStep } from '../types';
import type { PyRunResult } from '../lib/pyodideRunner';
import {
  createCurvedBeam,
  createPineappleBunMesh,
  createRobotRig,
  createSkyDome,
  getAwningTexture,
  hasWebGLSupport,
  setupCinemaRenderer,
  updateSkyDome,
  type WorldThemeMode,
} from '../lib/threeHelpers';

export type SpatialBoardMode = 'syntax' | 'mistakes' | 'practice';

export interface LessonWorld3DProps {
  mode: 'bakery-step' | 'bakery-qa' | 'district-live';
  step?: VisualStep;
  qaSold?: number;
  liveRun?: PyRunResult | null;
  chapter: Chapter;
  textbook?: TextbookLesson;
  curGuide?: GuidedStep;
  boardMode: SpatialBoardMode;
  boardOpen: boolean;
  themeMode: WorldThemeMode;
  resetSignal: number;
  rightPanelOpen: boolean;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function makeSpatialNode(html: string, className: string): CSS2DObject {
  const div = document.createElement('div');
  div.className = className;
  div.innerHTML = html;
  return new CSS2DObject(div);
}

export const LessonWorld3D: React.FC<LessonWorld3DProps> = ({
  mode,
  step,
  qaSold = 0,
  liveRun,
  chapter,
  textbook,
  curGuide,
  boardMode,
  boardOpen,
  themeMode,
  resetSignal,
  rightPanelOpen,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglOk] = useState(() => hasWebGLSupport());
  const rebuildRef = useRef<(() => void) | null>(null);
  const clearTipRef = useRef<(() => void) | null>(null);
  const applyThemeRef = useRef<((m: WorldThemeMode) => void) | null>(null);
  const resetCamRef = useRef<(() => void) | null>(null);

  const propsRef = useRef({
    mode,
    step,
    qaSold,
    liveRun,
    chapter,
    textbook,
    curGuide,
    boardMode,
    boardOpen,
    themeMode,
    rightPanelOpen,
  });
  propsRef.current = {
    mode,
    step,
    qaSold,
    liveRun,
    chapter,
    textbook,
    curGuide,
    boardMode,
    boardOpen,
    themeMode,
    rightPanelOpen,
  };

  useEffect(() => {
    clearTipRef.current?.();
    rebuildRef.current?.();
  }, [
    mode,
    step,
    qaSold,
    liveRun,
    chapter.id,
    curGuide?.id,
    boardMode,
    themeMode,
  ]);

  useEffect(() => {
    applyThemeRef.current?.(themeMode);
  }, [themeMode]);

  useEffect(() => {
    if (resetSignal > 0) resetCamRef.current?.();
  }, [resetSignal]);

  useEffect(() => {
    resetCamRef.current?.();
  }, [rightPanelOpen, boardOpen]);

  useEffect(() => {
    if (!webglOk) return;
    const el = containerRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(
      propsRef.current.themeMode === 'night' ? 0x101c36 : 0xe4eff9,
      0.017
    );

    const width = el.clientWidth || window.innerWidth;
    const height = el.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(39, width / height, 0.1, 140);

    const getCamOffsets = () => {
      const w = el.clientWidth || window.innerWidth;
      const h = el.clientHeight || window.innerHeight;
      const aspect = w / Math.max(1, h);
      const isNarrow = w < 1220;
      const camZ = isNarrow ? 14.6 : 12.6;
      const halfH = camZ * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const halfW = halfH * aspect;

      // Center the 3D diorama cleanly inside whichever viewport region is unobstructed!
      let shiftX = 0;
      if (w > 900) {
        const leftW = propsRef.current.boardOpen ? Math.min(460, w * 0.34) + 18 : 0;
        const rightW = propsRef.current.rightPanelOpen ? Math.min(380, w * 0.3) + 18 : 0;
        // Positive target shift moves 3D scene left; negative moves 3D scene right
        shiftX = ((rightW - leftW) / w) * halfW * 0.85;
      }
      return {
        pos: new THREE.Vector3(shiftX, isNarrow ? 4.9 : 4.55, camZ),
        target: new THREE.Vector3(shiftX, 1.15, -0.35),
      };
    };

    const initCam = getCamOffsets();
    camera.position.copy(initCam.pos);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const pmrem = setupCinemaRenderer(renderer, scene);

    // CSS2DRenderer layered seamlessly over WebGL for retina-sharp 3D-anchored Spatial Knowledge Cards!
    const labelRenderer = new CSS2DRenderer();
    labelRenderer.setSize(width, height);
    labelRenderer.domElement.className = 'spatial-css2d-layer';

    el.innerHTML = '';
    el.appendChild(renderer.domElement);
    el.appendChild(labelRenderer.domElement);

    const skyDome = createSkyDome(propsRef.current.themeMode);
    scene.add(skyDome);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2.08;
    controls.minPolarAngle = 0.25;
    controls.minDistance = 5.5;
    controls.maxDistance = 20;
    controls.target.copy(initCam.target);

    resetCamRef.current = () => {
      const next = getCamOffsets();
      camera.position.copy(next.pos);
      controls.target.copy(next.target);
    };

    const hemi = new THREE.HemisphereLight(0xffffff, 0xa8c8e8, 0.96);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff4e0, 1.55);
    sun.position.set(6, 12, 9);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0004;
    scene.add(sun);

    const rim = new THREE.DirectionalLight(0x74aeff, 0.55);
    rim.position.set(-8, 6, -9);
    scene.add(rim);

    // Sculpted Floating Diorama Studio Stage Plinth
    const plinthTop = new THREE.Mesh(
      new THREE.CylinderGeometry(6.6, 6.9, 0.42, 48),
      new THREE.MeshStandardMaterial({ color: 0xf8fbfe, roughness: 0.78 })
    );
    plinthTop.position.y = -0.21;
    plinthTop.receiveShadow = true;
    scene.add(plinthTop);

    const plinthBase = new THREE.Mesh(
      new THREE.CylinderGeometry(6.4, 5.5, 0.85, 48),
      new THREE.MeshStandardMaterial({ color: 0xbfd0df, roughness: 0.88 })
    );
    plinthBase.position.y = -0.82;
    scene.add(plinthBase);

    const backdropGroup = new THREE.Group();
    scene.add(backdropGroup);

    const dynamicGroup = new THREE.Group();
    scene.add(dynamicGroup);

    const robotRig = createRobotRig();
    robotRig.group.position.set(-3.15, 0, 1.55);
    robotRig.group.rotation.y = 0.72;
    robotRig.group.userData = {
      inspectTip: '嗨！点 3D 托盘、绿色变量块或橙色数值块，我会直接告诉你背后的 Python 语法！',
    };
    scene.add(robotRig.group);

    let celebrateTimer = 0;
    let clickedInspectTip: string | null = null;
    clearTipRef.current = () => {
      clickedInspectTip = null;
    };
    const interactiveObjects: THREE.Object3D[] = [robotRig.group];

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const onCanvasDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };
    const onCanvasUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveObjects, true);
      if (hits.length > 0) {
        let cur: THREE.Object3D | null = hits[0].object;
        while (cur && !cur.userData?.inspectTip) cur = cur.parent;
        if (cur?.userData?.inspectTip) {
          clickedInspectTip = String(cur.userData.inspectTip);
          celebrateTimer = 0.65;
          rebuildRef.current?.();
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onCanvasDown);
    renderer.domElement.addEventListener('pointerup', onCanvasUp);

    const applyTheme = (m: WorldThemeMode) => {
      updateSkyDome(skyDome, m);
      const isNight = m === 'night';
      scene.fog = new THREE.FogExp2(isNight ? 0x101c36 : 0xe4eff9, 0.017);
      hemi.intensity = isNight ? 0.48 : 0.96;
      sun.intensity = isNight ? 0.55 : 1.55;
      scene.environmentIntensity = isNight ? 0.35 : 0.65;
    };
    applyThemeRef.current = applyTheme;
    applyTheme(propsRef.current.themeMode);

    const clearGroupWithLabels = (g: THREE.Group) => {
      g.traverse((obj) => {
        if (obj instanceof CSS2DObject && obj.element.parentNode) {
          obj.element.parentNode.removeChild(obj.element);
        }
      });
      while (g.children.length) g.remove(g.children[0]);
    };

    const rebuildScene = () => {
      clearGroupWithLabels(dynamicGroup);
      clearGroupWithLabels(backdropGroup);
      interactiveObjects.length = 1; // keep robotRig.group at index 0

      const {
        mode: m,
        step: curStep,
        qaSold: sold,
        liveRun: run,
        chapter: ch,
        textbook: tb,
        curGuide,
        boardMode: bm,
      } = propsRef.current;

      // Architectural Backdrop Wall + Striped Awning (Ch01) or Landmark Frame
      if (ch.id === 1) {
        const wall = new THREE.Mesh(
          new RoundedBoxGeometry(7.6, 2.7, 0.28, 3, 0.1),
          new THREE.MeshStandardMaterial({ color: 0xfff3e6, roughness: 0.85 })
        );
        wall.position.set(0, 1.35, -3.45);
        wall.receiveShadow = true;
        backdropGroup.add(wall);

        const awning = new THREE.Mesh(
          new RoundedBoxGeometry(7.8, 0.16, 1.15, 3, 0.05),
          new THREE.MeshStandardMaterial({
            map: getAwningTexture('#e85d2a'),
            roughness: 0.55,
          })
        );
        awning.position.set(0, 2.55, -2.85);
        awning.rotation.x = 0.26;
        awning.castShadow = true;
        backdropGroup.add(awning);
      }

      // Robot Mentor Live Speech Bubble anchored right above the 3D Robot!
      let robotQuote =
        clickedInspectTip ??
        curGuide?.robotSay ??
        tb?.takeaway ??
        '点 3D 物体探索语法，或跟着 3D 语法板一步步学习！';
      if (!clickedInspectTip) {
        if (run?.ok) {
          robotQuote = '运行成功！你的 Python 代码正在实时驱动 3D 世界 ✨';
        } else if (bm === 'syntax' && curGuide) {
          robotQuote = curGuide.robotSay;
        } else if (m === 'bakery-step' && curStep) {
          robotQuote = curStep.caption;
        } else if (m === 'bakery-qa') {
          robotQuote =
            sold === 0
              ? '两座柜台现在都算 60 元，试着卖掉几个面包抓出漏洞！'
              : `反例生效！真实剩 ${(6 - sold) * 10} 元，左柜台甲露馅了！`;
        } else if (bm === 'mistakes' && tb?.mistakes[0]) {
          robotQuote = `避坑提醒：${tb.mistakes[0].title}`;
        }
      }

      const speechNode = makeSpatialNode(
        `<div class="robot-bubble__tag">机器人导师</div><div class="robot-bubble__text">${escapeHtml(robotQuote)}</div>`,
        'spatial-robot-bubble'
      );
      speechNode.position.set(-3.15, 2.05, 1.55);
      dynamicGroup.add(speechNode);

      // Helper: Tactile wooden bakery tray + bump-mapped 3D Pineapple Buns
      const addBakeryTray = (x: number, z: number, count: number, hideAll = false) => {
        const tray = new THREE.Mesh(
          new RoundedBoxGeometry(3.0, 0.18, 1.85, 3, 0.06),
          new THREE.MeshStandardMaterial({ color: 0xd99b62, roughness: 0.65 })
        );
        tray.position.set(x, 0.09, z);
        tray.receiveShadow = true;
        tray.castShadow = true;
        tray.userData = {
          inspectTip: `这是实物托盘（剩 ${Math.max(0, Math.min(6, Math.round(count)))} 个菠萝包）：Python 中用整数 int 记录数量，用字符串 str 记录 "菠萝包"！`,
        };
        interactiveObjects.push(tray);
        dynamicGroup.add(tray);

        const clamped = Math.max(0, Math.min(6, Math.round(count)));
        for (let i = 0; i < 6; i++) {
          const bun = createPineappleBunMesh();
          const col = i % 3;
          const row = Math.floor(i / 3);
          bun.position.set(x - 0.88 + col * 0.88, 0.16, z - 0.42 + row * 0.84);
          if (i >= clamped || hideAll) bun.scale.setScalar(0.001);
          dynamicGroup.add(bun);
        }

        const trayTag = makeSpatialNode(
          hideAll
            ? `<span>照片收起 · 靠 Python 数据记忆</span>`
            : `<span>柜台实物：<strong>${clamped}</strong> 个菠萝包</span>`,
          'spatial-chip spatial-chip--tray'
        );
        trayTag.position.set(x, 0.85, z + 0.95);
        dynamicGroup.add(trayTag);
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

          addBakeryTray(0, 2.0, bunCount, false);

          liveVars.slice(0, 4).forEach((v, idx) => {
            const zPos = -1.45 + idx * 1.05;
            const varBlock = new THREE.Mesh(
              new RoundedBoxGeometry(1.32, 0.64, 0.76, 4, 0.14),
              new THREE.MeshStandardMaterial({ color: 0x0c8c6c, roughness: 0.28 })
            );
            varBlock.position.set(-1.85, 0.4, zPos);
            varBlock.castShadow = true;
            varBlock.userData = {
              inspectTip: `你刚刚在代码里创建的变量「${v.name}」，当前正指向 ${v.value}（${v.pyType}）！`,
            };
            interactiveObjects.push(varBlock);
            dynamicGroup.add(varBlock);

            const vTag = makeSpatialNode(
              `<code>${escapeHtml(v.name)}</code><span>变量名</span>`,
              'spatial-chip spatial-chip--var'
            );
            vTag.position.set(-1.85, 1.12, zPos);
            dynamicGroup.add(vTag);

            const valBlock = new THREE.Mesh(
              new RoundedBoxGeometry(1.42, 0.74, 0.8, 4, 0.14),
              new THREE.MeshStandardMaterial({ color: 0xe85d2a, roughness: 0.28 })
            );
            valBlock.position.set(1.85, 0.45, zPos);
            valBlock.castShadow = true;
            valBlock.userData = {
              inspectTip: `这是 Python 实时算出的值 ${v.value}，数据类型为 ${v.pyType}！`,
            };
            interactiveObjects.push(valBlock);
            dynamicGroup.add(valBlock);

            const valTag = makeSpatialNode(
              `<code>${escapeHtml(v.value)}</code><span>${escapeHtml(v.pyType)}</span>`,
              'spatial-chip spatial-chip--val'
            );
            valTag.position.set(1.85, 1.2, zPos);
            dynamicGroup.add(valTag);

            dynamicGroup.add(
              createCurvedBeam(
                new THREE.Vector3(-1.12, 0.58, zPos),
                new THREE.Vector3(1.08, 0.58, zPos),
                0x10b981,
                0.7
              )
            );
          });
          celebrateTimer = 1.1;
          return;
        }

        const bunCount = curStep?.bunsOnTray ?? 6;
        const hideTray = curStep?.showPhoto === false;
        addBakeryTray(0, 2.0, bunCount, hideTray);

        const valPositions = new Map<string, THREE.Vector3>();
        const vals = curStep?.values ?? [];
        const vars = curStep?.vars ?? [];

        vals.forEach((val, i) => {
          const z = vals.length === 1 ? -0.35 : -1.45 + i * 1.4;
          const x = vars.length > 0 ? 1.85 : -1.25 + i * 1.65;
          const isDim = val.highlight === 'dim';
          const box = new THREE.Mesh(
            new RoundedBoxGeometry(1.36, 0.74, 0.8, 4, 0.14),
            new THREE.MeshStandardMaterial({
              color: isDim ? 0xcad6e2 : 0xe85d2a,
              roughness: 0.3,
              transparent: isDim,
              opacity: isDim ? 0.42 : 1,
            })
          );
          box.position.set(x, 0.46, z);
          box.castShadow = !isDim;
          box.userData = {
            inspectTip: `橙色方块是内存中的值 ${val.value}（类型：${val.pyType}）。用 type(${val.value}) 就能查出它的类型！`,
          };
          interactiveObjects.push(box);
          dynamicGroup.add(box);
          valPositions.set(val.id, new THREE.Vector3(x - 0.72, 0.58, z));

          const valTag = makeSpatialNode(
            `<code>${escapeHtml(val.value)}${val.unit ? ` ${escapeHtml(val.unit)}` : ''}</code><span>${escapeHtml(val.pyType)}${val.label ? ` · ${escapeHtml(val.label)}` : ''}</span>`,
            `spatial-chip spatial-chip--val ${isDim ? 'is-dim' : ''}`
          );
          valTag.position.set(x, 1.22, z);
          dynamicGroup.add(valTag);
        });

        vars.forEach((v, i) => {
          const z = vars.length === 1 ? -0.35 : -1.45 + i * 1.4;
          const isStale = v.highlight === 'stale';
          const block = new THREE.Mesh(
            new RoundedBoxGeometry(1.34, 0.64, 0.76, 4, 0.14),
            new THREE.MeshStandardMaterial({
              color: isStale ? 0xe85d2a : 0x0c8c6c,
              roughness: 0.28,
            })
          );
          block.position.set(-1.85, 0.4, z);
          block.castShadow = true;
          block.userData = {
            inspectTip: `绿色方块是变量名「${v.name}」：它像标签一样指向右边的值；命名不能以数字开头、严格区分大小写！`,
          };
          interactiveObjects.push(block);
          dynamicGroup.add(block);

          const vTag = makeSpatialNode(
            `<code>${escapeHtml(v.name)}</code><span>${escapeHtml(v.badge || '变量名')}</span>`,
            `spatial-chip ${isStale ? 'spatial-chip--warn' : 'spatial-chip--var'}`
          );
          vTag.position.set(-1.85, 1.14, z);
          dynamicGroup.add(vTag);

          const targetPos = valPositions.get(v.targetId);
          if (targetPos) {
            dynamicGroup.add(
              createCurvedBeam(
                new THREE.Vector3(-1.12, 0.58, z),
                targetPos,
                isStale ? 0xe85d2a : 0x10b981,
                0.72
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

        addBakeryTray(0, 2.0, realStock, false);

        const counterA = new THREE.Mesh(
          new RoundedBoxGeometry(2.5, 1.4, 1.45, 4, 0.16),
          new THREE.MeshStandardMaterial({
            color: caught ? 0xc42828 : 0xf5a524,
            roughness: 0.35,
          })
        );
        counterA.position.set(-2.45, 0.7, -1.1);
        counterA.castShadow = true;
        dynamicGroup.add(counterA);

        const tagA = makeSpatialNode(
          `<code>甲：${candAVal} 元</code><span>${caught ? '❌ 反例抓现形（写反初值）' : 'price=6, stock=10'}</span>`,
          `spatial-chip ${caught ? 'spatial-chip--danger' : 'spatial-chip--warn'}`
        );
        tagA.position.set(-2.45, 1.95, -1.1);
        dynamicGroup.add(tagA);

        const counterB = new THREE.Mesh(
          new RoundedBoxGeometry(2.5, 1.4, 1.45, 4, 0.16),
          new THREE.MeshStandardMaterial({ color: 0x0c8c6c, roughness: 0.32 })
        );
        counterB.position.set(2.45, 0.7, -1.1);
        counterB.castShadow = true;
        dynamicGroup.add(counterB);

        const tagB = makeSpatialNode(
          `<code>乙：${candBVal} 元</code><span>${caught ? '✅ 通过反例验收' : 'price=10, stock=6'}</span>`,
          'spatial-chip spatial-chip--var'
        );
        tagB.position.set(2.45, 1.95, -1.1);
        dynamicGroup.add(tagB);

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
            new THREE.CylinderGeometry(0.05, 0.06, 1.85, 10),
            new THREE.MeshStandardMaterial({ color: 0x1e3550, roughness: 0.4 })
          );
          pole.position.set(lx, 0.92, -1.1);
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
          bulb.position.set(lx, 1.95, -1.1);
          dynamicGroup.add(bulb);
        }
      } else {
        const landmark = new THREE.Mesh(
          new RoundedBoxGeometry(2.8, 1.55, 1.8, 4, 0.18),
          new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.35 })
        );
        landmark.position.set(0, 0.78, -1.35);
        landmark.castShadow = true;
        dynamicGroup.add(landmark);

        const lmTag = makeSpatialNode(
          `<code>${escapeHtml(ch.zone)}</code><span>${escapeHtml(ch.workFile)}</span>`,
          'spatial-chip spatial-chip--tray'
        );
        lmTag.position.set(0, 2.0, -1.35);
        dynamicGroup.add(lmTag);
      }

      const vars = run?.ok ? run.vars.slice(0, 4) : [];
      if (vars.length > 0) {
        vars.forEach((v, idx) => {
          const x = -2.4 + idx * 1.65;
          const cube = new THREE.Mesh(
            new RoundedBoxGeometry(1.15, 0.68, 0.82, 4, 0.14),
            new THREE.MeshStandardMaterial({ color: 0x0c8c6c, roughness: 0.3 })
          );
          cube.position.set(x, 0.36, 1.55);
          cube.castShadow = true;
          cube.userData = {
            inspectTip: `实时变量 ${v.name} = ${v.value}（类型：${v.pyType}）。试着改写右侧代码再点运行！`,
          };
          interactiveObjects.push(cube);
          dynamicGroup.add(cube);

          const vNode = makeSpatialNode(
            `<code>${escapeHtml(v.name)} = ${escapeHtml(v.value)}</code><span>${escapeHtml(v.pyType)}</span>`,
            'spatial-chip spatial-chip--var'
          );
          vNode.position.set(x, 1.18, 1.55);
          dynamicGroup.add(vNode);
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
        labelRenderer.setSize(nw, nh);
        resetCamRef.current?.();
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
      labelRenderer.render(scene, camera);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(animId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onCanvasDown);
      renderer.domElement.removeEventListener('pointerup', onCanvasUp);
      clearGroupWithLabels(dynamicGroup);
      clearGroupWithLabels(backdropGroup);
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
        aria-label="融合 3D 空间教学黑板与实时模型的互动教室"
      />
    </div>
  );
};
