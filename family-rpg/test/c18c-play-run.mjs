// 第6部 第1章 第3幕の しかけを 幕を 開けた 形で 見る（node --import ./test/c18c-open-hook.mjs test/c18c-play-run.mjs sail|tear|house|yane|lost。test/c18c-play.test.js から べつの node で）※ ネタバレ注意
import assert from 'node:assert/strict';
import { person } from './c18a-play.mjs';
import { place, stepOn, talkTo, examine, fixedWorld, finish, talk } from './c9a-play.js';
import { step, quiet, joinParty, answers } from './qb-helpers.js';
import { Bot, tickN } from './helpers.js';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { C18A_LINE } from '../public/js/shared/maps/c18a-flags.js';
import { C18B_LINE } from '../public/js/shared/maps/c18b-flags.js';
import { C18C as C, C18C_LINE, C18C_MAP as W, C18C_TABLE } from '../public/js/shared/maps/c18c-flags.js';
import { C18C_GIFT as GIFT, C18C_ITEM as ITEM, C18C_MARK as K } from '../public/js/shared/maps/c18c-names.js';
import { ENCOUNTER_TABLES } from '../public/js/shared/data/encounters.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { itemCount } from '../public/js/shared/stats.js';
import { nushiReach } from '../public/js/shared/world/nushi.js';
import { runScript } from '../public/js/shared/world/scripts.js';
import { tearAt } from '../public/js/shared/c18c-rules.js';
import { HIKKOSHI18, solve18 } from '../public/js/shared/hikkoshi18.js';
import { tightNow } from '../public/js/shared/world/c18c-play.js';
import { YANE, keptOf, watchingYane, yaneOf } from '../public/js/shared/world/c18c-watch.js';

for (const t of Object.values(C18C_TABLE)) ENCOUNTER_TABLES[t] ||= Object.entries(ENCOUNTER_TABLES).find(([k]) => k.startsWith('t18'))[1]; // 戦いの 係の 表が まだ 無い 間
for (const [id, slot] of [[ITEM.mado, 'acc'], [ITEM.gaitou, 'body']]) ITEMS[id] ||= { id, name: `テストの${slot}`, type: 'equip', slot, price: 0, desc: 'テスト' };

const print = (o) => console.log(JSON.stringify({ ok: true, ...o }));
const UP = (...l) => [...C18A_LINE, ...C18B_LINE, ...C18C_LINE.slice(0, 4), ...Object.values(K).filter((f) => /_m_/.test(f) && f !== K.reel && f !== K.yane), ...l], END = UP(...C18C_LINE);
const at = (b) => [Math.floor(b.s.x), Math.floor(b.s.y)], open = (b, x, y) => !isBlocked(MAPS[b.s.map], x, y, b.world.hasFlagFn(b.s)), last = (b, t) => b.msgs.filter((m) => m.t === t).at(-1), hurts = (b, k) => b.msgs.filter((m) => m.t === 'hurt' && m.trap === k);
const said = (b, t) => b.msgs.some((m) => m.t === 'script' && JSON.stringify(m.steps).includes(t)), until = async (w, l, ok, max = 9000) => { for (let i = 0; i < max; i++) { if (ok()) return true; await step(w, l); } return false; };
const cut = (b) => { b.queue = []; b.world.disconnect(b.s, b.conn); }, back = async (b) => { const n = new Bot(b.world, b.name); await n.login(); n.send({ t: 'play', id: b.s.char.id }); return n; };
const SAILS = [W.s1, W.s2, W.s3], near = (b, x, y) => [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([p, r]) => [x + p, y + r]).find(([p, r]) => open(b, p, r));
const reel = async (b, id, p) => { const r = p.reel[0]; b.s.map === id || await place(b, id, 23, 38); await place(b, id, ...near(b, r.x, r.y)); answers(b, [['帆を', 0], ['', 0]]); await examine(b, r.x, r.y); };

