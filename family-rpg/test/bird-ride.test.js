// 竜が 目覚めた あとも 大鳥フウラに 乗れる（data/sky.js の mountKind・world/travel.js の swapMount・client/sky.js）
//   えらんだ 方は c.skyMount（なければ 竜）。空の 上で 乗り換える・家族の 画面・セーブ・切れて もどる・目覚める 前
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { FLUTE_ID, RIDE_ASK_MS, mountKind, mountOf, mountOfKind, flySpeed, DRAGON_FLY_MULT, FLY_MULT } from '../public/js/shared/data/sky.js';
import { repairChar } from '../public/js/shared/world/save.js';
import { exportCode, parseCode } from '../public/js/shared/world/transfer.js';
import { mergeChars } from '../public/js/shared/world/merge.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { canCall, landingOk } from '../public/js/shared/world/travel.js';
import { SkyClient } from '../public/js/client/sky.js';
import { Bot, tickN } from './helpers.js';

const clone = (o) => JSON.parse(JSON.stringify(o));
const last = (b, t) => b.msgs.filter((m) => m.t === t).pop();
const toasts = (b) => b.msgs.filter((m) => m.t === 'toast').map((m) => m.text);
const DRAGON = { c2_clear: true, sky_flute: true, c3_start: true, c3_dragon: true };
const read = (f) => readFileSync(new URL(`../public/js/client/${f}`, import.meta.url), 'utf8');
async function family(names, flags = DRAGON, opts = {}) {
  const world = new GameWorld({ offline: false, rng: makeRng(29), checkPassword: () => true, rateLimit: false, ...opts });
  const bots = [];
  for (const n of names) {
    const b = new Bot(world, n);
    await b.login('x');
    await b.createAndPlay('warrior');
    await b.settle();
    Object.assign(b.s.char.flags, flags);
    b.s.char.keyItems.push(FLUTE_ID);
    b.s.repelUntil = 1e15;
    bots.push(b);
  }
  for (const b of bots.slice(1)) { bots[0].send({ t: 'party', action: 'invite', sid: b.s.id }); b.send({ t: 'party', action: 'accept' }); }
  return { world, bots };
}
// 笛を 吹ける 草原を さがして、みんなで 立って、先頭が 呼ぶ
async function call(world, bots) {
  const m = MAPS.overworld, a = bots[0];
  for (let y = 60; y < m.h - 4 && !a.at; y++) for (let x = 40; x < m.w - 4 && !a.at; x++) if ([0, 1, 2].every((d) => landingOk(world, a.s, m, x + d + 0.5, y + 0.5))) {
    world.placeSession(a.s, 'overworld', x + 0.5, y + 0.5, 'down', true);
    if (canCall(world, a.s).ok) a.at = [x, y];
  }
  assert.ok(a.at);
  bots.forEach((b, i) => { if (i) world.placeSession(b.s, 'overworld', a.at[0] + 0.5 + i, a.at[1] + 0.5, 'left', true); });
  a.send({ t: 'fly', action: 'call' });
  assert.ok(a.s.flying);
}
const mtOf = async (world, viewer, b) => { await tickN(world, 4); return last(viewer, 'snap').players.find((p) => p.sid === b.s.id)?.mt || 'bird'; };

test('表: えらんで いなければ 竜・目覚める 前は いつも 大鳥・はやさは 目覚めた あと どちらも 同じ', () => {
  assert.equal(mountKind({ flags: {} }), 'bird');
  assert.equal(mountKind({ flags: {}, skyMount: 'dragon' }), 'bird', '目覚める 前に 竜には ならない');
  assert.equal(mountKind({ flags: DRAGON }), 'dragon');
  assert.equal(mountKind({ flags: { ...DRAGON, c5_wings: true } }), 'star_dragon');
  assert.equal(mountKind({ flags: { ...DRAGON, c5_wings: true }, skyMount: 'bird' }), 'bird');
  assert.equal(mountKind({ flags: DRAGON, skyMount: 'へん' }), 'dragon');
  assert.deepEqual(['bird', 'dragon', 'star_dragon'].map((k) => mountOfKind(k).name), ['フウラ', 'アステル', 'アステル']);
  assert.equal(mountOf({}).btn, '大鳥');
  assert.equal(flySpeed({}), FLY_MULT);
  assert.equal(flySpeed(DRAGON), DRAGON_FLY_MULT);
});

