// 家族ダンジョンの ごほうび（world/fd-rewards.js）: だれが・何を・いくつ 手に 入れたか
//   k: 'me' … 自分の 分。大きな 窓（A・B・押す で 閉じる）
//   k: 'one' … 家族の 分。小さな 札（文の お知らせと 同じ 所に ならぶ。ひとりでに 消える。窓が 出て いる 間は かくす … 1枚の ほうで 分かる）
//   k: 'all' … 「今回のごほうび」の 1枚。1人 1行。入りきらない 時は 上下で 送る
//   受けとった 人（who）で ない キャラに かわったら 出さない（タイトルへ もどって、ほかの 人で 始めた 時。もとの 人が もどると、サーバーが もう 一度 送る）
//   窓は 1つずつ。話・戦い・メニュー・ほかの 窓・横から見る 冒険や レースの 画面の 間は 待って、終わってから 出す（出して いる 間に 始まったら しまって、また 出す）
import { el, holdToasts } from './ui/dom.js';
import { ITEMS } from '../shared/data/items.js';
import { FD_LOOKS } from '../shared/data/items-fd.js';
import { FD_NIGHT_PRIZES } from '../shared/data/fd-night.js';
import { VEHICLES } from '../shared/data/vehicles.js';
import { gearIcon, gearIcons, GEAR_TYPES } from './render/gear-icon.js';
import { itemArtURL } from './render/sugoroku-items.js';
import { vehicleCanvas } from './render/vehicle-art.js';
import { heroStill } from './render/hero-preview.js';
import { personArt } from './battle-mon-state.js';
import { LOW } from './ui/land-css.js';

