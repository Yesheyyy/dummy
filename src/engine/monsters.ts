import { Monster, Player, GhostKind } from '../types';
import { TileMap, bfsPath, findOpenTile } from './map';

const SPEEDS: Record<GhostKind, number> = {
  zombie: 1.2,
  ghost:  1.8,
  ghoul:  2.4,
};

const ATTACK_RANGE = 0.9;
const CHASE_RANGE  = 12;

function angleTo(from: { x: number; y: number }, to: { x: number; y: number }) {
  return Math.atan2(to.y - from.y, to.x - from.x);
}

function dist(a: { x: number; y: number }, b: { x: number; y: number }) {
  const dx = a.x - b.x, dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

function isVisible(player: Player, monster: Monster): boolean {
  const toMonster = angleTo(player.pos, monster.pos);
  let diff = toMonster - player.angle;
  while (diff > Math.PI) diff -= 2 * Math.PI;
  while (diff < -Math.PI) diff += 2 * Math.PI;
  return Math.abs(diff) < Math.PI * 0.45; // ~80 degree FOV check
}

export function tickMonsters(
  monsters: Monster[],
  player: Player,
  map: TileMap,
  dt: number
): { monsters: Monster[]; damage: number } {
  let totalDamage = 0;

  const updated = monsters.map(m => {
    const d = dist(m.pos, player.pos);
    let { pos, angle, state, animFrame, animTimer, teleportCooldown } = m;

    // anim tick
    animTimer += dt;
    if (animTimer > 0.15) { animFrame = (animFrame + 1) % 4; animTimer = 0; }

    teleportCooldown = Math.max(0, teleportCooldown - dt);

    // state machine
    if (d < ATTACK_RANGE) {
      state = 'attack';
      totalDamage += m.kind === 'ghoul' ? 15 : m.kind === 'zombie' ? 8 : 5;
    } else if (d < CHASE_RANGE) {
      state = 'chase';
    } else {
      state = 'roam';
    }

    // zombie: slow shamble, BFS
    if (m.kind === 'zombie') {
      if (state === 'chase' || state === 'roam') {
        const target = state === 'chase' ? player.pos : (m.lastSeenPlayer ?? player.pos);
        const next = bfsPath(map, pos, target);
        if (next) {
          angle = angleTo(pos, next);
          const speed = SPEEDS.zombie * (state === 'chase' ? 1 : 0.5);
          pos = {
            x: pos.x + Math.cos(angle) * speed * dt,
            y: pos.y + Math.sin(angle) * speed * dt,
          };
        }
      }
    }

    // ghost: slow, teleports when NOT visible
    if (m.kind === 'ghost') {
      if (state === 'chase') {
        if (!isVisible(player, m) && teleportCooldown === 0 && d > 2) {
          // teleport closer
          const tx = player.pos.x + (Math.random() - 0.5) * 4;
          const ty = player.pos.y + (Math.random() - 0.5) * 4;
          const mx = Math.floor(tx), my = Math.floor(ty);
          if (my >= 0 && my < map.length && mx >= 0 && mx < map[0].length && map[my][mx] === 0) {
            pos = { x: tx, y: ty };
          }
          teleportCooldown = 3;
        }
        const next = bfsPath(map, pos, player.pos);
        if (next) {
          angle = angleTo(pos, next);
          pos = {
            x: pos.x + Math.cos(angle) * SPEEDS.ghost * dt,
            y: pos.y + Math.sin(angle) * SPEEDS.ghost * dt,
          };
        }
      } else {
        // drift slowly
        pos = {
          x: pos.x + Math.cos(angle) * 0.3 * dt,
          y: pos.y + Math.sin(angle) * 0.3 * dt,
        };
        if (Math.random() < 0.02) angle += (Math.random() - 0.5) * 1.5;
      }
    }

    // ghoul: fast, erratic
    if (m.kind === 'ghoul') {
      if (state === 'chase') {
        const next = bfsPath(map, pos, player.pos);
        if (next) {
          angle = angleTo(pos, next);
          pos = {
            x: pos.x + Math.cos(angle) * SPEEDS.ghoul * dt,
            y: pos.y + Math.sin(angle) * SPEEDS.ghoul * dt,
          };
        }
      } else {
        pos = {
          x: pos.x + Math.cos(angle) * 0.8 * dt,
          y: pos.y + Math.sin(angle) * 0.8 * dt,
        };
        if (Math.random() < 0.05) angle += (Math.random() - 0.5) * 2;
      }
    }

    return {
      ...m,
      pos,
      angle,
      state,
      animFrame,
      animTimer,
      teleportCooldown,
      lastSeenPlayer: state === 'chase' ? { ...player.pos } : m.lastSeenPlayer,
    };
  });

  return { monsters: updated, damage: totalDamage };
}

export function spawnMonsters(map: TileMap, size: number, playerPos: { x: number; y: number }): Monster[] {
  const kinds: GhostKind[] = ['zombie', 'ghost', 'ghoul'];
  return kinds.map((kind, i) => {
    const pos = findOpenTile(map, size, playerPos);
    return {
      id: i,
      kind,
      pos,
      angle: Math.random() * Math.PI * 2,
      health: 100,
      speed: SPEEDS[kind],
      state: 'roam',
      animFrame: 0,
      animTimer: 0,
      teleportCooldown: 0,
      lastSeenPlayer: null,
    } as Monster;
  });
}