async function main(mode) {
  if (mode === 'sail') {
    const w = fixedWorld(18301, { offline: false }), a = await person(w, 'ソラ', UP()), b = await person(w, 'ママ'), o = await person(w, 'パパ', UP()); await joinParty(w, a, b); const l = [a, b, o]; let hops = 0;
    for (const id of SAILS) for (const p of MAPS[id].panels18) {
      for (const q of l) await place(q, id, 23, 38); const f = a.s.char.flags, had = !!f[K.reel]; assert.equal(tightNow(w, a.s, p.id), !!p.tight); await reel(a, id, p); assert.equal(tightNow(w, b.s, p.id), !p.tight, `${p.id}`); assert.equal(tightNow(w, o.s, p.id), !!p.tight, 'ほかの 冒険は そのまま'); assert.ok(f[K.reel]);
      assert.equal(a.msgs.filter((m) => m.t === 'script' && /よく、はずむ|すべって下りられる/.test(JSON.stringify(m.steps))).length, 1, `二つ目からは 字を 出さない ${had}`); await step(w, l, 8); assert.ok(last(b, 'snap').sc18c.tn.includes(p.id)); assert.ok(!last(o, 'snap').sc18c.tn.includes(p.id)); assert.ok(b.world.hasFlagFn(b.s)(`@tn${p.id}`));
      // 家族の だれでも もどせる
      await reel(b, id, p); assert.equal(tightNow(w, a.s, p.id), !!p.tight);
      for (const tight of [true, false]) {
        if (tightNow(w, a.s, p.id) !== tight) await reel(a, id, p); const chest = p.chest && MAPS[id].chestAt.get(p.chest.y * MAPS[id].w + p.chest.x); if (chest) { const s = a.s.char.chests, h = (s.show, (c) => !c.show || (!(c.show.all || []).some((k) => !w.hasFlagFn(a.s)(k)) && !(c.show.not || []).some((k) => w.hasFlagFn(a.s)(k)))); assert.equal(h(chest), !tight, `底の 宝 ${p.id}`); }
        for (const h of p.hop || []) { a.s.trapSafe = 0; await place(a, id, h.x, h.y); a.s.trapSafe = 0; a.s.trapMap = id; await stepOn(a, h.x + h.w - 1, h.y + h.h - 1); assert.deepEqual(at(a), tight ? [h.to.x, h.to.y] : [h.x + h.w - 1, h.y + h.h - 1], `${p.id} ${tight}`); if (tight) { hops++; assert.ok(a.msgs.some((m) => m.t === 'sail18' && m.k === 'hop')); } }
      }
      // 高い 所からは、張って いても ゆるんで いても、歩いて 下りられる（閉じこめない）
      for (const h of p.hop || []) { await place(a, id, h.to.x, h.to.y); const r = nushiReach(MAPS[id], { x: h.to.x, y: h.to.y }, 40), d = MAPS[id].drops18.find((q) => r.some(([x, y]) => x >= q.x && y >= q.y && x < q.x + (q.w || 1) && y < q.y + (q.h || 1))); assert.ok(d, `${id} ${p.id} 下りる 所`); await step(w, l, 45); a.s.trapSafe = 0; await place(a, id, d.x, d.y); a.s.trapSafe = 0; await stepOn(a, d.x + (d.w || 1) - 1, d.y + (d.h || 1) - 1); assert.deepEqual(at(a), [d.to.x, d.to.y]); assert.ok(open(a, ...at(a))); }
    }
    // 回して いる 間に 切れる・後から 来た 人にも 届く・セーブには のこらない
    const p1 = MAPS[W.s1].panels18[0]; await reel(a, W.s1, p1); cut(a); await step(w, [b, o], 20); const a2 = await back(a); await step(w, [a2, b, o], 30); await place(a2, W.s1, 23, 38); await step(w, [a2, b, o], 10); assert.deepEqual(last(a2, 'snap').sc18c.tn.includes(p1.id), tightNow(w, b.s, p1.id) !== !!p1.tight); assert.ok(!Object.keys(a2.s.char.flags).some((k) => k.startsWith('@')));
    w.sails18 = new Map(); await step(w, [a2, b, o], 6); assert.deepEqual(last(a2, 'snap').sc18c.tn, []); print({ hops });
  }
  if (mode === 'tear') {
    const w = fixedWorld(18302), a = await person(w, 'ソラ', UP()), b = await person(w, 'ママ'); await joinParty(w, a, b); b.s.follow = true; const l = [a, b]; let n = 0;
    for (const [i, id] of SAILS.entries()) for (const t of MAPS[id].tears18) {
      await place(a, W.town, ...Object.values(MAPS[W.s1].tears18[0].back).slice(-2)); await until(w, l, () => tearAt(t, w.now()) === 0); for (const p of [b, a]) await place(p, id, t.x, t.y); a.s.trapSafe = 0; const c = a.s.char, hp = c.hp; await until(w, l, () => tearAt(t, w.now()) === 1); assert.equal(hurts(a, 'tear18').length, n, '合図の 間は 落ちない');
      await until(w, l, () => hurts(a, 'tear18').length > n, 200); assert.equal(hurts(a, 'tear18').length, ++n); assert.ok(c.hp > 0 && c.hp < hp); assert.equal(a.s.map, i ? SAILS[i - 1] : W.town); assert.deepEqual(at(a), [t.back.x, t.back.y]); assert.ok(open(a, ...at(a))); assert.equal(b.s.map, a.s.map, 'ついて いく 家族も'); await step(w, l, 120); assert.equal(hurts(a, 'tear18').length, n); c.hp = hp;
      if (!i) { await place(a, id, t.x, t.y); a.s.trapSafe = 0; c.hp = 1; await until(w, l, () => hurts(a, 'tear18').length > n, 400); n++; assert.ok(c.hp >= 1, 'たおれない'); c.hp = hp; }
    }
    print({ tears: n });
  }
  if (mode === 'house') {
    const w = fixedWorld(18303, { offline: false }), a = await person(w, 'ソラ', UP()), b = await person(w, 'ママ'); await joinParty(w, a, b); const l = [a, b], f = a.s.char.flags, go = async (p) => { assert.ok(runScript(w, p.s, 'c18c_hikkoshi')); assert.ok(await quiet(w, l)); }, ends = HIKKOSHI18.map((q) => solve18(q.s, q.ok).end); for (const p of l) await place(p, W.town, 26, 41);
    answers(a, [['手伝う', 1]]); await go(a); assert.ok(said(a, '客間が空いたろう')); assert.ok(!a.msgs.some((m) => JSON.stringify(m).includes('hikkoshi18'))); answers(a, [['手伝う', 0]]); answers(b, [['手伝う', 0]]);
    a.hk = () => ''; await go(a); assert.ok(said(a, '今日は、にげるがな')); assert.ok(!f[K.h1]); a.hk = () => 'k'.repeat(15); await go(a); assert.ok(!f[K.h1], 'うその 並びは 通らない'); a.hk = (n) => (n < 2 ? ends[n] : ''); await go(a); assert.deepEqual([K.h1, K.h2, K.h3].map((k) => !!f[k]), [true, true, false]); assert.ok(said(a, '遅らせてあるんだと') && said(a, 'どなれば聞こえる'));
    // 盤の 途中で 切れる → 続きから。家族が 続けても よい（印は リーダー、品は 話した 人）
    a.hk = () => new Promise(() => {}); runScript(w, a.s, 'c18c_hikkoshi'); await tickN(w, 5); cut(a); await step(w, [b], 40); const a2 = await back(a); await step(w, [a2, b], 60); l[0] = a2; const g = a2.s.char.flags; answers(a2, [['手伝う', 0]]); assert.ok(await quiet(w, l)); b.hk = (n) => ends[n]; await go(b); assert.ok([K.h3, K.h4, K.h5].every((k) => g[k]), JSON.stringify(Object.keys(g).filter((k) => /c18c_h_/.test(k)))); assert.ok(said(b, '来ん方が、いいな')); assert.equal(itemCount(b.s.char, ITEM.mado), 1); assert.ok(!g[GIFT.mado]);
    await go(a2); assert.equal(itemCount(a2.s.char, ITEM.mado), 1); assert.ok(!runScript(w, a2.s, 'c18c_hikkoshi') || await quiet(w, l)); assert.equal(itemCount(a2.s.char, ITEM.mado), 1); print({ house: 5 });
  }
  const bugs = (w, W0) => [...w.mapStates.get(W.s1).symbols.values()].filter((m) => m.yn === W0), hit = async (w, b, l, m) => { b.s.invuln = 0; b.s.x = m.x; b.s.y = m.y; m.stun = 0; b.send({ t: 'touch', id: m.id }); await until(w, l, () => b.s.battleId || !bugs(w, m.yn).includes(m), 40); };
  const homori = async (b, ch, bots) => { b.queue ||= []; await talkTo(b, W.s1, 'c18c_homori', ch, { bots }); };
  if (mode === 'yane') {
    const w = fixedWorld(18304), a = await person(w, 'ソラ', END), b = await person(w, 'ママ'), o = await person(w, 'パパ', END); await joinParty(w, a, b); const l = [a, b, o], free = () => until(w, l, () => l.every((p) => !p.s.battleId && !p.s.busy), 3000); for (const p of l) await place(p, W.s1, 23, 37); assert.equal(MAPS[W.s1].watch18.length, 6);
    answers(a, [['屋根番をする', 1], ['続ける', 1]]); await homori(a, 0, [b, o]); assert.ok(!yaneOf(w, a.s)); assert.ok(said(a, '夜は、虫が来る')); answers(a, [['屋根番をする', 0], ['続ける', 1]]); await homori(a, 0, [b, o]); const Y = yaneOf(w, a.s); assert.ok(Y && watchingYane(w, b.s) === Y && !watchingYane(w, o.s)); await step(w, l, 90); assert.ok(bugs(w, Y).length); await step(w, l, 6);
    const ids = (p) => last(p, 'snap').syms.map((m) => m.id); assert.ok(ids(a).length && ids(a).every((k) => k.startsWith('yn18_'))); assert.ok(!ids(o).some((k) => k.startsWith('yn18_'))); assert.equal(last(b, 'snap').sc18c.ya.length, 6); assert.ok(!last(o, 'snap').sc18c.ya); assert.match(JSON.stringify(last(a, 'snap').qs?.h || last(a, 'snap').qs), /夜の屋根番/);
    // 抜けて、もう一度。2人が 分かれて 戦う → 3つの 波 → 全部 守れた → 1人ずつ 1回の 品
    await homori(a, 0, [b, o]); assert.ok(!yaneOf(w, a.s)); assert.ok(said(a, '一番大事だ')); assert.equal(bugs(w, Y).length, 0); await homori(a, 0, [b, o]); const Z = yaneOf(w, a.s); assert.ok(Z && Z !== Y); const gold = a.s.char.gold; for (const p of l) await place(p, W.s1, 23, 37);
    for (let k = 0; k < 400 && Z.ph !== 'end'; k++) { const m = bugs(w, Z).filter((q) => !q.busy)[0]; if (m) { await hit(w, k % 2 ? b : a, l, m); await free(); } await step(w, l, 10); }
    assert.equal(Z.ph, 'end'); assert.equal(Z.how.how, 'all', JSON.stringify(Z.how)); assert.equal(Z.beat, YANE.waves.reduce((n, q) => n + q[1], 0)); assert.ok(await quiet(w, l)); assert.ok(await until(w, l, () => !yaneOf(w, a.s), 400)); for (const p of [a, b]) { assert.ok(said(p, 'ぬい目は、全部、残っている')); assert.equal(itemCount(p.s.char, ITEM.gaitou), 1); assert.ok(open(p, ...at(p))); } assert.ok(a.s.char.flags[K.yane]); assert.ok(a.s.char.gold >= gold + 12000); assert.equal(itemCount(o.s.char, ITEM.gaitou), 0); await step(w, l, 6); assert.ok(!last(a, 'snap').sc18c.ya);
    // 2回目: 何も しない → ほどけて、必ず 終わる（品は 2つ目を もらわない）
    await homori(a, 0, [b, o]); const V = yaneOf(w, a.s); for (const p of l) await place(p, W.s1, 23, 39); for (const p of [a, b]) p.s.invuln = 1e9; let low = 6; assert.ok(await until(w, l, () => { for (const p of [a, b]) p.s.invuln = 1e6; low = Math.min(low, keptOf(V)); return V.ph === 'end'; }, 7000), '時間で 終わる'); assert.ok(low < 6); assert.ok(await quiet(w, l)); assert.ok(said(a, 'ほどけた。')); assert.equal(itemCount(a.s.char, ITEM.gaitou), 1); assert.equal(bugs(w, V).length, 0); print({ yane: Z.beat, low });
  }
  if (mode === 'lost') {
    const w = fixedWorld(18305, { offline: false }), a = await person(w, 'ソラ', END), b = await person(w, 'ママ'); await joinParty(w, a, b); const l = [a, b]; answers(a, [['屋根番をする', 0]]); const go = async () => { for (const p of l) await place(p, W.s1, 23, 37); await homori(a, 0, [b]); await until(w, l, () => yaneOf(w, a.s) && bugs(w, yaneOf(w, a.s)).length, 300); return yaneOf(w, a.s); }, H = MAPS[W.s1].watchHome18;
    const Y = await go(), gold = a.s.char.gold, lose = async (p) => { await until(w, l, () => bugs(w, Y).some((q) => !q.busy), 400); const m = bugs(w, Y).find((q) => !q.busy); for (const q of l) if (q !== p) { q.s.x = 23.5; q.s.y = 39.5; } await hit(w, p, l, m); assert.ok(p.s.battleId); const cx = w.battles.get(p.s.battleId); cx.done = true; finish(cx, true); await until(w, l, () => l.every((q) => !q.s.battleId && !q.s.busy), 3000); };
    await lose(b); if (yaneOf(w, a.s)?.ph === 'go') { assert.ok(b.s.map === W.s1 && Math.abs(at(b)[0] - H.x) <= 2, `${at(b)}`); await place(b, W.s2, 23, 38); await lose(a); } assert.ok(await until(w, l, () => !yaneOf(w, a.s), 3000)); assert.ok(await quiet(w, l)); assert.ok(said(a, '数えとらん')); assert.ok(a.s.char.gold >= gold); assert.ok(a.s.char.hp > 0);
    // 帆の 上を 出る → しずかに 終わる・リーダーが 切れる・戦いの 途中で みんな 切れる
    const all = () => [...w.mapStates.get(W.s1).symbols.values()].filter((m) => m.yn).length; assert.ok(await go()); for (const p of l) await place(p, W.town, 26, 41); await step(w, l, 120); assert.ok(!yaneOf(w, a.s)); assert.equal(all(), 0);
    const Q = await go(); await hit(w, a, l, bugs(w, Q)[0]); assert.ok(a.s.battleId); cut(a); cut(b); await tickN(w, 8000); assert.ok(!yaneOf(w, a.s)); assert.equal(all(), 0); print({ lost: 1 });
  }
}
await main(process.argv[2]); process.exit(0);
