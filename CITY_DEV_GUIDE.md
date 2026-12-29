# See Python 3D City — Development & Reuse Guide

本指南用于帮助新会话或开发者快速复用、改造和部署 `see-python` 的 3D 城市沙盘工程（`https://koen-chen.github.io/see-python/`）。

---

## 1. 目录结构速览

| 路径 | 职责 |
|---|---|
| `scripts/blender/build_city_v11_preview.py` | **3D 城市总装与生产导出入口**：岛屿、S 形河道、长跨拱桥、路网、18 盏路灯、绿化、零碰撞审计 `audit()` 与 `export_v11_production()` |
| `scripts/blender/build_city_diorama.py` | 基础几何原语库（`box`/`cyl`/`rod`/`hoop`/`loft`/`strip`/`tree`/`bench`/`lamp`/`cafe_set`）与碰撞 JSON 导出工具 |
| `scripts/blender/buildings/b01_bakery.py` ~ `b19_city_hq.py` | **18 栋独立建筑模块**（可单独运行 `showcase()` 渲染特写，也可被总装脚本按 1:1 真实米制装配） |
| `scripts/blender/buildings/python_monument.py` | 19 号地块的 Python 纪念碑，由 `build_python_monument` 生成主体和独立旋转的徽标子网格 |
| `scripts/blender/buildings/river_lamp.py` | 沿河 10 盏直杆顶装复古铁艺灯独立模块（`BULB_X = 0.0`, `BULB_Z = 1.06`） |
| `scripts/blender/buildings/signage.py` | 中文 3D 招牌文字生成工具（使用系统字体 `/System/Library/Fonts/STHeiti Medium.ttc`） |
| `public/models/city_v11.glb` | 导出的 Draco 压缩生产级 3D 城市模型 |
| `src/data/cityBuildings.json` | 自动导出的 18 栋建筑 Three.js Y-up 包围盒与坐标 |
| `src/data/cityColliders.json` | 自动导出的建筑/树木/座椅/路灯精确多边形与圆杆碰撞体 |
| `src/data/cityTrafficPaths.json` | 自动导出的无人穿梭车闭合巡航路线 |
| `src/components/CityWorld3D.tsx` | Three.js 场景渲染、昼夜光照切换、招牌自发光控制、拱桥高程同步、机器人 A* 寻路、游艇、1 枚沿河漂移的浮标、1 辆无人穿梭车与无人机动画 |
| `src/lib/bayOcean.ts` | 海湾水面、岸线浪花、三艘帆船、北跨海桥、对岸都会与远山。由城市组件同步昼夜、逐帧更新并释放资源，天空与星月由 `threeHelpers.ts` 的 `createBaySky` 提供 |
| `src/lib/cityCollision.ts` | 机器人碰撞解析与 A* 寻路引擎（岛屿边界 `±15.8 × ±10.2`） |
| `src/styles/main.css` | 全局与昼夜模式（`.game-viewport--night`）UI 样式与文字配色 |

---

## 2. 坐标系与尺寸约定（核心防坑）

- **岛屿尺寸**：`33.0 m × 21.6 m`（Blender 中 `X ∈ [-16.5, +16.5]`, `Y ∈ [-10.8, +10.8]`，Z 向上）。
- **东岸游艇码头**：`buildings/east_yacht_marina.py` 在 E02 与 E03 之间生成固定的 `East_Yacht_Marina` 和独立的 `East_Yacht`。入口铺装从人行道延至 X=16.5 的海堤。游艇以 Blender 坐标 (19.23, −0.638, −0.125) 为水线原点，Three.js 只对游艇施加起伏和摇摆，并按昼夜切换码头灯、舱灯与航行灯。两者均不计入 18 栋章节建筑或陆地碰撞体。
- **海湾岸线**：`coastal_foundation()` 独立生成压顶、海堤、潮间带礁石与延至 −2.35 m 的水下台地。保留原岛面网格名供草地检测。修改岸线时同步 `bayOcean.ts` 的圆角矩形（半宽 16.5、半深 10.8、圆角 3.6 m）与两端河口（半宽 1.02 m）。海面基准 −0.125 m，河口抬至 −0.095 m，岛内由运河网格接管。
- **Blender → Three.js 坐标转换**（导出启用 `export_yup=True`）：
  - `three.x = blender.x`
  - `three.y = blender.z`（高度）
  - `three.z = -blender.y`
- **建筑朝向（`SITES` 中 `yaw` 角度）**：
  - `0°`：朝南（Blender `-Y`，Three.js `+Z`）
  - `90°`：朝东（`+X`）
  - `-90°`：朝西（`-X`）
  - `180°`：朝北（Blender `+Y`，Three.js `-Z`）
  - 修改任意建筑朝向时，需同步更新 `CityWorld3D.tsx` 中的 `EAST_FACING` / `WEST_FACING` / `NORTH_FACING` 集合，确保机器人停靠在正门前。
