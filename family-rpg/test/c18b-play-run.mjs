// 第6部 第1章 第2幕の しかけを 幕を 開けた 形で 見る（node --import ./test/c18b-open-hook.mjs test/c18b-play-run.mjs scales|scene|load|slide|cloth|yama|lost|old。test/c18b-play.test.js から べつの node で）※ ネタバレ注意
import assert from 'node:assert/strict';
import { person } from './c18a-play.mjs';
import { place, stepOn, talkTo, examine, fixedWorld, finish } from './c9a-play.js';
import { step, quiet, joinParty, answers } from './qb-helpers.js';
import { Bot, tickN } from './helpers.js';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { C18A_LINE } from '../public/js/shared/maps/c18a-flags.js';
import { C18B as B, C18B_LINE, C18B_MAP as W, C18B_TABLE } from '../public/js/shared/maps/c18b-flags.js';
import { C18B_MARK as K, C18B_ITEM, C18B_GIFT } from '../public/js/shared/maps/c18b-names.js';
import { attachPlay18b } from '../public/js/shared/maps/c18b-play.js';
import { BOTTLE_POS18B as BP, CLOTHS18B, LOADS18B, SCALES18B, SLEEPERS18B, SLIDES18B } from '../public/js/shared/maps/c18b-rows.js';
import { SCRIPTS, STORY_SCRIPTS } from '../public/js/shared/data/story.js';
import { playScripts18b, slopeScene18b, PLAY18B_STORY } from '../public/js/shared/data/story-c18b-play.js';
import { ENCOUNTER_TABLES } from '../public/js/shared/data/encounters.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { itemCount } from '../public/js/shared/stats.js';
import { loadAt, GLASS18 } from '../public/js/shared/c18b-rules.js';
import { scalesOf18, wake18 } from '../public/js/shared/world/c18b-play.js';
import { YAMA, yamaOf, watching18 } from '../public/js/shared/world/c18b-watch.js';
import { isNightFor } from '../public/js/shared/world/clock.js';
import { screenOld } from '../public/js/shared/screen-maps.js';

// つなぎ目（物語の 係の c18b-people.js・story-c18b.js・戦いの 係の 表）が まだ 無い 間は、ここで つなぐ
if (!MAPS[W.b1].sleepers18) { attachPlay18b(MAPS); for (const id of Object.values(W)) { const m = MAPS[id]; m.actionAt = new Map(m.actions.map((a) => [a.y * m.w + a.x, a])); m.npcById = Object.fromEntries(m.npcs.map((n) => [n.id, n])); } }
if (!SCRIPTS.c18b_basket_1) { Object.assign(SCRIPTS, playScripts18b(true)); for (const id of PLAY18B_STORY) { STORY_SCRIPTS.add(id); SCRIPTS[id].split = true; } }
SCRIPTS.t_slope = () => slopeScene18b(false); STORY_SCRIPTS.add('t_slope');
for (const t of Object.values(C18B_TABLE)) ENCOUNTER_TABLES[t] ||= ENCOUNTER_TABLES.t18a_wreck || Object.entries(ENCOUNTER_TABLES).find(([k]) => k.startsWith('t18a'))[1];

const print = (o) => console.log(JSON.stringify({ ok: true, ...o }));
const UP = (...l) => [...C18A_LINE, B.start, ...l], ROPE = UP(K.ship, K.basket, K.drop, K.wash), HILL = UP(...C18B_LINE.slice(0, 5), ...Object.values(K).filter((f) => /_m_/.test(f) && ![K.sleep, K.roll, K.blue, K.big, K.murmur, K.yama].includes(f)));
const at = (b) => [Math.floor(b.s.x), Math.floor(b.s.y)], open = (b, x, y) => !isBlocked(MAPS[b.s.map], x, y, b.world.hasFlagFn(b.s)), last = (b, t) => b.msgs.filter((m) => m.t === t).at(-1), toasts = (b) => b.msgs.filter((m) => m.t === 'toast').map((m) => m.text), hurts = (b, k) => b.msgs.filter((m) => m.t === 'hurt' && m.trap === k);
const said = (b, t) => b.msgs.some((m) => m.t === 'script' && JSON.stringify(m.steps).includes(t)), until = async (w, l, ok, max = 9000) => { for (let i = 0; i < max; i++) { if (ok()) return true; await step(w, l); } return false; };
const put = (b, q, load) => { answers(b, [[['荷を下ろす', 'たるを置く', 'いかりを置く', '石を置く'][load], (l) => { const i = l[2].findIndex((o) => String(o.label ?? o).startsWith(['荷を', 'たる', 'いか', '石を'][load])); return i < 0 ? l[2].length - 1 : i; }]]); return examine(b, q.x, q.y); };
const cut = (b) => { b.queue = []; b.world.disconnect(b.s, b.conn); }, back = async (b) => { const n = new Bot(b.world, b.name); await n.login(); n.send({ t: 'play', id: b.s.char.id }); return n; };
const drag = async (b, bots, [x0, y0], [x1, y1], run, sec = 1.6, ok = () => true) => { const n = Math.ceil(sec * 20); for (let i = 1; i <= n && ok(); i++) { b.x = x0 + (x1 - x0) * i / n; b.y = y0 + (y1 - y0) * i / n; b.send({ t: 'move', x: b.x, y: b.y, dir: 'up', moving: true, run, seq: b.seq }); await step(b.world, bots); } };

