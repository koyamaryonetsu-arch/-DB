// 竜と 大鳥を、地上で「竜」「鳥」の ボタンから えらぶ（data/sky.js の mountsAt・callBlock、world/travel.js の callBird、client/sky.js）
//   両方・片方だけの 地方・どちらも だめな 所・ついていく 人・物語の 場面・切れて もどる・前の 版の 画面・目覚める 前
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { SKY_MAPS, FLUTE_ID, mountKind, mountsAt, callBlock } from '../public/js/shared/data/sky.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { PLACES } from '../public/js/shared/maps/overworld.js';
import { canCall, landingOk } from '../public/js/shared/world/travel.js';
import { SkyClient } from '../public/js/client/sky.js';
import { Bot, tickN } from './helpers.js';

const last = (b, t) => b.msgs.filter((m) => m.t === t).pop(), toasts = (b) => b.msgs.filter((m) => m.t === 'toast').map((m) => m.text);
const DRAGON = { c2_clear: true, sky_flute: true, c3_start: true, c3_dragon: true };
const ALL = { ...DRAGON, c3_clear: true, c4_start: true, c4_zaid: true, c4_morgana: true, c4_clear: true, c5_start: true, c5_wings: true, c5_veil: true, c5_sky: true, c5_kumoi: true, c5_shard: true, c5_village: true };
async function family(names, flags = DRAGON) {
  const world = new GameWorld({ offline: false, rng: makeRng(31), checkPassword: () => true, rateLimit: false }), bots = [];
  for (const n of names) {
    const b = new Bot(world, n);
    await b.login('x'); await b.createAndPlay('warrior'); await b.settle();
    Object.assign(b.s.char.flags, flags); b.s.char.keyItems.push(FLUTE_ID); b.s.repelUntil = 1e15; bots.push(b);
  }
  for (const b of bots.slice(1)) { bots[0].send({ t: 'party', action: 'invite', sid: b.s.id }); b.send({ t: 'party', action: 'accept' }); }
  return { world, bots };
}
// 笛を ふける 地面に 立つ
function stand(world, bots, map = 'overworld') {
  const m = MAPS[map], s = bots[0].s;
  for (let y = 2; y < m.h - 4; y++) for (let x = 2; x < m.w - 4; x++) if ([0, 1, 2].every((d) => landingOk(world, s, m, x + d + 0.5, y + 0.5)) && !callBlock(map, x + 0.5, y + 0.5, world.hasFlagFn(s))) {
    bots.forEach((b, i) => world.placeSession(b.s, map, x + i + 0.5, y + 0.5, 'down', true));
    assert.ok(canCall(world, s).ok, map); return;
  }
  assert.fail(map);
}
const call = (b, mount) => b.send({ t: 'fly', action: 'call', ...(mount ? { mount } : {}) }), land = (b) => b.send({ t: 'fly', action: 'land' });

