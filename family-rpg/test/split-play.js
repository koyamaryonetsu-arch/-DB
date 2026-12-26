// split-once・owner-sees の テストで 使う 物: 第2章の 10場面の 表・家族を 作る・線を ふむ
import { player15 } from './c15a-play.js';
import { fixedWorld } from './c9a-play.js';
import { joinParty } from './qb-helpers.js';
import { tickN } from './helpers.js';
import { C15C_LINE } from '../public/js/shared/maps/c15c-flags.js';
import { C15D_LINE } from '../public/js/shared/maps/c15d-flags.js';
import { C16A_LINE } from '../public/js/shared/maps/c16a-flags.js';
import { C16B_LINE } from '../public/js/shared/maps/c16b-flags.js';
import { C16C_LINE } from '../public/js/shared/maps/c16c-flags.js';
import { C16B_MARK } from '../public/js/shared/maps/c16b-names.js';

export const FL = [...C15C_LINE, ...C15D_LINE, 'c15b_start', 'c15b_boss', 'c15_act2', 'c15c_w9', ...[1, 2, 3, 4, 5].map((n) => `c15c_sig${n}`), 'c15c_j1', 'c15c_j5'];
export const A = [...C16A_LINE], up = (l, f) => l.slice(0, l.indexOf(f) + 1), B = (f) => [...A, ...up(C16B_LINE, f), C16B_MARK.river], C = (f) => [...A, ...up(C16C_LINE, f)], D = (...l) => [...A, ...C16B_LINE, ...C16C_LINE, C16B_MARK.river, ...l];
// [台本, 地図, 線の 上, 線の 手前, もう 立って いる しるし, 終わると 立つ しるし, 戦いの 数]
export const SCENES = [
  ['c16b_start_event', 'c16b_1', [27, 53], [27, 55], A, 'c16b_start', 0],
  ['c16b_lamp_event', 'c16b_1', [27, 40], [27, 43], B('c16b_start'), 'c16b_lamp', 0],
  ['c16b_boss_event', 'c16b_3', [21, 32], [21, 34], B('c16b_cross'), 'c16_act2', 1],
  ['c16c_start_event', 'c16c_1', [6, 14], [3, 14], A, 'c16c_start', 0],
  ['c16c_wool_event', 'c16c_1', [24, 14], [21, 14], C('c16c_start'), 'c16c_wool_met', 0],
  ['c16c_crack_event', 'c16c_2', [24, 34], [21, 34], C('c16c_slope'), 'c16c_cave', 0],
  ['c16c_boss_event', 'c16c_3', [22, 33], [22, 36], C('c16c_cave'), 'c16_act3', 1],
  ['c16d_start_event', 'c16d_1', [9, 6], [9, 4], D(), 'c16d_start', 0],
  ['c16d_meet_event', 'c16d_1', [18, 37], [18, 34], D('c16d_start'), 'c16d_meet', 0],
  ['c16d_door_event', 'c16d_4', [15, 24], [15, 28], D('c16d_start', 'c16d_meet', 'c16d_forest', 'c16d_m1', 'c16d_dark', 'c16d_heart', 'c16d_beat', 'c16d_side', 'c16d_boss', 'c16d_name'), 'c16_act4', 0],
];
export const FAR = ['c16a_valley', 36, 44];
export const ASK = /来ていない家族/;
let seed = 26000;
export async function family(n, flags, off = []) {
  const world = fixedWorld(++seed), bots = [];
  for (let i = 0; i < n; i++) {
    const { bot, c } = await player15(world, ['ソラ', 'ハナ', 'リク'][i], 'c15_act2', [...FL, ...flags]);
    for (const f of off) delete c.flags[f];
    bot.s.repelUntil = world.now() + 1e9; bots.push(bot);
  }
  for (const b of bots.slice(1)) await joinParty(world, bots[0], b);
  const fights = new Set(), set0 = world.battles.set.bind(world.battles); world.battles.set = (k, v) => { fights.add(k); return set0(k, v); };
  return { world, bots, a: bots[0], b: bots[1], r: bots[2], c: bots[0].s.char, fights };
}
export const steps = (q, from = 0) => q.msgs.slice(from).filter((m) => m.t === 'script').flatMap((m) => m.steps);
export const said = (q, re, from = 0) => steps(q, from).some((st) => re.test(st[0] === 'say' ? st[2] : st[0] === 'choice' ? st[1] : ''));
export const says = (q) => steps(q).filter((st) => st[0] === 'say').length;
export const toasts = (q, re) => q.msgs.filter((m) => m.t === 'toast' && re.test(m.text)).length;
export const bag = (q) => JSON.stringify([...(q.s.char.items || [])].map((e) => [e.id ?? e[0], e.n ?? e[1]]).sort());
export const running = (o, id) => [...o.world.runs.values()].filter((r) => r.meta.scriptId === id).length;
export const put = async (o, q, map, [x, y]) => { o.world.placeSession(q.s, map, x + 0.5, y + 0.5, 'up', true); await tickN(o.world, 1); };
export const tread = async (o, q, [x, y]) => { q.x = x + 0.5; q.y = y + 0.5; q.send({ t: 'move', x: q.x, y: q.y, dir: 'up', moving: true, seq: q.seq }); await tickN(o.world, 2); };
export const free = (o) => o.bots.every((q) => !q.s.busy && !q.s.runId);