const GUARD = 500; // 出て すぐの A（宝箱を 開けた ボタンの つづき）では 閉じない
const CSS = `
.fdz { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); z-index: 40; box-sizing: border-box; width: min(calc(100% - 12px), 640px); max-height: calc(100% - 12px - var(--safe-t) - var(--safe-b)); display: flex; flex-direction: column; background: var(--win-solid); padding: 0.55em 0.7em 0.6em; }
.fdz.me { width: min(calc(100% - 20px), 460px); }
.fdz h2 { flex: none; margin: 0 0 0.35em; text-align: center; font-size: 1.2em; color: var(--accent); }
.fdz h2 small { display: block; font-size: 0.66em; font-weight: normal; color: #fff; }
.fdz .fz-list { flex: 0 1 auto; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 0.35em; }
.fdz .btn { flex: none; align-self: center; margin-top: 0.5em; min-width: 9em; min-height: 44px; }
.fz-pic { flex: none; display: inline-flex; align-items: center; justify-content: center; }
.fz-pic img, .fz-pic canvas { width: 100% !important; height: 100% !important; object-fit: contain; }
.fz-mark { display: inline-block; padding: 0 0.45em; border-radius: 0.7em; font-size: 0.74em; font-weight: bold; line-height: 1.5; white-space: nowrap; color: #2a1c00; background: #ffd23f; }
.fz-mark.first { background: #ff9ac0; color: #40001c; }
.fz-mark.rec { background: #8fe6ff; color: #00283a; }
.fdz.me .fz-it { display: flex; align-items: center; gap: 0.7em; padding: 0.3em 0.5em; border-radius: 10px; background: rgba(255, 255, 255, 0.08); }
.fdz.me .fz-pic { width: 3.6em; height: 3.6em; }
.fdz.me .fz-t { min-width: 0; line-height: 1.4; }
.fdz.me .fz-t b { font-size: 1.1em; }
.fdz.all .fz-row { flex: none; display: flex; align-items: center; gap: 0.5em; padding: 0.25em 0.45em; border-radius: 10px; background: rgba(255, 255, 255, 0.07); }
.fdz.all .fz-row.mine { background: rgba(255, 214, 107, 0.2); outline: 2px solid var(--accent); outline-offset: -2px; }
.fdz.all .fz-face { flex: none; width: 2.7em; height: 3.3em; display: flex; align-items: center; justify-content: center; }
.fz-face canvas { max-width: 100%; max-height: 100%; }
.fdz.all .fz-b { flex: 1; min-width: 0; }
.fz-n { display: flex; flex-wrap: wrap; align-items: center; gap: 0.1em 0.4em; font-weight: bold; }
.fz-its { display: flex; flex-wrap: wrap; gap: 0.05em 0.75em; font-size: 0.86em; line-height: 1.45; }
.fz-its .fz-c { display: inline-flex; align-items: center; gap: 0.2em; }
.fz-its .fz-c.big { color: #ffe08a; }
.fz-its .fz-c.first { color: #ffc0d8; }
.fz-its .fz-pic { width: 1.7em; height: 1.7em; }
.fz-no { color: var(--muted); }
#toast .fz-one { display: flex; align-items: center; gap: 0.45em; text-align: left; max-width: min(92vw, 460px); box-sizing: border-box; padding: 0.3em 0.6em; animation-duration: 8s; }
body.fdz-on #toast .fz-one { display: none; }
.fz-one .fz-face { flex: none; width: 2.2em; height: 2.7em; display: flex; align-items: center; justify-content: center; }
@media ${LOW} {
  .fdz { padding: 0.35em 0.7em 0.4em; width: min(calc(100% - 12px), 760px); }
  .fdz.me { width: min(calc(100% - 20px), 620px); }
  .fdz h2 { font-size: 1.05em; margin-bottom: 0.2em; }
  .fdz h2 small { display: inline; margin-left: 0.8em; }
  .fdz.me .fz-list { display: grid; grid-template-columns: 1fr 1fr; }
  .fdz.me .fz-pic { width: 2.7em; height: 2.7em; }
  .fdz.all .fz-face { width: 2em; height: 2.4em; }
  .fdz .btn { margin-top: 0.3em; min-height: 38px; }
}
@media (orientation: portrait) and (max-width: 340px) { .fdz { padding: 0.4em 0.45em 0.45em; } .fdz.all .fz-face { width: 2.2em; height: 2.8em; } .fz-its { font-size: 0.8em; } }`;
function css() { if (!document.getElementById('fdz-css')) document.head.append(el('style', { id: 'fdz-css', text: CSS })); }

const G = (n) => `${Number(n || 0).toLocaleString('en-US')}G`;
// 1人分の 物を ならべる: [{ id, name, n, mark, kind }]（お金 → 初めての 物 → 今日の 大きい 物 → ふだんの 物）
export function prizeList(r) {
  const it = (r.it || []).map(([id, n, mark]) => ({ id, name: ITEMS[id]?.name || '？？？', n, mark: mark || '', kind: 'item' })), of = (m) => it.filter((e) => e.mark === m);
  return [...(r.ride ? [{ id: r.ride, name: VEHICLES[r.ride]?.name || '乗り物', n: 1, mark: 'first', kind: 'ride' }] : []), ...of('first'), ...(r.ttl ? [{ id: '', name: `称号「${r.ttl}」`, n: 1, mark: 'first', kind: 'title' }] : []),
    ...of('big'), ...of(''), ...(r.g ? [{ id: '$gold', name: G(r.g), n: 1, mark: r.bg ? 'big' : '', kind: 'gold' }] : [])];
}
const copy = (c) => { const d = document.createElement('canvas'); d.width = c.width; d.height = c.height; d.getContext('2d').drawImage(c, 0, 0); return d; };
function pic(e, r) {
  const w = el('span', { class: 'fz-pic' });
  try {
    if (e.kind === 'ride') w.append(copy(vehicleCanvas(e.id, `fdz:${r.c}`, (d, f) => heroStill(r.look, r.job, r.eq, d, f), 'left', 0)));
    else if (GEAR_TYPES.has(ITEMS[e.id]?.type)) w.append(gearIcon(e.id, 72));
    else w.append(el('img', { src: itemArtURL(e.kind === 'title' ? 'sugoroku_crown' : e.id), alt: '' }));
  } catch (err) { console.error(err); } // 絵が 出せなくても、名前は 出す
  return w;
}
const face = (r) => { const w = el('span', { class: 'fz-face' }); try { w.append(copy(personArt(r, 0))); } catch (err) { console.error(err); } return w; };
const MARK = { big: '今日の大きいごほうび', first: '初めてのクリア' };
const recMark = (r) => (r.rec === undefined ? null : el('span', { class: 'fz-mark rec', text: r.rec ? `新記録 ${r.rec}` : '新記録' }));
const chip = (e, r) => el('span', { class: `fz-c ${e.mark}` }, pic(e, r), el('span', { text: `${e.name}${e.n > 1 ? `×${e.n}` : ''}` }));
const marks = (r) => [r.f || r.ttl ? el('span', { class: 'fz-mark first', text: MARK.first }) : null, r.bg ? el('span', { class: 'fz-mark', text: '大きいごほうび' }) : null, recMark(r)];

