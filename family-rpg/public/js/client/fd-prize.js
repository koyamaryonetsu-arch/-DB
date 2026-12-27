// 家族ダンジョンの ごほうび（world/fd-rewards.js）: 自分が 何を・いくつ 手に 入れたか（家族の 分は 送られて こない）
//   大きな 窓が 1つ（A・B・押す で 閉じる。入りきらない 時は 上下で 送る）。again … 広間の ポルカからの 見直し
//   受けとった 人（who）で ない キャラに かわったら 出さない（タイトルへ もどって、ほかの 人で 始めた 時。もとの 人が もどると、サーバーが もう 一度 送る）
//   話・戦い・メニュー・ほかの 窓・横から見る 冒険や レースの 画面の 間は 待って、終わってから 出す（出して いる 間に 始まったら しまって、また 出す）
import { el, holdToasts } from './ui/dom.js';
import { ITEMS, SLOT_NAMES, SLOT_OF_TYPE, WEAPON_CAT_NAMES } from '../shared/data/items.js';
import { eggName, eggRarLabel } from '../shared/data/eggs.js';
import { FD_LOOKS } from '../shared/data/items-fd.js';
import { FD_NIGHT_PRIZES } from '../shared/data/fd-night.js';
import { VEHICLES } from '../shared/data/vehicles.js';
import { gearIcon, gearIcons, GEAR_TYPES } from './render/gear-icon.js';
import { itemArtURL } from './render/sugoroku-items.js';
import { vehicleCanvas } from './render/vehicle-art.js';
import { heroStill } from './render/hero-preview.js';
import { eggCanvas } from './ui/eggs.js';
import { LOW } from './ui/land-css.js';

const GUARD = 500; // 出て すぐの A（宝箱を 開けた ボタンの つづき）では 閉じない
const CSS = `
.fdz { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); z-index: 40; box-sizing: border-box; width: min(calc(100% - 20px), 460px); max-height: calc(100% - 12px - var(--safe-t) - var(--safe-b)); display: flex; flex-direction: column; background: var(--win-solid); padding: 0.55em 0.7em 0.6em; }
.fdz h2 { flex: none; margin: 0 0 0.35em; text-align: center; font-size: 1.2em; color: var(--accent); }
.fdz h2 small { display: block; font-size: 0.66em; font-weight: normal; line-height: 1.6; color: #fff; }
.fdz h2 .fz-mark { font-size: 1em; margin: 0 0.25em; }
.fdz .fz-list { flex: 0 1 auto; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 0.35em; }
.fdz .btn { flex: none; align-self: center; margin-top: 0.5em; min-width: 9em; min-height: 44px; }
.fz-pic { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 3.6em; height: 3.6em; }
.fz-pic img, .fz-pic canvas { width: 100% !important; height: 100% !important; object-fit: contain; }
.fz-mark { display: inline-block; padding: 0 0.45em; border-radius: 0.7em; font-size: 0.74em; font-weight: bold; line-height: 1.5; white-space: nowrap; color: #2a1c00; background: #ffd23f; }
.fz-mark.first { background: #ff9ac0; color: #40001c; }
.fz-mark.rec { background: #8fe6ff; color: #00283a; }
.fdz .fz-it { flex: none; display: flex; align-items: center; gap: 0.7em; padding: 0.3em 0.5em; border-radius: 10px; background: rgba(255, 255, 255, 0.08); }
.fdz .fz-t { min-width: 0; line-height: 1.35; }
.fdz .fz-t b { font-size: 1.1em; }
.fdz .fz-k { font-size: 0.8em; color: #c8d4f0; }
@media (orientation: landscape) and (min-width: 760px) { .fdz.many { width: min(calc(100% - 20px), 800px); } .fdz.many .fz-list { display: grid; grid-template-columns: 1fr 1fr; } }
@media ${LOW} {
  .fdz, .fdz.many { padding: 0.35em 0.7em 0.4em; width: min(calc(100% - 20px), 620px); }
  .fdz h2 { font-size: 1.05em; margin-bottom: 0.2em; }
  .fdz h2 small { display: inline; margin-left: 0.8em; }
  .fdz .fz-list { display: grid; grid-template-columns: 1fr 1fr; }
  .fdz .fz-pic { width: 2.7em; height: 2.7em; }
  .fdz .btn { margin-top: 0.3em; min-height: 38px; }
}
@media (orientation: portrait) and (max-width: 340px) { .fdz { padding: 0.4em 0.45em 0.45em; } }`;
function css() { if (!document.getElementById('fdz-css')) document.head.append(el('style', { id: 'fdz-css', text: CSS })); }

