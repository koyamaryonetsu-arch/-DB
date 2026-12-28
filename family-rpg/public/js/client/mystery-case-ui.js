// 名探偵の さわれる 所（MY_UIS に 足す。窓の わくは mystery.js）
//   evid   … { l: [{ id, t 名前, s 短い 文 }] } 証拠を 1つ 選んで、話して いる 人に 見せる → act('try', id)
//   accuse … { who: [{ id, n 名前, j 仕事 }], l, left 締め切りまで（ミリ秒。null なら ない）, late ほかの 全員が 答えた 時に、手を 止めて いられる 秒数 } 犯人と 決め手の 証拠を 選ぶ → act('try', { who, clue })
//             選んだ 答え・残り時間は、いつも 見える 所に。右下の「手帳を見る」で 手帳と 入れ替わる（もう 一度 押すと「戻る」）
//   accwait … { left } 自分は 答えた。ほかの 人を 待つ 間の 残り時間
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
.myc .now { position: sticky; bottom: 0; z-index: 1; display: flex !important; flex-wrap: wrap; align-items: center; gap: 2px 10px !important; padding: 6px 2px 2px; background: #0a0b1c; border-top: 1px solid rgba(255, 255, 255, 0.25); line-height: 1.35; } .myc .now .a { flex: 1 1 12em; min-width: 0; } .myc .now .a b { color: var(--accent); } .myc-left { color: #ffd9a0; white-space: nowrap; } .myc .now .late { flex: 1 1 100%; font-size: 0.86em; color: #ffd9a0; }
.myc-book { display: grid; gap: 6px; } .myc-book > div { padding: 6px 10px; border: 1px solid rgba(255, 255, 255, 0.2); border-radius: 8px; background: #14162e; line-height: 1.5; white-space: pre-line; } .myc-book b { display: block; color: var(--accent); }
.myc.acc [hidden] { display: none !important; } .my:has(.myc.acc) .my-more { transform: translate(-50%, calc(-1 * var(--now, 60px))); }
@media (orientation: landscape) { .myc-ev { grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); } .myc.acc .myc-ev { grid-template-columns: minmax(0, 1fr); } .myc.acc .now, .myc.acc .myc-book { grid-column: 1 / -1; } .myc-book { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: start; } .myc.acc { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 14px; } }`;
const css = () => { if (!document.getElementById('myc-css')) document.head.append(el('style', { id: 'myc-css', text: CSS })); };
const stop = (fn) => (e) => { e.stopPropagation(); fn(); };
function face(id) {
  const c = el('canvas', { width: 128, height: 128 }), x = c.getContext('2d');
  drawFace(x, id, 'norm', { x: 0, y: 0, w: 128, h: 128 }); return c;
}
function evidence(h, l, key, after) {
  const m = h.mem, box = el('div', { class: 'myc-ev' });
  const paint = () => { [...box.children].forEach((b, i) => { const on = !!l[i] && m[key] === l[i].id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); after?.(); h.paint(); };
  box.append(...(l.length ? l.map((c) => el('button', { 'aria-label': c.t, onclick: stop(() => { m[key] = m[key] === c.id ? null : c.id; h.sfx('cursor'); paint(); }) }, el('b', { text: c.t }), el('small', { text: c.s }))) : [el('div', { class: 'none', text: 'まだ、証拠を見つけていない。' })]));
  return [box, paint];
}
let shown = null; // 今 出て いる 証拠の 窓 { mem, box }
MY_UIS.evid = (ui, h) => {
  // 開き直した 時（ほかの 人へ・話に もどった 後）は、前の 選びを 消す。同じ 窓の 描き直しでは 残す
  css(); if (!h.again && !(shown?.mem === h.mem && shown.box.isConnected) || !ui.l.some((c) => c.id === h.mem.c)) h.mem.c = null;
  const [box, paint] = evidence(h, ui.l, 'c'); shown = { mem: h.mem, box }; h.go('この証拠を見せる', () => h.mem.c); paint();
  return el('div', { class: 'myc' }, box);
};
// 締め切りまでの 残り（画面の 中で 数える。だれも 答えない 間は、0に なっても 待って いる）
function clock(left) {
  if (left === null || left === undefined) return null;
  const end = performance.now() + left, e = el('span', { class: 'myc-left' });
  const paint = () => { const s = Math.max(0, Math.ceil((end - performance.now()) / 1000)); e.textContent = s ? `残り ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : 'まもなく締め切り'; };
  paint(); const t = setInterval(() => { if (e.isConnected) paint(); else clearInterval(t); }, 500);
  return e;
}
MY_UIS.accwait = (ui) => { css(); return el('div', { class: 'myc', style: { textAlign: 'center' } }, clock(ui.left)); };
MY_UIS.accuse = (ui, h) => {
  css(); const m = h.mem, notes = [...(h.game.myst?.st?.notes || [])].sort((a, b) => b.no - a.no);
  const who = el('div', { class: 'myc-who' }, ui.who.map((p) => el('button', { 'aria-label': p.n, onclick: stop(() => { m.who = p.id; h.sfx('cursor'); paint(); }) }, face(p.id), el('b', { text: p.n }), el('small', { text: p.j }))));
  const [box, ev] = evidence(h, ui.l, 'clue', () => names());
  const pick = el('span', { class: 'a' }), body = () => root.closest('.my-body'), flip = () => { const b = body(), k = m.book ? 'bt' : 'top'; if (b) m[k] = b.scrollTop; m.book = !m.book; h.sfx(m.book ? 'cursor' : 'cancel'); paint(); if (b) b.scrollTop = m[m.book ? 'bt' : 'top'] || 0; }, swap = h.alt(flip, flip); // 前に 見て いた 所の まま
  const book = el('div', { class: 'myc-book' }, notes.map((n) => el('div', {}, el('b', { text: n.where ? `${n.title}（${n.where}）` : n.title }), (n.lines || []).join('\n'))));
  const left = el('div', {}, el('h3', { text: '犯人' }), who), right = el('div', {}, el('h3', { text: '決め手の証拠' }), box);
  const root = el('div', { class: 'myc acc' }, left, right, book, el('div', { class: 'now' }, pick, clock(ui.left), ui.late ? el('span', { class: 'late', text: `ほかのみんなは、もう決めた。手を止めたまま${ui.late}秒たつと、締め切りになる` }) : null));
  // 「続きがある」の 印は、下の 段（選んだ 答え・残り時間）の 上に
  const lift = () => root.closest('.my')?.style.setProperty('--now', `${root.lastChild.offsetHeight}px`);
  const names = () => { pick.replaceChildren('犯人：', el('b', { text: ui.who.find((p) => p.id === m.who)?.n || 'まだ' }), '　証拠：', el('b', { text: ui.l.find((c) => c.id === m.clue)?.t || 'まだ' })); lift(); };
  const paint = () => {
    [...who.children].forEach((b, i) => { const on = m.who === ui.who[i].id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    left.hidden = right.hidden = !!m.book; book.hidden = !m.book; swap.textContent = m.book ? '戻る' : '手帳を見る'; ev();
  };
  h.go('この答えに決める', () => (m.who && (m.clue || !ui.l.length) ? { who: m.who, clue: m.clue || '' } : null)); paint();
  requestAnimationFrame(() => { lift(); const b = root.closest('.my-body'); if (b) { b.scrollTop = m[m.book ? 'bt' : 'top'] || 0; b.onscroll = () => { m[m.book ? 'bt' : 'top'] = b.scrollTop; }; } }); // ほかの 人が 答えて 描き直されても、見て いた 所の まま
  return root;
};
