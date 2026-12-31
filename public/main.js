(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- sky: stars, lanterns, fireworks, confetti ---------- */
const cv = $('#fx'), c = cv.getContext('2d');
let W, H, stars = [], lanterns = [], sparks = [], shells = [], paper = [], shoot = null;
const HUES = ['#ffd275', '#ff9ec7', '#c9a6ff', '#fff3cf', '#ff8f7a', '#9fb4ff'];

function size() {
  const d = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
  stars = Array.from({ length: Math.min(190, W * H / 3600 | 0) }, () => {
    const big = Math.random() < .13;
    return { x: R(0, W), y: R(0, H), r: big ? R(2.6, 5) : R(.5, 1.4), big, p: R(0, 6.3), s: R(.6, 2) };
  });
}
addEventListener('resize', () => { if (innerWidth !== W || Math.abs(innerHeight - H) > 140) size(); });

const art = document.createElement('canvas');
(() => { // one lantern, drawn once and reused
  art.width = 160; art.height = 200; const g = art.getContext('2d');
  let gl = g.createRadialGradient(80, 100, 8, 80, 100, 80);
  gl.addColorStop(0, 'rgba(255,190,90,.55)'); gl.addColorStop(.5, 'rgba(255,170,80,.18)'); gl.addColorStop(1, 'rgba(255,160,80,0)');
  g.fillStyle = gl; g.fillRect(0, 0, 160, 200);
  gl = g.createRadialGradient(80, 134, 4, 80, 110, 66);
  gl.addColorStop(0, '#fffce6'); gl.addColorStop(.4, '#ffdf8a'); gl.addColorStop(1, '#f0913a');
  g.fillStyle = gl; g.beginPath(); g.moveTo(55, 62); g.quadraticCurveTo(80, 52, 105, 62); g.lineTo(114, 136); g.quadraticCurveTo(80, 150, 46, 136); g.closePath(); g.fill();
  g.fillStyle = 'rgba(120,40,60,.35)'; g.beginPath(); g.ellipse(80, 138, 31, 6, 0, 0, 7); g.fill();
})();
function lantern(o = {}) { lanterns.push({ x: R(.04, .96) * W, y: H + 60, s: R(.16, .5), v: R(16, 34), p: R(0, 6), ...o }); }

function boom(x, y, o = {}) {
  const n = (o.n || 74) * (calm ? .4 : 1), col = o.col || pick(HUES), col2 = pick(HUES), sp = o.sp || R(130, 230), heart = o.heart;
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.283; let vx, vy;
    if (heart) { const k = sp / 15; vx = 16 * Math.sin(a) ** 3 * k; vy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * k; }
    else { const v = sp * (i % 3 ? R(.82, 1) : R(.3, .6)); vx = Math.cos(a) * v; vy = Math.sin(a) * v; }
    sparks.push({ x, y, px: x, py: y, vx, vy, life: 0, max: R(1.1, 1.9), col: i % 3 ? col : col2, w: R(1.2, 2.3), g: 46, drag: 1.5 });
  }
  sparks.push({ flash: 1, x, y, life: 0, max: .5, col });
  snd.boom();
}
function shell(x, y, cb, o = {}) { shells.push({ x: o.x ?? x, y: o.y ?? H + 8, sx: o.x ?? x, sy: o.y ?? H + 8, tx: x, ty: y, t: 0, d: o.d || .95, cb: cb || (() => boom(x, y)) }); }
function confetti(x, y, n = 90) {
  for (let i = 0; i < n * (calm ? .3 : 1); i++) {
    const a = R(-2.35, -.8), v = R(260, 760);
    paper.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: R(0, 6), vr: R(-9, 9), w: R(5, 10), h: R(7, 14), col: pick(HUES), life: 0, max: R(2.4, 4) });
  }
}

