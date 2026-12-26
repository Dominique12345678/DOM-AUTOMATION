// Chef d'orchestre : caméra, lumières, halo, éclat lumineux et enchaînement des décors.
import {
  Color, DirectionalLight, Group, HalfFloatType, Mesh, PerspectiveCamera, Plane, PlaneGeometry, PMREMGenerator,
  PointLight, Raycaster, Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderer, WebGLRenderTarget, NeutralToneMapping,
  BoxGeometry, MeshBasicMaterial, BackSide,
} from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { createParticles } from "./particles.js";
import { logoPoints, makeBrain, makeGears, makeHelix, makeLogo, makeOrbits, makePortals, makeTubes } from "./actors.js";

export const params = { step: -1, freed: 60 };

// w/h : encombrement ; at/fit : place à l'écran ; tilt : inclinaison ; spin : rotation continue ; halo : lumière du fond.
const FORMS = {
  dom:      { w: 8,  h: 6.4,  at: [0.23, 0.02],  fit: [0.5, 0.74],  tilt: [0.02, -0.3], actors: ["logo"], halo: "#0b4fd8" },
  chaos:    { w: 11, h: 10,   at: [0.24, 0],     fit: [0.5, 0.9],   tilt: [0.1, 0.2],   actors: ["logo"], explode: 1, halo: "#7a2a08" },
  loop:     { w: 11, h: 9.5,  at: [0.24, 0],     fit: [0.5, 0.86],  tilt: [-0.35, -0.5], actors: ["gears"], halo: "#0a56c9" },
  bubble:   { w: 9,  h: 7,    at: [-0.24, 0],    fit: [0.46, 0.8],  tilt: [0.12, 0],    spin: 0.16, actors: ["brain"], halo: "#0785b8" },
  network:  { w: 12, h: 9.5,  at: [0.24, 0],     fit: [0.5, 0.86],  tilt: [0.1, -0.1],  actors: ["logo", "orbits"], logo: 0.55, halo: "#0a3cb0" },
  map:      { w: 15, h: 9,    at: [-0.2, -0.05], fit: [0.62, 0.8],  tilt: [0.5, 0.3],   actors: [], halo: "#0a6bb8" },
  stations: { w: 14, h: 8,    at: [0.25, 0],     fit: [0.48, 0.8],  tilt: [0.22, -0.85], actors: ["portals"], halo: "#0b46c4" },
  piles:    { w: 9.5, h: 9.6, at: [-0.24, 0],    fit: [0.42, 0.8],  tilt: [0.14, 0.22], actors: ["tubes"], halo: "#8a3206" },
  stairs:   { w: 6,  h: 9.6,  at: [0.24, 0],     fit: [0.42, 0.86], tilt: [0.1, 0],     spin: 0.4, lean: -0.32, actors: ["helix"], halo: "#0a4fd0" },
  question: { w: 8,  h: 9,    at: [-0.25, 0],    fit: [0.4, 0.78],  tilt: [0.04, 0.35], actors: [], halo: "#077ba8" },
  envelope: { w: 8,  h: 6.4,  at: [0.24, 0.02],  fit: [0.44, 0.66], tilt: [0.02, -0.34], actors: ["logo"], halo: "#0b5ae0" },
};

/** Petit studio de lumière pour les reflets du métal. */
function studio(renderer) {
  const s = new Scene(), box = new BoxGeometry();
  const add = (color, k, p, sc) => {
    const m = new Mesh(box, new MeshBasicMaterial({ color: new Color(color).multiplyScalar(k), side: BackSide }));
    m.position.set(...p); m.scale.set(...sc); s.add(m);
  };
  add("#06123a", 1, [0, 0, 0], [40, 40, 40]);
  const lamp = (color, k, p, sc) => { add(color, k, p, sc); s.children.at(-1).material.side = 0; };
  lamp("#e8f6ff", 5, [0, 12, 4], [14, 0.5, 6]);
  lamp("#19d3ff", 4, [13, 2, 3], [0.5, 9, 7]);
  lamp("#ff7a0a", 4, [-12, -5, 6], [0.5, 5, 8]);
  lamp("#2c6bff", 5, [-10, 6, -8], [8, 6, 0.5]);
  lamp("#ffffff", 3, [3, 3, 14], [5, 1.2, 0.5]);
  const g = new PMREMGenerator(renderer), t = g.fromScene(s, 0.02).texture;
  g.dispose();
  return t;
}

