// Museum of Us — first-person museum (three.js).
// States: loading → intro (cover) → exploring ⇄ paused (cover) / panel / prompt.
import * as THREE from '../vendor/three/three.module.min.js';
import { DATA, site, sections, sectionById, listJoin, isBlank, exhibitHTML, wireMedia } from './content.js';
import { buildMuseum, roomAt, SPAWNS, EYE } from './world.js';
import { fontsReady } from './textures.js';

const $ = (sel) => document.querySelector(sel);
const body = document.body;
const canvas = $('#scene');
const ui = {
  overlay: $('#overlay'),
  enter: $('#btn-enter'),
  warning: $('#ov-warning'),
  location: $('#location'),
  prompt: $('#prompt'),
  toast: $('#toast'),
  panel: $('#panel'),
  panelCard: $('#panel .panel-card'),
  panelBody: $('#panel .panel-body'),
  panelClose: $('#panel .panel-close'),
  resume: $('#resume'),
  resumeBtn: $('#resume button'),
  touch: $('#touch-controls'),
};

const params = new URLSearchParams(location.search);
const isTouch = window.matchMedia('(pointer: coarse)').matches && !window.matchMedia('(pointer: fine)').matches;
const canLock = 'requestPointerLock' in Element.prototype && !params.has('nolock') && !isTouch;

let state = 'loading';
let dragMode = !canLock;
let returnState = 'exploring';
let renderer, scene, camera, world;
let target = null;
let needsRender = true;
let lastUserExit = -Infinity;
let lockFailures = 0;
let lockTimer = 0;
let currentRoom = null;
let toastTimer = 0;
let panelOpenedAt = 0;

const keys = new Set();
const player = { x: SPAWNS.lobby.x, z: SPAWNS.lobby.z, yaw: SPAWNS.lobby.yaw, pitch: 0, vx: 0, vz: 0, radius: 0.32 };
const raycaster = new THREE.Raycaster();
raycaster.far = 4.8;
const CENTER = new THREE.Vector2(0, 0);

/* ---------------- start-up ---------------- */

function fillCover() {
  const s = site();
  const set = (sel, text) => { const el = $(sel); if (el) { el.textContent = text; el.hidden = isBlank(text); } };
  set('#ov-title', s.title || '');
  set('#ov-subtitle', s.subtitle || '');
  const creators = $('#ov-creators');
  const names = (s.creators || []).filter((n) => !isBlank(n));
  creators.hidden = !names.length;
  // each name stays on one line (so "Schiano-Gonzalez" never splits)
  creators.innerHTML = `Created by ${listJoin(names.map((n) => `<span class="nowrap">${escapeText(n)}</span>`))}`;
  const credits = $('#ov-credits');
  if (credits) {
    credits.innerHTML = '';
    (s.credits || []).filter((c) => !isBlank(c)).forEach((c) => {
      const line = document.createElement('span');
      line.textContent = c;
      credits.appendChild(line);
    });
  }
  if (!isBlank(s.title)) document.title = s.title;
}

function fatal(html) {
  ui.warning.hidden = false;
  ui.warning.innerHTML = html;
  ui.enter.disabled = true;
  body.dataset.state = 'intro';
}

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGL2RenderingContext && c.getContext('webgl2')) || !!c.getContext('webgl');
  } catch (e) { return false; }
}

async function init() {
  if (!DATA) {
    fatal('The museum content couldn’t be read. Check <code>data/exhibits.js</code> for a missing comma, quote, or backtick near your last edit.');
    return;
  }
  fillCover();
  wireUI();
  if (!webglAvailable()) {
    fatal('This browser can’t show 3D graphics (WebGL is off or unsupported). Please try Chrome, Edge, Firefox, or Safari.');
    return;
  }
  await fontsReady();
  try {
    setupRenderer();
  } catch (err) {
    console.error(err);
    fatal('3D graphics couldn’t start on this device. Please try another browser.');
    return;
  }
  world = buildMuseum(scene, renderer, { onUpdate: () => { needsRender = true; } });
  placePlayer(SPAWNS.lobby);
  setState('intro');
  requestAnimationFrame(loop);
  exposeTestHooks();
}

function setupRenderer() {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xc9d6e2);
  camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.05, 80);
  camera.rotation.order = 'YXZ';
  window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    needsRender = true;
  });
}

/* ---------------- states ---------------- */

