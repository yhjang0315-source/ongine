// Pixel 3D renderer: toon-lit scene -> low-res target -> depth/normal outline -> nearest upscale.
const T = THREE,
  S3 = Math.sin,
  rng = (s) => () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
// The world can also be folded from paper: the same shapes in few flat faces, at the full resolution of the screen. Chosen in the settings and read once, at the start.
const PAPER = stored('ongine-art') == 'paper';
document.documentElement.classList.toggle('paper', PAPER);
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
// hue-shifted shading: shadows go cooler, lights go warmer
const shade = (c, f) => {
  const a = typeof c == 'string' ? hex(c) : c,
    t = f < 1 ? [34, 42, 82] : [255, 246, 214],
    k = Math.min(1, Math.abs(1 - f));
  return a.map((v, i) => Math.round(v + (t[i] - v) * k));
};
const css = (a) => `rgb(${a})`;
const ramp = new T.DataTexture(new Uint8Array([70, 70, 150, 205, 255]), 5, 1, T.RedFormat);
ramp.minFilter = ramp.magFilter = PAPER ? T.LinearFilter : T.NearestFilter;
ramp.needsUpdate = true;
const glass = [],
  mats = {},
  waters = [];
// Rolling ground: in views with `roll` the land drops away from the middle of the view, so a horizon shows at the top. Strength, then sine and cosine of the camera pitch.
// Only what the camera sees is bent. Positions, walking and shadows stay on flat ground.
const ROLL = { value: new T.Vector3() };
T.ShaderLib.depth.vertexShader = T.ShaderLib.depth.vertexShader.replace(
  '#include <project_vertex>',
  T.ShaderChunk.project_vertex,
);
T.ShaderChunk.common += '\nuniform vec3 uRoll;';
T.ShaderChunk.project_vertex +=
  '\n{float g=mvPosition.y*uRoll.y-(mvPosition.z+150.)*uRoll.z,d=uRoll.x*g*g;gl_Position=projectionMatrix*(mvPosition-vec4(0.,d*uRoll.z,d*uRoll.y,0.));}';
T.Material.prototype.onBeforeCompile = function (s) {
  s.uniforms.uRoll = ROLL;
};
// Snow cover and wet ground for outdoor views, cut to the same 16-per-metre grid as the textures.
const ENV = { uSnow: { value: 0 }, uWet: { value: 0 }, uRoll: ROLL },
  airy = (m, pud = 0) => {
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, ENV, { uPud: { value: pud } });
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vW;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
varying vec3 vW;uniform float uSnow,uWet,uPud;float h1(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.55);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(vec3(i,1.)),h1(vec3(i+vec2(1,0),1.)),f.x),mix(h1(vec3(i+vec2(0,1),1.)),h1(vec3(i+vec2(1,1),1.)),f.x),f.y);}`,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
{float up=(vec4(normal,0.)*viewMatrix).y;vec3 g=floor(vW*${PAPER ? '4.' : '16.'}+.01);
${
  // paper: a fold line every half metre, each panel between the folds a shade lighter or darker as if creased, and a fine grain
  PAPER
    ? `{vec3 wn=abs((vec4(normal,0.)*viewMatrix).xyz),q=abs(fract(vW*2.+.5)-.5),e=smoothstep(vec3(0.),vec3(.014)+fwidth(vW)*1.5,q)+step(.5,wn);
float dg=abs(fract((vW.x+vW.y*.7+vW.z)*1.3+h1(floor(vW*2.+.01))*.5)-.5),cr=smoothstep(0.,.02+fwidth(vW.x+vW.z)*2.,dg);
diffuseColor.rgb*=(1.+(h1(floor(vW*2.+.01))-.5)*.2)*(1.+(step(.5,fract((vW.x+vW.y*.7+vW.z)*.65))-.5)*.07)*mix(.8,1.,clamp(min(min(e.x,e.y),e.z),0.,1.))*mix(.86,1.,cr)*(.95+.1*vn((vW.xz+vW.yy)*70.));}`
    : ''
}
if(uSnow>0.){float q=h1(g);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.86,.96)*(.95+.05*q),step(.42+.2*q,up)*step(q*.3+vn(g.xz*.07)*.7,uSnow));}
if(uWet>0.){diffuseColor.rgb*=mix(1.,.66,uWet*smoothstep(-.2,.6,up));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.5,.6),step(.97,up)*step(.66,vn(g.xz*.035))*uPud*uWet*.6);}}`,
        );
    };
    return m;
  };
// grass changes with the season: a multiplier on the painted green
const GRASS = {
    spring: [0.98, 1.13, 0.95],
    summer: [0.82, 1.1, 0.86],
    autumn: [1.5, 1.1, 0.74],
    winter: [1.42, 1.16, 1.75],
  },
  tint = (k, m) => k.startsWith('grass') && m.color.setRGB(...GRASS[AIR.season]);
