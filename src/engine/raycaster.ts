import { TileMap, isWall } from './map';

export interface RayHit {
  dist: number;
  side: 0 | 1;
  wallX: number;
  mapX: number;
  mapY: number;
}

export function castRay(
  map: TileMap,
  px: number, py: number,
  angle: number
): RayHit {
  const rayDirX = Math.cos(angle);
  const rayDirY = Math.sin(angle);

  let mapX = Math.floor(px);
  let mapY = Math.floor(py);

  const deltaDistX = Math.abs(1 / (rayDirX === 0 ? 1e-30 : rayDirX));
  const deltaDistY = Math.abs(1 / (rayDirY === 0 ? 1e-30 : rayDirY));

  let stepX: number, stepY: number;
  let sideDistX: number, sideDistY: number;

  if (rayDirX < 0) { stepX = -1; sideDistX = (px - mapX) * deltaDistX; }
  else             { stepX =  1; sideDistX = (mapX + 1 - px) * deltaDistX; }
  if (rayDirY < 0) { stepY = -1; sideDistY = (py - mapY) * deltaDistY; }
  else             { stepY =  1; sideDistY = (mapY + 1 - py) * deltaDistY; }

  let side: 0 | 1 = 0;
  let dist = 0;

  for (let i = 0; i < 128; i++) {
    if (sideDistX < sideDistY) {
      sideDistX += deltaDistX; mapX += stepX; side = 0;
    } else {
      sideDistY += deltaDistY; mapY += stepY; side = 1;
    }
    if (isWall(map, mapX, mapY)) {
      dist = side === 0
        ? (mapX - px + (1 - stepX) / 2) / rayDirX
        : (mapY - py + (1 - stepY) / 2) / rayDirY;
      break;
    }
  }

  let wallX: number;
  if (side === 0) wallX = py + dist * rayDirY;
  else            wallX = px + dist * rayDirX;
  wallX -= Math.floor(wallX);

  return { dist: Math.max(dist, 0.01), side, wallX, mapX, mapY };
}

// ── Wall texture generator (procedural brick) ──────────────────────────────
const TEX_SIZE = 64;
const wallTexData = new Uint8Array(TEX_SIZE * TEX_SIZE * 4);
(function buildBrickTex() {
  for (let ty = 0; ty < TEX_SIZE; ty++) {
    for (let tx = 0; tx < TEX_SIZE; tx++) {
      const idx = (ty * TEX_SIZE + tx) * 4;
      const brickH = 8, brickW = 16;
      const row = Math.floor(ty / brickH);
      const offset = row % 2 === 0 ? 0 : brickW / 2;
      const bx = (tx + offset) % brickW;
      const by = ty % brickH;
      const isMortar = bx === 0 || by === 0;
      const noise = Math.random() * 20;
      if (isMortar) {
        wallTexData[idx] = 60 + noise; wallTexData[idx+1] = 55 + noise; wallTexData[idx+2] = 50 + noise;
      } else {
        wallTexData[idx] = 100 + noise; wallTexData[idx+1] = 60 + noise; wallTexData[idx+2] = 50 + noise;
      }
      wallTexData[idx + 3] = 255;
    }
  }
})();

export function renderScene(
  ctx: CanvasRenderingContext2D,
  map: TileMap,
  px: number, py: number, angle: number,
  fov: number,
  w: number, h: number
) {
  const imageData = ctx.createImageData(w, h);
  const data = imageData.data;
  const zBuffer = new Float32Array(w);
  const halfH = h / 2;

  // sky gradient
  for (let y = 0; y < halfH; y++) {
    const t = y / halfH;
    const r = Math.floor(5 + t * 15);
    const g = Math.floor(3 + t * 8);
    const b = Math.floor(8 + t * 20);
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      data[i] = r; data[i+1] = g; data[i+2] = b; data[i+3] = 255;
    }
  }
  // floor gradient
  for (let y = halfH; y < h; y++) {
    const t = (y - halfH) / halfH;
    const r = Math.floor(15 + t * 5);
    const g = Math.floor(12 + t * 3);
    const b = Math.floor(10 + t * 3);
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      data[i] = r; data[i+1] = g; data[i+2] = b; data[i+3] = 255;
    }
  }

  // walls
  for (let col = 0; col < w; col++) {
    const rayAngle = angle - fov / 2 + (col / w) * fov;
    const hit = castRay(map, px, py, rayAngle);
    zBuffer[col] = hit.dist;

    const lineH = Math.floor(h / hit.dist);
    const drawStart = Math.max(0, Math.floor(halfH - lineH / 2));
    const drawEnd   = Math.min(h - 1, Math.floor(halfH + lineH / 2));

    const texX = Math.floor(hit.wallX * TEX_SIZE) & (TEX_SIZE - 1);
    const shade = hit.side === 1 ? 0.55 : 1.0;
    const fog = Math.max(0, 1 - hit.dist / 10);

    for (let y = drawStart; y <= drawEnd; y++) {
      const texY = Math.floor(((y - drawStart) / (drawEnd - drawStart + 1)) * TEX_SIZE);
      const ti = (texY * TEX_SIZE + texX) * 4;
      const ii = (y * w + col) * 4;
      data[ii]   = Math.floor(wallTexData[ti]   * shade * fog);
      data[ii+1] = Math.floor(wallTexData[ti+1] * shade * fog);
      data[ii+2] = Math.floor(wallTexData[ti+2] * shade * fog);
      data[ii+3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return zBuffer;
}
