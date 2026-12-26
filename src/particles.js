// Nuage de particules : chaque section a une forme cible, le GPU fait la transition.
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, Points, ShaderMaterial, Vector2, Vector3 } from "three";

export const rnd = (i, k) => {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
const TAU = Math.PI * 2;
const gauss = (i, k) => (rnd(i, k) + rnd(i, k + 1) + rnd(i, k + 2) - 1.5) / 1.5;

/** Ellipse de l'orbite du logo, dans son repère. */
export function orbit(a, out) {
  const c = Math.cos(a) * 3.72, s = Math.sin(a) * 1.72;
  out.x = c * 0.79 - s * 0.61;
  out.y = c * 0.61 + s * 0.79 + 0.1;
  out.z = -(out.x + out.y) * 0.16 + 0.35;
  return out;
}

export function helix(u, strand, out) {
  const a = u * TAU * 1.6 + strand * Math.PI;
  out.x = Math.cos(a) * 1.7;
  out.y = (u - 0.5) * 8.4;
  out.z = Math.sin(a) * 1.7;
  return out;
}

function glyph(char) {
  const c = document.createElement("canvas");
  c.width = c.height = 160;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.font = "800 150px 'Anybody Variable', sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(char, 80, 84);
  const d = g.getImageData(0, 0, 160, 160).data, pts = [];
  for (let i = 0; i < 25600; i++) if (d[i * 4 + 3] > 128) pts.push([((i % 160) - 80) / 17, (80 - Math.floor(i / 160)) / 17]);
  return pts;
}

/** Point lointain, pour garder de la profondeur derrière chaque forme. */
const dust = (i, o) => {
  o.x = gauss(i, 11) * 13;
  o.y = gauss(i, 15) * 8;
  o.z = -2 - rnd(i, 19) * 9;
};

export function createParticles(count, logoPoints, freed) {
  let question;
  const v = new Vector3();
  const shapes = {
    dom(i, o) {
      const r = rnd(i, 1);
      if (r < 0.42) {
        const p = logoPoints[Math.floor(rnd(i, 2) * logoPoints.length)];
        o.x = p[0] + gauss(i, 3) * 0.07; o.y = p[1] + gauss(i, 6) * 0.07; o.z = p[2] + (rnd(i, 9) - 0.3) * 0.7;
      } else if (r < 0.72) {
        orbit(rnd(i, 2) * TAU, v).multiplyScalar(1.12 + Math.abs(gauss(i, 3)) * 0.32);
        o.x = v.x; o.y = v.y; o.z = v.z + gauss(i, 6) * 0.5;
      } else dust(i, o);
      o.hot = rnd(i, 21) < 0.14 ? 1 : 0;
    },
    chaos(i, o) {
      const a = rnd(i, 1) * TAU, b = Math.acos(2 * rnd(i, 2) - 1), r = 1.2 + 5.4 * Math.cbrt(rnd(i, 3));
      o.x = Math.sin(b) * Math.cos(a) * r; o.y = Math.cos(b) * r * 0.85; o.z = Math.sin(b) * Math.sin(a) * r;
      o.hot = rnd(i, 21) < 0.3 ? 1 : 0;
    },
    loop(i, o) {
      const r = rnd(i, 1);
      if (r > 0.8) return dust(i, o);
      // Ruban de données qui ondule entre les engrenages
      const u = rnd(i, 2) * 2 - 1, band = Math.floor(rnd(i, 3) * 4) / 4;
      o.x = u * 7.5;
      o.y = Math.sin(u * 5 + band * 1.2) * 1.5 + gauss(i, 4) * 0.14 + (band - 0.4) * 1.5;
      o.z = Math.cos(u * 4 + band * 2) * 1.8 + 1 + gauss(i, 7) * 0.2;
      o.hot = band === 0.25 ? 1 : 0;
    },
    bubble(i, o) {
      if (rnd(i, 1) > 0.78) return dust(i, o);
      const a = rnd(i, 2) * TAU, b = Math.acos(2 * rnd(i, 3) - 1);
      const x = Math.sin(b) * Math.cos(a), y = Math.cos(b), z = Math.sin(b) * Math.sin(a);
      // Plis du cerveau et sillon central
      const fold = 1 + 0.07 * Math.sin(9 * x + 5 * Math.sin(6 * y)) + 0.05 * Math.sin(11 * z + 7 * y) - 0.16 * Math.exp(-z * z * 90) * (y > -0.2 ? 1 : 0);
      o.x = x * 3.9 * fold; o.y = y * 2.95 * fold * (y < 0 ? 0.8 : 1); o.z = z * 3 * fold;
      o.hot = rnd(i, 21) < 0.05 ? 1 : 0;
    },
    network(i, o) {
      const r = rnd(i, 1);
      if (r > 0.82) return dust(i, o);
      const k = Math.floor(r / 0.274), a = rnd(i, 2) * TAU, R = [3.3, 4.5, 5.7][k] + gauss(i, 3) * 0.16;
      ring(k, a, R, o);
      o.hot = k === 1 && rnd(i, 21) < 0.5 ? 1 : 0;
    },
    map(i, o) {
      o.x = (rnd(i, 1) - 0.5) * 19;
      o.z = (rnd(i, 2) - 0.5) * 15;
      o.x = Math.round(o.x * 9) / 9; // lignes de relevé
      o.y = -1.2;
      o.hot = 0;
    },
    stations(i, o) {
      if (rnd(i, 1) > 0.75) return dust(i, o);
      const u = rnd(i, 2) * 2 - 1, a = u * 9 + Math.floor(rnd(i, 3) * 3) * (TAU / 3), R = 0.75 + gauss(i, 4) * 0.12;
      o.x = u * 7.4; o.y = Math.cos(a) * R; o.z = Math.sin(a) * R;
      o.hot = rnd(i, 21) < 0.12 ? 1 : 0;
    },
    piles(i, o) {
      if (rnd(i, 1) > 0.93) return dust(i, o);
      const u = rnd(i, 2), part = freed() / 100, free = u < part;
      const a = rnd(i, 3) * TAU, R = Math.sqrt(rnd(i, 4)) * 1.55;
      const h = free ? u : u - part;
      o.x = (free ? 2.5 : -2.5) + Math.cos(a) * R; o.z = Math.sin(a) * R;
      o.y = -4 + h * 8;
      o.hot = free ? 1 : 0;
    },
    stairs(i, o) {
      const r = rnd(i, 1);
      if (r > 0.84) return dust(i, o);
      const u = rnd(i, 2);
      if (r < 0.6) helix(u, r < 0.3 ? 0 : 1, v);
      else {
        const s = Math.round(u * 26) / 26, k = rnd(i, 3) * 2 - 1;
        helix(s, 0, v);
        v.x *= k; v.z *= k;
      }
      o.x = v.x + gauss(i, 4) * 0.13; o.y = v.y + gauss(i, 7) * 0.1; o.z = v.z + gauss(i, 10) * 0.13;
      o.hot = r < 0.3 ? 1 : 0;
    },
    question(i, o) {
      question ||= glyph("?");
      if (rnd(i, 1) > 0.85 || !question.length) return dust(i, o);
      const p = question[Math.floor(rnd(i, 2) * question.length)];
      o.x = p[0]; o.y = p[1]; o.z = (rnd(i, 3) - 0.5) * 1.5;
      o.hot = p[1] < -1 ? 1 : 0;
    },
  };
  shapes.envelope = shapes.dom;

  const fill = (name, arr) => {
    const o = {}, f = shapes[name] || shapes.dom;
    for (let i = 0; i < count; i++) {
      o.x = o.y = o.z = o.hot = 0;
      f(i, o);
      arr[i * 4] = o.x; arr[i * 4 + 1] = o.y; arr[i * 4 + 2] = o.z; arr[i * 4 + 3] = o.hot;
    }
  };

  const from = new Float32Array(count * 4), to = new Float32Array(count * 4), seed = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    // Départ : spirale géante autour de l'écran
    const a = rnd(i, 30) * 40, r = 9 + rnd(i, 31) * 16;
    from.set([Math.cos(a) * r, Math.sin(a) * r, (rnd(i, 32) - 0.5) * 30, rnd(i, 21) < 0.2 ? 1 : 0], i * 4);
    seed.set([rnd(i, 40), rnd(i, 41), rnd(i, 42)], i * 3);
  }
  fill("dom", to);
  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3));
  geo.setAttribute("aFrom", new BufferAttribute(from, 4));
  geo.setAttribute("aTo", new BufferAttribute(to, 4));
  geo.setAttribute("aSeed", new BufferAttribute(seed, 3));

  const u = {
    uMix: { value: 0 }, uTime: { value: 0 }, uSize: { value: 1 }, uSwirl: { value: 1 },
    uWave: { value: new Vector2(0, 0) }, uMouse: { value: new Vector3(99, 99, 0) },
    uShock: { value: new Vector3(0, 0, 9) }, uSpeed: { value: 0 }, uSide: { value: 0 },
    uCold: { value: new Color("#0a63ff") }, uCyan: { value: new Color("#19e6ff") }, uHot: { value: new Color("#ff7a0a") },
  };
  const mat = new ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec4 aFrom, aTo; attribute vec3 aSeed;
      uniform float uMix, uTime, uSize, uSwirl, uSpeed, uSide; uniform vec2 uWave; uniform vec3 uMouse, uShock;
      uniform vec3 uCold, uCyan, uHot;
      varying vec3 vCol; varying float vA;
      void main() {
        float d = aSeed.x * .45;
        float m = smoothstep(d, d + .55, uMix);
        vec3 p = mix(aFrom.xyz, aTo.xyz, m);
        float mid = sin(m * 3.14159) * uSwirl;
        float ang = mid * (1.6 + aSeed.y * 1.8);
        p.xz = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * p.xz;
        p += mid * 1.5 * vec3(sin(p.y * 1.1 + uTime + aSeed.z * 6.), cos(p.x * .9 + aSeed.x * 6.), sin(p.x * .7 + aSeed.y * 6.) * 1.5);
        float hot = mix(aFrom.w, aTo.w, m);

        // Relief et ligne de lecture
        float w = mix(uWave.x, uWave.y, m);
        float hill = sin(p.x * .7 + uTime * .5) * cos(p.z * .6 - uTime * .35) * 1.1 + sin(p.x * 1.7 - p.z * 1.2) * .35;
        float scan = exp(-pow((p.x - (mod(uTime * 3.2, 25.) - 12.5)) * 1.3, 2.));
        p.y += w * (hill + scan * .8);
        hot = max(hot, w * scan);

        p += .05 * vec3(sin(uTime * .9 + aSeed.x * 40.), cos(uTime * .8 + aSeed.y * 40.), sin(uTime + aSeed.z * 40.));
        p.y += uSpeed * (aSeed.z - .5) * 2.2;

        // Souris : les particules s'écartent en tournant. Clic : onde de choc.
        vec2 q = p.xy - uMouse.xy; float l = length(q) + .001;
        float f = smoothstep(2., 0., l);
        p.xy += (q / l) * f * .85 + vec2(-q.y, q.x) / l * f * .5; p.z += f * .9;
        q = p.xy - uShock.xy; l = length(q) + .001;
        float s = exp(-pow((l - uShock.z * 9.) * 1.5, 2.)) * max(0., 1. - uShock.z);
        p.xy += q / l * s * 1.8; p.z += s * 2.;

        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * mv;
        float tw = .65 + .35 * sin(uTime * 2. + aSeed.x * 50.);
        gl_PointSize = max(1.2, uSize * (.35 + aSeed.y * aSeed.y * 1.5) * (1. + (s + f) * .8) / -mv.z);
        vec3 c = mix(uCold, uCyan, clamp(.45 + p.x * .06 + p.y * .1 + aSeed.z * .3 - .15, 0., 1.));
        vCol = mix(c, uHot, hot) * (1. + s * 2.);
        vA = tw * smoothstep(-34., -14., mv.z) * (1. - .62 * sin(m * 3.14159) * min(1., uSwirl));
        // Les particules pâlissent derrière le texte
        float sx = gl_Position.x / gl_Position.w * uSide;
        vA *= mix(1., .16, smoothstep(.02, -.25, sx) * abs(uSide));
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vCol; varying float vA;
      void main() {
        float d = length(gl_PointCoord - .5);
        if (d > .5) discard;
        gl_FragColor = vec4(vCol, vA * pow(1. - d * 2., 1.6));
      }`,
  });
  const points = new Points(geo, mat);
  points.frustumCulled = false;

  return {
    points, u,
    go(name, { swirl = 1 } = {}) {
      // On fige l'état actuel comme nouveau départ, puis on vise la forme suivante.
      const mix = u.uMix.value;
      for (let i = 0; i < count; i++) {
        const d = seed[i * 3] * 0.45, t = Math.min(1, Math.max(0, (mix - d) / 0.55)), m = t * t * (3 - 2 * t);
        for (let k = i * 4; k < i * 4 + 4; k++) from[k] += (to[k] - from[k]) * m;
      }
      fill(name, to);
      geo.attributes.aFrom.needsUpdate = geo.attributes.aTo.needsUpdate = true;
      u.uWave.value.set(u.uWave.value.y * Math.min(1, mix) || 0, name === "map" ? 1 : 0);
      u.uSwirl.value = swirl;
      u.uMix.value = 0;
    },
  };
}

/** Trois orbites inclinées autour du logo. */
export function ring(k, a, R, o) {
  const x = Math.cos(a) * R, y = Math.sin(a) * R, t = [1.15, 1.35, 1.2][k], z = [0.5, -0.45, 0.05][k];
  const y2 = y * Math.cos(t), z2 = y * Math.sin(t);
  o.x = x * Math.cos(z) - y2 * Math.sin(z);
  o.y = x * Math.sin(z) + y2 * Math.cos(z);
  o.z = z2;
  return o;
}