/* sparks fly in and hold the shape of "2027" */
let year = null;
function spell(box) {
  const o = document.createElement('canvas'), w = Math.min(W * .86, 640), h = Math.min(w * .42, box.height || 200);
  o.width = w; o.height = h; const g = o.getContext('2d', { willReadFrequently: true });
  g.font = `800 ${Math.min(h * .98, w * .4)}px Jakarta, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('2027', w / 2, h / 2 + h * .03);
  const d = g.getImageData(0, 0, o.width, o.height).data, st = Math.max(5, Math.round(w / 88)), pts = [];
  const ox = (W - w) / 2, oy = box.top + (box.height - h) / 2;
  for (let y = 0; y < o.height; y += st) for (let x = 0; x < o.width; x += st) if (d[(y * o.width + x) * 4 + 3] > 130) {
    const a = R(0, 6.28), k = R(20, 330);
    pts.push({ tx: ox + x, ty: oy + y, x: W / 2 + Math.cos(a) * k, y: oy + h / 2 + Math.sin(a) * k, p: R(0, 6.3), d: R(0, .5), r: R(1.3, 2.3), col: pick(['#ffd275', '#fff3cf', '#ffe3a1', '#ffbf5e']) });
  }
  year = { t: 0, pts };
}

let last = 0, clock = 0;
function frame(now) {
  const dt = Math.min(.04, (now - last) / 1000 || 0); last = now; clock += dt;
  c.clearRect(0, 0, W, H);
  for (const s of stars) {
    c.globalAlpha = calm ? .75 : .45 + .5 * Math.sin(clock * s.s + s.p); if (c.globalAlpha < .06) continue; c.fillStyle = '#efe6ff';
    if (s.big) { const r = s.r, q = r * .16; c.beginPath(); c.moveTo(s.x, s.y - r * 1.5); c.quadraticCurveTo(s.x + q, s.y - q, s.x + r, s.y); c.quadraticCurveTo(s.x + q, s.y + q, s.x, s.y + r * 1.5); c.quadraticCurveTo(s.x - q, s.y + q, s.x - r, s.y); c.quadraticCurveTo(s.x - q, s.y - q, s.x, s.y - r * 1.5); c.fill(); }
    else { c.beginPath(); c.arc(s.x, s.y, s.r, 0, 7); c.fill(); }
  }
  if (!calm) {
    if (!shoot && Math.random() < dt / 7) shoot = { x: R(.2, 1) * W, y: R(0, .3) * H, t: 0 };
    if (shoot) { shoot.t += dt; const k = shoot.t / .9, x = shoot.x - k * 260, y = shoot.y + k * 120, g = c.createLinearGradient(x, y, x + 90, y - 42); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(210,190,255,0)'); c.globalAlpha = Math.sin(Math.min(1, k) * 3.14); c.strokeStyle = g; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 90, y - 42); c.stroke(); if (k >= 1) shoot = null; }
  }
  c.globalAlpha = 1;
  lanterns = lanterns.filter(l => l.y > -120);
  for (const l of lanterns) { l.y -= l.v * dt * (l.boost || 1); const x = l.x + Math.sin(clock * .5 + l.p) * 14; const off = Math.max(Math.abs(x - W / 2) - Math.min(W * .4, 360), Math.max(H * .06 - l.y, l.y - H * .9)), dim = l.lead ? 1 : .16 + .84 * Math.max(0, Math.min(1, off / 60 + .35)); /* fade behind the words */
    c.globalAlpha = Math.min(1, .8 + .15 * Math.sin(clock * 5 + l.p)) * dim; c.save(); c.translate(x, l.y); c.rotate(Math.sin(clock * .7 + l.p) * .07); c.drawImage(art, -80 * l.s, -100 * l.s, 160 * l.s, 200 * l.s); c.restore(); }

  c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  shells = shells.filter(s => {
    s.t += dt / s.d; const e = 1 - (1 - Math.min(1, s.t)) ** 2; s.x = s.sx + (s.tx - s.sx) * e; s.y = s.sy + (s.ty - s.sy) * e;
    sparks.push({ x: s.x, y: s.y, px: s.x, py: s.y, vx: R(-14, 14), vy: R(20, 70), life: 0, max: R(.3, .7), col: '#ffd98f', w: 1.6, g: 20, drag: 1 });
    if (s.t >= 1) { s.cb(); return false; } return true;
  });
  sparks = sparks.filter(p => (p.life += dt) < p.max);
  for (const p of sparks) {
    const k = 1 - p.life / p.max;
    if (p.flash) { const r = 130, g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g.addColorStop(0, p.col); g.addColorStop(1, 'rgba(90,40,200,0)'); c.globalAlpha = k * .5; c.fillStyle = g; c.fillRect(p.x - r, p.y - r, r * 2, r * 2); continue; }
    const f = Math.exp(-p.drag * dt); p.vx *= f; p.vy = p.vy * f + p.g * dt; p.px = p.x; p.py = p.y; p.x += p.vx * dt; p.y += p.vy * dt;
    c.globalAlpha = Math.min(1, k * 1.5); c.strokeStyle = p.col; c.lineWidth = p.w; c.beginPath(); c.moveTo(p.x - p.vx * .045, p.y - p.vy * .045); c.lineTo(p.x, p.y); c.stroke();
  }
  c.globalCompositeOperation = 'source-over';
  if (year) {
    year.t += dt;
    for (const p of year.pts) {
      const k = Math.max(0, Math.min(1, (year.t - p.d) / 1.7)), e = calm ? 1 : 1 - (1 - k) ** 3;
      const x = p.x + (p.tx - p.x) * e, y = p.y + (p.ty - p.y) * e;
      c.globalAlpha = Math.min(1, k * 3) * (calm ? 1 : .8 + .2 * Math.sin(clock * 3 + p.p)); c.fillStyle = p.col; c.beginPath(); c.arc(x, y, p.r, 0, 7); c.fill();
    }
  }
  paper = paper.filter(p => (p.life += dt) < p.max && p.y < H + 30);
  for (const p of paper) {
    const f = Math.exp(-1.9 * dt); p.vx *= f; p.vy = p.vy * f + 420 * dt; p.x += p.vx * dt + Math.sin(p.life * 4 + p.r) * .6; p.y += p.vy * dt; p.r += p.vr * dt;
    c.globalAlpha = Math.min(1, (p.max - p.life) * 2); c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.scale(1, Math.cos(p.life * 7 + p.w)); c.fillStyle = p.col; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); c.restore();
  }
  c.globalAlpha = 1;
  requestAnimationFrame(frame);
}

/* ---------- sound: made in the browser, starts on her first tap ---------- */
const snd = (() => {
  let ac, out, on = false, timer, step = 0;
  const chords = [[220, 277.18, 329.63, 415.3], [184.99, 220, 277.18, 329.63], [146.83, 220, 277.18, 369.99], [164.81, 207.65, 246.94, 329.63]];
  function tone(f, t, len, vol, type = 'sine', att = .01) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .05); }
  function bar() { if (!on || document.hidden) return; const ch = chords[step++ % 4], t = ac.currentTime + .05; ch.forEach(f => tone(f / 2, t, 4.6, .035, 'triangle', 1.1)); [0, 2, 1, 3, 2, 3, 1, 2].forEach((n, i) => { if (i % 2 === 0 || Math.random() < .65) tone(ch[n] * 2, t + i * .5, 1.8, .045); }); }
  function noise(len, freq, vol) { if (!on) return; const t = ac.currentTime, b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol; s.connect(f).connect(g).connect(out); s.start(t); }
  const btn = $('#sound');
  function set(v) {
    try {
      if (v && !ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.connect(ac.destination); }
      on = v; if (ac) { ac.resume(); out.gain.setTargetAtTime(v ? .9 : 0, ac.currentTime, .15); }
      clearInterval(timer); if (v) { bar(); timer = setInterval(bar, 4000); }
    } catch (e) { on = false; }
    btn.setAttribute('aria-pressed', on);
  }
  btn.onclick = () => set(!on);
  return { start() { if (btn.hidden) { btn.hidden = false; set(true); } }, boom: () => noise(.9, 520, .3), pop: () => noise(.22, 2600, .4),
    clink() { if (on) [2093, 3136, 4699].forEach((f, i) => tone(f, ac.currentTime + i * .012, 1.5, .07)); } };
})();

/* ---------- scenes ---------- */
$$('.words').forEach(el => { // split text into words that light up one by one
  const walk = n => [...n.childNodes].forEach(k => { if (k.nodeType === 3) { const f = document.createDocumentFragment(); k.data.split(/(\s+)/).forEach(t => { if (!t.trim()) return f.append(t); const s = document.createElement('span'); s.className = 'w'; s.textContent = t; f.append(s); }); k.replaceWith(f); } else walk(k); });
  walk(el);
});
let run = 0, cur = $('#s-hello');
const live = id => run === id;
async function write(scene, id, gap = 95) {
  for (const el of scene.querySelectorAll('.words')) { for (const w of el.querySelectorAll('.w')) { if (!live(id)) return; w.classList.add('in'); await wait(calm ? 0 : gap); } await wait(calm ? 0 : 420); }
}
const reveal = s => s.querySelector('.after')?.classList.add('show');
async function go(name, pause = 0) {
  const id = ++run, next = $('#s-' + name);
  cur.classList.add('out'); await wait(620 + pause); if (!live(id)) return;
  cur.hidden = true; cur.classList.remove('out');
  next.querySelectorAll('.w').forEach(w => w.classList.remove('in')); next.querySelector('.after')?.classList.remove('show');
  cur = next; next.hidden = false; next.scrollTop = 0; next.focus({ preventScroll: true });
  enter[name]?.(id, next);
}
const show = n => { for (let i = 0; i < n; i++) setTimeout(() => { const x = R(.14, .86) * W, y = R(.12, .42) * H; shell(x, y, () => boom(x, y, { heart: Math.random() < .25 })); }, i * 430); };

const WISHES = ['Everything you have been wishing for', 'A happiness that stays', 'Good news, again and again'];
const CARDS = ['Laugh until your stomach hurts', 'Never have to doubt yourself', 'Tick off your whole list'];
const COL = [['#ff5f8f', '#c42566'], ['#a06bff', '#5a2bc4'], ['#ff9a5c', '#d4552f']];
const rocketSVG = ([a, b], i) => `<svg viewBox="0 0 64 190" width="64" height="190" aria-hidden="true"><path d="M32 100v86" stroke="#ffdf8a" stroke-width="4" stroke-linecap="round"/><path d="M32 4 52 40H12z" fill="#ffd275"/><rect x="15" y="40" width="34" height="80" rx="4" fill="${a}"/><path d="M39 40h6a4 4 0 0 1 4 4v72a4 4 0 0 1-4 4h-6z" fill="${b}"/><path d="M15 52h34M15 108h34" stroke="#ffe6a8" stroke-width="5"/><path d="M32 67l3.6 8.6 9.2.7-7 6 2.2 9L32 86.400l-8 4.900 2.200-9-7-6 9.200-.7z" fill="#fff3cf"/></svg>`;

const enter = {
  note: async (id, s) => { await wait(500); await write(s, id); if (live(id)) reveal(s); },
  rockets: (id, s) => {
    let left = 3; $('#wish').innerHTML = '<span class="hint">Tap a rocket</span>'; const box = $('#rockets'); box.replaceChildren();
    WISHES.forEach((text, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'rocket'; b.setAttribute('aria-label', `Launch rocket ${i + 1}`); b.innerHTML = rocketSVG(COL[i], i);
      b.onclick = () => {
        if (b.classList.contains('gone')) return; b.classList.add('gone'); b.disabled = true;
        const r = b.getBoundingClientRect(), w = $('#wish').getBoundingClientRect(), x = W / 2 + (i - 1) * 40, y = w.top + w.height / 2;
        shell(x, y, () => { boom(x, y, { col: COL[i][0], n: 100, sp: 240, heart: i === 1 }); if (!live(id)) return; const t = document.createElement('b'); t.textContent = text; $('#wish').replaceChildren(t); if (!--left) setTimeout(() => live(id) && reveal(s), 1500); }, { x: r.left + r.width / 2, y: r.top + 20, d: .8 });
        const nx = box.querySelector('.rocket:not(.gone)'); if (nx && b.matches(':focus-visible')) nx.focus();
      };
      box.append(b);
    });
  },
  popper: (id, s) => {
    let n = 0; const p = $('#popper'), box = $('#cards'); box.replaceChildren(); p.classList.remove('done'); p.querySelector('.hint').textContent = 'Tap to pop';
    p.onclick = () => {
      if (n >= CARDS.length) return; const r = p.getBoundingClientRect(); snd.pop(); confetti(r.left + r.width / 2, r.top + 16);
      p.classList.remove('kick'); void p.offsetWidth; p.classList.add('kick');
      const d = document.createElement('div'), t = document.createElement('span'); d.className = 'card'; d.style.setProperty('--r', [-4, 3, -1.5][n] + 'deg'); t.textContent = CARDS[n]; d.append(t); box.append(d);
      n++; p.querySelector('.hint').textContent = 'Pop it again';
      if (n === CARDS.length) setTimeout(() => { if (live(id)) { p.classList.add('done'); reveal(s); } }, 1300);
    };
  },
  toast: (id, s) => {
    const g = $('#glasses'); g.classList.remove('clink');
    const clink = () => { if (g.classList.contains('clink')) return; g.classList.add('clink'); setTimeout(() => { if (!live(id)) return; snd.clink(); const r = g.getBoundingClientRect(); boom(r.left + r.width / 2, r.top + r.height * .24, { n: 34, sp: 120, col: '#ffe3a1' }); }, 260); setTimeout(() => g.classList.remove('clink'), 900); setTimeout(() => live(id) && reveal(s), 1100); };
    g.onclick = clink; setTimeout(() => live(id) && !s.querySelector('.after').classList.contains('show') && clink(), 5000);
  },
  lantern: () => { const f = $('#lantern'); f.classList.remove('fly'); $('#w').value = ''; f.dataset.sent = ''; },
  end: async (id, s) => {
    document.body.classList.add('is-dawn'); await document.fonts.ready; await wait(900); if (!live(id)) return;
    spell(s.querySelector('.gap2027').getBoundingClientRect()); show(calm ? 2 : 7); for (let i = 0; i < 12; i++) setTimeout(() => lantern({ boost: 1.6 }), i * 260);
    await wait(2300); await write(s, id, 130); if (!live(id)) return; reveal(s);
    while (live(id) && !calm) { await wait(R(1800, 3400)); if (live(id) && !document.hidden) { const x = pick([R(.05, .25), R(.75, .95)]) * W, y = R(.06, .3) * H; shell(x, y, () => boom(x, y, { n: 54, heart: Math.random() < .35 })); } }
  }
};
$('#lantern').addEventListener('submit', e => {
  e.preventDefault(); const f = e.target; if (f.dataset.sent) return; f.dataset.sent = 1; $('#w').blur();
  const btn = $('#s-lantern .btn'), r = f.getBoundingClientRect(); f.classList.add('fly'); btn.style.visibility = 'hidden';
  for (let i = 0; i < 10; i++) setTimeout(() => lantern({ x: r.left + r.width / 2 + R(-.5, .5) * W, boost: 3, lead: 1 }), 250 + i * 190);
  setTimeout(() => { go('end'); btn.style.visibility = ''; }, calm ? 600 : 3300);
});
$('#w').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#lantern').requestSubmit(); } });
$$('[data-act]').forEach(b => b.addEventListener('click', () => {
  const a = b.dataset.act;
  if (a === 'open') { snd.start(); lantern({ x: W / 2, y: H * .7, s: .9, v: 90, lead: 1 }); show(5); return go('note', 2300); }
  if (a === 'again') { document.body.classList.remove('is-dawn'); year = null; return go('hello'); }
  go(a);
}));

size(); for (let i = 0; i < 9; i++) lantern({ y: R(.1, 1.05) * H });
setInterval(() => { if (!document.hidden && lanterns.length < 13) lantern(); }, 2300);
requestAnimationFrame(frame);
})();