test('両方: 押した 方に 1回で 乗る。空の どの 地方でも 同じ。セーブは c.skyMount だけ', async () => {
  const { world, bots: [a] } = await family(['パパ'], ALL), c = a.s.char;
  for (const map of Object.keys(SKY_MAPS)) {
    assert.deepEqual(mountsAt(c, map), ['dragon', 'bird'], map);
    for (const k of ['bird', 'dragon', 'dragon', 'bird']) {
      stand(world, [a], map); a.msgs.length = 0; call(a, k);
      assert.ok(a.s.flying, `${map} ${k}`); assert.equal(mountKind(c), k === 'bird' ? 'bird' : 'star_dragon'); assert.equal(last(a, 'fly').anim, 'call');
      const self = a.msgs.findIndex((m) => m.t === 'self'); if (self >= 0) assert.ok(self < a.msgs.findIndex((m) => m.t === 'fly'), '絵が 先に 替わって いる');
      land(a); assert.ok(!a.s.flying);
    }
  }
  assert.equal(c.skyMount, 'bird');
  for (const bad of ['へん', {}, 1, null]) { stand(world, [a]); call(a, bad); assert.ok(a.s.flying && c.skyMount === 'bird'); land(a); }
});
test('前の 版の 画面（どちらか 送らない）: 最後に 乗った 方。初めては 竜で、セーブに 何も 足さない', async () => {
  const { world, bots: [a] } = await family(['パパ']), c = a.s.char;
  stand(world, [a]); call(a); assert.ok(a.s.flying && mountKind(c) === 'dragon' && !('skyMount' in c)); land(a);
  stand(world, [a]); call(a, 'dragon'); assert.ok(!('skyMount' in c)); land(a);
  stand(world, [a]); call(a, 'bird'); land(a); stand(world, [a]); call(a); assert.equal(mountKind(c), 'bird');
});
test('目覚める 前: 大鳥だけ（竜は えらべない・セーブに 何も 足さない）', async () => {
  const { world, bots: [a] } = await family(['パパ'], { c2_clear: true, sky_flute: true });
  assert.deepEqual(mountsAt(a.s.char, 'overworld'), ['bird']);
  stand(world, [a]); call(a, 'dragon'); assert.ok(a.s.flying && mountKind(a.s.char) === 'bird' && !('skyMount' in a.s.char));
});
test('片方だけの 地方（SKY_MAPS の only）: だまって 乗れる 方・飛んで 入っても 止まらずに 乗り換える', async (t) => {
  SKY_MAPS.sea.only = 'dragon'; t.after(() => { delete SKY_MAPS.sea.only; });
  const { world, bots: [a, b] } = await family(['パパ', 'ユイ'], ALL), c = a.s.char;
  c.skyMount = 'bird'; stand(world, [a, b], 'sea'); call(a, 'bird'); assert.ok(a.s.flying && mountKind(c) === 'star_dragon'); assert.equal(last(b, 'flyAsk').mount, 'アステル');
  a.send({ t: 'fly', action: 'swap' }); assert.equal(mountKind(c), 'star_dragon', '前の 版の 画面からも 乗れない 方には ならない'); land(a);
  stand(world, [a, b]); call(a, 'bird'); b.send({ t: 'fly', action: 'ride', id: last(b, 'flyAsk').id, yes: true }); assert.ok(b.s.flying && mountKind(c) === 'bird');
  a.send({ t: 'fly', action: 'region', to: 'sea' });
  assert.deepEqual([a.s.map, b.s.map, a.s.flying, b.s.flying, mountKind(c)], ['sea', 'sea', true, true, 'star_dragon']); assert.deepEqual([last(b, 'fly').swap, last(b, 'fly').ride], ['star_dragon', true]);
});
test('どちらも だめな 所（町・ふぶき・空の ない 所）: 今までの わけ', async () => {
  const { world, bots: [a] } = await family(['パパ'], ALL), p = PLACES.village || Object.values(PLACES)[0], no = async (map, x, y, re) => { world.placeSession(a.s, map, x, y, 'down', true); a.msgs.length = 0; call(a, 'bird'); assert.ok(!a.s.flying); assert.match(toasts(a).join(), re); assert.ok(!('skyMount' in a.s.char), 'えらんだ 方は 変わらない'); };
  await no('overworld', p.x + p.w / 2, p.y + p.h / 2, /町の中にはおりられない/); assert.equal(callBlock('overworld', p.x + p.w / 2, p.y + p.h / 2, () => true), 'town');
  await no('cave_b1', 5.5, 5.5, /洞窟や塔の中/); assert.equal(callBlock('cave_b1', 5, 5, () => true), 'map');
  delete a.s.char.flags.c4_morgana; delete a.s.char.flags.c4_zaid; await no('south', MAPS.south.w / 2, MAPS.south.h - 5, /砂嵐/);
});
test('家族: リーダーが えらぶ・「一緒に 乗る？」の 名前も えらんだ 方・乗った 人の えらんだ 方は 変わらない・切れて もどっても 同じ', async () => {
  const { world, bots: [a, b, d] } = await family(['パパ', 'ユイ', 'ママ']); stand(world, [a, b, d]); call(a, 'bird');
  assert.deepEqual([last(b, 'flyAsk').mount, last(b, 'flyAsk').title], ['フウラ', '風の大鳥']);
  b.send({ t: 'fly', action: 'ride', id: last(b, 'flyAsk').id, yes: true }); assert.equal(last(b, 'fly').mount, 'bird'); assert.ok(!('skyMount' in b.s.char));
  await tickN(world, 4); for (const x of [a, b]) assert.equal(last(d, 'snap').players.find((q) => q.sid === x.s.id).mt || 'bird', 'bird');
  const id = a.s.char.id; world.disconnect(a.s, a.conn); await tickN(world, 5); const a2 = new Bot(world, 'パパ'); await a2.login('x'); a2.send({ t: 'play', id });
  assert.ok(a2.s.flying && last(a2, 'enter').fly && last(a2, 'enter').char.skyMount === 'bird');
  a2.send({ t: 'fly', action: 'land' }); assert.ok(!b.s.flying);
});
test('物語の 場面（はじめての 雲の上）: 大鳥で 行っても 自動で 竜に なって 始まる', async () => {
  const f = { ...ALL }; for (const k of ['c5_veil', 'c5_sky', 'c5_kumoi', 'c5_shard', 'c5_village']) delete f[k];
  const { world, bots: [a] } = await family(['パパ'], f); stand(world, [a]); call(a, 'bird'); a.send({ t: 'fly', action: 'region', to: 'veil' });
  assert.equal(mountKind(a.s.char), 'star_dragon'); assert.equal(last(a, 'fly').swap, 'star_dragon'); assert.ok(a.s.busy); await a.settle(); assert.ok(a.s.flying);
  a.s.char.flags.c5_sky = true; land(a); stand(world, [a]); call(a, 'bird'); a.send({ t: 'fly', action: 'region', to: 'veil' });
  assert.deepEqual([a.s.map, mountKind(a.s.char)], ['kumoi', 'star_dragon']); await a.settle(); assert.ok(a.s.char.flags.c5_kumoi && a.s.flying);
});