test('乗り換える: その場で 替わる・次に 笛で 来るのは 最後に 乗った 方（たずねない）・地上では 替わらない', async () => {
  const { world, bots: [a] } = await family(['パパ']);
  const c = a.s.char;
  a.send({ t: 'fly', action: 'swap' });
  assert.equal(c.skyMount, undefined, '地上では 替わらない');
  await call(world, [a]);
  const at = [a.s.x, a.s.y];
  a.send({ t: 'fly', action: 'swap' });
  assert.equal(c.skyMount, 'bird');
  assert.deepEqual([a.s.flying, a.s.x, a.s.y], [true, ...at], '飛んだ まま・その場で');
  assert.equal(last(a, 'fly').swap, 'bird');
  a.send({ t: 'fly', action: 'land' });
  a.send({ t: 'fly', action: 'call' });
  assert.ok(a.s.flying && mountKind(c) === 'bird', '最後に 乗った 大鳥');
  a.send({ t: 'fly', action: 'swap' });
  assert.equal(mountKind(c), 'dragon');
});

test('家族: リーダーが えらんだ 方が、いっしょに 乗る 人・ほかの 家族の 画面でも 同じ・「一緒に 乗る？」の 名前も', async () => {
  const { world, bots: [a, b, d] } = await family(['パパ', 'ユイ', 'ママ']);
  await call(world, [a, b, d]);
  assert.equal(last(b, 'flyAsk').mount, 'アステル');
  const now = world.now.bind(world);
  world.now = () => now() + RIDE_ASK_MS - 5000; // きげんの 少し 前に 乗り換える → 出し直した まどは また 60びょう こたえられる
  a.send({ t: 'fly', action: 'swap' });
  const ask = last(b, 'flyAsk');
  assert.deepEqual([ask.mount, ask.title], ['フウラ', '風の大鳥'], 'まだ こたえて いない 人の 名前も 替わる');
  world.now = () => now() + RIDE_ASK_MS + 20000;
  b.send({ t: 'fly', action: 'ride', id: ask.id, yes: true });
  assert.ok(b.s.flying);
  assert.equal(last(b, 'fly').mount, 'bird');
  assert.ok(toasts(a).includes('ユイもフウラに乗った！'));
  assert.equal(await mtOf(world, d, a), 'bird', '地上の ママから');
  assert.equal(await mtOf(world, d, b), 'bird', 'ユイも リーダーと 同じ（ユイの えらんだ 方は 竜）');
  // 乗って いる 人は 替えられない
  b.send({ t: 'fly', action: 'swap' });
  assert.equal(b.s.char.skyMount, undefined);
  assert.match(toasts(b).pop(), /リーダーだけ/);
  a.send({ t: 'fly', action: 'swap' });
  assert.deepEqual([last(b, 'fly').swap, last(b, 'fly').ride], ['dragon', true]);
  for (const x of [a, b]) assert.equal(await mtOf(world, d, x), 'dragon');
  a.send({ t: 'fly', action: 'land' });
  assert.ok(!b.s.flying && b.s.char.skyMount === undefined, '乗った 人の えらんだ 方は かわらない');
});

test('目覚める 前: 今までと 同じ（大鳥だけ・替えられない・セーブに 何も 足さない）', async () => {
  const { world, bots: [a, b] } = await family(['パパ', 'ユイ'], { c2_clear: true, sky_flute: true });
  await call(world, [a, b]);
  assert.equal(last(b, 'flyAsk').mount, 'フウラ');
  a.send({ t: 'fly', action: 'swap' });
  assert.ok(!('skyMount' in a.s.char) && a.s.flying);
  assert.equal(await mtOf(world, b, a), 'bird');
  // 竜が 目覚めた 家族の 冒険に 来て いる 人: リーダーの 竜に 乗れば 竜、自分で 呼ぶ のは 大鳥（名前も すがたも）
  a.send({ t: 'fly', action: 'land' });
  Object.assign(a.s.char.flags, DRAGON);
  b.s.follow = false;
  b.send({ t: 'fly', action: 'call' });
  assert.ok(b.s.flying);
  assert.equal(await mtOf(world, a, b), 'bird');
  b.send({ t: 'fly', action: 'swap' });
  assert.ok(!('skyMount' in b.s.char));
  b.send({ t: 'fly', action: 'land' });
  a.send({ t: 'fly', action: 'call' });
  b.send({ t: 'fly', action: 'ride', id: last(b, 'flyAsk').id, yes: true });
  assert.equal(last(b, 'fly').mount, 'dragon');
  assert.equal(await mtOf(world, a, b), 'dragon');
});

test('セーブ・切れて もどる: 飛んで いる 途中で 切れても・サーバーが 起動し直しても 同じ 方の まま', async () => {
  let saved = null;
  const storage = { save: (d) => { saved = clone(d); } };
  const { world, bots: [a] } = await family(['パパ'], DRAGON, { storage });
  await call(world, [a]);
  a.send({ t: 'fly', action: 'swap' });
  const id = a.s.char.id;
  world.disconnect(a.s, a.conn);
  await tickN(world, 5);
  const a2 = new Bot(world, 'パパ');
  await a2.login('x');
  a2.send({ t: 'play', id });
  assert.ok(a2.s.flying && last(a2, 'enter').fly && last(a2, 'enter').char.skyMount === 'bird');
  world.dirty = true;
  world.saveNow();
  const w2 = new GameWorld({ offline: false, rng: makeRng(3), checkPassword: () => true, rateLimit: false, data: saved, storage });
  const a3 = new Bot(w2, 'パパ');
  await a3.login('x');
  a3.send({ t: 'play', id });
  assert.ok(a3.s.flying && mountKind(a3.s.char) === 'bird');
});

