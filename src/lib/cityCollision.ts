import rawColliders from '../data/cityColliders.json';

export const ROBOT_COLLISION_RADIUS = 0.25;

const ISLAND_MIN_X = -15.8;
const ISLAND_MAX_X = 15.8;
const ISLAND_MIN_Z = -10.2;
const ISLAND_MAX_Z = 10.2;

interface Edge2D {
  ax: number;
  az: number;
  bx: number;
  bz: number;
  dx: number;
  dz: number;
  lenSq: number;
  nx: number; // outward unit normal X
  nz: number; // outward unit normal Z
}

interface ConvexCollider {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  edges: Edge2D[];
}

interface CircleCollider {
  id: string;
  x: number;
  z: number;
  r: number;
}

function buildColliders(): ConvexCollider[] {
  const result: ConvexCollider[] = [];
  for (const item of rawColliders.colliders) {
    const pts = item.points;
    if (pts.length < 3) continue;

    // Ensure CCW winding in (x, z) so outward normal is (dz, -dx) / len
    let area = 0;
    for (let i = 0; i < pts.length; i++) {
      const [x1, z1] = pts[i];
      const [x2, z2] = pts[(i + 1) % pts.length];
      area += x1 * z2 - x2 * z1;
    }
    const ordered = area >= 0 ? pts : [...pts].reverse();

    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    const edges: Edge2D[] = [];

    for (let i = 0; i < ordered.length; i++) {
      const [ax, az] = ordered[i];
      const [bx, bz] = ordered[(i + 1) % ordered.length];
      if (ax < minX) minX = ax;
      if (ax > maxX) maxX = ax;
      if (az < minZ) minZ = az;
      if (az > maxZ) maxZ = az;

      const dx = bx - ax;
      const dz = bz - az;
      const lenSq = dx * dx + dz * dz;
      const len = Math.sqrt(lenSq);
      if (len < 1e-6) continue;
      edges.push({
        ax,
        az,
        bx,
        bz,
        dx,
        dz,
        lenSq,
        nx: dz / len,
        nz: -dx / len,
      });
    }

    result.push({ id: item.id, minX, maxX, minZ, maxZ, edges });
  }
  return result;
}

const COLLIDERS: ConvexCollider[] = buildColliders();
const CIRCLES: CircleCollider[] = (rawColliders.circles ?? []) as CircleCollider[];

export function clampToIsland(x: number, z: number): { x: number; z: number } {
  return {
    x: Math.max(ISLAND_MIN_X, Math.min(ISLAND_MAX_X, x)),
    z: Math.max(ISLAND_MIN_Z, Math.min(ISLAND_MAX_Z, z)),
  };
}

/**
 * Returns true if a circle centered at (x, z) with given radius intersects any building or tree collider.
 */
export function isPointBlocked(
  x: number,
  z: number,
  radius: number = ROBOT_COLLISION_RADIUS
): boolean {
  for (const c of CIRCLES) {
    const minD = radius + c.r;
    const dx = x - c.x;
    const dz = z - c.z;
    if (dx * dx + dz * dz < minD * minD) return true;
  }

  const rSq = radius * radius;
  for (const poly of COLLIDERS) {
    if (
      x < poly.minX - radius ||
      x > poly.maxX + radius ||
      z < poly.minZ - radius ||
      z > poly.maxZ + radius
    ) {
      continue;
    }

    let maxSignedDist = -Infinity;
    for (const e of poly.edges) {
      const d = (x - e.ax) * e.nx + (z - e.az) * e.nz;
      if (d > maxSignedDist) maxSignedDist = d;
    }
    if (maxSignedDist <= 0) return true; // strictly inside polygon
    if (maxSignedDist >= radius) continue; // separating axis proves clear

    // Check exact closest point on polygon boundary
    for (const e of poly.edges) {
      let t = ((x - e.ax) * e.dx + (z - e.az) * e.dz) / e.lenSq;
      if (t < 0) t = 0;
      else if (t > 1) t = 1;
      const qx = e.ax + t * e.dx;
      const qz = e.az + t * e.dz;
      const distSq = (x - qx) * (x - qx) + (z - qz) * (z - qz);
      if (distSq < rSq) return true;
    }
  }
  return false;
}

/**
 * Resolves circle-vs-convex-polygon collisions across all buildings & fountain,
 * producing exact non-penetrating wall-sliding movement.
 */
