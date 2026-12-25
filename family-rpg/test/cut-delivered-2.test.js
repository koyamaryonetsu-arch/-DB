// 届いて いる 章（第1〜2部の 前の 方）: 場面の とちゅうで 切れても、かならず つづきへ 進める（test/cut-delivered.test.js の つづき）
//   第3章の 試練・竜の門・頂上・ユキナの お別れ／第4章の わらべ歌・サラの お別れ／大迷宮の 地下2階・星座の ゆか 2つ・砂時計の かざり
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cutAll, Hand } from './cut-spots.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { WISDOM_BRAZIERS, WISDOM_FLAGS, BOND_PLATES } from '../public/js/shared/maps/ch3.js';
import { DRAGON_GATE_X, DRAGON_GATE_Y } from '../public/js/shared/maps/north.js';
import { SONG_FLAGS } from '../public/js/shared/maps/ch4.js';
import { LAB_FLAGS, FLOOR_POS } from '../public/js/shared/maps/labyrinth.js';
import { STAR_FLAGS, STARS_FLAG, TOWER_POS } from '../public/js/shared/maps/tower.js';
import { PRACTICE_FLAGS, PRACTICE_DONE, PRACTICE_ORDER } from '../public/js/shared/maps/hoshiyomi.js';
import { ORN, ORN_SPOTS } from '../public/js/shared/maps/ch6c-side.js';

