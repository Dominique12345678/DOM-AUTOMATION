// Objets solides de la scène. Tous apparaissent et disparaissent par dissolution, avec un bord incandescent.
import {
  Color, CylinderGeometry, DoubleSide, DynamicDrawUsage, ExtrudeGeometry, Group, IcosahedronGeometry,
  InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, Object3D,
  Path, Quaternion, Shape, SphereGeometry, SRGBColorSpace, TextureLoader, TorusGeometry, Vector2, Vector3,
} from "three";
import SHAPES from "./logo-shapes.json";
import mapUrl from "./logo-map.jpg";
import { helix, orbit, ring, rnd } from "./particles.js";

const TAU = Math.PI * 2;
const HOT = "#ff7a0a", CYAN = "#19e6ff", BLUE = "#0b56e8";

/** Ajoute la dissolution à un matériau standard ou basique. */
function dissolving(material, dis) {
  material.onBeforeCompile = (s) => {
    s.uniforms.uDis = dis;
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vObj;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        vObj = position;
        #ifdef USE_INSTANCING
          vObj += instanceMatrix[3].xyz;
        #endif`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
        varying vec3 vObj; uniform float uDis;
        float h3(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
          return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
            mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
        float dn = n3(vObj * 2.6) * .75 + n3(vObj * 8.) * .25;
        float edge = dn - uDis * 1.08 + .04;
        if (edge < 0.) discard;`)
      .replace("#include <opaque_fragment>", `#include <opaque_fragment>
        gl_FragColor.rgb += vec3(1.7, .5, .05) * smoothstep(.06, 0., edge) * step(.001, uDis);`);
  };
  return material;
}

/** Un acteur : un groupe, une dissolution qui rejoint sa cible, une animation. */
function actor(build) {
  const group = new Group(), dis = { value: 1 };
  const update = build(group, dis);
  return {
    group, dis, on: false,
    tick(dt, t, env) {
      dis.value += ((this.on ? 0 : 1) - dis.value) * (1 - Math.exp(-dt * (this.on ? 2.6 : 5)));
      if (dis.value < 0.004) dis.value = 0;
      group.visible = dis.value < 0.97;
      if (group.visible) update(dt, t, env);
    },
  };
}

const metal = (color, dis, more) =>
  dissolving(new MeshStandardMaterial({ color, metalness: 0.75, roughness: 0.24, emissive: color, emissiveIntensity: 0.16, ...more }), dis);

/* ---------- Le logo, pièce par pièce ---------- */
const toShape = ({ outer, holes }) => {
  const s = new Shape(outer.map((p) => new Vector2(...p)));
  s.holes = holes.map((h) => new Path(h.map((p) => new Vector2(...p))));
  return s;
};
// Ordre du tracé : réseau + pied du D, orbite, haut du D, engrenage, croissant, triangle.
const DEPTH = [0.42, 0.4, 0.5, 0.45, 0.4, 0.3];
const BASE_Z = [0.05, 0.3, 0, -0.35, -0.1, 0.1];
const BLAST = [[-2.6, -1.6, 2.5], [1.2, -2.6, 3.4], [-1.6, 2.7, 0.5], [3.4, -2.2, 1], [3.2, 2.6, 2], [-3.9, 1.4, 3]];

/** Points répartis sur la silhouette, pour que les particules dessinent le logo. */
export function logoPoints() {
  const pts = [];
  SHAPES.forEach((s, k) => {
    for (const loop of [s.outer, ...s.holes])
      loop.forEach((p, i) => {
        const q = loop[(i + 1) % loop.length], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.04);
        for (let j = 0; j < n; j++) {
          const x = p[0] + ((q[0] - p[0]) * j) / n, y = p[1] + ((q[1] - p[1]) * j) / n;
          pts.push([x, y, BASE_Z[k] + (k === 1 ? -(x + y) * 0.16 : 0)]);
        }
      });
  });
  return pts;
}

export const makeLogo = () => actor((group, dis) => {
  const map = new TextureLoader().load(mapUrl);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  const parts = SHAPES.map((s, k) => {
    const geo = new ExtrudeGeometry(toShape(s), {
      depth: DEPTH[k], bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.022, bevelOffset: -0.018, bevelSegments: 3, curveSegments: 1,
    });
    const p = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i);
      // La texture est le logo d'origine : chaque point garde sa couleur exacte.
      uv.setXY(i, (x * 100 + 778 - 438) / 680, 1 - (473 - y * 100 - 192) / 560);
      if (k === 1) p.setZ(i, p.getZ(i) - (x + y) * 0.16);
    }
    geo.computeVertexNormals();
    geo.computeBoundingBox();
    const c = geo.boundingBox.getCenter(new Vector3());
    geo.translate(-c.x, -c.y, -c.z);
    const warm = k === 4;
    const skin = (glow) => dissolving(new MeshPhysicalMaterial({
      map, emissiveMap: map, emissive: "#ffffff", emissiveIntensity: glow,
      metalness: 0.3, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.12,
    }), dis);
    // Face aux couleurs du logo, tranche plus lumineuse pour détacher le D du fond.
    const m = new Mesh(geo, [skin(warm ? 0.8 : 0.95), skin(warm ? 1.1 : 1.9)]);
    // vObj est centré : chaque pièce se dissout avec son propre motif.
    m.userData = { home: new Vector3(c.x, c.y, c.z + BASE_Z[k]), blast: new Vector3(...BLAST[k]), k };
    group.add(m);
    return m;
  });
  // Comètes qui parcourent l'orbite
  const trail = 44, comets = new InstancedMesh(new SphereGeometry(0.075, 8, 6), new MeshBasicMaterial({ color: "#ffffff" }), trail * 3);
  comets.instanceMatrix.setUsage(DynamicDrawUsage);
  comets.frustumCulled = false;
  const cols = [new Color(HOT), new Color(CYAN), new Color("#9fd8ff")];
  for (let i = 0; i < trail * 3; i++) comets.setColorAt(i, cols[Math.floor(i / trail)].clone().multiplyScalar(2.2 * (1 - (i % trail) / trail) + 0.2));
  group.add(comets);
  const v = new Vector3(), m4 = new Matrix4();
  let boom = 0;
  return (dt, t, env) => {
    boom += (env.explode - boom) * (1 - Math.exp(-dt * 3));
    for (const m of parts) {
      const { home, blast, k } = m.userData;
      m.position.copy(home).addScaledVector(blast, boom);
      m.position.y += Math.sin(t * 0.9 + k) * (0.03 + boom * 0.25);
      m.position.z += Math.sin(t * 0.7 + k * 1.3) * 0.06;
      m.rotation.set(boom * (Math.sin(t * 0.35 + k) + k), boom * (Math.cos(t * 0.3 + k * 2) + 0.6), boom * Math.sin(k * 3) * 1.2);
    }
    const show = Math.max(0, 1 - boom * 2) * (1 - dis.value);
    for (let i = 0; i < trail * 3; i++) {
      const c = Math.floor(i / trail), j = i % trail;
      const k = show * (1 - j / trail) ** 1.3 + 1e-4;
      orbit(t * (0.8 + c * 0.16) + c * 2.2 - j * 0.026, v).multiplyScalar(1.06 + c * 0.07);
      comets.setMatrixAt(i, m4.makeScale(k, k, k).setPosition(v));
    }
    comets.instanceMatrix.needsUpdate = true;
  };
});

/* ---------- Engrenages ---------- */
function gearGeometry(teeth, m) {
  const R = (teeth * m) / 2, ro = R + m * 0.42, ri = R - m * 0.5, s = new Shape();
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * TAU, st = TAU / teeth;
    for (const [f, r] of [[-0.34, ri], [-0.17, ro], [0.17, ro], [0.34, ri]]) {
      const x = Math.cos(a + f * st) * r, y = Math.sin(a + f * st) * r;
      i || f !== -0.34 ? s.lineTo(x, y) : s.moveTo(x, y);
    }
  }
  s.closePath();
  const hub = new Path();
  hub.absarc(0, 0, R * 0.2, 0, TAU, true);
  s.holes.push(hub);
  const n = teeth > 13 ? 6 : 5;
  for (let i = 0; i < n; i++) {
    const h = new Path();
    h.absarc(Math.cos((i / n) * TAU) * R * 0.55, Math.sin((i / n) * TAU) * R * 0.55, R * 0.2, 0, TAU, true);
    s.holes.push(h);
  }
  return new ExtrudeGeometry(s, { depth: m * 1.1, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.05, bevelSegments: 2, curveSegments: 10 }).translate(0, 0, -m * 0.55);
}

export const makeGears = () => actor((group, dis) => {
  const m = 0.42, defs = [[18, BLUE], [11, HOT], [14, "#12b9f2"]];
  const gears = defs.map(([n, c]) => {
    const g = new Mesh(gearGeometry(n, m), metal(c, dis));
    group.add(g);
    return g;
  });
  const link = (a, b, th) => gears[b].position.copy(gears[a].position).add(new Vector3(Math.cos(th), Math.sin(th), 0).multiplyScalar(((defs[a][0] + defs[b][0]) * m) / 2 + 0.06));
  gears[0].position.set(-1.6, 0.4, 0);
  const T1 = 0.62, T2 = -0.75;
  link(0, 1, T1);
  link(0, 2, T2);
  const halo = new Mesh(new TorusGeometry(4.35, 0.025, 8, 120), dissolving(new MeshBasicMaterial({ color: new Color(CYAN).multiplyScalar(1.6) }), dis));
  halo.position.copy(gears[0].position).setZ(-0.9);
  group.add(halo);
  return (dt, t) => {
    const r0 = t * 0.32;
    gears[0].rotation.z = r0;
    [[1, T1], [2, T2]].forEach(([k, th]) => {
      const n = defs[k][0];
      gears[k].rotation.z = th + Math.PI + Math.PI / n - ((r0 - th) * defs[0][0]) / n;
    });
    halo.rotation.set(0.25 * Math.sin(t * 0.5), 0.3 * Math.cos(t * 0.4), 0);
  };
});

/* ---------- Réseau de neurones ---------- */
export const makeBrain = () => actor((group, dis) => {
  const N = 84, nodes = [];
  for (let i = 0; i < N; i++) {
    const y = 1 - (2 * (i + 0.5)) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996, k = 0.62 + rnd(i, 1) * 0.36;
    nodes.push(new Vector3(Math.cos(a) * r * 3.9 * k, y * 2.8 * k, Math.sin(a) * r * 3 * k));
  }
  const edges = [];
  nodes.forEach((p, i) => {
    nodes.map((q, j) => [p.distanceTo(q), j]).sort((a, b) => a[0] - b[0]).slice(1, 5).forEach(([, j]) => i < j && edges.push([i, j]));
  });
  const balls = new InstancedMesh(new SphereGeometry(1, 14, 10), metal("#1c8dff", dis, { emissiveIntensity: 0.55 }), N);
  const rods = new InstancedMesh(new CylinderGeometry(1, 1, 1, 5, 1, true), metal("#0e6cf0", dis, { emissiveIntensity: 0.5 }), edges.length);
  const sparks = new InstancedMesh(new SphereGeometry(0.085, 8, 6), new MeshBasicMaterial({ color: new Color(HOT).multiplyScalar(2.4) }), 46);
  sparks.frustumCulled = balls.frustumCulled = rods.frustumCulled = false;
  const o = new Object3D(), up = new Vector3(0, 1, 0), d = new Vector3(), size = nodes.map((_, i) => 0.09 + rnd(i, 5) ** 3 * 0.26);
  edges.forEach(([a, b], i) => {
    d.subVectors(nodes[b], nodes[a]);
    o.position.addVectors(nodes[a], nodes[b]).multiplyScalar(0.5);
    o.quaternion.copy(new Quaternion().setFromUnitVectors(up, d.clone().normalize()));
    o.scale.set(0.022, d.length(), 0.022);
    o.updateMatrix();
    rods.setMatrixAt(i, o.matrix);
  });
  o.quaternion.identity();
  group.add(balls, rods, sparks);
  const hot = new Float32Array(N), cold = new Color("#ffffff"), fire = new Color("#ff9a3c").multiplyScalar(3), c = new Color();
  const run = Array.from({ length: 46 }, (_, i) => ({ e: Math.floor(rnd(i, 7) * edges.length), u: rnd(i, 8), s: 0.7 + rnd(i, 9) }));
  return (dt) => {
    run.forEach((r, i) => {
      r.u += dt * r.s;
      if (r.u > 1) {
        hot[edges[r.e][1]] = 1; // le neurone atteint s'allume
        r.u = 0;
        r.e = Math.floor(Math.random() * edges.length);
      }
      const [a, b] = edges[r.e];
      o.position.lerpVectors(nodes[a], nodes[b], r.u);
      o.scale.setScalar((1 - dis.value) * Math.sin(r.u * Math.PI) + 1e-4);
      o.updateMatrix();
      sparks.setMatrixAt(i, o.matrix);
    });
    for (let i = 0; i < N; i++) {
      hot[i] *= Math.exp(-dt * 2.2);
      o.position.copy(nodes[i]);
      o.scale.setScalar(size[i] * (1 + hot[i] * 0.7));
      o.updateMatrix();
      balls.setMatrixAt(i, o.matrix);
      balls.setColorAt(i, c.lerpColors(cold, fire, hot[i]));
    }
    sparks.instanceMatrix.needsUpdate = balls.instanceMatrix.needsUpdate = balls.instanceColor.needsUpdate = true;
  };
});

/* ---------- Outils en orbite ---------- */
export const makeOrbits = () => actor((group, dis) => {
  const sats = [];
  [3.3, 4.5, 5.7].forEach((R, k) => {
    for (let j = 0; j < k + 2; j++) {
      const geo = [new IcosahedronGeometry(0.42, 0), new SphereGeometry(0.38, 24, 16), new TorusGeometry(0.34, 0.14, 12, 28)][(j + k) % 3];
      const m = new Mesh(geo, metal([HOT, CYAN, BLUE][(j * 2 + k) % 3], dis, { emissiveIntensity: 0.4, flatShading: (j + k) % 3 === 0 }));
      group.add(m);
      sats.push({ m, R, k, a: (j / (k + 2)) * TAU, s: 0.5 - k * 0.11 });
    }
  });
  return (dt, t) => sats.forEach(({ m, R, k, a, s }, i) => {
    ring(k, a + t * s, R, m.position);
    m.rotation.set(t * 0.6 + i, t * 0.8, 0);
  });
});

/* ---------- Portails du flux ---------- */
export const makePortals = () => actor((group, dis) => {
  const on = new Color(HOT).multiplyScalar(1.1), done = new Color(CYAN), idle = new Color("#0a3fae");
  const rings = Array.from({ length: 5 }, (_, i) => {
    const mat = metal("#ffffff", dis, { emissiveIntensity: 1.1 });
    const outer = new Mesh(new TorusGeometry(1.55, 0.13, 14, 64), mat), inner = new Mesh(new TorusGeometry(1.2, 0.035, 8, 64), mat);
    const g = new Group();
    g.add(outer, inner);
    g.position.x = (i - 2) * 2.7;
    g.rotation.y = Math.PI / 2;
    group.add(g);
    return { g, mat, inner };
  });
  const comet = new Mesh(new IcosahedronGeometry(0.42, 1), dissolving(new MeshStandardMaterial({ color: HOT, emissive: HOT, emissiveIntensity: 1.6, flatShading: true }), dis));
  comet.position.x = -7.4;
  group.add(comet);
  return (dt, t, { step }) => {
    const goal = step < 0 ? -7.2 : step > 4 ? 7.6 : (step - 2) * 2.7, e = 1 - Math.exp(-dt * 6);
    comet.position.x += (goal - comet.position.x) * e;
    comet.position.y = Math.sin(t * 2) * 0.12;
    comet.rotation.set(t * 2, t * 1.4, 0);
    rings.forEach(({ g, mat, inner }, i) => {
      const c = i === step ? on : i < step ? done : idle;
      mat.color.lerp(c, e);
      mat.emissive.lerp(c, e);
      g.scale.setScalar(g.scale.x + ((i === step ? 1.28 : 1) - g.scale.x) * e);
      inner.rotation.x = Math.sin(t * 0.8 + i) * 0.35;
      inner.rotation.y = t * (i === step ? 3 : 0.4) + i;
    });
  };
});

/* ---------- Réservoirs de temps ---------- */
export const makeTubes = () => actor((group, dis) => {
  for (const [x, c] of [[-2.5, "#2c8dff"], [2.5, HOT]]) {
    const glass = new Mesh(new CylinderGeometry(1.8, 1.8, 8.3, 48, 1, true), dissolving(new MeshPhysicalMaterial({
      color: "#bfe2ff", transparent: true, opacity: 0.13, roughness: 0.04, metalness: 0, clearcoat: 1, side: DoubleSide, depthWrite: false,
    }), dis));
    glass.position.x = x;
    group.add(glass);
    for (const y of [-4.15, 4.15]) {
      const cap = new Mesh(new TorusGeometry(1.82, 0.1, 12, 64), metal(c, dis, { emissiveIntensity: 0.9 }));
      cap.position.set(x, y, 0);
      cap.rotation.x = Math.PI / 2;
      group.add(cap);
    }
  }
  return () => {};
});

/* ---------- Hélice des cinq étapes ---------- */
export const makeHelix = () => actor((group, dis) => {
  const v = new Vector3();
  const beads = Array.from({ length: 5 }, (_, i) => {
    const m = new Mesh(new IcosahedronGeometry(0.52, 1), metal(CYAN, dis, { flatShading: true, emissiveIntensity: 0.4 }));
    m.position.copy(helix(0.06 + i * 0.22, 0, v));
    group.add(m);
    return m;
  });
  const cold = new Color("#1aa8ff"), hot = new Color(HOT);
  return (dt, t) => beads.forEach((b, i) => {
    const lit = Math.floor(t * 0.9) % 5 === i, e = 1 - Math.exp(-dt * 6);
    b.material.color.lerp(lit ? hot : cold, e);
    b.material.emissive.lerp(lit ? hot : cold, e);
    b.scale.setScalar(b.scale.x + ((lit ? 1.45 : 1) - b.scale.x) * e);
    b.rotation.set(t * 0.5 + i, t * 0.7, 0);
  });
});
