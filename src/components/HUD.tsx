import React from 'react';

interface HUDProps {
  health: number;
  score: number;
}

export default function HUD({ health, score }: HUDProps) {
  const hpColor = health > 60 ? '#22ff66' : health > 30 ? '#ffaa00' : '#ff2222';
  const seconds = Math.floor(score / 60);

  return (
    <div style={{
      position: 'absolute', bottom: 0, left: 0, right: 0,
      display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end',
      padding: '12px 20px',
      background: 'linear-gradient(transparent, rgba(0,0,0,0.7))',
      fontFamily: '"Courier New", monospace',
      color: '#ccc',
      pointerEvents: 'none',
    }}>
      {/* health */}
      <div>
        <div style={{ fontSize: 11, letterSpacing: 2, color: '#888', marginBottom: 4 }}>VITALITY</div>
        <div style={{
          width: 150, height: 10,
          background: '#111',
          border: '1px solid #333',
          borderRadius: 2,
          overflow: 'hidden',
        }}>
          <div style={{
            height: '100%',
            width: `${health}%`,
            background: `linear-gradient(90deg, ${hpColor}88, ${hpColor})`,
            transition: 'width 0.2s, background 0.5s',
            boxShadow: `0 0 8px ${hpColor}`,
          }} />
        </div>
        <div style={{ fontSize: 12, marginTop: 3, color: hpColor }}>{health}%</div>
      </div>

      {/* crosshair label */}
      <div style={{ textAlign: 'center', fontSize: 10, color: '#555', letterSpacing: 1 }}>
        WASD · SHIFT TO RUN
      </div>

      {/* time survived */}
      <div style={{ textAlign: 'right' }}>
        <div style={{ fontSize: 11, letterSpacing: 2, color: '#888', marginBottom: 4 }}>SURVIVED</div>
        <div style={{ fontSize: 18, color: '#cc4444', fontWeight: 'bold' }}>
          {String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}
        </div>
      </div>
    </div>
  );
}
