// 届いて いる 章（第1〜4部）: 場面の とちゅうで 切れても（すぐ もどる・3分より 長く・サーバーの 起動し直し）、かならず つづきへ 進める
//   さいごの 1つの しるしは 立ったのに「ぜんぶ すんだ」の しるしが まだ、という セーブが 止まって いた 所（1人・2人）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cutAll } from './cut-spots.js';
import { K7, GATHER, GATHER_FLAG } from '../public/js/shared/maps/earth.js';
import { C9A, C9A_PREP, C9A_LAMPS, C9A_PREP_ASK } from '../public/js/shared/maps/c9a-flags.js';
import { LAMPS9A } from '../public/js/shared/maps/c9a-field.js';
import { C11B, C11B_MAP } from '../public/js/shared/maps/c11b-flags.js';
import { TOWER3_SCENES11B } from '../public/js/shared/maps/c11b-rows.js';
import { C11D, C11D_MAP, NOTE_EIGHT } from '../public/js/shared/maps/c11d-flags.js';
import { SCENES11D, THRONE_POS11D } from '../public/js/shared/maps/c11d-rows.js';
import { IMO8, IMO8_VOICES, IMO8_STEPS, BUB8, BUB8_PARTS, BUB8_STEPS } from '../public/js/shared/maps/c8cd-side.js';
import { TURTLE8, TURTLE8_VOICES, TURTLE8_STEPS } from '../public/js/shared/maps/c8bd-side.js';
import { MARKET8, MARKET8_VOICES, MARKET8_STEPS } from '../public/js/shared/maps/c8d-side.js';
import { IMO8_PLAN, BUB8_PLAN } from '../public/js/shared/data/sidequests-c8cd.js';
import { TURTLE8_PLAN } from '../public/js/shared/data/sidequests-c8bd.js';
import { MARKET8_PLAN } from '../public/js/shared/data/sidequests-c8d.js';

const all = (h, l) => l.every((k) => h.f(k));
const gatherOf = (last) => ({
  upto: K7.castle, flags: GATHER.filter((k) => k !== last).map(GATHER_FLAG), want: [K7.gather, GATHER_FLAG(last)],
  scene: (h) => h.talk(`g_${last}`), again: async (h) => { if (!h.f(K7.gather)) await h.talk(`g_${last}`); },
  half: (h) => all(h, GATHER.map(GATHER_FLAG)) && !h.f(K7.gather),
});
const lamp = (i) => (h) => h.touch('overworld', LAMPS9A[i]);
const lampOf = (last, again) => ({
  upto: C9A.festival, flags: [C9A_PREP_ASK, C9A_PREP.flower, C9A_PREP.story, ...C9A_LAMPS.filter((k, i) => i !== last)], want: [C9A_PREP.lamp], gone: C9A_LAMPS,
  scene: lamp(last), again: async (h) => { if (!h.f(C9A_PREP.lamp)) await (all(h, C9A_LAMPS) ? again : lamp(last))(h); }, half: (h) => all(h, C9A_LAMPS) && !h.f(C9A_PREP.lamp),
});
const planOf = (upto, start, parts, plan, steps, solved, done, spot, host) => ({
  upto, flags: [start, ...parts], want: [solved, done], picks: plan.map((P) => [P.ask, P.ans]),
  scene: (h) => h.talk(spot), again: async (h) => { if (!h.f(solved)) await h.talk(spot); if (h.f(solved) && !h.f(done)) await h.talk(host); },
  half: (h) => all(h, steps) && !h.f(solved),
});
// 場面の マスを ふむ（切れたら、もう一度 同じ マスへ）
const treadOf = (upto, want, map, r, from, half) => ({
  upto, flags: [], want, half,
  scene: (h) => h.stepOn(map, r, from), again: async (h) => { if (want.some((k) => !h.f(k))) await h.stepOn(map, r, from); },
});
const MAIN = {
  '第5章: ハネノに 集まった 7人（さいごは ネフィ）': gatherOf('nefi'),
  '第5章: ハネノに 集まった 7人（さいごは ばあちゃん）': gatherOf('grandma'),
  '第9章: ちょうちん 4つめ（ちょうちんを もう一度 しらべる）': lampOf(3, lamp(0)),
  '第9章: ちょうちん 4つめ（ばあちゃんに 話す）': lampOf(1, (h) => h.talk('elder')),
  '第11章: 名前の塔の テラス（オボロの あと）': treadOf(C11B.lamp, [C11B.oboro, C11B.act2], C11B_MAP.tower3, TOWER3_SCENES11B.terrace, { x: 11, y: 6 }, (h) => h.f(C11B.oboro) && !h.f(C11B.act2)),
  '第11章: 玉座の 間（八つめの音も もらえる）': treadOf(C11D.duo, [C11D.queen, C11D.act4], C11D_MAP.throne, SCENES11D.queen, THRONE_POS11D.arrive, (h) => h.f(C11D.queen) && !h.c.keyItems.includes(NOTE_EIGHT)),
};
const SIDE = {
  '第8章: やきいも': planOf('c8_spring', IMO8.start, IMO8_VOICES, IMO8_PLAN, IMO8_STEPS, IMO8.baked, IMO8.done, 'c8cd_imo_fire', 'c8cd_imo_host'),
  '第8章: しゃぼん玉': planOf('c8_spring', BUB8.start, BUB8_PARTS, BUB8_PLAN, BUB8_STEPS, BUB8.blown, BUB8.done, 'c8cd_bub_host', 'c8cd_bub_host'),
  '第8章: ウミガメ': planOf('c8_abyss', TURTLE8.start, TURTLE8_VOICES, TURTLE8_PLAN, TURTLE8_STEPS, TURTLE8.hatch, TURTLE8.done, 'c8bd_turtle_nest', 'c8bd_turtle_host'),
  '第8章: 市場の 分銅': planOf('c8_kingdom', MARKET8.start, [MARKET8.weight, ...MARKET8_VOICES], MARKET8_PLAN, MARKET8_STEPS, MARKET8.solved, MARKET8.done, 'c8d_mk_servant', 'c8d_mk_host'),
};
for (const [name, K] of Object.entries({ ...MAIN, ...SIDE })) {
  test(`切れても 進める ${name}`, { timeout: 300000 }, async () => {
    await cutAll(K);
    await cutAll(K, { two: true, modes: ['late', 'boot'] });
    await cutAll({ ...K, half: () => true }, { two: true, who: 1, modes: ['late'] });
  });
}
