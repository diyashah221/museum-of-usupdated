// Builds the museum: a middle room (lobby) with the Columbia window and three
// galleries — Artwork (west), Photovoice (north), Objects (east).
import * as THREE from '../vendor/three/three.module.min.js';
import * as T from './textures.js';
import { DATA, asset, isBlank, plainText, exhibitsIn, sectionById, exhibitTitle } from './content.js';

export const WALL_H = 4.5;
export const EYE = 1.62;
const WT = 0.3;                 // wall thickness
const HW = WT / 2;
const DOOR_H = 3.15;
const DOOR = { a: -1.6, b: 1.6, y0: 0, y1: DOOR_H };
const WIN = { a: -2.8, b: 2.8, y0: 0.7, y1: 3.85 };

// ---- Easy-to-change colors ----
const WALL_COLORS = {
  lobby: 0xe8dac4,      // warm beige
  artwork: 0xbcd7ea,    // soft light blue
  photovoice: 0xbcd7ea,
  objects: 0xbcd7ea,
};
const TRIM_COLOR = 0xf6f1e8;     // baseboards, crown molding, window
const DOOR_COLOR = 0xefe7da;     // door frames (match the trim)
const OAK_COLOR = 0xb08d64;      // bench top

export const ROOMS = [
  { id: 'lobby', x0: -6, x1: 6, z0: -6, z1: 6 },
  { id: 'artwork', x0: -18, x1: -6, z0: -6, z1: 6 },
  { id: 'photovoice', x0: -6, x1: 6, z0: -18, z1: -6 },
  { id: 'objects', x0: 6, x1: 18, z0: -6, z1: 6 },
];

export function roomAt(x, z) {
  return ROOMS.find((r) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1) || null;
}

// Starting points (yaw 0 = facing north; Math.PI = facing south toward the window).
export const SPAWNS = {
  lobby: { x: 0, z: -3.2, yaw: Math.PI },
  artwork: { x: -7.8, z: 0, yaw: Math.PI / 2 },
  photovoice: { x: 0, z: -7.8, yaw: 0 },
  objects: { x: 7.8, z: 0, yaw: -Math.PI / 2 },
};

// Direction an exhibit faces -> rotation.y
const FACE = { S: 0, N: Math.PI, E: Math.PI / 2, W: -Math.PI / 2 };

// Wall spots, in the order exhibits are listed in data/exhibits.js
const SLOTS = {
  artwork: [   // 4 large pieces: right wall, far wall (two), left wall
    { x: -12, z: -6 + HW, face: 'S' },
    { x: -18 + HW, z: 3.0, face: 'E' }, { x: -18 + HW, z: -3.0, face: 'E' },
    { x: -12, z: 6 - HW, face: 'N' },
    { x: -6 - HW, z: -3.9, face: 'W' }, { x: -6 - HW, z: 3.9, face: 'W' },
  ],
  photovoice: [
    { x: 6 - HW, z: -9.6, face: 'W' }, { x: 6 - HW, z: -14.4, face: 'W' },
    { x: 0, z: -18 + HW, face: 'S' },
    { x: -6 + HW, z: -14.4, face: 'E' }, { x: -6 + HW, z: -9.6, face: 'E' },
    { x: 3.9, z: -6 - HW, face: 'N' }, { x: -3.9, z: -6 - HW, face: 'N' },
  ],
  objects: [   // plinths; "wall" = distance to the wall behind
    { x: 9.6, z: 4.55, face: 'N', wall: 1.3 }, { x: 14.4, z: 4.55, face: 'N', wall: 1.3 },
    { x: 16.55, z: -1.0, face: 'W', wall: 1.3 },
    { x: 14.4, z: -4.55, face: 'S', wall: 1.3 }, { x: 9.6, z: -4.55, face: 'S', wall: 1.3 },
    { x: 12.0, z: 1.4, face: 'W' }, { x: 12.0, z: -1.4, face: 'W' },
  ],
};

// Frame sizes (metres)
const STYLE = {
  artwork: { maxW: 1.9, maxH: 1.9, mat: 0.07, bar: 0.045, depth: 0.045, centerY: 1.78, frame: 'black' },
  photovoice: { maxW: 1.7, maxH: 1.3, mat: 0.09, bar: 0.045, depth: 0.045, centerY: 1.62, frame: 'wood' },
};
const LABEL_W = 0.8, LABEL_H = LABEL_W * (600 / 1024);