function meBox(o) {
  const l = prizeList(o.row);
  return el('div', { class: 'win fdz me' }, el('h2', {}, 'ごほうび', recMark(o.row) ? el('small', {}, recMark(o.row)) : null),
    el('div', { class: 'fz-list' }, ...l.map((e) => el('div', { class: 'fz-it' }, pic(e, o.row), el('div', { class: 'fz-t' }, e.mark ? el('span', { class: `fz-mark ${e.mark}`, text: MARK[e.mark] }) : null, el('div', {}, el('b', { text: `${e.name}${e.n > 1 ? `×${e.n}` : ''}` }), 'を手に入れた！'))))));
}
function allBox(o, me) {
  const a = o.all;
  return el('div', { class: 'win fdz all' }, el('h2', {}, a.again ? '前のごほうび' : '今回のごほうび', el('small', { text: `${a.name}　${a.star}${a.time ? `　${a.time}` : ''}` })),
    el('div', { class: 'fz-list' }, ...a.rows.map((r) => el('div', { class: `fz-row${r.c === me ? ' mine' : ''}` }, face(r), el('div', { class: 'fz-b' }, el('div', { class: 'fz-n' }, el('span', { text: r.n }), ...marks(r)),
      r.no ? el('div', { class: 'fz-its fz-no', text: a.part ? 'まだ、宝箱を開けていない' : '宝箱を開けなかった' }) : el('div', { class: 'fz-its' }, ...prizeList(r).map((e) => chip(e, r))))))));
}
function oneCard(r) {
  css();
  const t = el('div', { class: 'win t fz-one' }, face(r), el('div', {}, el('div', { class: 'fz-n' }, el('span', { text: `${r.n}が手に入れた！` })), el('div', { class: 'fz-its' }, ...prizeList(r).map((e) => chip(e, r)))));
  document.getElementById('toast').append(t);
  setTimeout(() => t.remove(), 8000);
}