// paper patterns: patches of slightly different tone, cut along crooked lines, and for built things the same planks, bricks and tiles in clean strips
const SHEET = {
  plain: [2, 0.03],
  paper: [2, 0.04],
  grass: [7, 0.07],
  dirt: [8, 0.06],
  stone: [6, 0.2],
  water: [6, 0.1],
};
function cut(kind, c, S, g) {
  const r = rng(S * 7 + kind.length * 31 + parseInt(c.slice(1), 16)),
    [n, d] = SHEET[kind],
    q = S / n,
    // corners of a crooked grid that meets itself at the edges
    P = Array.from({ length: n * n }, () => [(r() - 0.5) * 0.7, (r() - 0.5) * 0.7]),
    at = (i, j) => {
      const p = P[((i + n) % n) + ((j + n) % n) * n];
      return [(i + p[0]) * q, (j + p[1]) * q];
    };
  const tone = (p, t) => {
    g.fillStyle = g.strokeStyle = css(shade(c, t));
    g.beginPath();
    for (const [x, y] of p) g.lineTo(x, y);
    g.closePath();
    g.fill();
    g.stroke();
  };
  const T2 = Array.from({ length: n * n * 2 }, () => 1 + (r() - 0.5) * 2 * d);
  g.lineWidth = 0.6;
  for (let j = -1; j <= n; j++)
    for (let i = -1; i <= n; i++) {
      const k = (((i + n) % n) + ((j + n) % n) * n) * 2,
        [a, b, e, f] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
      if (kind == 'stone') {
        tone([a, b, e, f], T2[k]);
        g.strokeStyle = css(shade(c, 0.72));
        g.lineWidth = 1;
        g.stroke();
        g.lineWidth = 0.6;
      } else if (k % 4) {
        tone([a, b, f], T2[k]);
        tone([b, e, f], T2[k + 1]);
      } else {
        tone([a, b, e], T2[k]);
        tone([a, e, f], T2[k + 1]);
      }
    }
}
function paint(kind, c, c2, S, g) {
  if (PAPER && SHEET[kind]) return cut(kind, c, S, g);
  const r = rng(S * 7 + kind.length * 31 + parseInt(c.slice(1), 16)),
    I = new ImageData(S, S),
    D = new Uint32Array(I.data.buffer);
  let ink = 0;
  // written straight into the dots: thousands of one-dot fillRect calls took a quarter of the loading time. A colour given as text keeps the last one.
  const P = (x, y, w, h, k) => {
    if (typeof k != 'string') {
      const [a, b, d] = typeof k == 'number' ? shade(c, k) : k;
      ink = ((255 << 24) | (d << 16) | (b << 8) | a) >>> 0;
    }
    for (let j = Math.max(0, y); j < y + h && j < S; j++)
      for (let i = Math.max(0, x); i < x + w && i < S; i++) D[i + j * S] = ink;
  };
  P(0, 0, S, S, 1);
  const spk = (n, lo, hi) => {
    if (PAPER) return;
    for (let i = 0; i < n; i++) P((r() * S) | 0, (r() * S) | 0, 1, 1, r() < 0.5 ? lo : hi);
  };
  if (kind == 'plain') spk(S * S * 0.05, 0.95, 1.07);
  if (kind == 'plank') {
    for (let y = 0; y < S; y += 4) {
      const t = 0.94 + r() * 0.12;
      P(0, y, S, 4, t);
      P(0, y + 3, S, 1, t * 0.8);
      for (let i = 0; i < 5; i++) P((r() * S) | 0, y + ((r() * 3) | 0), (2 + r() * 6) | 0, 1, t * 0.93);
      P((r() * S) | 0, y, 1, 3, t * 0.8);
    }
  }
  if (kind == 'floor') {
    for (let y = 0; y < S; y += 4) {
      const o = (r() * 16) | 0;
      for (let x = -16; x < S; x += 16) {
        const t = 0.93 + r() * 0.13;
        P(x + o, y, 16, 4, t);
        P(x + o, y + 3, 16, 1, t * 0.87);
        P(x + o, y, 1, 3, t * 0.87);
        for (let i = 0; i < 2; i++) P(x + o + 3 + ((r() * 8) | 0), y + ((r() * 3) | 0), 3, 1, t * 0.95);
      }
    }
  }
  if (kind == 'tile') {
    for (let y = 0; y < S; y += 8)
      for (let x = 0; x < S; x += 8) {
        const t = 0.96 + r() * 0.08;
        P(x, y, 8, 8, t);
        P(x, y, 8, 1, 1.22);
        P(x, y, 1, 8, 1.22);
        P(x + 6, y + 6, 1, 1, 0.9);
      }
  }
  if (kind == 'paper') {
    spk(S * S * 0.04, 0.97, 1.1);
    for (let y = 4; y < S; y += 16)
      for (let x = 4 + (y % 32 > 8 ? 8 : 0); x < S; x += 16) {
        P(x, y, 2, 1, 0.9);
        P(x, y + 1, 1, 1, 0.93);
      }
  }
  if (kind == 'brick') {
    for (let y = 0; y < S; y += 4)
      for (let x = -8; x < S; x += 8) {
        const t = 0.9 + r() * 0.2,
          o = y % 8 ? 4 : 0;
        P(x + o, y, 8, 4, t);
        P(x + o, y + 3, 8, 1, 0.7);
        P(x + o + 7, y, 1, 4, 0.7);
      }
  }
  if (kind == 'stone') {
    const p = [];
    for (let i = 0; i < (S * S) / 30; i++) p.push([r() * S, r() * S, 0.82 + r() * 0.36]);
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        let a = 1e9,
          b = 1e9,
          k = 0;
        for (const q of p) {
          let dx = Math.abs(q[0] - x),
            dy = Math.abs(q[1] - y);
          dx = Math.min(dx, S - dx);
          if (dx * dx >= b) continue;
          dy = Math.min(dy, S - dy) * 1.35;
          const d = dx * dx + dy * dy;
          if (d < a) {
            b = a;
            a = d;
            k = q[2];
          } else if (d < b) b = d;
        }
        P(x, y, 1, 1, Math.sqrt(b) - Math.sqrt(a) < 1 ? 0.58 : k);
      }
  }
  if (PAPER && kind == 'roof') {
    // pleats, like a folded fan
    for (let x = 0; x < S; x += 16) {
      P(x, 0, 8, S, 1.1);
      P(x + 8, 0, 8, S, 0.84);
    }
    for (let y = 31; y < S; y += 32) P(0, y, S, 1, 0.7);
  } else if (kind == 'roof') {
    for (let x = 0; x < S; x += 8) {
      P(x, 0, 5, S, 1);
      P(x + 1, 0, 2, S, 1.18);
      P(x + 4, 0, 1, S, 0.82);
      P(x + 5, 0, 3, S, 0.68);
      P(x + 6, 0, 1, S, 0.6);
    }
    for (let y = 0; y < S; y += 8)
      for (let x = 0; x < S; x += 8) {
        P(x, y + 7, 5, 1, 0.66);
        P(x + 5, y + 3, 3, 1, 0.52);
        if (r() < 0.25) P(x, y, 4, 7, r() < 0.5 ? 0.92 : 1.08);
      }
  }
  if (kind == 'grass') {
    for (let i = 0; i < (S * S) / 90; i++) {
      const x = r() * S,
        y = r() * S,
        t = r() < 0.5 ? 0.93 : 1.07;
      for (let k = 0; k < 14; k++) P((x + r() * 8 - 4) | 0, (y + r() * 6 - 3) | 0, 2, 1, t);
    }
    for (let i = 0; i < (S * S) / 40; i++) {
      const x = (r() * S) | 0,
        y = (r() * S) | 0;
      P(x, y, 1, 2, 0.86);
      P(x + 1, y + 1, 1, 1, 1.14);
    }
  }
  if (kind == 'dirt') {
    spk(S * S * 0.1, 0.93, 1.1);
    for (let i = 0; i < (S * S) / 70; i++) {
      const x = (r() * S) | 0,
        y = (r() * S) | 0;
      P(x, y, 2, 1, 1.22);
      P(x, y + 1, 2, 1, 0.84);
    }
  }
  if (kind == 'cloth') {
    for (let y = 0; y < S; y += 8)
      for (let x = 0; x < S; x += 8) {
        if ((x + y) % 16) P(x, y, 8, 8, c2 || 1.14);
      }
    spk(S * S * 0.05, 0.95, 1.06);
  }
  if (kind == 'stripe') {
    for (let y = 0; y < S; y += 8) P(0, y, S, 3, c2 || 1.2);
    spk(S * S * 0.04, 0.95, 1.06);
  }
  if (kind == 'goods') {
    for (let y = 0; y < S; y += 6)
      for (let x = 0; x < S; ) {
        const w = 2 + ((r() * 4) | 0);
        const k = ['#d9532c', '#e8b53a', '#3f8a86', '#f2ead2', '#5f86b5', '#86a857', '#c97b8d'][(r() * 7) | 0];
        P(x, y, w, 6, shade(k, 0.55));
        P(x, y + 1 + ((r() * 2) | 0), w - 1, 5, hex(k));
        P(x, y + 3, w - 1, 1, shade(k, 1.4));
        x += w;
      }
  }
  if (kind == 'books') {
    for (let y = 0; y < S; y += 8)
      for (let x = 0; x < S; ) {
        const w = 1 + ((r() * 3) | 0),
          k = ['#8f3d2e', '#2f5d6b', '#c9a24b', '#4d6b3c', '#e4d9bd', '#6b4a6e'][(r() * 6) | 0];
        P(x, y, w, 8, shade(k, 0.6));
        P(x, y + ((r() * 3) | 0), w, 8, hex(k));
        x += w;
      }
    P(0, 0, 0, 0, 1);
    for (let y = 7; y < S; y += 8) P(0, y, S, 1, [92, 60, 40]);
  }
  if (kind == 'lattice') {
    for (let y = 0; y < S; y += 4) P(0, y, S, 1, hex(c2));
    for (let x = 0; x < S; x += 4) P(x, 0, 1, S, hex(c2));
  }
  if (kind == 'water') {
    for (let i = 0; i < S / 2; i++) {
      const x = (r() * S) | 0,
        y = (r() * S) | 0,
        w = (3 + r() * 9) | 0;
      P(x, y, w, 1, r() < 0.5 ? 1.3 : 0.9);
      P(x + 2, y + 1, w - 2, 1, 1.12);
    }
  }
  if (kind == 'pane') {
    D.fill(0);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if ((x + y) % 16 < 2 || (x + y) % 16 == 4) P(x, y, 1, 1, 1);
  }
  if (kind == 'bars') {
    D.fill(0);
    for (let x = 0; x < S; x += 4) P(x, 0, 1, S, 1);
  }
  g.putImageData(I, 0, 0);
}
// things the player has drawn on: 'mine:bed:plain:#f4e6cb' shows G.craft.bed, or the plain look until something is drawn
const drawn = [];
function redraw() {
  for (const f of drawn) f();
}
function mat(key) {
  if (mats[key]) return mats[key];
  const [kind, c, c2, c3] = key.split(':');
  if (kind == 'glow') {
    const m = new T.MeshBasicMaterial({ color: c });
    glass.push(m);
    m.night = c;
    return (mats[key] = m);
  }
  if (kind == 'lit') return (mats[key] = new T.MeshBasicMaterial({ color: c }));
  const S = /grass|dirt|water|stone/.test(kind) ? 64 : 32,
    cv = document.createElement('canvas');
  const own = kind == 'mine',
    fine = PAPER && SHEET[kind] && !own ? 6 : 1,
    g = cv.getContext('2d'),
    put = () => {
      const s = own && G.craft[c];
      if (s)
        for (let i = 0; i < S * S; i++) {
          g.fillStyle = dotOf(s, i % S, (i / S) | 0);
          g.fillRect(i % S, (i / S) | 0, 1, 1);
        }
      else paint(own ? c2 : kind, own ? c3 : c, c2, S, g);
    };
  cv.width = cv.height = S * fine;
  g.scale(fine, fine);
  put();
  const t = new T.CanvasTexture(cv);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = fine > 1 ? T.LinearFilter : T.NearestFilter;
  t.minFilter = PAPER ? T.LinearMipmapLinearFilter : T.NearestMipmapLinearFilter;
  if (PAPER) t.anisotropy = 4;
  t.colorSpace = T.SRGBColorSpace;
  t.repeat.set(16 / S, 16 / S);
  // ice looks like water but carries
  if (kind == 'water' && c3 != 'ice') waters.push(t);
  if (own)
    drawn.push(() => {
      put();
      t.needsUpdate = true;
    });
  const M = new T.MeshToonMaterial({
    map: t,
    gradientMap: ramp,
    alphaTest: /bars|pane/.test(kind) ? 0.5 : 0,
    side: /bars|pane/.test(kind) ? T.DoubleSide : T.FrontSide,
  });
  tint(key, M);
  return (mats[key] = kind == 'water' ? M : airy(M, /tile|plain|stone|brick/.test(kind) ? 1 : 0));
}
class Kit {
  constructor() {
    this.b = new Map();
    this.o = [0, 0, 0];
    this.r = 0;
    this.W = 0;
    this.D = 0;
    this.g = new T.Group();
  }
  at(x, y, z, r = 0, W = 0, D = 0) {
    this.o = [x, y, z];
    this.r = r;
    this.W = W;
    this.D = D;
    return this;
  }
  quad(v, n, uv, tex) {
    // long faces are cut every 2 m so that they can follow the rolling ground
    const far = (a, b) => Math.hypot(v[a][0] - v[b][0], v[a][2] - v[b][2]),
      A = Math.ceil(Math.max(far(0, 1), far(3, 2)) / 2 - 0.01),
      B = Math.ceil(Math.max(far(1, 2), far(0, 3)) / 2 - 0.01);
    if (A > 1 || B > 1) {
      const a = Math.max(1, A),
        c = Math.max(1, B),
        mix = (p, s, t) =>
          p[0].map((_, i) => (p[0][i] * (1 - s) + p[1][i] * s) * (1 - t) + (p[3][i] * (1 - s) + p[2][i] * s) * t);
      for (let i = 0; i < a; i++)
        for (let j = 0; j < c; j++) {
          const q = [
            [i, j],
            [i + 1, j],
            [i + 1, j + 1],
            [i, j + 1],
          ].map(([s, t]) => [s / a, t / c]);
          this.face(
            q.map(([s, t]) => mix(v, s, t)),
            n,
            q.map(([s, t]) => mix(uv, s, t)),
            tex,
          );
        }
    } else this.face(v, n, uv, tex);
  }
  face(v, n, uv, tex) {
    let b = this.b.get(tex);
    if (!b) this.b.set(tex, (b = { p: [], n: [], u: [] }));
    for (const i of [0, 1, 2, 0, 2, 3]) {
      b.p.push(...v[i]);
      b.n.push(...n);
      b.u.push(...uv[i]);
    }
  }
  // metres, in the current footprint's local space, rotated in quarter turns
  box(x, y, z, w, h, d, tex, top) {
    const { W, D, r } = this;
    if (r == 1) [x, z, w, d] = [z, W - x - w, d, w];
    if (r == 2) [x, z] = [W - x - w, D - z - d];
    if (r == 3) [x, z, w, d] = [D - z - d, x, d, w];
    x += this.o[0];
    y += this.o[1];
    z += this.o[2];
    const X = x + w,
      Y = y + h,
      Z = z + d,
      q = (v, n, f, t = tex) => this.quad(v, n, v.map(f), t);
    q(
      [
        [x, Y, Z],
        [X, Y, Z],
        [X, Y, z],
        [x, Y, z],
      ],
      [0, 1, 0],
      /^mine:(bed|mat):/.test(tex) ? (p) => [(p[0] - x) / w, (Z - p[2]) / d] : (p) => [p[0], -p[2]],
      top || tex,
    );
    q(
      [
        [x, y, Z],
        [X, y, Z],
        [X, Y, Z],
        [x, Y, Z],
      ],
      [0, 0, 1],
      (p) => [p[0], p[1]],
    );
    q(
      [
        [X, y, Z],
        [X, y, z],
        [X, Y, z],
        [X, Y, Z],
      ],
      [1, 0, 0],
      (p) => [-p[2], p[1]],
    );
    q(
      [
        [x, y, z],
        [x, y, Z],
        [x, Y, Z],
        [x, Y, z],
      ],
      [-1, 0, 0],
      (p) => [p[2], p[1]],
    );
    q(
      [
        [X, y, z],
        [x, y, z],
        [x, Y, z],
        [X, Y, z],
      ],
      [0, 0, -1],
      (p) => [-p[0], p[1]],
    );
    return this;
  }
  // gable roof, ridge along x (ax='x') or z
  gable(x, y, z, w, d, ax, rise, roof, wall, ov = 0.5) {
    const f = (a, h, b) => (ax == 'x' ? [a, h, b] : [b, h, a]);
    let [a0, a1, b0, b1] = ax == 'x' ? [x, x + w, z, z + d] : [z, z + d, x, x + w];
    const m = (b0 + b1) / 2,
      half = m - b0,
      sl = rise / half,
      L = Math.hypot(half + ov, (half + ov) * sl),
      th = 0.22;
    const tri = (a, s) => {
      const v = [f(a, y, b0), f(a, y, b1), f(a, y + rise, m)],
        o = (ax == 'x') == s > 0 ? [1, 0, 2] : [0, 1, 2],
        V = o.map((i) => v[i]);
      const n = ax == 'x' ? [s, 0, 0] : [0, 0, s];
      this.quad(
        [V[0], V[1], V[2], V[2]],
        n,
        [V[0], V[1], V[2], V[2]].map((p) => [ax == 'x' ? p[2] : p[0], p[1]]),
        wall,
      );
    };
    tri(a0, -1);
    tri(a1, 1);
    for (const s of [-1, 1]) {
      const e = m + s * (half + ov),
        ye = y - ov * sl,
        A0 = a0 - ov,
        A1 = a1 + ov,
        n0 = Math.hypot(1, sl),
        n = ax == 'x' ? [0, 1 / n0, (s * sl) / n0] : [(s * sl) / n0, 1 / n0, 0];
      const p = [f(A0, ye + th, e), f(A1, ye + th, e), f(A1, y + rise + th, m), f(A0, y + rise + th, m)],
        uv = [
          [A0, 0],
          [A1, 0],
          [A1, L],
          [A0, L],
        ],
        fl = (ax == 'x') == s > 0;
      const R = (v, u, nn, t) => (fl ? this.quad(v, nn, u, t) : this.quad([...v].reverse(), nn, [...u].reverse(), t));
      R(p, uv, n, roof);
      const lo = [f(A0, ye, e), f(A1, ye, e), f(A1, y + rise, m), f(A0, y + rise, m)],
        dk = 'plank:#6b4a34';
      R(
        [lo[0], lo[1], p[1], p[0]],
        [
          [A0, 0],
          [A1, 0],
          [A1, th],
          [A0, th],
        ],
        ax == 'x' ? [0, 0, s] : [s, 0, 0],
        dk,
      );
      for (const [i, j, sg] of [
        [1, 2, 1],
        [0, 3, -1],
      ]) {
        const v = [lo[i], lo[j], p[j], p[i]],
          u = [
            [0, 0],
            [L, 0],
            [L, th],
            [0, th],
          ],
          nn = ax == 'x' ? [sg, 0, 0] : [0, 0, sg];
        fl == sg > 0 ? this.quad(v, nn, u, dk) : this.quad([...v].reverse(), nn, [...u].reverse(), dk);
      }
    }
    const o = this.o,
      r = this.r;
    this.o = [0, 0, 0];
    this.r = 0;
    const R0 = f(a0 - ov, y + rise + 0.1, m - 0.16),
      R1 = f(a1 + ov, 0, m + 0.16);
    this.box(
      R0[0],
      R0[1],
      R0[2],
      R1[0] - R0[0],
      0.26,
      R1[2] - R0[2],
      'plain:' + css2(shade(roof.match(/#\w+/)[0], 0.78)),
    );
    this.o = o;
    this.r = r;
    return this;
  }
  add(m, x, y, z, ry = 0, s = 1) {
    m.position.set(x, y, z);
    m.rotation.y = ry;
    m.scale.multiplyScalar(s);
    this.g.add(m);
    return m;
  }
  done() {
    for (const [k, b] of this.b) {
      const G = new T.BufferGeometry();
      G.setAttribute('position', new T.Float32BufferAttribute(b.p, 3));
      G.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3));
      G.setAttribute('uv', new T.Float32BufferAttribute(b.u, 2));
      const m = new T.Mesh(G, mat(k));
      m.castShadow = !/^(glow|lit|water|grass)/.test(k);
      m.receiveShadow = true;
      this.g.add(m);
    }
    this.b.clear();
    return this.g;
  }
}
const css2 = (a) => '#' + a.map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
// signed-distance shape -> voxel mesh with smooth normals. Units are voxels; `per` voxels make a metre.
const voxMat = new T.MeshToonMaterial({ vertexColors: true, gradientMap: ramp });
const LIN = Array.from({ length: 256 }, (_, i) => new T.Color().setRGB(i / 255, 0, 0, T.SRGBColorSpace).r),
  RGB = {};
// The four corners of each face of a voxel, as x,y,z offsets.
const FACE = [
  [1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 1, 1],
  [0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 1, 0],
  [0, 1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 0],
  [0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1],
  [0, 0, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1],
  [1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0],
];
// the same shape folded from paper: the surface on a coarse grid (one corner per cell the surface passes, pulled onto it), each face flat and of one colour
function fold(sdf, col, lo, hi, per, seed) {
  const h3 = (n) => {
      const x = Math.sin(n * 12.9898) * 43758.5453;
      return x - Math.floor(x);
    },
    r = rng(seed),
    size = hi.map((v, i) => v - lo[i]),
    s = Math.max(1, Math.min(2.2, Math.min(...size) / 5)),
    n = size.map((v) => Math.ceil(v / s) + 3),
    o = lo.map((v, i) => v - (n[i] * s - size[i]) / 2),
    [nx, ny, nz] = n,
    id = (x, y, z) => x + nx * (y + ny * z),
    D = new Float32Array(nx * ny * nz),
    V = new Map();
  for (let z = 0, i = 0; z < nz; z++)
    for (let y = 0; y < ny; y++)
      for (let x = 0; x < nx; x++, i++) D[i] = sdf(o[0] + x * s, o[1] + y * s, o[2] + z * s) - 0.25; // a little thicker, so that twigs and tails hold on the coarse grid
  const E = [];
  for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) E.push([a, a | b]);
  // the corner of a cell: the middle of where its edges cross the surface
  const corner = (x, y, z) => {
    const k = id(x, y, z);
    if (V.has(k)) return V.get(k);
    const p = [0, 0, 0];
    let m = 0;
    for (const [a, b] of E) {
      const A = [x + (a & 1), y + ((a >> 1) & 1), z + (a >> 2)],
        B = [x + (b & 1), y + ((b >> 1) & 1), z + (b >> 2)],
        u = D[id(...A)],
        w = D[id(...B)];
      if (u < 0 == w < 0) continue;
      const t = u / (u - w);
      for (let i = 0; i < 3; i++) p[i] += A[i] + (B[i] - A[i]) * t;
      m++;
    }
    // crumpled: every corner is pushed a little off its place, so no two faces lie in one plane and the folds stand up sharp
    const q = p.map((v, i) => o[i] + (v / m) * s + (h3(k * 3 + i + seed * 7.13) - 0.5) * s * 0.62);
    V.set(k, q);
    return q;
  };
  const P = [],
    N = [],
    C = [];
  const G3 = (p, e = 0.6) => {
    const g = [0, 1, 2].map((i) => {
        const a = [...p],
          b = [...p];
        a[i] += e;
        b[i] -= e;
        return sdf(...a) - sdf(...b);
      }),
      l = Math.hypot(...g) || 1;
    return g.map((v) => v / l);
  };
  const mid = (t) => [0, 1, 2].map((i) => (t[0][i] + t[1][i] + t[2][i]) / 3);
  const look = (t) => {
    const m = mid(t),
      g = G3(m),
      // just under the skin, where the pattern of the voxel version is read too
      d = sdf(...m) + 0.5;
    return col(...m.map((v, i) => v - g[i] * d), g, r);
  };
  const put = (t, n, c) => {
    const raw = c[0] == '!',
      w = (RGB[c] ||= hex(raw ? c.slice(1) : c)),
      // each face a shade of its own, as paper catches the light differently on every fold; eyes and other marks keep theirs
      k = raw ? 1 : 0.86 + 0.24 * h3(t[0][0] * 3.1 + t[1][1] * 5.7 + t[2][2] * 7.3 + seed);
    for (const p of t) {
      P.push(p[0] / per, p[1] / per, p[2] / per);
      N.push(...n);
      C.push(...w.map((u) => Math.min(1, LIN[u] * k)));
    }
  };
  // faces that carry a pattern, such as eyes, are cut finer but stay flat
  const tri = (t, n, deep) => {
    const c = look(t);
    if (deep && (c[0] == '!' || t.some((p) => look([p, p, p]) != c))) {
      const [a, b, e] = t,
        h = (p, q) => p.map((v, i) => (v + q[i]) / 2),
        [x, y, z] = [h(a, b), h(b, e), h(e, a)];
      for (const u of [
        [a, x, z],
        [x, b, y],
        [z, y, e],
        [x, y, z],
      ])
        tri(u, n, deep - 1);
    } else put(t, n, c);
  };
  const face = (t) => {
    const [a, b, e] = t,
      u = b.map((v, i) => v - a[i]),
      w = e.map((v, i) => v - a[i]),
      n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]],
      l = Math.hypot(...n);
    if (l < 1e-6) return;
    tri(
      t,
      n.map((v) => v / l),
      s > 2 ? 3 : 2,
    );
  };
  const step = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];
  for (let z = 1; z < nz - 1; z++)
    for (let y = 1; y < ny - 1; y++)
      for (let x = 1; x < nx - 1; x++) {
        const u = D[id(x, y, z)] < 0;
        for (let a = 0; a < 3; a++) {
          const d = step[a];
          if (u == D[id(x + d[0], y + d[1], z + d[2])] < 0) continue;
          const e = step[(a + 1) % 3],
            f = step[(a + 2) % 3],
            q = [
              [1, 1],
              [0, 1],
              [0, 0],
              [1, 0],
            ].map(([i, j]) => corner(x - e[0] * i - f[0] * j, y - e[1] * i - f[1] * j, z - e[2] * i - f[2] * j));
          if (!u) q.reverse();
          face([q[0], q[1], q[2]]);
          face([q[0], q[2], q[3]]);
        }
      }
  const G = new T.BufferGeometry();
  G.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  G.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  G.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  G.setIndex([...Array(P.length / 3).keys()]);
  const m = new T.Mesh(G, voxMat);
  m.castShadow = m.receiveShadow = true;
  return m;
}
function vox(sdf, col, lo, hi, per, seed = 1) {
  if (PAPER) return fold(sdf, col, lo, hi, per, seed);
  const r = rng(seed),
    [X0, Y0, Z0] = lo,
    nx = hi[0] - X0,
    ny = hi[1] - Y0,
    nz = hi[2] - Z0,
    sz = nx * ny,
    f = new Uint8Array(sz * nz),
    at = (x, y, z) => sdf(x + X0 + 0.5, y + Y0 + 0.5, z + Z0 + 0.5);
  // in large shapes, blocks of four that lie clear of the surface are settled by one sample
  const far = f.length < 1e4 ? 99 : 5;
  for (let Z = 0; Z < nz; Z += 4)
    for (let Y = 0; Y < ny; Y += 4)
      for (let X = 0; X < nx; X += 4) {
        const c = far < 99 ? at(X + 1.5, Y + 1.5, Z + 1.5) : 0;
        if (c > far) continue;
        for (let z = Z; z < Z + 4 && z < nz; z++)
          for (let y = Y; y < Y + 4 && y < ny; y++)
            for (let x = X; x < X + 4 && x < nx; x++) f[x + nx * y + sz * z] = c < -far || at(x, y, z) < 0;
      }
  const bare = (i, x, y, z) =>
    (x == nx - 1 || !f[i + 1] ? 1 : 0) |
    (!x || !f[i - 1] ? 2 : 0) |
    (y == ny - 1 || !f[i + nx] ? 4 : 0) |
    (!y || !f[i - nx] ? 8 : 0) |
    (z == nz - 1 || !f[i + sz] ? 16 : 0) |
    (!z || !f[i - sz] ? 32 : 0);
  let n = 0;
  for (let i = 0, z = 0; z < nz; z++)
    for (let y = 0; y < ny; y++)
      for (let x = 0; x < nx; x++, i++) if (f[i]) for (let b = bare(i, x, y, z); b; b &= b - 1) n++;
  const p = new Float32Array(n * 12),
    N = new Float32Array(n * 12),
    C = new Float32Array(n * 12),
    I = new (n * 4 > 65535 ? Uint32Array : Uint16Array)(n * 6),
    e = 1.2;
  let v = 0,
    q = 0;
  for (let i = 0, z = 0; z < nz; z++)
    for (let y = 0; y < ny; y++)
      for (let x = 0; x < nx; x++, i++) {
        const b = f[i] && bare(i, x, y, z);
        if (!b) continue;
        let a = at(x + e, y, z) - at(x - e, y, z),
          c = at(x, y + e, z) - at(x, y - e, z),
          d = at(x, y, z + e) - at(x, y, z - e);
        const l = Math.hypot(a, c, d) || 1;
        a /= l;
        c /= l;
        d /= l;
        const h = col(x + X0 + 0.5, y + Y0 + 0.5, z + Z0 + 0.5, [a, c, d], r),
          raw = h[0] == '!',
          w = (RGB[h] ||= hex(raw ? h.slice(1) : h)),
          s = raw ? 1 : 0.965 + r() * 0.07,
          k = Math.abs(1 - s),
          t = s < 1 ? [34, 42, 82] : [255, 246, 214],
          g = w.map((u, j) => LIN[raw ? u : Math.round(u + (t[j] - u) * k)]);
        for (let s = 0; s < 6; s++)
          if ((b >> s) & 1) {
            const F = FACE[s],
              o = v / 3;
            for (let j = 0; j < 12; j += 3, v += 3) {
              p[v] = (x + X0 + F[j]) / per;
              p[v + 1] = (y + Y0 + F[j + 1]) / per;
              p[v + 2] = (z + Z0 + F[j + 2]) / per;
              N[v] = a;
              N[v + 1] = c;
              N[v + 2] = d;
              C.set(g, v);
            }
            I[q++] = o;
            I[q++] = o + 1;
            I[q++] = o + 2;
            I[q++] = o;
            I[q++] = o + 2;
            I[q++] = o + 3;
          }
      }
  const G = new T.BufferGeometry();
  G.setAttribute('position', new T.BufferAttribute(p, 3));
  G.setAttribute('normal', new T.BufferAttribute(N, 3));
  G.setAttribute('color', new T.BufferAttribute(C, 3));
  G.setIndex(new T.BufferAttribute(I, 1));
  const m = new T.Mesh(G, voxMat);
  m.castShadow = m.receiveShadow = true;
  return m;
}
const ell = (x, y, z, cx, cy, cz, a, b, c) => {
  const X = (x - cx) / a,
    Y = (y - cy) / b,
    Z = (z - cz) / c;
  return (Math.sqrt(X * X + Y * Y + Z * Z) - 1) * Math.min(a, b, c);
};
const cap = (x, y, z, a, b, r0, r1 = r0) => {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    dz = b[2] - a[2],
    X = x - a[0],
    Y = y - a[1],
    Z = z - a[2],
    t = Math.max(0, Math.min(1, (X * dx + Y * dy + Z * dz) / (dx * dx + dy * dy + dz * dz))),
    p = X - dx * t,
    q = Y - dy * t,
    s = Z - dz * t;
  return Math.sqrt(p * p + q * q + s * s) - (r0 + (r1 - r0) * t);
};
const smin = (a, b, k) => {
  const h = Math.max(0, k - Math.abs(a - b)) / k;
  return Math.min(a, b) - (h * h * k) / 4;
};
const noise = (x, y, z) => S3(x * 1.7 + y * 0.6) * S3(y * 1.3 + z * 0.9) * S3(z * 1.5 + x * 0.8);