export function buildMuseum(scene, renderer, { onUpdate = () => {} } = {}) {
  T.setMaxAnisotropy(renderer.capabilities.getMaxAnisotropy());
  const ctx = { scene, colliders: [], rayTargets: [], interactables: [], videos: [], onUpdate };
  const wallMats = {};
  const M = {
    wallFor: (roomId) => {
      const color = WALL_COLORS[roomId] ?? WALL_COLORS.lobby;
      if (!wallMats[color]) wallMats[color] = new THREE.MeshStandardMaterial({ color, roughness: 0.95 });
      return wallMats[color];
    },
    trim: new THREE.MeshStandardMaterial({ color: TRIM_COLOR, roughness: 0.6 }),
    door: new THREE.MeshStandardMaterial({ color: DOOR_COLOR, roughness: 0.55 }),
    oak: new THREE.MeshStandardMaterial({ color: OAK_COLOR, roughness: 0.5 }),
    screen: new THREE.MeshStandardMaterial({ color: 0xf5f5f3, roughness: 0.95 }),
    floor: new THREE.MeshStandardMaterial({ map: T.woodFloorTexture(), roughness: 0.5 }),
    ceiling: new THREE.MeshStandardMaterial({ color: 0xf7f3ec, roughness: 1 }),
    black: new THREE.MeshStandardMaterial({ color: 0x1f1d1b, roughness: 0.5 }),
    walnut: new THREE.MeshStandardMaterial({ color: 0x4a3426, roughness: 0.5 }),
    plinth: new THREE.MeshStandardMaterial({ color: 0xf3efe8, roughness: 0.85 }),
    fixture: new THREE.MeshStandardMaterial({ color: 0x2a2826, roughness: 0.4, metalness: 0.3 }),
    lens: new THREE.MeshBasicMaterial({ color: 0xfff3dc, toneMapped: false }),
    mat: new THREE.MeshBasicMaterial({ color: 0xf6f3ed, toneMapped: false }),
    halo: () => new THREE.MeshBasicMaterial({ color: 0xffc95e, transparent: true, opacity: 0.9, toneMapped: false }),
    hit: new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide }),
  };
  ctx.M = M;

  buildShell(ctx);
  buildWindow(ctx);
  buildLights(ctx);
  buildSigns(ctx);
  buildMural(ctx);
  buildExhibits(ctx);
  return ctx;
}

/* ---------------- architecture ---------------- */

function box(ctx, w, h, d, mat, x, y, z, { ray = false } = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  ctx.scene.add(m);
  if (ray) ctx.rayTargets.push(m);
  return m;
}

function addCollider(ctx, minX, maxX, minZ, maxZ) {
  ctx.colliders.push({ minX: Math.min(minX, maxX), maxX: Math.max(minX, maxX), minZ: Math.min(minZ, maxZ), maxZ: Math.max(minZ, maxZ) });
}

