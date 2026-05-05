import { useRef, useState, useCallback, useEffect } from 'react';
import { GameState, GamePhase, MapSettings } from '../types';
import { generateMap, TileMap, findOpenTile } from '../engine/map';
import { movePlayer } from '../engine/player';
import { tickMonsters, spawnMonsters } from '../engine/monsters';
import { renderFrame } from '../engine/renderer';
import { playFootstep, playHeartbeat, playGrowl, playDamage, playDeath, resumeAudio } from '../engine/audio';

const DEFAULT_SETTINGS: MapSettings = { size: 22, density: 0.28 };

export function useGame(canvasRef: React.RefObject<HTMLCanvasElement>) {
  const [phase, setPhase] = useState<GamePhase>('start');
  const [health, setHealth] = useState(100);
  const [score, setScore] = useState(0);
  const [settings, setSettings] = useState<MapSettings>(DEFAULT_SETTINGS);

  const stateRef = useRef<GameState | null>(null);
  const mapRef = useRef<TileMap | null>(null);
  const inputRef = useRef({ forward: false, back: false, left: false, right: false, run: false });
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const lastDamageRef = useRef<number>(0);

  const startGame = useCallback((s: MapSettings = settings) => {
    resumeAudio();
    const map = generateMap(s.size, s.density);
    mapRef.current = map;

    const center = { x: s.size / 2, y: s.size / 2 };
    const player = {
      pos: { ...center },
      angle: 0,
      health: 100,
      speed: 3.5,
      turnSpeed: 2.4,
      isRunning: false,
    };

    const monsters = spawnMonsters(map, s.size, center);

    stateRef.current = {
      phase: 'playing',
      player,
      monsters,
      tick: 0,
      score: 0,
      mapSize: s.size,
    };

    setHealth(100);
    setScore(0);
    setPhase('playing');
    lastTimeRef.current = performance.now();
  }, [settings]);

  // keyboard
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'w' || k === 'arrowup')    inputRef.current.forward = true;
      if (k === 's' || k === 'arrowdown')  inputRef.current.back    = true;
      if (k === 'a' || k === 'arrowleft')  inputRef.current.left    = true;
      if (k === 'd' || k === 'arrowright') inputRef.current.right   = true;
      if (k === 'shift')                   inputRef.current.run     = true;
    };
    const up = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'w' || k === 'arrowup')    inputRef.current.forward = false;
      if (k === 's' || k === 'arrowdown')  inputRef.current.back    = false;
      if (k === 'a' || k === 'arrowleft')  inputRef.current.left    = false;
      if (k === 'd' || k === 'arrowright') inputRef.current.right   = false;
      if (k === 'shift')                   inputRef.current.run     = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, []);

  // game loop
  useEffect(() => {
    if (phase !== 'playing') return;

    const loop = (now: number) => {
      const dt = Math.min((now - lastTimeRef.current) / 1000, 0.05);
      lastTimeRef.current = now;
      const gs = stateRef.current;
      const map = mapRef.current;
      const canvas = canvasRef.current;
      if (!gs || !map || !canvas) { rafRef.current = requestAnimationFrame(loop); return; }

      const ctx = canvas.getContext('2d');
      if (!ctx) { rafRef.current = requestAnimationFrame(loop); return; }

      // update player
      const input = inputRef.current;
      gs.player = movePlayer(gs.player, input, map, dt);

      // footsteps
      if (input.forward || input.back) playFootstep(input.run && gs.player.isRunning);

      // update monsters
      const { monsters: newMonsters, damage } = tickMonsters(gs.monsters, gs.player, map, dt);
      gs.monsters = newMonsters;

      // damage
      if (damage > 0) {
        const now2 = performance.now();
        if (now2 - lastDamageRef.current > 500) {
          lastDamageRef.current = now2;
          gs.player.health = Math.max(0, gs.player.health - damage);
          setHealth(gs.player.health);
          playDamage();
          if (gs.player.health <= 0) {
            playDeath();
            setPhase('dead');
            setScore(gs.tick);
            return;
          }
        }
      }

      // ambient
      const closestDist = Math.min(...gs.monsters.map(m =>
        Math.sqrt((m.pos.x - gs.player.pos.x) ** 2 + (m.pos.y - gs.player.pos.y) ** 2)
      ));
      playGrowl(closestDist);
      playHeartbeat(gs.player.health);

      gs.tick++;
      setScore(gs.tick);

      // render
      renderFrame(ctx, map, gs.player, gs.monsters, canvas.width, canvas.height);

      // vignette
      const vig = ctx.createRadialGradient(canvas.width/2, canvas.height/2, canvas.height*0.3, canvas.width/2, canvas.height/2, canvas.height);
      const vigStrength = gs.player.health < 30 ? 0.9 : 0.5;
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, `rgba(0,0,0,${vigStrength})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // damage flash
      if (damage > 0) {
        ctx.fillStyle = 'rgba(180,0,0,0.18)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [phase, canvasRef]);

  return { phase, health, score, settings, setSettings, startGame };
}
