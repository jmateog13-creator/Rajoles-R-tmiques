'use strict';

// ========= FIGURES (valor en semicorxeres) =========
const FIGURES = {
  semicorxera: { value: 1,  name: 'Semicorxera' },
  corxera:     { value: 2,  name: 'Corxera' },
  corxera_dot: { value: 3,  name: 'Corxera amb puntet' },
  negra:       { value: 4,  name: 'Negra' },
  negra_dot:   { value: 6,  name: 'Negra amb puntet' },
  blanca:      { value: 8,  name: 'Blanca' },
  blanca_dot:  { value: 12, name: 'Blanca amb puntet' },
  blanca_ddot: { value: 14, name: 'Blanca amb doble puntet' },
  rodona:      { value: 16, name: 'Rodona' },
  rodona_dot:  { value: 24, name: 'Rodona amb puntet' },
};


// ========= REGLES DE FUSIÓ =========
const MERGE_RULES = [
  // Fusió binària clàssica
  ['semicorxera', 'semicorxera', 'corxera'],
  ['corxera',     'corxera',     'negra'],
  ['negra',       'negra',       'blanca'],
  ['blanca',      'blanca',      'rodona'],
  // Fusió binària de figures amb puntet (mantenen el puntet)
  ['corxera_dot', 'corxera_dot', 'negra_dot'],    // 3+3 = 6 (dotted quarter)
  ['negra_dot',   'negra_dot',   'blanca_dot'],   // 6+6 = 12 (dotted half)
  // Creació de puntet (figura + la seva meitat)
  ['corxera',     'semicorxera', 'corxera_dot'],
  ['negra',       'corxera',     'negra_dot'],
  ['blanca',      'negra',       'blanca_dot'],
  ['rodona',      'blanca',      'rodona_dot'],
  // Doble puntet
  ['blanca_dot',  'corxera',     'blanca_ddot'],
];

function mergeResult(a, b) {
  for (const [x, y, r] of MERGE_RULES) {
    if ((a === x && b === y) || (a === y && b === x)) return r;
  }
  return null;
}

