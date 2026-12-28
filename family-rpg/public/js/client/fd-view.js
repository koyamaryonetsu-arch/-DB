// 家族ダンジョンの 終わりの 絵（家族写真）: qs.ph = { id, name, star, time, art, p: [{ n, look, job, eq }] } の 間だけ 画面いっぱいに 出す
//   さわる 物は ない（見る だけ。7秒で ひとりでに 消える … world/qv-scenes-fd-hall.js）
import { el } from './ui/dom.js';
import { personArt, personFine } from './battle-mon-state.js';
import { warmPrizes } from './fd-prize.js';
import { bossStill } from './render/tennis-boss.js';

// はねるのは 絵だけ（名前は 止めて おく … となりと 重ならない・読みやすい）
// .tight … 4人から 1列に ならぶ 時: 名前を 3だんずらしに（8文字の 名前どうしが 重ならない）
const CSS = `
.fd-photo { position: absolute; inset: 0; z-index: 30; pointer-events: none; display: flex; align-items: center; justify-content: center; background: rgba(20, 30, 70, 0.55); animation: fdin 0.35s ease-out; }
.fd-photo .fp-card { position: relative; width: min(calc(100% - 20px), 620px, calc((100vh - 24px) * 1.1)); aspect-ratio: 1.12; background: #fffdf4; border-radius: 10px; padding: 2.6%; box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5); display: flex; flex-direction: column; animation: fdpop 0.5s cubic-bezier(0.2, 1.6, 0.4, 1); }
.fd-photo .fp-pic { position: relative; flex: 1; min-height: 0; border-radius: 6px; overflow: hidden; background: linear-gradient(#7fd0ff 0%, #c9f0ff 52%, #a6e07a 52.5%, #6fc25c 100%); }
.fd-photo .fp-sun { position: absolute; left: 50%; top: 58%; width: 190%; aspect-ratio: 1; transform: translate(-50%, -50%); background: repeating-conic-gradient(rgba(255, 244, 170, 0.55) 0 9deg, transparent 9deg 18deg); border-radius: 50%; -webkit-mask: radial-gradient(#000 20%, transparent 62%); mask: radial-gradient(#000 20%, transparent 62%); }
.fd-photo .fp-flags { position: absolute; inset: 0 0 auto; width: 100%; height: 20%; }
.fd-photo .fp-title { position: absolute; left: 50%; top: 9%; transform: translateX(-50%) rotate(-3deg); font-size: clamp(30px, 11vmin, 64px); font-weight: 900; letter-spacing: 0.06em; color: #ff5a4d; white-space: nowrap; -webkit-text-stroke: 0.16em #fff; paint-order: stroke fill; text-shadow: 0 0.1em 0 rgba(120, 50, 30, 0.35); }
.fd-photo .fp-title.top { left: 5%; top: 5%; transform: rotate(-3deg); transform-origin: 0 100%; }
.fd-photo .fp-title.long { left: 5%; top: 4%; transform: rotate(-1.5deg); transform-origin: 0 100%; font-size: clamp(20px, 6.6vmin, 40px); letter-spacing: 0.02em; }
.fd-photo .fp-row { position: absolute; left: 0; right: 0; bottom: 4%; z-index: 2; display: flex; align-items: flex-end; justify-content: center; }
.fd-photo .fp-p { display: flex; flex-direction: column; align-items: center; margin: 0 -1%; }
.fd-photo .fp-p canvas { animation: fdhop 0.7s ease-in-out infinite alternate; width: 100%; height: auto; image-rendering: auto; filter: drop-shadow(0 4px 0 rgba(40, 90, 40, 0.35)); }
.fd-photo .fp-p:nth-child(2n) canvas { animation-delay: -0.23s; }
.fd-photo .fp-p:nth-child(3n) canvas { animation-delay: -0.46s; }
.fd-photo .fp-row.back canvas { animation-delay: -0.6s; }
.fd-photo .fp-boss { position: absolute; right: 0; bottom: 34%; width: 27%; transform: rotate(-8deg); z-index: 1; }
.fd-photo .fp-boss.side { width: 42%; bottom: 46%; right: 1%; z-index: 0; transform: none; }
.fd-photo .fp-boss.tennis { width: 40%; bottom: 44%; }
.fd-photo .fp-boss.side_kairyu { width: 62%; bottom: 45%; right: -3%; -webkit-mask: linear-gradient(#000 84%, transparent 97%); mask: linear-gradient(#000 84%, transparent 97%); }
.fd-photo .fp-boss.side_shou { width: 38%; bottom: 49%; }
.fd-photo .fp-boss.big { right: auto; left: -4%; width: 50%; bottom: 40%; transform: scaleX(-1); }
.fd-photo.many .fp-card { aspect-ratio: 0.76; }
.fd-photo.many .fp-row.back { bottom: 45%; z-index: 1; }
.fd-photo.many .fp-row.two .fp-p { margin: 0 4%; }
.fd-photo.many .fp-row:not(.two) .fp-p:nth-child(even) .fp-name { transform: translateY(1.6em); }
.fd-photo.many .fp-row:not(.back) { bottom: 2.5%; }
.fd-photo.many .fp-row:not(.two) { bottom: 7%; }
.fd-photo.many .fp-title { top: 6%; }
.fd-photo.many .fp-boss { width: 23%; bottom: 47%; }
.fd-photo.many .fp-boss.side { width: 44%; bottom: 66%; }
.fd-photo.many .fp-boss.tennis { width: 40%; bottom: 64%; right: -4%; }
.fd-photo.many .fp-title.top { top: 3%; }
.fd-photo.many .fp-title.long { top: 2.5%; }
.fd-photo.many .fp-boss.side_kairyu { width: 62%; }
.fd-photo.many .fp-boss.big { width: 54%; bottom: 62%; }
.fd-photo .fp-boss canvas { width: 100%; height: auto; }
.fd-photo .fp-name { margin-top: 4%; padding: 0 0.5em; border-radius: 1em; background: #fff; color: #4a3520; font-size: clamp(11px, 3.4vmin, 18px); font-weight: bold; white-space: nowrap; }
.fd-photo .fp-foot { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 0.6em; padding: 2.2% 1.5% 0; color: #4a3520; font-weight: bold; font-size: clamp(13px, 4vmin, 22px); }
.fd-photo .fp-tm { text-align: right; white-space: nowrap; line-height: 1.25; }
.fd-photo .fp-tm small { display: block; font-size: 0.72em; color: #8a7358; }
.fd-photo .fp-tm small.rec { color: #e5352b; font-size: 0.86em; }
.fd-photo .fp-foot b { color: #e08a00; margin-left: 0.35em; }
.fd-photo .fp-c { position: absolute; top: -6%; width: 10px; height: 14px; animation: fdfall linear infinite; }
.fd-photo.tight .fp-row { bottom: 16%; }
.fd-photo.tight .fp-name { padding: 0 0.35em; }
.fd-photo.tight .fp-p:nth-child(3n+2) .fp-name { transform: translateY(1.6em); }
.fd-photo.tight .fp-p:nth-child(3n) .fp-name { transform: translateY(3.2em); }
@keyframes fdin { from { opacity: 0; } }
@keyframes fdpop { from { transform: scale(0.5) rotate(-6deg); } }
@keyframes fdhop { from { transform: translateY(0); } to { transform: translateY(-7%); } }
@keyframes fdfall { to { transform: translateY(110vmin) rotate(620deg); } }
@media (prefers-reduced-motion: reduce) { .fd-photo * { animation: none !important; } }`;
const COLORS = ['#ff6b6b', '#ffd23f', '#4dc3ff', '#7ddf64', '#c792ff', '#ff9f43'];
function css() { if (!document.getElementById('fd-photo-css')) document.head.append(el('style', { id: 'fd-photo-css', text: CSS })); }
function flags() {
  const s = Array.from({ length: 11 }, (_, i) => { const x = i * 10 - 3, y = 4 + Math.sin((i + 0.5) / 11 * Math.PI) * 9; return `<path d="M${x} ${y}h8l-4 9z" fill="${COLORS[i % 6]}"/>`; }).join('');
  return `<svg class="fp-flags" viewBox="0 0 100 26" preserveAspectRatio="none"><path d="M-3 4Q50 24 107 4" fill="none" stroke="#8a6a4a" stroke-width="0.8"/>${s}</svg>`;
}
const slot = (p) => { const w = el('div'); w.fdP = p; w.style.display = 'contents'; paint(w); return w; };
function paint(w) { const c = w.fdP.tb ? bossStill(w.fdP.tb, 90) : personArt(w.fdP, 0), d = document.createElement('canvas'); d.width = c.width; d.height = c.height; d.getContext('2d').drawImage(c, 0, 0); w.replaceChildren(d); w.fdOk = !!w.fdP.tb || personFine(w.fdP); }