async function main(mode) {
  if (mode === 'scales') {
    const w = fixedWorld(18201, { offline: false }), a = await person(w, 'ソラ', ROPE), b = await person(w, 'ママ'); await joinParty(w, a, b); const l = [a, b], [q, q2] = SCALES18B[0], c = await person(w, 'パパ', ROPE); // c … 家族の 別の 冒険
    for (const [p, x, y] of [[a, 22, 26], [b, 35, 14], [c, 22, 26]]) await place(p, W.r1, x, y); assert.ok(!open(a, 29, 18));
    await put(a, q, 1); assert.equal(scalesOf18(w, b.s), '10000'); assert.ok(open(a, 29, 18) && open(b, 29, 18)); assert.ok(!open(c, 29, 18), 'ほかの 冒険は そのまま'); await step(w, l, 6); assert.equal(last(b, 'snap').sc18?.sc, '10000'); assert.ok(toasts(b).some((t) => t.includes('板が渡った')));
    // どちらの 側からでも・板の 上の 人は 近い 船へ・歩ける 所に いる
    await place(a, W.r1, 29, 20); await put(b, q2, 2); assert.ok(!open(a, 29, 20)); assert.ok(open(a, ...at(a)), `${at(a)}`); assert.ok(toasts(a).some((t) => t.includes('飛び移った'))); assert.ok(open(a, 14, 20));
    // 同時に さわる: 2人とも えらべて、あとの 1つに なる
    await place(a, W.r1, 22, 26); answers(a, [['石を置く', (s) => s[2].findIndex((o) => String(o.label ?? o) === '石を置く')]]); answers(b, [['荷を下ろす', (s) => s[2].findIndex((o) => String(o.label ?? o) === '荷を下ろす')]]);
    a.send({ t: 'interact', kind: 'tile', x: q.x, y: q.y }); b.send({ t: 'interact', kind: 'tile', x: q2.x, y: q2.y }); assert.ok(await quiet(w, l)); assert.ok(['00000', '30000'].includes(scalesOf18(w, a.s)), scalesOf18(w, a.s)); assert.equal(scalesOf18(w, a.s), scalesOf18(w, b.s));
    // えらんで いる 間に 切れる → ほかの 人が 続けられる・後から 来た 人にも 届く
    answers(b, [['荷を下ろす', (s) => s[2].length - 1]]); a.send({ t: 'interact', kind: 'tile', x: q.x, y: q.y }); await tickN(w, 2); cut(a); await step(w, [b], 40); await put(b, q2, 1); const a2 = await back(a); await step(w, [a2, b], 30); assert.equal(last(a2, 'snap').sc18?.sc, scalesOf18(w, b.s)); assert.ok(open(a2, 29, 18));
    // セーブには のこらない（印は ふえない）。入れ直すと 空から
    assert.ok(!Object.keys(a2.s.char.flags).some((k) => /scale|sc1/.test(k))); w.scales18 = new Map(); await step(w, [a2, b], 6); assert.equal(last(b, 'snap').sc18.sc, '00000'); print({ scales: 1 });
  }
  if (mode === 'scene') {
    const w = fixedWorld(18202), a = await person(w, 'ソラ', UP(K.ship)), b = await person(w, 'ママ'); await joinParty(w, a, b); const l = [a, b], f = a.s.char.flags; for (const p of l) await place(p, W.r1, 21, 29);
    await stepOn(a, 21, 27, { bots: [b] }); assert.ok(await quiet(w, l)); assert.ok(f[K.basket]); assert.equal(scalesOf18(w, a.s), '10000'); for (const p of l) for (const t of ['はい、二階。', '三階。', 'そこにいる。']) assert.ok(said(p, t), t); assert.ok(!f[K.drop]);
    await stepOn(b, 26, 26, { bots: [a] }); assert.ok(await quiet(w, l)); assert.ok(f[K.drop]); for (const p of l) assert.ok(said(p, '聞いた事、ない。')); for (const p of l) assert.ok(open(p, ...at(p)));
    // 7-3・7-4
    for (const k of [B.rope, B.kuga, B.call, B.kite, K.moon]) f[k] = true; for (const p of l) await place(p, W.b1, 22, 40); await stepOn(a, 22, 39, { bots: [b] }); a.world.play18; const { runScript } = await import('../public/js/shared/world/scripts.js'); assert.ok(runScript(w, a.s, 't_slope')); assert.ok(await quiet(w, l)); assert.ok(f[K.norun]); for (const p of l) assert.ok(said(p, 'おれが、しいた。'));
    for (const [k, m, x, y0, y1, t] of [[K.sleep, W.b1, 20, 36, 35, '足音を、立てなければ'], [K.blue, W.b2, 9, 21, 20, '風が、そろえた'], [K.big, W.b2, 9, 11, 10, '霧だと、思ってた'], [K.murmur, W.b3, 20, 27, 26, 'だれか、いる？']]) { for (const p of l) await place(p, m, x, y0); await stepOn(b, x, y1, { bots: [a] }); assert.ok(await quiet(w, l), k); assert.ok(f[k], k); for (const p of l) assert.ok(said(p, t), t); assert.ok(!b.s.char.flags[k], '印は リーダーに'); }
    print({ scene: 1 });
  }
  if (mode === 'load') {
    const w = fixedWorld(18203), a = await person(w, 'ソラ', ROPE), b = await person(w, 'ママ'); await joinParty(w, a, b); b.s.follow = true; const l = [a, b];
    for (const [i, id] of [W.r1, W.r2, W.r3].entries()) for (const q of LOADS18B[i]) {
      const wait = (st) => until(w, l, () => loadAt(q, w.now()) === st); await place(a, W.r1, 22, 33); await wait(0); for (const p of [b, a]) await place(p, id, q.x, q.y); if (!open(a, q.x, q.y)) continue; const c = a.s.char, n = hurts(a, 'load18').length, hp = c.hp; a.s.trapSafe = 0; a.s.trapSpot = null;
      await wait(1); assert.equal(hurts(a, 'load18').length, n, '合図の 間は 当たらない'); await until(w, l, () => hurts(a, 'load18').length > n, 80); assert.equal(hurts(a, 'load18').length, n + 1, `${id} ${q.x},${q.y}`); assert.ok(c.hp > 0 && c.hp < hp); await step(w, l, 260); assert.equal(hurts(a, 'load18').length, n + 1, '同じ 所に 立ちつづけても 1回'); c.hp = hp;
      await place(a, id, q.x, q.y); a.s.trapSafe = 0; a.s.trapSpot = null; c.hp = 1; await until(w, l, () => hurts(a, 'load18').length > n + 1, 300); assert.ok(c.hp >= 1 && hurts(a, 'load18').length === n + 2, 'たおれない'); c.hp = hp;
    }
    print({ load: hurts(a, 'load18').length });
  }
  if (mode === 'slide') {
    const w = fixedWorld(18204), a = await person(w, 'ソラ', [...HILL, K.sleep]), b = await person(w, 'ママ'); await joinParty(w, a, b); const l = [a, b], ms = () => w.mapStates.get(W.b1), sl = () => [...ms().symbols.values()].filter((m) => m.sl18); for (const p of l) await place(p, W.b1, 12, 38); await step(w, l, 20);
    assert.equal(sl().length, SLEEPERS18B[0].length); assert.ok(sl().every((m) => m.slp)); await step(w, l, 6); assert.ok(last(a, 'snap').syms.some((m) => m.zz), '「z」が 届く');
    // 歩けば 安全・眠って いる 魔物に ふれても 戦いに ならない
    const s0 = SLIDES18B[0][0], [mx, my] = SLEEPERS18B[0][0]; a.s.repelUntil = 0; await place(a, W.b1, mx, my); a.s.invuln = 0; a.send({ t: 'touch', id: `sl18_${W.b1}_0` }); assert.ok(!a.s.battleId); await drag(a, l, [mx + 0.5, my + 0.5], [mx + 0.5, my - 1.5], false, 2); assert.equal(hurts(a, 'glass18').length, 0); assert.ok(!a.s.battleId); assert.ok(sl().every((m) => m.slp));
    // 走ると くずれて 下へ・HPが へる・音で 起きて 寄って 来る
    await place(a, W.b1, 13, 34); a.s.trapSafe = 0; const c = a.s.char, hp = c.hp; await drag(a, l, [13.5, 34.5], [13.5, 29.5], true, 1.6, () => !hurts(a, 'glass18').length); assert.equal(hurts(a, 'glass18').length, 1); assert.ok(c.hp < hp && c.hp > 0); assert.deepEqual(at(a), [s0.back.x, s0.back.y]);
    const up = sl().filter((m) => !m.slp); assert.ok(up.length >= 1, '近くの 魔物が 起きる'); assert.ok(sl().some((m) => m.slp), '遠くは 眠った まま'); const m0 = up[0], d = () => Math.hypot(m0.x - a.s.x, m0.y - a.s.y), d0 = d(); await until(w, l, () => a.s.battleId || d() < d0 - 1, 400); assert.ok(a.s.battleId || d() < d0 - 1, '寄って 来る'); assert.ok(await until(w, l, () => !a.s.battleId && !a.s.busy, 3000));
    // 流された 後、すぐ 走り直しても、また くずれる（どの 坂も。安全な 間に 走り切れない）
    a.s.char.flags[K.blue] = a.s.char.flags[K.big] = true; // 坂の 途中の 小さな 話（1回だけ）は 見た 後
    for (const [i, id] of [W.b1, W.b2, W.b3].entries()) for (const q of SLIDES18B[i]) { const X = q.back.x + 0.5, Y = q.back.y + 0.5, top = q.y + 0.3, n = hurts(a, 'glass18').length; for (const p of l) await place(p, id, q.back.x, q.back.y); for (const p of l) p.s.repelUntil = p.s.invuln = 1e15; await step(w, l, 60); await until(w, l, () => !a.s.battleId && !a.s.busy, 3000); await drag(a, l, [X, Y], [X, Y - 1], false, 0.6); await until(w, l, () => !a.s.busy, 3000); a.s.trapMap = id; a.s.trapSafe = 0; for (const t of [1, 2]) await drag(a, l, [X, Y], [X, top], true, (Y - top) / 6.2, () => hurts(a, 'glass18').length < n + t); assert.equal(hurts(a, 'glass18').length, n + 2, `${id} ${X},${Y}`); assert.deepEqual(at(a), [q.back.x, q.back.y]); }
    for (const p of l) p.s.repelUntil = p.s.invuln = 0;
    // だれも いなく なると また 眠る・倒した 所にも しばらくして
    for (const p of l) await place(p, W.b1, 33, 25); await step(w, l, 2600); assert.equal(sl().length, SLEEPERS18B[0].length); assert.ok(sl().every((m) => m.slp || Math.hypot(m.x - a.s.x, m.y - a.s.y) < 12));
    // 通信が 止まって「走って いる」の ままでも 流されない
    await place(a, W.b1, 13, 34); a.s.trapSafe = 0; a.s.running = true; const n = hurts(a, 'glass18').length; await step(w, l, 80); assert.equal(hurts(a, 'glass18').length, n); assert.ok(GLASS18.wake > 0 && wake18(w, 'none', 0, 0) === 0); print({ slide: up.length });
  }
  if (mode === 'cloth') {
    const w = fixedWorld(18205), a = await person(w, 'ソラ', HILL), b = await person(w, 'ママ'); await joinParty(w, a, b); const l = [a, b];
    for (const [i, id] of [W.b1, W.b2, W.b3].entries()) for (const q of CLOTHS18B[i]) { const { strip: s } = q, side = [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([p, r]) => [q.x + p, q.y + r]).find(([p, r]) => !isBlocked(MAPS[id], p, r, w.hasFlagFn(a.s))); await place(a, id, s.x, s.y); assert.ok(!open(a, s.x, s.y + 2)); for (const p of l) await place(p, id, ...side);
      answers(b, [['ほどいて', 1]]); await examine(b, q.x, q.y); assert.ok(!a.s.char.flags[q.flag]); answers(b, [['ほどいて', 0]]); await examine(b, q.x, q.y); assert.ok(a.s.char.flags[q.flag], q.flag); assert.ok(!b.s.char.flags[q.flag]); for (let y = s.y; y < s.y + s.h; y++) assert.ok(open(a, s.x, y), `${q.flag} ${y}`);
      await place(a, id, s.x, s.y + s.h - 1); a.s.trapSafe = 0; const n = hurts(a, 'glass18').length; await drag(a, [a], [s.x + 1, s.y + s.h - 0.5], [s.x + 1, s.y + 0.5], true, 1.6); assert.equal(hurts(a, 'glass18').length, n, '布の 道は 走れる'); }
    print({ cloth: CLOTHS18B.flat().length });
  }
  const night = async (w, l) => { for (let i = 0; i < 40 && !isNightFor(w, l[0].s); i++) { const { advanceClock } = await import('../public/js/shared/world/clock.js'); advanceClock(w, l[0].s, 'night'); await step(w, l, 2); } assert.ok(isNightFor(w, l[0].s)); };
  const herd = (w, W0) => [...w.mapStates.get(W.b1).symbols.values()].filter((m) => m.ym === W0), beat = async (w, b, l, m) => { b.s.invuln = 0; b.s.x = m.x; b.s.y = m.y; m.stun = 0; b.send({ t: 'touch', id: m.id }); await until(w, l, () => b.s.battleId || !herd(w, m.ym).includes(m), 40); };
  if (mode === 'yama') {
    const w = fixedWorld(18206), a = await person(w, 'ソラ', [...HILL, B.eater]), b = await person(w, 'ママ'), o = await person(w, 'パパ', [...HILL, B.eater]); await joinParty(w, a, b); const l = [a, b, o]; ITEMS[C18B_ITEM.kanzashi] ||= { id: C18B_ITEM.kanzashi, name: 'ガラスのかんざし', type: 'equip', slot: 'head', price: 0, desc: 'テスト' }; for (const p of l) await place(p, W.b1, 22, 40); await night(w, l);
    answers(a, [['山番をする', 1], ['続ける', 0]]); await talkTo(a, W.b1, 'c18b_yama_kuga', 0, { bots: [b, o] }); assert.ok(!yamaOf(w, a.s)); assert.ok(said(a, '数えられるなら')); answers(a, [['山番をする', 0], ['続ける', 1]]); await talkTo(a, W.b1, 'c18b_yama_kuga', 0, { bots: [b, o] });
    const Y = yamaOf(w, a.s); assert.ok(Y && watching18(w, b.s) === Y && !watching18(w, o.s)); await step(w, l, 80); assert.equal(herd(w, Y).length, YAMA.herds[1]); await step(w, l, 6); const ids = (p) => last(p, 'snap').syms.map((m) => m.id); assert.ok(ids(a).length && ids(a).every((k) => k.startsWith('ym18_'))); assert.ok(!ids(o).some((k) => k.startsWith('ym18_'))); assert.ok(last(a, 'snap').sc18?.ym);
    // 抜けて、もう一度
    await talkTo(a, W.b1, 'c18b_yama_kuga', 1, { bots: [b, o] }); assert.ok(!yamaOf(w, a.s)); assert.ok(said(a, '引き際')); assert.equal([...w.mapStates.get(W.b1).symbols.values()].filter((m) => m.ym).length, 0); await talkTo(a, W.b1, 'c18b_yama_kuga', 0, { bots: [b, o] }); const Z = yamaOf(w, a.s); assert.ok(Z && Z !== Y);
    // 2人が 分かれて 別の 群れと・勝つと 数える → 時間 → よくできた → 1人ずつ 1回の 品
    for (let k = 0; k < 40 && Z.kills < Z.need; k++) { const h = herd(w, Z).filter((m) => !m.busy); await beat(w, k % 2 ? b : a, l, h[0] || { x: 22.5, y: 40.5, ym: Z }); await until(w, l, () => l.every((p) => !p.s.battleId && !p.s.busy), 3000); await step(w, l, 25); }
    assert.ok(Z.kills >= Z.need, `${Z.kills}`); assert.ok(await until(w, l, () => !yamaOf(w, a.s), 8000), '時間で 終わる'); assert.ok(await quiet(w, l)); for (const p of [a, b]) { assert.ok(said(p, '山は、朝まで動かなかった')); assert.ok(p.s.char.flags[C18B_GIFT.kanzashi]); assert.equal(itemCount(p.s.char, C18B_ITEM.kanzashi), 1); assert.ok(open(p, ...at(p))); } assert.ok(!o.s.char.flags[C18B_GIFT.kanzashi]); assert.equal(herd(w, Z).length, 0); assert.ok(!last(a, 'snap').sc18);
    print({ yama: Z.kills });
  }
  if (mode === 'lost') {
    const w = fixedWorld(18207, { offline: false }), a = await person(w, 'ソラ', [...HILL, B.eater, 'c18b_m_yama']), b = await person(w, 'ママ'); await joinParty(w, a, b); const l = [a, b]; for (const p of l) await place(p, W.b1, 22, 40); await night(w, l); answers(a, [['山番をする', 0], ['もう一回', 1]]); const go = async () => { await talkTo(a, W.b1, 'c18b_yama_kuga', 0, { bots: [b] }); await step(w, l, 60); return yamaOf(w, a.s); };
    // 負け: 1人なら 入口へ・もう1人が いれば 続く・2人とも なら 終わり。お金は へらない
    const Y = await go(), gold = a.s.char.gold, lose = async (p) => { const m = herd(w, Y).find((q) => !q.busy); for (const q of l) if (q !== p) { q.s.x = 22.5; q.s.y = 40.5; } p.s.invuln = 0; p.s.x = m.x; p.s.y = m.y; m.stun = 0; p.send({ t: 'touch', id: m.id }); for (let i = 0; i < 40 && !p.s.battleId; i++) { for (const q of l) q.flushQueue(); await tickN(w, 1); } assert.ok(p.s.battleId); const cx = w.battles.get(p.s.battleId); cx.done = true; finish(cx, true); await until(w, l, () => l.every((q) => !q.s.battleId && !q.s.busy), 3000); };
    await lose(b); if (yamaOf(w, a.s)?.ph === 'go') { assert.deepEqual([b.s.map, Math.abs(at(b)[0] - 22) <= 2], [W.b1, true]); await place(b, W.b2, 30, 40); await lose(a); } assert.ok(await until(w, l, () => !yamaOf(w, a.s), 3000)); assert.ok(await quiet(w, l)); assert.ok(said(a, '帰って寝るか')); assert.ok(a.s.char.gold >= gold); assert.ok(a.s.char.hp > 0);
    // 山を 出る → しずかに 終わる
    for (const p of l) await place(p, W.b1, 22, 40); assert.ok(await go()); for (const p of l) await place(p, W.kuga, 14, 19); await step(w, l, 120); assert.ok(!yamaOf(w, a.s)); assert.equal([...w.mapStates.get(W.b1).symbols.values()].filter((m) => m.ym).length, 0);
    // リーダーが 切れる・戦いの 途中で みんな 切れる
    for (const p of l) await place(p, W.b1, 22, 40); const Q = await go(); { const m = herd(w, Q)[0]; a.s.invuln = 0; a.s.x = m.x; a.s.y = m.y; m.stun = 0; a.send({ t: 'touch', id: m.id }); assert.ok(a.s.battleId); } cut(a); cut(b); await tickN(w, 8000); assert.ok(!yamaOf(w, a.s)); assert.equal([...w.mapStates.get(W.b1).symbols.values()].filter((m) => m.ym).length, 0); print({ lost: 1 });
  }
  if (mode === 'old') {
    const w = fixedWorld(18208), a = await person(w, 'ソラ', ROPE), b = await person(w, 'ママ'); await joinParty(w, a, b); b.s.conn.web = true; b.s.conn.maps = 18; b.s.conn.c18b = false; assert.ok(screenOld(b.s, W.r1)); assert.ok(!screenOld(b.s, 'c18a_top')); const from = b.s.map; await place(b, W.r1, 22, 33); assert.equal(b.s.map, from, '古い 画面の 人は 入らない'); await place(a, W.r1, 22, 26); await put(a, SCALES18B[0][0], 1); assert.equal(scalesOf18(w, a.s), '10000'); await step(w, [a, b], 60); assert.ok(!a.s.busy && !b.s.busy); print({ old: 1 });
  }
}
await main(process.argv[2]); process.exit(0);