// ========= SVG de les figures =========
function figureSVG(type) {
  const dots = type.endsWith('_ddot') ? 2 : (type.endsWith('_dot') ? 1 : 0);
  const base = type.replace('_ddot', '').replace('_dot', '');
  const open = base === 'blanca';
  const whole = base === 'rodona';
  const flags = base === 'corxera' ? 1 : (base === 'semicorxera' ? 2 : 0);

  let s = '<svg viewBox="0 0 44 50" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';

  if (whole) {
    s += '<g transform="translate(22 25) rotate(-18)">';
    s += '<ellipse cx="0" cy="0" rx="15" ry="10.5" fill="currentColor"/>';
    s += '<ellipse cx="0" cy="0" rx="9" ry="5.8" fill="rgba(0,0,0,0.85)"/>';
    s += '</g>';
    if (dots > 0) {
      for (let i = 0; i < dots; i++) {
        s += `<circle cx="${39 + i * 3.6}" cy="25" r="2" fill="currentColor"/>`;
      }
    }
  } else {
    const hx = 13, hy = 40;
    const rx = 9, ry = 6;
    if (open) {
      s += `<g transform="rotate(-22 ${hx} ${hy})">`;
      s += `<ellipse cx="${hx}" cy="${hy}" rx="${rx}" ry="${ry}" fill="none" stroke="currentColor" stroke-width="3.2"/>`;
      s += `</g>`;
    } else {
      s += `<ellipse cx="${hx}" cy="${hy}" rx="${rx}" ry="${ry}" fill="currentColor" transform="rotate(-22 ${hx} ${hy})"/>`;
    }
    s += `<line x1="21" y1="39" x2="21" y2="6" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>`;
    if (flags >= 1) {
      s += `<path d="M21 6 C 34 11, 36 20, 30 27" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    if (flags >= 2) {
      s += `<path d="M21 15 C 34 20, 36 28, 30 35" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    if (dots > 0) {
      for (let i = 0; i < dots; i++) {
        s += `<circle cx="${28 + i * 3.6}" cy="37" r="2" fill="currentColor"/>`;
      }
    }
  }

  s += '</svg>';
  return s;
}

// ========= NIVELLS =========
const LEVEL_POOL_1_4 = [['blanca'], ['blanca_dot'], ['rodona'], ['blanca_dot']];
const LEVEL_POOL_1_8 = [
  ['blanca'], ['blanca_dot'], ['rodona'], ['blanca_dot'],
  ['blanca_dot', 'negra_dot'], ['rodona_dot'],
  ['rodona', 'negra'], ['rodona', 'blanca_dot'],
];

const LEVEL_DESC = {
  1: 'Blanca', 2: 'Blanca amb puntet', 3: 'Rodona', 4: 'Blanca amb puntet',
  5: 'Amalgama', 6: 'Rodona amb puntet', 7: 'Rodona + Negra', 8: 'Rodona + Blanca·',
  9: 'Mix aleatori', 10: 'Tot barrejat',
};

function mkMeasures(factoryFn) { return Array.from({ length: 4 }, factoryFn); }

const LEVELS = [
  { id: 1,  sig: '2/4',   build: () => mkMeasures(() => ['blanca']) },
  { id: 2,  sig: '3/4',   build: () => mkMeasures(() => ['blanca_dot']) },
  { id: 3,  sig: '4/4',   build: () => mkMeasures(() => ['rodona']) },
  { id: 4,  sig: '6/8',   build: () => mkMeasures(() => ['blanca_dot']) },
  { id: 5,  sig: '9/8',   build: () => mkMeasures(() => ['blanca_dot', 'negra_dot']) },
  { id: 6,  sig: '12/8',  build: () => mkMeasures(() => ['rodona_dot']) },
  { id: 7,  sig: '5/4',   build: () => mkMeasures(() => ['rodona', 'negra']) },
  { id: 8,  sig: '7/4',   build: () => mkMeasures(() => ['rodona', 'blanca_dot']) },
  { id: 9,  sig: 'Mix (1–4)', build: () => mkMeasures(() => [...LEVEL_POOL_1_4[Math.floor(Math.random() * LEVEL_POOL_1_4.length)]]) },
  { id: 10, sig: 'Caos Final', build: () => mkMeasures(() => [...LEVEL_POOL_1_8[Math.floor(Math.random() * LEVEL_POOL_1_8.length)]]) },
];

// ========= ESTAT =========
let mode = 'landing'; // 'landing' | 'level-select' | 'tutorial' | 'game'
let state;
let nextTileId = 1;
const tileEls = new Map();

const ERASER_COST = 50;

function resetState(opts = {}) {
  state = {
    level: opts.level ?? 0,
    levelSig: opts.levelSig ?? '',
    board: Array.from({ length: 4 }, () => Array(4).fill(null)),
    measures: opts.measures ?? [],
    currentMeasureIdx: 0,
    gameOver: false,
    won: false,
    tutorial: !!opts.tutorial,
    noSpawn: !!opts.noSpawn,
    score: 0,
    pendingScoreDelta: 0,
    eraserMode: false,
  };
}

function bestScoreKey(level) { return `rr_best_${level}`; }
function getBestScore(level) {
  const v = parseInt(localStorage.getItem(bestScoreKey(level)) || '0', 10);
  return Number.isFinite(v) ? v : 0;
}
function maybeUpdateBestScore() {
  if (!state.level) return getBestScore(state.level);
  const best = getBestScore(state.level);
  if (state.score > best) {
    localStorage.setItem(bestScoreKey(state.level), String(state.score));
    return state.score;
  }
  return best;
}

// ========= PROGRÉS (desbloqueig de nivells) =========
const COMPLETED_KEY = 'rr_completed';

function getCompletedLevel() {
  const v = parseInt(localStorage.getItem(COMPLETED_KEY) || '0', 10);
  return Number.isFinite(v) ? Math.max(0, Math.min(10, v)) : 0;
}

function setCompletedLevel(n) {
  const cur = getCompletedLevel();
  if (n > cur) localStorage.setItem(COMPLETED_KEY, String(Math.min(10, n)));
}

function getMaxUnlocked() {
  return Math.min(10, getCompletedLevel() + 1);
}

function isLevelUnlocked(id) {
  return id <= getMaxUnlocked();
}

function resetProgress() {
  localStorage.removeItem(COMPLETED_KEY);
  for (let i = 1; i <= 10; i++) localStorage.removeItem(bestScoreKey(i));
}

// ========= TAULER / MOVIMENT =========
function spawnTile() {
  const empties = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    if (!state.board[r][c]) empties.push([r, c]);
  }
  if (empties.length === 0) return false;
  const [r, c] = empties[Math.floor(Math.random() * empties.length)];
  const type = pickFromPool(spawnPool());
  state.board[r][c] = { id: nextTileId++, type, _spawn: true };
  return true;
}

function pickFromPool(pool) { return pool[Math.floor(Math.random() * pool.length)]; }

function spawnPool() {
  const lvl = state.level;
  if (lvl <= 2) return ['semicorxera', 'semicorxera', 'corxera', 'corxera', 'negra'];
  if (lvl <= 4) return ['semicorxera', 'corxera', 'corxera', 'negra', 'negra'];
  if (lvl <= 6) return ['corxera', 'corxera', 'negra', 'negra', 'blanca'];
  if (lvl <= 8) return ['corxera', 'negra', 'negra', 'blanca', 'blanca'];
  return ['corxera', 'negra', 'negra', 'blanca'];
}

function slideLine(line) {
  const tiles = line.filter(t => t !== null);
  const out = [];
  let i = 0;
  while (i < tiles.length) {
    if (i + 1 < tiles.length) {
      const r = mergeResult(tiles[i].type, tiles[i + 1].type);
      if (r) {
        out.push({ id: nextTileId++, type: r, _merge: true });
        state.score += FIGURES[r].value;
        state.pendingScoreDelta += FIGURES[r].value;
        i += 2;
        continue;
      }
    }
    out.push(tiles[i]);
    i += 1;
  }
  while (out.length < 4) out.push(null);
  return out;
}

function boardSignature() {
  return state.board.map(row => row.map(t => t ? `${t.id}:${t.type}` : '.').join(',')).join('|');
}

