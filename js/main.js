import { traceBeam } from './beam.js';
import { draw } from './render.js';
import { LEVELS } from './levels.js';
import { initAudio, isMuted, setMuted, sfxClick, sfxWin, sfxBoom } from './audio.js';

const state = {
  levels: LEVELS,
  levelIndex: 0,
  level: null,
  mirrors: [],
  status: 'playing',
  lastTrace: null,
  animId: null
};

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const hintEl = document.getElementById('hint');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlayTitle');
const overlayBtn = document.getElementById('overlayBtn');
const muteBtn = document.getElementById('muteBtn');

// ---------------------------------------------------------------------
// ЗАГРУЗКА УРОВНЯ
// ---------------------------------------------------------------------
function loadLevel(index) {
  if (state.animId) cancelAnimationFrame(state.animId);

  state.levelIndex = index;
  state.level = state.levels[index];
  state.mirrors = state.level.objects
    .filter(o => o.type === 'mirror')
    .map(o => ({ ...o }));
  state.status = 'playing';
  state.lastTrace = null;

  canvas.width = state.level.size.width;
  canvas.height = state.level.size.height;
  hintEl.textContent = state.level.hint || '';
  document.getElementById('levelName').textContent = state.level.name;

  fitCanvas();
  renderLevelSelect();
  hideOverlay();
  update();
  checkState();
}

// ---------------------------------------------------------------------
// ПЕРЕСЧЁТ И ОТРИСОВКА
// ---------------------------------------------------------------------
function update() {
  const trace = traceBeam(state.level, state.mirrors);
  state.lastTrace = trace;
  draw(ctx, canvas, state.level, state.mirrors, trace);

  if (trace.status !== 'playing') {
    state.animId = requestAnimationFrame(update);
  }
}

// Звуки событий — только после тапа, не в цикле анимации
function playTraceSounds() {
  if (!state.lastTrace) return;
  if (state.lastTrace.status === 'won') sfxWin();
  else if (state.lastTrace.status === 'lost') sfxBoom();
}

// ---------------------------------------------------------------------
// ПРОВЕРКА СОСТОЯНИЯ
// ---------------------------------------------------------------------
function checkState() {
  if (!state.lastTrace) return;

  if (state.lastTrace.status === 'won' && state.status === 'playing') {
    state.status = 'won';
    setTimeout(() => {
      const label = state.levelIndex < state.levels.length - 1 ? 'Дальше →' : 'С начала';
      showOverlay('✨ Победа!', label, () => {
        if (state.levelIndex < state.levels.length - 1) loadLevel(state.levelIndex + 1);
        else loadLevel(0);
      });
    }, 700);
  }

  if (state.lastTrace.status === 'lost' && state.status === 'playing') {
    state.status = 'lost';
    setTimeout(() => {
      showOverlay('💥 Ловушка!', 'Заново', () => loadLevel(state.levelIndex));
    }, 700);
  }
}

// ---------------------------------------------------------------------
// УПРАВЛЕНИЕ
// ---------------------------------------------------------------------
function handleTap(clientX, clientY) {
  if (state.status !== 'playing') return;
  initAudio();

  const rect = canvas.getBoundingClientRect();
  const x = (clientX - rect.left) * (canvas.width / rect.width);
  const y = (clientY - rect.top) * (canvas.height / rect.height);

  let closest = null, bestDist = 60;
  for (const m of state.mirrors) {
    const d = Math.hypot(m.x - x, m.y - y);
    if (d < bestDist) { closest = m; bestDist = d; }
  }

  if (closest) {
    closest.rotation = (closest.rotation + 45) % 360;
    sfxClick();

    if (state.animId) cancelAnimationFrame(state.animId);
    update();
    playTraceSounds();
    setTimeout(checkState, 50);
  }
}

// ---------------------------------------------------------------------
// UI
// ---------------------------------------------------------------------
function renderLevelSelect() {
  const sel = document.getElementById('levelSelect');
  sel.innerHTML = '';
  state.levels.forEach((lvl, i) => {
    const btn = document.createElement('button');
    btn.textContent = i + 1;
    if (i === state.levelIndex) btn.classList.add('active');
    btn.onclick = () => loadLevel(i);
    sel.appendChild(btn);
  });
}

function showOverlay(title, btnText, action) {
  overlayTitle.textContent = title;
  overlayBtn.textContent = btnText;
  overlayBtn.onclick = action;
  overlay.classList.add('show');
}

function hideOverlay() {
  overlay.classList.remove('show');
}

function fitCanvas() {
  const wrap = document.getElementById('canvasWrap');
  const w = wrap.clientWidth - 12;
  const h = wrap.clientHeight - 12;
  if (w <= 0 || h <= 0) return;
  const aspect = canvas.width / canvas.height;
  let cw = w, ch = cw / aspect;
  if (ch > h) { ch = h; cw = ch * aspect; }
  canvas.style.width = cw + 'px';
  canvas.style.height = ch + 'px';
}

// ---------------------------------------------------------------------
// СОБЫТИЯ
// ---------------------------------------------------------------------
canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  handleTap(e.clientX, e.clientY);
});

muteBtn.addEventListener('click', () => {
  initAudio();
  const next = !isMuted();
  setMuted(next);
  muteBtn.textContent = next ? '🔇' : '🔊';
});

window.addEventListener('resize', () => {
  fitCanvas();
  if (state.level) update();
});

// ---------------------------------------------------------------------
// СТАРТ
// ---------------------------------------------------------------------
loadLevel(0);
