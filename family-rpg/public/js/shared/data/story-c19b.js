// 第6部 第2章「ぬい閉じた空」第2幕「残った音」の 台本 1（物語の 係）: 0 次の 朝・1 もやの 海・まとめ ※ ネタバレ注意（docs/part6/plan-c19b.md・serifu-c19b.txt）
//   2〜4 音の 島は story-c19b-oto.js、5〜7 夕けむりの 島は -kem.js、8 柱・9 四つの 息と 夜の 声は -owari.js、より道は -yori.js、人の 一言・調べる 物は -side.js
//   story-c16bc.js の applyCh16bc から、第1幕の あとに まぜる。幕が 閉じて いる 間（open が false）は、どの 台本も [] を 返す
import { C19B_BATTLE } from '../maps/c19b-flags.js';
import { P19 } from '../maps/c19a-looks.js';
import { CAFE19 } from '../maps/c19a-people.js';
import { SEA_POS19B } from '../maps/c19b-rows.js';
import { TOWN_WAY19 } from '../maps/c19a.js';
import { GATE19, WASH19 } from '../maps/c19b-people.js';
import { C19B_OBJ as OB } from './c19b-objective.js';
import { C19B_HINT_SAY } from './boss-hints-c19b.js';
import { mergeBossHints } from './boss-hints.js';
import { otoScripts, OTO_STORY, OTO_TARGETS, OTO_TALK } from './story-c19b-oto.js';
import { kemScripts, KEM_STORY, KEM_TARGETS, KEM_TALK } from './story-c19b-kem.js';
import { owariScripts, OWARI_STORY, OWARI_TARGETS, OWARI_TALK } from './story-c19b-owari.js';
import { yoriScripts, STORY19B } from './story-c19b-yori.js';
import { sideScripts, applySide19b } from './story-c19b-side.js';
import { quiet, QUIET } from './story-c18c-kit.js';
import { S, N, SP, NO, HN, KG, SE, TW, FK, C, K, W, W1, W3, M1, M4, P1, PB, mark, hush, sfx, mv, gone, obj, DAY, NOW, sp, no, hk, man, set, tw, ku, prop, pic, c, fadeOut, fadeIn, ask, lookAll, folk, rustle, tap, cloth, T4, quietly, alone, saveNow, shotB, snd, thing19, hideN, offFamily, onFamily } from './story-c19b-kit.js';