function setState(next) {
  state = next;
  body.dataset.state = next;
  keys.clear();
  if (next !== 'exploring') setTarget(null);
  ui.overlay.hidden = !(next === 'intro' || next === 'paused');
  ui.resume.hidden = next !== 'prompt';
  if (next === 'paused' || next === 'intro') setTimeout(() => { if (state === next && !ui.enter.disabled) ui.enter.focus({ preventScroll: true }); }, 30);
  if (next === 'prompt') setTimeout(() => ui.resumeBtn.focus({ preventScroll: true }), 30);
  if (next === 'exploring' && document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  needsRender = true;
}

function startExploring() {
  if (dragMode) { setState('exploring'); return; }
  setState('resuming');
  requestLock();
}

function requestLock() {
  clearTimeout(lockTimer);
  try {
    const p = canvas.requestPointerLock();
    if (p && typeof p.catch === 'function') p.catch(() => lockFailed());
  } catch (err) { lockFailed(); return; }
  lockTimer = setTimeout(() => { if (state === 'resuming') lockFailed(); }, 1500);
}

function lockFailed() {
  if (state !== 'resuming') return;
  clearTimeout(lockTimer);
  lockFailures++;
  if (performance.now() - lastUserExit < 2500 && lockFailures < 3) { setState('prompt'); return; }
  dragMode = true;
  setState('exploring');
  showToast('Drag with the mouse to look around');
}

document.addEventListener('pointerlockchange', () => {
  if (document.pointerLockElement === canvas) {
    clearTimeout(lockTimer);
    lockFailures = 0;
    if (state !== 'panel') setState('exploring');
  } else if (state === 'exploring') {
    lastUserExit = performance.now();
    setState('paused');
  }
});
document.addEventListener('pointerlockerror', () => lockFailed());

/* ---------------- exhibit panel ---------------- */

function openPanel(ex) {
  if (state === 'panel') return;
  returnState = 'exploring';
  panelOpenedAt = performance.now();
  setState('panel');
  if (document.pointerLockElement) document.exitPointerLock();
  ui.panelBody.innerHTML = exhibitHTML(ex);
  const heading = ui.panelBody.querySelector('h2');
  if (heading) heading.id = 'panel-heading';
  wireMedia(ui.panelBody);
  ui.panel.hidden = false;
  ui.panelCard.scrollTop = 0;
  requestAnimationFrame(() => ui.panelCard.focus({ preventScroll: true }));
}

function closePanel(viaEscape) {
  if (state !== 'panel') return;
  ui.panelBody.querySelectorAll('video, audio').forEach((m) => { try { m.pause(); } catch (e) { /* ignore */ } });
  ui.panelBody.innerHTML = '';
  ui.panel.hidden = true;
  if (dragMode) { setState('exploring'); return; }
  if (viaEscape) { setState('prompt'); return; }   // the browser needs one click to capture the mouse again
  startExploring();
}

/* ---------------- input ---------------- */

function playVideos() {
  if (!world) return;
  world.videos.forEach((v) => { v.play().catch(() => {}); });
}

function wireUI() {
  ui.enter.addEventListener('click', () => { playVideos(); startExploring(); });
  ui.resumeBtn.addEventListener('click', () => startExploring());
  ui.resume.addEventListener('click', (e) => { if (e.target === ui.resume) startExploring(); });
  ui.panelClose.addEventListener('click', () => closePanel(false));
  ui.panel.addEventListener('mousedown', (e) => { ui.panel.dataset.downOnBackdrop = e.target === ui.panel ? '1' : ''; });
  ui.panel.addEventListener('click', (e) => {
    if (e.target === ui.panel && ui.panel.dataset.downOnBackdrop === '1' && performance.now() - panelOpenedAt > 400) closePanel(false);
  });

  document.addEventListener('mousemove', (e) => {
    if (state !== 'exploring' || document.pointerLockElement !== canvas) return;
    look(Math.max(-150, Math.min(150, e.movementX || 0)), Math.max(-150, Math.min(150, e.movementY || 0)), 0.0022);
  });
  canvas.addEventListener('click', () => {
    if (state === 'exploring' && document.pointerLockElement === canvas) interact();
  });

  // drag to look (touch screens, or if mouse capture isn't allowed)
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => {
    if (state !== 'exploring' || document.pointerLockElement === canvas || !dragMode) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0, t: performance.now() };
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.moved += Math.abs(dx) + Math.abs(dy);
    drag.x = e.clientX; drag.y = e.clientY;
    look(dx, dy, e.pointerType === 'touch' ? 0.006 : 0.004);
  });
  canvas.addEventListener('pointerup', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const tap = drag.moved < 8 && performance.now() - drag.t < 500;
    drag = null;
    if (tap && state === 'exploring') interact();
  });
  canvas.addEventListener('pointercancel', () => { drag = null; });

  window.addEventListener('keydown', onKeyDown, true);
  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
    if (state === 'exploring' && (e.code === 'Space' || e.key === ' ')) e.preventDefault();
  }, true);
  window.addEventListener('blur', () => keys.clear());

  if (ui.touch) {
    ui.touch.hidden = !isTouch;
    ui.touch.querySelectorAll('[data-key]').forEach((btn) => {
      const code = btn.dataset.key;
      const on = (e) => { e.preventDefault(); if (state === 'exploring') keys.add(code); };
      const off = (e) => { e.preventDefault(); keys.delete(code); };
      btn.addEventListener('pointerdown', on);
      btn.addEventListener('pointerup', off);
      btn.addEventListener('pointerleave', off);
      btn.addEventListener('pointercancel', off);
    });
  }
}

