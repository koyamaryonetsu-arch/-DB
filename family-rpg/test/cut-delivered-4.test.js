// 届いて いる 章（第4〜8章）の 幕の さいごの ボスと、時のはざまの 星の レバー: 場面の どこで 切れても、つづきへ 進める（test/cut-delivered.test.js の つづき）
//   1人（3分より 長く たってから・サーバーを 起動し直してから）と、2人（先頭が 切れる）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cutAll } from './cut-spots.js';
import { MAPS, condOk } from '../public/js/shared/maps/index.js';
import { STORY_STEPS } from '../public/js/shared/data/story.js';
import { advanceClock } from '../public/js/shared/world/clock.js';
import { STAR_ANSWER8R } from '../public/js/shared/data/story-c8r.js';
import { C7, WIN7 } from '../public/js/shared/maps/c7-flags.js';
import { C7S, WIN7S } from '../public/js/shared/maps/c7s-flags.js';
import { C7I, WIN7I, DRAGON7I } from '../public/js/shared/maps/c7i-flags.js';
import { C8, WIN8, KING8 } from '../public/js/shared/maps/c8a-flags.js';
import { C8B, WIN8B, CALM8B } from '../public/js/shared/maps/c8b-flags.js';
import { C8C, WIN8C, CALM8C } from '../public/js/shared/maps/c8c-flags.js';
import { C8R, WING_MARK, GATE_DUE8R, WIN_GATE8R, CORE8R, WIN_SOL8R, SEAL8R, STAR8R } from '../public/js/shared/maps/c8r-flags.js';