// ───── 0-1 しわ ─────  洗濯場
const [AX, AY] = c(WASH19, 0.5, 0.84), TOWNN = ['c18c_arai_n', 'c18c_nuno_n', 'c18c_hatsuse_n'];
const shiwaScene = () => [
  fadeOut, ['guestHide', true], ['teleport', W3.town, AX + 5, AY + 0.8, 'left'], DAY, ['bgm', M4.top, { level: 0.35 }], ...hideN(TOWNN), man('arai', AX, AY, 'down'), man('nuno', AX + 1.7, AY + 0.1, 'down'), prop('hasami', 'hasami', AX + 2.1, AY + 0.2, { lift: 0.45 }), sp(AX + 3.3, AY - 0.1, 'left'), no(AX + 7.2, AY + 0.5, 'left'), lookAll(AX + 1.6, AY + 0.3, folk([AX, AY], [AX + 1.7, AY + 0.1], [AX + 5, AY + 0.8], [AX + 3.3, AY - 0.1]), 'talk'), ...shotB('shiwa', 4000), pic(), fadeIn, hush(1100), ...S(FK.arai, '見なよ。海の方を向いたまま、\nかわいてる。'), hush(500), ...S(FK.nuno, '……いっぺんに、かわいたねえ。'), ['face', 'arai', 'right'], ...S(FK.arai, 'いつもなら、三日だよ。\n三日の仕事が、無くなった！'),
  mv('arai', AX - 0.3, AY + 0.5, 1.4), ['face', 'arai', 'down'], ...[0, 1].flatMap(() => [rustle, hush(700), cloth, hush(650), cloth, hush(900)]), rustle, hush(2600), rustle, hush(900), ['face', 'nuno', 'left'], ...S(FK.nuno, 'それは。'), ['face', 'arai', 'right'], ...S(FK.arai, '見本だよ。'), hush(900),
];
// ───── 0-2 残りは、固い ─────  食堂の 前の 卓
const [EX, EY] = c(CAFE19.towa, 0.5, 0.84), TAKU = [EX - 1.1, EY + 0.1], CAFEN = ['c18c_mohei_n', 'c18c_nabe_n', 'c18c_kozue_t', 'c18c_hatome_n', 'c18c_sawara_t', 'c19a_towa_c', 'c19b_towa_0', 'c19b_towa_c', 'c19b_towa_a', 'c19a_haruka_c', 'c19b_haruka_c', 'c18d_haruka_t', 'c18d_haruka_d'];
const seeE = lookAll(EX - 1.3, EY + 0.7, folk([EX, EY], TAKU, [EX - 2.4, EY + 1.2], [EX - 3.1, EY + 2.4], [EX - 0.6, EY + 2.4]), 'talk');
const katai = () => [
  fadeOut, ...gone('arai', 'nuno', 'hasami', 'sp', 'no'), ...hideN(TOWNN, true), ['guestHide', true], ['teleport', W3.town, EX - 3.1, EY + 2.4, 'up'], ...hideN(CAFEN), man('mohei', EX - 0.4, EY - 1.8, 'down'), thing19('tk', PB.taku, TAKU[0], TAKU[1] - 0.02), thing19('dn', P19.don, TAKU[0], TAKU[1], { lift: 0.42 }), tw('_sit', EX, EY, 'left'), hk('_harisasu', EX - 2.4, EY + 1.2, 'right'), sp(EX - 0.6, EY + 2.4, 'up'), no(EX - 4.9, EY + 2.5, 'up'), seeE, fadeIn, hush(1500), hk('', EX - 2.4, EY + 1.2, 'right'), ...S(HN, '今日、行く。後の二つ。'), hush(500), tw('_hashi', EX, EY, 'left'), hush(900), ...shotB('musubu', 3000, { who: 'towa' }), pic(), ...S(TW, 'ここから先は、玉が、二つ。'), ['face', 'hk', 'down'], ...shotB('musubu', 3000, { who: 'haruka' }), pic(), ...S(TW, '残りは、固い。', '急がない事。'), hk('', EX - 2.4, EY + 1.2, 'right'), hush(700), ...S(HN, '……来ないの。'), ...S(TW, '足が、まだです。'), hush(2000), ...S(HN, '手は。'), ...S(TW, '手は、いそがしい。'), tw('_sit', EX, EY, 'left'), tap, hush(1200),
];
// ───── 0-3 多めの油 ─────  町の 入口の 灯
const [GX, GY] = c(GATE19.seto, 0.5, 0.84), [LX, LY] = c(GATE19.hi, 0.5, 0.84), GATEN = ['c19b_seto_g', 'c19b_seto_h', 'c19b_hi', 'c19b_abura', 'c18d_seto_t', 'c18c_seto_up'];
const abura = () => [
  fadeOut, ...gone('mohei', 'dn', 'tk', 'towa', 'hk', 'sp', 'no'), ...hideN(CAFEN, true), ['guestHide', true], ['teleport', W3.town, GX - 3, GY - 0.9, 'right'], ...hideN(GATEN), thing19('hi', PB.akari, LX, LY), set('_tsugu', GX, GY, 'right'), sp(GX - 5.2, GY - 0.1, 'right'), no(GX - 4.6, GY - 1.9, 'right'), hk('', GX - 1.3, GY - 1.2, 'right'), lookAll(GX - 1.2, GY - 0.3, folk([GX, GY], [LX, LY], [GX - 3, GY - 0.9], [GX - 1.3, GY - 1.2], [GX - 5.2, GY - 0.1]), 'talk'), fadeIn, hush(1200), sfx('c18c_cha'), hush(1700), sfx('c18c_cha'), hush(1400), sfx('c18c_cha'), hush(1500), cloth, hush(800), set('', GX, GY, 'right'), thing19('ab', PB.abura, LX + 1, LY + 0.02), tap, hush(1500), ...S(SE, '本日は、灯が、\nゆれるやも、しれません。'), ...S(NO, 'ゆれた事、あるのか。'), ...S(SE, 'ございません。'), hush(2500),
];
const end0 = (f) => [fadeOut, ...gone('hi', 'ab', 'seto', 'sp', 'no', 'hk'), ...hideN(GATEN, true), ['guestHide', false], ['look'], NOW, ['bgm', 'resume'], ...(f ? [...mark(K.asa), saveNow] : []), fadeIn, ...(f ? [obj()] : [])];
const start0 = (x) => (x.flag('c19_act1') && !x.flag(K.asa) ? [...shiwaScene(), ...katai(), ...abura(), ask(end0(true), end0(false))] : []);