const all = (h, l) => l.every((k) => h.f(k));
const at = ([x, y]) => ({ x, y });
const mapOf = (id) => Object.keys(MAPS).find((k) => MAPS[k].triggers?.some((t) => t.script === id));
const actionOf = (id) => { for (const k of Object.keys(MAPS)) { const a = MAPS[k].actions?.find((q) => q.script === id); if (a) return [k, a]; } return []; };
const WZ = Object.values(WISDOM_FLAGS), TRIALS = ['c3_courage', 'c3_wisdom', 'c3_bond'];
const fire = (d) => (h) => h.touch('trial_wisdom', at(WISDOM_BRAZIERS[d]));
// 竜の門を 通る（門の 南から、門の ならびの まん中へ）
const pass = (h) => { const x = DRAGON_GATE_X[0] + 3; return h.stepOn('north', { x, y: DRAGON_GATE_Y }, { x, y: DRAGON_GATE_Y + 1 }); };
const yukina = (h) => h.c.guests.includes('yukina');
const wisdom = (again) => ({
  upto: 'c3_temple', flags: WZ.filter((k) => k !== WISDOM_FLAGS.n), want: ['c3_wisdom'],
  scene: fire('n'), again, half: (h) => all(h, WZ) && !h.f('c3_wisdom'),
});
const gate = (last, scene, again, more = {}) => ({
  upto: 'c3_temple', flags: [...TRIALS.filter((k) => k !== last), ...(last === 'c3_wisdom' ? WZ.filter((k) => k !== WISDOM_FLAGS.n) : [])], want: [last, 'c3_gate'],
  done: yukina, scene, again: async (h) => { if (!h.f(last)) await scene(h); else if (!h.f('c3_gate')) await again(h); else await pass(h); },
  half: (h) => all(h, TRIALS) && !yukina(h), ...more,
});
const top = (h) => h.stepOn('peak_top', { x: 13, y: 18 }, { x: 13, y: 21 });
const peak = (again) => ({
  upto: 'c3_hut', flags: TRIALS, guests: ['yukina'], want: ['c3_ignia', 'c3_dragon', 'c3_clear'], gone: ['c3_gift_wait', 'c3_bye_wait'], fight: ['star_shard'],
  done: (h) => !yukina(h), scene: top, half: (h) => h.f('c3_ignia') && yukina(h),
  again: (h) => (h.f('c3_clear') ? h.talk('c3_elder') : !h.f('c3_ignia') ? top(h) : again(h)),
});
const mammoth = (h) => h.stepOn(mapOf('c3_mammoth_event'), { x: 20, y: 7 }, { x: 20, y: 10 });
const cave = (again) => ({
  upto: 'c3_icecave', flags: [], guests: ['yukina'], want: ['c3_mammoth'], done: (h) => !yukina(h), fight: [], picks: [['入り口へもどる', 1]],
  scene: mammoth, again: (h) => (h.f('c3_mammoth') ? again(h) : mammoth(h)), half: (h) => h.f('c3_mammoth') && yukina(h),
});
const song = (again) => ({ upto: 'c4_fountain', flags: SONG_FLAGS, want: ['c4_hassan', 'c4_song'], scene: (h) => h.talk('hassan'), again: (h) => (h.f('c4_hassan') ? again : (q) => q.talk('hassan'))(h), half: (h) => h.f('c4_hassan') && !h.f('c4_song') });
const kid = MAPS.south.npcs.find((n) => n.script === 'c4_kid_sun').id;
const sara = (again) => ({
  upto: 'c4_star', flags: [], guests: ['sara'], want: ['c4_clear'], gone: ['c4_gift_wait', 'c4_bye_wait'], done: (h) => !h.c.guests.includes('sara'),
  scene: (h) => h.talk('nefi'), again: (h) => (h.f('c4_clear') ? again : (q) => q.talk('nefi'))(h), half: (h) => h.f('c4_clear') && h.c.guests.includes('sara'),
});
const P2 = FLOOR_POS[2], plate = (k) => (h) => h.stepOn('lab_b2', P2.plates[k], { x: P2.plates[k].x, y: P2.plates[k].y + 1 });
const lab = (again) => ({ upto: 'c4_clear', flags: [LAB_FLAGS.plateW], want: [LAB_FLAGS.plateE, LAB_FLAGS.door2], scene: plate('e'), again: (h) => (h.f(LAB_FLAGS.plateE) ? again : plate('e'))(h), half: (h) => h.f(LAB_FLAGS.plateE) && !h.f(LAB_FLAGS.door2) });
const stars = (upto, map, flags, done, spots, again) => {
  const step = (p) => (h) => h.stepOn(map, p, { x: p.x, y: p.y + 1 }), last = step(spots.at(-1));
  return { upto, flags: flags.slice(0, -1), want: [done], scene: last, again: (h) => (all(h, flags) ? again || step(spots[0]) : last)(h), half: (h) => all(h, flags) && !h.f(done) };
};
const TS = TOWER_POS[5].stars, PS = PRACTICE_ORDER.map(at), towerMap = mapOf('c5_star1'), hoshiMap = mapOf('c5_ystar1');
const orn = (n, flag) => {
  const got = ORN_SPOTS.map((_, i) => ORN.got(i + 1)).slice(0, n), pick = (h) => h.talk(`orn_${n}`);
  return { upto: 'c6_kanata', flags: [ORN.start, ...got.slice(0, -1), ...(n > 6 ? [ORN.half] : [])], want: [flag], scene: pick, again: (h) => (all(h, got) ? h.talk('tokine_c6') : pick(h)), half: (h) => all(h, got) && !h.f(flag) };
};
const CASES = {
  '第3章: ちえの間の 4つめの 火（どの 火でも つづきから）': wisdom(fire('e')),
  '第3章: ちえの間が さいごの 試練（守り人に 話す）': gate('c3_wisdom', fire('n'), (h) => (h.f('c3_wisdom') ? h.talk('temple_keeper') : fire('s')(h))),
  '第3章: きずなの間が さいごの 試練（スイッチに もう一度 のる）': gate('c3_bond', (h) => bond(h), (h) => bond(h), { guests: ['luca', 'sara'] }),
  '第3章: 氷の洞窟の あとの ユキナの お別れ（クリスタル）': cave((h) => { const [m, a] = actionOf('c3_return_crystal'); return h.touch(m, a); }),
  '同じ所・第3章: 氷の洞窟の あとの ユキナの お別れ（ハクゲン）': cave((h) => h.talk('c3_elder')),
  '第3章: 頂上の つづき（頂上へ もう一度）': peak(top),
  '同じ所・第3章: 頂上の つづき（竜に 話す）': peak((h) => h.talk(h.f('c3_dragon') ? 'dragon_awake' : 'dragon_sleep')),
  '同じ所・第3章: 頂上の つづき（ハクゲンに 話す）': peak((h) => h.talk('c3_elder')),
  '第4章: 学者ハサンと わらべ歌（ハサン）': song((h) => h.talk('hassan')),
  '同じ所・第4章: 学者ハサンと わらべ歌（歌の 子）': song((h) => h.talk(kid)),
  '第4章: サラの お別れ（ネフィ）': sara((h) => h.talk('nefi')),
  '同じ所・第4章: サラの お別れ（ホシミばあちゃん）': sara((h) => h.talk('elder')),
  '大迷宮 地下2階: 2つの スイッチ（もう一度 ふむ）': lab(plate('w')),
  '同じ所・大迷宮 地下2階: 2つの スイッチ（とびらを しらべる）': lab((h) => h.touch('lab_b2', P2.door[1])),
  '第5章: 星の塔 5階の 星座の ゆか': stars('c5_tower', towerMap, STAR_FLAGS, STARS_FLAG, TS),
  '第5章: 星読みの里の 練習（リゲルに 話す）': stars('c5_village', hoshiMap, PRACTICE_FLAGS, PRACTICE_DONE, PS, (h) => h.talk(MAPS[hoshiMap].npcs.find((n) => n.script === 'c5_y_kid3').id)),
  '第6章: 砂時計の かざり 6こ': orn(6, ORN.half),
  '第6章: 砂時計の かざり 12こ': orn(12, ORN.done),
};
// きずなの間: 1つめの スイッチに のる（のこりは 仲間が のって くれる）
async function bond(h) { const [x, y] = BOND_PLATES[0]; await h.stepOn('trial_bond', { x, y }, { x, y: y + 1 }); }
for (const [name, K] of Object.entries(CASES)) {
  // すぐ もどる 時（quick）は 話が そのまま つづく（cut-delivered.test.js で 見て いる）
  test(`切れても 進める ${name}`, { timeout: 300000 }, async () => {
    if (name.startsWith('同じ所')) return void await cutAll(K, { modes: ['late'] }); // つづきの 始め方だけが ちがう
    await cutAll(K, { modes: ['late', 'boot'] });
    await cutAll(K, { two: true, modes: ['late'] });
    await cutAll({ ...K, half: () => true }, { two: true, who: 1, modes: ['late'] });
  });
}