const gl = new T.WebGLRenderer({ alpha: true, antialias: false });
gl.shadowMap.enabled = true;
gl.shadowMap.type = PAPER ? T.PCFSoftShadowMap : T.BasicShadowMap;
gl.setClearColor(0, 0);
const MAXW = PAPER ? 2048 : 1600,
  MAXH = PAPER ? 1536 : 1200;
// asking the graphics driver for error texts makes every new material wait
gl.debug.checkShaderErrors = false;
gl.setSize(640, 480, false);
// The drawing surface is only as big as the pictures made lately: each picture is copied out of it, and copying a big one for a small picture is slow.
let mostW = 0,
  mostH = 0,
  shown = 0;
const roomFor = (w, h) => {
  const c = gl.domElement;
  mostW = Math.max(mostW, w);
  mostH = Math.max(mostH, h);
  if (c.width < w || c.height < h) gl.setSize(Math.max(c.width, w), Math.max(c.height, h), false);
  else if (++shown > 90) {
    if (mostW * mostH * 1.5 < c.width * c.height) gl.setSize(mostW, mostH, false);
    mostW = mostH = shown = 0;
  }
};
const post = new T.ShaderMaterial({
  transparent: false,
  depthTest: false,
  depthWrite: false,
  uniforms: {
    tC: { value: null },
    tN: { value: null },
    tD: { value: null },
    px: { value: new T.Vector2() },
    bent: { value: 0 },
    rng: { value: 1 },
    th: { value: 0.2 },
    line: { value: 1 },
    foc: { value: 0 },
    fog: { value: new T.Vector2() },
    fogc: { value: new T.Vector3() },
    eye: { value: new T.Vector4() },
  },
  vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `varying vec2 v;uniform sampler2D tC,tN,tD;uniform vec2 px;uniform float rng,th,line,foc,bent;uniform vec2 fog;uniform vec3 fogc;uniform vec4 eye;
// eye: near, far, and where the distance begins and ends to fade; 0 for the view from above, which has no vanishing point
float far(float z){return eye.x>0.?eye.x*eye.y/(eye.y-z*(eye.y-eye.x)):z*rng;}
void main(){vec4 c=texture2D(tC,v);float z=texture2D(tD,v).r,d=far(z),J=d*d*(eye.y-eye.x)/max(eye.x*eye.y,.001),L=eye.x>0.?max(.05,d*.014):th;vec3 n=texture2D(tN,v).xyz*2.-1.;float e=0.,h=0.;
for(int i=0;i<4;i++){vec2 o=i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1);float y=texture2D(tD,v+o*px).r,q=far(y);vec3 m=texture2D(tN,v+o*px).xyz*2.-1.;
if(q-d>L&&(eye.x>0.?(y+texture2D(tD,v-o*px).r-2.*z)*J>L:bent<.5||q+far(texture2D(tD,v-o*px).r)-2.*d>L))e=1.;if(abs(q-d)<(eye.x>0.?L*4.:th)&&dot(n,m)<.75&&n.y>m.y+.2)h=1.;}
vec3 k=c.rgb/max(c.a,.001);if(foc>0.&&d>foc&&c.a>.5){float R=min(5.,(d-foc)*3.),w=1.;for(int i=0;i<16;i++){float t=float(i)*2.4;vec2 o=vec2(cos(t),sin(t))*sqrt(float(i)+.5)/4.*R;float q=texture2D(tD,v+o*px).r*rng;if(q>foc){k+=texture2D(tC,v+o*px).rgb;w+=1.;}}k/=w;e=0.;h=0.;}${PAPER ? 'k=mix(k,vec3(.93,.86,.74)*(.35+.65*dot(k,vec3(.4))),e*line*.6);k=mix(k,k*1.12+.02,h*(1.-e)*line);' : 'k=mix(k,k*vec3(.2,.17,.26),e*line*.82);k*=1.+h*(1.-e)*.28*line;'}
k=mix(k*12.92,1.055*pow(max(k,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,k));if(fog.x>0.||eye.x>0.){float f=eye.x>0.?clamp((d-eye.z)/(eye.w-eye.z),0.,1.):fog.x*clamp((d-149.)/fog.y*.5+.5,0.,1.);k=mix(k,fogc,floor(f*9.+fract(dot(floor(v/px),vec2(.5,.25))))/9.);}${PAPER ? 'vec2 g=floor(v/px/1.5);k*=.985+.03*fract(sin(dot(g,vec2(12.99,78.23)))*43758.55);float a=c.a;' : 'float a=step(.5,c.a);'}gl_FragColor=vec4(clamp(k,0.,1.)*a,a);}`,
});
const ps = new T.Scene(),
  pc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
