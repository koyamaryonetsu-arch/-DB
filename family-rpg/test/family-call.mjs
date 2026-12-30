// 第5部 第2・3章: 大きな 見せ場の 前に、まだ 来ていない 家族を 呼べる（world/family-call.js・data/family-call-c16.js）。旗を 開けて 流す（family-call.test.js から）
import assert from 'node:assert/strict';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { CALLS16 } from '../public/js/shared/data/family-call-c16.js';
import { SCRIPTS, STORY_SCRIPTS } from '../public/js/shared/data/story.js';

export function table() {
  const trig = new Map(), bad = []; for (const m of Object.values(MAPS)) for (const t of m.triggers || []) if (CALLS16[t.script]) { if (!trig.has(t.script)) trig.set(t.script, []); trig.get(t.script).push([m, t]); }
  // 話して 始まる 場面（線は ない。c18b-story.mjs・c18d-story.mjs が 通す）: 話す 人が 地図に いて、その場で 待つ（at なし・hold 0）
  const talked = new Set(['c18b_start_event', 'c18b_call_event', 'c18b_kite_event', 'c18d_hari_event', 'c18d_robo_event', 'c18d_oruka_event', 'c19a_start0_event', 'c19b_start0_event']), npcs = new Set(Object.values(MAPS).flatMap((m) => (m.npcs || []).map((n) => n.script)));
  for (const id of talked) if (CALLS16[id] && (!npcs.has(id) || CALLS16[id].at || CALLS16[id].hold !== 0 || trig.has(id))) bad.push(`${id} 話して 始まる 形`);
  for (const [id, o] of Object.entries(CALLS16)) {
    if (!SCRIPTS[id] || !STORY_SCRIPTS.has(id)) bad.push(`${id} 台本`);
    const l = trig.get(id) || []; if (!l.length && !Object.values(MAPS).some((m) => (m.actions || []).some((a) => a.script === id)) && !talked.has(id)) bad.push(`${id} 線が ない`);
    for (const [m, t] of l) {
      const at = typeof o.at === 'function' ? o.at({ map: m.id, x: t.x + 1, y: t.y }, { flag: () => false }) : o.at; if (!at || (id === 'c17d_deck_event' && t.h > 40) || (t.w === m.w && t.h === m.h)) continue; // 地図 ぜんぶの 線は、つづきの 場面（どこに いても 始まる）
      const open = (x, y) => !isBlocked(m, x, y, () => true), inT = (x, y) => x >= t.x && x < t.x + t.w && y >= t.y && y < t.y + t.h;
      for (const q of [at, ...(o.to ? [o.to] : [])]) { if (!open(q[0], q[1])) bad.push(`${id} ${m.id} ${q} 歩けない`); if (inT(q[0], q[1])) bad.push(`${id} ${q} 線の 中`); }
      // 待つ 所から 歩いて、また 線を ふめる
      const seen = new Set([`${at[0]},${at[1]}`]), q = [[at[0], at[1]]]; let ok = false;
      while (q.length && !ok) { const [x, y] = q.shift(); if (inT(x, y)) ok = true; const w = m.warpAt?.get(y * m.w + x), to = w?.to || w; for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1], ...(to?.map === m.id ? [[Math.floor(to.x), Math.floor(to.y)]] : [])]) /* 同じ 地図の 中の 戸（宿）も 通る */ if (a >= 0 && b >= 0 && a < m.w && b < m.h && !seen.has(`${a},${b}`) && open(a, b)) { seen.add(`${a},${b}`); q.push([a, b]); } }
      if (!ok) bad.push(`${id} ${m.id} ${at} から 線へ 行けない`);
    }
    if ([...(typeof o.place === 'function' ? o.place({ map: 'c17b_cradle' }) : o.place)].length > 12) bad.push(`${id} 言葉が 長い`);
  }
  assert.deepEqual(bad, []);
}
table(); console.log('ok table'); if (process.env.ONLY === 'table') process.exit(0);

// ───── 本当に 2人で ─────
import { player15 } from './c15a-play.js';
import { place, stepOn, fixedWorld } from './c9a-play.js';
import { step, quiet, joinParty } from './qb-helpers.js';
import { C15C_LINE, C15C_MAP } from '../public/js/shared/maps/c15c-flags.js';
import { C15D_LINE } from '../public/js/shared/maps/c15d-flags.js';
import { C16A, C16A_LINE, C16A_MAP } from '../public/js/shared/maps/c16a-flags.js';
import { C16B, C16B_LINE, C16B_MAP } from '../public/js/shared/maps/c16b-flags.js';
import { C16C, C16C_LINE, C16C_MAP } from '../public/js/shared/maps/c16c-flags.js';
import { C16B_MARK } from '../public/js/shared/maps/c16b-names.js';
import { C16C_MARK } from '../public/js/shared/maps/c16c-names.js';
import { C16A_MARK } from '../public/js/shared/maps/c16a-names.js';
import { C17D } from '../public/js/shared/maps/c17d-flags.js';
import { HOLD } from '../public/js/shared/world/family-call.js';
import { WAIT16 } from '../public/js/shared/world/pass-table16.js';
import { FOOT_POS16B as F16 } from '../public/js/shared/maps/c16b-rows.js';
import { make16, take16, send16, onTable16, inHand16 } from '../public/js/shared/world/pass16.js';