export function resolveRobotCollision(
  x: number,
  z: number,
  radius: number = ROBOT_COLLISION_RADIUS
): { x: number; z: number; collided: boolean } {
  let px = Math.max(ISLAND_MIN_X, Math.min(ISLAND_MAX_X, x));
  let pz = Math.max(ISLAND_MIN_Z, Math.min(ISLAND_MAX_Z, z));
  let collided = false;
  const rSq = radius * radius;

  for (let iter = 0; iter < 6; iter++) {
    let anyPush = false;
    for (const poly of COLLIDERS) {
      if (
        px < poly.minX - radius ||
        px > poly.maxX + radius ||
        pz < poly.minZ - radius ||
        pz > poly.maxZ + radius
      ) {
        continue;
      }

      let maxSignedDist = -Infinity;
      let bestEdge: Edge2D | null = null;
      for (const e of poly.edges) {
        const d = (px - e.ax) * e.nx + (pz - e.az) * e.nz;
        if (d > maxSignedDist) {
          maxSignedDist = d;
          bestEdge = e;
        }
      }

      if (maxSignedDist <= 0 && bestEdge) {
        // Center is inside polygon: eject outward along nearest face normal
        const push = radius - maxSignedDist + 0.002;
        px += bestEdge.nx * push;
        pz += bestEdge.nz * push;
        collided = true;
        anyPush = true;
        continue;
      }

      if (maxSignedDist >= radius) continue;

      // Center is outside polygon: find closest point on perimeter for smooth rounded corner sliding
      let bestDistSq = Infinity;
      let bestQx = px;
      let bestQz = pz;
      for (const e of poly.edges) {
        let t = ((px - e.ax) * e.dx + (pz - e.az) * e.dz) / e.lenSq;
        if (t < 0) t = 0;
        else if (t > 1) t = 1;
        const qx = e.ax + t * e.dx;
        const qz = e.az + t * e.dz;
        const distSq = (px - qx) * (px - qx) + (pz - qz) * (pz - qz);
        if (distSq < bestDistSq) {
          bestDistSq = distSq;
          bestQx = qx;
          bestQz = qz;
        }
      }

      if (bestDistSq < rSq) {
        const dist = Math.sqrt(bestDistSq);
        if (dist > 1e-6) {
          const push = (radius - dist + 0.001) / dist;
          px += (px - bestQx) * push;
          pz += (pz - bestQz) * push;
        } else if (bestEdge) {
          px += bestEdge.nx * (radius + 0.002);
          pz += bestEdge.nz * (radius + 0.002);
        }
        collided = true;
        anyPush = true;
      }
    }

    // Resolve circle-vs-circle collisions against all 62 trees (smooth sliding around trunks)
    for (const c of CIRCLES) {
      const minD = radius + c.r;
      const dx = px - c.x;
      const dz = pz - c.z;
      const distSq = dx * dx + dz * dz;
      if (distSq < minD * minD) {
        const dist = Math.sqrt(distSq);
        if (dist > 1e-6) {
          const push = (minD - dist + 0.001) / dist;
          px += dx * push;
          pz += dz * push;
        } else {
          px += minD + 0.002;
        }
        collided = true;
        anyPush = true;
      }
    }

    px = Math.max(ISLAND_MIN_X, Math.min(ISLAND_MAX_X, px));
    pz = Math.max(ISLAND_MIN_Z, Math.min(ISLAND_MAX_Z, pz));
    if (!anyPush) break;
  }

  return { x: px, z: pz, collided };
}

/**
 * Sub-stepped movement so the robot can never tunnel through corners even on low FPS frames.
 */
export function moveRobotWithCollision(
  fromX: number,
  fromZ: number,
  toX: number,
  toZ: number,
  radius: number = ROBOT_COLLISION_RADIUS
): { x: number; z: number; collided: boolean } {
  const dx = toX - fromX;
  const dz = toZ - fromZ;
  const dist = Math.hypot(dx, dz);
  const steps = Math.max(1, Math.ceil(dist / 0.12));

  let cx = fromX;
  let cz = fromZ;
  let anyCollided = false;

  for (let i = 1; i <= steps; i++) {
    const res = resolveRobotCollision(
      cx + dx / steps,
      cz + dz / steps,
      radius
    );
    cx = res.x;
    cz = res.z;
    if (res.collided) anyCollided = true;
  }

  return { x: cx, z: cz, collided: anyCollided };
}

function isSegmentClear(
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  radius: number
): boolean {
  const dist = Math.hypot(x1 - x0, z1 - z0);
  const samples = Math.max(2, Math.ceil(dist / 0.08));
  for (let i = 1; i <= samples; i++) {
    const f = i / samples;
    if (isPointBlocked(x0 + (x1 - x0) * f, z0 + (z1 - z0) * f, radius)) {
      return false;
    }
  }
  return true;
}

