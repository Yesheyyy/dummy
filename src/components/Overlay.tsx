import React, { useState } from 'react';
import { GamePhase, MapSettings } from '../types';
import SettingsPanel from './SettingsPanel';

interface Props {
  phase: GamePhase;
  score: number;
  settings: MapSettings;
  onSettings: (s: MapSettings) => void;
  onStart: (s: MapSettings) => void;
}

export default function Overlay({ phase, score, settings, onSettings, onStart }: Props) {
  const [showSettings, setShowSettings] = useState(false);
  const seconds = Math.floor(score / 60);
  const timeStr = `${String(Math.floor(seconds / 60)).padStart(2,'0')}:${String(seconds % 60).padStart(2,'0')}`;

  if (phase === 'playing') return null;

  return (
    <div style={{
      position: 'absolute', inset: 0,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      background: 'rgba(0,0,0,0.88)',
      fontFamily: '"Courier New", monospace',
      color: '#ccc',
      userSelect: 'none',
    }}>
      {phase === 'dead' && (
        <div style={{ textAlign: 'center', marginBottom: 30 }}>
          <div style={{
            fontSize: 52, fontWeight: 'bold',
            color: '#cc2222',
            textShadow: '0 0 30px #ff0000, 0 0 60px #ff000044',
            letterSpacing: 6,
            marginBottom: 8,
          }}>YOU DIED</div>
          <div style={{ color: '#555', fontSize: 13, letterSpacing: 2 }}>
            survived <span style={{ color: '#cc4444' }}>{timeStr}</span>
          </div>
        </div>
      )}

      {phase === 'start' && (
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{
            fontSize: 44, fontWeight: 'bold',
            color: '#cc2222',
            textShadow: '0 0 20px #ff0000, 0 0 40px #ff000033',
            letterSpacing: 4,
            marginBottom: 6,
          }}>HAUNTED</div>
          <div style={{ color: '#444', fontSize: 12, letterSpacing: 4 }}>FPS HORROR</div>
          <div style={{ marginTop: 20, color: '#555', fontSize: 12, lineHeight: 1.8 }}>
            🧟 Zombie · 👻 Ghost · 👿 Ghoul<br/>
            3 monsters hunt you — survive as long as you can
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
        <button
          onClick={() => onStart(settings)}
          style={{
            background: '#cc2222',
            color: '#fff',
            border: 'none',
            padding: '12px 40px',
            fontSize: 14,
            letterSpacing: 3,
            cursor: 'pointer',
            fontFamily: '"Courier New", monospace',
            boxShadow: '0 0 20px #cc222266',
            transition: 'all 0.15s',
          }}
          onMouseEnter={e => (e.currentTarget.style.background = '#ff3333')}
          onMouseLeave={e => (e.currentTarget.style.background = '#cc2222')}
        >
          {phase === 'dead' ? 'PLAY AGAIN' : 'ENTER'}
        </button>

        <button
          onClick={() => setShowSettings(v => !v)}
          style={{
            background: 'transparent',
            color: '#555',
            border: '1px solid #333',
            padding: '8px 30px',
            fontSize: 11,
            letterSpacing: 2,
            cursor: 'pointer',
            fontFamily: '"Courier New", monospace',
          }}
        >
          {showSettings ? '▲ HIDE SETTINGS' : '▼ MAP SETTINGS'}
        </button>

        {showSettings && (
          <SettingsPanel settings={settings} onChange={onSettings} />
        )}
      </div>
    </div>
  );
}
