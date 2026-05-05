import React, { useRef, useEffect, useCallback } from 'react';
import { useGame } from '../hooks/useGame';
import HUD from './HUD';
import Crosshair from './Crosshair';
import Overlay from './Overlay';

export default function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { phase, health, score, settings, setSettings, startGame } = useGame(canvasRef);

  // resize canvas to container
  useEffect(() => {
    const resize = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen();
    }
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: '#000' }}>
      {/* game viewport */}
      <div ref={containerRef} style={{ position: 'relative', flex: 1, overflow: 'hidden' }}>
        <canvas
          ref={canvasRef}
          style={{ display: 'block', width: '100%', height: '100%' }}
        />
        {phase === 'playing' && (
          <>
            <Crosshair />
            <HUD health={health} score={score} />
          </>
        )}
        <Overlay
          phase={phase}
          score={score}
          settings={settings}
          onSettings={setSettings}
          onStart={startGame}
        />
      </div>

      {/* bottom bar */}
      <div style={{
        height: 44,
        background: '#0a0a0a',
        borderTop: '1px solid #1a1a1a',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 16px',
        fontFamily: '"Courier New", monospace',
        fontSize: 11,
        color: '#444',
        flexShrink: 0,
      }}>
        <span style={{ letterSpacing: 2 }}>
          {phase === 'playing' ? '🔴 LIVE' : '⬜ PAUSED'}
        </span>
        <button
          onClick={toggleFullscreen}
          title="Toggle fullscreen"
          style={{
            background: 'transparent',
            border: '1px solid #2a2a2a',
            color: '#666',
            padding: '5px 14px',
            fontSize: 11,
            cursor: 'pointer',
            fontFamily: '"Courier New", monospace',
            letterSpacing: 1,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            transition: 'all 0.15s',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.borderColor = '#cc2222';
            e.currentTarget.style.color = '#cc2222';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.borderColor = '#2a2a2a';
            e.currentTarget.style.color = '#666';
          }}
        >
          ⛶ FULLSCREEN
        </button>
      </div>
    </div>
  );
}