function move(dir) {
  if (!state || state.won || state.gameOver) return;

  if (state.tutorial) {
    const step = TUTORIAL_STEPS[tutorial.step];
    if (typeof step.action === 'string' && step.action.startsWith('move-')) {
      const wanted = step.action.slice(5);
      if (wanted !== dir) {
        showTutHint(`Prova amb la fletxa <strong>${arrowLabel(wanted)}</strong> (la que diu l'instrucció).`);
        return;
      }
    }
  }

  const before = boardSignature();
  if (dir === 'left') {
    for (let r = 0; r < 4; r++) state.board[r] = slideLine(state.board[r]);
  } else if (dir === 'right') {
    for (let r = 0; r < 4; r++) state.board[r] = slideLine(state.board[r].slice().reverse()).reverse();
  } else if (dir === 'up') {
    for (let c = 0; c < 4; c++) {
      const col = state.board.map(row => row[c]);
      const nc = slideLine(col);
      for (let r = 0; r < 4; r++) state.board[r][c] = nc[r];
    }
  } else if (dir === 'down') {
    for (let c = 0; c < 4; c++) {
      const col = state.board.map(row => row[c]).slice().reverse();
      const nc = slideLine(col).reverse();
      for (let r = 0; r < 4; r++) state.board[r][c] = nc[r];
    }
  }

  const changed = boardSignature() !== before;
  if (changed) {
    if (!state.noSpawn) spawnTile();
    render();
    if (state.tutorial) setTimeout(() => checkTutorialAfterMove(dir), 200);
    else setTimeout(checkGameOver, 200);
  } else {
    render();
  }
}

function checkGameOver() {
  if (state.won || state.gameOver) return;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    if (!state.board[r][c]) return;
  }
  const required = currentRequiredFigure();
  if (required) {
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      if (state.board[r][c].type === required) return;
    }
  }
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    const t = state.board[r][c];
    if (c < 3 && mergeResult(t.type, state.board[r][c + 1].type)) return;
    if (r < 3 && mergeResult(t.type, state.board[r + 1][c].type)) return;
  }
  // El powerup del borrador també pot salvar la partida
  if (state.score >= ERASER_COST) return;
  state.gameOver = true;
  document.getElementById('lose-modal').classList.remove('hidden');
}

// ========= DIPÒSIT =========
function currentRequiredFigure() {
  if (!state.measures.length) return null;
  if (state.currentMeasureIdx >= state.measures.length) return null;
  const m = state.measures[state.currentMeasureIdx];
  return m.required[m.deposited.length] || null;
}

function handleTileClick(r, c) {
  if (!state || state.won || state.gameOver) return;
  if (state.eraserMode) { useEraser(r, c); return; }
  tryDeposit(r, c);
}

function useEraser(r, c) {
  const tile = state.board[r][c];
  if (!tile) return;
  if (state.score < ERASER_COST) return;

  const entry = tileEls.get(tile.id);
  if (entry) {
    entry.el.classList.add('erasing');
    setTimeout(() => { entry.el.remove(); tileEls.delete(tile.id); }, 420);
  }
  state.board[r][c] = null;
  state.score = Math.max(0, state.score - ERASER_COST);
  state.pendingScoreDelta = 0;
  state.eraserMode = false;
  document.body.classList.remove('eraser-active');

  if (state.tutorial) setTimeout(checkTutorialAfterErase, 50);
  render();
}

function toggleEraserMode() {
  if (!state || state.won || state.gameOver) return;
  if (state.eraserMode) {
    state.eraserMode = false;
    document.body.classList.remove('eraser-active');
  } else {
    if (state.score < ERASER_COST) {
      flashEraserNotEnough();
      return;
    }
    state.eraserMode = true;
    document.body.classList.add('eraser-active');
  }
  render();
}

function flashEraserNotEnough() {
  document.querySelectorAll('.powerup-btn[data-eraser]').forEach(btn => {
    btn.classList.remove('shake');
    void btn.offsetWidth;
    btn.classList.add('shake');
  });
}

function tryDeposit(r, c) {
  if (!state || state.won || state.gameOver) return;
  const tile = state.board[r][c];
  if (!tile) return;
  const required = currentRequiredFigure();
  if (!required || tile.type !== required) return;

  const entry = tileEls.get(tile.id);
  if (entry) {
    entry.el.classList.add('depositing');
    setTimeout(() => { entry.el.remove(); tileEls.delete(tile.id); }, 400);
  }

  state.board[r][c] = null;
  const m = state.measures[state.currentMeasureIdx];
  m.deposited.push(tile.type);

  const depositBonus = FIGURES[tile.type].value * 3;
  state.score += depositBonus;
  state.pendingScoreDelta += depositBonus;

  if (m.deposited.length === m.required.length) {
    state.currentMeasureIdx++;
    state.score += 25;
    state.pendingScoreDelta += 25;
  }

  if (state.tutorial) {
    setTimeout(() => checkTutorialAfterDeposit(tile.type), 50);
  } else if (state.currentMeasureIdx >= state.measures.length) {
    state.won = true;
    state.score += 100;
    state.pendingScoreDelta += 100;
    setTimeout(showWinModal, 420);
  }

  render();
}

// ========= RENDER =========
function px(name) { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)); }
function tilePosition(r, c) {
  const size = px('--tile-size');
  const gap  = px('--tile-gap');
  const pad  = px('--board-pad');
  return { x: pad + c * (size + gap), y: pad + r * (size + gap) };
}

function ensureBoardCells() {
  const boardEl = document.getElementById('board');
  if (boardEl.dataset.init === '1') return;
  for (let i = 0; i < 16; i++) {
    const cell = document.createElement('div');
    cell.className = 'board-cell';
    boardEl.appendChild(cell);
  }
  boardEl.dataset.init = '1';
}

function clearTiles() {
  for (const { el } of tileEls.values()) el.remove();
  tileEls.clear();
}

function render() {
  if (!state) return;
  if (mode === 'game') renderGameHeader();
  renderBoard();
  if (mode === 'game') {
    renderMeasures();
    renderCurrentTarget();
  }
  if (mode === 'tutorial') {
    renderTutorialMeasure();
  }
  renderEraserButton();
}