// ───────────── 画面 ─────────────
const btn = () => ({ hidden: true, textContent: '' });
function sky(flags, o = {}) {
  const sent = [], asked = [], me = { flags, keyItems: [FLUTE_ID], ...(o.me || {}) };
  const p = o.at || [62.5, 63.5], game = { state: 'field', me, busy: false, menuOpen: false, party: null, net: { send: (m) => sent.push(m) }, audio: { sfx() {} }, field: { mapId: o.map || 'overworld', map: MAPS.overworld, me: { x: p[0], y: p[1] }, hasFlag: (f) => !!flags[f], leaderPos: () => null } };
  const s = Object.assign(Object.create(SkyClient.prototype), { game, flying: !!o.flying, anim: null, swaps: new Map(), sentAt: -1e9, edgeCool: 0, ask: null, btn: btn(), btn2: btn(), duo: btn() });
  s.choose = (q, items, then, start) => asked.push({ q, items: items.map((i) => i.label), then, start });
  s.update(16); return { s, sent, asked, seen: () => [!s.duo.hidden && '竜・鳥', !s.btn.hidden && s.btn.textContent, !s.btn2.hidden && s.btn2.textContent].filter(Boolean) };
}
globalThis.document ||= { querySelector: () => null };
test('画面: 地上は「竜」「鳥」、空は「降りる」と「別の地方へ」だけ。町・ふぶき・目覚める 前・片方だけの 地方は 1つ', (t) => {
  const open = [70.5, 76.5], town = PLACES.town || Object.values(PLACES)[0], T = [town.x + 2, town.y + 2]; assert.equal(callBlock('overworld', ...open, () => true), null);
  assert.deepEqual(sky(DRAGON, { at: open }).seen(), ['竜・鳥']);
  assert.deepEqual(sky(DRAGON, { at: open, flying: true }).seen(), ['降りる', '別の地方へ']);
  assert.deepEqual(sky(DRAGON, { at: T }).seen(), ['竜']); assert.deepEqual(sky(DRAGON, { at: T, me: { skyMount: 'bird' } }).seen(), ['大鳥']);
  assert.deepEqual(sky({ c2_clear: true }, { at: open }).seen(), ['大鳥']); assert.deepEqual(sky(DRAGON, { at: open, map: 'cave_b1' }).seen(), []);
  SKY_MAPS.sea.only = 'dragon'; t.after(() => { delete SKY_MAPS.sea.only; }); const one = sky(DRAGON, { map: 'sea', at: [3.5, 40.5], me: { skyMount: 'bird' } }); assert.deepEqual(one.seen(), ['竜']); one.s.onButton(); assert.equal(one.sent.length, 1);
});
test('画面: ボタンは すぐ 呼ぶ・F・G・コントローラーは 小さな 窓・片方だけなら すぐ・メニューの 笛も 同じ 物を 使う', () => {
  const at = [70.5, 76.5], a = sky(DRAGON, { at }); a.s.press('bird'); assert.deepEqual(a.sent, [{ t: 'fly', action: 'call', mount: 'bird' }]); assert.equal(a.asked.length, 0);
  for (const go of ['toggle', 'padButton']) {
    const b = sky(DRAGON, { at, me: { skyMount: 'bird' } }); b.s[go](); assert.equal(b.sent.length, 0); assert.deepEqual([b.asked[0].items, b.asked[0].start], [['竜アステル', '大鳥フウラ'], 'bird'], go); b.asked[0].then('dragon'); assert.deepEqual(b.sent, [{ t: 'fly', action: 'call', mount: 'dragon' }]);
    const c = sky({ c2_clear: true }, { at }); c.s[go](); assert.deepEqual([c.asked.length, c.sent], [0, [{ t: 'fly', action: 'call' }]], go);
  }
  const d = sky(DRAGON, { at, flying: true }); d.s.padButton(); assert.ok(!d.asked[0].items.some((x) => x.includes('乗り換え'))); d.s.toggle(); assert.equal(d.sent.at(-1).action, 'land');
  const menu = readFileSync(new URL('../public/js/client/ui/menu.js', import.meta.url), 'utf8'); assert.match(menu, /const can = g\.sky\.mountItems\(\);/);
});
