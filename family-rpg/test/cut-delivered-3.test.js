// 届いて いる 章（第8〜11章）: 場面の とちゅうで 切れても、かならず つづきへ 進める（test/cut-delivered.test.js の つづき）
//   第9章の 屋敷の 門・歌の ボタン・ひびきの とびら／第10章の くぼ地の 台／第8章の 千年前の 手紙の お礼
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cutAll, Hand } from './cut-spots.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { GATHER, GATHER_FLAG, K7 } from '../public/js/shared/maps/earth.js';
import { questMarks } from '../public/js/shared/data/quest-targets.js';
import { C9A, C9A_LAMPS, C9A_PREP_ASK } from '../public/js/shared/maps/c9a-flags.js';
import { C9B, C9B_PILLARS } from '../public/js/shared/maps/c9b-flags.js';
import { C9C } from '../public/js/shared/maps/c9c-flags.js';
import { C9C_BUTTON_FLAGS } from '../public/js/shared/maps/c9c.js';
import { C9D, C9D_ECHO } from '../public/js/shared/maps/c9d-flags.js';
import { SHORE_STONES9D, SHORE_DOOR9D } from '../public/js/shared/maps/c9d-rows.js';
import { C10A, C10A_RED, C10A_GREEN, C10A_PED } from '../public/js/shared/maps/c10a-flags.js';
import { PED_RE10A, PED_FA10A } from '../public/js/shared/maps/c10a-rows.js';
import { C10B, C10B_BLUE, C10B_WHITE, C10B_PED } from '../public/js/shared/maps/c10b-flags.js';
import { PED_SO10B, PED_LA10B } from '../public/js/shared/maps/c10b-rows.js';
import { C11A, C11A_LIGHTS, C11A_ISLE_CONS } from '../public/js/shared/maps/c11a-flags.js';
import { TOP } from '../public/js/shared/maps/castle-top.js';
import { ORN } from '../public/js/shared/maps/ch6c-side.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { dragonRest } from '../public/js/shared/data/story-ch3.js';
import { scriptCtx } from '../public/js/shared/world/scripts.js';
import { tickN } from './helpers.js';