ps.add(new T.Mesh(new T.PlaneGeometry(2, 2), post));
const nm = new T.MeshNormalMaterial();
// how clouds dim the sun and lift the shade
const DIM = { clear: [1, 1], cloud: [0.58, 1.12], rain: [0.4, 1.02], snow: [0.66, 1.2], fog: [0.5, 1.2] };
const MOOD = {
  day: { sky: '#bfe0e2', sun: '#fff0d0', si: 2.35, amb: '#c6d6ea', ai: 1.7, glass: '#7fa9b8', dir: [-0.55, 1, 0.62] },
  dusk: {
    sky: '#f0a987',
    sun: '#ffb27a',
    si: 2.6,
    amb: '#a79ad0',
    ai: 1.15,
    glass: '#ffd98a',
    dir: [-0.95, 0.62, 0.5],
  },
  night: { sky: '#28375c', sun: '#8fa8e6', si: 0.95, amb: '#5f74b8', ai: 0.95, glass: '#ffd27a', dir: [-0.5, 1, 0.75] },
};
// phones get smaller shadow maps
const SMALL = matchMedia('(pointer:coarse)').matches;
// a device that cannot keep up gets bigger dots: 1 is the full picture. shortcut: never goes back before the next start, add that if dots grow on good machines
const PACE = {
  k: 1,
  n: 0,
  ms: 0,
  // ms: from one picture to the next while the view is moving. True when the size has changed.
  took(ms) {
    if (ms > 400) return false;
    this.ms += ms;
    if (++this.n < 60) return false;
    const slow = this.ms / this.n > 42 && this.k < 1.7;
    this.n = this.ms = 0;
    if (slow) this.k *= 4 / 3;
    return slow;
  },
};
// where the distance begins and ends to fade into the sky when looking along the ground
const FADE = { clear: [34, 78], cloud: [30, 70], rain: [14, 48], snow: [12, 42], fog: [3, 24] };
class View {
  constructor(cv, scene, o = {}) {
    Object.assign(
      this,
      { cv, scene, px: 2, ppm: 32, pitch: 30, yaw: 45, t: [0, 0, 0], rad: 14, outline: 1, mood: 'day', low: 1 },
      o,
    );
    this.cam = this.flat = new T.OrthographicCamera(-1, 1, 1, -1, 1, 400);
    this.sun = new T.DirectionalLight();
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.setScalar(Math.min(this.sm || 2048, SMALL ? 2048 : 4096));
    this.sun.shadow.normalBias = 0.03;
    this.sun.shadow.bias = -0.0006;
    this.amb = new T.HemisphereLight();
    this.own = [this.sun, this.sun.target, this.amb];
    if (this.rim) {
      const l = new T.DirectionalLight('#ffe9c8', this.rim);
      l.position.set(1, 0.6, -1.2);
      this.own.push(l);
    }
    this.ctx = cv.getContext('2d');
    this.lamps = this.lamps || [];
    new ResizeObserver(() => {
      this.rect = null;
      this.need = true;
    }).observe(cv);
  }
  // its size on the page, asked again only after a change: measuring in every picture makes the browser lay out the page each time
  get box() {
    return (this.rect ??= this.cv.getBoundingClientRect());
  }
  size() {
    const b = this.box,
      // paper is drawn with a dot for each dot of the screen
      q =
        (PAPER ? Math.max(1 / Math.min(devicePixelRatio || 1, 2), b.width / MAXW, b.height / MAXH) : this.px) * PACE.k;
    this.fine = q;
    this.zoom = (this.ppm * this.px) / q;
    const w = Math.min(MAXW, Math.max(2, Math.round(b.width / q))),
      h = Math.min(MAXH, Math.max(2, Math.round(b.height / q)));
    roomFor(w, h);
    if (w != this.w || h != this.h || !this.A) {
      this.w = w;
      this.h = h;
      // dots that do not fit the screen's own are enlarged here, to no more than the screen can show
      this.up = PAPER || !(q % 1) ? 1 : Math.min(3, q * Math.max(1, devicePixelRatio || 1));
      this.cv.width = Math.round(w * this.up);
      this.cv.height = Math.round(h * this.up);
      this.cv.style.imageRendering = PAPER || this.up > 1 ? 'auto' : 'pixelated';
      this.A?.dispose();
      this.N?.dispose();
      this.A = new T.WebGLRenderTarget(w, h, {
        type: T.HalfFloatType,
        minFilter: T.NearestFilter,
        magFilter: T.NearestFilter,
        depthTexture: new T.DepthTexture(w, h),
        samples: PAPER ? (SMALL ? 2 : 4) : 0,
      });
      this.N = new T.WebGLRenderTarget(w, h, { minFilter: T.NearestFilter, magFilter: T.NearestFilter });
    }
  }
  // hand the graphics memory back while the picture is out of sight; the canvas keeps its last frame
  free() {
    for (const k of ['A', 'N'])
      if (this[k]) {
        this[k].depthTexture?.dispose();
        this[k].dispose();
        this[k] = null;
      }
    const s = this.sun.shadow;
    s.map?.dispose();
    s.map = null;
    this.need = true;
  }
  // lens: {at, yaw, pitch, fov, fade} looks from a place in the scene, with near things big and far things small
  peer() {
    const { at, yaw, pitch, fov } = this.lens,
      p = (pitch * Math.PI) / 180,
      y = (yaw * Math.PI) / 180,
      c = (this.cam = this.deep ||= new T.PerspectiveCamera(50, 1, 0.06, 140));
    c.fov = fov;
    c.aspect = this.w / this.h;
    c.position.set(...at);
    c.lookAt(at[0] - S3(y) * Math.cos(p), at[1] - S3(p), at[2] - Math.cos(y) * Math.cos(p));
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    this.sp = S3(p);
    this.cp = Math.cos(p);
    this.k = 0;
  }
  aim() {
    if (this.lens) return this.peer();
    const p = (this.pitch * Math.PI) / 180,
      y = (this.yaw * Math.PI) / 180,
      f = new T.Vector3(S3(y) * Math.cos(p), S3(p), Math.cos(y) * Math.cos(p)),
      c = (this.cam = this.flat);
    c.up.set(0, 1, 0);
    if (this.pitch > 89) c.up.set(0, 0, -1);
    const R = new T.Vector3(Math.cos(y), 0, -S3(y)),
      U = new T.Vector3().crossVectors(f, R),
      t = new T.Vector3(...this.t);
    const z = this.zoom,
      a = Math.round(t.dot(R) * z) / z,
      b = Math.round(t.dot(U) * z) / z,
      d = t.dot(f);
    t.set(0, 0, 0).addScaledVector(R, a).addScaledVector(U, b).addScaledVector(f, d);
    c.position.copy(t).addScaledVector(f, 150);
    c.lookAt(t);
    this.o = t;
    c.left = -this.w / 2 / z;
    c.right = -c.left;
    c.top = this.h / 2 / z;
    c.bottom = -c.top;
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    this.sp = S3(p);
    this.cp = Math.cos(p);
    this.k = this.roll ? this.sp ** 2 / (4 * this.cp * this.roll * c.top) : 0;
  }
  // flat: where it would be without the rolling
  project(x, y, z, flat) {
    // how far the whole picture has slid by turning the head
    if (this.lens && flat) return [(this.lens.yaw * this.h * this.fine) / this.lens.fov, 0];
    const v = new T.Vector3(x, y, z).applyMatrix4(this.cam.matrixWorldInverse);
    if (this.lens && v.z > -0.1) return [-9999, -9999];
    const d = flat ? 0 : (this.k || 0) * (v.y * this.sp - (v.z + 150) * this.cp) ** 2;
    v.y -= d * this.cp;
    v.applyMatrix4(this.cam.projectionMatrix);
    return [((v.x + 1) / 2) * this.w * this.fine, ((1 - v.y) / 2) * this.h * this.fine];
  }
  // the spot on level ground of height y that shows at these canvas coordinates
  ground(X, Y, y) {
    if (this.lens) {
      const o = this.cam.position,
        r = new T.Vector3((X / this.fine / this.w) * 2 - 1, 1 - (Y / this.fine / this.h) * 2, 0.5)
          .unproject(this.cam)
          .sub(o),
        l = Math.hypot(r.x, r.z) || 1,
        // above the horizon: some way off in that direction
        d = Math.min(30, r.y * (y - o.y) > 0 ? ((y - o.y) / r.y) * l : 14);
      return [o.x + (r.x / l) * d, o.z + (r.z / l) * d];
    }
    const c = this.cam,
      { sp, cp, k, o } = this,
      a = ((X / this.fine / this.w) * 2 - 1) * c.right,
      q = (1 - (Y / this.fine / this.h) * 2) * c.top - (y - o.y) * cp,
      g = k ? (sp - Math.sqrt(Math.max(0, sp * sp - 4 * k * cp * q))) / (2 * k * cp) : q / sp,
      w = (this.yaw * Math.PI) / 180;
    return [o.x + a * Math.cos(w) - g * S3(w), o.z - a * S3(w) - g * Math.cos(w)];
  }
  // what lies outside the picture is left out. Over rolling ground some things are in it only because the land drops, which the usual test on flat positions cannot know.
  cull() {
    const { cam: c, k, sp, cp } = this,
      b = new T.Sphere();
    this.scene.traverse((m) => {
      if (!m.isMesh) return;
      m.frustumCulled = true;
      if (!k) return;
      const G = m.geometry;
      G.boundingSphere || G.computeBoundingSphere();
      const { center: p, radius: r } = b
          .copy(G.boundingSphere)
          .applyMatrix4(m.matrixWorld)
          .applyMatrix4(c.matrixWorldInverse),
        g = Math.abs(p.y * sp - (p.z + 150) * cp);
      if (
        Math.abs(p.y) > c.top + r - 0.01 &&
        Math.abs(p.x) < c.right + r &&
        p.y - r - k * (g + r) ** 2 * cp < c.top &&
        p.y + r - k * Math.max(0, g - r) ** 2 * cp > c.bottom
      )
        m.frustumCulled = false;
    });
  }
  draw() {
    // without the graphics card the last picture stays up instead of an empty one
    if (gl.getContext().isContextLost()) return;
    this.size();
    this.aim();
    const m = MOOD[this.mood],
      s = this.sun,
      S = this.scene,
      r = this.rad;
    ROLL.value.set(this.k, this.sp, this.cp);
    S.add(...this.own);
    s.color.set(m.sun);
    s.intensity = m.si;
    this.amb.color.set(m.amb);
    this.amb.groundColor.set('#8a7a6a');
    this.amb.intensity = m.ai;
    s.target.position.set(...this.t);
    s.position.set(...this.t).addScaledVector(new T.Vector3(...m.dir).normalize(), 80);
    const A = this.air ? AIR : null;
    if (A) {
      const [a, b] = DIM[A.kind];
      s.intensity *= a;
      this.amb.intensity *= b;
      s.color.lerp(this.amb.color, 1 - a);
    }
    ENV.uSnow.value = A?.kind == 'snow' ? 0.5 + A.amt * 0.4 : 0;
    ENV.uWet.value = A?.kind == 'rain' ? 1 : 0;
    const dark = this.mood != 'day' || (A && /rain|fog/.test(A.kind)),
      c = s.shadow.camera;
    c.left = c.bottom = -r;
    c.right = c.top = r;
    c.near = 1;
    c.far = 180;
    c.updateProjectionMatrix();
    for (const l of this.lamps) l.visible = dark;
    // a wide village has more lamp posts than lights: the nearest ones shine
    const at = S.userData.posts;
    if (at && dark) {
      const [x, , z] = this.t,
        l = at.map((p) => [Math.hypot(p[0] - x, p[2] - z), p]).sort((a, b) => a[0] - b[0]);
      this.lamps.forEach((q, i) => l[i] && q.position.set(...l[i][1]));
    }
    for (const g of glass) g.color.set(dark ? g.night : m.glass);
    S.updateMatrixWorld();
    S.matrixWorldAutoUpdate = false;
    this.cull();
    // while a view moves at full speed its shadows are redrawn for every other picture, on a slow device some seven times a second
    const w = s.shadow,
      now = performance.now();
    w.autoUpdate = false;
    if (!w.map || !this.tick || now - this.lit > (PACE.k > 1 ? 130 : 30)) {
      w.needsUpdate = true;
      this.lit = now;
    }
    const cl = () => gl.clear();
    gl.setRenderTarget(this.A);
    cl();
    gl.render(S, this.cam);
    S.overrideMaterial = nm;
    gl.setRenderTarget(this.N);
    cl();
    gl.render(S, this.cam);
    S.overrideMaterial = null;
    S.matrixWorldAutoUpdate = true;
    const u = post.uniforms;
    u.tC.value = this.A.texture;
    u.tN.value = this.N.texture;
    u.tD.value = this.A.depthTexture;
    u.px.value.set(1 / this.w, 1 / this.h);
    u.rng.value = 399;
    u.bent.value = this.k ? 1 : 0;
    u.th.value = Math.max(this.minTh || 0.12, 4 / (PAPER ? this.ppm : this.zoom));
    u.line.value = this.outline;
    u.foc.value = this.foc ? 149 + this.foc : 0;
    if (this.lens) u.eye.value.set(this.cam.near, this.cam.far, ...(A ? FADE[A.kind] : [400, 500]));
    else u.eye.value.set(0, 0, 0, 0);
    u.fog.value.set(
      A?.kind == 'fog' ? 0.95 : A?.kind == 'rain' || A?.kind == 'snow' ? 0.3 : 0,
      Math.max(3, (0.9 * this.h) / this.zoom),
    );
    if (A) u.fogc.value.set(...hex(skyHex()).map((v) => v / 255));
    gl.setRenderTarget(null);
    gl.setViewport(0, 0, this.w, this.h);
    gl.setScissor(0, 0, this.w, this.h);
    gl.setScissorTest(true);
    cl();
    gl.render(ps, pc);
    gl.setScissorTest(false);
    const U = this.up;
    this.ctx.imageSmoothingEnabled = U % 1 > 0;
    this.ctx.clearRect(0, 0, this.cv.width, this.cv.height);
    this.ctx.drawImage(
      gl.domElement,
      0,
      gl.domElement.height - this.h,
      this.w,
      this.h,
      0,
      0,
      this.cv.width,
      this.cv.height,
    );
    S.remove(...this.own);
  }
}