// ───── 1-1 船着き場 ─────
const D = P1[W1.dock], [BX, BY] = [D.boat.x + 1, D.boat.y + 0.9], [KX, KY] = c(D.kuga, 0.5, 0.84), DH = ['haruka_d', 'kuga', 'fune', 'nagah'].map((k) => `c19a_${k}`).concat('c19b_haruka_d');
const ride2 = (y) => [thing19('funeb', P19.boat('down', '_b'), BX, y, { front: -1.2 }), thing19('fune', P19.boat('down', ''), BX, y)];
const deruScene = () => [
  ['bgm', M1.sea, { level: 0.25 }], fadeOut, ['guestHide', true], ['teleport', W1.dock, 13, 12.2, 'left'], ...hideN(DH), ku('_sit', KX, KY, 'right'), thing19('na', P19.nagahana, KX + 0.5, KY + 0.05, { lift: 0.45 }), thing19('fune', P19.boat('down'), BX, BY), no(11.6, 13.2, 'left'), sp(10.8, 12.5, 'down'), hk('', 14.9, 12.7, 'down'), lookAll(12, 12.3, folk([KX, KY], [11.6, 13.2], [13, 12.2], [14.9, 12.7], [BX, BY + 0.4]), 'talk'), fadeIn, hush(1500), ...S(KG, '包みは、開けてねえな。'), ...S(NO, 'けが人が、出てない。'), ...S(KG, 'そのまま、持って帰って来い。'), hush(500), ['move', 'hk', [[BX + 1.4, 13.6], [BX, BY + 0.1]], { speed: 1.7 }], ['face', 'hk', 'up'], snd('gi'), hush(900), ...S(HN, '行く。'), hush(1500), ku('', KX, KY, 'right'), ...S(KG, '行け。'),
  fadeOut, ...gone('sp', 'no', 'hk', 'fune'), ['guestHide', true], ['teleport', W1.dock, BX, BY + 0.2, 'down'], ...offFamily(BX, BY), ...ride2(BY + 0.6), hk('', BX, BY + 0.5, 'up'), sp(BX - 0.45, BY + 0.1, 'down'), no(BX + 0.45, BY + 0.1, 'down'), lookAll(BX - 1, BY - 0.6, folk([KX, KY], [BX, BY + 0.5], [BX - 0.5, BY]), 'talk'), fadeIn, hush(900),
  ...['fune', 'funeb', 'hk', 'sp', 'no'].map((k, i) => ['move', k, [[BX + [0, 0, 0, -0.45, 0.45][i], BY + [4.4, 4.4, 4.3, 3.9, 3.9][i]]], { speed: 0.9, nowait: true, keepDir: true }]), snd('kogu'), hush(1500), hk('', BX, BY + 1.9, 'down'), mv('hk', BX, BY + 4.3, 0.9, { nowait: true }), hush(700), snd('kogu'), hush(1700),
  fadeOut, ...mark(C.start), ...onFamily, ...gone('fune', 'funeb', 'hk', 'sp', 'no', 'kuga', 'na'), ['guestHide', false], ...hideN(DH, true), ['look'], ['teleport', W1.sea, P1[W1.sea].arrive.x + 0.5, P1[W1.sea].arrive.y + 0.5, 'up'], ['bgm', 'resume'], fadeIn, obj(),
];
const startEvent = (x) => (x.flag(K.asa) && !x.flag(C.start) ? deruScene() : []);

// ───── 1-2 しわ → 1-3 二本 ─────  舟の 上。せりふの 間は 舟は 止まって いる
const kururi = ['up', 'right', 'down'].flatMap((d) => [['call', (run) => { for (const m of run.everyone) m.dir = d; }], hush(260)]);
const moyaScene = () => [
  quiet(),  ...shotB('nihon', 8000), pic(), hush(700), snd('gi'), ['shake'], hush(500), ...kururi, hush(900), ...S(NO, '……今のは、見物だ。'), ...S(HN, 'こっちから、行くの。しわに。'), ...N('しわへ、まっすぐ、舟を向ける。\n横に受けると、もどされる。'),
  pic('white'), snd('kogu'), hush(1500), snd('gi'), hush(1600), snd('kogu'), hush(1200), pic(), hush(500), snd('gi'), hush(900), ...S(SP, '鐘。……笛。だれか、笑った。'), ...S(NO, '船の板が、か。'), hush(700), sfx('c19b_onaka'), hush(1900), ...S(NO, '……どこかの家が、魚を焼いてる。'), ...S(HN, '海だよ、ここ。'), ...mark(K.moya), ['look'], ['remove', QUIET], obj(),
];
const moyaEvent = (x) => (x.flag(C.start) && !x.flag(K.moya) ? moyaScene() : []);

