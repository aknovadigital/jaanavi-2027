(() => {
'use strict';
const $ = s => document.querySelector(s), R = (a, b) => a + Math.random() * (b - a);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const waits = [], wait = ms => new Promise(r => waits.push([calm ? ms * .5 : ms, r])); // counted in frames, so the story pauses when the page is hidden
const HOPES = ['For peace.', 'For laughter.', 'For the things you’ve been quietly wishing for.'];
const K = .1, MAX = 14;               // K: eye height above the water, MAX: diyas on the river
let W, H, t = 0, dawn = 0, dawnTo = 0, hz = .5, hzTo = .5; // hz: horizon, as a share of the height from the bottom
const diyas = [], rings = [];

/* ---------- the river, drawn by the graphics chip ---------- */
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;
uniform vec2 res;uniform float t,dawn,hz,trv;uniform vec4 di[${MAX}];uniform vec3 rg[6];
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
    float a=ns(vec2(w.x*26.,(w.y+trv)*34.-t*.42))-.5,b=ns(vec2(w.x*70.+t*.25,(w.y+trv)*92.-t*.8))-.5;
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
  for (const n of ['res', 't', 'dawn', 'hz', 'trv', 'di', 'rg']) U[n] = gl.getUniformLocation(pr, n);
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

/* ---------- the journey: what the view glides past ---------- */
let trip = 0, tripTo = 0, tripV = 0;
const mix = (a, b) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * dawn)).join()})`;
const glow = document.createElement('canvas'); glow.width = glow.height = 64;
(() => { const g = glow.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fffdf2'); r.addColorStop(.12, 'rgba(255,238,190,.98)'); r.addColorStop(.28, 'rgba(255,196,96,.42)'); r.addColorStop(.6, 'rgba(255,160,70,.1)'); r.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); })();
const spark = (x, y, r, a = 1) => { c.globalAlpha = a; c.drawImage(glow, x - r, y - r, r * 2, r * 2); };

function tower(x, w, h, body, trim) { // a temple spire
  c.fillStyle = body; c.beginPath(); c.moveTo(x - w / 2, -.1); c.lineTo(x - w / 2, -.1 - h * .3); c.bezierCurveTo(x - w * .46, -.1 - h * .7, x - w * .16, -.1 - h * .86, x - w * .08, -.1 - h * .93); c.lineTo(x + w * .08, -.1 - h * .93); c.bezierCurveTo(x + w * .16, -.1 - h * .86, x + w * .46, -.1 - h * .7, x + w / 2, -.1 - h * .3); c.lineTo(x + w / 2, -.1); c.fill();
  c.strokeStyle = trim; c.lineWidth = .006; for (const k of [.3, .45, .6, .74]) { const q = w / 2 * (k < .4 ? 1.06 : 1.04 - (k - .3) * 1.35); c.beginPath(); c.moveTo(x - q, -.1 - h * k); c.lineTo(x + q, -.1 - h * k); c.stroke(); }
  c.fillStyle = trim; c.beginPath(); c.ellipse(x, -.1 - h * .95, w * .13, h * .022, 0, 0, 7); c.fill(); c.fillRect(x - .003, -.1 - h * 1.12, .006, h * .18);
  c.fillStyle = '#e8763a'; const f = Math.sin(t * 2.4 + x * 9) * .008; c.beginPath(); c.moveTo(x, -.1 - h * 1.12); c.lineTo(x + .07, -.1 - h * 1.09 + f); c.lineTo(x, -.1 - h * 1.05); c.fill();
  c.fillStyle = '#ffc15a'; c.beginPath(); c.moveTo(x - w * .13, -.1); c.lineTo(x - w * .13, -.1 - h * .13); c.quadraticCurveTo(x, -.1 - h * .24, x + w * .13, -.1 - h * .13); c.lineTo(x + w * .13, -.1); c.fill();
}
function ghat() {
  const body = mix([15, 50, 66], [122, 66, 88]), trim = mix([38, 88, 104], [214, 128, 108]), lo = mix([9, 34, 48], [92, 50, 78]);
  tower(-.29, .14, .19, body, trim); tower(-.05, .18, .29, body, trim); c.save(); c.translate(-.54, -.03); c.scale(.72, .72);
  c.fillStyle = body; c.fillRect(-.1, -.27, .24, .03); c.beginPath(); c.moveTo(-.11, -.27); c.quadraticCurveTo(.02, -.38, .15, -.27); c.fill();
  c.fillStyle = '#e09a45'; c.globalAlpha *= .8; c.fillRect(-.085, -.24, .21, .14); c.globalAlpha /= .8; c.fillStyle = body; for (const x of [-.09, -.02, .05, .115]) c.fillRect(x, -.25, .016, .15); c.restore();
  for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? body : lo; c.fillRect(-1.5, -.022 * (i + 1), 1.72 - i * .042, .0225); }
}
function ghatLamps() { const al = c.globalAlpha; for (let i = 0; i < 22; i++) spark(-.74 + i * .044 - (i % 3) * .008, -.03 - (i % 3) * .042, .026 + .004 * Math.sin(t * 7 + i * 2), al); c.globalAlpha = al; }
function grove() {
  const a = mix([10, 42, 50], [96, 54, 80]), b = mix([16, 58, 62], [134, 72, 84]);
  c.fillStyle = a; c.beginPath(); c.moveTo(-1.6, 0); c.lineTo(-1.6, -.09); c.quadraticCurveTo(-.3, -.1, .16, 0); c.fill();
  for (const [x, h, k] of [[-.62, .5, 1], [-.3, .4, .85], [-.06, .27, .6]]) {
    c.strokeStyle = a; c.lineWidth = .03 * k; c.beginPath(); c.moveTo(x, -.05); c.quadraticCurveTo(x + .03, -h * .5, x, -h * .7); c.stroke();
    for (const [dx, dy, q, col] of [[-.1, -.62, .1, a], [.1, -.62, .1, a], [0, -.78, .125, a], [-.05, -.82, .07, b], [.06, -.68, .06, b]]) { c.fillStyle = col; c.beginPath(); c.arc(x + dx * k, h * dy, q * k, 0, 7); c.fill(); }
  }
}
function groveLamps() { const al = c.globalAlpha; for (let i = 0; i < 12; i++) { const k = i / 11; spark(-.66 + k * .64, -.27 + Math.sin(k * 9.42) * .012 - Math.sin(k * 3.14) * -.05, .022, al); } c.globalAlpha = al; }
function bridge() {
  const body = mix([13, 45, 60], [116, 62, 86]), lo = mix([8, 30, 43], [84, 46, 74]), trim = mix([34, 80, 96], [204, 120, 104]);
  c.fillStyle = body; c.beginPath(); c.moveTo(-2.2, -.6); c.quadraticCurveTo(0, -.76, 2.2, -.6); c.lineTo(2.2, 0);
  for (const x of [1.36, 0, -1.36]) { c.lineTo(x + .58, 0); c.lineTo(x + .58, -.2); c.bezierCurveTo(x + .5, -.62, x - .5, -.62, x - .58, -.2); c.lineTo(x - .58, 0); } c.lineTo(-2.2, 0); c.fill();
  c.strokeStyle = trim; c.lineWidth = .018; c.beginPath(); c.moveTo(-2.2, -.6); c.quadraticCurveTo(0, -.76, 2.2, -.6); c.stroke();
  c.strokeStyle = lo; c.lineWidth = .03; for (const x of [1.36, 0, -1.36]) { c.beginPath(); c.moveTo(x + .595, 0); c.lineTo(x + .595, -.2); c.bezierCurveTo(x + .515, -.635, x - .515, -.635, x - .595, -.2); c.lineTo(x - .595, 0); c.stroke(); }
}
function bridgeLamps() { const al = c.globalAlpha; for (let i = -9; i < 10; i++) { const x = i * .2; spark(x, -.725 + x * x * .017 - .02, .05, al); } c.globalAlpha = al; }
const PLACES = [[-.33, 2.3, 1, ghat, ghatLamps], [.42, 3.1, -1, grove, groveLamps], [0, 5, 1, bridge, bridgeLamps], [.33, 7.300, -1, ghat, ghatLamps], [-.36, 7.500, 1, grove, groveLamps]];
function places() {
  for (let i = PLACES.length - 1; i >= 0; i--) {
    const [X0, Z0, dir, draw, lamps] = PLACES[i], X = X0 * Math.max(1, Math.min(2.2, W / H * 1.25)), Z = Z0 - trip; if (Z < .11 || Z > 5.2) continue;
    const d = K / Z, u = d * H / K, al = Math.min(1, (5.2 - Z) / 1.5) * Math.min(1, (Z - .11) / .1);
    c.save(); c.translate(W / 2 + X * u, H * (1 - hz + d)); c.scale(dir * u, u);
    c.save(); c.scale(1, -.8); c.globalAlpha = al * .13; draw(); c.restore();
    c.globalAlpha = al; draw(); c.globalAlpha = al * (1 - dawn * .5); lamps(); c.restore();
  }
  if (dawn < .7) for (let i = 0; i < 22; i++) { const x = ((i * .618) % 1) * W + Math.sin(t * .4 + i * 2) * 26, y = H * (1 - hz) + H * .1 * (((i * .37) % 1) - .55) + Math.cos(t * .5 + i) * 12, a = Math.max(0, Math.sin(t * (.7 + i % 4 * .2) + i * 1.7)) * (1 - dawn / .7); if (a) spark(x, y, 5, a * .8); }
  c.globalAlpha = 1;
}

/* ---------- the first star of the year ---------- */
let star = 0;
function rising(dt) {
  if (star) { star = Math.min(1, star + dt / 3); const e = 1 - (1 - star) ** 3, x = W / 2, y = H * (1 - hz) + (H * .11 - H * (1 - hz)) * e, r = 26 + 4 * Math.sin(t * 2), a = 1 - dawn; spark(x, y, r, a); c.globalAlpha = a * .8; c.strokeStyle = '#fff3d0'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - r * .7, y); c.lineTo(x + r * .7, y); c.moveTo(x, y - r * .9); c.lineTo(x, y + r * .9); c.stroke(); c.globalAlpha = 1; }
}

/* ---------- hundreds of lights: they rise, write, then burst ---------- */
let lights = null;
function shape(text, maxW, mid) {
  const o = document.createElement('canvas'), w = Math.min(W * .88, maxW); let f = 200; const g = o.getContext('2d', { willReadFrequently: true }); const font = () => g.font = `800 ${f}px Alegreya, Georgia, serif`;
  font(); f = Math.min(H * .22, f * w / g.measureText(text).width); o.width = Math.ceil(w) + 8; o.height = Math.ceil(f * 1.4); font(); g.fontVariantNumeric = 'lining-nums'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, o.width / 2, o.height / 2);
  const d = g.getImageData(0, 0, o.width, o.height).data, P = []; for (let y = 0; y < o.height; y += 3) for (let x = 0; x < o.width; x += 3) if (d[(y * o.width + x) * 4 + 3] > 128) P.push([(W - o.width) / 2 + x, mid - o.height / 2 + y]);
  for (let i = P.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [P[i], P[j]] = [P[j], P[i]]; } return P;
}
function rise() { const n = W < 600 ? 620 : 900; lights = { t: 0, hold: 1, p: Array.from({ length: n }, () => ({ x: R(0, W), y: H * (1 - hz) + R(4, H * .28), k: R(.8, 1.7), p: R(0, 6.3), r: R(3.4, 6.2), w: R(0, 1.8), a: 0 })) }; }
function write(text, maxW) { const P = shape(text, maxW, H * .27); lights.p.forEach((l, i) => { const q = P[i % P.length]; l.tx = q[0] + R(-1, 1); l.ty = q[1] + R(-1, 1); l.w = R(0, .7); }); }
function burst() {
  const C = [[.5, .22], [.2, .3], [.8, .28], [.34, .13], [.68, .15]]; lights.hold = 0;
  lights.p.forEach((l, i) => { const g = i % 5, a = R(0, 6.283), v = Math.sqrt(Math.random()) * Math.min(W * .62, 330); l.w = g * .42; l.bx = C[g][0] * W; l.by = C[g][1] * H; l.vx = Math.cos(a) * v; l.vy = Math.sin(a) * v; l.life = 0; l.go = 0; });
  C.forEach((_, g) => setTimeout(() => snd.puff(), g * 420 + 350));
}
function drawLights(dt) {
  lights.t += dt; const hy = H * (1 - hz); let alive = 0; c.globalCompositeOperation = 'lighter';
  for (const l of lights.p) {
    l.w -= dt;
    if (lights.hold) { if (l.w < 0) { l.a = Math.min(1, l.a + dt); if (l.tx != null) { const e = 1 - Math.exp(-dt * l.k * 1.9); l.x += (l.tx - l.x) * e; l.y += (l.ty - l.y) * e; } else l.y -= dt * 26; } }
    else if (l.w > 0) { const e = 1 - Math.exp(-dt * 6); l.x += (l.bx - l.x) * e; l.y += (l.by - l.y) * e; }
    else { if (!l.go) { l.go = 1; l.x = l.bx; l.y = l.by; } l.life += dt; const f = Math.exp(-1.5 * dt); l.vx *= f; l.vy = l.vy * f + 24 * dt; l.x += l.vx * dt; l.y += l.vy * dt; l.a = Math.max(0, 1 - l.life / 3.4); }
    if (l.a <= 0 && !lights.hold) continue; alive++;
    const x = l.x + Math.sin(t * 1.3 + l.p) * 1.1, y = l.y + Math.cos(t * 1.1 + l.p) * 1.1, a = l.a * (.72 + .28 * Math.sin(t * 3.5 + l.p));
    spark(x, y, l.r, a); if (y < hy) spark(x + Math.sin(t * 2 + y * .09) * 5, hy + (hy - y) * .62, l.r * 1.15, a * .24);
  }
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; if (!alive) lights = null;
}

/* ---------- midnight, written in stars ---------- */
let clock = null;
function drawClock(dt) {
  clock.t += dt; const r = Math.min(W * .3, H * .15), x = W / 2, y = H * .11 + r, on = Math.min(1, clock.t / 1.5) * (clock.out ? Math.max(0, 1 - (clock.t - clock.out) / 1.6) : 1);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 - 1.571; spark(x + Math.cos(a) * r, y + Math.sin(a) * r, i % 3 ? 7 : 13, on * Math.min(1, Math.max(0, clock.t * 2 - i * .12))); }
  const k = Math.min(1, clock.t / 5.5), left = (1 - k * k * (3 - 2 * k)) * 6.283 * .42; c.lineCap = 'round'; c.strokeStyle = '#ffdf9e'; c.globalAlpha = on;
  for (const [a, l, w] of [[-left, r * .8, 2.4], [-left / 12, r * .52, 3.4]]) { c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(a) * l, y - Math.cos(a) * l); c.stroke(); spark(x + Math.sin(a) * l, y - Math.cos(a) * l, 9, on); }
  spark(x, y, 11, on); c.globalAlpha = 1; if (clock.out && !on) clock = null;
}

let last = 0, slow = 0, seen = 0; const ud = new Float32Array(MAX * 4), ur = new Float32Array(18);
function frame(now) {
  const raw = (now - last) / 1000 || 0, dt = Math.min(.1, raw); last = now; for (let i = waits.length; i--;) if ((waits[i][0] -= dt * 1000) <= 0) waits.splice(i, 1)[0][1](); t += calm ? dt * .3 : dt;
  if (gl && seen++ > 20 && seen < 400 && raw < .5) { slow = slow * .92 + raw * .08; if (slow > .024 && q > .55) { q -= .2; slow = .016; scale(); } } // slower phones get a lighter picture
  const ease = calm ? 2 : .26; dawn += (dawnTo - dawn) * Math.min(1, dt * ease); hz += (hzTo - hz) * Math.min(1, dt * ease * 1.6);
  c.clearRect(0, 0, W, H); ud.fill(0); ur.fill(9);
  rings.forEach((r, i) => { r.t += dt; if (i < 6 && r.t >= 0) ur.set([r.X, r.Z, r.t], i * 3); });
  tripV += ((tripTo - trip) * .5 - tripV * 1.45) * dt; trip += tripV * dt;
  places(); rising(dt); if (lights) drawLights(dt); if (clock) drawClock(dt);
  if (dawn > .6 && dawnTo && !calm) birds();
  diyas.map((d, i) => [d, i]).sort((a, b) => b[0].Z - a[0].Z).forEach(([d, i]) => {
    if (d.gone) { d.a -= dt * .5; if (d.a <= 0) { d.a = 0; d.dead = 1; } } else d.a = Math.min(1, d.a + dt * 1.3);
    if (d.go) { const e = 1 - Math.exp(-dt * .42); d.X += (d.go[0] - d.X) * e; d.Z += (d.go[1] - d.Z) * e; } else d.Z += dt * .0065 * d.v * Math.max(0, 1 - d.Z / 1.7); if (!d.go) d.X += Math.sin(t * .23 + d.p) * dt * .0016;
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
  for (let i = diyas.length; i--;) if (diyas[i].dead) diyas.splice(i, 1);
  if (gl) { gl.uniform2f(U.res, rv.width, rv.height); gl.uniform1f(U.t, t % 3600); gl.uniform1f(U.dawn, dawn); gl.uniform1f(U.hz, hz); gl.uniform1f(U.trv, trip % 60); gl.uniform4fv(U.di, ud); gl.uniform3fv(U.rg, ur); gl.drawArrays(gl.TRIANGLES, 0, 3); }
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
  function set(v) { try { if (!ac) start(); ac.resume(); on = v; out.gain.setTargetAtTime(v ? 1 : 0, ac.currentTime, .6); } catch (e) { on = false; } btn.setAttribute('aria-pressed', on); if (on) $('#foot').classList.add('away'); }
  let touched = false; btn.onclick = () => { touched = true; set(!on); };
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : on && ac.resume(); });
  return {
    puff() { if (!on) return; const T = ac.currentTime, b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = .22; s.connect(f).connect(g).connect(out); s.start(T); },
    chime() { if (!on) return; for (let i = 0; i < 4; i++) [[220, .12, 4], [440, .05, 3], [663, .03, 2]].forEach(([fr, v, l]) => { const T = ac.currentTime + i * 1.15, o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = fr; g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v, T + .015); g.gain.exponentialRampToValueAtTime(.0001, T + l); o.connect(g).connect(out); o.start(T); o.stop(T + l); }); },
    wake() { if (!touched && (!ac || ac.state !== 'running')) set(true); },
    bell() { if (!on) return; const f = notes[n++ % 6], T = ac.currentTime + .3; [[1, .11, 4], [2.01, .045, 2.600], [2.98, .022, 1.500]].forEach(([k, v, l]) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * k; g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v, T + .012); g.gain.exponentialRampToValueAtTime(.0001, T + l); o.connect(g).connect(out); o.start(T); o.stop(T + l); }); }
  };
})();

/* ---------- the story ---------- */
const hope = $('#hope'), foot = $('#foot');
const SPOTS = [[-.075, .19], [.085, .155], [.005, .27]], STOPS = [2.05, 4.85, 5.15];
async function story() { // three diyas, one after another
  await document.fonts.ready; await wait(6200);
  for (let i = 0; i < 3; i++) {
    $('#hello').classList.add('away'); hope.classList.add('away'); if (i === 1) foot.classList.add('away');
    const [x, d] = SPOTS[i]; float(x * K / d, K / d); tripTo = STOPS[i];
    await wait(1000); hope.textContent = HOPES[i]; hope.classList.remove('away'); await wait(i < 2 ? 4800 : 0);
  }
  ending();
}
async function ending() { // a star rises, then the lights
  await wait(4600); hope.classList.add('away'); await wait(1000); hope.textContent = ''; star = .001; snd.bell(); await wait(3400);
  for (let i = 0; i < 8; i++) setTimeout(() => float(R(-.22, .22) * Math.min(2, .6 + W / H), R(.75, 1.5), true), i * 380);
  await document.fonts.ready; rise(); await wait(2600); write('2027', 620); await wait(5600); write('Jaanavi', 760); await wait(5800); burst(); await wait(3800);
  dawnTo = 1; hzTo = H < 640 ? .2 : .25; document.body.classList.add('dawn'); await wait(4200);
  await letter($('#letter')); await wait(3000); $('#more').classList.add('in');
}
async function letter(L) { L.hidden = false; L.focus({ preventScroll: true }); void L.offsetWidth; for (const el of L.children) { el.classList.add('in'); await wait(1700); } }
$('#more').addEventListener('click', async e => { // night comes back, and midnight with it
  e.stopPropagation(); const b = e.currentTarget; if (b.dataset.done) return; b.dataset.done = 1; b.classList.remove('in'); $('#letter').classList.add('out');
  dawnTo = 0; hzTo = H < 640 ? .3 : .34; document.body.classList.remove('dawn'); diyas.forEach(d => d.gone = 1); await wait(4800); $('#letter').hidden = true;
  const far = H < 740 ? .08 : .13, Z = K / far, half = Math.min(.2, W / H * .4) * K / far; diyas.length = 0; for (const s of [-1, 1]) { float(s * half, Z, true); diyas.at(-1).keep = true; } snd.bell();
  clock = { t: 0 }; await wait(2000); diyas.forEach((d, i) => d.go = [(i ? 1 : -1) * .0195, Z]); await wait(3800); snd.chime(); await wait(2600); clock.out = clock.t; await wait(1500);
  await letter($('#last'));
  await wait(9000); await memories(); await wait(1200); $('#fin').classList.add('in');
});

/* ---------- the photos: locked in memories.bin, opened only by the key after # in the private link ---------- */
const photos = (async () => {
  try {
    let list = window.MEMORIES; const k = location.hash.slice(1);
    if (!list) {
      if (!/^[\w-]{22}$/.test(k)) return [];
      const raw = Uint8Array.from(atob(k.replace(/-/g, '+').replace(/_/g, '/')), ch => ch.charCodeAt(0)), box = new Uint8Array(await (await fetch('memories.bin?v=1')).arrayBuffer());
      const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
      list = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: box.slice(0, 12) }, key, box.slice(12))));
    }
    return await Promise.all(list.map(async (b, i) => { const im = new Image(); im.alt = `Photo ${i + 1} of ${list.length}`; im.src = 'data:image/jpeg;base64,' + b; await im.decode(); return im; }));
  } catch (e) { return []; }
})();
const TILT = [-3, 2.5, -2, 3, -2.5, 1.5]; let prints = [], shown = -1, spread = false;
function arrange() { // one big print at a time, then all of them together
  const top = 66, low = H - (spread ? 128 : 34), h = Math.min(low - top - 14, (Math.min(W, 900) - 64) * 16 / 9), w = h * 9 / 16, n = prints.length;
  const rows = W > H ? 1 : 2, cols = Math.ceil(n / rows), cw = Math.min((W - 24) / cols, 230), th = Math.min((low - top) / rows - 10, (cw - 10) * 16 / 9), tw = th * 9 / 16;
  prints.forEach((p, i) => {
    let x = W / 2, y = (top + low) / 2, s = 1, r = TILT[i], o = 1;
    if (spread) { x += (i % cols - (cols - 1) / 2) * (tw + 10); y += ((i / cols | 0) - (rows - 1) / 2) * (th + 10); s = th / h; r *= .6; }
    else if (i > shown) { y = H * 1.1; s = .35; r *= 5; o = 0; } else if (i < shown) { s = .94; r = TILT[i] * 2.2; o = i < shown - 2 ? 0 : 1; }
    p.style.width = w + 'px'; p.style.height = h + 'px'; p.style.opacity = o; p.style.transform = `translate(${x - w / 2}px,${y - h / 2}px) rotate(${r}deg) scale(${s})`;
  });
}
addEventListener('resize', () => prints.length && arrange());
async function memories() {
  const P = await Promise.race([photos, wait(8000).then(() => [])]); if (!P.length) return;
  $('#last').classList.add('out'); await wait(1500); $('#last').hidden = true;
  hope.textContent = 'Our memories.'; hope.classList.remove('away'); await wait(3000); hope.classList.add('away'); await wait(900); hope.textContent = '';
  const A = $('#album'); prints = P.map(im => { const d = document.createElement('div'); d.className = 'print'; d.append(im); A.append(d); return d; }); A.hidden = false; arrange(); void A.offsetWidth;
  for (shown = 0; shown < prints.length; shown++) { arrange(); snd.bell(); await wait(4600); }
  spread = true; arrange(); await wait(1900);
}
$('#again').addEventListener('click', e => { e.stopPropagation(); location.reload(); });
for (const ev of ['pointerdown', 'click']) addEventListener(ev, e => { if (!e.target.closest('#sound')) snd.wake(); });
size(); requestAnimationFrame(frame); story();
})();