function renderGameHeader() {
  const titleEl = document.getElementById('level-title');
  if (titleEl) titleEl.textContent = `${state.level} · Compàs ${state.levelSig}`;
  const doneEl = document.getElementById('compasos-done');
  if (doneEl) {
    const done = state.measures.filter(m => m.deposited.length === m.required.length).length;
    doneEl.textContent = done;
  }

  const scoreEl = document.getElementById('score-current');
  const bestEl = document.getElementById('score-best');
  if (scoreEl) {
    const best = maybeUpdateBestScore();
    if (scoreEl.textContent !== String(state.score)) {
      scoreEl.textContent = state.score;
      scoreEl.classList.remove('score-pop');
      void scoreEl.offsetWidth;
      scoreEl.classList.add('score-pop');
      if (state.pendingScoreDelta > 0) showScoreDelta(state.pendingScoreDelta);
      state.pendingScoreDelta = 0;
    }
    if (bestEl) bestEl.textContent = best;
  }

  renderEraserButton();
}

function renderEraserButton() {
  const btns = document.querySelectorAll('.powerup-btn[data-eraser]');
  if (!btns.length) return;
  const canAfford = state.score >= ERASER_COST;
  btns.forEach(btn => {
    btn.classList.toggle('ready', canAfford);
    btn.classList.toggle('active', !!state.eraserMode);
    btn.classList.toggle('disabled', !canAfford);
    const label = btn.querySelector('.eraser-cost');
    if (label) label.textContent = `${ERASER_COST} pt`;
    const hint = btn.querySelector('.eraser-hint');
    if (hint) {
      hint.textContent = state.eraserMode
        ? 'Tria la rajola a eliminar'
        : (canAfford ? 'Elimina una rajola' : `Necessites ${ERASER_COST - state.score} pt més`);
    }
  });
}

function showScoreDelta(delta) {
  const scoreCard = document.querySelector('.score-card');
  if (!scoreCard) return;
  let d = scoreCard.querySelector('.score-delta');
  if (!d) {
    d = document.createElement('div');
    d.className = 'score-delta';
    scoreCard.appendChild(d);
  }
  d.textContent = `+${delta}`;
  d.classList.remove('animate');
  void d.offsetWidth;
  d.classList.add('animate');
}

function renderBoard() {
  const boardEl = document.getElementById('board');
  ensureBoardCells();
  const required = currentRequiredFigure();
  const seen = new Set();

  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const tile = state.board[r][c];
      if (!tile) continue;
      seen.add(tile.id);

      let entry = tileEls.get(tile.id);
      const { x, y } = tilePosition(r, c);

      if (!entry) {
        const el = document.createElement('div');
        el.className = `tile fig-${tile.type}`;
        el.innerHTML = figureSVG(tile.type);
        el.title = FIGURES[tile.type].name;
        el.style.setProperty('--tx', x + 'px');
        el.style.setProperty('--ty', y + 'px');
        el.style.transform = `translate(${x}px, ${y}px)`;
        if (tile._spawn) el.classList.add('spawning');
        if (tile._merge) el.classList.add('merging');
        boardEl.appendChild(el);
        entry = { el, type: tile.type };
        tileEls.set(tile.id, entry);
        setTimeout(() => el.classList.remove('spawning', 'merging'), 320);
      } else if (entry.type !== tile.type) {
        entry.el.className = `tile fig-${tile.type}`;
        entry.el.innerHTML = figureSVG(tile.type);
        entry.el.title = FIGURES[tile.type].name;
        entry.type = tile.type;
      }

      entry.el.style.setProperty('--tx', x + 'px');
      entry.el.style.setProperty('--ty', y + 'px');
      entry.el.style.transform = `translate(${x}px, ${y}px)`;

      if (tile.type === required && !state.eraserMode) entry.el.classList.add('highlight');
      else entry.el.classList.remove('highlight');

      if (state.eraserMode) entry.el.classList.add('eraser-target');
      else entry.el.classList.remove('eraser-target');

      const rr = r, cc = c;
      entry.el.onclick = () => handleTileClick(rr, cc);
      tile._spawn = false;
      tile._merge = false;
    }
  }

  for (const [id, entry] of Array.from(tileEls.entries())) {
    if (!seen.has(id) && !entry.el.classList.contains('depositing')) {
      entry.el.remove();
      tileEls.delete(id);
    }
  }
}

function renderMeasures() {
  const container = document.getElementById('measures');
  if (!container) return;
  container.innerHTML = '';
  state.measures.forEach((m, idx) => {
    const complete = m.deposited.length === m.required.length;
    const active = idx === state.currentMeasureIdx && !complete;

    const card = document.createElement('div');
    card.className = 'measure-card' + (complete ? ' complete' : '') + (active ? ' active' : '');

    const title = document.createElement('div');
    title.className = 'mc-title';
    title.innerHTML = `<span>Compàs ${idx + 1}</span><span>${complete ? '✓' : (active ? '●' : '')}</span>`;
    card.appendChild(title);

    const figs = buildFigureRow(m);
    card.appendChild(figs);
    container.appendChild(card);
  });
}

