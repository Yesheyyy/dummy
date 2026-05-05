export interface Vec2 { x: number; y: number; }

export type GhostKind = 'zombie' | 'ghost' | 'ghoul';

export interface Monster {
  id: number;
  kind: GhostKind;
  pos: Vec2;
  angle: number;
  health: number;
  speed: number;
  state: 'roam' | 'chase' | 'attack';
  animFrame: number;
  animTimer: number;
  teleportCooldown: number;
  lastSeenPlayer: Vec2 | null;
}

export interface Player {
  pos: Vec2;
  angle: number;
  health: number;
  speed: number;
  turnSpeed: number;
  isRunning: boolean;
}

export type GamePhase = 'start' | 'playing' | 'dead';

export interface GameState {
  phase: GamePhase;
  player: Player;
  monsters: Monster[];
  tick: number;
  score: number;
  mapSize: number; // 16–32
}

export interface MapSettings {
  size: number;
  density: number; // 0.2–0.5
}
