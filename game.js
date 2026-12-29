/**
 * game.js — Core game loop, chart definitions, input handling, and state logic
 * for Mycelium Planisphere.
 */
(function () {
  'use strict';

  const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

  const CHARTS = [
    {
      name: 'Spore Dawn',
      rotSpeed: 0.04,
      startSap: 100,
      maxRangeFactor: 0.58,
      blightCount: 0,
      nodes: [
        { type: 'core', dist: 0, angle: 0 },
        { type: 'anchor', dist: 0.42, angle: -1.57 },
        { type: 'star', dist: 0.46, angle: 0.52 },
        { type: 'anchor', dist: 0.44, angle: 2.62 },
        { type: 'well', dist: 0.78, angle: -0.52 },
        { type: 'anchor', dist: 0.8, angle: 1.57 },
        { type: 'star', dist: 0.78, angle: -2.6 },
        { type: 'spore', dist: 0.88, angle: -0.95 }
      ]
    },
    {
      name: 'Silver Meridian',
      rotSpeed: -0.072,
      startSap: 115,
      maxRangeFactor: 0.52,
      blightCount: 1,
      nodes: [
        { type: 'core', dist: 0, angle: 0 },
        // Upper / West split hyphae branch (Constellation Line A)
        { type: 'star', dist: 0.36, angle: -2.35 },
        { type: 'anchor', dist: 0.68, angle: -2.5 },
        { type: 'anchor', dist: 0.86, angle: -1.75 },
        { type: 'well', dist: 0.56, angle: -1.25 },
        // Lower / East split hyphae branch (Constellation Line B)
        { type: 'star', dist: 0.36, angle: 0.78 },
        { type: 'anchor', dist: 0.68, angle: 0.55 },
        { type: 'anchor', dist: 0.86, angle: -0.15 },
        { type: 'well', dist: 0.56, angle: 1.85 },
        // Additional dormant spore obstacles along dead ends
        { type: 'spore', dist: 0.88, angle: 2.5 },
        { type: 'spore', dist: 0.84, angle: -0.92 },
        { type: 'spore', dist: 0.44, angle: 2.15 }
      ]
    },
    {
      name: 'Velvet Equinox',
      rotSpeed: 0.085,
      startSap: 110,
      maxRangeFactor: 0.52,
      blightCount: 2,
      nodes: [
        { type: 'core', dist: 0, angle: 0 },
        { type: 'anchor', dist: 0.36, angle: -1.57 },
        { type: 'star', dist: 0.36, angle: 0 },
        { type: 'anchor', dist: 0.36, angle: 1.57 },
        { type: 'star', dist: 0.36, angle: 3.14 },
        { type: 'well', dist: 0.68, angle: -0.78 },
        { type: 'well', dist: 0.68, angle: 2.35 },
        { type: 'anchor', dist: 0.86, angle: -2.35 },
        { type: 'anchor', dist: 0.86, angle: 0.78 },
        { type: 'star', dist: 0.9, angle: -1.57 }
      ]
    },
    {
      name: 'Amber Astrolabe',
      rotSpeed: -0.105,
      startSap: 115,
      maxRangeFactor: 0.5,
      blightCount: 2,
      nodes: [
        { type: 'core', dist: 0, angle: 0 },
        { type: 'star', dist: 0.34, angle: -1.0 },
        { type: 'anchor', dist: 0.34, angle: 1.1 },
        { type: 'star', dist: 0.34, angle: 3.14 },
        { type: 'well', dist: 0.62, angle: -2.1 },
        { type: 'well', dist: 0.62, angle: 0.1 },
        { type: 'anchor', dist: 0.64, angle: 2.1 },
        { type: 'anchor', dist: 0.9, angle: -1.57 },
        { type: 'anchor', dist: 0.9, angle: -0.35 },
        { type: 'anchor', dist: 0.9, angle: 1.25 },
        { type: 'star', dist: 0.88, angle: 2.85 }
      ]
    },
    {
      name: 'Crown of Hyphae',
      rotSpeed: 0.125,
      startSap: 120,
      maxRangeFactor: 0.49,
      blightCount: 3,
      nodes: [
        { type: 'core', dist: 0, angle: 0 },
        { type: 'anchor', dist: 0.35, angle: -1.57 },
        { type: 'star', dist: 0.35, angle: -0.3 },
        { type: 'anchor', dist: 0.35, angle: 0.95 },
        { type: 'star', dist: 0.35, angle: 2.2 },
        { type: 'anchor', dist: 0.35, angle: -2.8 },
        { type: 'well', dist: 0.66, angle: -0.95 },
        { type: 'well', dist: 0.66, angle: 1.57 },
        { type: 'well', dist: 0.66, angle: -2.2 },
        { type: 'anchor', dist: 0.9, angle: -1.57 },
        { type: 'anchor', dist: 0.9, angle: 0.25 },
        { type: 'anchor', dist: 0.9, angle: 2.85 }
      ]
    }
  ];

  const canvas = document.getElementById('game-canvas');
  const audio = new window.MyceliumAudio();
  const graphics = new window.MyceliumGraphics(canvas);

  const ui = {
    hud: document.getElementById('hud'),
    hintBar: document.getElementById('hint-bar'),
    levelName: document.getElementById('hud-level-name'),
    timer: document.getElementById('hud-timer'),
    lives: document.getElementById('hud-lives'),
    moves: document.getElementById('hud-moves'),
    bloomed: document.getElementById('hud-bloomed'),
    sap: document.getElementById('hud-sap'),
    sapFill: document.getElementById('sap-fill'),
    btnMusic: document.getElementById('btn-music'),
    btnMute: document.getElementById('btn-mute'),
    btnRestart: document.getElementById('btn-restart'),
    btnPause: document.getElementById('btn-pause'),
    overlayTitle: document.getElementById('overlay-title'),
    overlayInstructions: document.getElementById('overlay-instructions'),
    overlayLevel1Intro: document.getElementById('overlay-level1-intro'),
    overlayPause: document.getElementById('overlay-pause'),
    overlayLevel: document.getElementById('overlay-level'),
    overlayGameOver: document.getElementById('overlay-gameover'),
    levelEyebrow: document.getElementById('level-eyebrow'),
    levelTitle: document.getElementById('level-title'),
    levelSummary: document.getElementById('level-summary'),
    gameoverSummary: document.getElementById('gameover-summary'),
    btnPlay: document.getElementById('btn-play'),
    btnStartLevel1: document.getElementById('btn-start-level1'),
    btnInstructions: document.getElementById('btn-instructions'),
    btnInstructionsClose: document.getElementById('btn-instructions-close'),
    btnExit: document.getElementById('btn-exit'),
    btnResume: document.getElementById('btn-resume'),
    btnPauseRestart: document.getElementById('btn-pause-restart'),
    btnPauseMenu: document.getElementById('btn-pause-menu'),
    btnNext: document.getElementById('btn-next'),
    btnLevelReplay: document.getElementById('btn-level-replay'),
    btnRetry: document.getElementById('btn-retry'),
    btnRotLeft: document.getElementById('btn-rot-left'),
    btnRotRight: document.getElementById('btn-rot-right')
  };

  const state = {
    mode: 'title', // title | playing | paused | levelComplete | gameOver
    chartIndex: 0,
    chartAngle: 0,
    manualAngVel: 0,
    wheelGlow: 0,
    rotateInput: 0, // -1 left, 0 none, +1 right
    targetAngle: 0,
    aligned: false,
    matchFlash: 0,
    matchRings: [],
    score: 0,
    lives: 3,
    movesLeft: 18,
    movesSpentSinceMatch: 0,
    levelTime: 0,
    sap: 100,
    maxSap: 120,
    maxLinkRange: 150,
    nodes: [],
    edges: [],
    blights: [],
    particles: [],
    dragFromIndex: null,
    hoverIndex: null,
    pointer: null,
    lastTime: 0,
    elapsed: 0
  };

  function loadChart(index) {
    state.chartIndex = index % CHARTS.length;
    const chart = CHARTS[state.chartIndex];
    state.chartAngle = 0;
    state.sap = chart.startSap;
    state.maxSap = Math.max(120, chart.startSap);
    state.lives = index === 1 ? 2 : 3; // Level 2: 2 lives; Level 1 stays at 3
    state.movesLeft = Math.max(12, chart.nodes.length + 7);
    state.movesSpentSinceMatch = 0;
    state.levelTime = index === 0 ? 120 : index === 1 ? 90 : 120 + index * 15; // Level 1: 120s, Level 2: 90s
    state.targetAngle = ((index + 1) * Math.PI) / 3; // Primary target angle
    state.targets = index === 1
      ? [
          { angle: -Math.PI * 0.68, matched: false, label: 'West Lane' },
          { angle: Math.PI * 0.22, matched: false, label: 'East Lane' }
        ]
      : [{ angle: state.targetAngle, matched: false, label: 'Primary' }];
    state.aligned = false;
    state.matchFlash = 0;
    state.matchRings = [];
    state.edges = [];
    state.particles = [];
    state.dragFromIndex = null;
    state.hoverIndex = null;
    state.maxLinkRange = graphics.radius * chart.maxRangeFactor;

    state.nodes = chart.nodes.map((def, i) => ({
      id: i,
      type: def.type,
      baseDist: def.dist,
      baseAngle: def.angle,
      r: def.type === 'core' ? 14 : def.type === 'anchor' ? 11 : def.type === 'well' ? 10 : def.type === 'spore' ? 10.5 : 8.5,
      x: graphics.cx,
      y: graphics.cy,
      connected: def.type === 'core',
      triggered: false
    }));

    state.blights = [];
    for (let i = 0; i < chart.blightCount; i++) {
      state.blights.push({
        orbitR: 0.48 + (i % 2) * 0.24,
        angle: (i * Math.PI * 2) / chart.blightCount + 0.6,
        speed: (i % 2 === 0 ? 1 : -1) * (0.42 + i * 0.1),
        r: 9,
        phase: i * 1.9,
        x: graphics.cx,
        y: graphics.cy,
        cooldown: 0
      });
    }

    updateWorldPositions();
    updateHUD();
  }

  function updateWorldPositions() {
    const rad = graphics.radius;
    state.maxLinkRange = rad * CHARTS[state.chartIndex].maxRangeFactor;

    for (const node of state.nodes) {
      if (node.type === 'core') {
        node.x = graphics.cx;
        node.y = graphics.cy;
      } else {
        const a = node.baseAngle + state.chartAngle;
        node.x = graphics.cx + Math.cos(a) * node.baseDist * rad;
        node.y = graphics.cy + Math.sin(a) * node.baseDist * rad;
      }
    }

    for (const mote of state.blights) {
      mote.x = graphics.cx + Math.cos(mote.angle) * mote.orbitR * rad;
      mote.y = graphics.cy + Math.sin(mote.angle) * mote.orbitR * rad;
    }
  }

  function spawnParticles(x, y, color, count = 14) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 25 + Math.random() * 85;
      const life = 0.45 + Math.random() * 0.45;
      state.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        r: 1.4 + Math.random() * 2.4,
        color,
        life,
        maxLife: life
      });
    }
  }

  function recomputeConnectivity() {
    for (const node of state.nodes) {
      node.connected = node.type === 'core';
    }
    const queue = [0];
    const visited = new Set([0]);
    while (queue.length) {
      const cur = queue.shift();
      for (const e of state.edges) {
        const next = e.a === cur ? e.b : e.b === cur ? e.a : -1;
        if (next !== -1 && !visited.has(next)) {
          visited.add(next);
          state.nodes[next].connected = true;
          queue.push(next);
        }
      }
    }
  }

  function hasPath(start, goal) {
    if (start === goal) return true;
    const stack = [start];
    const seen = new Set([start]);
    while (stack.length) {
      const cur = stack.pop();
      for (const e of state.edges) {
        const next = e.a === cur ? e.b : e.b === cur ? e.a : -1;
        if (next === goal) return true;
        if (next !== -1 && !seen.has(next)) {
          seen.add(next);
          stack.push(next);
        }
      }
    }
    return false;
  }

  function tryConnect(idxA, idxB) {
    if (idxA === null || idxB === null || idxA === idxB) return false;
    const a = state.nodes[idxA];
    const b = state.nodes[idxB];
    if (!a || !b) return false;

    // Must start or end on a connected node
    if (!a.connected && !b.connected) {
      audio.playDeny();
      return false;
    }

    // Prevent duplicate edge
    const exists = state.edges.some(
      (e) => (e.a === idxA && e.b === idxB) || (e.a === idxB && e.b === idxA)
    );
    if (exists) return false;

    const dist = Math.hypot(a.x - b.x, a.y - b.y);
    if (dist > state.maxLinkRange) {
      audio.playDeny();
      return false;
    }

    const cost = Math.max(8, Math.round((dist / graphics.radius) * 28));
    if (state.sap < cost || state.movesLeft <= 0) {
      audio.playDeny();
      return false;
    }

    state.sap = Math.max(0, state.sap - cost);
    state.movesLeft = Math.max(0, state.movesLeft - 1);
    const closesLoop = hasPath(idxA, idxB);

    const newEdge = {
      a: idxA,
      b: idxB,
      fortified: closesLoop,
      seed: Math.random() * 100
    };
    state.edges.push(newEdge);

    // If a loop is formed, fortify connected edges in that cycle neighborhood
    if (closesLoop) {
      for (const e of state.edges) {
        if (e.a === idxA || e.b === idxA || e.a === idxB || e.b === idxB) {
          e.fortified = true;
        }
      }
      state.score += 120;
      spawnParticles((a.x + b.x) * 0.5, (a.y + b.y) * 0.5, '#f2cc7e', 18);
    }

    const wasConnectedB = b.connected;
    const wasConnectedA = a.connected;
    recomputeConnectivity();

    const newlyBloomed =
      (!wasConnectedB && b.connected ? b : null) || (!wasConnectedA && a.connected ? a : null);

    if (newlyBloomed) {
      if (newlyBloomed.type === 'spore') {
        // Dangerous dormant spore obstacle triggered!
        newlyBloomed.triggered = true;
        state.lives = Math.max(0, state.lives - 1);
        state.sap = Math.max(0, state.sap - 20);
        spawnParticles(newlyBloomed.x, newlyBloomed.y, '#ff4d88', 24);
        audio.playSever();
      } else if (newlyBloomed.type === 'well') {
        state.sap = Math.min(state.maxSap, state.sap + 30);
        state.score += 80;
        spawnParticles(newlyBloomed.x, newlyBloomed.y, '#44d19f', 16);
        audio.playBloom();
      } else if (newlyBloomed.type === 'anchor') {
        state.score += 150;
        spawnParticles(newlyBloomed.x, newlyBloomed.y, '#f2cc7e', 20);
        audio.playBloom();
      } else {
        state.score += 60;
        spawnParticles(newlyBloomed.x, newlyBloomed.y, '#5ef2d6', 14);
        audio.playBloom();
      }
    } else {
      state.score += 25;
      audio.playConnect(closesLoop);
    }

    updateHUD();
    checkWinOrLoss();
    return true;
  }

  function pointToSegmentDist(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function checkWinOrLoss() {
    if (state.mode !== 'playing') return;

    const anchors = state.nodes.filter((n) => n.type === 'anchor');
    const allAnchorsLit = anchors.every((n) => n.connected);
    const allTargetsMatched = !state.targets || state.targets.every((t) => t.matched);
    if (allAnchorsLit && allTargetsMatched) {
      state.mode = 'levelComplete';
      state.score += Math.round(state.sap * 3);
      audio.playLevelComplete();
      const chart = CHARTS[state.chartIndex];
      const isFinal = state.chartIndex === CHARTS.length - 1;
      const isLevel1 = state.chartIndex === 0;
      const isLevel2 = state.chartIndex === 1;
      ui.levelEyebrow.textContent = isFinal
        ? 'ALL CHARTS COMPLETE'
        : isLevel1
        ? 'SKY PORTAL OPENED · LEVEL 1 VICTORY'
        : isLevel2
        ? 'FINAL SKY PORTAL OPENED · LEVEL 2 VICTORY'
        : 'CONSTELLATION AWAKENED';
      ui.levelTitle.textContent = isFinal ? 'Planisphere Illuminated' : `${chart.name} Complete!`;
      ui.levelSummary.textContent =
        `Starlight: ${state.score} · Time Left: ${formatTime(state.levelTime)} · Lives: ${state.lives} · Moves Left: ${state.movesLeft}`;
      ui.btnNext.textContent = isFinal
        ? 'Play Again'
        : isLevel1
        ? 'Continue to Level 2'
        : isLevel2
        ? 'Continue to Level 3'
        : 'Next Chart';
      showOverlay(ui.overlayLevel);
      return;
    }

    if (state.lives <= 0 || state.movesLeft <= 0 || state.levelTime <= 0) {
      state.mode = 'gameOver';
      audio.playGameOver();
      const reason = state.levelTime <= 0 ? 'Time expired' : state.lives <= 0 ? 'Out of lives' : 'Out of moves';
      ui.gameoverSummary.textContent = `${reason} on ${CHARTS[state.chartIndex].name} · Starlight: ${state.score}.`;
      showOverlay(ui.overlayGameOver);
      return;
    }

    if (state.sap <= 0) {
      const hasWell = state.nodes.some((n) => n.type === 'well' && n.connected);
      if (!hasWell) {
        state.mode = 'gameOver';
        audio.playGameOver();
        ui.gameoverSummary.textContent = `Reached Chart ${ROMAN[state.chartIndex]} with ${state.score} Starlight.`;
        showOverlay(ui.overlayGameOver);
      }
    }
  }

  function formatTime(secs) {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function updateHUD() {
    const anchors = state.nodes.filter((n) => n.type === 'anchor');
    const lit = anchors.filter((n) => n.connected).length;
    ui.levelName.textContent = CHARTS[state.chartIndex].name;
    ui.timer.textContent = formatTime(state.levelTime);
    ui.lives.textContent = state.lives > 0 ? '♥ '.repeat(state.lives).trim() : '—';
    ui.moves.textContent = state.movesLeft;
    ui.bloomed.textContent = `${lit} / ${anchors.length}`;
    const sapRounded = Math.round(state.sap);
    ui.sap.textContent = sapRounded;
    ui.sapFill.style.width = `${Math.max(0, Math.min(100, (state.sap / state.maxSap) * 100))}%`;
  }

  function showOverlay(el) {
    [
      ui.overlayTitle,
      ui.overlayInstructions,
      ui.overlayLevel1Intro,
      ui.overlayPause,
      ui.overlayLevel,
      ui.overlayGameOver
    ].forEach((o) => o && o.classList.add('hidden'));
    if (el) el.classList.remove('hidden');
  }

  function startGame() {
    audio.ensureContext();
    state.score = 0;
    loadChart(0);
    state.mode = 'paused';
    showOverlay(ui.overlayLevel1Intro);
  }

  function beginLevel1Play() {
    audio.ensureContext();
    state.mode = 'playing';
    showOverlay(null);
    ui.hud.classList.remove('hidden');
    ui.hintBar.classList.remove('hidden');
  }

  function togglePause() {
    if (state.mode === 'playing') {
      state.mode = 'paused';
      showOverlay(ui.overlayPause);
    } else if (state.mode === 'paused') {
      state.mode = 'playing';
      showOverlay(null);
    }
  }

  function findNodeAt(x, y) {
    for (let i = state.nodes.length - 1; i >= 0; i--) {
      const n = state.nodes[i];
      if (Math.hypot(x - n.x, y - n.y) <= n.r + 14) {
        return i;
      }
    }
    return null;
  }

  function getPointerPos(evt) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: evt.clientX - rect.left,
      y: evt.clientY - rect.top
    };
  }

  // Input listeners
  canvas.addEventListener('pointerdown', (evt) => {
    if (state.mode !== 'playing') return;
    audio.ensureContext();
    const pos = getPointerPos(evt);
    state.pointer = pos;
    const idx = findNodeAt(pos.x, pos.y);
    if (idx !== null && state.nodes[idx].connected) {
      state.dragFromIndex = idx;
      state.hoverIndex = idx;
      canvas.setPointerCapture(evt.pointerId);
    }
  });

  canvas.addEventListener('pointermove', (evt) => {
    const pos = getPointerPos(evt);
    state.pointer = pos;
    state.hoverIndex = findNodeAt(pos.x, pos.y);
  });

  canvas.addEventListener('pointerup', (evt) => {
    if (state.mode === 'playing' && state.dragFromIndex !== null) {
      const pos = getPointerPos(evt);
      const targetIdx = findNodeAt(pos.x, pos.y);
      if (targetIdx !== null && targetIdx !== state.dragFromIndex) {
        tryConnect(state.dragFromIndex, targetIdx);
      }
    }
    state.dragFromIndex = null;
  });

  canvas.addEventListener('contextmenu', (evt) => {
    evt.preventDefault();
    state.dragFromIndex = null;
  });

  // UI buttons
  ui.btnPlay.addEventListener('click', startGame);
  if (ui.btnStartLevel1) ui.btnStartLevel1.addEventListener('click', beginLevel1Play);
  ui.btnInstructions.addEventListener('click', () => {
    showOverlay(ui.overlayInstructions);
  });
  ui.btnInstructionsClose.addEventListener('click', () => {
    showOverlay(ui.overlayTitle);
  });
  ui.btnExit.addEventListener('click', () => {
    // Graceful browser exit action (closes tab if allowed, else resets cleanly)
    window.close();
    if (!window.closed) {
      ui.btnExit.textContent = 'Close tab to exit';
      setTimeout(() => {
        ui.btnExit.textContent = 'Exit';
      }, 2200);
    }
  });
  ui.btnPause.addEventListener('click', togglePause);
  ui.btnResume.addEventListener('click', togglePause);
  ui.btnRestart.addEventListener('click', () => {
    if (state.mode === 'title') return;
    loadChart(state.chartIndex);
    state.mode = 'playing';
    showOverlay(null);
  });
  ui.btnPauseRestart.addEventListener('click', () => {
    loadChart(state.chartIndex);
    state.mode = 'playing';
    showOverlay(null);
  });
  if (ui.btnPauseMenu) {
    ui.btnPauseMenu.addEventListener('click', () => {
      state.mode = 'title';
      ui.hud.classList.add('hidden');
      ui.hintBar.classList.add('hidden');
      showOverlay(ui.overlayTitle);
    });
  }
  ui.btnNext.addEventListener('click', () => {
    if (state.chartIndex === CHARTS.length - 1) {
      startGame();
    } else {
      loadChart(state.chartIndex + 1);
      state.mode = 'playing';
      showOverlay(null);
    }
  });
  ui.btnLevelReplay.addEventListener('click', () => {
    loadChart(state.chartIndex);
    state.mode = 'playing';
    showOverlay(null);
  });
  ui.btnRetry.addEventListener('click', () => {
    loadChart(state.chartIndex);
    state.mode = 'playing';
    showOverlay(null);
  });
  if (ui.btnMusic) {
    ui.btnMusic.addEventListener('click', () => {
      audio.ensureContext();
      const muted = audio.toggleMusic();
      ui.btnMusic.classList.toggle('muted', muted);
      ui.btnMusic.textContent = muted ? '×' : '♫';
    });
  }
  ui.btnMute.addEventListener('click', () => {
    audio.ensureContext();
    const muted = audio.toggleSfx();
    ui.btnMute.classList.toggle('muted', muted);
    ui.btnMute.textContent = muted ? '×' : '♪';
  });

  // Spend 1 move per valid rotation gesture; block when budget reaches 0
  function beginWheelRotation(dir, btn) {
    if (state.mode !== 'playing') return;
    if (state.rotateInput === dir) return;
    if (state.movesLeft <= 0) {
      audio.playDeny();
      return;
    }
    state.movesLeft = Math.max(0, state.movesLeft - 1);
    state.movesSpentSinceMatch += 1;
    state.rotateInput = dir;
    audio.playRotateTick();
    if (btn) btn.classList.add('active');
    updateHUD();
  }

  // On-screen rotation controls (hold to rotate smoothly)
  function bindRotButton(btn, dir) {
    if (!btn) return;
    const start = (evt) => {
      evt.preventDefault();
      beginWheelRotation(dir, btn);
    };
    const stop = () => {
      if (state.rotateInput === dir) state.rotateInput = 0;
      btn.classList.remove('active');
    };
    btn.addEventListener('pointerdown', start);
    btn.addEventListener('pointerup', stop);
    btn.addEventListener('pointerleave', stop);
    btn.addEventListener('pointercancel', stop);
  }
  bindRotButton(ui.btnRotLeft, -1);
  bindRotButton(ui.btnRotRight, 1);

  window.addEventListener('keydown', (evt) => {
    const key = evt.key.toLowerCase();
    if (evt.key === 'ArrowLeft') {
      if (state.mode === 'playing') {
        evt.preventDefault();
        beginWheelRotation(-1, ui.btnRotLeft);
      }
    } else if (evt.key === 'ArrowRight') {
      if (state.mode === 'playing') {
        evt.preventDefault();
        beginWheelRotation(1, ui.btnRotRight);
      }
    } else if (key === 'm') {
      ui.btnMute.click();
    } else if (key === 'r' && state.mode !== 'title') {
      loadChart(state.chartIndex);
      state.mode = 'playing';
      showOverlay(null);
    } else if (key === 'p' || key === ' ') {
      if (state.mode === 'playing' || state.mode === 'paused') {
        evt.preventDefault();
        togglePause();
      }
    }
  });

  window.addEventListener('keyup', (evt) => {
    if (evt.key === 'ArrowLeft') {
      if (state.rotateInput === -1) state.rotateInput = 0;
      if (ui.btnRotLeft) ui.btnRotLeft.classList.remove('active');
    } else if (evt.key === 'ArrowRight') {
      if (state.rotateInput === 1) state.rotateInput = 0;
      if (ui.btnRotRight) ui.btnRotRight.classList.remove('active');
    }
  });

  window.addEventListener('resize', () => {
    graphics.resize();
    updateWorldPositions();
  });

  function update(dt) {
    state.elapsed += dt;

    if (state.mode === 'playing') {
      const chart = CHARTS[state.chartIndex];
      state.levelTime = Math.max(0, state.levelTime - dt);
      if (state.levelTime <= 0) {
        checkWinOrLoss();
      }

      // Smooth damped manual rotation with clamped max speed (prevents uncontrolled spin)
      const MAX_MANUAL_SPEED = 1.45; // rad/s
      const ACCEL = 5.2;
      const DAMP = 6.0;
      if (state.rotateInput !== 0) {
        state.manualAngVel += state.rotateInput * ACCEL * dt;
        state.manualAngVel = Math.max(-MAX_MANUAL_SPEED, Math.min(MAX_MANUAL_SPEED, state.manualAngVel));
      } else {
        state.manualAngVel *= Math.max(0, 1 - DAMP * dt);
        if (Math.abs(state.manualAngVel) < 0.004) state.manualAngVel = 0;
      }

      const speedRatio = Math.min(1, Math.abs(state.manualAngVel) / MAX_MANUAL_SPEED);
      state.wheelGlow += (speedRatio - state.wheelGlow) * Math.min(1, dt * 8);

      state.chartAngle += (chart.rotSpeed + state.manualAngVel) * dt;

      // Constellation alignment matching check (supports single & dual targets)
      const ALIGN_TOL = 0.12; // ~7 degrees
      let anyMatchedNow = false;
      for (const target of state.targets) {
        const diff = Math.abs(Math.atan2(Math.sin(state.chartAngle - target.angle), Math.cos(state.chartAngle - target.angle)));
        if (diff <= ALIGN_TOL) {
          anyMatchedNow = true;
          if (!target.matched) {
            target.matched = true;
            state.matchFlash = 1.0;
            state.score += 200;
            if (state.movesSpentSinceMatch > 0) {
              state.movesLeft += state.movesSpentSinceMatch;
              state.movesSpentSinceMatch = 0;
            }
            state.matchRings.push({ r: graphics.radius * 0.2, maxR: graphics.radius * 1.18, life: 0.9, maxLife: 0.9 });
            spawnParticles(graphics.cx, graphics.cy, '#f2cc7e', 24);
            spawnParticles(graphics.cx, graphics.cy, '#5ef2d6', 18);
            audio.playBloom();
            updateHUD();
          }
        }
      }
      state.aligned = anyMatchedNow || state.targets.every((t) => t.matched);

      if (state.matchFlash > 0) {
        state.matchFlash = Math.max(0, state.matchFlash - dt * 1.4);
      }

      for (let i = state.matchRings.length - 1; i >= 0; i--) {
        const ring = state.matchRings[i];
        ring.life -= dt;
        const progress = 1 - ring.life / ring.maxLife;
        ring.r = graphics.radius * (0.2 + progress * 1.02);
        if (ring.life <= 0) state.matchRings.splice(i, 1);
      }

      // Passive sap regeneration from connected Spore Wells
      const connectedWells = state.nodes.filter((n) => n.type === 'well' && n.connected).length;
      if (connectedWells > 0) {
        state.sap = Math.min(state.maxSap, state.sap + connectedWells * 2.2 * dt);
      }

      // Move blight motes and check unfortified edge collisions
      for (const mote of state.blights) {
        mote.angle += mote.speed * dt;
        mote.cooldown = Math.max(0, mote.cooldown - dt);
      }

      updateWorldPositions();

      for (const mote of state.blights) {
        if (mote.cooldown > 0) continue;
        for (let i = state.edges.length - 1; i >= 0; i--) {
          const e = state.edges[i];
          if (e.fortified) continue;
          const a = state.nodes[e.a];
          const b = state.nodes[e.b];
          if (pointToSegmentDist(mote.x, mote.y, a.x, a.y, b.x, b.y) < mote.r + 3) {
            spawnParticles(mote.x, mote.y, '#e26d95', 14);
            state.edges.splice(i, 1);
            recomputeConnectivity();
            state.lives = Math.max(0, state.lives - 1);
            mote.cooldown = 1.6;
            audio.playSever();
            checkWinOrLoss();
            break;
          }
        }
      }

      updateHUD();
    } else {
      // Gentle ambient rotation on title / overlays
      state.chartAngle += 0.025 * dt;
      updateWorldPositions();
    }

    // Update particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        state.particles.splice(i, 1);
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.96;
        p.vy *= 0.96;
      }
    }
  }

  function frame(ts) {
    if (!state.lastTime) state.lastTime = ts;
    const dt = Math.min(0.05, (ts - state.lastTime) / 1000);
    state.lastTime = ts;

    update(dt);
    graphics.render(state, state.elapsed);
    requestAnimationFrame(frame);
  }

  // Initialize
  graphics.resize();
  loadChart(0);
  requestAnimationFrame(frame);
})();
