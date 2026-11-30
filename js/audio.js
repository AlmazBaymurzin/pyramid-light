// =====================================================================
// АУДИО-ДВИЖОК НА WEBAUDIO (без файлов)
// =====================================================================

let ctx = null;
let masterGain = null;
let ambientNodes = null;
let muted = false;

// Ленивая инициализация — вызывать по первому касанию
export function initAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;

  ctx = new AC();
  masterGain = ctx.createGain();
  masterGain.gain.value = 0.6;
  masterGain.connect(ctx.destination);

  startAmbient();
}

export function setMuted(value) {
  muted = value;
  if (masterGain && ctx) {
    masterGain.gain.setTargetAtTime(muted ? 0 : 0.6, ctx.currentTime, 0.05);
  }
}

export function isMuted() { return muted; }

// ---------------------------------------------------------------------
// Утилиты
// ---------------------------------------------------------------------

function playTone({ freq, type = 'sine', duration = 0.15, volume = 0.3, slideTo = null, delay = 0 }) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + duration);
  }

  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(volume, t0 + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

function playNoise({ duration = 0.4, volume = 0.4, filterFreq = 800, delay = 0 }) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(filterFreq, t0);
  filter.frequency.exponentialRampToValueAtTime(80, t0 + duration);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);
  source.start(t0);
  source.stop(t0 + duration + 0.05);
}

// ---------------------------------------------------------------------
// ЗВУКИ СОБЫТИЙ
// ---------------------------------------------------------------------

export function sfxClick() {
  playTone({ freq: 880, type: 'triangle', duration: 0.06, volume: 0.25, slideTo: 660 });
  playTone({ freq: 1320, type: 'sine', duration: 0.04, volume: 0.12 });
}

export function sfxLens() {
  playTone({ freq: 523.25, type: 'sine', duration: 0.5, volume: 0.3 });
  playTone({ freq: 783.99, type: 'sine', duration: 0.5, volume: 0.25, delay: 0.06 });
  playTone({ freq: 1046.5, type: 'sine', duration: 0.6, volume: 0.2, delay: 0.12 });
  playTone({ freq: 1567.98, type: 'triangle', duration: 0.7, volume: 0.12, delay: 0.18 });
}

export function sfxBoom() {
  playNoise({ duration: 0.6, volume: 0.5, filterFreq: 1200 });
  playTone({ freq: 120, type: 'sine', duration: 0.7, volume: 0.5, slideTo: 30 });
  playTone({ freq: 80, type: 'sawtooth', duration: 0.5, volume: 0.3, slideTo: 20, delay: 0.02 });
}

export function sfxBlocked() {
  playTone({ freq: 200, type: 'sine', duration: 0.1, volume: 0.15, slideTo: 120 });
}

export function sfxWin() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((f, i) => {
    playTone({ freq: f, type: 'triangle', duration: 0.4, volume: 0.25, delay: i * 0.1 });
  });
  playTone({ freq: 1567.98, type: 'sine', duration: 0.8, volume: 0.15, delay: 0.4 });
}

// ---------------------------------------------------------------------
// ЭМБИЕНТ
// ---------------------------------------------------------------------
function startAmbient() {
  if (!ctx || ambientNodes) return;

  const drone1 = ctx.createOscillator();
  const drone2 = ctx.createOscillator();
  drone1.type = 'sine';
  drone2.type = 'sine';
  drone1.frequency.value = 55;
  drone2.frequency.value = 55.5;

  const droneGain = ctx.createGain();
  droneGain.gain.value = 0.04;

  drone1.connect(droneGain);
  drone2.connect(droneGain);
  droneGain.connect(masterGain);
  drone1.start();
  drone2.start();

  const bufferSize = ctx.sampleRate * 4;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 300;
  filter.Q.value = 0.5;

  const noiseGain = ctx.createGain();
  noiseGain.gain.value = 0.015;

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(masterGain);
  noise.start();

  ambientNodes = { drone1, drone2, noise };
}

// ---------------------------------------------------------------------
// ПУБЛИЧНЫЙ API
// ---------------------------------------------------------------------
export function playEvent(evt) {
  if (!evt) return;
  switch (evt.type) {
    case 'reflect': sfxClick(); break;
    case 'lens':    sfxLens();  break;
    case 'boom':    sfxBoom();  break;
    case 'blocked': sfxBlocked(); break;
    case 'win':     sfxWin();   break;
  }
}