const all = (h, l) => l.every((k) => h.f(k));
const spot = (list, id) => { for (const k of Object.keys(MAPS)) { const a = MAPS[k][list]?.find((q) => q.script === id); if (a) return [k, a]; } return []; };
const touch = (id) => (h) => h.touch(...spot('actions', id));
// 1つめの しるし one は 立ったのに、want の さいごが まだ
const caseOf = (upto, flags, one, want, scene, again, more = {}) => ({
  upto, flags, want: [...one, ...want], scene, again: (h) => (all(h, one) ? again : scene)(h), half: (h) => all(h, one) && !all(h, want), ...more,
});
const village = (h) => { const [m, t] = spot('triggers', 'c9b_village_in'); return h.stepOn(m, t, { x: t.x + Math.floor(t.w / 2) - 1, y: t.y + Math.floor(t.h / 2) }); };
const gate = (again) => caseOf('c9_under', [C9B_PILLARS[4], C9B_PILLARS[5]], [C9B.village], [C9B.gate], village, again);
const sun = C9C_BUTTON_FLAGS.find((f) => /sun/.test(f));
const song = (again) => ({ ...caseOf('c9_p4', C9C_BUTTON_FLAGS.filter((f) => f !== sun), [], [C9C.song], touch('c9c_btn_sun'), again), gone: C9C_BUTTON_FLAGS, half: (h) => all(h, C9C_BUTTON_FLAGS), again: (h) => (all(h, C9C_BUTTON_FLAGS) ? again : touch('c9c_btn_sun'))(h) });
const [L, R] = SHORE_STONES9D, shore = spot('actions', 'c9d_door')[0];
const door = (again) => caseOf('c9_song1', ['c9d_seen_door'], [C9D_ECHO[0]], [C9D.door], async (h) => { await h.touch(shore, L); await h.touch(shore, R); }, again);
const peds = (upto, notes, flags, ids, end, again) => {
  const put = (i) => async (h) => await h.talk(`c9c_ped${ids[i] + 1}`) || h.talk(`${flags[i]}_on`); // 台は 置く 前と 後で べつの 人（NPC）
  return { upto, flags: [...notes, flags[0]], want: [end], gone: flags, scene: put(1), again: (h) => put(all(h, flags) ? again : 1)(h), half: (h) => all(h, flags) && !h.f(end) };
};
const letter = (ch, upto) => { // 3通めの 手紙（とびらの 言葉）
  const found = `c${ch}_l3_found`, wait = `${found}_wait`, box = touch(`c${ch}_box_now`);
  return { upto, flags: [`c${ch}_l3_start`, `c${ch}_l3_bury`], want: [found], gone: [wait], done: (h) => !h.f(wait), scene: box, again: box, half: (h) => h.f(wait) };
};
// 星座の 島: 2つめの 星座が できた（線を ぜんぶ 光らせた 時と 同じ しるし）→ 明かり（3つめの 島なら けもの）
const isle = (n, more, lit) => {
  const [a, b] = C11A_ISLE_CONS[n], map = `c11a_isle${n}`, con = MAPS[map].c11aCons.find((C) => C.id === b), light = C11A_LIGHTS[n - 1];
  const done = async (h) => {
    await h.near(map, MAPS[map].actions.find((q) => q.script === `c11a_light${n}`).x, MAPS[map].actions.find((q) => q.script === `c11a_light${n}`).y);
    (h.world.c11aDone ||= []).push({ sid: h.bot.s.id, con, map });
    await tickN(h.world, 3);
    await h.quiet();
  };
  return { upto: C11A.perch, flags: [a], want: [b, light], scene: done, again: (h) => (!h.f(b) ? done : h.f(light) && lit ? lit : touch(`c11a_light${n}`))(h), half: (h) => h.f(b) && !h.f(light), ...more };
};
const beastArea = (h) => { const t = MAPS.c11a_isle3.triggers.find((q) => q.script === 'c11a_beast_event'); return h.stepOn('c11a_isle3', t, { x: t.x + 2, y: t.y + t.h }); }; // 明かりの そばを 歩く
const beastLeft = { flags: [...C11A_ISLE_CONS[1], ...C11A_ISLE_CONS[2], ...C11A_LIGHTS.slice(0, 2), C11A_ISLE_CONS[3][0]], want: [C11A_ISLE_CONS[3][1], ...C11A_LIGHTS, C11A.beast], fight: [] };
const seaGate = (h) => { const [m, t] = spot('triggers', 'c11a_pirate_event'); return h.stepOn(m, t, { x: t.x + Math.floor(t.w / 2), y: t.y + t.h }); };
// 時の砂時計の かざり（12こ目）を、第2部の あとで 拾った 人（トキネは もう いない）
const orn = {
  upto: 'c8_solitus', flags: [ORN.start, ORN.half, ...Array.from({ length: 11 }, (_, i) => ORN.got(i + 1))], want: [ORN.got(12), ORN.done],
  scene: (h) => h.talk('orn_12'), again: async (h) => { if (!await h.talk('orn_12')) await h.talk('c8r_statue_kai'); }, half: (h) => h.f(ORN.got(12)) && !h.f(ORN.done),
};
export const CASES = {
  '第6章: 第2部の あとの 砂時計の かざり': orn,
  '第8章: 月の王宮の 手紙の お礼': letter('8a', 'c8_deep'),
  '第8章: 海底神殿の 手紙の お礼': letter('8b', 'c8_depth'),
  '第8章: 空中要塞の 手紙の お礼': letter('8c', 'c8_engine'),
  '第9章: 屋敷の 門（村長に 話す）': gate((h) => h.talk('c9b_chief')),
  '同じ所・第9章: 屋敷の 門（門を しらべる）': gate(touch('c9b_gate')),
  '第9章: 歌の ボタン 4つめ（どの ボタンでも）': song(touch('c9c_btn_moon')),
  '第9章: ひびきの とびら（石を もう一度）': door((h) => h.touch(shore, L)),
  '同じ所・第9章: ひびきの とびら（とびらを しらべる）': door((h) => h.touch(shore, SHORE_DOOR9D)),
  '第10章: くぼ地の 赤と 緑の 台': peds('c10_start', [C10A_RED.note, C10A_GREEN.note], [C10A_PED.re, C10A_PED.fa], [PED_RE10A, PED_FA10A], C10A.act1, 0),
  '第10章: くぼ地の 青と 白の 台': peds('c10b_start', [C10B_BLUE.note, C10B_WHITE.note], [C10B_PED.so, C10B_PED.la], [PED_SO10B, PED_LA10B], C10B.act2, 1),
  '第11章: 星座の 島の 明かり': isle(1),
  '第11章: 3つめの 島の 明かりと 星座の けもの': isle(3, beastLeft, beastArea),
  '第11章: 海ぞくの あとの 星座の 門': { upto: C11A.beast, flags: C11A_LIGHTS, want: [C11A.pirate, C11A.act1], fight: [], scene: seaGate, again: seaGate, half: (h) => h.f(C11A.pirate) && !h.f(C11A.act1) },
};
// お金と 使う 品の お礼: しるしと いっしょに わたす（文字は あと）。切れても なくならず、2回 もらえない
const thanks = (upto, flag, goods, scene, flags = []) => ({ upto, flags, want: [flag], fight: goods, scene, again: scene, half: (h) => h.f(flag) });
const room = (id) => (h) => { const [m, t] = spot('triggers', id); return h.stepOn(m, t, { x: t.x + Math.floor(t.w / 2), y: t.y + t.h }); };
Object.assign(CASES, {
  '第3章: 湯守りの おばばの お礼': thanks('c3_onsen', 'c3_flare', ['seed_hp'], (h) => h.talk('flame_knight')),
  '第4章: アミの お礼': thanks('c4_well', 'c4_ami', ['star_shard'], (h) => h.talk('ami_well')),
  '第4章: 村長の お礼': thanks('c4_canal', 'c4_scorpion', ['magic_water'], (h) => h.talk('armor_scorpion')),
  '第5章: エンディングの お礼': thanks(TOP.solitus, TOP.clear, ['star_shard', 'gold'], (h) => h.talk('sorane'), ['c5_end_a', 'c5_end_b']),
});
for (const [name, K] of Object.entries(CASES)) {
  test(`切れても 進める ${name}`, { timeout: 300000 }, async () => {
    if (name.startsWith('同じ所')) return void await cutAll(K, { modes: ['late'] }); // つづきの 始め方だけが ちがう
    await cutAll(K, { modes: ['late', 'boot'] });
    await cutAll(K, { two: true, modes: ['late'] });
    await cutAll({ ...K, half: () => true }, { two: true, who: 1, modes: ['late'] });
  });
}

