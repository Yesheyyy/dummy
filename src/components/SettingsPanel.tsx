import React from 'react';
import { MapSettings } from '../types';

interface Props {
  settings: MapSettings;
  onChange: (s: MapSettings) => void;
}

export default function SettingsPanel({ settings, onChange }: Props) {
  return (
    <div style={{
      background: 'rgba(0,0,0,0.85)',
      border: '1px solid #333',
      borderRadius: 6,
      padding: '16px 20px',
      fontFamily: '"Courier New", monospace',
      color: '#aaa',
      minWidth: 220,
    }}>
      <div style={{ fontSize: 11, letterSpacing: 3, color: '#666', marginBottom: 14 }}>MAP SETTINGS</div>

      <label style={{ display: 'block', marginBottom: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 5 }}>
          <span>Map Size</span>
          <span style={{ color: '#cc4444' }}>{settings.size}×{settings.size}</span>
        </div>
        <input
          type="range" min={14} max={32} step={2}
          value={settings.size}
          onChange={e => onChange({ ...settings, size: +e.target.value })}
          style={{ width: '100%', accentColor: '#cc4444' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#555' }}>
          <span>Small</span><span>Large</span>
        </div>
      </label>

      <label style={{ display: 'block' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 5 }}>
          <span>Wall Density</span>
          <span style={{ color: '#cc4444' }}>{Math.round(settings.density * 100)}%</span>
        </div>
        <input
          type="range" min={0.1} max={0.45} step={0.05}
          value={settings.density}
          onChange={e => onChange({ ...settings, density: +e.target.value })}
          style={{ width: '100%', accentColor: '#cc4444' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#555' }}>
          <span>Open</span><span>Dense</span>
        </div>
      </label>
    </div>
  );
}
