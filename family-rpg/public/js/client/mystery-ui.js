// 謎解きの扉: 調べる 窓の 中の 図（MY_VIEWS … 見るだけ）と 仕掛け（MY_UIS … さわれる）。答えは 持たない（合って いるかは サーバー）
//   MY_VIEWS[k] = (v, h) => 要素 ／ MY_UIS[k] = (ui, h) => 要素
//   h = { el, act(a, v) サーバーへ, sfx(name), audio, game, mem … この 仕掛けの 今の 形（窓を 閉じても 残る）, go(文字, () => 値 | null, () => はじめの 形の ままか) … 下の 大きな ボタン（null・はじめの 形の 間は 押せない。はじめの 形が 答えに なる ことの ある 本の台・大時計には 付けない）, paint() … 大きな ボタンの 見直し }
import { el } from './ui/dom.js';
import { SYM, COL, AZ, TONES, ROWS, beam } from '../shared/mystery-puzzles.js';
import { brush, mark } from './render/mystery-kit.js';

export const COLS = [['#ff9c98', '#e24448', '#8c1c2c'], ['#9cd0ff', '#3c84ec', '#1c3c90'], ['#fff2a0', '#f2c430', '#94640c'], ['#a4f0a4', '#3cb054', '#186030'], ['#dcb4ff', '#9c5cdc', '#50247c'], ['#ffffff', '#e8e8f0', '#9898ac']];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const LINE = '#1a1220';

// ───── 絵の 道具 ─────
// w×h の ざひょうで かく 板（ぼやけない ように、2〜3倍で かく）
export function board(w, h, draw, cls = '') {
  const c = el('canvas', { class: `my-bd ${cls}` }), k = Math.min(3, Math.max(2, globalThis.devicePixelRatio || 1));
  c.width = Math.round(w * k); c.height = Math.round(h * k); c.style.aspectRatio = `${w} / ${h}`; c.style.width = `${Math.round(w * 1.15)}px`;
  const x = c.getContext('2d'); c.redraw = () => { x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, w, h); x.lineJoin = x.lineCap = 'round'; draw(x); }; c.redraw();
  return c;
}
const text = (x, t, a, b, s, col = '#3a2a1c', al = 'center') => { x.font = `bold ${s}px 'KizunaGothic','Hiragino Kaku Gothic ProN','Noto Sans JP',sans-serif`; x.textAlign = al; x.textBaseline = 'middle'; x.fillStyle = col; x.fillText(t, a, b); };
const sym = (x, i, a, b, r, col) => mark(brush(x, true), i, a, b, r, col === undefined ? undefined : COLS[col], { lw: Math.max(1, r * 0.1) });
export const symEl = (i, size = 34, col) => { const c = board(40, 40, (x) => sym(x, i, 20, 20, 15, col)); c.style.width = `${size}px`; c.setAttribute('role', 'img'); c.setAttribute('aria-label', (col === undefined ? '' : `${COL[col]}の`) + SYM[i]); return c; };
function gem(x, i, a, b, r) { const [l, m, d] = COLS[i], p = range(6).map((k) => [a + Math.cos(k * Math.PI / 3 - Math.PI / 6) * r, b + Math.sin(k * Math.PI / 3 - Math.PI / 6) * r]); x.beginPath(); p.forEach(([u, v], k) => (k ? x.lineTo(u, v) : x.moveTo(u, v))); x.closePath(); const g = x.createLinearGradient(a - r, b - r, a + r, b + r); g.addColorStop(0, l); g.addColorStop(0.5, m); g.addColorStop(1, d); x.fillStyle = g; x.fill(); x.strokeStyle = LINE; x.lineWidth = r * 0.12; x.stroke(); x.beginPath(); x.moveTo(a - r * 0.4, b - r * 0.35); x.lineTo(a + r * 0.2, b - r * 0.6); x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = r * 0.16; x.stroke(); }
const gemEl = (i, size = 30) => { const c = board(40, 40, (x) => gem(x, i, 20, 20, 16)); c.style.width = `${size}px`; return c; };
function paper(x, w, h, col = ['#fbf1d8', '#ecd9ae']) { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); x.fillStyle = g; x.beginPath(); x.roundRect(1, 1, w - 2, h - 2, 4); x.fill(); x.strokeStyle = 'rgba(90,60,30,.7)'; x.lineWidth = 1.5; x.stroke(); }
const label = (h, t) => h.el('div', { class: 'my-cap', text: t });