test('引っ越しコード・同期・直し: えらんだ 方が のこる（あとで 替えた 方）', async () => {
  const { bots: [a] } = await family(['パパ']);
  const base = clone(a.s.char), bird = { ...clone(base), skyMount: 'bird', lastPlayed: 2e12 };
  assert.equal(repairChar(clone(bird)).skyMount ?? bird.skyMount, 'bird');
  const r = parseCode(exportCode(bird));
  assert.equal((r.char || r.data?.char).skyMount, 'bird');
  assert.equal(mergeChars(base, base, bird).skyMount, 'bird', 'スマホで 替えた');
  assert.equal(mergeChars(base, bird, base).skyMount, 'bird', 'こちらで 替えた');
  assert.equal(mergeChars(bird, { ...bird, skyMount: 'dragon' }, bird).skyMount, 'dragon', '竜に もどした');
});

test('物語で 竜が 話す 空の 場面（はじめての 雲の上）: 大鳥に 乗って いたら 先に 竜へ。ほかの 時は 大鳥の まま 行ける', async () => {
  const { world, bots: [a] } = await family(['パパ'], { ...DRAGON, c3_clear: true, c4_start: true, c4_clear: true, c5_start: true, c5_wings: true });
  const c = a.s.char;
  await call(world, [a]);
  a.send({ t: 'fly', action: 'swap' });
  a.send({ t: 'fly', action: 'region', to: 'veil' });
  assert.equal(mountKind(c), 'star_dragon');
  assert.ok(a.s.busy, '場面が 始まる');
  await a.settle();
  Object.assign(c.flags, { c5_veil: true, c5_sky: true, c5_kumoi: true });
  if (mountKind(c) !== 'bird') a.send({ t: 'fly', action: 'swap' });
  assert.equal(mountKind(c), 'bird');
  a.send({ t: 'fly', action: 'region', to: 'veil' });
  assert.deepEqual([a.s.map, a.s.flying, mountKind(c)], ['kumoi', true, 'bird'], '大鳥でも 雲の上へ');
});

// ───────────── 画面（client/sky.js）─────────────
const sky = (me, o = {}) => Object.assign(Object.create(SkyClient.prototype), { flying: true, anim: null, swaps: new Map(), game: { me, follow: !!o.leader, field: { me: { x: 5, y: 5 }, leaderPos: () => o.leader || null } } });
test('画面: 自分・ほかの 人・リーダーの のりもの・「乗り換える」が 出る 人', () => {
  const me = { flags: DRAGON, skyMount: 'bird' };
  assert.equal(sky(me).mountOf(null, true), 'bird');
  assert.equal(sky(me).mount().btn, '大鳥');
  assert.equal(sky(me, { leader: { air: true, mt: 'dragon', x: 5, y: 5 } }).mountOf(null, true), 'dragon', 'ついていって いる 間は リーダーの 方');
  assert.equal(sky(me).mountOf({ mt: 'star_dragon' }), 'star_dragon');
  assert.equal(sky(me).mountOf({ mt: null }), 'bird');
  assert.ok(sky(me).canSwap());
  assert.ok(!sky({ flags: {} }).canSwap(), '目覚める 前');
  assert.ok(!sky(me, { leader: { air: true } }).canSwap(), 'いっしょに 乗って いる 人');
  assert.ok(!Object.assign(sky(me), { flying: false }).canSwap(), '地上');
  assert.match(read('field.js'), /o\.mt = p\.mt \|\| null;/, 'ほかの 人の のりものを サーバーから 受けとる');
});
test('画面: 替わった 時だけ 短い 動き（はじめて 見えた 時・竜の 羽が 変わった 時は 出ない）', () => {
  const s = sky({ flags: DRAGON });
  assert.equal(s.swapOf('p:1', 'dragon'), null);
  assert.equal(s.swapOf('p:1', 'star_dragon'), null);
  const sw = s.swapOf('p:1', 'bird');
  assert.deepEqual([sw.from, sw.to], ['star_dragon', 'bird']);
  const early = s.swapPose({ ...sw, t: 10 }, 1.45, 'right'), late = s.swapPose({ ...sw, t: 900 }, 1.45, 'right');
  assert.deepEqual([early.kind, early.extra.kind, late.kind, late.extra.kind], ['star_dragon', 'bird', 'bird', 'star_dragon']);
  s.swaps.get('p:1').at -= 5000;
  assert.equal(s.swapOf('p:1', 'bird'), null, '終わったら ふつう');
});