const MOVE_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight']);

function onKeyDown(e) {
  if (state === 'exploring') {
    if (e.code === 'Space' || e.key === ' ' || e.code === 'Enter' || e.code === 'KeyE') {
      e.preventDefault();
      if (!e.repeat) interact();
      return;
    }
    if (MOVE_KEYS.has(e.code)) { e.preventDefault(); keys.add(e.code); return; }
    const digit = e.code.match(/^(?:Digit|Numpad)([0-3])$/);   // 1–3 jump to a gallery, 0 to the lobby
    if (digit) {
      const n = Number(digit[1]);
      const sec = n === 0 ? null : sections()[n - 1];
      placePlayer(SPAWNS[sec ? sec.id : 'lobby'] || SPAWNS.lobby);
      return;
    }
    if (e.code === 'Escape' || e.key === 'Escape') {
      e.preventDefault();
      if (document.pointerLockElement === canvas) document.exitPointerLock();
      else setState('paused');
    }
    return;
  }
  if (state === 'panel') {
    if (e.code === 'Escape' || e.key === 'Escape') { e.preventDefault(); closePanel(true); return; }
    if (e.key === 'Tab') trapFocus(e);
    return;
  }
  if (state === 'prompt' && e.code === 'Escape') { e.preventDefault(); setState('paused'); }
}

function trapFocus(e) {
  const f = [...ui.panel.querySelectorAll('button, a[href], video, [tabindex]:not([tabindex="-1"])')].filter((el) => el.offsetParent !== null);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && (document.activeElement === first || document.activeElement === ui.panelCard)) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

/* ---------------- movement, walls, aiming ---------------- */

function look(dx, dy, sens) {
  player.yaw -= dx * sens;
  player.pitch = Math.max(-1.35, Math.min(1.35, player.pitch - dy * sens));
}

function placePlayer(p) {
  player.x = p.x; player.z = p.z; player.yaw = p.yaw ?? player.yaw; player.pitch = p.pitch ?? 0;
  player.vx = 0; player.vz = 0;
  needsRender = true;
}

function update(dt) {
  if (state !== 'exploring') { player.vx = 0; player.vz = 0; return; }
  const f = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
  const s = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
  const speed = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 5.4 : 3.2;
  let tx = 0, tz = 0;
  if (f || s) {
    const sin = Math.sin(player.yaw), cos = Math.cos(player.yaw);
    tx = -sin * f + cos * s;
    tz = -cos * f - sin * s;
    const len = Math.hypot(tx, tz) || 1;
    tx = (tx / len) * speed; tz = (tz / len) * speed;
  }
  const k = 1 - Math.exp(-dt * 11);
  player.vx += (tx - player.vx) * k;
  player.vz += (tz - player.vz) * k;
  if (Math.abs(player.vx) < 1e-4 && Math.abs(player.vz) < 1e-4) return;
  move(player.vx * dt, player.vz * dt);
}

function move(dx, dz) {
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / 0.08));
  for (let i = 0; i < steps; i++) {
    player.x += dx / steps; collideAxis('x', dx);
    player.z += dz / steps; collideAxis('z', dz);
  }
}