const FL = [...C15C_LINE, ...C15D_LINE, 'c15b_start', 'c15b_boss', 'c15_act2', 'c15c_w9', ...[1, 2, 3, 4, 5].map((n) => `c15c_sig${n}`), 'c15c_j1', 'c15c_j5'];
const VAL = C16A_MAP.valley, ROAD = C16A_MAP.road, ASK = /来ていない家族/;
async function two(seed, flags, n = 2) {
  const world = fixedWorld(seed), L = [];
  for (let i = 0; i < n; i++) L.push(await player15(world, ['ソラ', 'ハナ', 'リク'][i], 'c15_act2', [...FL, ...flags]));
  const bots = L.map((l) => l.bot); for (const b of bots) b.s.repelUntil = world.now() + 1e9;
  for (const b of bots.slice(1)) await joinParty(world, bots[0], b);
  return { world, bots, a: bots[0], b: bots[1], c: bots[0].s.char };
}
const steps = (q, from = 0) => q.msgs.slice(from).filter((m) => m.t === 'script').flatMap((m) => m.steps), said = (q, re, from = 0) => steps(q, from).some((st) => re.test(st[0] === 'say' ? st[2] : st[0] === 'choice' ? st[1] : ''));
const toasts = (q, re, from = 0) => q.msgs.slice(from).filter((m) => m.t === 'toast' && re.test(m.text)).length;
const tread = async (o, x, y) => { await stepOn(o.a, x, y, { bots: o.bots.slice(1) }); await quiet(o.world, o.bots); };
const see = async (o, map, x, y) => { await place(o.a, map, x, y, 'up', { bots: o.bots.slice(1) }); await quiet(o.world, o.bots); };

