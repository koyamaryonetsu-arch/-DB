// 第141回 B組: すごろくの 盤の 上に 出す 絵（手に入れた 物の カード・大きい スロット・宝箱・戦う 相手・ゴールの 景品）
//   どれも 今の 文が 出ている 間だけ。長さは ふやさない。speed（早おくり）で いっしょに 早く なる。さわれない（盤の タップは そのまま）
//   カードに 出す 物は、サーバーの 文から さがす（cardsOf）。サーバーの へんじは ふやして いない
import { el } from './dom.js';
import { rareNameHtml } from './rarity.js';
import { symbolURL } from '../render/casino.js';
import { monsterCanvas } from '../render/monsters.js';
import { miniBattle } from '../render/mon-mini.js';
import { itemArtURL } from '../render/sugoroku-items.js';
import { chestURL } from '../render/sugoroku-icons.js';
import { ITEMS } from '../../shared/data/items.js';
import { MONSTERS } from '../../shared/data/monsters.js';
import { TICKET_ITEM, DICE } from '../../shared/data/sugoroku.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const fmt = (n) => Number(n || 0).toLocaleString('ja-JP');
const num = (t) => Number(String(t).replace(/,/g, ''));

// ───── 文 → カード ─────
const pools = new Map();
// その 盤で 手に入る 物（名前の 長い じゅん。「上薬草」の 中の「薬草」を ひろわない ように）
function idsOf(B) {
  if (pools.has(B.id)) return pools.get(B.id);
  const s = new Set([TICKET_ITEM]), g = B.goal || {};
  for (const k of ['items', 'chest', 'gifts', 'sale', 'shop', 'vault']) for (const [id] of B[k] || []) s.add(id);
  for (const l of [g.pool, g.extra, g.firstBonus, g.stars?.pool]) for (const [id] of l || []) s.add(id);
  for (const id of [g.first, g.stars?.extra]) if (id) s.add(id);
  const list = [...s].filter((id) => ITEMS[id]).sort((a, b) => ITEMS[b].name.length - ITEMS[a].name.length);
  pools.set(B.id, list);
  return list;
}
const GET = /手に入れた|もらった|くれた|入っていた|落としていった|落ちていた|買った/;
// → [{ id, n, name }]（id: 物・$gold・$coin・$roll・$double など。文の 中の じゅん）
export function cardsOf(text, B) {
  const out = [];
  const roll = text.match(/さいころをふれる回数が(\d+)回増えた/);
  if (roll) out.push({ id: '$roll', n: Number(roll[1]), at: roll.index, name: `さいころ +${roll[1]}回` });
  if (!GET.test(text)) return out;
  let t = text;
  for (const k of ['double', 'pick', 'gold']) {
    const i = t.indexOf(`${DICE[k].name}を手に入れた`);
    // 行の はじめだけ（「黄金のさいころ」〈かざり〉の 中の「金のさいころ」では ない）
    if (i === 0 || t[i - 1] === '\n') return [...out, { id: k === 'gold' ? '$golddie' : `$${k}`, n: 1, at: i, name: DICE[k].name }];
  }
  for (const id of idsOf(B)) {
    const nm = ITEMS[id].name, i = t.indexOf(nm);
    if (i < 0) continue;
    const m = t.slice(i + nm.length).match(/^(?:×(\d+)|[をが](\d+)こ)/);
    out.push({ id, n: Number(m?.[1] || m?.[2] || 1), at: i, name: nm });
    t = t.slice(0, i) + '　'.repeat(nm.length) + t.slice(i + nm.length);
  }
  const g = t.match(/([\d,]+)ゴールド(?!で|へった)/);
  if (g) out.push({ id: '$gold', n: num(g[1]), at: g.index, name: `${g[1]}G` });
  const c = t.match(/コインを?([\d,]+)枚/);
  if (c) out.push({ id: '$coin', n: num(c[1]), at: c.index, name: `コイン${c[1]}枚` });
  return out.sort((a, b) => a.at - b.at);
}

const art = (id, cls = '') => el('img', { class: `sgc-art ${cls}`, src: itemArtURL(id), alt: '' });
const label = (c) => (c.id[0] === '$' ? el('span', { class: 'sgc-name num', text: c.name }) : el('span', { class: 'sgc-name', html: `${rareNameHtml(c.id)}${c.n > 1 ? ` ×${c.n}` : ''}` }));