// 4人・5人で たて長の 画面は 2列（上に 2人）。横長の 画面は 1列
export const backRow = (n, w, h) => (n > 3 && h > w * 1.3 ? 2 : 0);
export function noteFdPhoto(f, ph) {
  const v = f.fdPhoto;
  if (!ph || f.game.battle) { if (v) { clearInterval(v.timer); v.box.remove(); f.fdPhoto = null; } return; }
  if (v && v.id === ph.id && v.box.isConnected) return;
  if (v) { clearInterval(v.timer); v.box.remove(); }
  css(); if (!v) warmPrizes(f.game, ph); // 宝箱の 中の 絵を 今の うちに
  const best = ph.bt?.[f.game.me?.id]; // 自分の いちばん 速い タイム（ない 時は 何も 出さない）
  const n = ph.p.length, back = backRow(n, innerWidth, innerHeight), wide = back ? 28 : Math.min(30, 80 / n), slots = [];
  const people = ph.p.map((p) => { const s = slot(p); slots.push(s); return el('div', { class: 'fp-p', style: { width: `${wide}%` } }, s, el('div', { class: 'fp-name', text: p.n })); });
  const boss = slot(ph.tb ? { tb: ph.tb } : { mon: ph.arts?.[0] || ph.art }), big = ph.arts?.[1] && slot({ mon: ph.arts[1] }); slots.push(boss); // arts … 竜のとりでの ★ごとの 主（2つ目は うしろの 巨竜）
  const pic = el('div', { class: 'fp-pic' }, el('div', { class: 'fp-sun' }), el('div', { html: flags() }), ...(big ? [el('div', { class: 'fp-boss side big' }, big)] : []), el('div', { class: `fp-boss${ph.arts ? ` side ${ph.arts[0]}` : ph.tb ? ' side tennis' : ''}` }, boss),
    ...Array.from({ length: 34 }, (_, i) => el('i', { class: 'fp-c', style: { left: `${(i * 37) % 100}%`, background: COLORS[i % 6], animationDuration: `${2.6 + (i * 7 % 10) / 5}s`, animationDelay: `${-(i * 13 % 30) / 10}s` } })),
    ...(back ? [el('div', { class: 'fp-row back two' }, ...people.slice(0, back))] : []), el('div', { class: `fp-row${n - back === 2 ? ' two' : ''}` }, ...people.slice(back)), el('div', { class: `fp-title${ph.t ? ' long' : ph.tb || ph.arts?.length === 1 ? ' top' : ''}`, text: ph.t || 'クリア！' }));
  const box = el('div', { class: `fd-photo${back ? ' many' : n > 3 ? ' tight' : ''}` }, el('div', { class: 'fp-card' }, pic, el('div', { class: 'fp-foot' }, el('span', {}, ph.name, el('b', { text: ph.star })), el('span', { class: 'fp-tm' }, ph.time, best ? el('small', best[1] ? { class: 'rec', text: '新記録！' } : { text: `ベストタイム ${best[0]}` }) : null))));
  document.getElementById('ui').append(box);
  f.fdPhoto = { id: ph.id, box, timer: setInterval(() => {
    if (backRow(n, innerWidth, innerHeight) !== back) { clearInterval(f.fdPhoto.timer); box.remove(); f.fdPhoto = null; noteFdPhoto(f, ph); return; } // 見て いる 間に スマホを 回した: ならべなおす（2列の ままだと 横持ちで 上下が 切れる）
    for (const s of slots) if (!s.fdOk) paint(s);
  }, 400) };
}
