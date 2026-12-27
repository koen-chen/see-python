import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  CSS2DRenderer,
  CSS2DObject,
} from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import type { Chapter, Episode, GuidedStep, TextbookLesson, VisualStep } from '../types';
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
  episode: Episode;
  textbook?: TextbookLesson;
  guidedSteps: GuidedStep[];
  guideStepIdx: number;
  quizChoiceId: string | null;
  hasNextEpisode: boolean;
  boardMode: SpatialBoardMode;
  passedExercises: string[];
  themeMode: WorldThemeMode;
  resetSignal: number;
  rightPanelOpen: boolean;
  onSelectGuideStep: (idx: number) => void;
  onTriggerStepDemo: (idx: number) => void;
  onPickQuizOption: (optionId: string, isCorrect: boolean, feedback: string) => void;
  onFinishAndNext: () => void;
  onLoadCode: (code: string) => void;
  onOpenFullSheet: () => void;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function inlineMdToHtml(s: string): string {
  return escapeHtml(s)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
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
  episode,
  textbook,
  guidedSteps,
  guideStepIdx,
  quizChoiceId,
  hasNextEpisode,
  boardMode,
  passedExercises,
  themeMode,
  resetSignal,
  rightPanelOpen,
  onSelectGuideStep,
  onTriggerStepDemo,
  onPickQuizOption,
  onFinishAndNext,
  onLoadCode,
  onOpenFullSheet,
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
    episode,
    textbook,
    guidedSteps,
    guideStepIdx,
    quizChoiceId,
    hasNextEpisode,
    boardMode,
    passedExercises,
    themeMode,
    rightPanelOpen,
    onSelectGuideStep,
    onTriggerStepDemo,
    onPickQuizOption,
    onFinishAndNext,
    onLoadCode,
    onOpenFullSheet,
  });
  propsRef.current = {
    mode,
    step,
    qaSold,
    liveRun,
    chapter,
    episode,
    textbook,
    guidedSteps,
    guideStepIdx,
    quizChoiceId,
    hasNextEpisode,
    boardMode,
    passedExercises,
    themeMode,
    rightPanelOpen,
    onSelectGuideStep,
    onTriggerStepDemo,
    onPickQuizOption,
    onFinishAndNext,
    onLoadCode,
    onOpenFullSheet,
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
    episode.id,
    guideStepIdx,
    quizChoiceId,
    boardMode,
    passedExercises,
    themeMode,
    rightPanelOpen,
  ]);

  useEffect(() => {
    applyThemeRef.current?.(themeMode);
  }, [themeMode]);

  useEffect(() => {
    if (resetSignal > 0) resetCamRef.current?.();
  }, [resetSignal]);

  useEffect(() => {
    resetCamRef.current?.();
  }, [rightPanelOpen]);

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
      const camZ = isNarrow ? 15.8 : 13.8;
      let shiftX = 0;
      if (propsRef.current.rightPanelOpen && w > 900) {
        const drawerW = Math.min(380, w * 0.35) + 18;
        const halfH = camZ * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        const halfW = halfH * aspect;
        shiftX = (drawerW / w) * halfW * 0.96;
      }
      return {
        pos: new THREE.Vector3(shiftX, isNarrow ? 5.6 : 5.15, camZ),
        target: new THREE.Vector3(shiftX, 1.95, -0.45),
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

    const buildSpatialKnowledgeBoard = () => {
      const {
        episode: ep,
        textbook: tb,
        guidedSteps: gSteps,
        guideStepIdx: gIdx,
        quizChoiceId: qChoice,
        hasNextEpisode: hasNext,
        boardMode: bm,
        passedExercises: passed,
        rightPanelOpen: panelOpen,
        onSelectGuideStep: selectGStep,
        onTriggerStepDemo: triggerDemo,
        onPickQuizOption: pickQuiz,
        onFinishAndNext: finishNext,
        onLoadCode: loadCode,
        onOpenFullSheet: openSheet,
      } = propsRef.current;

      const curGuide = gSteps[gIdx] ?? gSteps[0];
      const totalG = gSteps.length;

      const boardDiv = document.createElement('div');
      boardDiv.className = `spatial-board ${panelOpen ? 'is-compact' : 'is-wide'}`;

      const headerHtml = `
        <div class="spatial-board__head">
          <span class="spatial-board__ep">${escapeHtml(ep.code)}</span>
          <strong>${escapeHtml(ep.title)}</strong>
          <button type="button" class="spatial-mini-btn" data-action="full">完整讲义 ↗</button>
        </div>
      `;

      let bodyHtml = '';
      if (bm === 'syntax' && curGuide) {
        const stepperHtml = `
          <div class="spatial-stepper" role="tablist" aria-label="循序渐进学习步骤">
            ${gSteps
              .map((gs, i) => {
                const stateCls =
                  i === gIdx ? 'is-current' : i < gIdx ? 'is-done' : '';
                return `<button type="button" class="spatial-step-pill ${stateCls}" data-step-idx="${i}" title="${escapeHtml(gs.badge)}">
                  <span class="spatial-step-dot">${i < gIdx ? '✓' : i + 1}</span>
                  <span>${i + 1}/${totalG}</span>
                </button>`;
              })
              .join('')}
            <span class="spatial-step-badge">${escapeHtml(curGuide.badge)}</span>
          </div>
        `;

        const syntaxHtml = curGuide.syntax
          ? `<div class="spatial-syntax-row">
              <code>${escapeHtml(curGuide.syntax.code)}</code>
              <span>${escapeHtml(curGuide.syntax.meaning)}</span>
            </div>`
          : '';

        const codePreviewHtml = curGuide.codePreview
          ? `<div class="spatial-code-preview">
              <pre><code>${escapeHtml(curGuide.codePreview.code)}</code></pre>
              ${
                curGuide.codePreview.output
                  ? `<div class="spatial-code-out">输出：<code>${escapeHtml(curGuide.codePreview.output)}</code></div>`
                  : ''
              }
            </div>`
          : '';

        const compareHtml = curGuide.miniCompare
          ? `<div class="spatial-mistake__cols">
              <div class="sm-wrong">${escapeHtml(curGuide.miniCompare.wrong)}</div>
              <div class="sm-right">${escapeHtml(curGuide.miniCompare.right)}</div>
            </div>`
          : '';

        let quizHtml = '';
        if (curGuide.quickQuiz) {
          const pickedOpt = curGuide.quickQuiz.options.find((o) => o.id === qChoice);
          quizHtml = `
            <div class="spatial-quiz">
              <div class="spatial-quiz__prompt">${escapeHtml(curGuide.quickQuiz.prompt)}</div>
              <div class="spatial-quiz__opts">
                ${curGuide.quickQuiz.options
                  .map((o) => {
                    const cls =
                      qChoice === o.id
                        ? o.isCorrect
                          ? 'is-correct'
                          : 'is-wrong'
                        : '';
                    return `<button type="button" class="spatial-quiz-btn ${cls}" data-quiz-id="${escapeHtml(o.id)}">${escapeHtml(o.label)}</button>`;
                  })
                  .join('')}
              </div>
              ${
                pickedOpt
                  ? `<div class="spatial-quiz__fb ${pickedOpt.isCorrect ? 'is-ok' : 'is-err'}">${escapeHtml(pickedOpt.feedback)}</div>`
                  : ''
              }
            </div>
          `;
        }

        const actionsHtml =
          curGuide.demoLabel || curGuide.actionCode
            ? `<div class="spatial-step-actions">
                ${
                  curGuide.demoLabel
                    ? `<button type="button" class="spatial-demo-btn" data-action="demo">${escapeHtml(curGuide.demoLabel)}</button>`
                    : ''
                }
                ${
                  curGuide.actionCode
                    ? `<button type="button" class="spatial-aux-btn" data-action="aux-code">⌨️ 用代码台实操（选做）</button>`
                    : ''
                }
              </div>`
            : '';

        const isLast = gIdx >= totalG - 1;
        const footHtml = `
          <div class="spatial-board__foot">
            <button type="button" class="spatial-mini-btn" data-action="prev-step" ${gIdx === 0 ? 'disabled' : ''}>← 上一步</button>
            ${
              isLast
                ? `<button type="button" class="spatial-next-btn is-finish" data-action="finish-next">${
                    hasNext ? '✓ 掌握本节 · 前往下一节 →' : '✓ 标记掌握本节'
                  }</button>`
                : `<button type="button" class="spatial-next-btn" data-action="next-step">下一步（${gIdx + 2}/${totalG}）→</button>`
            }
          </div>
        `;

        bodyHtml = `
          ${stepperHtml}
          <div class="spatial-step-title">${escapeHtml(curGuide.title)}</div>
          <p class="spatial-board__desc">${inlineMdToHtml(curGuide.explain)}</p>
          ${syntaxHtml}
          ${codePreviewHtml}
          ${compareHtml}
          ${quizHtml}
          ${actionsHtml}
          ${footHtml}
        `;
      } else if (tb) {
        if (bm === 'mistakes') {
          bodyHtml = tb.mistakes
            .slice(0, 2)
            .map(
              (m) => `
              <div class="spatial-mistake">
                <div class="spatial-mistake__title">${escapeHtml(m.title)}</div>
                <div class="spatial-mistake__cols">
                  <div class="sm-wrong">❌ <code>${escapeHtml(m.wrongCode.split('\n')[0])}</code></div>
                  <div class="sm-right">✅ <code>${escapeHtml(m.rightCode.split('\n')[0])}</code></div>
                </div>
                <div class="spatial-mistake__why">${escapeHtml(m.reason)}</div>
              </div>`
            )
            .join('');
        } else {
          const ex = tb.exercises[0];
          const isPassed = ex && passed.includes(ex.id);
          bodyHtml = ex
            ? `
            <div class="spatial-exercise ${isPassed ? 'is-passed' : ''}">
              <div class="spatial-exercise__head">
                <strong>${escapeHtml(ex.title)}</strong>
                ${isPassed ? '<span class="sp-pass">✓ 验收通过</span>' : '<span class="sp-todo">选做 · 代码台实操</span>'}
              </div>
              <p class="spatial-board__desc">${inlineMdToHtml(ex.goal)}</p>
              <div class="spatial-exercise__foot">
                <button type="button" class="spatial-cta-btn" data-action="starter">打开代码台填入模板 ▶</button>
                <button type="button" class="spatial-mini-btn" data-action="solution">看参考答案</button>
              </div>
            </div>`
            : '';
        }
      } else {
        // Structured mistakes / practice modes for Ch02–Ch19!
        if (bm === 'mistakes') {
          bodyHtml = `
            <div class="spatial-mistake">
              <div class="spatial-mistake__title">本节避坑边界与验收核对</div>
              <div class="spatial-mistake__why">${inlineMdToHtml(
                ep.review.boundary || '注意核对数据类型与边界条件，避免隐式类型转换或越界报错。'
              )}</div>
              ${
                ep.review.output
                  ? `<div class="spatial-takeaway">预期输出：${inlineMdToHtml(ep.review.output)}</div>`
                  : ''
              }
            </div>
          `;
        } else {
          const step0 = ep.practiceSteps[0];
          const step1 = ep.practiceSteps[1];
          bodyHtml = `
            <div class="spatial-exercise">
              <div class="spatial-exercise__head"><strong>代码台选做实操</strong></div>
              <p class="spatial-board__desc">1. ${escapeHtml(step0?.title ?? '运行示例')}<br/>2. ${escapeHtml(step1?.title ?? '修改参数验证')}</p>
              <div class="spatial-exercise__foot">
                <button type="button" class="spatial-cta-btn" data-action="legacy-practice">打开代码台载入练习 ▶</button>
              </div>
            </div>
          `;
        }
      }

      boardDiv.innerHTML = headerHtml + `<div class="spatial-board__body">${bodyHtml}</div>`;

      // Bind interactive button clicks right inside the 3D Spatial Board!
      boardDiv.addEventListener('pointerdown', (e) => e.stopPropagation());
      boardDiv.addEventListener('click', (e) => {
        const btn = (e.target as HTMLElement).closest('button');
        if (!btn) return;
        if (btn.dataset.stepIdx !== undefined) {
          selectGStep(Number(btn.dataset.stepIdx));
          return;
        }
        if (btn.dataset.quizId && curGuide?.quickQuiz) {
          const opt = curGuide.quickQuiz.options.find((o) => o.id === btn.dataset.quizId);
          if (opt) {
            if (opt.isCorrect) celebrateTimer = 1.3;
            pickQuiz(opt.id, opt.isCorrect, opt.feedback);
          }
          return;
        }
        const action = btn.dataset.action;
        if (action === 'full') openSheet();
        if (action === 'demo') {
          celebrateTimer = 0.7;
          triggerDemo(gIdx);
        }
        if (action === 'aux-code' && curGuide?.actionCode) loadCode(curGuide.actionCode);
        if (action === 'prev-step' && gIdx > 0) selectGStep(gIdx - 1);
        if (action === 'next-step' && gIdx + 1 < totalG) selectGStep(gIdx + 1);
        if (action === 'finish-next') finishNext();
        if (action === 'starter' && tb?.exercises[0]) loadCode(tb.exercises[0].starterCode);
        if (action === 'solution' && tb?.exercises[0]) loadCode(tb.exercises[0].solutionCode);
        if (action === 'legacy-practice') {
          const code =
            ep.practiceSteps[1]?.code || ep.codeBlocks[1]?.code || ep.codeBlocks[0]?.code;
          if (code) loadCode(code);
        }
      });

      const obj = new CSS2DObject(boardDiv);
      obj.position.set(0, 3.05, -2.9);
      return obj;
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
        guidedSteps: gSteps,
        guideStepIdx: gIdx,
        boardMode: bm,
      } = propsRef.current;
      const curGuide = gSteps[gIdx] ?? gSteps[0];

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

      // Attach the Spatial 3D Knowledge Board directly inside the 3D scene!
      backdropGroup.add(buildSpatialKnowledgeBoard());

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