const G = (n) => `${Number(n || 0).toLocaleString('en-US')}G`;
// 何の 品か（窓の 小さな 字）
const SUB = { use: '道具', mat: '素材', key: '大事な物' };
export function kindOf(id, gacha = false) {
  const it = ITEMS[id];
  if (!it) return '';
  const k = it.type === 'weapon' ? WEAPON_CAT_NAMES[it.cat] || SLOT_NAMES.weapon : SLOT_NAMES[SLOT_OF_TYPE[it.type]] || (/^seed_|_nut$/.test(id) ? '強さが上がる品' : SUB[it.type] || '');
  return gacha ? `ガチャガチャの品・${k}` : it.src === 'fdf' ? `見た目の装備・${k}` : k;
}
// 1人分の 物を ならべる: [{ id, name, n, mark, kind, sub }]（初めての 物 → 今日の 大きい 物 → ふだんの 物 → お金）
export function prizeList(r) {
  const it = [
    ...(r.egg || []).map((e) => ({ id: e.id, name: eggName(e), n: 1, mark: e.mark || '', kind: 'egg', egg: e, sub: `魔物の卵・${eggRarLabel(e)}`, note: e.box ? '卵の預かり所へ送った' : '' })),
    ...(r.it || []).map(([id, n, mark, g]) => ({ id, name: ITEMS[id]?.name || '？？？', n, mark: mark || '', kind: 'item', sub: kindOf(id, !!g) })),
  ], of = (m) => it.filter((e) => e.mark === m);
  return [...(r.ride ? [{ id: r.ride, name: VEHICLES[r.ride]?.name || '乗り物', n: 1, mark: 'first', kind: 'ride', sub: '乗り物' }] : []), ...of('first'), ...(r.ttl ? [{ id: '', name: `「${r.ttl}」`, n: 1, mark: 'first', kind: 'title', sub: '称号' }] : []),
    ...of('big'), ...of(''), ...(r.g ? [{ id: '$gold', name: G(r.g), n: 1, mark: r.bg ? 'big' : '', kind: 'gold', sub: 'お金' }] : [])];
}
const copy = (c) => { const d = document.createElement('canvas'); d.width = c.width; d.height = c.height; d.getContext('2d').drawImage(c, 0, 0); return d; };
function pic(e, r) {
  const w = el('span', { class: 'fz-pic' });
  try {
    if (e.kind === 'ride') w.append(copy(vehicleCanvas(e.id, `fdz:${r.c}`, (d, f) => heroStill(r.look, r.job, r.eq, d, f), 'left', 0)));
    else if (e.kind === 'egg') w.append(eggCanvas({ id: e.id, theme: e.egg.theme, rar: e.egg.rar, steps: 0, need: 999 }, 3));
    else if (GEAR_TYPES.has(ITEMS[e.id]?.type)) w.append(gearIcon(e.id, 72));
    else w.append(el('img', { src: itemArtURL(e.kind === 'title' ? 'sugoroku_crown' : e.id), alt: '' }));
  } catch (err) { console.error(err); } // 絵が 出せなくても、名前は 出す
  return w;
}
const MARK = { big: '今日の大きいごほうび', first: '初めてのクリア' };
function meBox(o) {
  const r = o.row, l = prizeList(r), marks = [r.f || r.ttl ? el('span', { class: 'fz-mark first', text: MARK.first }) : null, r.rec === undefined ? null : el('span', { class: 'fz-mark rec', text: r.rec ? `新記録 ${r.rec}` : '新記録' })].filter(Boolean), where = [o.name, o.star, r.rec ? '' : o.time].filter(Boolean).join('　');
  return el('div', { class: `win fdz${l.length > 4 ? ' many' : ''}` }, el('h2', {}, o.again ? '前のごほうび' : 'ごほうび', where ? el('small', { text: where }) : null, marks.length ? el('small', {}, ...marks) : null),
    el('div', { class: 'fz-list' }, ...l.map((e) => el('div', { class: `fz-it k-${e.kind}` }, pic(e, r), el('div', { class: 'fz-t' }, e.mark && !(e.mark === 'first' && marks.length && e.kind === 'title') ? el('span', { class: `fz-mark ${e.mark}`, text: MARK[e.mark] }) : null, el('div', {}, el('b', { text: `${e.name}${e.n > 1 ? `×${e.n}` : ''}` })), el('div', { class: 'fz-k', text: [e.sub, e.note].filter(Boolean).join('　') }))))));
}