// ───── 手に入れた 物の カード ─────
// low … こまが 画面の 上の ほうに いる（カードは 下に）
export function showCards(wrap, cards, { low = true } = {}) {
  if (!cards.length) return null;
  const box = el('div', { class: `sgc ${low ? 'low' : 'high'} ${cards.length > 2 ? 'many' : ''}`, 'aria-hidden': 'true' },
    ...cards.slice(0, 4).map((c, i) => el('div', { class: 'sgc-card', style: `animation-delay:${i * 90}ms` }, el('span', { class: 'sgc-ray' }), art(c.id), label(c))));
  wrap.append(box);
  return box;
}
export function hideBox(box) {
  if (!box?.isConnected) return;
  box.classList.add('out');
  setTimeout(() => box.remove(), 200);
}

// ───── スロットの マス ─────
const SYMS = ['seven', 'bar', 'star', 'bell', 'cherry'];
export async function bigSlot(wrap, reels, { speed = () => 1, stop, closed = () => false } = {}) {
  const cells = reels.map(() => el('img', { class: 'sgs-sym', alt: '' }));
  const box = el('div', { class: 'sgs', 'aria-hidden': 'true' },
    el('div', { class: 'sgs-lamps' }, ...Array.from({ length: 11 }, () => el('i'))),
    el('div', { class: 'sgs-win' }, ...cells.map((im) => el('span', { class: 'sgs-cell spin' }, im))), el('div', { class: 'sgs-foot' }));
  wrap.append(box);
  for (let k = 0; k < 3; k++) {
    const t0 = performance.now();
    while (performance.now() - t0 < 380 / speed()) {
      if (closed()) return box;
      for (let j = k; j < 3; j++) cells[j].src = symbolURL(SYMS[Math.floor(Math.random() * SYMS.length)]);
      await wait(60);
    }
    cells[k].src = symbolURL(reels[k]);
    cells[k].parentElement.classList.remove('spin');
    stop?.();
  }
  const same = reels[0] === reels[1] && reels[1] === reels[2];
  reels.forEach((r, i) => { if (reels.filter((q) => q === r).length >= 2) cells[i].parentElement.classList.add('hit'); });
  if (same) box.classList.add('same');
  await wait(300 / speed());
  return box;
}

// ───── 宝部屋・宝探しの 3つの 箱 ─────
// names … 箱の 中（サーバーの ことば）/ picked … 選んだ 箱
export async function openChests(wrap, names, picked, B, { speed = () => 1, sound } = {}) {
  const what = (nm) => (nm === 'からっぽ' ? { id: '$empty', name: '空っぽ' } : cardsOf(`${nm}を手に入れた`, B)[0] || { id: '$gold', name: nm });
  const items = names.map((nm, i) => {
    const c = what(nm);
    return el('div', { class: `sgx-one ${i === picked ? 'on' : ''}` }, el('span', { class: 'sgc-ray' }),
      el('span', { class: 'sgx-in' }, art(c.id)), el('img', { class: 'sgx-box', src: chestURL(0), alt: '' }), el('span', { class: 'sgx-name', text: c.name }));
  });
  const box = el('div', { class: 'sgx', 'aria-hidden': 'true' }, ...items);
  wrap.append(box);
  const open = (i) => { items[i].classList.add('open'); items[i].querySelector('.sgx-box').src = chestURL(1); };
  await wait(520 / speed()); // ガタガタ…
  sound?.();
  open(picked);
  setTimeout(() => names.forEach((_, i) => { if (i !== picked) open(i); }), 420 / speed());
  return box;
}

// ───── 魔物の 絵（大きめ。PC でも こまかい 絵）─────
export function monPicture(sp, cls = '') {
  const c = el('canvas', { class: cls, 'aria-label': MONSTERS[sp]?.name || '' });
  const put = (src, fine) => {
    c.width = src.width; c.height = src.height;
    c.getContext('2d').drawImage(src, 0, 0);
    c.classList.toggle('fine', fine);
  };
  const old = monsterCanvas(sp, 0, 64);
  if (old) put(old, false);
  let n = 0;
  const go = () => {
    const m = miniBattle(sp, 40);
    if (m) put(m, true);
    else if (n++ < 200) setTimeout(go, 50);
  };
  go();
  return c;
}
// 戦いの マス・ボス
export function showFoes(wrap, mons, boss) {
  const box = el('div', { class: `sgf ${boss ? 'boss' : ''}`, 'aria-hidden': 'true' },
    el('div', { class: 'sgf-row' }, ...mons.slice(0, 4).map((sp, i) => el('span', { class: 'sgf-one', style: `animation-delay:${i * 110}ms` }, monPicture(sp, 'sgf-mon')))),
    el('div', { class: 'sgf-plate' }, el('span', { class: 'sgf-tag', text: boss ? 'ボス' : '戦い' }), el('span', { text: boss || [...new Set(mons)].map((sp) => MONSTERS[sp]?.name).filter(Boolean).join('・') })));
  wrap.append(box);
  return box;
}