// もう 先へ 進んだ 人・ふつうの 人には 何も しない
const load = async (upto, guests, flags = []) => { const h = new Hand({ upto, flags, guests, want: [] }, 17300); await h.start(false); await h.back('boot', 0); return h; };
test('ユキナ: 門を 通ったのに いない 人（第3章の 間）だけ、あそびに 入る 時に もどって くる', async () => {
  for (const [upto, guests, want] of [['c3_hut', [], ['yukina']], ['c3_peak', [], ['yukina']], ['c3_hut', ['yukina'], ['yukina']],
    ['c3_mammoth', [], []], ['c3_clear', [], []], ['c4_clear', [], []], ['c6_kanata', [], []]]) assert.deepEqual((await load(upto, guests, TRIALS)).c.guests, want, upto);
});
test('お別れの 前に 切れて 残った まま 先へ 進んだ 人は、そのまま（急に いなく ならない・お礼も 2回 もらえない）', async () => {
  for (const [upto, id, talk] of [['c3_kanatoko', 'yukina', 'c3_elder'], ['c3_clear', 'yukina', 'c3_elder'], ['c4_clear', 'sara', 'nefi'], ['c4_clear', 'sara', 'elder']]) {
    const h = await load(upto, [id], TRIALS), gold = h.c.gold;
    assert.deepEqual(h.c.guests, [id], `${upto}: 入った 時`);
    await h.talk(talk);
    assert.deepEqual([h.c.guests, h.c.gold], [[id], gold], `${upto}: ${talk} に 話した`);
  }
});