function collideAxis(axis, delta) {
  const r = player.radius;
  for (const b of world.colliders) {
    if (player.x > b.minX - r && player.x < b.maxX + r && player.z > b.minZ - r && player.z < b.maxZ + r) {
      if (axis === 'x') { player.x = delta > 0 ? b.minX - r - 1e-4 : b.maxX + r + 1e-4; player.vx = 0; }
      else { player.z = delta > 0 ? b.minZ - r - 1e-4 : b.maxZ + r + 1e-4; player.vz = 0; }
    }
  }
}

function updateCamera() {
  camera.position.set(player.x, EYE, player.z);
  camera.rotation.set(player.pitch, player.yaw, 0);
}

function updateTarget() {
  raycaster.setFromCamera(CENTER, camera);
  const hits = raycaster.intersectObjects(world.rayTargets, false);
  setTarget(hits.length && hits[0].object.userData.interactable ? hits[0].object.userData.interactable : null);
}

function setTarget(t, force = false) {
  if (t === target && !force) return;
  if (target && target.halo) target.halo.visible = false;
  target = t;
  if (target && target.halo) target.halo.visible = true;
  if (target) {
    const press = isTouch ? 'Tap' : 'Press <kbd>Space</kbd> or click';
    let action = `${press} to view`;
    if (target.kind === 'video') {
      const v = target.video;
      action = v.paused ? `${press} to play` : (v.muted ? `${press} for sound` : `${press} to mute`);
    }
    const who = target.subtitle ? `<span class="prompt-who">${escapeText(target.subtitle)}</span>` : '';
    ui.prompt.innerHTML = `<span class="prompt-action">${action}</span><span class="prompt-title">${escapeText(target.title)}</span>${who}`;
    ui.prompt.hidden = false;
  } else {
    ui.prompt.hidden = true;
  }
  needsRender = true;
}

function interact() {
  if (state !== 'exploring' || !target) return;
  if (target.kind === 'video') {
    const v = target.video;
    if (v.paused) v.play().catch(() => {});
    else v.muted = !v.muted;
    setTimeout(() => setTarget(target, true), 60);
    return;
  }
  openPanel(target.exhibit);
}

function escapeText(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function updateLocation() {
  const r = roomAt(player.x, player.z);
  const id = r ? r.id : null;
  if (id === currentRoom || !id) return;
  currentRoom = id;
  const sec = sectionById(id);
  ui.location.textContent = sec ? sec.title : 'Lobby';
}

function showToast(text) {
  ui.toast.textContent = text;
  ui.toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ui.toast.classList.remove('is-visible'), 2600);
}

/* ---------------- render loop ---------------- */

let last = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!renderer) return;
  update(dt);
  if (state === 'exploring') {
    updateCamera();
    updateTarget();
    updateLocation();
    if (target && target.halo) target.halo.material.opacity = 0.6 + 0.3 * Math.sin(now / 260);
    renderer.render(scene, camera);
    needsRender = false;
  } else if (needsRender) {
    updateCamera();
    updateLocation();
    renderer.render(scene, camera);
    needsRender = false;
  }
}

/* ---------------- test hooks (used for automated checks) ---------------- */

function exposeTestHooks() {
  window.__museum = {
    get state() { return state; },
    get target() { return target ? target.id : null; },
    get player() { return { ...player }; },
    interactables: () => world.interactables.map((i) => ({ id: i.id, kind: i.kind, view: i.view })),
    videos: () => world.videos.map((v) => ({ src: v.currentSrc, paused: v.paused, muted: v.muted, time: v.currentTime, w: v.videoWidth, h: v.videoHeight })),
    place: (x, z, yaw = player.yaw, pitch = 0) => { placePlayer({ x, z, yaw, pitch }); updateCamera(); },
    explore: () => { dragMode = true; setState('exploring'); },
    step: (seconds = 1, codes = []) => {
      codes.forEach((c) => keys.add(c));
      for (let i = 0; i < Math.round(seconds * 60); i++) update(1 / 60);
      codes.forEach((c) => keys.delete(c));
      updateCamera(); updateTarget(); updateLocation();
      return { x: player.x, z: player.z };
    },
    aim: () => { updateCamera(); updateTarget(); return target ? target.id : null; },
    render: () => { updateCamera(); renderer.render(scene, camera); },
  };
}

init();