export function createScene(canvas, { reduced = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;

  // Qualité : [définition, lissage, éclat, part des particules]
  const LEVELS = [[1.5, 4, true, 1], [1, 4, true, 1], [1, 0, true, 0.7], [0.8, 0, true, 0.5], [0.75, 0, false, 0.4]];
  let small = innerWidth < 860;
  let level = small ? 1 : 0;

  const scene = new Scene();
  scene.environment = studio(renderer);
  scene.environmentIntensity = 0.95;
  const camera = new PerspectiveCamera(32, 1, 0.1, 80);
  camera.position.z = 18;

  const key = new DirectionalLight("#dff3ff", 1.5);
  key.position.set(-4, 7, 9);
  const rim = new DirectionalLight("#ff8a2a", 1.6);
  rim.position.set(7, -5, -3);
  const torch = new PointLight("#6fe6ff", 0, 14, 1.4); // suit la souris
  scene.add(key, rim, torch);

  // Fond : halo coloré derrière l'objet, étoiles et grain contre les bandes de couleur
  const back = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: { uC: { value: new Color(FORMS.dom.halo) }, uP: { value: new Vector2() }, uA: { value: 1 }, uT: { value: 0 } },
    vertexShader: "varying vec2 v; void main(){ v = position.xy; gl_Position = vec4(position.xy, 1., 1.); }",
    fragmentShader: `varying vec2 v; uniform vec3 uC; uniform vec2 uP; uniform float uA, uT;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){
        vec2 d = (v - uP) * vec2(uA, 1.);
        float r = length(d), a = atan(d.y, d.x);
        float rays = .8 + .2 * sin(a * 5. + uT * .12) * sin(a * 3. - uT * .09);
        vec3 c = vec3(.0012, .0045, .021) + uC * (exp(-r * r * 2.6) * .42 + exp(-r * 1.9) * .13 * rays);
        vec2 g = v * vec2(uA, 1.) * 34., id = floor(g);
        float st = step(.965, h(id)) * smoothstep(.09, 0., length(fract(g) - .5 - (vec2(h(id + 3.), h(id + 7.)) - .5) * .7));
        c += st * (.35 + .35 * sin(uT * 1.4 + h(id + 1.) * 30.)) * vec3(.5, .8, 1.);
        gl_FragColor = vec4(c + (h(v * 900. + uT) - .5) * .0016, 1.);
      }`,
  }));
  back.renderOrder = -10;
  back.frustumCulled = false;
  scene.add(back);

  const stage = new Group(), turn = new Group();
  stage.add(turn);
  scene.add(stage);
  const actors = { logo: makeLogo(), gears: makeGears(), brain: makeBrain(), orbits: makeOrbits(), portals: makePortals(), tubes: makeTubes(), helix: makeHelix() };
  for (const a of Object.values(actors)) turn.add(a.group);
  const COUNT = small ? 14000 : 26000;
  const dust = createParticles(COUNT, logoPoints(), () => params.freed);
  turn.add(dust.points);

  const composer = new EffectComposer(renderer, new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples: LEVELS[level][1] }));
  const bloom = new UnrealBloomPass(new Vector2(4, 4), 0.62, 0.65, 0.62);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  let form = FORMS.dom, name = "dom", viewW = 1, viewH = 1, sizeBase = 1;
  const goal = { pos: new Vector3(), s: 1 };
  function place() {
    const at = small ? [0, 0] : form.at, fit = small ? [0.86, 0.8] : form.fit;
    goal.pos.set(at[0] * viewW, at[1] * viewH, 0);
    goal.s = Math.min((viewW * fit[0]) / form.w, (viewH * fit[1]) / form.h);
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    small = innerWidth < 860;
    const ratio = Math.min(devicePixelRatio || 1, LEVELS[level][0]);
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(ratio);
    composer.setSize(w, h);
    bloom.setSize((w * ratio) / 2, (h * ratio) / 2);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    viewH = 2 * 18 * Math.tan((32 * Math.PI) / 360);
    viewW = viewH * camera.aspect;
    sizeBase = h * ratio * 0.115;
    back.material.uniforms.uA.value = camera.aspect;
    place();
  }
  function setLevel(n) {
    level = n;
    canvas.dataset.level = n;
    for (const t of [composer.renderTarget1, composer.renderTarget2]) { t.samples = LEVELS[n][1]; t.dispose(); }
    bloom.enabled = LEVELS[n][2];
    dust.points.geometry.setDrawRange(0, Math.floor(COUNT * LEVELS[n][3]));
    resize();
  }
  setLevel(level);
  new ResizeObserver(resize).observe(canvas);
  stage.position.copy(goal.pos);
  stage.scale.setScalar(goal.s);
  renderer.compile(scene, camera); // évite les à-coups au premier passage

  const ndc = new Vector2(), ray = new Raycaster(), plane = new Plane(new Vector3(0, 0, 1), 0), hit = new Vector3(), local = new Vector3();
  let pointer = false;
  const aim = (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    pointer = Math.abs(ndc.y) <= 1;
  };
  const project = () => {
    ray.setFromCamera(ndc, camera);
    ray.ray.intersectPlane(plane, hit);
    turn.worldToLocal(local.copy(hit));
  };
  if (!reduced) {
    addEventListener("pointermove", aim, { passive: true });
    addEventListener("pointerdown", (e) => {
      aim(e);
      if (!pointer) return;
      project();
      dust.u.uShock.value.set(local.x, local.y, 0);
    }, { passive: true });
    addEventListener("pointerup", (e) => e.pointerType !== "mouse" && (pointer = false), { passive: true });
    document.documentElement.addEventListener("pointerleave", () => (pointer = false));
  }

  const env = { explode: 0, step: -1 };
  let last = performance.now(), time = 0, frames = 0, elapsed = 0, warp = 0, progress = 0, eased = 0, spin = 0, speed = 0;
  let lastY = scrollY, mixTime = reduced ? 0.01 : 3.2, shownFreed = params.freed, logoScale = 1, mx = 0, my = 0;
  const haloGoal = new Color(FORMS.dom.halo);
  actors.logo.on = true;

  function tick(now) {
    requestAnimationFrame(tick);
    const raw = (now - last) / 1000;
    last = now;
    const dt = Math.min(raw, 1 / 20);
    if (!reduced) time += dt;

    // Appareil lent : on baisse la qualité par paliers.
    if (raw < 0.5 && level < LEVELS.length - 1) {
      elapsed += raw;
      if (++frames === 40) {
        if (elapsed / frames > 0.038) setLevel(level + 1);
        frames = elapsed = 0;
      }
    }

    if (name === "piles" && shownFreed !== params.freed && dust.u.uMix.value > 0.25) {
      shownFreed = params.freed;
      dust.go("piles", { swirl: 0.12 });
      mixTime = 0.9;
    }

    const e = reduced ? 1 : 1 - Math.exp(-dt * 3.4);
    dust.u.uMix.value = Math.min(1, dust.u.uMix.value + dt / mixTime);
    dust.u.uTime.value = time;
    dust.u.uShock.value.z += dt * 0.95;
    const v = Math.max(-1, Math.min(1, ((scrollY - lastY) / Math.max(dt, 0.008)) / 3200));
    lastY = scrollY;
    speed += ((reduced ? 0 : v) - speed) * (1 - Math.exp(-dt * 7));
    dust.u.uSpeed.value = speed;
    dust.u.uSide.value += ((small ? 0 : Math.sign(form.at[0])) - dust.u.uSide.value) * (1 - Math.exp(-dt * 3));

    stage.position.lerp(goal.pos, e);
    stage.scale.setScalar(stage.scale.x + (goal.s - stage.scale.x) * e);
    mx += ((pointer ? ndc.x : 0) - mx) * e;
    my += ((pointer ? ndc.y : 0) - my) * e;
    eased += ((reduced ? 0 : progress) - eased) * e;

    // La scène tourne avec le défilement, puis avec la souris.
    if (form.spin) spin += form.spin * dt;
    else spin += (Math.round(spin / (Math.PI * 2)) * Math.PI * 2 - spin) * e;
    stage.rotation.x += (form.tilt[0] - my * 0.16 + speed * 0.25 - stage.rotation.x) * e;
    stage.rotation.y += (form.tilt[1] + mx * 0.3 + eased * 0.7 + Math.sin(time * 0.35) * 0.09 - stage.rotation.y) * e;
    stage.rotation.z += ((form.lean || 0) - stage.rotation.z) * e;
    turn.rotation.y = spin;

    // Bond de caméra à chaque changement de décor
    warp *= Math.exp(-dt * 2.6);
    camera.fov = 32 + warp * 20;
    camera.position.set(mx * 0.5, my * 0.3, 18 - warp * 3.5);
    camera.rotation.z = warp * 0.05;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    stage.updateMatrixWorld();

    if (pointer) {
      project();
      dust.u.uMouse.value.copy(local);
      torch.position.set(hit.x, hit.y, 3.2);
    } else dust.u.uMouse.value.set(99, 99, 0);
    torch.intensity += ((pointer ? 38 : 0) - torch.intensity) * e;

    env.explode = form.explode || 0;
    env.step = params.step;
    logoScale += ((form.logo || 1) - logoScale) * e;
    actors.logo.group.scale.setScalar(logoScale);
    for (const a of Object.values(actors)) {
      a.tick(reduced ? 9 : dt, time, env);
    }

    dust.u.uSize.value = sizeBase * (1 + warp * 0.8);
    const b = back.material.uniforms;
    b.uC.value.lerp(haloGoal, e);
    b.uT.value = time;
    hit.copy(stage.position).project(camera);
    b.uP.value.set(hit.x, hit.y);
    bloom.strength = 0.5 + warp * 0.9;
    composer.render(dt);
  }
  requestAnimationFrame(tick);

  return {
    set(next) {
      if (!FORMS[next] || next === name) return;
      name = next;
      form = FORMS[next];
      haloGoal.set(form.halo);
      for (const [k, a] of Object.entries(actors)) a.on = form.actors.includes(k);
      shownFreed = params.freed;
      dust.go(next);
      mixTime = reduced ? 0.01 : 1.9;
      if (!reduced) warp = 1;
      place();
    },
    progress(p) { progress = p; },
  };
}