export const C19B_ALL = (on) => ({
  c19b_start0_event: Object.assign(on(start0), { late: () => [...shiwaScene(), ...katai(), ...abura(), ...end0(false)] }), c19b_start_event: Object.assign(on(startEvent), { late: deruScene }), c19b_moya_event: Object.assign(on(moyaEvent), { late: moyaScene }),
  ...otoScripts(on), ...kemScripts(on), ...owariScripts(on), ...sideScripts(on), ...yoriScripts(on),
});
export function c19bScripts(open) {
  const on = (f) => (x) => (open ? alone(quietly(f(x))) : []), all = C19B_ALL(on);
  for (const f of Object.values(all)) if (f.late) { const l = f.late; f.late = (...a) => alone(quietly(l(...a))); }
  return all;
}
export const CH19B_STORY_SCRIPTS = ['c19b_start0_event', 'c19b_start_event', 'c19b_moya_event', ...OTO_STORY, ...KEM_STORY, ...OWARI_STORY];

// ───── 目標の 行き先・道連れの 一言 ─────
const spot = (p) => ({ map: W1.sea, x: p.x, y: p.y }), oto = spot(SEA_POS19B.oto[0]), kem = spot(SEA_POS19B.kemuri[0]);
export const CH19B_OBJECTIVE_TARGETS = {
  [OB.go]: [{ map: W3.town, npc: 'c19b_towa_0' }], [OB.asa]: [{ map: W1.dock, npc: 'c19b_haruka_d', unless: C.start }, { map: W3.town, ...TOWN_WAY19.hatch }, { map: W1.sea, x: 48, y: 20 }], [OB.moya]: [oto, kem], [OB.oto]: [oto], [OB.kemuri]: [kem], ...OTO_TARGETS, ...KEM_TARGETS, ...OWARI_TARGETS,
};
// 地図では 北西が 音の 島・北東が 夕けむりの 島（台本の 表の「右の」「左の」は 逆だったので、地図に 合わせた）
export const CH19B_OBJECTIVE_TALK = {
  [OB.go]: T4('町へは、ルーラで行ける。', '朝飯も、もらおうぜ。', '足は、よくなったでしょうか。', '洗濯物、しわしわだって。'), [OB.asa]: T4('町の下の、船着き場からだ。', '残りは、固いんだと。', 'セトさんの灯が、明るいです。', '今日も、花、差してある？'),
  [OB.moya]: T4('しわへ、まっすぐ向ける。', '横を向くと、逆もどりだ。', 'どちらからでも、いいようです。', '右と左、どっちにする？'), [OB.oto]: T4('残りは、音のする方だ。', '大声は、やめとくか。', '左の、しわだと思います。', '鐘の音、してたよね。'), [OB.kemuri]: T4('残りは、匂いのする方だ。', 'だめだ、腹がへって来た。', '右の、しわだと思います。', '今日のごはん、何かな。'),
  ...OTO_TALK, ...KEM_TALK, ...OWARI_TALK,
};
export function applyCh19b(SCRIPTS, STORY_SCRIPTS, { open = false } = {}) {
  Object.assign(SCRIPTS, c19bScripts(open)); if (open) applySide19b(SCRIPTS);
  for (const [id, f] of Object.entries(STORY19B)) Object.assign(SCRIPTS[id], { split: true, storyIf: (x) => open && f(x) }); // より道の 間だけ、みんなで
  for (const id of CH19B_STORY_SCRIPTS) { STORY_SCRIPTS.add(id); SCRIPTS[id].split = true; } // split … 家族が 分かれて 同時に 進めて よい
}
// 負けた 後の「もう一度」の 行き先（文は 戦いの 係の boss-hints-c19b.js）
mergeBossHints({}, { retry: { [C19B_BATTLE.nariyamazu]: 'c19b_nari_event', [C19B_BATTLE.kusuburi]: 'c19b_kusu_event', [C19B_BATTLE.naru]: 'c19b_x_naru' }, say: C19B_HINT_SAY });
void W; void M1;