test('第6章: かざりの お礼が まだの 時、手伝いの 人が 先に トキネに 話しても、お礼は リーダーに 残る', async () => {
  const h = new Hand({ upto: 'c6_kanata', flags: [ORN.start, ...Array.from({ length: 6 }, (_, i) => ORN.got(i + 1))], want: [] }, 17400);
  await h.start(true);
  const n = (i) => (h.world.data.characters[h.ids[i]].items.find((e) => e.id === 'c6s_orn_brooch')?.n || 0);
  const steps = (s, o) => JSON.stringify(SCRIPTS.c6_tokine(scriptCtx(s, o, h.world)));
  assert.ok(!steps(h.bots[1].s, h.bot.s).includes('c6s_orn_brooch'), '手伝いの 人には 出ない');
  assert.deepEqual([n(0), n(1), h.f(ORN.half)], [0, 0, false]);
  await h.talk('tokine_c6');
  assert.deepEqual([n(0), h.f(ORN.half)], [1, true]);
});
test('第3章: 竜が 目ざめた あとで 切れた 人が 村の ハクゲンに 話すと、頂上へ もどってから つづく', async () => {
  const h = new Hand({ upto: 'c3_dragon', flags: [], guests: ['yukina'], want: [] }, 17400);
  await h.start(false);
  const st = dragonRest(scriptCtx(h.bot.s, h.bot.s, h.world), false);
  assert.ok(st.findIndex((q) => q[0] === 'teleport' && q[1] === 'peak_top') < st.findIndex((q) => /氷がくだけちり/.test(q[2] || '')));
  assert.ok(st.findIndex((q) => q[0] === 'teleport' && q[1] === 'peak_top') >= 0);
});

test('第9章: 夜より 先へ 進んだ 人は、ちょうちんの しるしが 残って いても 目標が もどらない', async () => {
  const h = new Hand({ upto: C9A.night, flags: [C9A_PREP_ASK, ...C9A_LAMPS], want: [] }, 17400);
  await h.start(false);
  const obj = h.c.objective;
  const [m, a] = spot('actions', 'c9a_lamp1');
  await h.touch(m, a);
  assert.equal(h.c.objective, obj);
});
test('第5章: ハネノの 7人と 話し終えて 切れた 人にも、広場に 地図の しるしが 出る', async () => {
  const h = new Hand({ upto: K7.castle, flags: GATHER.map(GATHER_FLAG), want: [] }, 17400);
  await h.start(false);
  assert.equal(questMarks(h.c, 'hanono').filter((q) => q.kind === 'main').length, GATHER.length);
});