function buildFigureRow(m) {
  const figs = document.createElement('div');
  figs.className = 'measure-figs';
  m.required.forEach((fig, fi) => {
    const deposited = fi < m.deposited.length;
    const nextNeeded = fi === m.deposited.length && m.deposited.length < m.required.length;
    const badge = document.createElement('div');
    badge.className = 'figure-badge' + (deposited ? ' deposited' : '') + (nextNeeded ? ' required-next' : '');
    badge.innerHTML = figureSVG(fig);
    badge.title = FIGURES[fig].name;
    figs.appendChild(badge);
    if (fi < m.required.length - 1) {
      const plus = document.createElement('span');
      plus.className = 'plus';
      plus.textContent = '+';
      figs.appendChild(plus);
    }
  });
  return figs;
}

function renderCurrentTarget() {
  const el = document.getElementById('current-target');
  if (!el) return;
  const required = currentRequiredFigure();
  el.innerHTML = '';
  if (!required) {
    el.innerHTML = '<div class="text-emerald-300 font-medium flex items-center gap-2"><svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>Tots els compasos omplerts!</div>';
    return;
  }
  const badge = document.createElement('div');
  badge.className = 'figure-badge required-next';
  badge.innerHTML = figureSVG(required);
  el.appendChild(badge);

  const label = document.createElement('div');
  label.className = 'flex-1';
  const m = state.measures[state.currentMeasureIdx];
  const isAmalgam = m.required.length > 1;
  const progress = isAmalgam ? ` (${m.deposited.length + 1}/${m.required.length} de l'amalgama)` : '';
  label.innerHTML = `
    <p class="text-xs uppercase tracking-widest text-slate-400">Compàs ${state.currentMeasureIdx + 1}${progress}</p>
    <p class="text-base font-medium tracking-tight">${FIGURES[required].name}</p>
    <p class="text-xs text-slate-500">Fes clic a una rajola igual per dipositar-la</p>
  `;
  el.appendChild(label);
}

// ========= INPUT =========
function anyModalOpen() {
  return !!document.querySelector('#win-modal:not(.hidden), #lose-modal:not(.hidden)');
}

document.addEventListener('keydown', (e) => {
  if (anyModalOpen()) return;
  if (mode !== 'game' && mode !== 'tutorial') return;
  const map = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
  if (map[e.key]) {
    e.preventDefault();
    move(map[e.key]);
  }
});

const boardEl = document.getElementById('board');
let touchStart = null;
boardEl.addEventListener('touchstart', (e) => {
  const t = e.touches[0];
  touchStart = { x: t.clientX, y: t.clientY };
}, { passive: true });
boardEl.addEventListener('touchend', (e) => {
  if (!touchStart) return;
  const t = e.changedTouches[0];
  const dx = t.clientX - touchStart.x;
  const dy = t.clientY - touchStart.y;
  const ax = Math.abs(dx), ay = Math.abs(dy);
  if (Math.max(ax, ay) < 22) { touchStart = null; return; }
  if (ax > ay) move(dx > 0 ? 'right' : 'left');
  else move(dy > 0 ? 'down' : 'up');
  touchStart = null;
}, { passive: true });

// ========= SCREEN ROUTER =========
function mountBoardInto(screenName) {
  const host = document.querySelector(`[data-screen="${screenName}"] [data-board-slot]`);
  if (host) host.appendChild(document.getElementById('board'));
}

function showScreen(name) {
  mode = name;
  document.querySelectorAll('[data-screen]').forEach(el => el.classList.add('hidden'));
  const target = document.querySelector(`[data-screen="${name}"]`);
  if (target) target.classList.remove('hidden');

  const boardEl = document.getElementById('board');
  if (name === 'game' || name === 'tutorial') {
    mountBoardInto(name);
    boardEl.style.display = '';
  } else {
    boardEl.style.display = 'none';
  }

  if (name !== 'game') document.body.classList.remove('eraser-active');
  window.scrollTo({ top: 0, behavior: 'instant' });
}

// ========= LANDING / LEVEL SELECT =========
function renderLanding() {
  const figs = ['semicorxera', 'corxera', 'negra', 'blanca', 'rodona'];
  document.querySelectorAll('.lf-item').forEach((el, i) => {
    el.innerHTML = figureSVG(figs[i]);
  });
}

function renderLevelSelect() {
  const grid = document.getElementById('level-select-grid');
  grid.innerHTML = '';
  const completed = getCompletedLevel();
  const maxU = getMaxUnlocked();
  LEVELS.forEach(lvl => {
    const locked = lvl.id > maxU;
    const isCompleted = lvl.id <= completed;
    const isNext = lvl.id === maxU && !isCompleted;
    const best = getBestScore(lvl.id);

    const card = document.createElement('div');
    card.className = 'ls-card' + (locked ? ' locked' : '') + (isCompleted ? ' completed' : '') + (isNext ? ' next' : '');

    const badge = locked
      ? `<div class="ls-badge lock"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></div>`
      : (isCompleted
        ? `<div class="ls-badge done"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg></div>`
        : (isNext ? `<div class="ls-badge next-badge">Següent</div>` : ''));

    card.innerHTML = `
      ${badge}
      <div class="ls-num">${lvl.id}</div>
      <div class="ls-sig">${lvl.sig}</div>
      <div class="ls-desc">${LEVEL_DESC[lvl.id]}</div>
      ${best > 0 ? `<div class="ls-best">Millor · ${best}</div>` : ''}
    `;

    if (!locked) card.onclick = () => initGame(lvl.id);
    grid.appendChild(card);
  });

  // Footer with progress + reset
  const footer = document.getElementById('level-select-footer');
  if (footer) {
    footer.innerHTML = `
      <span>Desbloquejats: <strong>${maxU}</strong>/10</span>
      <button id="reset-progress" class="glass-btn">Reiniciar progrés</button>
    `;
    const rp = document.getElementById('reset-progress');
    if (rp) rp.onclick = () => {
      if (confirm('Segur que vols esborrar tot el progrés i les millors puntuacions?')) {
        resetProgress();
        renderLevelSelect();
      }
    };
  }
}