// A wall along X (constant z = c) or along Z (constant x = c), with openings.
// Each side is painted with the color of the room it faces.
function wall(ctx, axis, c, from, to, openings = []) {
  const M = ctx.M;
  const ops = openings.slice().sort((p, q) => p.a - q.a);
  const spans = [];
  let cur = from - HW;
  for (const o of ops) { if (o.a > cur) spans.push([cur, o.a]); cur = Math.max(cur, o.b); }
  if (cur < to + HW) spans.push([cur, to + HW]);

  const place = (a, b, y0, y1) => {
    const len = b - a, mid = (a + b) / 2, h = y1 - y0, ym = (y0 + y1) / 2;
    if (len <= 0.001 || h <= 0.001) return;
    // faces: +x, -x, +y, -y, +z, -z
    if (axis === 'x') {
      const plus = M.wallFor(roomAt(mid, c + 0.5)?.id), minus = M.wallFor(roomAt(mid, c - 0.5)?.id);
      const m = new THREE.Mesh(new THREE.BoxGeometry(len, h, WT), [M.trim, M.trim, M.trim, M.trim, plus, minus]);
      m.position.set(mid, ym, c); ctx.scene.add(m); ctx.rayTargets.push(m);
    } else {
      const plus = M.wallFor(roomAt(c + 0.5, mid)?.id), minus = M.wallFor(roomAt(c - 0.5, mid)?.id);
      const m = new THREE.Mesh(new THREE.BoxGeometry(WT, h, len), [plus, minus, M.trim, M.trim, M.trim, M.trim]);
      m.position.set(c, ym, mid); ctx.scene.add(m); ctx.rayTargets.push(m);
    }
  };
  const collide = (a, b) => {
    if (axis === 'x') addCollider(ctx, a, b, c - HW, c + HW);
    else addCollider(ctx, c - HW, c + HW, a, b);
  };
  const trimRun = (a, b) => {   // baseboard + crown molding on both sides
    const len = b - a, mid = (a + b) / 2;
    for (const side of [-1, 1]) {
      if (axis === 'x') {
        box(ctx, len, 0.15, 0.024, M.trim, mid, 0.075, c + side * (HW + 0.012));
        box(ctx, len, 0.1, 0.04, M.trim, mid, WALL_H - 0.05, c + side * (HW + 0.02));
      } else {
        box(ctx, 0.024, 0.15, len, M.trim, c + side * (HW + 0.012), 0.075, mid);
        box(ctx, 0.04, 0.1, len, M.trim, c + side * (HW + 0.02), WALL_H - 0.05, mid);
      }
    }
  };

  for (const [a, b] of spans) { place(a, b, 0, WALL_H); collide(a, b); trimRun(a, b); }
  for (const o of ops) {
    place(o.a, o.b, o.y1, WALL_H);                                   // above the opening
    const olen = o.b - o.a, omid = (o.a + o.b) / 2;                  // crown molding continues over it
    for (const side of [-1, 1]) {
      if (axis === 'x') box(ctx, olen, 0.1, 0.04, M.trim, omid, WALL_H - 0.05, c + side * (HW + 0.02));
      else box(ctx, 0.04, 0.1, olen, M.trim, c + side * (HW + 0.02), WALL_H - 0.05, omid);
    }
    if (o.y0 > 0) { place(o.a, o.b, 0, o.y0); collide(o.a, o.b); }   // under a window
    else doorFrame(ctx, axis, c, o);
  }
}

function doorFrame(ctx, axis, c, o) {
  const M = ctx.M, d = WT + 0.06, cw = 0.11;
  for (const p of [o.a - cw / 2 + 0.01, o.b + cw / 2 - 0.01]) {
    if (axis === 'x') box(ctx, cw, o.y1 + cw, d, M.door, p, (o.y1 + cw) / 2, c);
    else box(ctx, d, o.y1 + cw, cw, M.door, c, (o.y1 + cw) / 2, p);
  }
  const len = o.b - o.a + 2 * cw, mid = (o.a + o.b) / 2, hh = cw + 0.02;
  if (axis === 'x') box(ctx, len, hh, d, M.door, mid, o.y1 - 0.02 + hh / 2, c);
  else box(ctx, d, hh, len, M.door, c, o.y1 - 0.02 + hh / 2, mid);
}

function buildShell(ctx) {
  const M = ctx.M;
  const fw = 36, fd = 24;
  M.floor.map.repeat.set(fw / 2, fd / 2);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(fw, fd), M.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, -6);
  ctx.scene.add(floor);

  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(fw, fd), M.ceiling);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(0, WALL_H, -6);
  ctx.scene.add(ceil);

  // a soft ceiling light panel in each room
  const panel = new THREE.MeshBasicMaterial({ map: T.laylightTexture(), toneMapped: false });
  for (const r of ROOMS) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.4), panel);
    p.rotation.x = Math.PI / 2;
    p.position.set((r.x0 + r.x1) / 2, WALL_H - 0.01, (r.z0 + r.z1) / 2);
    ctx.scene.add(p);
  }

  wall(ctx, 'x', 6, -6, 6, [WIN]);                 // lobby south wall (window)
  wall(ctx, 'x', -6, -6, 6, [DOOR]);               // lobby → Photovoice
  wall(ctx, 'z', -6, -6, 6, [DOOR]);               // lobby → Artwork
  wall(ctx, 'z', 6, -6, 6, [DOOR]);                // lobby → Objects
  wall(ctx, 'x', -6, -18, -6); wall(ctx, 'x', 6, -18, -6); wall(ctx, 'z', -18, -6, 6);   // Artwork
  wall(ctx, 'z', -6, -18, -6); wall(ctx, 'z', 6, -18, -6); wall(ctx, 'x', -18, -6, 6);   // Photovoice
  wall(ctx, 'x', -6, 6, 18); wall(ctx, 'x', 6, 6, 18); wall(ctx, 'z', 18, -6, 6);       // Objects

  // bench under the window
  box(ctx, 3.2, 0.07, 0.56, M.oak, 0, 0.46, 5.2);
  box(ctx, 3.0, 0.4, 0.44, M.walnut, 0, 0.22, 5.2);
  addCollider(ctx, -1.6, 1.6, 4.92, 5.48);
}