// 終わりの 部屋に 入った 時（写真の 間）に、出るかも しれない 見た目装備の 絵を 先に かいて おく。返す: 先に かく じゅん番（★4からの 帽子 → 自分が 次に もらう 物 → ほかの 物）
export function warmPrizes(g, ph, warm = (l) => gearIcons().warm(l)) {
  const n = (String(ph?.star || '').match(/★/g) || []).length, bits = Number(g.me?.quests?.fdLook) || 0, next = FD_LOOKS.findIndex((_, j) => !(bits & (1 << j)));
  const l = [...new Set([FD_NIGHT_PRIZES[n], FD_LOOKS[next], ...FD_LOOKS].filter(Boolean))];
  warm(l);
  return l;
}
const quiet = (g) => g.state === 'field' && !g.battle && !g.busy && !g.menuOpen && !g.script?.running && !document.getElementById('famact') && !document.getElementById('race') && !document.querySelector('.fd-photo') && !document.body.classList.contains('talking');
// 1つ 出して、閉じるまで 待つ。返す: 見て 閉じたか（false … ほかの 事が 始まって しまった）
function show(g, o) {
  css();
  return new Promise((resolve) => {
    const at = performance.now(), box = o.k === 'me' ? meBox(o) : allBox(o, g.me?.id), list = box.querySelector('.fz-list');
    const end = (ok) => { clearInterval(timer); g.input.pop(h); box.remove(); document.body.classList.remove('fdz-on'); resolve(ok); };
    const close = () => { if (performance.now() - at < GUARD) return; g.audio.sfx('confirm'); end(true); };
    const h = { el: box, onNav: (a) => { if (a === 'a' || a === 'b') close(); else if (a === 'up' || a === 'down') list.scrollBy({ top: (a === 'up' ? -1 : 1) * Math.max(60, list.clientHeight * 0.5) }); } };
    box.append(el('button', { class: 'btn primary', text: '閉じる', onclick: close }));
    document.getElementById('ui').append(box);
    document.body.classList.add('fdz-on'); holdToasts(true); // 「★★が開いた！」などの お知らせは、窓を 閉じた 後に
    g.input.push(h);
    g.audio.sfx(o.k === 'me' ? 'item' : 'quest');
    const timer = setInterval(() => { if (!g.fdzQ.includes(o) || o.who !== g.lastCharId) end(true); else if (!box.isConnected || !quiet(g) || g.input.stack.at(-1) !== h) end(false); }, 200);
  });
}
const runOf = (o) => (o.k === 'all' ? o.all.id : String(o.id).split(':')[0]);
// open … 窓を 出す 所（test/fd-prize.test.js で 入れかえる）
export async function fdPrizeMsg(g, m, wait, open = show) {
  if (m.k === 'one') return oneCard(m.row);
  m = { ...m, who: g.lastCharId };
  const q = (g.fdzQ ||= []), now = g.fdzNow;
  if (now && now.who === m.who && now.k === m.k && (m.k === 'me' ? now.id === m.id : now.all.id === m.all.id && !now.all.part)) return; // つなぎ直しで、今 出して いる 物が もう 一度 来た
  // 同じ 冒険の「まだの 人が いる」1枚は、あとから 来た 1枚に 入れかえる
  if (m.k === 'all') g.fdzQ = q.filter((o) => o.k !== 'all'); else g.fdzQ = q.filter((o) => o.id !== m.id);
  const run = runOf(m);
  g.fdzQ = g.fdzQ.filter((o) => o.who === m.who && (runOf(o) === run || o.all?.again)); // 前の 冒険の 分は、次の 分が 来たら 出さない（ポルカで 見直せる のも 新しい ほう）
  g.fdzQ.push(m);
  if (g.fdzOn) return;
  g.fdzOn = true;
  try {
    while ((g.fdzQ = g.fdzQ.filter((e) => e.who === g.lastCharId)).length) {
      if (!quiet(g) || g.input.busy) { await wait(150); continue; }
      const o = (g.fdzNow = g.fdzQ[0]), ok = await open(g, o);
      g.fdzNow = null;
      if (!ok || g.fdzQ.every((e) => e === o)) holdToasts(false); // 次の 窓が つづく 間は まだ しまって おく
      if (!ok) { await wait(300); continue; }
      if (!g.fdzQ.includes(o) || o.who !== g.lastCharId) continue; // 新しい 分に 入れかわった
      g.fdzQ = g.fdzQ.filter((e) => e !== o);
      g.net.send({ t: 'fdSeen', k: o.k, id: o.k === 'all' ? o.all.id : o.id });
    }
  } finally { holdToasts(false); g.fdzOn = false; g.fdzNow = null; }
}
