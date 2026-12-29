// 第6部 第1章 第3幕 より道2「引っ越し屋」の 盤（しかけの 係。きまりは shared/hikkoshi18.js、台本の ['hikkoshi18', 番号] から）※ ネタバレ注意
//   ・タッチ・マウス: 家を なぞった 方へ 動く。家を おして から 空いた 所を おすと、通れる 道が あれば、そこまで 動く
//   ・コントローラー・キー: 十字で えらぶ → A で 持つ → 十字で 動かす → A か B で はなす。いちばん 下の 段から 下で、右下の ボタンへ
//   ・一つ戻す・初めから・やめる は、右下（A・B の 近く）。できたら すぐ 終わる（答え … さいごの 並び。やめた 時は ''）
import { el } from './dom.js';
import { holdLand, closeNameLand } from './name-land.js';
import { FIXED18, HH, HIKKOSHI18, HOUSE18, HW, move18 } from '../../shared/hikkoshi18.js';

const CSS = `
.hk18 { position: absolute; inset: 0; z-index: 30; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: calc(8px + var(--safe-t, 0px)) calc(10px + var(--safe-r, 0px)) calc(8px + var(--safe-b, 0px)) calc(10px + var(--safe-l, 0px)); background: linear-gradient(#f4e6c8ee, #d9bd8cee); touch-action: none; user-select: none; -webkit-user-select: none; }
.hk18 .hk-want { padding: 0.45em 0.9em; max-width: 34em; text-align: center; line-height: 1.4; word-break: auto-phrase; } .hk18 .hk-want b { color: var(--gold, #ffd86a); font-weight: 700; margin-right: 0.6em; }
.hk18 .hk-board { --c: min(17vw, calc((100dvh - 13.5em) / 3), 120px); position: relative; width: calc(var(--c) * 5); height: calc(var(--c) * 3); border-radius: 10px; background: #e9d6ae; box-shadow: 0 0 0 5px #7a5630, 0 6px 18px #0005; }
.hk18 .hk-tier { position: absolute; left: 0; right: 0; height: 5px; background: repeating-linear-gradient(90deg, #8a6236 0 14px, #6d4a26 14px 16px); } .hk18 .hk-mark { position: absolute; width: var(--c); height: var(--c); } .hk18 .hk-mark::before { content: ''; position: absolute; inset: 7%; border: 3px dashed #c2491c; border-radius: 10px; }
.hk18 .hk-h { position: absolute; left: 0; top: 0; width: var(--c); height: var(--c); padding: 0; border: 0; background: none; transition: transform 0.16s ease-out; display: block; } .hk18 .hk-h canvas { width: 100%; height: 100%; display: block; pointer-events: none; } .hk18 .hk-h.fix { opacity: 0.96; }
.hk18 .hk-h span { position: absolute; left: 4%; right: 4%; bottom: 7%; font-size: clamp(9px, calc(var(--c) * 0.145), 16px); line-height: 1.15; color: #fff; background: #4a2c12d9; border-radius: 5px; text-align: center; white-space: nowrap; pointer-events: none; } .hk18 .hk-h.want span { background: #a33d10; }
.hk18 .hk-h.on { z-index: 3; filter: drop-shadow(0 0 5px #fff) drop-shadow(0 5px 4px #0006); } .hk18 .hk-cur { position: absolute; left: 0; top: 0; width: var(--c); height: var(--c); z-index: 4; pointer-events: none; transition: transform 0.1s; } .hk18 .hk-cur[hidden] { display: none; } .hk18 .hk-cur::before { content: ''; position: absolute; inset: -3px; border: 3px solid #fff; border-radius: 12px; box-shadow: 0 0 0 1.5px #1d2b50, inset 0 0 0 1.5px #1d2b50; } .hk18 .hk-cur.hold::before { border-color: #ffd23a; }
.hk18 .hk-foot { display: flex; align-self: stretch; align-items: center; justify-content: flex-end; gap: 10px; } .hk18 .hk-tip { flex: 1; font-size: 0.82em; color: #4a2c12; line-height: 1.35; word-break: auto-phrase; } .hk18 .hk-foot button { min-height: 48px; min-width: 5.4em; font: inherit; } .hk18 .hk-foot button.cur { outline: 4px solid #ffd23a; outline-offset: 1px; } .hk18 .hk-foot button:disabled { opacity: 0.45; }
.hk18.ok .hk-h.want { animation: hkok 0.5s 2; } @keyframes hkok { 50% { filter: brightness(1.35) drop-shadow(0 0 10px #ffe9a0); } }
@media (orientation: landscape) and (max-height: 520px) { .hk18 { display: grid; grid-template-columns: auto minmax(9.5em, 1fr); grid-template-rows: 1fr auto; column-gap: 14px; } .hk18 .hk-board { --c: min(calc((100dvh - 34px) / 3), 13.5vw); grid-row: 1 / 3; grid-column: 1; align-self: center; } .hk18 .hk-want { grid-column: 2; grid-row: 1; align-self: start; text-align: left; } .hk18 .hk-want b { display: block; } .hk18 .hk-foot { grid-column: 2; grid-row: 2; flex-wrap: wrap; } .hk18 .hk-tip { flex: 1 0 100%; } }
@media (orientation: portrait) { .hk18 .hk-foot { flex-wrap: wrap; } .hk18 .hk-tip { flex: 1 0 100%; text-align: center; } }
@media (prefers-reduced-motion: reduce) { .hk18 .hk-h { transition: none; } }
`;
const SHORT = { t: '時計の人', n: '布屋', a: '洗濯の人', h: '灯の番', b: '鍋の人', k: '滑車番', M: '窓の家', x: '' }, WANT = ['tM', 'na', 'h', 'b', 'k'];
// 家の 絵（綱で つるされた、船で できた 家）
const COL = { t: ['#7fa6b8', '#46697c'], n: ['#c98a9a', '#8a4a5c'], a: ['#8fb7d6', '#4c7396'], h: ['#e0a94c', '#96641e'], b: ['#a9b27a', '#69713e'], k: ['#b98a5a', '#74502c'], M: ['#f0e6d2', '#a08c66'], x: ['#c6ab7e', '#86693f'] };
function house(ch) {
  const S = 128, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), [A, B] = COL[ch] || COL.x, ink = '#3a2412'; g.lineJoin = g.lineCap = 'round';
  const poly = (l, fill, w = 3) => { g.beginPath(); l.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = fill; g.fill(); if (w) { g.lineWidth = w; g.strokeStyle = ink; g.stroke(); } }, disc = (x, y, r, fill, w = 3) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); if (w) { g.lineWidth = w; g.strokeStyle = ink; g.stroke(); } };
  if (ch === '#') { const w = g.createLinearGradient(50, 0, 78, 0); w.addColorStop(0, '#6d4a26'); w.addColorStop(0.4, '#b68a52'); w.addColorStop(1, '#5a3a1c'); g.fillStyle = w; g.fillRect(50, 0, 28, S); g.lineWidth = 3; g.strokeStyle = ink; g.strokeRect(50, -4, 28, S + 8); for (const y of [30, 94]) { g.fillStyle = '#d8c79c'; g.fillRect(46, y, 36, 9); g.strokeRect(46, y, 36, 9); } return c; }
  g.lineWidth = 5; g.strokeStyle = ink; for (const x of [36, 92]) { g.beginPath(); g.moveTo(64 + (x - 64) * 0.25, 0); g.lineTo(x, 34); g.stroke(); } g.lineWidth = 2.4; g.strokeStyle = '#e6d5a8'; for (const x of [36, 92]) { g.beginPath(); g.moveTo(64 + (x - 64) * 0.25, 0); g.lineTo(x, 34); g.stroke(); }
  const w = g.createLinearGradient(0, 50, 0, 118); w.addColorStop(0, A); w.addColorStop(1, B); poly([[22, 52], [106, 52], [100, 114], [28, 114]], w); g.strokeStyle = '#3a241255'; g.lineWidth = 2; for (const y of [68, 84, 100]) { g.beginPath(); g.moveTo(25, y); g.lineTo(103, y); g.stroke(); }
  poly([[12, 54], [30, 26], [98, 26], [116, 54]], B); g.strokeStyle = '#ffffff44'; g.lineWidth = 3; g.beginPath(); g.moveTo(33, 31); g.lineTo(95, 31); g.stroke();
  const lit = '#ffe7a6';
  if (ch === 'M') { poly([[44, 60], [84, 60], [84, 92], [44, 92]], lit); poly([[44, 60], [58, 64], [58, 96], [44, 92]], '#fbf3e0'); g.lineWidth = 2.5; g.beginPath(); g.moveTo(70, 60); g.lineTo(70, 92); g.stroke(); } else { disc(44, 74, 11, lit); disc(84, 74, 11, lit); g.lineWidth = 2; for (const x of [44, 84]) { g.beginPath(); g.moveTo(x - 11, 74); g.lineTo(x + 11, 74); g.moveTo(x, 63); g.lineTo(x, 85); g.stroke(); } }
  // 屋根の 上の しるし（色が 見分けにくい 人にも、形で 分かる ように）
  if (ch === 't') { disc(64, 40, 15, '#fffaf0'); g.lineWidth = 3; g.beginPath(); g.moveTo(64, 31); g.lineTo(64, 40); g.lineTo(71, 44); g.stroke(); }
  if (ch === 'n') { poly([[48, 32], [80, 32], [80, 50], [72, 46], [64, 51], [56, 46], [48, 50]], '#fff0f2'); g.strokeStyle = '#c0506c'; g.lineWidth = 3; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(50, 38); g.lineTo(78, 38); g.stroke(); g.setLineDash([]); }
  if (ch === 'a') { g.lineWidth = 3; g.strokeStyle = ink; g.beginPath(); g.moveTo(40, 32); g.lineTo(88, 32); g.stroke(); poly([[46, 32], [60, 32], [60, 50], [46, 50]], '#ffffff', 2.5); poly([[68, 32], [82, 32], [80, 48], [70, 48]], '#ffd9a0', 2.5); }
  if (ch === 'h') { poly([[54, 28], [74, 28], [78, 48], [50, 48]], '#fff3b0'); g.fillStyle = '#ff8a30'; g.beginPath(); g.moveTo(64, 31); g.quadraticCurveTo(72, 40, 64, 46); g.quadraticCurveTo(56, 40, 64, 31); g.fill(); }
  if (ch === 'b') { poly([[46, 34], [82, 34], [78, 50], [50, 50]], '#5a5f68'); g.lineWidth = 4; g.strokeStyle = ink; g.beginPath(); g.moveTo(40, 38); g.lineTo(46, 38); g.moveTo(82, 38); g.lineTo(88, 38); g.stroke(); }
  if (ch === 'k') { disc(64, 40, 14, '#d8b070'); disc(64, 40, 4, ink, 0); g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(64, 40); g.lineTo(64 + Math.cos(i * 1.05) * 13, 40 + Math.sin(i * 1.05) * 13); g.stroke(); } }
  return c;
}
// 空いた 所を 通って、そこまで 行ける 道（1マスずつの 向き）
const DIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
export function pathTo(s, from, to) {
  const back = new Map([[from, null]]), q = [from]; while (q.length) { const i = q.shift(); if (i === to) break; for (const [dx, dy] of Object.values(DIR)) { const x = i % HW + dx, y = Math.floor(i / HW) + dy, j = y * HW + x; if (x < 0 || y < 0 || x >= HW || y >= HH || back.has(j) || s[j] !== '.') continue; back.set(j, [i, dx, dy]); q.push(j); } }
  if (!back.has(to)) return null; const l = []; for (let j = to; back.get(j); j = back.get(j)[0]) l.unshift(back.get(j).slice(1)); return l;
}

