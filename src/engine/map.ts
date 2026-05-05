export type TileMap = number[][];

export function generateMap(size: number, density: number): TileMap {
  const map: TileMap = [];
  for (let y = 0; y < size; y++) {
    map[y] = [];
    for (let x = 0; x < size; x++) {
      if (x === 0 || y === 0 || x === size - 1 || y === size - 1) {
        map[y][x] = 1; // border wall
      } else {
        map[y][x] = Math.random() < density ? 1 : 0;
      }
    }
  }
  // ensure spawn area clear
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const ny = Math.floor(size / 2) + dy;
      const nx = Math.floor(size / 2) + dx;
      if (ny > 0 && ny < size - 1 && nx > 0 && nx < size - 1) {
        map[ny][nx] = 0;
      }
    }
  }
  return map;
}

export function isWall(map: TileMap, x: number, y: number): boolean {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  if (iy < 0 || iy >= map.length || ix < 0 || ix >= map[0].length) return true;
  return map[iy][ix] !== 0;
}

export function canPlace(map: TileMap, x: number, y: number): boolean {
  return !isWall(map, x, y) &&
    !isWall(map, x + 0.3, y) && !isWall(map, x - 0.3, y) &&
    !isWall(map, x, y + 0.3) && !isWall(map, x, y - 0.3);
}

export function findOpenTile(map: TileMap, size: number, avoid?: { x: number; y: number }): { x: number; y: number } {
  let tries = 0;
  while (tries++ < 500) {
    const x = 1 + Math.random() * (size - 2);
    const y = 1 + Math.random() * (size - 2);
    if (!isWall(map, x, y)) {
      if (avoid) {
        const dx = x - avoid.x;
        const dy = y - avoid.y;
        if (Math.sqrt(dx * dx + dy * dy) < 4) continue;
      }
      return { x, y };
    }
  }
  return { x: 1.5, y: 1.5 };
}

export function bfsPath(map: TileMap, from: { x: number; y: number }, to: { x: number; y: number }): { x: number; y: number } | null {
  const size = map.length;
  const sx = Math.floor(from.x), sy = Math.floor(from.y);
  const ex = Math.floor(to.x), ey = Math.floor(to.y);
  if (sx === ex && sy === ey) return null;

  const visited = new Uint8Array(size * size);
  const parent = new Int16Array(size * size).fill(-1);
  const queue: number[] = [sy * size + sx];
  visited[sy * size + sx] = 1;

  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let found = false;

  while (queue.length > 0) {
    const cur = queue.shift()!;
    const cx = cur % size, cy = Math.floor(cur / size);
    if (cx === ex && cy === ey) { found = true; break; }
    for (const [dx, dy] of dirs) {
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= size || ny >= size) continue;
      const ni = ny * size + nx;
      if (visited[ni] || map[ny][nx] !== 0) continue;
      visited[ni] = 1;
      parent[ni] = cur;
      queue.push(ni);
    }
  }

  if (!found) return null;
  // trace path one step
  let cur = ey * size + ex;
  let prev = -1;
  while (parent[cur] !== -1) {
    prev = cur;
    cur = parent[cur];
    if (cur === sy * size + sx) break;
  }
  if (prev === -1) return null;
  return { x: (prev % size) + 0.5, y: Math.floor(prev / size) + 0.5 };
}