// ========= GAME ENTRY =========
function initGame(levelId) {
  if (!isLevelUnlocked(levelId)) {
    showScreen('level-select');
    renderLevelSelect();
    return;
  }
  hide('#win-modal'); hide('#lose-modal');
  document.body.classList.remove('eraser-active');
  clearTiles();
  const level = LEVELS.find(l => l.id === levelId);
  resetState({
    level: levelId,
    levelSig: level.sig,
    measures: level.build().map(req => ({ required: req, deposited: [] })),
  });
  spawnTile(); spawnTile();
  showScreen('game');
  render();
}

function showWinModal() {
  setCompletedLevel(state.level);
  const isLast = state.level === 10;
  const best = getBestScore(state.level);
  const newRecord = state.score >= best;
  const baseText = isLast
    ? 'Has superat el Caos Final. Mestre de les figures rítmiques!'
    : `Has tancat els 4 compasos en ${state.levelSig}.`;
  const scoreLine = newRecord
    ? `<span class="text-amber-300 font-semibold">Nou rècord · ${state.score} punts</span>`
    : `${state.score} punts · millor marca ${best}`;
  const unlockLine = isLast ? '' : `<div class="text-xs text-emerald-300 mt-1">Nivell ${state.level + 1} desbloquejat!</div>`;
  document.getElementById('win-text').innerHTML = `${baseText}<br><span class="text-xs text-slate-400">${scoreLine}</span>${unlockLine}`;
  document.getElementById('win-next').textContent = isLast ? 'Tornar a començar' : 'Següent nivell →';
  show('#win-modal');
}

// ========= TUTORIAL =========
const TUTORIAL_STEPS = [
  {
    title: 'Benvingut/da a Rajoles Rítmiques',
    text: 'Aquestes són les cinc figures rítmiques bàsiques, ordenades de la més curta a la més llarga. Amb elles construiràs compasos musicals.',
    setup: null,
    action: 'continue',
    showFigures: true,
    showStage: false,
  },
  {
    title: 'Com es mouen les rajoles',
    text: 'Fes servir les fletxes del teclat (o llisca amb el dit) per moure <em>totes</em> les rajoles en una direcció. Prova: <strong>prem la fletxa dreta</strong> per enviar la semicorxera al costat dret.',
    setup: () => {
      state.board[1][0] = { id: nextTileId++, type: 'semicorxera', _spawn: true };
    },
    action: 'move-right',
    showStage: true,
  },
  {
    title: 'Fusió binària: crea la corxera',
    text: 'Dues figures iguals que xoquen es fusionen en la següent: <strong>Semicorxera + Semicorxera = Corxera</strong>. Mou les peces <strong>cap a l’esquerra</strong> per ajuntar-les.',
    setup: () => {
      state.board[1][0] = { id: nextTileId++, type: 'semicorxera', _spawn: true };
      state.board[1][1] = { id: nextTileId++, type: 'semicorxera', _spawn: true };
    },
    action: 'merge-corxera',
    showStage: true,
  },
  {
    title: 'Fusió asimètrica: el puntet',
    text: 'Si una figura llisca cap a <strong>la seva meitat</strong>, es crea el <strong>puntet</strong>: <strong>Blanca + Negra = Blanca amb puntet</strong>. Ajunta-les movent cap a l’esquerra.',
    setup: () => {
      state.board[1][0] = { id: nextTileId++, type: 'blanca', _spawn: true };
      state.board[1][2] = { id: nextTileId++, type: 'negra', _spawn: true };
    },
    action: 'merge-blanca_dot',
    showStage: true,
  },
  {
    title: 'L’objectiu: omplir els compasos',
    text: 'A cada nivell tens <strong>4 compasos</strong> per omplir amb la figura exacta. Aquest compàs <strong>2/4</strong> demana una <strong>Blanca</strong>. Fusiona les dues negres per fabricar-la!',
    setup: () => {
      state.board[1][0] = { id: nextTileId++, type: 'negra', _spawn: true };
      state.board[1][2] = { id: nextTileId++, type: 'negra', _spawn: true };
      state.measures = [{ required: ['blanca'], deposited: [] }];
      state.currentMeasureIdx = 0;
    },
    action: 'merge-blanca',
    showStage: true,
    showMeasure: true,
  },
  {
    title: 'Diposita la figura al compàs',
    text: 'Molt bé. Ara la Blanca està ressaltada en groc perquè coincideix amb la figura que demana el compàs. <strong>Fes clic (o toca) la Blanca</strong> per dipositar-la.',
    setup: () => {
      state.board[1][1] = { id: nextTileId++, type: 'blanca', _spawn: true };
      state.measures = [{ required: ['blanca'], deposited: [] }];
      state.currentMeasureIdx = 0;
    },
    action: 'deposit-blanca',
    showStage: true,
    showMeasure: true,
  },
  {
    title: 'El Borrador: treu una figura que no encaixa',
    text: 'De vegades una fusió et deixa una figura que <strong>no encaixa</strong> en el compàs actiu (per exemple, una Negra amb puntet en un 2/4). Amb <strong>50 punts</strong> pots activar el <strong>Borrador</strong> i eliminar-la. <br><br>1) Prem el botó <strong>Borrador</strong> de sota. <br>2) Fes clic a la Negra amb puntet per esborrar-la.',
    setup: () => {
      state.board[1][1] = { id: nextTileId++, type: 'negra_dot', _spawn: true };
      state.score = ERASER_COST;
    },
    action: 'erase-any',
    showStage: true,
    showEraser: true,
  },
  {
    title: 'Ja estàs a punt!',
    text: 'Has après les mecàniques bàsiques: moure, fusionar, crear puntets, dipositar i fer servir el Borrador. Cada fusió i cada dipòsit et donen punts. Tria un nivell i comença la teva aventura rítmica!',
    setup: null,
    action: 'continue',
    showFigures: false,
    showStage: false,
    final: true,
  },
];