/* ---------------- the Columbia window (middle room) ---------------- */

function buildWindow(ctx) {
  const M = ctx.M, z = 6, inner = z - HW;
  const w = WIN.b - WIN.a, h = WIN.y1 - WIN.y0, cy = (WIN.y0 + WIN.y1) / 2;
  const bar = 0.07;
  box(ctx, w, bar, 0.12, M.trim, 0, WIN.y0 + bar / 2, z);
  box(ctx, w, bar, 0.12, M.trim, 0, WIN.y1 - bar / 2, z);
  box(ctx, bar, h, 0.12, M.trim, WIN.a + bar / 2, cy, z);
  box(ctx, bar, h, 0.12, M.trim, WIN.b - bar / 2, cy, z);
  for (const x of [-w / 6, w / 6]) box(ctx, 0.05, h, 0.09, M.trim, x, cy, z);
  box(ctx, w, 0.05, 0.09, M.trim, 0, WIN.y1 - 0.72, z);
  const cw = 0.14;
  box(ctx, w + 2 * cw, cw, 0.04, M.trim, 0, WIN.y1 + cw / 2, inner - 0.02);
  box(ctx, cw, h + cw, 0.04, M.trim, WIN.a - cw / 2, cy + cw / 2, inner - 0.02);
  box(ctx, cw, h + cw, 0.04, M.trim, WIN.b + cw / 2, cy + cw / 2, inner - 0.02);
  box(ctx, w + 0.4, 0.05, 0.32, M.trim, 0, WIN.y0 - 0.025, inner - 0.08);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(16, 4), new THREE.MeshBasicMaterial({ color: 0x8d8278 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, z + 2);
  ctx.scene.add(ground);

  // the photo sits a little behind the glass so it shifts as you walk (like a real view)
  const path = DATA && DATA.windowImage;
  if (isBlank(path)) return;
  T.loadImageTexture(asset(path), 2400).then(({ texture, width, height }) => {
    const aspect = width / height;
    let vw = 9.6, vh = vw / aspect;
    if (vh < 5.4) { vh = 5.4; vw = vh * aspect; }
    const view = new THREE.Mesh(new THREE.PlaneGeometry(vw, vh), new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }));
    view.position.set(0, 2.5, z + 2.2);
    view.rotation.y = Math.PI;
    ctx.scene.add(view);
    ctx.onUpdate();
  }).catch(() => console.warn('[museum] Window photo not found:', path));
}

/* ---------------- gentle, warm lighting ---------------- */

function buildLights(ctx) {
  ctx.scene.add(new THREE.HemisphereLight(0xfffaf2, 0xeadfcd, 1.65));
  for (const r of ROOMS) {
    const p = new THREE.PointLight(0xffecd6, 18, 0, 1.6);
    p.position.set((r.x0 + r.x1) / 2, WALL_H - 0.6, (r.z0 + r.z1) / 2);
    ctx.scene.add(p);
  }
}

/* ---------------- room names over the doorways ---------------- */

function signMesh(canvas, width) {
  const h = width * (canvas.height / canvas.width);
  return new THREE.Mesh(new THREE.PlaneGeometry(width, h),
    new THREE.MeshBasicMaterial({ map: T.canvasTexture(canvas), transparent: true, toneMapped: false, depthWrite: false }));
}

function placeSign(ctx, mesh, x, y, z, face) {
  mesh.position.set(x, y, z);
  mesh.rotation.y = FACE[face];
  ctx.scene.add(mesh);
}

function buildSigns(ctx) {
  const e = 0.012;
  const doors = [
    { id: 'artwork', x: -6 + HW + e, z: 0, face: 'E', back: { x: -6 - HW - e, z: 0, face: 'W' } },
    { id: 'photovoice', x: 0, z: -6 + HW + e, face: 'S', back: { x: 0, z: -6 - HW - e, face: 'N' } },
    { id: 'objects', x: 6 - HW - e, z: 0, face: 'W', back: { x: 6 + HW + e, z: 0, face: 'E' } },
  ];
  for (const d of doors) {
    const sec = sectionById(d.id);
    if (!sec) continue;
    placeSign(ctx, signMesh(T.signCanvas({ title: sec.title, width: 2048, height: 420 }), 3.2), d.x, 3.78, d.z, d.face);
    placeSign(ctx, signMesh(T.signCanvas({ title: 'Lobby', width: 1400, height: 420 }), 1.8), d.back.x, 3.78, d.back.z, d.back.face);
  }
}