{ // 谷の 名づけ: 呼ぶ → 来る → いっしょに 見る
  const o = await two(16001, [C16A.start]), { a, b, c } = o; await place(b, ROAD, 22, 6); await see(o, VAL, 36, 53);
  await tread(o, 36, 51); assert.ok(said(a, ASK) && said(b, /呼んでいる/)); assert.ok(!c.flags[C16A.valley], 'まだ 始まらない');
  assert.equal(b.s.map, VAL, '来た'); assert.ok(a.s.y > 52 && b.s.y > 52, '線の 手前'); const n = a.msgs.length;
  await tread(o, 36, 51); assert.ok(c.flags[C16A.name]); assert.ok(!said(a, ASK, n), 'もう 聞かない'); assert.ok(said(b, /半分に分かれている/) && said(b, /地図に、新しい名前/), 'ハナの 画面にも');
}
for (const [how, set] of [['先に見る', null], ['切れた', (b) => { b.s.away = true; }], ['画面を 閉じて いる', (b) => { b.s.hidden = true; }], ['寝て いる', (b) => { b.s.napping = true; }]]) {
  const o = await two(16010, [C16A.start]), { a, b, c } = o; await place(b, ROAD, 22, 6); await see(o, VAL, 36, 53); set?.(b); a.choice = 1;
  await tread(o, 36, 51); assert.ok(c.flags[C16A.name], how); assert.equal(said(a, ASK), !set, how); assert.equal(b.s.map, ROAD, how);
}
{ // 後で 行く: リーダーは もう 一度 えらべる。1人の 時は 何も 聞かない
  const o = await two(16020, [C16A.start]), { a, b, c } = o; await place(b, ROAD, 22, 6); await see(o, VAL, 36, 53); b.choice = 1;
  await tread(o, 36, 51); assert.equal(b.s.map, ROAD); assert.ok(!c.flags[C16A.name] && !b.s.busy && !a.s.busy); a.choice = 1; await tread(o, 36, 51); assert.ok(c.flags[C16A.name]);
  const q = await two(16021, [C16A.start], 1); await see(q, VAL, 36, 53); await tread(q, 36, 51); assert.ok(q.c.flags[C16A.name] && !said(q.a, ASK));
}
{ // 広い 所で 始まる 場面（村の 旅立ち）: その場で 待つ・HOLD の 後で もう 一度 聞く・来たら すぐ 始まる
  const o = await two(16030, []), { a, b, c, world } = o, V = C15C_MAP.village; await place(b, 'c15a_beach', 60, 40); await see(o, V, 28, 43); b.choice = 1;
  await tread(o, 28, 41); assert.ok(said(a, ASK) && !c.flags[C16A.start]); const n = a.msgs.length;
  await tread(o, 28, 40); assert.ok(!said(a, ASK, n) && !c.flags[C16A.start], '待って いる 間は 聞かない'); assert.ok(!a.s.busy);
  const t = world.now(); while (world.now() < t + HOLD + 500) await step(world, o.bots); b.choice = 0; await tread(o, 28, 41); assert.ok(said(a, ASK, n)); assert.equal(b.s.map, V, '来た');
  await tread(o, 28, 40); assert.ok(c.flags[C16A.start], 'そろって 始まる'); assert.equal(b.s.map, ROAD, 'いっしょに 旅立つ');
}
{ // 湯が できた 夜（遊びの 終わりに 始まる 場面）
  const o = await two(16040, [...C16A_LINE.slice(0, 3), C16A_MARK.dig]), { a, b, c, world } = o; assert.ok(c.flags[C16A.name] && !c.flags[C16A.bath]); await place(b, ROAD, 22, 6); await see(o, VAL, 36, 35); await step(world, o.bots, 3);
  const g = () => world.qvScenes?.get(`${c.id}:c16a_yu`); Object.assign(g().st, { r: 3, b: 3, R: 3, B: 3 });
  for (let i = 0; i < 900 && !c.flags[C16A.bath]; i++) { await step(world, o.bots); await quiet(world, o.bots); }
  assert.ok(said(a, ASK) && c.flags[C16A.bath]); assert.equal(b.s.map, VAL); assert.ok(!said(b, ASK)); assert.ok(steps(b).filter((s) => s[0] === 'say').length > 5, 'ハナも 夜の 話を 見た');
}
const TWO = [...C16A_LINE, C16B.start, C16B.lamp, C16C.start, C16C.wool, C16B_MARK.river];
{ // 2つの 山: となりの 山を 進めて いる 家族は 待たない・もう 終わった 山に いる 人は 呼ぶ
  const o = await two(16050, [...TWO, C16C.door, C16C.slope]), { a, b, c } = o; await place(b, C16B_MAP.foot, 27, 40); await see(o, C16C_MAP.cave, 21, 34); await tread(o, 24, 34); assert.ok(!said(a, ASK), 'となりの 山'); assert.ok(said(a, /ひびが走った/));
  const q = await two(16051, [...TWO, ...C16B_LINE, C16C.door, C16C.slope]); await place(q.b, C16B_MAP.foot, 27, 40); await see(q, C16C_MAP.cave, 21, 34); await tread(q, 24, 34); assert.ok(said(q.a, ASK) && q.b.s.map === C16C_MAP.cave); await tread(q, 24, 34); assert.ok(said(q.b, /ひびが走った/));
  void c;
}
{ // 渡し台: 送った 後、となりの 山に 家族が いれば 相棒は 60秒 待つ・1人なら 今までどおり。もう 持って いる 人には 知らせない
  assert.ok(WAIT16.near >= 55000 && WAIT16.sent <= 20000);
  for (const far of [true, false]) {
    const o = await two(16060, [...TWO, C16B_MARK.sent]), { a, b, world } = o; await place(b, far ? C16C_MAP.foot : VAL, far ? 30 : 36, far ? 14 : 40); await see(o, C16B_MAP.foot, 27, 50);
    const t = world.now(); while (!onTable16(world, 'fire').length && world.now() < t + 150000) await step(world, o.bots, 5); const ms = world.now() - t;
    assert.ok(far ? ms > 55000 && ms < 75000 : ms < 25000, `${far} ${ms}`); void a;
  }
  const o = await two(16070, TWO), { a, b, world } = o; await place(b, C16C_MAP.foot, 30, 14); await see(o, C16B_MAP.foot, 27, 40);
  const give = async () => { assert.ok(make16(world, a.s, 'ember').ok); await place(a, C16B_MAP.foot, F16.table.x, F16.table.y + 1); a.send({ t: 'interact', kind: 'tile', x: F16.table.x, y: F16.table.y }); await step(world, o.bots, 3); };
  await give(); assert.equal(toasts(b, /消えない火種が届いた/), 1, 'はじめは 知らせる');
  assert.ok(take16(world, b.s, 'ice') && inHand16(world, b.s)); await give(); assert.equal(toasts(b, /消えない火種が届いた/), 1, '持って いる 人には 知らせない');
  a.s.char.flags[C16C.door] = true; for (const e of [...world.data.pass16.l]) if (e.at === 'have') world.data.pass16.l.splice(world.data.pass16.l.indexOf(e), 1); await give(); assert.equal(toasts(b, /消えない火種が届いた/), 1, '使い終わった 人にも 知らせない'); void send16;
}
void C17D; void C16C_LINE; void C16C_MARK;
console.log('ok play');