// Precomputed lightweight 2D A* navigation grid for click-to-glide obstacle avoidance
const GRID_STEP = 0.25;
const GRID_MIN_X = -16.0;
const GRID_MIN_Z = -10.4;
const GRID_W = Math.floor((16.0 - GRID_MIN_X) / GRID_STEP) + 1;
const GRID_H = Math.floor((10.4 - GRID_MIN_Z) / GRID_STEP) + 1;

const BLOCKED_GRID = new Uint8Array(GRID_W * GRID_H);
for (let gz = 0; gz < GRID_H; gz++) {
  const wz = GRID_MIN_Z + gz * GRID_STEP;
  for (let gx = 0; gx < GRID_W; gx++) {
    const wx = GRID_MIN_X + gx * GRID_STEP;
    if (
      wx < ISLAND_MIN_X ||
      wx > ISLAND_MAX_X ||
      wz < ISLAND_MIN_Z ||
      wz > ISLAND_MAX_Z ||
      isPointBlocked(wx, wz, ROBOT_COLLISION_RADIUS + 0.05)
    ) {
      BLOCKED_GRID[gz * GRID_W + gx] = 1;
    }
  }
}

function worldToGrid(x: number, z: number): [number, number] {
  const gx = Math.max(
    0,
    Math.min(GRID_W - 1, Math.round((x - GRID_MIN_X) / GRID_STEP))
  );
  const gz = Math.max(
    0,
    Math.min(GRID_H - 1, Math.round((z - GRID_MIN_Z) / GRID_STEP))
  );
  return [gx, gz];
}

function gridToWorld(gx: number, gz: number): { x: number; z: number } {
  return {
    x: GRID_MIN_X + gx * GRID_STEP,
    z: GRID_MIN_Z + gz * GRID_STEP,
  };
}

function nearestFreeCell(gx: number, gz: number): [number, number] | null {
  if (!BLOCKED_GRID[gz * GRID_W + gx]) return [gx, gz];
  for (let r = 1; r <= 6; r++) {
    let best: [number, number] | null = null;
    let bestD = Infinity;
    for (let dz = -r; dz <= r; dz++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) !== r && Math.abs(dz) !== r) continue;
        const nx = gx + dx;
        const nz = gz + dz;
        if (nx < 0 || nx >= GRID_W || nz < 0 || nz >= GRID_H) continue;
        if (!BLOCKED_GRID[nz * GRID_W + nx]) {
          const d = dx * dx + dz * dz;
          if (d < bestD) {
            bestD = d;
            best = [nx, nz];
          }
        }
      }
    }
    if (best) return best;
  }
  return null;
}

const NEIGHBORS: [number, number, number][] = [
  [1, 0, 1],
  [-1, 0, 1],
  [0, 1, 1],
  [0, -1, 1],
  [1, 1, Math.SQRT2],
  [1, -1, Math.SQRT2],
  [-1, 1, Math.SQRT2],
  [-1, -1, Math.SQRT2],
];

/**
 * Computes a collision-free path around buildings from (startX, startZ) to (goalX, goalZ).
 */