/* ---------------- "Inspired by CSER" mural in the middle room ---------------- */

function buildMural(ctx) {
  const c = T.graffitiCanvas();
  const w = 3.9, h = w * (c.height / c.width);
  const mat = new THREE.MeshBasicMaterial({ map: T.canvasTexture(c), transparent: true, depthWrite: false, toneMapped: false,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const mural = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mural.position.set(-3.8, 2.0, -6 + HW + 0.01);   // north wall, facing into the lobby
  ctx.scene.add(mural);
}

/* ---------------- exhibits ---------------- */

function viewPoint(x, z, face, dist) {
  const yaw = FACE[face];
  return { x: x + Math.sin(yaw) * dist, z: z + Math.cos(yaw) * dist, yaw };
}

function haloMesh(ctx, w, h) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), ctx.M.halo());
  m.visible = false;
  return m;
}

// Small ceiling spotlight aimed at the exhibit (decoration).
function spotFixture(ctx, parent, from, to) {
  const M = ctx.M;
  const g = new THREE.Group();
  g.position.copy(from);
  parent.add(g);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, WALL_H - from.y, 8), M.fixture);
  stem.position.y = (WALL_H - from.y) / 2;
  g.add(stem);
  const can = new THREE.Group();
  g.add(can);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.2, 16), M.fixture);
  body.rotation.x = Math.PI / 2;
  can.add(body);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), M.lens);
  lens.position.z = 0.101;
  can.add(lens);
  const target = to.clone();
  parent.updateMatrixWorld(true);
  parent.localToWorld(target);
  can.lookAt(target);
}

const plateMat = new THREE.MeshStandardMaterial({ color: 0xf3eee5, roughness: 0.7 });
function labelMesh(ex) {
  const caption = plainText(ex.caption);
  const c = T.labelCanvas({ title: plainText(exhibitTitle(ex)), contributor: ex.contributor || '', body: caption });
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.BoxGeometry(LABEL_W + 0.03, LABEL_H + 0.03, 0.016), plateMat);
  plate.position.z = -0.006;
  g.add(plate);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(LABEL_W, LABEL_H),
    new THREE.MeshBasicMaterial({ map: T.canvasTexture(c), toneMapped: false }));
  face.position.z = 0.0035;
  g.add(face);
  return g;
}

function fit(aspect, maxW, maxH) {
  let w = maxW, h = w / aspect;
  if (h > maxH) { h = maxH; w = h * aspect; }
  return { w, h };
}

function register(ctx, data) {
  const it = { halo: null, hit: null, ...data };
  ctx.interactables.push(it);
  return it;
}

function attachHit(ctx, it, mesh) {
  mesh.userData.interactable = it;
  it.hit = mesh;
  ctx.rayTargets.push(mesh);
}

function buildExhibits(ctx) {
  for (const sectionId of ['artwork', 'photovoice', 'objects']) {
    exhibitsIn(sectionId).forEach((ex, i) => {
      const slot = SLOTS[sectionId][i];
      if (!slot) { console.warn(`[museum] No wall space left in "${sectionId}" for "${ex.id}".`); return; }
      if (isBlank(ex.image)) return;
      if (sectionId === 'objects') buildPlinth(ctx, ex, slot);
      else buildFramed(ctx, ex, slot, STYLE[sectionId]);
    });
  }
}

