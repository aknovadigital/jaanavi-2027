(() => {
'use strict';
const $ = s => document.querySelector(s), R = (a, b) => a + Math.random() * (b - a);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, calm ? ms * .5 : ms));
const HOPES = ['For peace.', 'For laughter.', 'For the things you’ve been quietly wishing for.'];
const K = .1, MAX = 14;               // K: eye height above the water, MAX: diyas on the river
let W, H, t = 0, dawn = 0, dawnTo = 0, hz = .5, hzTo = .5; // hz: horizon, as a share of the height from the bottom
const diyas = [], rings = [];

/* ---------- the river, drawn by the graphics chip ---------- */
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;
uniform vec2 res;uniform float t,dawn,hz;uniform vec4 di[${MAX}];uniform vec3 rg[6];
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float ridge(float x,float s){return ns(vec2(x*2.2+s,s))*.6+ns(vec2(x*6.+s,s*2.))*.28+ns(vec2(x*19.,s))*.12;}
vec3 sky(vec2 q){
  float e=max(q.y,0.);
  vec3 n=mix(vec3(.085,.235,.30),vec3(.022,.085,.145),smoothstep(0.,.32,e));n=mix(n,vec3(.012,.038,.085),smoothstep(.25,.75,e));
  vec3 d=mix(vec3(1.,.74,.42),vec3(.93,.49,.33),smoothstep(0.,.10,e));d=mix(d,vec3(.56,.30,.38),smoothstep(.07,.24,e));d=mix(d,vec3(.27,.22,.40),smoothstep(.2,.42,e));d=mix(d,vec3(.09,.15,.32),smoothstep(.36,.78,e));
  vec3 c=mix(n,d,dawn);
  float cl=ns(vec2(q.x*2.4+t*.006,e*13.))*ns(vec2(q.x*5.-t*.004,e*26.+4.));
  c+=mix(vec3(.02,.05,.06),vec3(.24,.10,.04),dawn)*smoothstep(.12,.7,cl)*smoothstep(.55,.08,e);
  vec2 s=q-vec2(0.,mix(-.10,.092,smoothstep(.25,1.,dawn)));float r=length(s);
  c+=dawn*(vec3(1.,.62,.28)*exp(-r*7.5)*.55);
  c=mix(c,vec3(1.,.93,.74),smoothstep(.0505,.0475,r)*smoothstep(.2,.6,dawn));
  float h2=.030+.060*ridge(q.x,3.7),h1=.010+.045*ridge(q.x*1.3,9.1);
  vec3 far=mix(vec3(.040,.130,.180),vec3(.62,.33,.36),dawn),near=mix(vec3(.018,.070,.108),vec3(.33,.19,.31),dawn);
  float mist=smoothstep(.05,.0,e);
  c=mix(c,mix(far,far+vec3(.03,.06,.07)+dawn*vec3(.25,.18,.07),mist),smoothstep(.0015,-.0015,q.y-h2));
  c=mix(c,mix(near,far,mist*.6),smoothstep(.0015,-.0015,q.y-h1));
  return c;
}
float stars(vec2 q){vec2 g=q*46.,i=floor(g);float h=hash(i);if(h<.90)return 0.;vec2 o=vec2(hash(i+7.),hash(i+3.))*.7+.15;float d=length(fract(g)-o);return smoothstep(.09*(h-.86)*8.,.0,d)*(.55+.45*sin(t*(1.+h*2.)+h*90.));}
void main(){
  vec2 q=vec2((gl_FragCoord.x-.5*res.x)/res.y,gl_FragCoord.y/res.y-hz);vec3 c;
  if(q.y>=0.){c=sky(q);c+=vec3(.86,.94,1.)*stars(q)*(1.-smoothstep(.0,.55,dawn))*smoothstep(.08,.2,q.y);}
  else{
    float d=-q.y+.0015;vec2 w=vec2(q.x,1.)*${K.toFixed(3)}/d;
    float a=ns(vec2(w.x*26.,w.y*34.-t*.42))-.5,b=ns(vec2(w.x*70.+t*.25,w.y*92.-t*.8))-.5;
    float near=smoothstep(.0,.35,d),wave=a*.65+b*.35,ring=0.;
    for(int i=0;i<6;i++){float age=rg[i].z;if(age<5.){float x=length(w-rg[i].xy)-age*.042;ring+=cos(x*430.)*exp(-x*x*6500.)*exp(-age*.75);}}
    float bend=wave*(.02+.12*near)+ring*.03;
    vec3 rf=sky(vec2(q.x+bend*.35,max(.002,d*1.06+bend)));
    float st=stars(vec2(q.x+bend*.1,d*1.06+bend*.25));
    c=rf*mix(.86,.60,near);c=mix(c,mix(vec3(.010,.060,.085),vec3(.15,.12,.23),dawn),.16+.34*near);
    c+=vec3(.5,.7,.8)*st*.35*(1.-smoothstep(0.,.4,dawn));
    c+=mix(vec3(.05,.12,.14),vec3(.32,.17,.10),dawn)*pow(max(0.,wave+.26),3.)*1.5;
    c+=mix(vec3(.16,.27,.29),vec3(.42,.27,.18),dawn)*ring*.55;
    float path=exp(-pow((q.x+bend*.9)/(.028+d*.18),2.));c+=vec3(1.,.63,.30)*path*smoothstep(.45,1.,dawn)*(.32+max(0.,wave)*1.5)*(1.-near*.55);
    for(int i=0;i<${MAX};i++){vec4 l=di[i];if(l.w>0.){
      float dx=q.x-l.x+bend*.55,dy=l.y-q.y,s=l.z;
      float col=exp(-pow(dx/(.026*s+.0015),2.))*exp(-max(dy,0.)/(.17*s+.004))*smoothstep(-.012*s,.012*s,dy)*(.62+wave*1.5);
      float pool=exp(-(dx*dx+dy*dy*9.)/(.020*s*s+.00002));
      c+=l.w*(vec3(1.,.58,.20)*max(0.,col)*.95+vec3(.95,.42,.11)*pool*.30)*mix(1.,.55,dawn);}}
    c=mix(c,sky(vec2(q.x,.004)),smoothstep(.012,.0,d)*.6);
  }
  for(int i=0;i<${MAX};i++){vec4 l=di[i];if(l.w>0.){vec2 v=q-l.xy-vec2(0.,.055*l.z);c+=vec3(1.,.52,.18)*l.w*.20*exp(-dot(v,v)/(.012*l.z*l.z+.00001))*mix(1.,.5,dawn);}}
  c+=(hash(gl_FragCoord.xy+fract(t))-.5)/140.;
  gl_FragColor=vec4(c,1.);
}`;
const rv = $('#river'); let gl = rv.getContext('webgl', { antialias: false, powerPreference: 'high-performance' }), U = {}, q = 1.25;
(function setup() {
  if (!gl) return flat();
  const pr = gl.createProgram();
  for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(o)); return flat(); } gl.attachShader(pr, o); }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return flat(); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
  for (const n of ['res', 't', 'dawn', 'hz', 'di', 'rg']) U[n] = gl.getUniformLocation(pr, n);
})();
function flat() { gl = null; rv.remove(); document.body.classList.add('flat'); }
rv.addEventListener('webglcontextlost', flat);

const lt = $('#lights'), c = lt.getContext('2d');
function size() {
  W = innerWidth; H = innerHeight; const d = Math.min(devicePixelRatio || 1, 2);
  lt.width = W * d; lt.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); scale();
}
function scale() { if (gl) { const s = Math.min(devicePixelRatio || 1, q); rv.width = W * s; rv.height = H * s; gl.viewport(0, 0, rv.width, rv.height); } }
addEventListener('resize', size);

/* ---------- one clay diya with marigolds, drawn once ---------- */
const clay = document.createElement('canvas');
(() => {
  clay.width = 320; clay.height = 200; const g = clay.getContext('2d');
  const leaf = (x, y, r, a) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#2d6a4a'; g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(0, -r * .55, r, 0); g.quadraticCurveTo(0, r * .55, -r, 0); g.fill(); g.strokeStyle = '#59936a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.stroke(); g.restore(); };
  leaf(62, 142, 56, .22); leaf(258, 142, 56, -.22); leaf(160, 160, 92, 0);
  let b = g.createLinearGradient(50, 90, 270, 170); b.addColorStop(0, '#8a3f22'); b.addColorStop(.42, '#d57a45'); b.addColorStop(1, '#6d2f1b');
  g.fillStyle = b; g.beginPath(); g.moveTo(52, 92); g.bezierCurveTo(60, 150, 110, 172, 160, 172); g.bezierCurveTo(210, 172, 260, 150, 268, 92); g.closePath(); g.fill();
  g.strokeStyle = '#f7d9a4'; g.lineWidth = 4; g.setLineDash([1, 13]); g.lineCap = 'round'; g.beginPath(); g.moveTo(72, 126); g.quadraticCurveTo(160, 166, 248, 126); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#e59458'; g.beginPath(); g.ellipse(160, 92, 108, 27, 0, 0, 7); g.fill();
  b = g.createRadialGradient(160, 90, 6, 160, 92, 96); b.addColorStop(0, '#ffe7a0'); b.addColorStop(.45, '#e8953c'); b.addColorStop(1, '#6e2f18');
  g.fillStyle = b; g.beginPath(); g.ellipse(160, 93, 95, 20, 0, 0, 7); g.fill();
  g.strokeStyle = '#fff0cf'; g.lineWidth = 7; g.beginPath(); g.moveTo(128, 98); g.quadraticCurveTo(150, 98, 160, 82); g.stroke();
  const marigold = (x, y, r, col) => { for (let k = 3; k; k--) { g.fillStyle = col[3 - k]; const rr = r * k / 3; for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + k; g.beginPath(); g.arc(x + Math.cos(a) * rr * .72, y + Math.sin(a) * rr * .6, rr * .36, 0, 7); g.fill(); } } };
  marigold(70, 132, 29, ['#d9660f', '#f58a1f', '#ffb545']); marigold(250, 134, 27, ['#dd8a10', '#f9b02c', '#ffd766']); marigold(218, 154, 21, ['#d9660f', '#f58a1f', '#ffb545']);
})();

function float(X, Z, quiet) { // set one down on the water
  if (diyas.length >= MAX) diyas.splice(diyas.findIndex(d => !d.keep), 1);
  const d = { X, Z, a: 0, p: R(0, 6.3), keep: !quiet && diyas.length < 3, v: R(.6, 1.2) }; diyas.push(d);
  if (!quiet) { rings.unshift({ X, Z, t: -.35 }); setTimeout(() => rings.unshift({ X, Z, t: -.1 }), 700); rings.length = Math.min(rings.length, 6); snd.bell(); }
}
const toWorld = (px, py) => { const d = Math.max(.07, py / H - (1 - hz)); return [(px - W / 2) / H * K / d, K / d]; };

/* stars that join up into 2027 */
const DIG = { 2: [[0, .28], [.16, .05], [.5, 0], [.84, .1], [.92, .4], [.62, .78], [.05, 1.36], [.98, 1.36]], 0: [[.5, 0], [.12, .2], [0, .68], [.12, 1.160], [.5, 1.36], [.88, 1.160], [1, .68], [.88, .2], [.5, 0]], 7: [[0, .02], [.98, .02], [.62, .62], [.36, 1.36]] };
let yr = null;
function drawYear(dt) {
  yr.t += dt; const u = Math.min(W * .165, 120), gap = u * .36, w = u * 4 + gap * 3, x0 = (W - w) / 2, y0 = H * .25 - u * .68, out = yr.out ? Math.max(0, 1 - (yr.t - yr.out) / 2) : 1;
  c.lineCap = 'round';
  [2, 0, 2, 7].forEach((n, i) => {
    const P = DIG[n], go = (yr.t - .7 - i * .5) * 5; let ox, oy;
    P.forEach(([a, b], j) => {
      const x = x0 + i * (u + gap) + a * u, y = y0 + b * u, on = Math.max(0, Math.min(1, yr.t * 1.1 - j * .05)) * out;
      if (j) { const k = Math.max(0, Math.min(1, go - j + 1)); if (k) { c.globalAlpha = .75 * out; c.strokeStyle = '#ffdf9e'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(ox, oy); c.lineTo(ox + (x - ox) * k, oy + (y - oy) * k); c.stroke(); } }
      const r = 9 + 2.500 * Math.sin(t * 2 + j + i), g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(255,236,190,.95)'); g.addColorStop(.5, 'rgba(255,205,120,.25)'); g.addColorStop(1, 'rgba(255,190,100,0)');
      c.globalAlpha = on; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); ox = x; oy = y;
    });
  });
  if (yr.out && !out) yr = null; c.globalAlpha = 1;
}

let last = 0, slow = 0, seen = 0; const ud = new Float32Array(MAX * 4), ur = new Float32Array(18);
function frame(now) {
  const raw = (now - last) / 1000 || 0, dt = Math.min(.05, raw); last = now; t += calm ? dt * .3 : dt;
  if (gl && seen++ > 20 && seen < 400 && raw < .5) { slow = slow * .92 + raw * .08; if (slow > .024 && q > .55) { q -= .2; slow = .016; scale(); } } // slower phones get a lighter picture
  const ease = calm ? 2 : .26; dawn += (dawnTo - dawn) * Math.min(1, dt * ease); hz += (hzTo - hz) * Math.min(1, dt * ease * 1.6);
  c.clearRect(0, 0, W, H); ud.fill(0); ur.fill(9);
  rings.forEach((r, i) => { r.t += dt; if (i < 6 && r.t >= 0) ur.set([r.X, r.Z, r.t], i * 3); });
  if (yr) drawYear(dt);
  if (dawn > .6 && !calm) birds();
  diyas.map((d, i) => [d, i]).sort((a, b) => b[0].Z - a[0].Z).forEach(([d, i]) => {
    d.a = Math.min(1, d.a + dt * 1.3); d.Z += dt * .0065 * d.v * Math.max(0, 1 - d.Z / 1.7); d.X += Math.sin(t * .23 + d.p) * dt * .0016;
    const dd = K / d.Z, s = dd / .3, x = d.X * dd / K, y = -dd, e = 1 - (1 - d.a) ** 3, lit = Math.max(0, d.a * 2 - 1);
    const fl = .88 + .12 * Math.sin(t * 9 + d.p) * Math.sin(t * 5.3 + d.p * 2);
    ud.set([x, y, s, lit * fl], i * 4);
    const w = H * .125 * s, px = W / 2 + x * H, py = H * (1 - hz + dd) - (1 - e) * w * .5 + Math.sin(t * 1.1 + d.p) * 1.6 * s;
    c.save(); c.translate(px, py); c.rotate(Math.sin(t * .9 + d.p) * .022); c.globalAlpha = e;
    c.drawImage(clay, -w / 2, -w * .42, w, w * .625);
    if (lit) {
      const fh = w * .34 * lit * fl, fy = -w * .150, sway = Math.sin(t * 3 + d.p) * w * .018; c.globalCompositeOperation = 'lighter';
      const hg = c.createRadialGradient(0, fy - fh * .4, 0, 0, fy - fh * .4, w * .42); hg.addColorStop(0, 'rgba(255,190,90,.5)'); hg.addColorStop(.45, 'rgba(255,150,60,.13)'); hg.addColorStop(1, 'rgba(255,130,50,0)'); c.fillStyle = hg; c.fillRect(-w * .5, fy - w * .6, w, w);
      c.globalCompositeOperation = 'source-over';
      for (const [k, col] of [[1, '#ff9a2e'], [.74, '#ffd05e'], [.44, '#fffbe6']]) { const a = fh * k, b = w * .062 * k; c.fillStyle = col; c.beginPath(); c.moveTo(sway * k, fy - a); c.bezierCurveTo(b * .7 + sway * .5, fy - a * .55, b * 1.350, fy - a * .2, 0, fy); c.bezierCurveTo(-b * 1.350, fy - a * .2, -b * .7 + sway * .5, fy - a * .55, sway * k, fy - a); c.fill(); }
    }
    c.restore();
  });
  if (gl) { gl.uniform2f(U.res, rv.width, rv.height); gl.uniform1f(U.t, t % 3600); gl.uniform1f(U.dawn, dawn); gl.uniform1f(U.hz, hz); gl.uniform4fv(U.di, ud); gl.uniform3fv(U.rg, ur); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  requestAnimationFrame(frame);
}
let bt = null;
function birds() {
  bt ??= t; const k = (t - bt) / 34 % 1.5; if (k > 1) return; c.strokeStyle = '#3d2440'; c.lineWidth = 2; c.lineCap = 'round'; c.globalAlpha = .8;
  for (let i = 0; i < 6; i++) { const x = -60 + k * (W + 220) - Math.abs(i - 2) * 24 - i * 5, y = H * (1 - hz - .095 - k * .03) + (i - 2) * 8, f = Math.sin(t * 6 + i) * 4; c.beginPath(); c.moveTo(x - 8, y - f); c.quadraticCurveTo(x - 3, y - 3, x, y); c.quadraticCurveTo(x + 3, y - 3, x + 8, y - f); c.stroke(); }
  c.globalAlpha = 1;
}

/* ---------- sound: water, a low drone, a bell for each diya ---------- */
const snd = (() => {
  let ac, out, on = false; const btn = $('#sound'), notes = [293.66, 369.99, 440, 587.33, 493.88, 440]; let n = 0;
  function start() {
    ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination);
    const b = ac.createBuffer(1, ac.sampleRate * 6, ac.sampleRate), d = b.getChannelData(0); let v = 0; for (let i = 0; i < d.length; i++) { v = (v + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = v * 3 * Math.min(1, i / 9000, (d.length - i) / 9000); }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); s.buffer = b; s.loop = true; f.type = 'lowpass'; f.frequency.value = 620; g.gain.value = .32; l.frequency.value = .13; lg.gain.value = 240; l.connect(lg).connect(f.frequency); l.start(); s.connect(f).connect(g).connect(out); s.start();
    [[146.83, .030], [220, .020], [293.66, .011]].forEach(([fr, vol], i) => { const o = ac.createOscillator(), a = ac.createGain(), m = ac.createOscillator(), mg = ac.createGain(); o.type = 'triangle'; o.frequency.value = fr; a.gain.value = vol; m.frequency.value = .07 + i * .03; mg.gain.value = vol * .6; m.connect(mg).connect(a.gain); m.start(); o.connect(a).connect(out); o.start(); });
  }
  function set(v) { try { if (!ac) start(); ac.resume(); on = v; out.gain.setTargetAtTime(v ? 1 : 0, ac.currentTime, .6); } catch (e) { on = false; } btn.setAttribute('aria-pressed', on); }
  btn.onclick = () => set(!on);
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : on && ac.resume(); });
  return {
    wake() { if (btn.hidden) { btn.hidden = false; set(true); } },
    bell() { if (!on) return; const f = notes[n++ % 6], T = ac.currentTime + .3; [[1, .11, 4], [2.01, .045, 2.600], [2.98, .022, 1.500]].forEach(([k, v, l]) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * k; g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v, T + .012); g.gain.exponentialRampToValueAtTime(.0001, T + l); o.connect(g).connect(out); o.start(T); o.stop(T + l); }); }
  };
})();

/* ---------- the story ---------- */
let set = 0, free = false; const hope = $('#hope'), foot = $('#foot');
const SPOTS = [[-.075, .19], [.085, .155], [.005, .27]];
async function place(X, Z) {
  if (set >= 3 && !free) return;
  snd.wake(); float(X, Z); if (free) return;
  const i = set++; $('#hello').classList.add('away'); hope.classList.add('away'); if (i === 0) $('#tip').textContent = 'two more'; if (i === 1) $('#tip').textContent = 'one more'; if (i === 2) foot.classList.add('away');
  await wait(i ? 700 : 900); if (set !== i + 1) return; hope.textContent = HOPES[i]; hope.classList.remove('away');
  if (i === 2) ending();
}
async function ending() {
  await wait(3600); hope.classList.add('away'); await wait(1100); hope.textContent = '';
  yr = { t: 0 }; for (let i = 0; i < 8; i++) setTimeout(() => float(R(-.9, .9) * Math.min(1, W / H), R(.75, 1.5), true), i * 420); // other lights come down the river
  await wait(5600); yr.out = yr.t; dawnTo = 1; hzTo = innerHeight < 640 ? .2 : .25; document.body.classList.add('dawn'); await wait(3800);
  const L = $('#letter'); L.hidden = false; L.focus({ preventScroll: true }); void L.offsetWidth;
  for (const el of L.children) { el.classList.add('in'); await wait(1700); }
  free = true;
}
$('#float').addEventListener('click', e => { e.stopPropagation(); const [x, d] = SPOTS[set] || SPOTS[2]; place(x * K / d, K / d); });
$('#scene').addEventListener('click', e => { if (e.target.closest('button')) return; if (e.clientY / H < 1 - hz + .035) return; place(...toWorld(e.clientX, Math.min(e.clientY, H * .93))); });
size(); requestAnimationFrame(frame);
})();