let tutorial = null;

function startTutorial() {
  tutorial = { step: 0, completedSteps: new Set() };
  showScreen('tutorial');
  loadTutorialStep();
}

function loadTutorialStep() {
  const step = TUTORIAL_STEPS[tutorial.step];
  resetState({ tutorial: true, noSpawn: true });
  clearTiles();
  if (step.setup) step.setup();
  render();

  // UI updates
  const total = TUTORIAL_STEPS.length;
  document.getElementById('tut-step-num').textContent = tutorial.step + 1;
  document.getElementById('tut-step-total').textContent = total;
  document.getElementById('tut-progress-bar').style.width = `${((tutorial.step) / (total - 1)) * 100}%`;
  document.getElementById('tut-chip').textContent = step.final ? 'Finalitzat' : `Pas ${tutorial.step + 1}`;
  document.getElementById('tut-title').textContent = step.title;
  document.getElementById('tut-text').innerHTML = step.text;

  // Figures showcase
  const figsRow = document.getElementById('tut-figures-row');
  if (step.showFigures) {
    figsRow.classList.remove('hidden');
    figsRow.innerHTML = '';
    [
      ['semicorxera', 'Semicorxera'],
      ['corxera', 'Corxera'],
      ['negra', 'Negra'],
      ['blanca', 'Blanca'],
      ['rodona', 'Rodona'],
    ].forEach(([type, name]) => {
      const card = document.createElement('div');
      card.className = 'tut-fig';
      card.innerHTML = `<div class="tf-svg">${figureSVG(type)}</div><div class="tf-name">${name}</div>`;
      figsRow.appendChild(card);
    });
  } else {
    figsRow.classList.add('hidden');
  }

  // Stage visibility
  const stage = document.getElementById('tut-stage');
  if (step.showStage) {
    stage.style.display = '';
    mountBoardInto('tutorial');
  } else {
    stage.style.display = 'none';
  }

  // Eraser button visibility (only on eraser step)
  const eraserWrap = document.getElementById('tut-eraser-wrap');
  if (eraserWrap) {
    if (step.showEraser) {
      eraserWrap.classList.remove('hidden');
      renderEraserButton();
    } else {
      eraserWrap.classList.add('hidden');
      state.eraserMode = false;
      document.body.classList.remove('eraser-active');
    }
  }

  // Measure panel
  const mw = document.getElementById('tut-measure-wrap');
  if (step.showMeasure && state.measures.length) {
    mw.classList.remove('hidden');
    renderTutorialMeasure();
  } else {
    mw.classList.add('hidden');
  }

  // Hint / success
  document.getElementById('tut-hint').classList.add('hidden');
  const done = tutorial.completedSteps.has(tutorial.step) || step.action === 'continue';
  const success = document.getElementById('tut-success');
  if (tutorial.completedSteps.has(tutorial.step) && step.action !== 'continue') {
    success.classList.remove('hidden');
  } else {
    success.classList.add('hidden');
  }

  // Buttons
  const nextBtn = document.getElementById('tut-next');
  const resetBtn = document.getElementById('tut-reset');
  nextBtn.disabled = !done;
  nextBtn.textContent = step.final ? 'Triar nivell →' : 'Següent →';
  resetBtn.style.display = step.setup ? '' : 'none';

  // Controls hint for each action type
  const ctrl = document.getElementById('tut-controls-hint');
  if (!step.showStage) ctrl.style.display = 'none';
  else {
    ctrl.style.display = '';
    if (step.action?.startsWith('move-')) {
      ctrl.textContent = `Usa la fletxa ${arrowLabel(step.action.slice(5))} del teclat o llisca amb el dit.`;
    } else if (step.action?.startsWith('merge-')) {
      ctrl.textContent = 'Mou les rajoles amb les fletxes per fer-les xocar i fusionar-les.';
    } else if (step.action?.startsWith('deposit-')) {
      ctrl.textContent = 'Fes clic (o toca) la rajola ressaltada en groc.';
    } else if (step.action === 'erase-any') {
      ctrl.textContent = 'Activa el Borrador i clica la rajola per eliminar-la.';
    } else {
      ctrl.textContent = 'Fletxes ↑ ↓ ← → · Llisca amb el dit';
    }
  }
}

function renderTutorialMeasure() {
  const box = document.getElementById('tut-measure');
  if (!box || !state.measures.length) return;
  box.innerHTML = '';
  const m = state.measures[state.currentMeasureIdx];
  const title = document.createElement('div');
  title.className = 'mc-title';
  title.innerHTML = `<span>Compàs 1 · 2/4</span><span>${m.deposited.length === m.required.length ? '✓' : '●'}</span>`;
  box.appendChild(title);
  box.appendChild(buildFigureRow(m));
}