- **跨河拱桥与路口高程**：
  - 南侧跨河桥（Blender `y = -9.0` / Three.js `z = +9.0`）采用水平平接 T 字路口（标高 `+0.16 m`）+ 四向纯一维缓坡 + 中部 `4.24 m` 净宽大跨拱券（桥冠 `+0.54 m`），东西两岸木栈道从桥下全线穿行。
  - 若修改 `build_city_v11_preview.py` 中的 `bridge_rise(x, y)` 参数，**必须同步修改** `CityWorld3D.tsx` 中的 `getBridgeRise(x, z)`，以保持无人车与机器人贴坡高度一致。

### 北侧跨海桥与大陆岸线

- 西区北大道在 Blender `(-9.20, 9)` 向北分岔。原车道保持平坦，北侧路缘开口为 `[-9.90, -8.50]`。`north_approach()` 从车道边缘 Y=9.49 接出缓坡，同时封住两侧人行道转角。高程由 0.021 m 升至 0.28 m。改坡时同步 `getBridgeRise()`。
- Blender 与 `crossBayBridge()` 共用 Three.js 接缝 `(−9.20, 0.28, −10.80)`，沥青宽 0.98 m，全宽 1.40 m。加载 GLB 并完成路面增强后调用 `bay.bindRoad()`，桥面与城内路面共用贴图和 3.2 m 平面 UV 尺度。
- 北岸 Y > 9.3、X 在 [−10.6, −7.8] 内按树冠和礁石外缘清空。`grassField.ts` 在 X 为 [−10.35, −8.05]、Z 为 [−10.8, −8.3] 的区域排除草丛和野花。跨海段作为景观保留，机器人边界和单车巡航路线不变。
- 单座 A 形塔位于 Z=−26，塔顶 Y=7.10，桥面最高 Y=1.65。桥在 Z≈−44.5 接入弧形海堤。远城用两层预模糊遮罩，红通道表示楼体，绿、蓝通道表示暖光与冷光。透明层按海面、远山、远楼、近楼的顺序绘制。倒影只在海堤半径以内计算，避免负距离导致亮带。
- 昼夜切换沿用 0.38 秒插值，`setNightBlend()` 只更新颜色和 uniform。新增湾区灯光不使用 PointLight。回归检查时等模型和招牌预热完成，记录首次点击前后 WebGL `compileShader` 次数，增量应为 0。W/S 缩放，A/D 横移。
- 全景验收可用 16:10 画幅、相机位置 (−18, 14, 35)、目标 (1.2, 2.2, −5)、垂直视角 38°。路口近景用位置 (−11.8, 4.4, −6.1)、目标 (−9.2, 0.15, −9.95)、视角 33°。验收机位不改变默认章节镜头。

---

## 3. 18 栋建筑与路灯清单

| 编号 | 建筑名称 | 模块文件 | 朝向 |
|---|---|---|---|
| 01 | 面包店 | `b01_bakery.py` | 南 (`0°`) |
| 02 | 智能便利店（24h 发光招牌） | `b02_convenience.py` | 南 (`0°`) |
| 03 | 咖啡厅 | `b03_kiosk.py` | 南 (`0°`) |
| 04 | 甜品外送屋 | `b04_dessert_delivery.py` | 南 (`0°`) |
| 05 | 城市照明控制塔 | `b05_lamp_tower.py` | 南 (`0°`) |
| 06 | 长途汽车站 | `b06_bus_terminal.py` | 西 (`-90°`) |
| 07 | 公交站台（贴西侧路边） | `b07_bus_stop.py` | 西 (`-90°`) |
| 08 | 萌宠驿站 | `b08_pet_station.py` | 南 (`0°`) |
| 09 | 星光小影院 | `b09_starlight_cinema.py` | 西 (`-90°`) |
| 10 | 城轨站 | `b10_metro_station.py` | 南 (`0°`) |
| 11 | 创客工坊 | `b11_maker_lab.py` | 东 (`90°`)，接图书馆对面步道 |
| 12 | 应急维修站 | `b12_emergency_station.py` | 南 (`0°`)，接南侧大道 |
| 13 | 图书馆 | `b13_library.py` | 西 (`-90°`) |
| 14 | 共享单车站 | `b14_bike_station.py` | 西 (`-90°`) |
| 15 | 智能快递分拣站 | `b15_parcel_sorter.py` | 北 (`180°`) |
| 16 | 通讯信号塔 | `b16_comm_tower.py` | 西 (`-90°`) |
| 17 | 气象站 | `b17_weather_station.py` | 南 (`0°`) |
| 18 | 科技大厦 | `b19_city_hq.py` | 南 (`0°`) |