export function hikkoshiUI(g, n, { watch = false, who = '' } = {}) {
  const Q = HIKKOSHI18[n]; if (watch || !Q) { if (watch) { const r = el('div', { class: 'land-ui wait' }, el('div', { class: 'win land-wait' }, el('b', { text: who }), document.createTextNode('が、家を動かしている…'))); document.getElementById('ui').append(r); holdLand(() => r.remove(), closeNameLand); } return Promise.resolve(''); }
  if (!document.getElementById('hk18-css')) document.head.append(el('style', { id: 'hk18-css', text: CSS }));
  return new Promise((resolve) => {
    let s = Q.s, sel = -1, cur = Q.s.indexOf([...WANT[n]].find((c) => !FIXED18.includes(c))), hold = false, foot = -1, done = false, drag = null, soft = g.input.via === 'pad'; const past = [], sfx = (k) => g.audio.sfx(k);
    const board = el('div', { class: 'hk-board' }), curEl = el('div', { class: 'hk-cur' }), tip = el('div', { class: 'hk-tip' }), count = () => (past.length ? `動かした数：${past.length}` : '');
    for (let y = 1; y <= HH; y++) { const l = el('div', { class: 'hk-tier' }); l.style.top = `calc(var(--c) * ${y} - 5px)`; board.append(l); }
    if (Q.mark !== undefined) { const m = el('div', { class: 'hk-mark' }); m.style.transform = `translate(calc(var(--c) * ${Q.mark % HW}), calc(var(--c) * ${Math.floor(Q.mark / HW)}))`; board.append(m); }
    const at = new Map(); // マス → 家
    [...Q.s].forEach((c, i) => { if (c === '.') return; const b = el('div', { class: `hk-h${FIXED18.includes(c) ? ' fix' : ''}${WANT[n].includes(c) ? ' want' : ''}`, title: HOUSE18[c] || '帆柱' }, house(c), SHORT[c] ? el('span', { text: SHORT[c] }) : null); at.set(i, b); board.append(b); });
    const btn = (text, f) => { const b = el('button', { class: 'btn', type: 'button', text }); b.addEventListener('click', () => { if (!done) { foot = -1; f(); if (!gone) draw(); } }); return b; };
    const back1 = () => { const p = past.pop(); if (!p) return; const [a, b] = p, h = at.get(b), l = [...s]; at.delete(b); at.set(a, h); l[a] = l[b]; l[b] = '.'; s = l.join(''); };
    const undo = () => { back1(); hold = false; sel = -1; sfx('cancel'); }, again = () => { while (past.length) back1(); hold = false; sel = -1; sfx('cancel'); };
    const btns = [btn('一つ戻す', undo), btn('初めから', again), btn('やめる', () => finish(''))];
    const root = el('div', { class: 'hk18' }, el('div', { class: 'win hk-want' }, el('b', { text: `注文 ${n + 1}／${HIKKOSHI18.length}` }), document.createTextNode(Q.want)), board, el('div', { class: 'hk-foot' }, tip, ...btns)); board.append(curEl);
    const draw = () => {
      for (const [i, b] of at) { b.style.transform = `translate(calc(var(--c) * ${i % HW}), calc(var(--c) * ${Math.floor(i / HW)}))`; b.classList.toggle('on', i === sel); }
      curEl.hidden = !soft || foot >= 0; curEl.style.transform = `translate(calc(var(--c) * ${cur % HW}), calc(var(--c) * ${Math.floor(cur / HW)}))`; curEl.classList.toggle('hold', hold);
      btns[0].disabled = btns[1].disabled = !past.length; btns.forEach((b, i) => b.classList.toggle('cur', soft && foot === i));
      tip.textContent = [soft ? (hold ? '十字で動かす。Aで離す。' : 'Aで家を持つ。') : '家を、動かしたい方へなぞる。', count()].filter(Boolean).join('　');
    };
    const go = (i, dx, dy) => { const t = move18(s, i, dx, dy); if (!t) return -1; const j = i + dx + dy * HW, h = at.get(i); at.delete(i); at.set(j, h); past.push([i, j]); s = t; if (sel === i) sel = j; return j; };
    const check = () => { if (done || !Q.ok(s)) return; done = true; root.classList.add('ok'); sfx('confirm'); setTimeout(() => finish(s), 900); };
    let gone = false; const drop = () => { gone = true; g.input.pop(nav); root.remove(); }, finish = (v) => { if (gone) return; drop(); holdLand(null); resolve(v); };
    const can = (i) => s[i] && s[i] !== '.' && !FIXED18.includes(s[i]);
    const cell = (e) => { const r = board.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * HW), y = Math.floor((e.clientY - r.top) / r.height * HH); return x < 0 || y < 0 || x >= HW || y >= HH ? -1 : y * HW + x; };
    board.addEventListener('pointerdown', (e) => {
      if (done) return; e.preventDefault(); soft = false; foot = -1; hold = false; const i = cell(e); if (i < 0) return;
      if (can(i)) { sel = i; cur = i; drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; board.setPointerCapture?.(e.pointerId); sfx('cursor'); }
      else if (s[i] === '.' && sel >= 0) { const p = pathTo(s, sel, i); if (p) { for (const [dx, dy] of p) go(sel, dx, dy); cur = sel; sfx('c18a_cloth'); check(); } else sfx('buzz'); }
      else sel = -1;
      draw();
    });
    board.addEventListener('pointermove', (e) => {
      if (!drag || drag.id !== e.pointerId || done) return; const w = board.getBoundingClientRect().width / HW, dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < w * 0.45) return;
      const h = Math.abs(dx) > Math.abs(dy), d = h ? [Math.sign(dx), 0] : [0, Math.sign(dy)], j = go(sel, ...d); if (j >= 0) { cur = j; drag.x += d[0] * w; drag.y += d[1] * w; sfx('c18a_cloth'); check(); draw(); } else if (h) drag.x = e.clientX; else drag.y = e.clientY;
    });
    for (const k of ['pointerup', 'pointercancel']) board.addEventListener(k, () => { drag = null; });
    const nav = { onNav(a) {
      if (done) return; const d = DIR[a]; soft = true;
      if (d && foot >= 0) { if (a === 'up') foot = -1; else if (a !== 'down') foot = (foot + (a === 'right' ? 1 : 2)) % 3; sfx('cursor'); }
      else if (d && hold) { const j = go(cur, ...d); if (j >= 0) { cur = j; sfx('c18a_cloth'); check(); } else sfx('buzz'); }
      else if (d) { const x = cur % HW + d[0], y = Math.floor(cur / HW) + d[1]; if (y >= HH) foot = 2; else if (x >= 0 && x < HW && y >= 0) cur = y * HW + x; sfx('cursor'); }
      else if (a === 'a') { if (foot >= 0) { const k = foot; if (btns[k].disabled) sfx('buzz'); else { btns[k].click(); if (!gone) foot = k; } } else if (hold) { hold = false; sel = -1; sfx('cursor'); } else if (can(cur)) { hold = true; sel = cur; sfx('confirm'); } else sfx('buzz'); }
      else if (a === 'b') { if (hold) { hold = false; sel = -1; } else foot = foot === 2 ? -1 : 2; sfx('cursor'); }
      if (!gone) draw();
    } };
    document.getElementById('ui').append(root); g.input.push(nav); holdLand(drop, () => finish('')); draw();
  });
}