// 終わりの 部屋に 入った 時（写真の 間）に、出るかも しれない 見た目装備の 絵を 先に かいて おく。返す: 先に かく じゅん番（★4からの 帽子 → まだ ない 物 → ほかの 物）
export function warmPrizes(g, ph, warm = (l) => gearIcons().warm(l)) {
  const n = (String(ph?.star || '').match(/★/g) || []).length, bits = Number(g.me?.quests?.fdLook) || 0, left = FD_LOOKS.filter((_, j) => !(bits & (1 << j)));
  const l = [...new Set([FD_NIGHT_PRIZES[n], ...left, ...FD_LOOKS].filter(Boolean))];
  warm(l);
  return l;
}
const quiet = (g) => g.state === 'field' && !g.battle && !g.busy && !g.menuOpen && !g.script?.running && !document.getElementById('famact') && !document.getElementById('race') && !document.getElementById('tennis') && !document.querySelector('.fd-photo') && !document.body.classList.contains('talking');
// 出して、閉じるまで 待つ。返す: 見て 閉じたか（false … ほかの 事が 始まって しまった）
function show(g, o) {
  css();
  return new Promise((resolve) => {
    const at = performance.now(), box = meBox(o), list = box.querySelector('.fz-list');
    const end = (ok) => { clearInterval(timer); g.input.pop(h); box.remove(); document.body.classList.remove('fdz-on'); resolve(ok); };
    const close = () => { if (performance.now() - at < GUARD) return; g.audio.sfx('confirm'); end(true); };
    const h = { el: box, onNav: (a) => { if (a === 'a' || a === 'b') close(); else if (a === 'up' || a === 'down') list.scrollBy({ top: (a === 'up' ? -1 : 1) * Math.max(60, list.clientHeight * 0.5) }); } };
    box.append(el('button', { class: 'btn primary', text: '閉じる', onclick: close }));
    document.getElementById('ui').append(box);
    document.body.classList.add('fdz-on'); holdToasts(true); // 「★★が開いた！」などの お知らせは、窓を 閉じた 後に
    g.input.push(h);
    g.audio.sfx('item');
    const timer = setInterval(() => { if (!g.fdzQ.includes(o) || o.who !== g.lastCharId) end(true); else if (!box.isConnected || !quiet(g) || g.input.stack.at(-1) !== h) end(false); }, 200);
  });
}
// open … 窓を 出す 所（test/fd-prize.test.js で 入れかえる）
export async function fdPrizeMsg(g, m, wait, open = show) {
  if (m.k !== 'me') return; // 前の 版の サーバーの、家族の 分
  m = { ...m, who: g.lastCharId };
  const now = g.fdzNow;
  if (now && now.who === m.who && now.id === m.id) return; // つなぎ直しで、今 出して いる 物が もう 一度 来た
  g.fdzQ = [m]; // 前の 冒険の 分は、次の 分が 来たら 出さない（ポルカで 見直せる のも 新しい ほう）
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
      g.net.send({ t: 'fdSeen', k: 'me', id: o.id });
    }
  } finally { holdToasts(false); g.fdzOn = false; g.fdzNow = null; }
}
