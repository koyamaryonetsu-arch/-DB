// 名探偵の さわれる 所（MY_UIS に 足す。窓の わくは mystery.js）
//   evid   … { l: [{ id, t 名前, s 短い 文 }] } 証拠を 1つ 選んで、話して いる 人に 見せる → act('try', id)
//   accuse … { who: [{ id, n 名前, j 仕事 }], l } 犯人と 決め手の 証拠を 選ぶ → act('try', { who, clue })
import { MY_VIEWS, MY_UIS } from './mystery-ui.js';
import { drawFace } from './render/mystery-face.js';
import { el } from './ui/dom.js';

export { MY_VIEWS, MY_UIS };
const CSS = `
.myc { width: 100%; display: grid; gap: 7px; } .myc h3 { margin: 2px 0 0; font-size: 0.95em; font-weight: bold; color: var(--accent); }
.myc-ev { display: grid; gap: 5px; } .myc-ev button { font: inherit; color: #fff; text-align: left; padding: 6px 10px; min-height: 48px; border: 2px solid rgba(255, 255, 255, 0.25); border-radius: 8px; background: #14162e; line-height: 1.35; touch-action: manipulation; } .myc-ev small { display: block; color: #cdd0ee; font-size: 0.86em; }
.myc-who { display: grid; gap: 6px; grid-template-columns: repeat(auto-fill, minmax(6.4em, 1fr)); } .myc-who button { font: inherit; color: #fff; padding: 4px; border: 2px solid rgba(255, 255, 255, 0.25); border-radius: 8px; background: #14162e; display: grid; justify-items: center; line-height: 1.25; touch-action: manipulation; } .myc-who canvas { width: 64px; height: 64px; border-radius: 6px; background: #20234a; } .myc-who small { color: #cdd0ee; font-size: 0.76em; }
.myc button.on { border-color: var(--accent); background: #3a3664; } .myc .none { color: #aeb0cc; } .myc.acc > div { display: grid; gap: 6px; align-content: start; min-width: 0; }
.my-body:has(.myc.acc) { grid-template-columns: minmax(0, 1fr); } .my-body:has(.myc.acc) .my-look { display: none; }
@media (orientation: landscape) { .myc.acc { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 14px; } }`;
const css = () => { if (!document.getElementById('myc-css')) document.head.append(el('style', { id: 'myc-css', text: CSS })); };
const stop = (fn) => (e) => { e.stopPropagation(); fn(); };
function face(id) {
  const c = el('canvas', { width: 128, height: 128 }), x = c.getContext('2d');
  drawFace(x, id, 'norm', { x: 0, y: 0, w: 128, h: 128 }); return c;
}
function evidence(h, l, key) {
  const m = h.mem, box = el('div', { class: 'myc-ev' });
  const paint = () => { [...box.children].forEach((b, i) => { const on = !!l[i] && m[key] === l[i].id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); h.paint(); };
  box.append(...(l.length ? l.map((c) => el('button', { 'aria-label': c.t, onclick: stop(() => { m[key] = m[key] === c.id ? null : c.id; h.sfx('cursor'); paint(); }) }, el('b', { text: c.t }), el('small', { text: c.s }))) : [el('div', { class: 'none', text: 'まだ、証拠を見つけていない。' })]));
  return [box, paint];
}
MY_UIS.evid = (ui, h) => {
  css(); if (!ui.l.some((c) => c.id === h.mem.c)) h.mem.c = null;
  const [box, paint] = evidence(h, ui.l, 'c'); h.go('この証拠を見せる', () => h.mem.c); paint();
  return el('div', { class: 'myc' }, box);
};
MY_UIS.accuse = (ui, h) => {
  css(); const m = h.mem;
  const who = el('div', { class: 'myc-who' }, ui.who.map((p) => el('button', { 'aria-label': p.n, onclick: stop(() => { m.who = p.id; h.sfx('cursor'); paint(); }) }, face(p.id), el('b', { text: p.n }), el('small', { text: p.j }))));
  const [box, ev] = evidence(h, ui.l, 'clue');
  const paint = () => { [...who.children].forEach((b, i) => { const on = m.who === ui.who[i].id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); ev(); };
  h.go('この答えに決める', () => (m.who && (m.clue || !ui.l.length) ? { who: m.who, clue: m.clue || '' } : null)); paint();
  return el('div', { class: 'myc acc' }, el('div', {}, el('h3', { text: '犯人' }), who), el('div', {}, el('h3', { text: '決め手の証拠' }), box));
};
