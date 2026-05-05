import React from 'react';
import GameCanvas from './components/GameCanvas';

export default function App() {
  return (
    <div style={{ margin: 0, padding: 0, height: '100vh', background: '#000', overflow: 'hidden' }}>
      <GameCanvas />
    </div>
  );
}