- **18 科技大厦**沿用 `b19_city_hq.py`，导出为 `Building_18`，东北地块为 `(12.52, 6.05, 0, 3.7)`。
- **19 号地块 · Python 纪念碑**位于罗盘广场西侧，Blender 平面坐标为 `(5.52, -0.65)`，高程为 0，对应 Three.js `(5.52, 0, +0.65)`。朝向为 `0°`，前后两块「PYTHON 纪念碑」铭牌分别面向 Three.js `+Z` 和 `-Z`。铺石平台通过 0.90 m 宽的步道向南接入 `Transit promenade`（Blender `y = -3.55`），机器人在碑前的 Three.js `(x, z) = (5.52, 1.90)` 停靠。
  - 圆台直径 1.45 m，台面高 0.280 m，基座檐顶高 1.347 m。锥形碑身高 1.700 m，18 道黄铜里程条等距排列，每三道加宽一次。阶梯柱头顶高 3.347 m，双环外圈半径 0.676 m。含星尖包边的实测总高为 4.84970379 m，高于科技大厦的 4.416 m。重新导出后，按 GLB 顶点上界同步 `MONUMENT_3D.h`，进度牌与三轮烟花共用该高度，烟花起点高出碑顶 0.04 m。
  - `Python_Monument_Logo` 是主体的直接子网格，局部旋转中心在 Blender 为 `(0, 0, 3.990)`，Three.js 为 `(0, 3.990, 0)`。从上方看顺时针旋转，徽标最低点与莲冠间距为 9 mm。徽标所有顶点距旋转中心小于 0.570 m，内环净半径约 0.576 m，整圈旋转均有余量。点击时相机瞄准碑高的 53%。
  - 保持对象名 `Python_Monument` 和字符串设施键 `"Monument"`。碰撞导出器按网格投影生成同名多边形，`cityBuildings.json` 仅包含章节 1–18。
- 15 号建筑门楣写作「智能快递分拣站」，16 号建筑门楣使用简称「通讯塔」。
- **18 盏路灯**：
  - 沿河 10 盏复古铁艺灯：`RiverLamp_01`–`RiverLamp_10`（等距 `Y = -6.6, -2.7, 1.2, 5.1, 9.0`，用于第 05 章循环点亮演示；**切勿更改命名**）。
  - 东西外环道 8 盏现代路灯：`RoadLamp_W01`–`W04`（`x = -15.84`）、`RoadLamp_E01`–`E04`（`x = +15.84`）。

---

## 4. 昼夜灯光与发光材质规范

- **Python 纪念碑**在 90/90 或手动预览时用 0.7 秒平滑点亮。仅在纪念碑节点下按材质名匹配。下表强度依次为 Blender 导出值、Three.js 白天点亮值和夜间点亮值。

  | 部位 | 材质 | 导出 | 白天 | 夜间 |
  |---|---|---:|---:|---:|
  | 徽标蓝 | `City.2f7cf6` | 0.72 | 1.05 | 1.35 |
  | 徽标金 | `City.ffc933` | 0.54 | 0.95 | 1.25 |
  | 星冠与菱形晶体 | `City.7ef6e8` | 1.90 | 1.45 | 1.85 |
  | 琥珀金灯带 | `City.ffd978` | 1.65 | 1.85 | 2.20 |
  | 双面铭文 | `City.fff7df` | 0.95 | 0.95 | 1.55 |
  | 四枚卤素透镜 | `City.ffe8a6` | 2.40 | 2.40 | 3.20 |

  - 两级台阶、基座与柱头檐口及四角灯带嵌入深蓝色 `City.0c203a` 灯槽，露光宽度 19–20 mm。待机时灯带呈深青灰，徽标为哑光蓝灰与旧铜色，铭文保留乳白色。夜间待机仅透镜微亮，铭牌保留弱照明。
  - 每面两只地灯共用一个带遮罩的短程 `SpotLight`。地灯转轴相对碑底为 `(±0.195, 0.382, ±0.530)`，沿光轴前移 0.05 m 到透镜。四束渐隐光锥从透镜到对应铭牌中心 `(5.52, 0.831, 0.65 ± 0.275)`，长度约 0.502 m，末端截面与铭牌共面。修改灯位时同步 Blender 的 `_uplights()` 与 Three.js 的 `createPlaqueBeams()`。
  - 点亮时 12 颗金青色八面体绕徽标公转，另有 10 颗金蓝微粒沿碑身上升。三轮烟花和彩带从星尖上方发射。

