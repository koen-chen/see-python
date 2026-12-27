import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import type { Chapter } from '../types';
import type { PyRunResult } from './pyodideRunner';
import {
  createCurvedBeam,
  createPineappleBunMesh,
  createShuttleBusMesh,
} from './threeHelpers';

export interface ChapterSceneContext {
  chapter: Chapter;
  guideStepIdx: number;
  liveRun?: PyRunResult | null;
  dynamicGroup: THREE.Group;
  interactiveObjects: THREE.Object3D[];
  makeSpatialNode: (html: string, className: string) => CSS2DObject;
  escapeHtml: (s: string) => string;
}

function addInspectable(
  mesh: THREE.Object3D,
  tip: string,
  group: THREE.Group,
  interactive: THREE.Object3D[]
) {
  mesh.userData = { inspectTip: tip };
  interactive.push(mesh);
  group.add(mesh);
}

/**
 * Renders bespoke, high-craft, clickable 3D pedagogical dioramas for Chapters 02–19,
 * specifically designed for a ~40° high-angle tabletop diorama camera with zero front-to-back occlusion.
 */
export function buildChapterScene3D(ctx: ChapterSceneContext): boolean {
  const {
    chapter,
    guideStepIdx,
    liveRun,
    dynamicGroup,
    interactiveObjects,
    makeSpatialNode,
    escapeHtml,
  } = ctx;

  const chId = chapter.id;

  // =========================================================
  // CH 02: 算术运算、动态类型与优先级 (checkout.py)
  // =========================================================
  if (chId === 2) {
    const isDivModStep = guideStepIdx >= 2;
    // Left operand cube
    const leftCube = new THREE.Mesh(
      new RoundedBoxGeometry(1.35, 0.8, 0.9, 4, 0.14),
      new THREE.MeshStandardMaterial({ color: 0xe85d2a, roughness: 0.3 })
    );
    leftCube.position.set(-2.2, 0.42, -0.9);
    leftCube.castShadow = true;
    addInspectable(
      leftCube,
      isDivModStep
        ? '17 个面包（int）：用 17 // 5 算整袋数，用 17 % 5 算余数！'
        : '整数 10（int）与字符串 "10"（str）做 + 运算结果完全不同：10 + 6 = 16，而 "10" + "6" = "106"！',
      dynamicGroup,
      interactiveObjects
    );
    const lTag = makeSpatialNode(
      isDivModStep
        ? `<code>17 个</code><span>int 被除数</span>`
        : `<code>10 + 6 = 16</code><span>int 数值加法</span>`,
      'spatial-chip spatial-chip--val'
    );
    lTag.position.set(-2.2, 1.32, -0.9);
    dynamicGroup.add(lTag);

    // Center operator gate
    const opGate = new THREE.Mesh(
      new RoundedBoxGeometry(1.15, 1.15, 0.95, 4, 0.18),
      new THREE.MeshStandardMaterial({
        color: 0x276be0,
        roughness: 0.25,
        metalness: 0.1,
      })
    );
    opGate.position.set(0, 0.6, -0.9);
    opGate.castShadow = true;
    addInspectable(
      opGate,
      '运算符门：先算括号 () → 乘方 ** → 乘除整除取余 * / // % → 最后算加减 + -！',
      dynamicGroup,
      interactiveObjects
    );
    const opTag = makeSpatialNode(
      isDivModStep
        ? `<code>// 与 %</code><span>整除与取余</span>`
        : `<code>+ / ( )</code><span>运算符与优先级</span>`,
      'spatial-chip spatial-chip--tray'
    );
    opTag.position.set(0, 1.68, -0.9);
    dynamicGroup.add(opTag);

    // Right result / string contrast cube
    const rightCube = new THREE.Mesh(
      new RoundedBoxGeometry(1.45, 0.8, 0.9, 4, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x0c8c6c, roughness: 0.3 })
    );
    rightCube.position.set(2.25, 0.42, -0.9);
    rightCube.castShadow = true;
    addInspectable(
      rightCube,
      isDivModStep
        ? '还原验算铁律：3 * 5 + 2 == 17，整除商×除数+余数必须等于总数！'
        : '字符串拼接："10" + "6" 得到 "106"，混合 10 + "6" 会立刻触发 TypeError！',
      dynamicGroup,
      interactiveObjects
    );
    const rTag = makeSpatialNode(
      isDivModStep
        ? `<code>3 袋余 2 个</code><span>17//5=3, 17%5=2</span>`
        : `<code>"10"+"6"="106"</code><span>str 拼接对比</span>`,
      'spatial-chip spatial-chip--var'
    );
    rTag.position.set(2.25, 1.32, -0.9);
    dynamicGroup.add(rTag);

    dynamicGroup.add(
      createCurvedBeam(new THREE.Vector3(-1.5, 0.6, -0.9), new THREE.Vector3(-0.62, 0.6, -0.9), 0xe85d2a, 0.45),
      createCurvedBeam(new THREE.Vector3(0.62, 0.6, -0.9), new THREE.Vector3(1.5, 0.6, -0.9), 0x10b981, 0.45)
    );

    // Foreground: 3 packaged bags + 2 leftover pineapple buns (17 // 5 = 3, 17 % 5 = 2)
    for (let b = 0; b < 3; b++) {
      const bag = new THREE.Mesh(
        new RoundedBoxGeometry(0.95, 0.62, 0.85, 3, 0.12),
        new THREE.MeshStandardMaterial({ color: 0xf4c078, roughness: 0.65 })
      );
      bag.position.set(-1.7 + b * 1.15, 0.32, 1.55);
      bag.castShadow = true;
      addInspectable(
        bag,
        `第 ${b + 1} 整袋（5 个装）：17 // 5 算出正好装满 3 整袋！`,
        dynamicGroup,
        interactiveObjects
      );
      dynamicGroup.add(bag);
    }
    for (let r = 0; r < 2; r++) {
      const bun = createPineappleBunMesh();
      bun.position.set(1.85 + r * 0.82, 0.08, 1.55);
      dynamicGroup.add(bun);
    }
    const fgTag = makeSpatialNode(
      `<span>3 整袋（17 // 5） + 2 个散装（17 % 5）</span>`,
      'spatial-chip spatial-chip--tray'
    );
    fgTag.position.set(0.3, 0.95, 2.35);
    dynamicGroup.add(fgTag);
    return true;
  }

  // =========================================================
  // CH 03: 输入输出、类型转换与字符串格式化 (kiosk.py)
  // =========================================================
  if (chId === 3) {
    // Left: raw input string "2"
    const rawStr = new THREE.Mesh(
      new RoundedBoxGeometry(1.4, 0.78, 0.88, 4, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.3 })
    );
    rawStr.position.set(-2.45, 0.42, -0.85);
    rawStr.castShadow = true;
    addInspectable(
      rawStr,
      'input() 无论你敲什么，返回的永远是字符串 str！所以 "2" * 2 会变成 "22"！',
      dynamicGroup,
      interactiveObjects
    );
    const sTag = makeSpatialNode(
      `<code>"2"</code><span>input() 返回 str</span>`,
      'spatial-chip spatial-chip--warn'
    );
    sTag.position.set(-2.45, 1.28, -0.85);
    dynamicGroup.add(sTag);

    // Center: Glowing Conversion Arch Gate int() / float()
    const archGroup = new THREE.Group();
    const pillarGeo = new RoundedBoxGeometry(0.24, 1.85, 0.3, 3, 0.06);
    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0x0c8c6c,
      roughness: 0.25,
      emissive: 0x065f46,
      emissiveIntensity: 0.25,
    });
    const pL = new THREE.Mesh(pillarGeo, pillarMat);
    pL.position.set(-0.75, 0.92, -0.85);
    const pR = new THREE.Mesh(pillarGeo, pillarMat);
    pR.position.set(0.75, 0.92, -0.85);
    const lintel = new THREE.Mesh(
      new RoundedBoxGeometry(1.85, 0.32, 0.38, 3, 0.08),
      pillarMat
    );
    lintel.position.set(0, 1.85, -0.85);
    archGroup.add(pL, pR, lintel);
    addInspectable(
      archGroup,
      '类型转换门 int() / float()：需要做数学计算才转换；像票号 "02" 需要保留前导零时绝不转 int！',
      dynamicGroup,
      interactiveObjects
    );
    const gateTag = makeSpatialNode(
      `<code>int("2")</code><span>类型转换传送门</span>`,
      'spatial-chip spatial-chip--var'
    );
    gateTag.position.set(0, 2.38, -0.85);
    dynamicGroup.add(gateTag);

    // Right: converted integer 2
    const convInt = new THREE.Mesh(
      new RoundedBoxGeometry(1.4, 0.78, 0.88, 4, 0.14),
      new THREE.MeshStandardMaterial({ color: 0xe85d2a, roughness: 0.3 })
    );
    convInt.position.set(2.45, 0.42, -0.85);
    convInt.castShadow = true;
    addInspectable(
      convInt,
      '转换后的整数 2（int）：现在可以正常计算 2 * 10 = 20 元，并用 f"{total:.2f}" 格式化成两位小数！',
      dynamicGroup,
      interactiveObjects
    );
    const iTag = makeSpatialNode(
      `<code>2</code><span>转换后 int 可计算</span>`,
      'spatial-chip spatial-chip--val'
    );
    iTag.position.set(2.45, 1.28, -0.85);
    dynamicGroup.add(iTag);

    dynamicGroup.add(
      createCurvedBeam(new THREE.Vector3(-1.7, 0.65, -0.85), new THREE.Vector3(1.7, 0.65, -0.85), 0x10b981, 0.65)
    );

    // Foreground: String Strip & Slice Character Tiles [" ", "北", "站", " "]
    const chars = ['␣', '北', '站', '␣'];
    const isTrimmed = guideStepIdx >= 2;
    chars.forEach((ch, idx) => {
      const isSpace = ch === '␣';
      const tile = new THREE.Mesh(
        new RoundedBoxGeometry(0.88, 0.42, 0.88, 3, 0.08),
        new THREE.MeshStandardMaterial({
          color: isSpace ? (isTrimmed ? 0xcad6e2 : 0xf5a524) : 0x0c8c6c,
          transparent: isSpace && isTrimmed,
          opacity: isSpace && isTrimmed ? 0.32 : 1,
          roughness: 0.35,
        })
      );
      const x = -1.65 + idx * 1.1;
      tile.position.set(x, 0.22, 1.6);
      tile.castShadow = !(isSpace && isTrimmed);
      addInspectable(
        tile,
        `字符索引 [${idx}]：「${ch}」。调用 .strip() 会返回去掉首尾空白的新字符串，原字符串不可变！`,
        dynamicGroup,
        interactiveObjects
      );
      const cTag = makeSpatialNode(
        `<code>${ch}</code><span>[${idx}]</span>`,
        `spatial-chip ${isSpace ? 'spatial-chip--warn' : 'spatial-chip--var'}`
      );
      cTag.position.set(x, 0.86, 1.6);
      dynamicGroup.add(cTag);
    });
    return true;
  }

  // =========================================================
  // CH 04: 比较运算、布尔逻辑与条件分支 (delivery_rule.py)
  // =========================================================
  if (chId === 4) {
    const goTrueBranch = guideStepIdx % 2 === 0;
    // Incoming trunk track
    const trunk = new THREE.Mesh(
      new RoundedBoxGeometry(1.1, 0.14, 2.3, 2, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.7 })
    );
    trunk.position.set(0, 0.07, 1.75);
    dynamicGroup.add(trunk);

    // Left True branch track (Emerald)
    const leftTrack = new THREE.Mesh(
      new RoundedBoxGeometry(1.0, 0.14, 3.0, 2, 0.04),
      new THREE.MeshStandardMaterial({
        color: goTrueBranch ? 0x10b981 : 0xcbd5e1,
        roughness: 0.45,
      })
    );
    leftTrack.position.set(-1.65, 0.07, -1.2);
    leftTrack.rotation.y = 0.42;
    dynamicGroup.add(leftTrack);

    // Right False branch track (Persimmon)
    const rightTrack = new THREE.Mesh(
      new RoundedBoxGeometry(1.0, 0.14, 3.0, 2, 0.04),
      new THREE.MeshStandardMaterial({
        color: !goTrueBranch ? 0xe85d2a : 0xcbd5e1,
        roughness: 0.45,
      })
    );
    rightTrack.position.set(1.65, 0.07, -1.2);
    rightTrack.rotation.y = -0.42;
    dynamicGroup.add(rightTrack);

    // Central Condition Switch Gate (if order >= 30:)
    const gate = new THREE.Mesh(
      new RoundedBoxGeometry(1.5, 1.0, 1.1, 4, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x1e3550, roughness: 0.3 })
    );
    gate.position.set(0, 0.52, 0.15);
    gate.castShadow = true;
    addInspectable(
      gate,
      '条件道岔 if order >= 30: —— 满足条件走左边 True 绿道，不满足走右边 else 橙道；elif 只会命中第一个满足的分支！',
      dynamicGroup,
      interactiveObjects
    );
    const gateTag = makeSpatialNode(
      `<code>if order >= 30:</code><span>条件判断道岔</span>`,
      'spatial-chip spatial-chip--tray'
    );
    gateTag.position.set(0, 1.55, 0.15);
    dynamicGroup.add(gateTag);

    // Parcel cube riding active branch
    const parcel = new THREE.Mesh(
      new RoundedBoxGeometry(0.82, 0.72, 0.82, 3, 0.12),
      new THREE.MeshStandardMaterial({
        color: goTrueBranch ? 0x0c8c6c : 0xe85d2a,
        roughness: 0.3,
      })
    );
    parcel.position.set(goTrueBranch ? -2.0 : 2.0, 0.5, -1.75);
    parcel.castShadow = true;
    addInspectable(
      parcel,
      goTrueBranch
        ? '当前订单满足 >= 30（True），沿左侧绿道免运费！记得用三点边界测试（29 / 30 / 31）！'
        : '当前订单不满足 >= 30（False），自动分流到右侧 else 通道收取配送费！',
      dynamicGroup,
      interactiveObjects
    );

    const tTag = makeSpatialNode(
      `<code>True 分支</code><span>免运费 0 元</span>`,
      'spatial-chip spatial-chip--var'
    );
    tTag.position.set(-2.35, 1.4, -2.15);
    dynamicGroup.add(tTag);

    const fTag = makeSpatialNode(
      `<code>else 分支</code><span>运费 +5 元</span>`,
      'spatial-chip spatial-chip--val'
    );
    fTag.position.set(2.35, 1.4, -2.15);
    dynamicGroup.add(fTag);
    return true;
  }

  // =========================================================
  // CH 05: for 循环、range() 与累加器 (streetlights.py)
  // =========================================================
  if (chId === 5) {
    const stepMode = guideStepIdx; // 0: all, 1: [1,7) half-open, 2: step=2, 3: live/all
    const liveLines = liveRun?.ok
      ? liveRun.stdout.trim().split('\n').filter(Boolean).length
      : null;

    let litCount = 0;
    for (let i = 0; i < 8; i++) {
      const lx = -3.15 + i * 0.9;
      const lz = -0.75 + Math.sin((i / 7) * Math.PI) * 0.55;
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.07, 1.8, 10),
        new THREE.MeshStandardMaterial({ color: 0x1e3550, roughness: 0.4 })
      );
      pole.position.set(lx, 0.9, lz);
      pole.castShadow = true;
      dynamicGroup.add(pole);

      let isOn = true;
      if (liveLines !== null) {
        isOn = i < liveLines;
      } else if (stepMode === 1) {
        isOn = i >= 1 && i < 7; // left-closed, right-open!
      } else if (stepMode === 2) {
        isOn = i % 2 === 1; // step = 2 odd lamps!
      } else {
        isOn = i < 6;
      }
      if (isOn) litCount++;

      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 16, 16),
        new THREE.MeshStandardMaterial({
          color: isOn ? 0xffe484 : 0xcad6e2,
          emissive: isOn ? 0xffa800 : 0x000000,
          emissiveIntensity: 1.5,
          roughness: 0.2,
        })
      );
      bulb.position.set(lx, 1.95, lz);
      addInspectable(
        bulb,
        `${i} 号路灯（${isOn ? '已点亮' : '未点亮'}）：range(start, stop, step) 永远左闭右开，不含终点 stop！`,
        dynamicGroup,
        interactiveObjects
      );

      const idxChip = makeSpatialNode(
        `<code>${i}</code>`,
        `spatial-chip ${isOn ? 'spatial-chip--val' : 'is-dim'}`
      );
      idxChip.position.set(lx, 0.28, lz + 0.45);
      dynamicGroup.add(idxChip);
    }

    // Foreground Accumulator Pillar (count += 1)
    const accH = Math.max(0.35, litCount * 0.22);
    const accBox = new THREE.Mesh(
      new RoundedBoxGeometry(2.2, accH, 0.9, 4, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x0c8c6c, roughness: 0.3 })
    );
    accBox.position.set(0, accH / 2, 1.75);
    accBox.castShadow = true;
    addInspectable(
      accBox,
      `累加器 count = ${litCount}：初始值 count = 0 必须写在 for 循环外面，否则每轮都会被清零！`,
      dynamicGroup,
      interactiveObjects
    );
    const accTag = makeSpatialNode(
      `<code>count = ${litCount}</code><span>循环外初始化的累加器</span>`,
      'spatial-chip spatial-chip--var'
    );
    accTag.position.set(0, accH + 0.72, 1.75);
    dynamicGroup.add(accTag);
    return true;
  }

  // =========================================================
  // CH 06: while 循环、break 与 continue (shuttle.py)
  // =========================================================
  if (chId === 6) {
    // Transit Loop Road Ring
    const roadRing = new THREE.Mesh(
      new THREE.RingGeometry(1.7, 2.55, 48),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85, side: THREE.DoubleSide })
    );
    roadRing.rotation.x = -Math.PI / 2;
    roadRing.position.set(0, 0.04, 0.15);
    dynamicGroup.add(roadRing);

    const bus = createShuttleBusMesh();
    bus.scale.setScalar(1.35);
    bus.position.set(-2.05, 0.08, 0.55);
    bus.rotation.y = 0.4;
    addInspectable(
      bus,
      'while 条件循环接驳车：只要条件为 True 就继续等客，循环体内必须更新状态变量，否则会陷入死循环！',
      dynamicGroup,
      interactiveObjects
    );

    // break & continue twin signal towers
    const breakGate = new THREE.Mesh(
      new RoundedBoxGeometry(1.3, 1.15, 0.85, 4, 0.16),
      new THREE.MeshStandardMaterial({ color: 0xc42828, roughness: 0.35 })
    );
    breakGate.position.set(2.15, 0.58, -0.95);
    breakGate.castShadow = true;
    addInspectable(
      breakGate,
      'break 红闸：立刻提前结束整个当前循环，不再执行后续轮次！',
      dynamicGroup,
      interactiveObjects
    );
    const bTag = makeSpatialNode(
      `<code>break</code><span>立刻跳出整个循环</span>`,
      'spatial-chip spatial-chip--danger'
    );
    bTag.position.set(2.15, 1.62, -0.95);
    dynamicGroup.add(bTag);

    const contGate = new THREE.Mesh(
      new RoundedBoxGeometry(1.3, 1.0, 0.85, 4, 0.16),
      new THREE.MeshStandardMaterial({ color: 0xf5a524, roughness: 0.35 })
    );
    contGate.position.set(2.15, 0.5, 1.35);
    contGate.castShadow = true;
    addInspectable(
      contGate,
      'continue 黄闸：仅跳过本轮剩余代码，直接进入下一轮条件检查（如跳过只问路的市民）！',
      dynamicGroup,
      interactiveObjects
    );
    const cTag = makeSpatialNode(
      `<code>continue</code><span>跳过本轮，继续下轮</span>`,
      'spatial-chip spatial-chip--warn'
    );
    cTag.position.set(2.15, 1.48, 1.35);
    dynamicGroup.add(cTag);

    const wTag = makeSpatialNode(
      `<code>while onboard < 4:</code><span>条件满足继续循环</span>`,
      'spatial-chip spatial-chip--var'
    );
    wTag.position.set(-2.05, 1.45, 0.55);
    dynamicGroup.add(wTag);
    return true;
  }

  // =========================================================
  // CH 07: 列表（list）、切片与深浅拷贝 (boarding_list.py)
  // =========================================================
  if (chId === 7) {
    const names = ['小林', '阿明', '小夏', '陈姨', '大周'];
    const showSlice = guideStepIdx >= 1;
    const showCopy = guideStepIdx >= 2;

    names.forEach((name, idx) => {
      const x = -2.8 + idx * 1.4;
      const inSlice = idx >= 1 && idx < 4;
      const slot = new THREE.Mesh(
        new RoundedBoxGeometry(1.08, 0.72, 0.9, 4, 0.14),
        new THREE.MeshStandardMaterial({
          color: showSlice && inSlice ? 0x0c8c6c : 0x276be0,
          roughness: 0.32,
        })
      );
      slot.position.set(x, 0.38, -0.8);
      slot.castShadow = true;
      addInspectable(
        slot,
        `列表索引 [${idx}] / 负索引 [${idx - 5}]：元素 "${name}"。切片 queue[1:4] 同样左闭右开，取索引 1、2、3！`,
        dynamicGroup,
        interactiveObjects
      );
      const tag = makeSpatialNode(
        `<code>[${idx}] "${name}"</code><span>负索引 ${idx - 5}</span>`,
        `spatial-chip ${showSlice && inSlice ? 'spatial-chip--var' : 'spatial-chip--tray'}`
      );
      tag.position.set(x, 1.24, -0.8);
      dynamicGroup.add(tag);
    });

    if (showSlice) {
      const sliceFrame = new THREE.Mesh(
        new RoundedBoxGeometry(4.15, 1.05, 1.28, 3, 0.12),
        new THREE.MeshStandardMaterial({
          color: 0x10b981,
          transparent: true,
          opacity: 0.16,
          roughness: 0.2,
        })
      );
      sliceFrame.position.set(0, 0.54, -0.8);
      dynamicGroup.add(sliceFrame);
    }

    // Foreground copy comparison track
    const copyBar = new THREE.Mesh(
      new RoundedBoxGeometry(3.8, 0.45, 0.85, 4, 0.12),
      new THREE.MeshStandardMaterial({
        color: showCopy ? 0xe85d2a : 0x94a3b8,
        roughness: 0.35,
      })
    );
    copyBar.position.set(0, 0.24, 1.6);
    copyBar.castShadow = true;
    addInspectable(
      copyBar,
      '列表是可变对象：直接 draft = queue 只复制了引用（改草稿会改原名单）；必须用 queue.copy() 或 copy.deepcopy() 创建独立副本！',
      dynamicGroup,
      interactiveObjects
    );
    const copyTag = makeSpatialNode(
      showCopy
        ? `<code>draft = queue.copy()</code><span>独立副本 · 修改互不干扰</span>`
        : `<code>queue[1:4]</code><span>左闭右开切片选区</span>`,
      'spatial-chip spatial-chip--val'
    );
    copyTag.position.set(0, 0.98, 1.6);
    dynamicGroup.add(copyTag);
    return true;
  }

  // =========================================================
  // CH 08: 字典（dict）、增删改查与嵌套遍历 (resident_card.py)
  // =========================================================
  if (chId === 8) {
    const entries = [
      { k: '"name"', v: '"小林"', color: 0x0c8c6c, note: '键查找 O(1)' },
      { k: '"station"', v: '"北站"', color: 0x276be0, note: '可直接更新值' },
      { k: '"ticket"', v: '"T02"', color: 0x0c8c6c, note: '唯一编号键' },
      { k: '"phone"', v: 'get() 默认值', color: 0xf5a524, note: '缺键不报 KeyError' },
    ];
    entries.forEach((e, i) => {
      const x = -2.55 + i * 1.7;
      const drawer = new THREE.Mesh(
        new RoundedBoxGeometry(1.38, 1.25, 1.15, 4, 0.14),
        new THREE.MeshStandardMaterial({ color: e.color, roughness: 0.35 })
      );
      drawer.position.set(x, 0.64, -0.4);
      drawer.castShadow = true;
      addInspectable(
        drawer,
        `键值对 ${e.k} : ${e.v} —— 访问可能不存在的键时，用 card.get("phone", "未登记") 避免触发 KeyError！`,
        dynamicGroup,
        interactiveObjects
      );
      // Pulled-out value drawer tray in front
      const pull = new THREE.Mesh(
        new RoundedBoxGeometry(1.16, 0.42, 0.9, 3, 0.08),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })
      );
      pull.position.set(x, 0.25, 0.65);
      pull.castShadow = true;
      dynamicGroup.add(pull);

      const tag = makeSpatialNode(
        `<code>${e.k} → ${e.v}</code><span>${e.note}</span>`,
        `spatial-chip ${i === 3 ? 'spatial-chip--warn' : 'spatial-chip--var'}`
      );
      tag.position.set(x, 1.75, -0.4);
      dynamicGroup.add(tag);
    });
    return true;
  }

  // =========================================================
  // CH 09: 元组（tuple）、集合（set）与并行解包 (transfer_map.py)
  // =========================================================
  if (chId === 9) {
    // Twin overlapping 3D Venn Rings (Line A & Line B)
    const ringA = new THREE.Mesh(
      new THREE.TorusGeometry(1.85, 0.14, 16, 48),
      new THREE.MeshStandardMaterial({ color: 0x276be0, roughness: 0.3 })
    );
    ringA.rotation.x = Math.PI / 2;
    ringA.position.set(-1.15, 0.22, 0.15);
    addInspectable(
      ringA,
      '集合 set_a（蓝环）：自动去重、无重复站名；差集 set_a - set_b 找出仅在蓝线的车站！',
      dynamicGroup,
      interactiveObjects
    );

    const ringB = new THREE.Mesh(
      new THREE.TorusGeometry(1.85, 0.14, 16, 48),
      new THREE.MeshStandardMaterial({ color: 0xe85d2a, roughness: 0.3 })
    );
    ringB.rotation.x = Math.PI / 2;
    ringB.position.set(1.15, 0.22, 0.15);
    addInspectable(
      ringB,
      '集合 set_b（橙环）：并集 set_a | set_b 统计两条线覆盖的全部去重车站！',
      dynamicGroup,
      interactiveObjects
    );

    // Glowing Emerald Transfer Intersection Pillars in the overlapping lens
    [-0.55, 0.85].forEach((zOff, i) => {
      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.48, 1.15, 20),
        new THREE.MeshStandardMaterial({
          color: 0x0c8c6c,
          emissive: 0x059669,
          emissiveIntensity: 0.35,
          roughness: 0.25,
        })
      );
      hub.position.set(0, 0.58, zOff);
      hub.castShadow = true;
      addInspectable(
        hub,
        `换乘交集站 #${i + 1}：用 set_a & set_b 一行算出两条线路共同经过的换乘站；坐标 (x, y) 用不可变元组 tuple 保存！`,
        dynamicGroup,
        interactiveObjects
      );
    });

    const tagA = makeSpatialNode(`<code>line_a</code><span>集合 A（自动去重）</span>`, 'spatial-chip spatial-chip--tray');
    tagA.position.set(-2.55, 1.15, 0.15);
    dynamicGroup.add(tagA);

    const tagInter = makeSpatialNode(`<code>line_a & line_b</code><span>交集 · 换乘站</span>`, 'spatial-chip spatial-chip--var');
    tagInter.position.set(0, 1.85, 0.15);
    dynamicGroup.add(tagInter);

    const tagB = makeSpatialNode(`<code>line_b</code><span>集合 B（| 并集 / - 差集）</span>`, 'spatial-chip spatial-chip--val');
    tagB.position.set(2.55, 1.15, 0.15);
    dynamicGroup.add(tagB);
    return true;
  }

  // =========================================================
  // CH 10–11: 函数 def/return、作用域、模块与虚拟环境
  // =========================================================
  if (chId === 10 || chId === 11) {
    const isMod = chId === 11;
    // Input argument block
    const argBox = new THREE.Mesh(
      new RoundedBoxGeometry(1.3, 0.72, 0.88, 4, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x276be0, roughness: 0.3 })
    );
    argBox.position.set(-2.65, 0.38, 0);
    argBox.castShadow = true;
    addInspectable(
      argBox,
      isMod
        ? 'import fare_service：把通用函数拆成模块后，多处窗口共用同一份代码，改价只改一处！'
        : '实参传入（如 km=5）：参数进入函数内部后形成独立的局部作用域，不会污染外部同名变量！',
      dynamicGroup,
      interactiveObjects
    );
    const aTag = makeSpatialNode(
      isMod ? `<code>import 模块</code><span>复用工具库</span>` : `<code>实参 (km=5)</code><span>输入参数</span>`,
      'spatial-chip spatial-chip--tray'
    );
    aTag.position.set(-2.65, 1.25, 0);
    dynamicGroup.add(aTag);

    // Central translucent Function / Module Processing Chamber
    const chamber = new THREE.Mesh(
      new RoundedBoxGeometry(2.3, 1.55, 1.6, 4, 0.2),
      new THREE.MeshStandardMaterial({
        color: 0x0c8c6c,
        transparent: true,
        opacity: 0.82,
        roughness: 0.22,
      })
    );
    chamber.position.set(0, 0.8, 0);
    chamber.castShadow = true;
    addInspectable(
      chamber,
      isMod
        ? 'if __name__ == "__main__": 保护主入口，防止被 import 时意外执行测试代码！'
        : 'def calc_fare(km): 定义函数只建手册不执行，只有调用 calc_fare(5) 才会真正运行！',
      dynamicGroup,
      interactiveObjects
    );
    const cTag = makeSpatialNode(
      isMod
        ? `<code>__name__ == "__main__"</code><span>防导入副作用 + venv 隔离</span>`
        : `<code>def calc_fare(km):</code><span>函数局部作用域舱</span>`,
      'spatial-chip spatial-chip--var'
    );
    cTag.position.set(0, 2.08, 0);
    dynamicGroup.add(cTag);

    // Return output cube
    const retBox = new THREE.Mesh(
      new RoundedBoxGeometry(1.3, 0.72, 0.88, 4, 0.14),
      new THREE.MeshStandardMaterial({ color: 0xe85d2a, roughness: 0.3 })
    );
    retBox.position.set(2.65, 0.38, 0);
    retBox.castShadow = true;
    addInspectable(
      retBox,
      isMod
        ? 'pip freeze > requirements.txt：导出依赖清单，让新工作室一键还原整套环境！'
        : 'return 返回值：print() 只显示到屏幕并返回 None；只有 return 才能把结果交出去继续计算！',
      dynamicGroup,
      interactiveObjects
    );
    const rTag = makeSpatialNode(
      isMod ? `<code>requirements.txt</code><span>可迁移依赖清单</span>` : `<code>return 6</code><span>返回值（非 None）</span>`,
      'spatial-chip spatial-chip--val'
    );
    rTag.position.set(2.65, 1.25, 0);
    dynamicGroup.add(rTag);

    dynamicGroup.add(
      createCurvedBeam(new THREE.Vector3(-1.95, 0.65, 0), new THREE.Vector3(-1.18, 0.75, 0), 0x276be0, 0.45),
      createCurvedBeam(new THREE.Vector3(1.18, 0.75, 0), new THREE.Vector3(1.95, 0.65, 0), 0xe85d2a, 0.45)
    );
    return true;
  }

  // =========================================================
  // CH 12: 异常处理 (try/except) 与单元测试 (fare_checked.py)
  // =========================================================
  if (chId === 12) {
    // Protective try/except Dome Shield
    const shield = new THREE.Mesh(
      new THREE.SphereGeometry(1.55, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({
        color: 0x0c8c6c,
        transparent: true,
        opacity: 0.42,
        roughness: 0.2,
      })
    );
    shield.position.set(-0.6, 0.08, -0.3);
    addInspectable(
      shield,
      'try / except 异常保护罩：精准捕获具体异常（如 ValueError），优雅提示用户重试，绝不让整座城市系统崩溃！',
      dynamicGroup,
      interactiveObjects
    );
    const core = new THREE.Mesh(
      new RoundedBoxGeometry(1.1, 0.9, 1.1, 4, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x1e3550, roughness: 0.35 })
    );
    core.position.set(-0.6, 0.48, -0.3);
    core.castShadow = true;
    dynamicGroup.add(core);

    // Incoming red ValueError spike deflected outside the shield
    const errOrb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.45, 0),
      new THREE.MeshStandardMaterial({ color: 0xc42828, emissive: 0x991b1b, emissiveIntensity: 0.4 })
    );
    errOrb.position.set(-2.7, 1.35, -0.3);
    addInspectable(
      errOrb,
      '异常拦截（raise ValueError）：遇到负里程等非法参数主动 raise 拦截，看 Traceback 从最后一行往上读！',
      dynamicGroup,
      interactiveObjects
    );
    const eTag = makeSpatialNode(`<code>ValueError</code><span>已拦截非法输入</span>`, 'spatial-chip spatial-chip--danger');
    eTag.position.set(-2.7, 2.08, -0.3);
    dynamicGroup.add(eTag);

    const sTag = makeSpatialNode(`<code>try / except</code><span>异常护盾保护主流程</span>`, 'spatial-chip spatial-chip--var');
    sTag.position.set(-0.6, 2.05, -0.3);
    dynamicGroup.add(sTag);

    // Right: 3 unittest green pass pillars
    for (let t = 0; t < 3; t++) {
      const p = new THREE.Mesh(
        new RoundedBoxGeometry(0.75, 0.75 + t * 0.25, 0.75, 3, 0.1),
        new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.3 })
      );
      p.position.set(1.65 + t * 0.95, (0.75 + t * 0.25) / 2, 0.35);
      p.castShadow = true;
      addInspectable(
        p,
        `unittest 回归用例 #${t + 1}（PASS）：改完代码一键跑全套测试，确保修好一个错不会引入新错！`,
        dynamicGroup,
        interactiveObjects
      );
    }
    const uTag = makeSpatialNode(`<code>unittest · 3/3 PASS</code><span>assert 与回归验收</span>`, 'spatial-chip spatial-chip--var');
    uTag.position.set(2.6, 1.85, 0.35);
    dynamicGroup.add(uTag);
    return true;
  }

  // =========================================================
  // CH 13: 文件读写、CSV 与 JSON 持久化 (shift_log.py)
  // =========================================================
  if (chId === 13) {
    // Left: Volatile RAM table
    const ram = new THREE.Mesh(
      new RoundedBoxGeometry(1.9, 0.85, 1.35, 4, 0.15),
      new THREE.MeshStandardMaterial({
        color: 0x60a5fa,
        transparent: true,
        opacity: 0.65,
        roughness: 0.25,
      })
    );
    ram.position.set(-2.25, 0.45, 0);
    addInspectable(
      ram,
      '内存（RAM）：程序运行极快，但一关掉程序，内存里的变量就会清空！',
      dynamicGroup,
      interactiveObjects
    );
    const ramTag = makeSpatialNode(`<code>内存变量</code><span>关机即清空</span>`, 'spatial-chip spatial-chip--warn');
    ramTag.position.set(-2.25, 1.4, 0);
    dynamicGroup.add(ramTag);

    // Right: Solid Persistent Disk Vault
    const vault = new THREE.Mesh(
      new RoundedBoxGeometry(2.1, 1.55, 1.55, 4, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x0c8c6c, metalness: 0.25, roughness: 0.35 })
    );
    vault.position.set(2.15, 0.8, 0);
    vault.castShadow = true;
    addInspectable(
      vault,
      '磁盘文件保险箱（Path + with open + JSON/CSV）：注意 "w" 会覆盖旧文件、"a" 是追加；CSV 读出全为 str 需手动转 int！',
      dynamicGroup,
      interactiveObjects
    );
    const vTag = makeSpatialNode(`<code>shift_log.json / .csv</code><span>持久化跨天保存</span>`, 'spatial-chip spatial-chip--var');
    vTag.position.set(2.15, 2.05, 0);
    dynamicGroup.add(vTag);

    dynamicGroup.add(
      createCurvedBeam(new THREE.Vector3(-1.25, 0.65, 0), new THREE.Vector3(1.05, 0.85, 0), 0x10b981, 0.85)
    );
    const bridgeTag = makeSpatialNode(`<code>with open(..., "a") / json.dump()</code>`, 'spatial-chip spatial-chip--tray');
    bridgeTag.position.set(-0.05, 1.55, 0.2);
    dynamicGroup.add(bridgeTag);
    return true;
  }

  // =========================================================
  // CH 14: 面向对象编程：类、实例与继承 (bike_network.py)
  // =========================================================
  if (chId === 14) {
    // Back elevated translucent Blueprint Class
    const blueprint = new THREE.Mesh(
      new RoundedBoxGeometry(2.8, 0.35, 1.4, 4, 0.1),
      new THREE.MeshStandardMaterial({
        color: 0x3b82f6,
        transparent: true,
        opacity: 0.72,
        roughness: 0.2,
      })
    );
    blueprint.position.set(0, 1.85, -1.75);
    addInspectable(
      blueprint,
      '类蓝图 class BikeStation：只画一张设计图，通过 __init__(self, name, bikes) 就能批量实例化出多座状态互不干扰的车站！',
      dynamicGroup,
      interactiveObjects
    );
    const bpTag = makeSpatialNode(`<code>class BikeStation</code><span>1 份类蓝图（__init__）</span>`, 'spatial-chip spatial-chip--tray');
    bpTag.position.set(0, 2.52, -1.75);
    dynamicGroup.add(bpTag);

    // Two distinct front Instance stations (South & North)
    const southBikes = guideStepIdx >= 2 ? 4 : 5;
    const northBikes = 8 - southBikes;

    const south = new THREE.Mesh(
      new RoundedBoxGeometry(1.9, 1.15, 1.25, 4, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x0c8c6c, roughness: 0.35 })
    );
    south.position.set(-2.15, 0.58, 1.15);
    south.castShadow = true;
    addInspectable(
      south,
      `南站实例（self.bikes = ${southBikes}）：每个实例拥有独立的 self 属性，借走一辆只扣南站自己的车！`,
      dynamicGroup,
      interactiveObjects
    );
    const sTag = makeSpatialNode(`<code>south.bikes = ${southBikes}</code><span>实例 1 · 独立状态</span>`, 'spatial-chip spatial-chip--var');
    sTag.position.set(-2.15, 1.65, 1.15);
    dynamicGroup.add(sTag);

    const north = new THREE.Mesh(
      new RoundedBoxGeometry(1.9, 1.15, 1.25, 4, 0.16),
      new THREE.MeshStandardMaterial({ color: 0xe85d2a, roughness: 0.35 })
    );
    north.position.set(2.15, 0.58, 1.15);
    north.castShadow = true;
    addInspectable(
      north,
      `北站实例（self.bikes = ${northBikes}）：跨站骑行后两站总数依然守恒（${southBikes} + ${northBikes} = 8 辆）！`,
      dynamicGroup,
      interactiveObjects
    );
    const nTag = makeSpatialNode(`<code>north.bikes = ${northBikes}</code><span>实例 2 · 总车数守恒 8</span>`, 'spatial-chip spatial-chip--val');
    nTag.position.set(2.15, 1.65, 1.15);
    dynamicGroup.add(nTag);

    dynamicGroup.add(
      createCurvedBeam(new THREE.Vector3(-0.6, 1.75, -1.3), new THREE.Vector3(-2.0, 1.15, 0.8), 0x3b82f6, 0.4),
      createCurvedBeam(new THREE.Vector3(0.6, 1.75, -1.3), new THREE.Vector3(2.0, 1.15, 0.8), 0x3b82f6, 0.4),
      createCurvedBeam(new THREE.Vector3(-1.15, 0.65, 1.15), new THREE.Vector3(1.15, 0.65, 1.15), 0x10b981, 0.65)
    );
    return true;
  }

  // =========================================================
  // CH 15: SQLite 数据库与 SQL 增删查统计 (trip_ledger.py)
  // =========================================================
  if (chId === 15) {
    // Database cylinder on the left
    const dbCyl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.95, 1.55, 24),
      new THREE.MeshStandardMaterial({ color: 0x5b4be7, roughness: 0.3 })
    );
    dbCyl.position.set(-2.5, 0.78, -0.35);
    dbCyl.castShadow = true;
    addInspectable(
      dbCyl,
      'SQLite 数据库：INSERT 写入后必须 conn.commit() 才真正落盘，UNIQUE 唯一约束可防止重复扫同一张回执！',
      dynamicGroup,
      interactiveObjects
    );
    const dbTag = makeSpatialNode(`<code>sqlite3 · commit()</code><span>主键 + UNIQUE 约束</span>`, 'spatial-chip spatial-chip--tray');
    dbTag.position.set(-2.5, 2.02, -0.35);
    dynamicGroup.add(dbTag);

    // 4 stacked 3D SQL Table Rows with WHERE station = '北站' highlighting
    const rows = [
      { id: 1, station: '北站', match: true },
      { id: 2, station: '南站', match: false },
      { id: 3, station: '北站', match: true },
      { id: 4, station: '东站', match: false },
    ];
    rows.forEach((r, idx) => {
      const z = -1.35 + idx * 0.95;
      const x = r.match ? 1.35 : 0.75;
      const bar = new THREE.Mesh(
        new RoundedBoxGeometry(3.1, 0.42, 0.68, 3, 0.08),
        new THREE.MeshStandardMaterial({
          color: r.match ? 0x0c8c6c : 0xcad6e2,
          transparent: !r.match,
          opacity: r.match ? 1 : 0.52,
          roughness: 0.35,
        })
      );
      bar.position.set(x, 0.24, z);
      bar.castShadow = r.match;
      addInspectable(
        bar,
        `记录 #${r.id}（${r.station}）：SELECT * FROM trips WHERE station = ? 使用参数绑定 ? 筛选，安全防注入！`,
        dynamicGroup,
        interactiveObjects
      );
      const rTag = makeSpatialNode(
        `<code>#${r.id} ${r.station}</code><span>${r.match ? '✅ WHERE 命中' : '已过滤'}</span>`,
        `spatial-chip ${r.match ? 'spatial-chip--var' : 'is-dim'}`
      );
      rTag.position.set(x + 1.15, 0.78, z);
      dynamicGroup.add(rTag);
    });
    return true;
  }

  // =========================================================
  // CH 16: HTTP API 请求、状态码与容错缓存 (station_board.py)
  // =========================================================
  if (chId === 16) {
    const isTimeoutStep = guideStepIdx >= 2;
    const client = new THREE.Mesh(
      new RoundedBoxGeometry(1.5, 1.1, 1.15, 4, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x276be0, roughness: 0.35 })
    );
    client.position.set(-2.55, 0.56, -0.35);
    client.castShadow = true;
    addInspectable(
      client,
      '城市站况牌客户端：发送 HTTP GET 请求，解析嵌套 JSON 字段，还要同时检查 HTTP 状态码（200）和业务状态！',
      dynamicGroup,
      interactiveObjects
    );
    const cTag = makeSpatialNode(`<code>GET /api/stations</code><span>客户端请求</span>`, 'spatial-chip spatial-chip--tray');
    cTag.position.set(-2.55, 1.65, -0.35);
    dynamicGroup.add(cTag);

    const server = new THREE.Mesh(
      new RoundedBoxGeometry(1.55, 1.95, 1.25, 4, 0.16),
      new THREE.MeshStandardMaterial({
        color: isTimeoutStep ? 0xc42828 : 0x5b4be7,
        roughness: 0.3,
      })
    );
    server.position.set(2.55, 0.98, -0.35);
    server.castShadow = true;
    addInspectable(
      server,
      isTimeoutStep
        ? '服务器超时（TimeoutError）！绝不能把失联误显示成 0 辆车，应降级读取带时间戳的本地缓存！'
        : '远端 API 服务器：返回 HTTP 200 OK + JSON 数据包，需按接口契约校验必需字段！',
      dynamicGroup,
      interactiveObjects
    );
    const sTag = makeSpatialNode(
      isTimeoutStep ? `<code>TimeoutError</code><span>失联勿报 0 辆！</span>` : `<code>200 OK · JSON</code><span>API 响应服务器</span>`,
      `spatial-chip ${isTimeoutStep ? 'spatial-chip--danger' : 'spatial-chip--var'}`
    );
    sTag.position.set(2.55, 2.45, -0.35);
    dynamicGroup.add(sTag);

    // Local Timestamped Cache Box in front
    const cache = new THREE.Mesh(
      new RoundedBoxGeometry(1.9, 0.62, 0.95, 4, 0.12),
      new THREE.MeshStandardMaterial({ color: 0xf5a524, roughness: 0.35 })
    );
    cache.position.set(0, 0.32, 1.7);
    cache.castShadow = true;
    addInspectable(
      cache,
      '带时间戳本地缓存（updated_at）：接口超时或故障时展示最近一次有效数据并标注更新时间！',
      dynamicGroup,
      interactiveObjects
    );
    const caTag = makeSpatialNode(`<code>带时间戳缓存兜底</code><span>超时降级展示</span>`, 'spatial-chip spatial-chip--warn');
    caTag.position.set(0, 1.08, 1.7);
    dynamicGroup.add(caTag);

    dynamicGroup.add(
      createCurvedBeam(new THREE.Vector3(-1.7, 0.85, -0.55), new THREE.Vector3(1.7, 1.15, -0.55), 0x3b82f6, 0.75),
      createCurvedBeam(new THREE.Vector3(1.7, 0.95, -0.15), new THREE.Vector3(-1.7, 0.65, -0.15), isTimeoutStep ? 0xc42828 : 0x10b981, 0.55)
    );
    return true;
  }

  // =========================================================
  // CH 17: 数据筛选、排序汇总与图表可视化 (rebalance.py)
  // =========================================================
  if (chId === 17) {
    const stations = [
      { name: '东站', val: 1, color: 0xc42828, urgent: true },
      { name: '北站', val: 2, color: 0xe85d2a, urgent: true },
      { name: '广场', val: 4, color: 0xf5a524, urgent: false },
      { name: '南站', val: 6, color: 0x276be0, urgent: false },
      { name: '西站', val: 8, color: 0x0c8c6c, urgent: false },
    ];
    // Zero-baseline base plate
    const axisBase = new THREE.Mesh(
      new RoundedBoxGeometry(6.4, 0.14, 1.6, 2, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x1e3550, roughness: 0.5 })
    );
    axisBase.position.set(0, 0.07, 0.2);
    dynamicGroup.add(axisBase);

    stations.forEach((st, i) => {
      const x = -2.4 + i * 1.2;
      const h = 0.35 + st.val * 0.28;
      const bar = new THREE.Mesh(
        new RoundedBoxGeometry(0.82, h, 0.82, 3, 0.1),
        new THREE.MeshStandardMaterial({ color: st.color, roughness: 0.3 })
      );
      bar.position.set(x, 0.14 + h / 2, 0.2);
      bar.castShadow = true;
      addInspectable(
        bar,
        `${st.name}（剩 ${st.val} 辆）：用 sorted(data, key=...) 按缺车程度升序排列，零基线柱状图绝不夸大差距！`,
        dynamicGroup,
        interactiveObjects
      );
      const bTag = makeSpatialNode(
        `<code>${st.name} ${st.val}辆</code>${st.urgent ? '<span>优先补车</span>' : ''}`,
        `spatial-chip ${st.urgent ? 'spatial-chip--danger' : 'spatial-chip--var'}`
      );
      bTag.position.set(x, h + 0.65, 0.2);
      dynamicGroup.add(bTag);
    });
    return true;
  }

  // =========================================================
  // CH 18–19: 大模型结构化输出与 AI Agent 工具调用闭环
  // =========================================================
  if (chId === 18 || chId === 19) {
    // Central glowing Agent / LLM Core
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.88, 0),
      new THREE.MeshStandardMaterial({
        color: 0x5b4be7,
        emissive: 0x4338ca,
        emissiveIntensity: 0.45,
        roughness: 0.2,
      })
    );
    core.position.set(0, 1.15, -0.35);
    core.castShadow = true;
    addInspectable(
      core,
      chId === 18
        ? '大模型结构化输出：解析意图 intent 与槽位参数，严格校验 JSON 字段并在缺少信息时追问补全！'
        : 'AI Agent 核心调度环：最多执行 MAX_STEPS 步有界循环，只允许调用白名单里的只读工具，并对返回值逐项溯源核验！',
      dynamicGroup,
      interactiveObjects
    );
    const coreTag = makeSpatialNode(
      chId === 18
        ? `<code>intent + JSON 校验</code><span>多轮状态 state 补全</span>`
        : `<code>City Agent · MAX_STEPS</code><span>受控工具调用闭环</span>`,
      'spatial-chip spatial-chip--tray'
    );
    coreTag.position.set(0, 2.35, -0.35);
    dynamicGroup.add(coreTag);

    // 3 Tool Pedestals around the core (2 Whitelisted Read-Only + 1 Blocked)
    const tools = [
      { label: 'get_bikes()', sub: '✅ 只读白名单', x: -2.55, z: 1.15, color: 0x0c8c6c, ok: true },
      { label: 'get_bakery()', sub: '✅ 只读白名单', x: 0, z: 1.95, color: 0x276be0, ok: true },
      { label: 'delete_db()', sub: '🚫 拦截禁止', x: 2.55, z: 1.15, color: 0xc42828, ok: false },
    ];
    tools.forEach((tl) => {
      const ped = new THREE.Mesh(
        new RoundedBoxGeometry(1.42, 0.72, 0.95, 4, 0.14),
        new THREE.MeshStandardMaterial({ color: tl.color, roughness: 0.32 })
      );
      ped.position.set(tl.x, 0.38, tl.z);
      ped.castShadow = true;
      addInspectable(
        ped,
        tl.ok
          ? `工具 ${tl.label}（白名单允许）：由受控分派器执行后返回真实数据，再与最终回答字段溯源比对！`
          : `危险动作 ${tl.label}：不在只读白名单中，被受控分派层直接拦截拒绝！`,
        dynamicGroup,
        interactiveObjects
      );
      const tTag = makeSpatialNode(
        `<code>${tl.label}</code><span>${tl.sub}</span>`,
        `spatial-chip ${tl.ok ? 'spatial-chip--var' : 'spatial-chip--danger'}`
      );
      tTag.position.set(tl.x, 1.2, tl.z);
      dynamicGroup.add(tTag);

      dynamicGroup.add(
        createCurvedBeam(
          new THREE.Vector3(0, 1.05, -0.2),
          new THREE.Vector3(tl.x, 0.72, tl.z),
          tl.ok ? 0x10b981 : 0xc42828,
          0.55
        )
      );
    });
    return true;
  }

  // Fallback for any unexpected chapter id (none currently)
  void escapeHtml;
  return false;
}
