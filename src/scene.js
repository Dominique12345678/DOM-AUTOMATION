// Scène 3D unique : 105 blocs qui changent de formation selon la section affichée.
import {
  AmbientLight, Color, DirectionalLight, Euler, Group, InstancedMesh, Matrix4,
  Mesh, MeshStandardMaterial, NeutralToneMapping, PCFSoftShadowMap, PerspectiveCamera, Plane,
  PlaneGeometry, PMREMGenerator, Quaternion, Raycaster, Scene, ShadowMaterial, Vector2, Vector3,
  WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const N = 105;
const CELL = 1.08;
const TAU = Math.PI * 2;

// Nombres pseudo-aléatoires stables : la scène est identique à chaque visite.
const rnd = (i, k) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

const pixels = (rows) =>
  rows.flatMap((row, r) =>
    [...row].flatMap((ch, c) =>
      ch === "#" ? [[(c - (row.length - 1) / 2) * CELL, ((rows.length - 1) / 2 - r) * CELL]] : []
    )
  );

const DOM = pixels([
  "###..  ## . #...#",
  "#..#. #..#. ##.##",
  "#..#. #..#. #.#.#",
  "#..#. #..#. #...#",
  "###..  ## . #...#",
].map((r) => r.replaceAll(" ", ".")));

const QUESTION = pixels([
  "..######..",
  "..######..",
  "##......##",
  "##......##",
  "........##",
  "........##",
  "....####..",
  "....####..",
  "....##....",
  "....##....",
  "..........",
  "..........",
  "....##....",
  "....##....",
]);

const BUBBLE = pixels([
  ".#########.",
  "###########",
  "###########",
  "###########",
  "###########",
  "###########",
  ".#########.",
  ".##........",
  ".#.........",
]);

export const params = { step: -1, freed: 60 };

// Chaque formation remplit `o` : position, rotation, échelle et couleur (0 principale, 1 accent, 2 claire).
const FORMS = {
  dom: {
    w: 17, h: 6, at: [0, 0.165], fit: [0.8, 0.4], tilt: [0.12, -0.16],
    f(i, t, o) {
      const p = DOM[i % DOM.length];
      const layer = Math.floor(i / DOM.length);
      if (!p) return void (o.s = 0);
      o.x = p[0];
      o.y = p[1] + Math.sin(t * 1.1 + p[0] * 0.5) * 0.07;
      o.z = (1 - layer) * CELL;
      const letter = p[0] < -3.2 ? 0 : p[0] < 2.6 ? 1 : 2;
      o.c = letter === 1 ? 1 : layer === 0 && letter === 2 ? 2 : 0;
      if (letter === 2) o.c = 2;
    },
  },
  chaos: {
    w: 11, h: 10, at: [0.24, 0], fit: [0.46, 0.84], tilt: [0, 0],
    f(i, t, o) {
      o.x = (rnd(i, 1) - 0.5) * 11 + Math.sin(t * 0.3 + i) * 0.5;
      o.y = (rnd(i, 2) - 0.5) * 10 + Math.cos(t * 0.26 + i * 2) * 0.5;
      o.z = (rnd(i, 3) - 0.5) * 5;
      o.rx = rnd(i, 4) * TAU + t * (rnd(i, 5) - 0.5) * 0.9;
      o.ry = rnd(i, 6) * TAU + t * (rnd(i, 7) - 0.5) * 0.9;
      o.s = 0.55 + rnd(i, 8) * 0.55;
      o.c = i % 3;
    },
  },
  // Convoyeur : les blocs entrent de travers à gauche et ressortent alignés à droite.
  loop: {
    w: 11, h: 9, at: [0.24, 0], fit: [0.46, 0.8], tilt: [-0.85, 0.28],
    f(i, t, o) {
      const k = i % 35;
      const lane = Math.floor(i / 35) - 1;
      const a = (k / 35) * TAU - t * 0.28;
      const mess = Math.max(0, -Math.cos(a) - 0.1);
      const r = 4.6 + lane * 0.86 + (rnd(i, 1) - 0.5) * mess * 1.6;
      o.x = Math.cos(a) * r;
      o.y = Math.sin(a) * r;
      o.z = rnd(i, 2) * mess * 2.6;
      o.rx = (rnd(i, 3) - 0.5) * 4 * mess;
      o.ry = (rnd(i, 4) - 0.5) * 4 * mess;
      o.rz = a;
      o.s = 0.72;
      o.c = k % 7 === 0 ? 1 : lane === 0 ? 2 : 0;
    },
  },
  bubble: {
    w: 12, h: 10, at: [-0.24, 0], fit: [0.44, 0.72], tilt: [0.08, 0.34],
    f(i, t, o) {
      const p = BUBBLE[i];
      if (p) {
        o.x = p[0];
        o.y = p[1];
        o.c = 0;
        return;
      }
      const d = i - BUBBLE.length;
      if (d > 2) return void (o.s = 0);
      o.x = (d - 1) * 2.7;
      o.y = CELL + Math.max(0, Math.sin(t * 3 - d * 0.7)) * 0.7;
      o.z = 1.5;
      o.s = 1.5;
      o.c = 1;
    },
  },
  network: {
    w: 12, h: 11, at: [0.24, 0], fit: [0.46, 0.84], tilt: [0.3, 0],
    f(i, t, o) {
      const spin = t * 0.12;
      if (i < 27) {
        o.x = ((i % 3) - 1) * CELL;
        o.y = ((Math.floor(i / 3) % 3) - 1) * CELL;
        o.z = (Math.floor(i / 9) - 1) * CELL;
        o.c = 1;
        return;
      }
      const sat = i < 75 ? Math.floor((i - 27) / 8) : Math.floor((i - 75) / 5);
      const a = (sat / 6) * TAU + spin;
      const X = Math.cos(a) * 4.7, Y = Math.sin(a) * 4.7, Z = (sat % 2 ? 1 : -1) * 1.3;
      if (i < 75) {
        const j = (i - 27) % 8;
        o.x = X + ((j & 1) - 0.5) * CELL;
        o.y = Y + (((j >> 1) & 1) - 0.5) * CELL;
        o.z = Z + ((j >> 2) - 0.5) * CELL;
        o.c = sat % 2 ? 2 : 0;
      } else {
        const u = 0.34 + ((((i - 75) % 5) / 5 + t * 0.12) % 1) * 0.42;
        o.x = X * u; o.y = Y * u; o.z = Z * u;
        o.s = 0.3;
        o.c = 2;
      }
    },
  },
  // Relevé de terrain : une ligne de lecture balaie la carte et fait ressortir les blocs.
  map: {
    w: 16, h: 9, at: [-0.22, 0], fit: [0.42, 0.76], tilt: [-0.95, 0.12],
    f(i, t, o) {
      const x = (i % 15) - 7, y = Math.floor(i / 15) - 3;
      const scan = ((t * 1.8) % 19) - 9.5;
      const near = Math.max(0, 1 - Math.abs(x - scan) / 1.6);
      o.x = x * 0.92;
      o.y = y * 1.25;
      o.z = rnd(i, 1) * 1.1 + near * 1.7;
      o.s = 0.86;
      o.c = near > 0.35 ? 1 : rnd(i, 2) > 0.72 ? 2 : 0;
    },
  },
  stations: {
    w: 15, h: 9, at: [0.24, 0], fit: [0.46, 0.7], tilt: [0.16, -0.22],
    f(i, t, o) {
      if (i >= 90) return void (o.s = 0);
      const st = Math.floor(i / 18), j = i % 18;
      const on = st === params.step;
      o.x = (st - 2) * 2.75 + ((j % 3) - 1) * 1.02;
      o.y = (st % 2 ? 1.9 : -1.9) + ((Math.floor(j / 3) % 3) - 1) * 1.02;
      o.z = Math.floor(j / 9) * CELL + (on ? 2 + Math.sin(t * 6) * 0.15 : 0);
      o.c = on ? 1 : st < params.step ? 0 : 2;
    },
  },
  // 100 blocs = le temps passé aujourd'hui. Les blocs libérés passent sur la pile de droite.
  piles: {
    w: 14, h: 11, at: [-0.24, 0], fit: [0.44, 0.74], tilt: [0.14, 0.24],
    f(i, t, o) {
      if (i >= 100) return void (o.s = 0);
      const freed = i >= 100 - params.freed;
      const k = freed ? 99 - i : i;
      o.x = (freed ? 3.7 : -3.7) + ((k % 5) - 2) * CELL;
      o.y = Math.floor(k / 10) * CELL - 4.9;
      o.z = (Math.floor(k / 5) % 2) * -CELL;
      o.c = freed ? 1 : 0;
    },
  },
  stairs: {
    w: 9, h: 7, at: [0.24, 0], fit: [0.42, 0.7], tilt: [0.32, -0.62],
    f(i, t, o) {
      const q = i % 15, depth = Math.floor(i / 15);
      const st = Math.floor((Math.sqrt(8 * q + 1) - 1) / 2);
      const lvl = q - (st * (st + 1)) / 2;
      o.x = (st - 2) * CELL;
      o.y = (lvl - 2) * CELL;
      o.z = (depth - 3) * CELL;
      const lit = Math.floor(t * 0.9) % 5 === st;
      o.c = lvl === st ? (lit ? 1 : 2) : 0;
    },
  },
  question: {
    w: 11, h: 15, at: [-0.24, 0], fit: [0.4, 0.74], tilt: [0.06, 0.4],
    f(i, t, o) {
      const layer = Math.floor(i / QUESTION.length);
      const p = QUESTION[i % QUESTION.length];
      if (layer > 1) return void (o.s = 0);
      o.x = p[0];
      o.y = p[1];
      o.z = (0.5 - layer) * CELL;
      o.c = p[1] < -5 ? 1 : 0;
      if (o.c) o.y += Math.max(0, Math.sin(t * 2.4)) * 0.5;
    },
  },
  envelope: {
    w: 14, h: 9, at: [0.24, 0.02], fit: [0.42, 0.6], tilt: [0.14, -0.36],
    f(i, t, o) {
      if (i >= 104) return void (o.s = 0);
      const x = (i % 13) - 6, r = Math.floor(i / 13);
      const flap = r === Math.round((6 - Math.abs(x)) * 0.8);
      o.x = x * CELL;
      o.y = (3.5 - r) * CELL;
      o.z = flap ? 0.75 : 0;
      o.c = flap ? 1 : 0;
    },
  },
};

const PALETTES = {
  sun: ["#0b5a41", "#e5391f", "#fffdf2"],
  forest: ["#ffc629", "#e5391f", "#fffdf2"],
  paper: ["#0b5a41", "#e5391f", "#ffc629"],
};

export function createScene(canvas, { reduced = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  // [définition maximale, ombres]
  const LEVELS = [[1.75, true], [1, true], [1, false], [0.7, false], [0.5, false]];
  let level = 0;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  pmrem.dispose();

  const camera = new PerspectiveCamera(30, 1, 0.1, 60);
  camera.position.z = 18;

  scene.add(new AmbientLight("#ffffff", 0.5));
  const sun = new DirectionalLight("#fff6df", 2.3);
  sun.position.set(-2.5, 4.5, 13);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 8, bottom: -8, near: 1, far: 30 });
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);

  const wall = new Mesh(new PlaneGeometry(60, 40), new ShadowMaterial({ color: "#06281d", opacity: 0.17 }));
  wall.position.z = -2.6;
  wall.receiveShadow = true;
  scene.add(wall);

  const group = new Group();
  scene.add(group);
  const mesh = new InstancedMesh(
    new RoundedBoxGeometry(1, 1, 1, 2, 0.13),
    new MeshStandardMaterial({ roughness: 0.42, metalness: 0 }),
    N
  );
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  group.add(mesh);

  const blocks = Array.from({ length: N }, (_, i) => ({
    p: new Vector3((rnd(i, 1) - 0.5) * 24, 10 + rnd(i, 2) * 16, (rnd(i, 3) - 0.5) * 8),
    v: new Vector3(),
    q: new Quaternion().setFromEuler(new Euler(rnd(i, 4) * 6, rnd(i, 5) * 6, 0)),
    s: 0.6,
    col: new Color(PALETTES.sun[0]),
    k: 20 + rnd(i, 9) * 34,
  }));
  mesh.instanceColor = null;
  blocks.forEach((b, i) => mesh.setColorAt(i, b.col));

  let form = FORMS.dom;
  let colors = PALETTES.sun.map((c) => new Color(c));
  let small = false;
  let viewW = 1, viewH = 1;
  const goal = { pos: new Vector3(), s: 1 };

  function place() {
    const at = small ? [0, -0.05] : form.at;
    const fit = small ? [0.76, 0.72] : form.fit;
    goal.pos.set(at[0] * viewW, at[1] * viewH, 0);
    goal.s = Math.min((viewW * fit[0]) / form.w, (viewH * fit[1]) / form.h);
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    small = window.innerWidth < 860;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, LEVELS[level][0]));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    viewH = 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360);
    viewW = viewH * camera.aspect;
    place();
  }
  function setLevel(n) {
    level = n;
    sun.castShadow = wall.visible = LEVELS[n][1];
    canvas.dataset.level = n;
    resize();
  }
  new ResizeObserver(resize).observe(canvas);
  resize();
  group.position.copy(goal.pos);
  group.scale.setScalar(goal.s);

  // Le pointeur écarte les blocs, un clic les fait sauter.
  const ndc = new Vector2(), ray = new Raycaster(), plane = new Plane(new Vector3(0, 0, 1), 0);
  const hit = new Vector3(), local = new Vector3();
  let pointer = false, burst = 0;
  if (!reduced) {
    window.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      pointer = Math.abs(ndc.y) <= 1;
    }, { passive: true });
    window.addEventListener("pointerdown", () => (burst = 1), { passive: true });
    window.addEventListener("pointerup", (e) => e.pointerType !== "mouse" && (pointer = false), { passive: true });
    document.documentElement.addEventListener("pointerleave", () => (pointer = false));
  }

  const o = {}, e = new Euler(), q = new Quaternion(), m = new Matrix4(), sv = new Vector3(), dir = new Vector3();
  let last = performance.now(), time = 0, elapsed = 0, frames = 0;

  function tick(now) {
    requestAnimationFrame(tick);
    const raw = (now - last) / 1000;
    last = now;
    const dt = Math.min(raw, 1 / 30);
    if (!reduced) time += dt;

    // Appareil lent : on baisse la qualité par paliers jusqu'à retrouver un mouvement fluide.
    if (raw < 0.5 && level < LEVELS.length - 1) {
      elapsed += raw;
      if (++frames === 40) {
        if (elapsed / frames > 0.038) setLevel(level + 1);
        frames = elapsed = 0;
      }
    }

    const ease = reduced ? 1 : 1 - Math.exp(-dt * 4);
    group.position.lerp(goal.pos, ease);
    group.scale.setScalar(group.scale.x + (goal.s - group.scale.x) * ease);
    wall.position.z = -3 * group.scale.x; // l'ombre reste proche des blocs, même en petit
    const px = pointer ? ndc.x : 0, py = pointer ? ndc.y : 0;
    group.rotation.x += (form.tilt[0] - py * 0.1 - group.rotation.x) * ease;
    group.rotation.y += (form.tilt[1] + px * 0.16 + Math.sin(time * 0.4) * 0.07 - group.rotation.y) * ease;
    group.updateMatrixWorld();

    if (pointer) {
      ray.setFromCamera(ndc, camera);
      ray.ray.intersectPlane(plane, hit);
      local.copy(hit);
      group.worldToLocal(local);
    }

    for (let i = 0; i < N; i++) {
      const b = blocks[i];
      o.x = o.y = o.z = o.rx = o.ry = o.rz = o.c = 0;
      o.s = 1;
      form.f(i, time, o);

      if (reduced) {
        b.p.set(o.x, o.y, o.z);
        b.s = o.s;
      } else {
        const damp = 2 * Math.sqrt(b.k) * 0.72;
        b.v.x += ((o.x - b.p.x) * b.k - b.v.x * damp) * dt;
        b.v.y += ((o.y - b.p.y) * b.k - b.v.y * damp) * dt;
        b.v.z += ((o.z - b.p.z) * b.k - b.v.z * damp) * dt;
        if (pointer) {
          dir.set(b.p.x - local.x, b.p.y - local.y, 0);
          const d = dir.length();
          const reach = burst ? 5 : 2.2;
          if (d < reach) {
            const push = (1 - d / reach) * (burst ? 26 : 95 * dt);
            dir.multiplyScalar(push / (d || 1));
            b.v.x += dir.x;
            b.v.y += dir.y;
            b.v.z += push * 0.9;
          }
        }
        b.p.addScaledVector(b.v, dt);
        b.s += (o.s - b.s) * ease;
      }
      // Les blocs rapides basculent un peu, puis se remettent droits.
      e.set(o.rx - b.v.y * 0.05, o.ry + b.v.x * 0.05, o.rz);
      b.q.slerp(q.setFromEuler(e), reduced ? 1 : 1 - Math.exp(-dt * 7));
      b.col.lerp(colors[o.c], ease);
      mesh.setMatrixAt(i, m.compose(b.p, b.q, sv.setScalar(Math.max(b.s, 0.0001))));
      mesh.setColorAt(i, b.col);
    }
    burst = 0;
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor.needsUpdate = true;
    renderer.render(scene, camera);
  }
  requestAnimationFrame(tick);

  return {
    set(name, theme) {
      form = FORMS[name] || FORMS.dom;
      colors = PALETTES[theme].map((c) => new Color(c));
      place();
    },
  };
}