// ───── 見るだけの 図 ─────
export const MY_VIEWS = {
  lamp: (v) => { const n = v.s.length, w = n * 40 + 16; return board(w, 66, (x) => { x.fillStyle = '#141a34'; x.beginPath(); x.roundRect(0, 0, w, 66, 6); x.fill(); v.s.forEach((c, i) => { const a = 28 + i * 40; if (c < 0) { x.beginPath(); x.arc(a, 25, 14, 0, 7); x.fillStyle = '#2a3150'; x.fill(); x.strokeStyle = '#5a628c'; x.setLineDash([3, 4]); x.lineWidth = 1.5; x.stroke(); x.setLineDash([]); text(x, '？', a, 25, 14, '#98a0c8'); } else { const g = x.createRadialGradient(a, 25, 2, a, 25, 21); g.addColorStop(0, '#fff'); g.addColorStop(0.35, COLS[c][1]); g.addColorStop(1, `${COLS[c][1]}00`); x.fillStyle = g; x.beginPath(); x.arc(a, 25, 21, 0, 7); x.fill(); x.fillStyle = COLS[c][1]; x.beginPath(); x.arc(a, 25, 13, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 1.5; x.stroke(); text(x, COL[c], a, 25.5, 13, c === 2 || c === 5 ? '#3a2a08' : '#fff'); } text(x, String(i + 1), a, 55, 12, '#ffd66b'); }); }); },
  scale: (v, h) => h.el('div', { class: 'my-eqs' }, v.l.map((q) => {
    const w = 210; return board(w, 84, (x) => {
      paper(x, w, 84); x.strokeStyle = '#6a4a22'; x.lineWidth = 3; x.beginPath(); x.moveTo(40, 50); x.lineTo(170, 50); x.moveTo(105, 46); x.lineTo(105, 74); x.moveTo(88, 75); x.lineTo(122, 75); x.stroke();
      const side = (l, k, c) => { const n = l.length + (k ? 1 : 0); l.forEach((s, i) => sym(x, s, c + (i - (n - 1) / 2) * 27, 34, 11)); if (k) { const a = c + (l.length - (n - 1) / 2) * 27; x.fillStyle = '#5c6472'; x.beginPath(); x.roundRect(a - 11, 24, 22, 22, 3); x.fill(); x.strokeStyle = LINE; x.lineWidth = 1.2; x.stroke(); text(x, String(k), a, 35.5, 14, '#fff'); } };
      side(q.l, 0, 48); side(q.r, q.k, 162);
    });
  })),
  // 楽譜: 下の 線ほど 低い 音。▶ で 音も 聞ける
  score: (v, h) => {
    const w = 44 + v.l.length * 40, H = 26 + v.n * 18, y = (p) => 14 + (v.n - 1 - p) * 18;
    let on = -1; const c = board(w, H + 18, (x) => { paper(x, w, H + 18); for (const p of range(v.n)) { x.strokeStyle = 'rgba(80,60,40,.65)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(12, y(p)); x.lineTo(w - 10, y(p)); x.stroke(); } v.l.forEach((p, i) => { const a = 40 + i * 40; x.fillStyle = on === i ? '#d8442c' : '#2c1c10'; x.beginPath(); x.ellipse(a, y(p), 9, 6.5, -0.3, 0, 7); x.fill(); text(x, String(v.from + i + 1), a, H + 4, 12, '#7a5a30'); }); });
    const play = () => { v.l.forEach((p, i) => { h.audio?.tone(TONES[p], 0.9, { type: 'triangle', vol: 0.16, delay: i * 0.5 }); setTimeout(() => { on = i; c.redraw(); }, i * 500); }); setTimeout(() => { on = -1; c.redraw(); }, v.l.length * 500 + 200); };
    return h.el('div', { class: 'my-col' }, c, h.el('button', { class: 'btn', text: '♪ 音を聞く', onclick: play }));
  },
  bells: (v) => { const w = v.l.length * 52 + 12; return board(w, 80, (x) => { paper(x, w, 80); v.l.forEach((s, i) => { const a = 32 + i * 52, r = 24 - i * 3; x.beginPath(); x.moveTo(a - r, 66); x.quadraticCurveTo(a - r * 0.8, 62 - r * 1.9, a, 62 - r * 2); x.quadraticCurveTo(a + r * 0.8, 62 - r * 1.9, a + r, 66); x.closePath(); const g = x.createLinearGradient(a - r, 0, a + r, 0); g.addColorStop(0, '#ffe9a0'); g.addColorStop(0.5, '#d8a038'); g.addColorStop(1, '#885818'); x.fillStyle = g; x.fill(); x.strokeStyle = LINE; x.lineWidth = 1.4; x.stroke(); sym(x, s, a, 65 - r * 0.85, r * 0.46); }); }); },
  pairs: (v, h) => h.el('div', { class: 'my-pairs' }, v.l.map(([a, t]) => h.el('span', {}, v.by === 'sym' ? symEl(a, 30) : dots(a), h.el('b', { text: t })))),
  grid: (v) => gridView(v),
  // 星座の 図（白く 大きい 星は、もう 1まいにも ある）
  const: (v) => { const S = 28, w = S * 5 + 16; return board(w, w, (x) => { x.fillStyle = '#101a3c'; x.beginPath(); x.roundRect(0, 0, w, w, 5); x.fill(); x.strokeStyle = 'rgba(150,170,230,.28)'; x.lineWidth = 1; for (const i of range(6)) { x.beginPath(); x.moveTo(8 + i * S, 8); x.lineTo(8 + i * S, w - 8); x.moveTo(8, 8 + i * S); x.lineTo(w - 8, 8 + i * S); x.stroke(); } for (const [a, b, big] of v.l) star(x, 8 + (a + 0.5) * S, 8 + (b + 0.5) * S, big ? 12 : 7, big ? '#ffffff' : '#ffd66b'); }); },
};
const star = (x, a, b, r, col) => { const g = x.createRadialGradient(a, b, 1, a, b, r * 1.8); g.addColorStop(0, `${col}bb`); g.addColorStop(1, `${col}00`); x.fillStyle = g; x.beginPath(); x.arc(a, b, r * 1.8, 0, 7); x.fill(); x.fillStyle = col; x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * 0.45 : r, t = -Math.PI / 2 + i * Math.PI / 5; x.lineTo(a + Math.cos(t) * q, b + Math.sin(t) * q); } x.fill(); };
const dots = (n) => { const c = board(40, 40, (x) => { const P = { 1: [[0, 0]], 2: [[-1, 0], [1, 0]], 3: [[-1, 0.8], [1, 0.8], [0, -0.9]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]] }[n]; x.fillStyle = '#f4ecd8'; x.beginPath(); x.roundRect(4, 4, 32, 32, 5); x.fill(); x.fillStyle = '#2a1c10'; for (const [a, b] of P) { x.beginPath(); x.arc(20 + a * 8, 20 + b * 8, 3.4, 0, 7); x.fill(); } }); c.style.width = '30px'; return c; };
function gridView(v) {
  const S = 32, M = v.az ? 20 : 6, w = v.w * S + M + 6, h = v.h * S + M + 6;
  return board(w, h, (x) => {
    paper(x, w, h);
    if (v.az) { for (const i of range(v.w)) text(x, AZ[i], M + (i + 0.5) * S, 11, 13, '#7a4a20'); for (const i of range(v.h)) text(x, String(i + 1), 11, M + (i + 0.5) * S, 13, '#7a4a20'); }
    x.strokeStyle = 'rgba(90,60,30,.55)'; x.lineWidth = 1; for (const i of range(v.w + 1)) { x.beginPath(); x.moveTo(M + i * S, M); x.lineTo(M + i * S, M + v.h * S); x.stroke(); } for (const i of range(v.h + 1)) { x.beginPath(); x.moveTo(M, M + i * S); x.lineTo(M + v.w * S, M + i * S); x.stroke(); }
    const at = (c) => [M + (c % v.w + 0.5) * S, M + (Math.floor(c / v.w) + 0.5) * S];
    if (v.line) { for (const c of v.line) { const [a, b] = at(c); x.fillStyle = 'rgba(90,150,80,.35)'; x.fillRect(a - S / 2 + 1, b - S / 2 + 1, S - 2, S - 2); } x.strokeStyle = '#2e6a34'; x.lineWidth = 4; x.beginPath(); v.line.forEach((c, i) => (i ? x.lineTo(...at(c)) : x.moveTo(...at(c)))); x.stroke(); const [a, b] = at(v.line[0]); x.fillStyle = '#2e6a34'; x.beginPath(); x.arc(a, b, 6, 0, 7); x.fill(); } else for (const c of v.on || []) { const [a, b] = at(c); x.strokeStyle = '#b02c2c'; x.lineWidth = 4; x.beginPath(); x.moveTo(a - 8, b - 8); x.lineTo(a + 8, b + 8); x.moveTo(a + 8, b - 8); x.lineTo(a - 8, b + 8); x.stroke(); }
    v.cell?.forEach((q, c) => sym(x, q[0], ...at(c), 11.5, q[1])); v.gem?.forEach((q, c) => { if (q >= 0) gem(x, q, ...at(c), 11); });
  });
}

// ───── さわれる 仕掛け ─────
const btn = (h, cls, kids, fn, name) => h.el('button', { class: cls, 'aria-label': name, onclick: (e) => { e.stopPropagation(); fn(); } }, kids);
// ます目・星・鏡: 絵の 上に ボタンを 置く（r … [左, 上, はば, 高さ] を 絵の ざひょうで）
function overlay(h, c, w, H, list) {
  const box = h.el('div', { class: 'my-ov' }, c); box.style.setProperty('--ar', w / H);
  for (const b of list) { const e = btn(h, `my-hit ${b.cls || ''}`, b.kids || [], b.fn, b.name); const [X, Y, W, T] = b.r; Object.assign(e.style, { left: `${(X + 1) / w * 100}%`, top: `${(Y + 1) / H * 100}%`, width: `${(W - 2) / w * 100}%`, height: `${(T - 2) / H * 100}%` }); /* 1ずつ 内がわ … くっつくと、十字キーの 下が ななめに 行く（ui/padnav.js） */ b.e = e; box.append(e); }
  return box;
}
const toggle = (l, i, max) => { const k = l.indexOf(i); if (k >= 0) l.splice(k, 1); else { if (l.length >= max) l.shift(); l.push(i); } };
export const MY_UIS = {
  digit(ui, h) {
    const v = (h.mem.v ||= range(ui.n).map(() => 1)), out = range(ui.n).map((i) => h.el('b', { text: String(v[i]) }));
    const turn = (i, d) => { v[i] = (v[i] - 1 + d + 9) % 9 + 1; out[i].textContent = v[i]; h.sfx('click'); h.paint(); };
    h.go('この番号で開ける', () => [...v], () => v.every((x) => x === 1)); // 同じ 数字は 2度 使わない
    return h.el('div', { class: 'my-dig' }, range(ui.n).map((i) => h.el('div', {}, h.el('small', { text: AZ[i] }), btn(h, 'btn', '▲', () => turn(i, 1), `${AZ[i]}を上げる`), out[i], btn(h, 'btn', '▼', () => turn(i, -1), `${AZ[i]}を下げる`))));
  },
  order(ui, h) {
    const m = h.mem; m.v ||= range(ui.n); m.p = -1; const row = h.el('div', { class: 'my-books' });
    const paint = () => row.replaceChildren(...m.v.map((c, i) => { const b = btn(h, m.p === i ? 'on' : '', [h.el('span', { text: COL[c] })], () => { if (m.p < 0) { m.p = i; h.sfx('cursor'); } else { [m.v[m.p], m.v[i]] = [m.v[i], m.v[m.p]]; m.p = -1; h.sfx('click'); } paint(); h.focus(row.children[i]); }, `左から${i + 1}冊目　${COL[c]}`); b.style.setProperty('--c', COLS[c][1]); b.style.setProperty('--t', c === 2 || c === 5 ? '#2a1c08' : '#fff'); return b; }));
    paint(); h.go('この並びにする', () => [...m.v]);
    return h.el('div', { class: 'my-col' }, row, label(h, '2冊を順に選ぶと、入れ替わる'));
  },
  lever(ui, h) {
    const v = (h.mem.v ||= range(ui.n).map(() => 0)), l = range(ui.n).map((i) => btn(h, '', [h.el('small', { text: `${i + 1}番` }), h.el('i'), h.el('b')], () => { v[i] ^= 1; h.sfx('click'); paint(); h.paint(); }, `${i + 1}番のレバー`));
    const paint = () => l.forEach((b, i) => { b.classList.toggle('up', !!v[i]); /* className を 書きかえると、コントローラーの 印（pad-focus）が 消える */ b.lastChild.textContent = v[i] ? '上' : '下'; }); paint(); h.go('取っ手を引く', () => [...v], () => !v.some(Boolean)); // 答えは いつも 2本 いじょう 上
    return h.el('div', { class: 'my-lev' }, l);
  },
  seq(ui, h) {
    const v = (h.mem.v ||= []), row = h.el('div', { class: 'my-seq' }), icon = (i, s) => (ui.by === 'col' ? lampEl(ui.btns[i], s) : symEl(ui.btns[i], s));
    const paint = () => { row.replaceChildren(...range(ui.n).map((i) => h.el('span', { class: v[i] === undefined ? '' : 'in' }, v[i] === undefined ? String(i + 1) : icon(v[i], 26)))); h.paint(); };
    paint(); h.go('この順で決める', () => (v.length === ui.n ? [...v] : null));
    return h.el('div', { class: 'my-col' }, row, h.el('div', { class: 'my-btns' }, ui.btns.map((b, i) => btn(h, 'my-key', icon(i, 40), () => { if (ui.tone) h.audio?.tone(TONES[ui.tone[i]], 0.9, { type: 'triangle', vol: 0.2 }); else h.sfx('click'); if (v.length < ui.n) v.push(i); paint(); }, ui.by === 'col' ? COL[b] : SYM[b])), btn(h, 'btn', '1つ消す', () => { v.pop(); h.sfx('cancel'); paint(); })));
  },
  clock(ui, h) {
    const m = h.mem; m.h ??= 12; m.m ??= 0; const now = h.el('b', { class: 'my-now' });
    const c = board(150, 150, (x) => { const g = x.createRadialGradient(60, 50, 10, 75, 75, 74); g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#d8c49c'); x.fillStyle = g; x.beginPath(); x.arc(75, 75, 71, 0, 7); x.fill(); x.strokeStyle = '#8c5a18'; x.lineWidth = 7; x.stroke(); for (const i of range(12)) { const a = i * Math.PI / 6; text(x, String(i || 12), 75 + Math.sin(a) * 54, 75 - Math.cos(a) * 54, 14); } const hand = (a, l, w, col) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(75 - Math.sin(a) * 9, 75 + Math.cos(a) * 9); x.lineTo(75 + Math.sin(a) * l, 75 - Math.cos(a) * l); x.stroke(); }; hand((m.h % 12 + m.m / 60) * Math.PI / 6, 33, 7, '#2c1c10'); hand(m.m * Math.PI / 30, 50, 4, '#a83828'); x.fillStyle = '#2c1c10'; x.beginPath(); x.arc(75, 75, 5, 0, 7); x.fill(); });
    const set = (a, b) => { m.h = (m.h + a + 11) % 12 + 1; m.m = (m.m + b + 60) % 60; h.sfx('click'); paint(); }, paint = () => { c.redraw(); now.textContent = `${m.h}時${m.m ? `${m.m}分` : ''}`; };
    paint(); h.go('この時刻に合わせる', () => [m.h % 12, m.m]);
    const ctl = (t, a, b) => h.el('div', { class: 'r' }, h.el('small', { text: t }), btn(h, 'btn', '◀', () => set(-a, -b), `${t}をもどす`), btn(h, 'btn', '▶', () => set(a, b), `${t}を進める`));
    return h.el('div', { class: 'my-row' }, c, h.el('div', { class: 'my-ctl' }, now, ctl('短い針', 1, 0), ctl('長い針', 0, 5)));
  },
  mirror(ui, h) {
    const v = (h.mem.v ||= [...ui.v0]), S = 34, M = 30, w = ui.w * S + M * 2, H = ui.h * S + M * 2, mid = (a) => M + (a + 0.5) * S;
    const c = board(w, H, (x) => {
      x.fillStyle = '#17142c'; x.beginPath(); x.roundRect(0, 0, w, H, 6); x.fill(); x.fillStyle = '#26224a'; x.fillRect(M, M, ui.w * S, ui.h * S); x.strokeStyle = 'rgba(170,170,230,.2)'; x.lineWidth = 1; for (const i of range(ui.w + 1)) { x.beginPath(); x.moveTo(M + i * S, M); x.lineTo(M + i * S, H - M); x.moveTo(M, M + i * S); x.lineTo(w - M, M + i * S); x.stroke(); }
      for (const [d, p, s] of ui.outs) { const [a, b] = d === 0 ? [w - M / 2, mid(p)] : d === 2 ? [M / 2, mid(p)] : d === 1 ? [mid(p), H - M / 2] : [mid(p), M / 2]; x.fillStyle = '#4a3c28'; x.beginPath(); x.roundRect(a - 13, b - 13, 26, 26, 4); x.fill(); sym(x, s, a, b, 9); }
      ui.gems.forEach(([a, b, i]) => gem(x, i, mid(a), mid(b), 9));
      const b = beam(ui, v), P = [[M - 12, mid(ui.src)], ...b.path.map(([a, q]) => [mid(a), mid(q)])]; if (b.out) { const [d, p] = b.out; P.push(d === 0 ? [w - M + 2, mid(p)] : d === 2 ? [M - 2, mid(p)] : d === 1 ? [mid(p), H - M + 2] : [mid(p), M - 2]); }
      for (const [W, col] of [[9, 'rgba(255,220,90,.28)'], [3, '#fff0a0']]) { x.strokeStyle = col; x.lineWidth = W; x.beginPath(); P.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q))); x.stroke(); }
      x.fillStyle = '#ffd66b'; x.beginPath(); x.moveTo(4, mid(ui.src) - 9); x.lineTo(20, mid(ui.src)); x.lineTo(4, mid(ui.src) + 9); x.fill();
      ui.mir.forEach(([a, q], i) => { const s = v[i] ? 1 : -1; for (const [W, col] of [[8, LINE], [5, '#b8e4f4'], [1.6, '#ffffff']]) { x.strokeStyle = col; x.lineWidth = W; x.beginPath(); x.moveTo(mid(a) - 11, mid(q) - 11 * s); x.lineTo(mid(a) + 11, mid(q) + 11 * s); x.stroke(); } });
    });
    h.go('光を固定する', () => [...v], () => v.every((x, i) => x === ui.v0[i])); // はじめの 形は、ちがう 窓へ 行く
    return overlay(h, c, w, H, ui.mir.map(([a, b], i) => ({ r: [M + a * S, M + b * S, S, S], name: '鏡', fn: () => { v[i] ^= 1; h.sfx('click'); c.redraw(); h.paint(); } })).sort((p, q) => p.r[1] - q.r[1] || p.r[0] - q.r[0]));
  },
  scale(ui, h) {
    const v = (h.mem.v ||= []), l = ui.items.map((s, i) => btn(h, 'my-key', [symEl(s, 42), h.el('small', { text: SYM[s] })], () => { toggle(v, i, 9); h.sfx('click'); paint(); }, `${SYM[s]}の石`)), t = label(h, ''), paint = () => { l.forEach((b, i) => b.classList.toggle('on', v.includes(i))); t.textContent = v.length ? `のせた石：${[...v].sort((a, b) => a - b).map((i) => SYM[ui.items[i]]).join('・')}` : 'のせる石を選ぼう'; h.paint(); };
    h.go(`重さ${ui.goal}で決める`, () => (v.length ? [...v] : null)); paint();
    return h.el('div', { class: 'my-col' }, h.el('div', { class: 'my-btns' }, l), t);
  },
  kana(ui, h) {
    const m = h.mem; m.v ||= ''; const row = h.el('div', { class: 'my-seq kana' }), paint = () => { row.replaceChildren(...range(ui.n).map((i) => h.el('span', { class: m.v[i] ? 'in' : '' }, ui.code ? h.el('em', {}, symEl(ui.code[i][0], 24), dots(ui.code[i][1])) : null, m.v[i] || (ui.code ? '？' : String(i + 1))))); h.paint(); };
    const key = (c) => btn(h, '', c, () => { if (m.v.length < ui.n) m.v += c; h.sfx('click'); paint(); }), rows = [...ROWS.slice(0, 7), 'や　ゆ　よ', 'らりるれろ', 'わ　を　ん'];
    h.go('この言葉で開ける', () => (m.v.length === ui.n ? m.v : null)); paint();
    return h.el('div', { class: 'my-col' }, h.el('div', { class: 'my-row' }, row, btn(h, 'btn', '1字消す', () => { m.v = m.v.slice(0, -1); h.sfx('cancel'); paint(); })), h.el('div', { class: 'my-kana' }, rows.map((r) => h.el('div', {}, [...r].map((c) => (c === '　' ? h.el('u') : key(c)))))));
  },
  cells(ui, h) {
    const v = (h.mem.v ||= []), S = 34, M = 20, w = ui.w * S + M + 6, H = ui.h * S + M + 6, l = range(ui.w * ui.h).map((c) => ({ r: [M + (c % ui.w) * S, M + Math.floor(c / ui.w) * S, S, S], name: `${AZ[c % ui.w]}${Math.floor(c / ui.w) + 1}`, fn: () => { toggle(v, c, ui.n); h.sfx('click'); paint(); } }));
    const c = board(w, H, (x) => { paper(x, w, H, ['#e8dcc0', '#c8b088']); for (const i of range(ui.w)) text(x, AZ[i], M + (i + 0.5) * S, 11, 13, '#6a3c18'); for (const i of range(ui.h)) text(x, String(i + 1), 11, M + (i + 0.5) * S, 13, '#6a3c18'); x.strokeStyle = 'rgba(70,45,20,.7)'; for (const i of range(ui.w + 1)) { x.beginPath(); x.moveTo(M + i * S, M); x.lineTo(M + i * S, M + ui.h * S); x.stroke(); } for (const i of range(ui.h + 1)) { x.beginPath(); x.moveTo(M, M + i * S); x.lineTo(M + ui.w * S, M + i * S); x.stroke(); } for (const q of v) { x.fillStyle = 'rgba(220,70,40,.85)'; x.beginPath(); x.roundRect(M + (q % ui.w) * S + 4, M + Math.floor(q / ui.w) * S + 4, S - 8, S - 8, 5); x.fill(); } });
    const box = overlay(h, c, w, H, l), t = label(h, ''), paint = () => { c.redraw(); t.textContent = v.length ? `選んだ所：${[...v].sort((a, b) => a - b).map((q) => l[q].name).join('・')}` : `${ui.n}つ選ぼう`; h.paint(); };
    h.go('ここに決める', () => (v.length === ui.n ? [...v] : null)); paint();
    return h.el('div', { class: 'my-col' }, box, t);
  },
  stars(ui, h) {
    const v = (h.mem.v ||= []), S = 32, w = ui.w * S + 12, at = ([a, b]) => [6 + a * S, 6 + b * S, S, S], l = ui.stars.map((s, i) => ({ r: at(s), name: `${s[1] + 1}段目の星`, fn: () => { toggle(v, i, ui.n); h.sfx('click'); paint(); } })).sort((p, q) => p.r[1] - q.r[1] || p.r[0] - q.r[0]);
    const c = board(w, w, (x) => { const g = x.createRadialGradient(w / 2, w / 2, 20, w / 2, w / 2, w * 0.7); g.addColorStop(0, '#223066'); g.addColorStop(1, '#080c22'); x.fillStyle = g; x.beginPath(); x.roundRect(0, 0, w, w, 8); x.fill(); x.strokeStyle = 'rgba(150,170,230,.16)'; x.lineWidth = 1; for (const i of range(ui.w + 1)) { x.beginPath(); x.moveTo(6 + i * S, 6); x.lineTo(6 + i * S, w - 6); x.moveTo(6, 6 + i * S); x.lineTo(w - 6, 6 + i * S); x.stroke(); } ui.stars.forEach((s, i) => { const [a, b] = at(s), on = v.includes(i); if (on) { x.strokeStyle = '#ff8ad8'; x.lineWidth = 3; x.beginPath(); x.arc(a + S / 2, b + S / 2, 13, 0, 7); x.stroke(); } star(x, a + S / 2, b + S / 2, on ? 9 : 7, on ? '#ffffff' : '#ffd66b'); }); });
    const box = overlay(h, c, w, w, l), t = label(h, ''), paint = () => { c.redraw(); t.textContent = `選んだ星　${v.length}／${ui.n}`; h.paint(); };
    h.go('この星座に決める', () => (v.length === ui.n ? [...v] : null)); paint();
    return h.el('div', { class: 'my-col' }, box, t);
  },
  latin(ui, h) {
    const m = h.mem; m.v ||= range(16).map(() => -1); m.c ??= 0; const S = 38, M = 20, w = 4 * S + M + 6;
    const c = board(w, w, (x) => { paper(x, w, w, ['#8c8c98', '#5c5c6c']); for (const i of range(4)) { text(x, AZ[i], M + (i + 0.5) * S, 11, 13, '#fff'); text(x, String(i + 1), 11, M + (i + 0.5) * S, 13, '#fff'); } m.v.forEach((q, i) => { const a = M + (i % 4 + 0.5) * S, b = M + (Math.floor(i / 4) + 0.5) * S; x.fillStyle = '#2a2a38'; x.beginPath(); x.arc(a, b, 16, 0, 7); x.fill(); if (q >= 0) gem(x, ui.cols[q], a, b, 13); }); });
    const pick = ui.cols.map((k, i) => btn(h, 'my-key', gemEl(k, 34), () => { m.c = i; h.sfx('cursor'); paint(); }, `${COL[k]}の宝石`)), none = btn(h, 'my-key', '外す', () => { m.c = -1; h.sfx('cursor'); paint(); });
    const box = overlay(h, c, w, w, range(16).map((i) => ({ r: [M + (i % 4) * S, M + Math.floor(i / 4) * S, S, S], name: `${AZ[i % 4]}${Math.floor(i / 4) + 1}`, fn: () => { m.v[i] = m.v[i] === m.c ? -1 : m.c; h.sfx('click'); paint(); } })));
    const paint = () => { c.redraw(); [...pick, none].forEach((b, i) => b.classList.toggle('on', (i < 4 ? i : -1) === m.c)); h.paint(); };
    h.go('この並びで決める', () => (m.v.every((q) => q >= 0) ? [...m.v] : null)); paint();
    return h.el('div', { class: 'my-row' }, box, h.el('div', { class: 'my-btns up' }, pick, none));
  },
  walk: (ui, h) => h.el('div', { class: 'my-col' }, gridView({ w: ui.w, h: ui.h, az: 1 }), label(h, '図の下が手前。床の上では、今いるますの名前が画面に出る')),
  plates: (ui, h) => h.el('div', { class: 'my-col' }, h.el('div', { class: 'my-btns' }, ui.syms.map((s) => h.el('span', { class: 'my-key' }, symEl(s, 36), h.el('small', { text: SYM[s] })))), label(h, `この部屋の床にある。${ui.need}枚を同時に踏む`)),
};
const lampEl = (c, size) => { const q = board(40, 40, (x) => { x.fillStyle = COLS[c][1]; x.beginPath(); x.arc(20, 20, 17, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 2; x.stroke(); text(x, COL[c], 20, 21, 17, c === 2 || c === 5 ? '#3a2a08' : '#fff'); }); q.style.width = `${size}px`; return q; };