export function findCityPath(
  startX: number,
  startZ: number,
  goalX: number,
  goalZ: number
): { x: number; z: number }[] {
  const safeStart = resolveRobotCollision(startX, startZ, ROBOT_COLLISION_RADIUS);
  const safeGoal = resolveRobotCollision(goalX, goalZ, ROBOT_COLLISION_RADIUS + 0.05);

  if (
    isSegmentClear(
      safeStart.x,
      safeStart.z,
      safeGoal.x,
      safeGoal.z,
      ROBOT_COLLISION_RADIUS + 0.02
    )
  ) {
    return [{ x: safeGoal.x, z: safeGoal.z }];
  }

  const sCell = nearestFreeCell(...worldToGrid(safeStart.x, safeStart.z));
  const gCell = nearestFreeCell(...worldToGrid(safeGoal.x, safeGoal.z));
  if (!sCell || !gCell) {
    return [{ x: safeGoal.x, z: safeGoal.z }];
  }

  const total = GRID_W * GRID_H;
  const startIdx = sCell[1] * GRID_W + sCell[0];
  const goalIdx = gCell[1] * GRID_W + gCell[0];

  const gScore = new Float32Array(total).fill(Infinity);
  const fScore = new Float32Array(total).fill(Infinity);
  const cameFrom = new Int32Array(total).fill(-1);
  const closed = new Uint8Array(total);
  const inOpen = new Uint8Array(total);

  gScore[startIdx] = 0;
  fScore[startIdx] = Math.hypot(gCell[0] - sCell[0], gCell[1] - sCell[1]);

  // Simple binary min-heap on fScore
  const heap: number[] = [startIdx];
  inOpen[startIdx] = 1;

  const heapPush = (node: number) => {
    heap.push(node);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (fScore[heap[p]] <= fScore[heap[i]]) break;
      const tmp = heap[p];
      heap[p] = heap[i];
      heap[i] = tmp;
      i = p;
    }
  };

  const heapPop = (): number => {
    const top = heap[0];
    const last = heap.pop()!;
    if (heap.length > 0) {
      heap[0] = last;
      let i = 0;
      const n = heap.length;
      while (true) {
        const l = i * 2 + 1;
        const r = i * 2 + 2;
        let smallest = i;
        if (l < n && fScore[heap[l]] < fScore[heap[smallest]]) smallest = l;
        if (r < n && fScore[heap[r]] < fScore[heap[smallest]]) smallest = r;
        if (smallest === i) break;
        const tmp = heap[i];
        heap[i] = heap[smallest];
        heap[smallest] = tmp;
        i = smallest;
      }
    }
    return top;
  };

  let targetIdx = startIdx;
  let bestHeuristic = Math.hypot(gCell[0] - sCell[0], gCell[1] - sCell[1]);
  let reachedGoal = false;

  while (heap.length > 0) {
    const cur = heapPop();
    if (cur === goalIdx) {
      targetIdx = goalIdx;
      reachedGoal = true;
      break;
    }
    if (closed[cur]) continue;
    closed[cur] = 1;

    const cx = cur % GRID_W;
    const cz = (cur - cx) / GRID_W;
    const h = Math.hypot(gCell[0] - cx, gCell[1] - cz);
    if (h < bestHeuristic) {
      bestHeuristic = h;
      targetIdx = cur;
    }

    for (const [dx, dz, cost] of NEIGHBORS) {
      const nx = cx + dx;
      const nz = cz + dz;
      if (nx < 0 || nx >= GRID_W || nz < 0 || nz >= GRID_H) continue;
      const nIdx = nz * GRID_W + nx;
      if (closed[nIdx] || BLOCKED_GRID[nIdx]) continue;
      // Prevent diagonal corner cutting through two adjacent blocked cells
      if (
        dx !== 0 &&
        dz !== 0 &&
        (BLOCKED_GRID[cz * GRID_W + nx] || BLOCKED_GRID[nz * GRID_W + cx])
      ) {
        continue;
      }

      const tentativeG = gScore[cur] + cost;
      if (tentativeG < gScore[nIdx]) {
        cameFrom[nIdx] = cur;
        gScore[nIdx] = tentativeG;
        fScore[nIdx] = tentativeG + Math.hypot(gCell[0] - nx, gCell[1] - nz);
        heapPush(nIdx);
        inOpen[nIdx] = 1;
      }
    }
  }

  // Reconstruct raw grid waypoints (if exact goal cell is inside an unreachable tight pocket,
  // navigate smoothly to the closest reachable unobstructed cell right next to it!)
  const rawPath: { x: number; z: number }[] = [];
  let cur = targetIdx;
  while (cur !== -1) {
    const cx = cur % GRID_W;
    const cz = (cur - cx) / GRID_W;
    rawPath.push(gridToWorld(cx, cz));
    cur = cameFrom[cur];
  }
  rawPath.reverse();
  if (
    rawPath.length > 0 &&
    isSegmentClear(
      safeStart.x,
      safeStart.z,
      rawPath[0].x,
      rawPath[0].z,
      ROBOT_COLLISION_RADIUS + 0.01
    )
  ) {
    rawPath.unshift({ x: safeStart.x, z: safeStart.z });
  }
  if (
    reachedGoal &&
    rawPath.length > 0 &&
    isSegmentClear(
      rawPath[rawPath.length - 1].x,
      rawPath[rawPath.length - 1].z,
      safeGoal.x,
      safeGoal.z,
      ROBOT_COLLISION_RADIUS + 0.01
    )
  ) {
    rawPath.push({ x: safeGoal.x, z: safeGoal.z });
  }

  // Line-of-sight string-pulling to turn grid steps into smooth natural trajectories
  const smooth: { x: number; z: number }[] = [];
  let anchor = 0;
  while (anchor < rawPath.length - 1) {
    let furthest = anchor + 1;
    for (let j = rawPath.length - 1; j > anchor + 1; j--) {
      if (
        isSegmentClear(
          rawPath[anchor].x,
          rawPath[anchor].z,
          rawPath[j].x,
          rawPath[j].z,
          ROBOT_COLLISION_RADIUS + 0.02
        )
      ) {
        furthest = j;
        break;
      }
    }
    smooth.push(rawPath[furthest]);
    anchor = furthest;
  }

  return smooth.length > 0 ? smooth : [{ x: safeGoal.x, z: safeGoal.z }];
}