- **路灯灯泡材质**：沿河与道路路灯灯泡统一使用 `c.HONEY`（导出材质名 `City.ffe2a2*`），`CityWorld3D.tsx` 会在白天自动熄灭（`0.06`）、夜晚高亮（`4.8`）并叠加金色光晕与地面光池。
- **02 智能便利店招牌**：使用独立发光材质 `City.fffff6`（白底灯箱，夜景 `1.05`）与 `City.008f4c` / `City.f2540c`（高饱和绿字 `24` 与橙袋，夜景 `0.55`），避免 ACES 色调映射泛白；不要在招牌正面叠放白色 Sprite 光晕。
- **建筑玻璃内透**：`CityWorld3D.tsx` 会自动检测建筑内 `transparent && opacity < 0.72` 的玻璃材质，在夜景下按区域赋予暖黄或冷青室内灯光。

---

## 5. 标准修改、导出与部署工作流

### ① 用 Blender 重新导出 GLB 与全部 JSON
> 注意：macOS 下 Blender 需在沙箱外运行。

```bash
cd scripts/blender && /Applications/Blender.app/Contents/MacOS/Blender --background --python-expr \
  "import sys; sys.path.insert(0, '.'); import build_city_v11_preview as v; \
   v.export_v11_production('../../public/models/city_v11.glb', \
   '../../src/data/cityColliders.json', \
   '../../src/data/cityTrafficPaths.json', \
   '../../src/data/cityBuildings.json')"
```

导出过程中会自动执行 `audit()`，确认输出包含：
- `PASS: monument 1.449224 x 1.449224 x 4.84970379 m, logo pivot 3.990 m`（倒角后尺寸，另核验六种发光材质和全城最高限制）
- `PASS: 18 lamps (10 river, 8 road)`
- `PASS: 18 aligned entrances, 28 pedestrian paths`
- `PASS: ... footprints, zero collisions`

### ② 清理缓存并构建前端
```bash
find scripts/blender -type d -name __pycache__ -prune -exec rm -rf {} +
npx tsc --noEmit && npm run build
```

### ③ 离线验证 18 栋建筑与纪念碑寻路全可达（可选，耗时 <1s）
```bash
(
  set -e
  tmp=$(mktemp -d)
  trap 'rm -f "$tmp/col.cjs"; rmdir "$tmp"' EXIT
  ./node_modules/.bin/esbuild src/lib/cityCollision.ts --bundle --platform=node --format=cjs --outfile="$tmp/col.cjs"
  node - "$tmp/col.cjs" <<'JS'
const col = require(process.argv[2])
const buildings = require('./src/data/cityBuildings.json')
function stand(b) {
  let {x, z} = b
  if (b.chapterId === 12) { x += b.w / 2 + 0.85; z -= 0.32 }
  else if ([6, 7, 9, 13, 14, 16].includes(b.chapterId)) x -= b.w / 2 + 0.85
  else if (b.chapterId === 15) z -= b.d / 2 + 0.85
  else {
    x += ({1: -0.438, 2: -0.26, 4: 0.46, 11: -0.38})[b.chapterId] ?? 0
    z += b.d / 2 + 0.85
  }
  return col.resolveRobotCollision(x, z, col.ROBOT_COLLISION_RADIUS + 0.14)
}
const start = stand(buildings[0])
function reached(goal) {
  let p = start
  const path = col.findCityPath(p.x, p.z, goal.x, goal.z)
  if (!path.length) return false
  for (const q of path) {
    p = col.moveRobotWithCollision(p.x, p.z, q.x, q.z)
    if (p.collided) return false
  }
  return Math.hypot(p.x - goal.x, p.z - goal.z) < 1e-6
}
const ok = buildings.filter(b => reached(stand(b))).length
const monument = reached({x: 5.52, z: 1.90})
console.log('Reachability:', ok + '/' + buildings.length)
console.log('Python_Monument:', monument)
if (ok !== 18 || buildings.length !== 18 || !monument) process.exit(1)
JS
)
```

### ④ 提交并自动部署到 GitHub Pages
推送至 `main` 分支后，GitHub Actions（`Deploy See Python to GitHub Pages`）会自动构建并发布到 `https://koen-chen.github.io/see-python/`。

---

## 6. 复用为新项目的快速切入点
- **换学科/换主题**：替换 `src/data/curriculum.json`（或课程同步脚本 `scripts/sync-lessons.mjs`），并在 `scripts/blender/buildings/bXX_*.py` 中更新对应建筑外观与中文招牌。
- **单栋建筑快速预览**：表中 18 栋建筑 及 `river_lamp.py` 均支持单独运行 `Blender --background --python scripts/blender/buildings/bXX_*.py` 渲染高清特写图。