function buildFramed(ctx, ex, slot, st) {
  const M = ctx.M;
  T.loadImageTexture(asset(ex.image), 1600).then(({ texture, width, height }) => {
    const g = new THREE.Group();
    g.position.set(slot.x, 0, slot.z);
    g.rotation.y = FACE[slot.face];
    ctx.scene.add(g);

    const { w, h } = fit(width / height, st.maxW, st.maxH);
    const ow = w + 2 * (st.mat + st.bar), oh = h + 2 * (st.mat + st.bar);
    const frameMat = st.frame === 'wood' ? M.walnut : M.black;
    const fr = new THREE.Group();
    fr.position.set(0, st.centerY, 0);
    g.add(fr);
    const back = new THREE.Mesh(new THREE.BoxGeometry(ow - 0.02, oh - 0.02, st.depth * 0.7), frameMat);
    back.position.z = st.depth * 0.35;
    fr.add(back);
    const matPlane = new THREE.Mesh(new THREE.PlaneGeometry(w + 2 * st.mat, h + 2 * st.mat), M.mat);
    matPlane.position.z = st.depth * 0.7 + 0.002;
    fr.add(matPlane);
    const img = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }));
    img.position.z = st.depth * 0.7 + 0.004;
    fr.add(img);
    for (const sy of [-1, 1]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(ow, st.bar, st.depth), frameMat);
      b.position.set(0, sy * (oh / 2 - st.bar / 2), st.depth / 2);
      fr.add(b);
    }
    for (const sx of [-1, 1]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(st.bar, oh - 2 * st.bar, st.depth), frameMat);
      b.position.set(sx * (ow / 2 - st.bar / 2), 0, st.depth / 2);
      fr.add(b);
    }

    const lx = ow / 2 + 0.22 + LABEL_W / 2;
    const label = labelMesh(ex);
    label.position.set(lx, 1.36, 0.01);
    g.add(label);

    const halo = haloMesh(ctx, ow + 0.12, oh + 0.12);
    halo.position.set(0, st.centerY, 0.003);
    g.add(halo);

    const left = -ow / 2 - 0.12, right = lx + LABEL_W / 2 + 0.12;
    const hit = new THREE.Mesh(new THREE.BoxGeometry(right - left, Math.max(oh, 1.2) + 0.35, 0.6), M.hit);
    hit.position.set((left + right) / 2, st.centerY, 0.3);
    g.add(hit);
    const it = register(ctx, { id: ex.id, kind: 'exhibit', exhibit: ex, title: plainText(exhibitTitle(ex)), subtitle: ex.contributor || '', halo, view: viewPoint(slot.x, slot.z, slot.face, 2.6) });
    attachHit(ctx, it, hit);
    spotFixture(ctx, g, new THREE.Vector3(0, WALL_H - 0.32, 1.25), new THREE.Vector3(0, st.centerY, 0));
    ctx.onUpdate();
  }).catch(() => console.warn('[museum] Image not found:', ex.image));
}

function buildPlinth(ctx, ex, slot) {
  const M = ctx.M;
  const g = new THREE.Group();
  g.position.set(slot.x, 0, slot.z);
  g.rotation.y = FACE[slot.face];
  ctx.scene.add(g);

  const PW = 1.1, PH = 0.92, PD = 0.62;
  const body = new THREE.Mesh(new THREE.BoxGeometry(PW, PH, PD), M.plinth);
  body.position.y = PH / 2;
  g.add(body);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(PW + 0.06, 0.035, PD + 0.06), M.trim);
  cap.position.y = PH + 0.0175;
  g.add(cap);
  ctx.rayTargets.push(body);
  const ns = slot.face === 'N' || slot.face === 'S';
  const hx = (ns ? PW : PD) / 2 + 0.05, hz = (ns ? PD : PW) / 2 + 0.05;
  addCollider(ctx, slot.x - hx, slot.x + hx, slot.z - hz, slot.z + hz);

  const label = labelMesh(ex);
  label.scale.setScalar(0.9);
  label.position.set(0, 0.6, PD / 2 + 0.003);
  g.add(label);
  spotFixture(ctx, g, new THREE.Vector3(0, WALL_H - 0.32, 1.0), new THREE.Vector3(0, 1.35, 0));

  if (!isBlank(ex.video) && slot.wall) addProjection(ctx, g, ex, slot);

  T.loadImageTexture(asset(ex.image), 1400).then(({ texture, width, height }) => {
    const { w, h } = fit(width / height, 0.95, 1.1);
    const bw = w + 0.08, bh = h + 0.08;
    const stand = new THREE.Group();
    stand.position.set(0, PH + 0.035, -0.06);
    stand.rotation.x = -0.1;
    g.add(stand);
    const board = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.04), M.black);
    board.position.set(0, bh / 2, 0);
    stand.add(board);
    const img = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }));
    img.position.set(0, bh / 2, 0.021);
    stand.add(img);
    const halo = haloMesh(ctx, bw + 0.12, bh + 0.12);
    halo.position.set(0, bh / 2, -0.024);
    stand.add(halo);
    const support = new THREE.Mesh(new THREE.BoxGeometry(0.05, bh * 0.8, 0.05), M.black);
    support.position.set(0, bh * 0.4, -0.12);
    support.rotation.x = 0.3;
    stand.add(support);

    const hit = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.3, 1.1), M.hit);
    hit.position.set(0, 1.15, 0.05);
    g.add(hit);
    const it = register(ctx, { id: ex.id, kind: 'exhibit', exhibit: ex, title: plainText(exhibitTitle(ex)), subtitle: ex.contributor || '', halo, view: viewPoint(slot.x, slot.z, slot.face, 2.3) });
    attachHit(ctx, it, hit);
    ctx.onUpdate();
  }).catch(() => console.warn('[museum] Image not found:', ex.image));
}