// ───── ゴールの 景品 ─────
// 文が 1つ すすむ ごとに 1つ: 大きく 出す → つぎの 物が 来たら 下に ならべる
export function goalBoard(wrap, { first = false, onTap } = {}) {
  const now = el('div', { class: 'sgg-now' }), list = el('div', { class: 'sgg-list' });
  const box = el('div', { class: 'sgg', onclick: () => { box.classList.toggle('out'); onTap?.(); } }, el('div', { class: 'sgg-title', text: first ? '初めてのゴール！' : 'ゴールの景品' }), now, list);
  let prev = [], best = null;
  const chip = (c) => el('div', { class: 'sgg-chip' }, art(c.id), label(c));
  const show = (cards, tag) => {
    now.innerHTML = '';
    now.append(...cards.map((c, i) => el('div', { class: `sgg-big ${tag ? 'prize' : ''}`, style: `animation-delay:${i * 90}ms` }, el('span', { class: 'sgc-ray' }), art(c.id), tag ? el('span', { class: 'sgg-tag', text: tag }) : '', label(c))));
  };
  return {
    box,
    add(cards, tag = '') {
      if (!cards.length) return;
      if (!box.isConnected) wrap.append(box);
      for (const c of prev) list.append(chip(c));
      if (tag) best = { cards, tag };
      prev = cards;
      show(cards, tag);
    },
    // さいご: いちばんの 景品を 大きい まま のこす
    done() {
      if (!best || prev === best.cards) return;
      for (const c of prev) list.append(chip(c));
      const names = best.cards.map((c) => c.id);
      [...list.children].forEach((x) => { if (names.some((id) => x.querySelector('img')?.getAttribute('src') === itemArtURL(id))) x.remove(); });
      prev = best.cards;
      show(best.cards, best.tag);
    },
  };
}

