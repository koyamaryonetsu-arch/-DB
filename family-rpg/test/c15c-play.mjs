// 第3幕の 遊びの 手ざわりを 数字で（だれも 見て いない 時の 道具。node --import ./test/c15a-open-hook.mjs test/c15c-play.mjs [words|feast|sneak]）
import { player15 } from './c15a-play.js';
import { place, fixedWorld } from './c9a-play.js';
import { step, pathTo, stride, joinParty } from './qb-helpers.js';
import { C15C, C15C_MAP } from '../public/js/shared/maps/c15c-flags.js';
import { C15C_MARK } from '../public/js/shared/maps/c15c-names.js';
import { VIL_POS15C as V, COVE_POS15C as P } from '../public/js/shared/maps/c15c-rows.js';
import { EATERS } from '../public/js/shared/world/qv-scenes-c15c.js';
import { SHADE } from '../public/js/shared/world/qv-scenes-c15c2.js';
import { MAPS, canStand } from '../public/js/shared/maps/index.js';
import { SIGS, hitsOf, sigFlag } from '../public/js/shared/drum-talk.js';

const press = (b) => b.send({ t: 'interact', kind: 'tile', x: b.s.x, y: b.s.y });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const scene = (w, c, id) => w.qvScenes?.get(`${c.id}:${id}`);
export async function crew(seed, n, flags) {
  const world = fixedWorld(seed), L = [];
  for (let i = 0; i < n; i++) L.push(await player15(world, ['ソラ', 'ハナ', 'リク', 'ユメ'][i], 'c15_act2', flags));
  for (const l of L.slice(1)) await joinParty(world, L[0].bot, l.bot);
  return { world, bots: L.map((l) => l.bot), c: L[0].bot.s.char };
}
// 家族 n人で おりを 開ける。how: rush … よけない・careful … 灯りが 近い 時は たるの かげか 遠くで 待つ
export async function sneak(seed, n, how) {
  const { world, bots, c } = await crew(seed, n, [C15C.start, C15C.words, C15C.feast, C15C.jungle]);
  for (const b of bots) await place(b, C15C_MAP.cove, P.arrive.x, P.arrive.y, 'right', { bots: bots.filter((q) => q !== b) });
  await step(world, bots, 3);
  const plan = bots.map((_, i) => P.cages.map((q, j) => j).filter((j) => j % n === i)), path = bots.map(() => null), t0 = world.now(); let found = 0;
  for (let k = 0; k < 9000 && !c.flags[C15C.sneak]; k++) {
    const g = scene(world, c, 'c15c_sneak'); if (g) found = g.st.found;
    for (const [i, b] of bots.entries()) {
      const s = b.s; if (s.busy || !g) continue;
      const j = plan[i].find((q) => !c.flags[C15C_MARK[`cage${q + 1}`]]), tail = g.st.tail.get(s.id)?.length;
      const go = tail || j === undefined ? P.arrive : { x: P.cages[j].x, y: P.cages[j].y + 2 };
      if (!tail && j !== undefined && dist(s, { x: go.x + 0.5, y: go.y + 0.5 }) < 0.6) { if (k % 5 === 0) press(b); continue; }
      const key = `${go.x},${go.y}`; if (path[i]?.key !== key || dist(path[i].last || s, s) > 3) path[i] = { key, p: pathTo(world, s, go.x, go.y) };
      path[i].last = { x: s.x, y: s.y };
      if (how === 'careful' && !g.st.howl) { const A = path[i].p.slice(0, 7).map((q) => ({ x: Math.floor(q.x) + 0.5, y: Math.floor(q.y) + 0.5 })), hot = g.st.l.some((l) => A.some((q, j) => { const f = j / 4.6 * 2.6; return dist({ x: l.x + (l.vx || 0) * f, y: l.y + (l.vy || 0) * f }, q) < l.r + 0.5; })), here = g.st.l.some((l) => dist(l, s) < l.r + 1.2); if (hot && !here) continue; }
      stride(world, b, path[i].p, 4.6);
    }
    await step(world, bots);
  }
  return { seed, n, how, ok: !!c.flags[C15C.sneak], sec: Math.round((world.now() - t0) / 1000), found };
}
// 太鼓: beat … きちんと / mash … 連打 / card … 絵で えらぶ（1まいずつ）
export async function words(seed, how) {
  const { world, bots, c } = await crew(seed, 1, [C15C.start]), b = bots[0], out = [];
  for (const { n, beat } of SIGS) {
    if (n === 2) { await place(b, C15C_MAP.village, 35, 40, 'up'); await step(world, bots, 3); for (const f of V.fruits) { let p = pathTo(world, b.s, f.x, f.y); while (p.length) { stride(world, b, p, 4.6); await step(world, bots); } press(b); await step(world, bots, 2); p = pathTo(world, b.s, 36, 40); while (p.length) { stride(world, b, p, 4.6); await step(world, bots); } press(b); await step(world, bots, 2); } }
    if (n === 3) for (const h of V.hide) { await place(b, C15C_MAP.village, h.x, h.y + 1, 'up'); await step(world, bots, 60); }
    if (n === 4) { await place(b, C15C_MAP.village, 24, 17, 'right'); await step(world, bots, 40); await place(b, C15C_MAP.village, 31, 17, 'right'); await step(world, bots, 5); }
    if (n === 1 || n === 5) await place(b, C15C_MAP.village, V.sig[n].x + 1, V.sig[n].y + 1, 'left');
    await step(world, bots, 5);
    const t0 = world.now(); let k = 0;
    for (; k < 40 && !c.flags[sigFlag(n)]; k++) {
      const g = scene(world, c, 'c15c_words'); if (!g) { await step(world, bots, 5); continue; }
      if (how === 'card') { const q = g.st.s[n], o = q.cards.find((e) => !q.off.has(e.k)); if (o) { b.s.x = o.x; b.s.y = o.y; press(b); } await step(world, bots, 12); } else if (how === 'mash') { for (let i = 0; i < 14; i++) { press(b); await step(world, bots, 2); } await step(world, bots, 10); } else { for (const ch of beat) { press(b); if (ch === 'd') { await step(world, bots, 2); press(b); await step(world, bots, 2); } else await step(world, bots, 4); } await step(world, bots, 22); }
      while (b.s.busy) await step(world, bots);
    }
    out.push([n, !!c.flags[sigFlag(n)], k, Math.round((world.now() - t0) / 1000)]);
  }
  return { how, out, words: !!c.flags[C15C.words], hits: SIGS.map((q) => hitsOf(q.beat)).join() };
}
// 絵の札は、どの 先生の どの 場所に 出ても えらべる: 札の 上・まわりに 立って、案内（tg）が 出て、おすと 1回 すすむ
// 同じ 正しい 札を 2人が 同時に おす: 1つだけ 数え、2人めを「ちがった」に しない。0.8秒 すぎたら いつもどおり
export async function both(seed) {
  const { world, bots, c } = await crew(seed, 2, [C15C.start]), p = V.sig[1].stands[1], cards = (q, i) => { q.cards = V.sig[1].stands.map((o, j) => ({ k: [1, 2, 3][(j + i) % 3], x: o.x + 0.5, y: o.y + 0.5 })); };
  for (const b of bots) await place(b, C15C_MAP.village, p.x, p.y, 'up', { bots: bots.filter((q) => q !== b) });
  await step(world, bots, 3);
  const g = scene(world, c, 'c15c_words'), q = g.st.s[1], see = () => [q.ok, q.miss, q.off.size];
  cards(q, 2); press(bots[0]); cards(q, 0); press(bots[1]); const same = see(); // ならびかわって、おなじ 所は 2の 札（ちがう 絵）
  await step(world, bots, 20); cards(q, 0); press(bots[1]); const later = see();
  return { how: 'both', ok: `${same}|${later}` === '1,0,0|1,1,1', same, later };
}
export async function stands(seed) {
  const { world, bots, c } = await crew(seed, 1, [C15C.start]), b = bots[0], bad = []; let count = 0;
  for (const { n } of SIGS) {
    for (const m of [1, 2, 3, 4, 5]) c.flags[sigFlag(m)] = n === 5 ? m < 5 : n > 1 && m === 1;
    for (const p of V.sig[n].stands) for (const [dx, dy] of [[0, 0], [0.6, 0], [-0.6, 0], [0, 0.6]]) {
      const x = p.x + 0.5 + dx, y = p.y + 0.5 + dy; if (!canStand(MAPS[C15C_MAP.village], x, y, () => true)) continue;
      await place(b, C15C_MAP.village, p.x, p.y, 'up'); await step(world, bots, 2);
      const g = scene(world, c, 'c15c_words'), q = g.st.s[n]; q.ready = true; q.ok = q.miss = 0; q.done = false; q.mixAt = undefined; q.off.clear(); if (n === 3) q.hop = V.hide.length - 1;
      q.cards = V.sig[n].stands.map((o, i) => ({ k: o === p ? n : [1, 2, 3, 4, 5].filter((k) => k !== n)[i], x: o.x + 0.5, y: o.y + 0.5 }));
      b.s.x = x; b.s.y = y; count++;
      const tag = g.d.tag(g, b.s)?.[2], hud = g.d.hud(g, g.k, b.s); press(b);
      if (q.ok !== 1 || q.miss || tag !== 'この絵を選ぶ' || !hud.n?.endsWith('/2')) bad.push([n, x, y, q.ok, q.miss, tag, hud.n]);
      q.ok = 0; q.done = false;
    }
  }
  return { ok: !bad.length && count > 40, how: 'stands', count, bad };
}
if (process.argv[1]?.endsWith('c15c-play.mjs')) {
  const w = process.argv[2];
  if (!w || w === 'words') for (const h of ['beat', 'mash', 'card']) console.log(JSON.stringify(await words(15301, h)));
  if (!w || w === 'sneak') for (const [n, h] of [[1, 'rush'], [1, 'careful'], [2, 'rush'], [4, 'rush'], [4, 'careful']]) for (const s of [1, 2]) console.log(JSON.stringify(await sneak(15310 + s, n, h)));
  if (w === 'check') { console.log(JSON.stringify(await stands(15301))); console.log(JSON.stringify(await both(15302))); for (const [h, seed] of [['beat', 15301], ['mash', 15301], ['card', 15301], ['card', 1], ['card', 2]]) { const r = await words(seed, h); console.log(JSON.stringify({ ok: r.words, ...r })); } for (const [n, h] of [[1, 'rush'], [4, 'rush']]) console.log(JSON.stringify(await sneak(15311, n, h))); }
  void EATERS; process.exit(0);
}