// その 台本の 所で、今 出て いる 所へ 行く（人なら 話す・場面が 始まる 所なら ふむ・物なら しらべる）
async function go(h, id) {
  const has = h.world.hasFlagFn(h.bot.s);
  for (const [map, m] of Object.entries(MAPS)) {
    const n = m.npcs?.find((q) => q.script === id && condOk(q.show, has));
    if (n) return h.talk(n.id);
    const t = m.triggers?.find((q) => q.script === id && condOk(q.show, has));
    if (t) { const y = t.y + (t.h || 1) - 1; return h.stepOn(map, { x: t.x, y, w: t.w }, { x: t.x + Math.floor((t.w || 1) / 2), y: y + 1 }); } // 南の はしから 入る
    const a = m.actions?.find((q) => q.script === id && condOk(q.show, has));
    if (a) return h.touch(map, a);
  }
  assert.fail(`${id} の 所が 出て いない`);
}
const before = (f) => STORY_STEPS[STORY_STEPS.indexOf(f) - 1];
// boss … 戦いの 台本 / rest … [しるし, その しるしが まだの 時に 行く 所]（じゅんばんに）/ guest … いっしょに いる 人（さいごに はなれる）
const ending = (end, boss, rest, more = {}) => ({
  upto: before(end), flags: [], want: [...rest.map(([f]) => f), end].filter((f, i, l) => l.indexOf(f) === i), fight: [],
  scene: (h) => go(h, boss),
  again: (h) => go(h, rest.find(([f]) => !h.f(f))?.[1] || boss),
  half: (h) => h.f(rest[0][0]) && !h.f(end),
  ...(more.guests ? { done: (h) => !h.c.guests.includes(more.guests[0]) } : {}), ...more,
});
// 王の間の とびらは、夜に 月の鏡で 開く
const court = async (h) => { advanceClock(h.world, h.bot.s, 'night'); await go(h, 'c4_court_door'); };
const zaid = { ...ending('c4_letter', 'c4_court_door', [['c4_zaid', 'c4_court_door'], ['c4_letter', 'c4_nefi']], { upto: 'c4_mirror' }), scene: court, again: (h) => (h.f('c4_zaid') ? go(h, 'c4_nefi') : court(h)) };
// つばさの 試練 → 時の広間の 門番（1つめの しるし）
const wing = (w) => ending(C8R.wings1, `c8r_trial_${w}`, [[WING_MARK[w], `c8r_trial_${w}`], [C8R.wings1, 'c8r_gate_event']], { upto: C8R.hall });
// 星の レバー: 4つめ（赤）を 引いた すぐ あとに 切れても、どの レバーからでも つづく
const STARS = STAR_ANSWER8R.map(STAR8R), red = `c8r_lever_${STAR_ANSWER8R.at(-1)}`;
const lever = (k) => ({
  upto: C8R.hall, flags: STARS.slice(0, -1), want: [...STARS, WING_MARK.iron, GATE_DUE8R], scene: (h) => go(h, red),
  again: (h) => go(h, h.f(STARS.at(-1)) ? `c8r_lever_${k}` : red), half: (h) => h.f(STARS.at(-1)) && !h.f(WING_MARK.iron),
});
export const CASES = {
  '第4章: 王の間の ザイード': zaid,
  '第6章: 番人ギアドン': ending('c6_flow', 'c6_gear_event', [['c6_gear', 'c6_gear_event'], ['c6_flow', 'elder']], { upto: 'c6_ruin' }),
  '第6章: かねつきの カリヨン': ending('c6_heart', 'c6_carillon_event', [['c6_bell', 'c6_carillon_event'], ['c6_heart', 'c6_tbell']], { upto: 'c6_tower' }),
  '第5章: 大地の神殿の ノクト': ending('c5_castle', 'c5_nocto1_event', [['c5_nocto1', 'c5_nocto1_event'], ['c5_castle', 'c5_e_altar']], { upto: 'c5_pipi_save' }),
  '第6章: ふりこの魔女ペンデュラ': ending('c6_end_p', 'c6_pendula_event', [['c6_pendula', 'c6_pendula_event'], ['c6_end_p', 'c6_oriha']], { upto: 'c6_bird' }),
  '第6章: 影の時計師ゼンマイ': ending('c6_tzseen', 'c6_zenmai_event', [['c6_zenmai', 'c6_zenmai_event'], ['c6_tzseen', 'c6_tzhall']], { upto: 'c6_heart' }),
  '第7章: 緑の水の神殿': ending(C7.karim, 'c7_boss_event', [[WIN7, 'c7_boss_event'], [C7.karim, 'c7_tboss_after']], { guests: ['karim'] }),
  '第7章: 灯台': ending(C7S.kai, 'c7s_boss_event', [[WIN7S, 'c7s_boss_event'], [C7S.kai, 'c7s_lboss_after']], { guests: ['kai'] }),
  '第7章: 氷の城': ending(C7I.clear, 'c7i_boss_event', [[WIN7I, 'c7i_boss_event'], [DRAGON7I, 'c7i_cboss_after'], [C7I.clear, 'c7i_elder']]),
  '第8章: 月の王宮': ending(C8.jafar, 'c8a_boss_event', [[WIN8, 'c8a_boss_event'], [KING8, 'c8a_boss_after'], [C8.jafar, 'c7_king']], { guests: ['karim'] }),
  '第8章: 海底神殿': ending(C8B.hades, 'c8b_boss_event', [[WIN8B, 'c8b_boss_event'], [CALM8B, 'c8b_boss_after'], [C8B.hades, 'c7s_elder']], { guests: ['kai8'] }),
  '第8章: 空中要塞': ending(C8C.bowser, 'c8c_boss_event', [[WIN8C, 'c8c_boss_event'], [CALM8C, 'c8c_boss_after'], [C8C.bowser, 'c8c_minamo_wait']], { guests: ['rion8'] }),
  '第8章: 月のつばさの 試練と 門': wing('moon'),
  '第8章: くろがねのつばさの 星の レバー（1つめの レバーから つづき）': lever(1),
  '第8章: くろがねのつばさの 星の レバー（4つめの レバーから つづき）': lever(0),
  '第8章: 氷のつばさの 試練と 門': wing('ice'),
  '第8章: 時の門番': ending(C8R.gatekeeper, 'c8r_gate_event', [[C8R.wings4, 'c8r_gate_event'], [WIN_GATE8R, 'c8r_gate_final'], [C8R.gatekeeper, 'c8r_gate_after']], { upto: C8R.wings3, flags: [...Object.values(WING_MARK), GATE_DUE8R] }),
  '第8章: ソリトゥスと 第2部の おわり': ending(C8R.solitus, 'c8r_final_event', [[WIN_SOL8R, 'c8r_final_event'], [SEAL8R, 'c8r_final_after'], [C8R.solitus, 'c8r_final_after']], { flags: [CORE8R] }),
};
for (const [name, K] of Object.entries(CASES)) {
  test(`切れても 進める ${name}`, { timeout: 600000 }, async () => {
    await cutAll(K, { modes: ['late', 'boot'] });
    await cutAll(K, { two: true, modes: ['late'] });
  });
}