// ───── 見た目（.sugoroku-panel の 中だけ）─────
export const CARD_CSS = `
.sugoroku-panel .sgc, .sugoroku-panel .sgs, .sugoroku-panel .sgx, .sugoroku-panel .sgf { position: absolute; left: 0; right: 0; z-index: 2; pointer-events: none; display: flex; justify-content: center; }
.sugoroku-panel .sgc { gap: 0.4em; }
.sugoroku-panel .sgc.low { bottom: 7%; }
.sugoroku-panel .sgc.high { top: 15%; }
.sugoroku-panel .out { opacity: 0; transition: opacity 0.18s; }
.sgc-card, .sgg-big { position: relative; display: flex; flex-direction: column; align-items: center; animation: sgc-pop 0.36s cubic-bezier(.2, 1.5, .4, 1) backwards; }
@keyframes sgc-pop { from { opacity: 0; transform: translateY(26px) scale(0.3); } }
.sgc-art { position: relative; width: clamp(82px, 27cqmin, 150px); height: auto; aspect-ratio: 1; filter: drop-shadow(0 4px 0 rgba(20, 8, 40, 0.45)); }
.sgc.many .sgc-art { width: clamp(58px, 19cqmin, 110px); }
.sgc-ray { position: absolute; left: 50%; top: 0; width: 190%; aspect-ratio: 1; transform: translate(-50%, -26%); border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 250, 210, 0.95) 0 18%, rgba(255, 226, 120, 0.5) 40%, rgba(255, 220, 110, 0) 66%); }
.sgc-name { position: relative; margin-top: -0.5em; padding: 0.12em 0.8em; border-radius: 1em; background: rgba(28, 14, 58, 0.94); border: 2px solid #ffd76a; color: #fff; white-space: nowrap; font-size: clamp(15px, 4.4cqmin, 22px); line-height: 1.35; }
.sgc-name.num { color: #ffe25a; font-size: clamp(18px, 5.6cqmin, 28px); }
.sgs { top: 50%; flex-direction: column; width: min(84%, 380px); margin: 0 auto; transform: translateY(-50%); padding: 10px 12px 12px; border-radius: 18px; background: linear-gradient(#a04ae0, #5a2296); border: 4px solid #1b1330; box-shadow: inset 0 0 0 3px #ffcf4a, 0 8px 0 rgba(20, 8, 40, 0.5); animation: sgc-pop 0.3s cubic-bezier(.2, 1.4, .4, 1) backwards; }
.sugoroku-panel .sgs { top: 48%; animation-name: sgs-in; }
@keyframes sgs-in { from { opacity: 0; transform: translateY(-50%) scale(0.5); } }
.sgs-lamps { display: flex; justify-content: space-between; padding: 1px 4px 8px; }
.sgs-lamps i { width: 9px; height: 9px; border-radius: 50%; background: #ffb52e; box-shadow: 0 0 0 2px #1b1330; animation: sgs-lamp 0.8s steps(2) infinite; }
.sgs-lamps i:nth-child(even) { animation-delay: -0.4s; }
@keyframes sgs-lamp { 50% { background: #fff6c0; box-shadow: 0 0 0 2px #1b1330, 0 0 8px 2px #ffe27a; } }
.sgs-win { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; padding: 7px; border-radius: 10px; background: #1b1330; }
.sgs-cell { display: flex; justify-content: center; overflow: hidden; border-radius: 7px; background: linear-gradient(#b9b2cc, #fffdf6 24%, #fffdf6 76%, #b9b2cc); }
.sgs-sym { width: min(100%, 100px); aspect-ratio: 1; padding: 6%; object-fit: contain; image-rendering: pixelated; }
.sgs-cell.spin .sgs-sym { animation: sgs-spin 0.12s linear infinite; opacity: 0.75; }
@keyframes sgs-spin { from { transform: translateY(-26%); } to { transform: translateY(26%); } }
.sgs-cell.hit { background: linear-gradient(#ffd84a, #fff8d0 30%, #fff8d0 70%, #ffd84a); box-shadow: 0 0 0 3px #ffd84a; }
.sgs.same .sgs-cell.hit .sgs-sym { animation: sgs-bump 0.4s ease-in-out infinite alternate; }
@keyframes sgs-bump { to { transform: scale(1.14); } }
.sgs-foot { height: 9px; margin: 9px 22% 0; border-radius: 5px; background: #1b1330; box-shadow: 0 2px 0 rgba(255, 255, 255, 0.25); }
.sugoroku-panel .sgx { top: 24%; gap: 1.5%; padding: 0 2%; align-items: flex-end; }
.sgx-one { position: relative; flex: 0 1 31%; max-width: 190px; min-width: 0; display: flex; flex-direction: column; align-items: center; animation: sgc-pop 0.26s ease-out backwards; }
.sgx-one .sgc-ray { opacity: 0; transition: opacity 0.2s; width: 170%; }
.sgx-box { position: relative; width: 100%; aspect-ratio: 1; }
.sgx-one.on:not(.open) .sgx-box { animation: sgx-shake 0.17s linear 3; }
@keyframes sgx-shake { 25% { transform: rotate(-7deg) translateY(-5px); } 75% { transform: rotate(7deg) translateY(-5px); } }
.sgx-in { position: absolute; left: 50%; top: 22%; width: 66%; transform: translate(-50%, 30%) scale(0.2); opacity: 0; transition: transform 0.34s cubic-bezier(.2, 1.6, .4, 1), opacity 0.12s; z-index: 1; }
.sgx-in .sgc-art { width: 100%; }
.sgx-one.open .sgx-in { opacity: 1; transform: translate(-50%, -62%) scale(1); }
.sgx-name { position: relative; z-index: 1; margin-top: -0.7em; padding: 0.1em 0.4em; border-radius: 1em; background: rgba(28, 14, 58, 0.94); border: 2px solid #8f86b4; font-size: clamp(11px, 3.2cqmin, 18px); line-height: 1.3; text-align: center; text-wrap: balance; word-break: keep-all; overflow-wrap: anywhere; opacity: 0; transition: opacity 0.15s; }
.sgx-one.open .sgx-name { opacity: 1; }
.sgx-one.on { z-index: 1; transform: scale(1.08); }
.sgx-one.on .sgx-name { border-color: #ffd76a; color: #ffe25a; }
.sgx-one.on.open .sgc-ray { opacity: 1; }
.sgx-one.open:not(.on) { filter: brightness(0.62) saturate(0.8); }
.sugoroku-panel .sgf { top: 0; bottom: 0; flex-direction: column; justify-content: center; align-items: center; background: radial-gradient(ellipse at 50% 50%, rgba(150, 20, 30, 0.28), rgba(20, 4, 24, 0.66)); animation: sgf-in 0.25s ease-out; }
.sgf.boss { background: radial-gradient(ellipse at 50% 46%, rgba(190, 20, 40, 0.42), rgba(16, 2, 20, 0.82)); }
@keyframes sgf-in { from { opacity: 0; } }
.sgf-row { display: flex; justify-content: center; align-items: flex-end; gap: 1%; width: 96%; }
.sgf-one { flex: 0 1 auto; min-width: 0; display: flex; animation: sgf-drop 0.42s cubic-bezier(.3, 1.5, .5, 1) backwards; }
@keyframes sgf-drop { from { opacity: 0; transform: translateY(-70px) scale(1.25); } }
.sgf-mon { height: clamp(84px, 36cqmin, 190px); max-width: 100%; object-fit: contain; image-rendering: pixelated; filter: drop-shadow(0 5px 0 rgba(10, 0, 20, 0.5)); }
.sgf-mon.fine { image-rendering: auto; }
.sgf.boss .sgf-mon { height: clamp(130px, 58cqmin, 320px); }
.sgf-plate { display: flex; align-items: center; gap: 0.5em; max-width: 94%; margin-top: 0.5em; padding: 0.18em 0.9em 0.18em 0.3em; border-radius: 1.2em; background: rgba(26, 8, 34, 0.94); border: 2px solid #ff7a6a; color: #fff; font-size: clamp(14px, 4.2cqmin, 22px); line-height: 1.35; }
.sgf-tag { flex: none; padding: 0.02em 0.7em; border-radius: 1em; background: #e0323c; color: #fff; font-size: 0.86em; }
.sugoroku-panel .sgg { position: absolute; left: 4%; right: 4%; top: 50%; transform: translateY(-50%); max-width: 560px; margin: 0 auto; z-index: 3; display: flex; flex-direction: column; align-items: center; gap: 0.4em; padding: 0.5em 0.6em 0.7em; border-radius: 16px; cursor: pointer;
  background: radial-gradient(ellipse at 50% 38%, rgba(126, 60, 178, 0.96), rgba(34, 12, 66, 0.96)); border: 3px solid #ffd76a; box-shadow: 0 0 0 3px #1b1330, 0 0 26px rgba(255, 220, 110, 0.6); animation: sgs-in 0.3s cubic-bezier(.2, 1.4, .4, 1) backwards; }
.sugoroku-panel .sgg.out { pointer-events: none; }
.sgg-title { padding: 0 1em; color: #ffe84a; font-size: clamp(18px, 5.4cqmin, 28px); text-shadow: 0 2px 0 #6a1a4a; }
.sgg-now { display: flex; justify-content: center; gap: 0.6em; min-height: clamp(118px, 40cqmin, 220px); align-items: center; }
.sgg-big .sgc-art { width: clamp(72px, 23cqmin, 130px); }
.sgg-big.prize .sgc-art { width: clamp(92px, 32cqmin, 180px); }
.sgg-tag { position: absolute; top: 0; left: -0.6em; padding: 0.05em 0.7em; border-radius: 1em; background: #ff5f9e; color: #fff; border: 2px solid #1b1330; font-size: clamp(12px, 3.4cqmin, 18px); transform: rotate(-9deg); white-space: nowrap; }
.sgg-list { position: relative; z-index: 1; display: flex; flex-wrap: wrap; justify-content: center; gap: 0.3em; width: 100%; }
.sgg-chip { display: inline-flex; align-items: center; gap: 0.2em; padding: 0 0.6em 0 0.15em; border-radius: 1.4em; background: rgba(20, 8, 44, 0.7); font-size: clamp(12px, 3.5cqmin, 17px); animation: sgc-pop 0.3s ease-out backwards; }
.sgg-chip .sgc-art { width: 2.3em; filter: none; }
.sgg-chip .sgc-name { margin: 0; padding: 0; border: 0; background: none; font-size: 1em; }
@media (prefers-reduced-motion: reduce) { .sgs-lamps i, .sgs.same .sgs-cell.hit .sgs-sym { animation: none; } }
`;