// Plays an object's video on the wall beside its plinth, like a projector.
function addProjection(ctx, g, ex, slot) {
  const video = document.createElement('video');
  video.src = asset(ex.video);
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.setAttribute('playsinline', '');
  video.preload = 'auto';
  ctx.videos.push(video);

  video.addEventListener('loadedmetadata', () => {
    const aspect = (video.videoWidth || 16) / (video.videoHeight || 9);
    const { w, h } = fit(aspect, 2.4, 2.0);
    const x = 0.55 + 0.5 + w / 2;            // to the right of the plinth
    const zWall = -slot.wall + 0.012;          // on the wall surface
    const texture = new THREE.VideoTexture(video);
    texture.colorSpace = THREE.SRGBColorSpace;
    // projection screen: white matte surface, black border, roller case on top
    const sw = w + 0.32, sh = h + 0.32, sy = 1.75;
    const M = ctx.M;
    const board = new THREE.Mesh(new THREE.BoxGeometry(sw, sh, 0.02), M.screen);
    board.position.set(x, sy, zWall + 0.02);
    g.add(board);
    const edge = 0.035;
    for (const dy of [-1, 1]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(sw + 2 * edge, edge, 0.03), M.black);
      b.position.set(x, sy + dy * (sh / 2 + edge / 2), zWall + 0.02);
      g.add(b);
    }
    for (const dx of [-1, 1]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(edge, sh, 0.03), M.black);
      b.position.set(x + dx * (sw / 2 + edge / 2), sy, zWall + 0.02);
      g.add(b);
    }
    const roller = new THREE.Mesh(new THREE.BoxGeometry(sw + 0.22, 0.11, 0.11), M.black);
    roller.position.set(x, sy + sh / 2 + edge + 0.055, zWall + 0.055);
    g.add(roller);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }));
    screen.position.set(x, sy, zWall + 0.034);
    g.add(screen);
    const halo = haloMesh(ctx, sw + 0.2, sh + 0.2);
    halo.position.set(x, sy, zWall + 0.004);
    g.add(halo);

    // small projector hanging from the ceiling, pointed at the wall
    const proj = new THREE.Group();
    proj.position.set(x, WALL_H - 0.45, zWall + 2.4);
    g.add(proj);
    const pbody = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.13, 0.3), ctx.M.fixture);
    proj.add(pbody);
    const plens = new THREE.Mesh(new THREE.CircleGeometry(0.045, 16), ctx.M.lens);
    plens.position.z = -0.151;
    plens.rotation.y = Math.PI;
    proj.add(plens);
    const pstem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.4, 8), ctx.M.fixture);
    pstem.position.y = 0.26;
    proj.add(pstem);

    const hit = new THREE.Mesh(new THREE.BoxGeometry(sw + 0.2, sh + 0.2, 0.6), ctx.M.hit);
    hit.position.set(x, 1.75, zWall + 0.3);
    g.add(hit);
    const center = screen.getWorldPosition(new THREE.Vector3());
    const yaw = FACE[slot.face];
    const it = register(ctx, { id: `${ex.id}-video`, kind: 'video', video, exhibit: ex, title: plainText(exhibitTitle(ex)), subtitle: ex.contributor || '', halo,
      view: { x: center.x + Math.sin(yaw) * 2.8, z: center.z + Math.cos(yaw) * 2.8, yaw } });
    attachHit(ctx, it, hit);
    video.play().catch(() => { /* started again when the visitor clicks "Enter the Museum" */ });
    ctx.onUpdate();
  }, { once: true });
  video.addEventListener('error', () => console.warn('[museum] Video not found:', ex.video), { once: true });
  video.load();
}
