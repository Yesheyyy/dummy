let ctx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!ctx) ctx = new AudioContext();
  return ctx;
}

export function resumeAudio() {
  getCtx().resume();
}

function noise(duration: number, freq: number, gain: number, type: OscillatorType = 'sine') {
  const ac = getCtx();
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration);
  osc.connect(g); g.connect(ac.destination);
  osc.start(); osc.stop(ac.currentTime + duration);
}

function whiteNoiseBurst(duration: number, gainVal: number) {
  const ac = getCtx();
  const bufSize = Math.floor(ac.sampleRate * duration);
  const buf = ac.createBuffer(1, bufSize, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buf;
  const g = ac.createGain();
  g.gain.setValueAtTime(gainVal, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration);
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 200;
  filter.Q.value = 0.5;
  src.connect(filter); filter.connect(g); g.connect(ac.destination);
  src.start(); src.stop(ac.currentTime + duration);
}

// Footstep sound
let lastStep = 0;
export function playFootstep(isRunning: boolean) {
  const now = performance.now();
  const interval = isRunning ? 280 : 480;
  if (now - lastStep < interval) return;
  lastStep = now;
  whiteNoiseBurst(0.09, 0.18);
  noise(0.06, 80 + Math.random() * 30, 0.12, 'sine');
}

// Heartbeat for low health
let lastBeat = 0;
export function playHeartbeat(health: number) {
  if (health > 40) return;
  const now = performance.now();
  const bpm = health < 20 ? 140 : 90;
  const interval = (60000 / bpm);
  if (now - lastBeat < interval) return;
  lastBeat = now;
  noise(0.08, 55, 0.25, 'sine');
  setTimeout(() => noise(0.06, 45, 0.2, 'sine'), 80);
}

// Monster proximity growl
let lastGrowl = 0;
export function playGrowl(dist: number) {
  if (dist > 5) return;
  const now = performance.now();
  if (now - lastGrowl < 2500) return;
  lastGrowl = now;
  const ac = getCtx();
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(60 + (1 - dist / 5) * 40, ac.currentTime);
  osc.frequency.linearRampToValueAtTime(30, ac.currentTime + 0.6);
  g.gain.setValueAtTime(0.15 * (1 - dist / 5), ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.6);
  osc.connect(g); g.connect(ac.destination);
  osc.start(); osc.stop(ac.currentTime + 0.6);
}

export function playDamage() {
  noise(0.15, 200, 0.3, 'sawtooth');
  setTimeout(() => noise(0.1, 150, 0.2, 'square'), 60);
}

export function playDeath() {
  for (let i = 0; i < 5; i++) {
    setTimeout(() => noise(0.2, 80 - i * 10, 0.25, 'sawtooth'), i * 120);
  }
}
