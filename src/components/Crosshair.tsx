import React from 'react';

export default function Crosshair() {
  return (
    <div style={{
      position: 'absolute', top: '50%', left: '50%',
      transform: 'translate(-50%, -50%)',
      pointerEvents: 'none',
    }}>
      <svg width="20" height="20" viewBox="0 0 20 20">
        <line x1="10" y1="2" x2="10" y2="8" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5"/>
        <line x1="10" y1="12" x2="10" y2="18" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5"/>
        <line x1="2" y1="10" x2="8" y2="10" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5"/>
        <line x1="12" y1="10" x2="18" y2="10" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5"/>
        <circle cx="10" cy="10" r="1.5" fill="rgba(255,255,255,0.5)"/>
      </svg>
    </div>
  );
}