function arrowLabel(dir) {
  return { up: '↑', down: '↓', left: '←', right: '→' }[dir] ?? dir;
}

function showTutHint(html) {
  const h = document.getElementById('tut-hint');
  h.innerHTML = html;
  h.classList.remove('hidden');
  clearTimeout(showTutHint._t);
  showTutHint._t = setTimeout(() => h.classList.add('hidden'), 3200);
}

function checkTutorialAfterMove(dir) {
  const step = TUTORIAL_STEPS[tutorial.step];
  if (typeof step.action !== 'string') return;

  if (step.action.startsWith('move-')) {
    if (step.action === `move-${dir}`) markTutorialComplete();
    return;
  }

  if (step.action.startsWith('merge-')) {
    const wanted = step.action.slice(6);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      if (state.board[r][c]?.type === wanted) { markTutorialComplete(); return; }
    }
    // If the only tiles that could produce the merge are gone, suggest reset
    if (boardIsStuckForMerge(wanted)) {
      showTutHint('Les peces no es poden combinar. Prem <strong>Reiniciar pas</strong> per tornar-ho a provar.');
    }
  }
}

function boardIsStuckForMerge(wanted) {
  // If there's no tile on the board at all, reset.
  const tiles = [];
  for (const row of state.board) for (const t of row) if (t) tiles.push(t);
  if (tiles.length === 0) return true;
  // If it already contains the wanted type, not stuck (just not detected yet).
  if (tiles.some(t => t.type === wanted)) return false;
  // Build value-to-count map and check whether the available tiles can, in principle,
  // sum to the wanted value using merges. Simplified: if total sixteenth-value <
  // wanted, stuck.
  const total = tiles.reduce((acc, t) => acc + FIGURES[t.type].value, 0);
  return total < FIGURES[wanted].value;
}

function checkTutorialAfterDeposit(type) {
  const step = TUTORIAL_STEPS[tutorial.step];
  if (step.action === `deposit-${type}`) markTutorialComplete();
}

function checkTutorialAfterErase() {
  const step = TUTORIAL_STEPS[tutorial.step];
  if (step.action === 'erase-any') markTutorialComplete();
}

function markTutorialComplete() {
  tutorial.completedSteps.add(tutorial.step);
  document.getElementById('tut-next').disabled = false;
  document.getElementById('tut-success').classList.remove('hidden');
  document.getElementById('tut-hint').classList.add('hidden');
}

function tutorialNext() {
  const step = TUTORIAL_STEPS[tutorial.step];
  if (!tutorial.completedSteps.has(tutorial.step) && step.action !== 'continue') {
    showTutHint('Has de completar aquesta acció abans d’avançar.');
    return;
  }
  if (step.final) {
    tutorial = null;
    showScreen('level-select');
    renderLevelSelect();
    return;
  }
  tutorial.step++;
  loadTutorialStep();
}

function tutorialResetStep() {
  loadTutorialStep();
}

// ========= UI WIRING =========
function show(sel) { document.querySelector(sel).classList.remove('hidden'); }
function hide(sel) { document.querySelector(sel).classList.add('hidden'); }

// Landing
document.getElementById('cta-play').onclick = () => {
  showScreen('level-select');
  renderLevelSelect();
};
document.getElementById('cta-howto').onclick = () => startTutorial();

// Level select
document.getElementById('ls-howto').onclick = () => startTutorial();

// Game
document.getElementById('btn-reset').onclick = () => initGame(state.level);
document.getElementById('btn-help').onclick  = () => startTutorial();
document.getElementById('btn-menu').onclick  = () => { showScreen('level-select'); renderLevelSelect(); };
document.getElementById('btn-menu-inline').onclick = () => { showScreen('level-select'); renderLevelSelect(); };
document.getElementById('btn-eraser').onclick = toggleEraserMode;
const tutEraserBtn = document.getElementById('tut-btn-eraser');
if (tutEraserBtn) tutEraserBtn.onclick = toggleEraserMode;

document.addEventListener('keydown', (e) => {
  if (e.key === 'e' || e.key === 'E') {
    if (mode === 'game') toggleEraserMode();
  } else if (e.key === 'Escape' && state?.eraserMode) {
    state.eraserMode = false;
    document.body.classList.remove('eraser-active');
    render();
  }
});

// Win / lose modals
document.getElementById('win-replay').onclick = () => { hide('#win-modal'); initGame(state.level); };
document.getElementById('win-menu').onclick   = () => { hide('#win-modal'); showScreen('level-select'); renderLevelSelect(); };
document.getElementById('win-next').onclick   = () => {
  hide('#win-modal');
  if (state.level === 10) { showScreen('level-select'); renderLevelSelect(); }
  else initGame(state.level + 1);
};
document.getElementById('lose-retry').onclick = () => { hide('#lose-modal'); initGame(state.level); };

// Tutorial
document.getElementById('tut-next').onclick = tutorialNext;
document.getElementById('tut-reset').onclick = tutorialResetStep;

// Navigation buttons (data-nav)
document.querySelectorAll('[data-nav]').forEach(btn => {
  btn.onclick = () => {
    const target = btn.dataset.nav;
    if (target === 'landing') {
      tutorial = null;
      clearTiles();
      resetState();
      showScreen('landing');
    } else if (target === 'level-select') {
      showScreen('level-select');
      renderLevelSelect();
    }
  };
});

// ========= BOOT =========
renderLanding();
showScreen('landing');
