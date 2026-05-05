import { Player } from '../types';
import { TileMap, isWall } from './map';

export function movePlayer(
  player: Player,
  input: { forward: boolean; back: boolean; left: boolean; right: boolean; run: boolean },
  map: TileMap,
  dt: number
): Player {
  const { pos, angle } = player;
  const speed = input.run ? player.speed * 1.7 : player.speed;
  const isRunning = input.run && (input.forward || input.back);

  let newAngle = angle;
  if (input.left)  newAngle -= player.turnSpeed * dt;
  if (input.right) newAngle += player.turnSpeed * dt;

  let nx = pos.x;
  let ny = pos.y;

  if (input.forward) {
    nx += Math.cos(newAngle) * speed * dt;
    ny += Math.sin(newAngle) * speed * dt;
  }
  if (input.back) {
    nx -= Math.cos(newAngle) * speed * dt;
    ny -= Math.sin(newAngle) * speed * dt;
  }

  const margin = 0.25;
  if (!isWall(map, nx + margin, pos.y) && !isWall(map, nx - margin, pos.y)) {
    pos.x = nx;
  }
  if (!isWall(map, pos.x, ny + margin) && !isWall(map, pos.x, ny - margin)) {
    pos.y = ny;
  }

  return { ...player, pos: { x: pos.x, y: pos.y }, angle: newAngle, isRunning };
}
