// 第6部 第1章 第4幕の 台本 6（物語の 係）: 10 うろ・11 一針・12 根の先・13 一羽・題・題の 後の 一場面 ※ ネタバレ注意（docs/part6/serifu-c18d.txt）
//   10（K.uro。しおり）→ 11（K.hari。しおり）→ 12（K.shima）→ 13 → 題 → C.act4。つづけて 流す。切れた 時: 10の 後は トワ・11の 後も トワ・12の 後は ハルカに 話すと つづき
//   ★ 10・13 は 字・案内 なし。長い 絵の 秒は render/c18d-cut-uro.js（URO18D）・c18d-cut-robo.js（ROBO18D）、曲は docs/part6/music-c18d.md と そろえる。間（hush）は けずらない
//   ★ 白い 鳥が 何を して いるか・だれの 事を 知って いるかは、書かない
import { UR } from '../maps/c18d-spots.js';
import { C18A_TRACKS } from '../maps/c18a-flags.js';
import { C18_CHAPTER_TITLE } from '../maps/c18a-flags.js';
import { HILL17D } from '../maps/c17d-names.js';
import { C18D_OBJ as OB } from './c18d-objective.js';
import { S, SP, NO, HN, KG, TW, OR, C, K, W, M, mark, hush, sfx, act, mv, gone, call, obj, toTime, DAY, NOW, sp, no, hk, tw, ku, fu, siro, prop, shot, pic, c, fadeOut, fadeIn, hideN, T4, at, lookAll, folk, light, rustle, cloth, saveNow } from './story-c18d-kit.js';

const TOWA_LOOP = 'c18c_towa', NPC = ['c18d_towa_u', 'c18d_haruka_u', 'c18d_shiro', 'c18d_fuura_t'];
const [EX, EY] = c(UR.stop), [SHX, SHY] = c(UR.shiro), [FUX, FUY] = c(UR.fuura);

// ───── 10 うろ ─────  絵 77秒。二羽の 近い 絵は、同じ 秒の 所へ はさむ（あわせて 77秒の まま）
const uroScene = () => [
  ['bgm', null], fadeOut, ['guestHide', true], ['teleport', W.top, EX, EY, 'up'], pic('dark'), fadeIn, hush(1500), ['bgm', M.top, { level: 1, phase: 0 }], pic('cut_d_uro'), hush(1200), sfx('c18d_ho'), hush(38800),
  pic('cut_d_futari', { step: 'me' }), hush(5000), pic('cut_d_futari', { step: 'oku' }), hush(3000), pic('cut_d_futari', { step: 'mawasu' }), hush(6000), pic('cut_d_uro', { from: 54 }), hush(4000), pic('cut_d_futari', { step: 'soto' }), hush(6000), pic('cut_d_uro', { from: 64 }), hush(13000),
  hush(3000), fadeOut, ...mark(K.uro), ['bgm', null], pic(), saveNow,
];

// ───── 11・12 の 形 ─────  いちばん 古い ぬい目の 所
const [OX, OY] = [UR.old.x + 1, UR.old.y + 1.9], TP = [OX, OY], HK = [OX + 1.7, OY + 0.2], NK = [OX + 3.6, OY + 0.5], ME = [OX + 2.5, OY + 1.6], SK = [OX + 4.6, OY + 1.6], KU = [OX + 6, OY + 0.2];
const seeO = (more = []) => lookAll(OX + 2.4, OY + 0.4, folk(TP, HK, NK, ME, SK, ...more), 'talk'), WHO = ['towa', 'hk', 'sp', 'no', 'fu', 'sr'];
const birds = (a = '_eda', b = '_sotosu') => [siro(a === '' ? '' : '', SHX, SHY, 'right'), fu(b, FUX, FUY, 'right')];
const stage = (art, more = []) => [['bgm', null], fadeOut, ['guestHide', true], ['teleport', W.top, ...ME, 'left'], DAY, ...hideN(NPC), ...birds(), tw(art, ...TP, 'up'), hk('', ...HK, 'left'), no(...NK, 'left'), sp(...SK, 'left'), ...more, seeO()];
const push = [['together', { kind: 'shout', label: '押さえる', auto: 8000 }], cloth, ['shake'], sfx('c18d_ho')];
const todoku = (k, sound) => [pic('cut_d_todoku', { at: k }), ...(sound ? [hush(600), sfx(sound), hush(3400)] : [hush(4000)])];
const hariScene = () => [
  ...stage(''), fadeIn, hush(1500), tw('_hizatsuki', ...TP, 'up'), rustle, hush(1900), ...S(TW, '……へたですね。'), hush(600), ...S(NO, 'だれの目だ。'), ...S(TW, '二十六の時の、わたしです。'), hush(1100), cloth, hush(4000),
  pic('cut_d_hitohari'), hush(2000), sfx('c18d_putsu'), hush(350), sfx('c18d_fue'), hush(3650), hush(500),
  // 11-2 届いた 所
  ...todoku('seto', 'c18c_cha'), ...todoku('sentaku', 'c18d_nabiku'), ...todoku('mado', 'c18a_cloth'), ...todoku('kane', 'c18d_kane'), ...todoku('umi'), ...todoku('ana'), pic(),
  // 11-3 もう 一針
  hush(1300), sfx('c18c_nui'), hush(700), sfx('rumble'), ['shake'], hush(1500), sfx('c18d_ho'), ['shake'], hush(700), ...shot('modosu', 8000), siro('_hikuku', SHX, SHY, 'right'), pic(), hush(200), ['face', 'hk', 'down'], ...S(HN, '押さえて！'), push[0], ...push.slice(1), ['move', 'hk', [[HK[0] - 0.5, HK[1] + 0.3]], { speed: 4, nowait: true }], ['move', 'sp', [[SK[0] + 0.6, SK[1] + 0.8]], { speed: 4, nowait: true }], ['move', 'no', [[NK[0] + 0.7, NK[1] - 0.8]], { speed: 4, nowait: true }], hush(1500), ['shake'], sfx('c18d_fue'), hush(900), ...push, hush(1300),
  ['look', OX + 0.8, OY], hush(1500), sfx('c18d_fue_futo'), hush(1500), rustle, hush(2100), sfx('c18c_nui'), hush(620), sfx('c18c_nui'), hush(1300), sfx('c18d_tama'), hush(900), sfx('c18d_ha'), hush(700), cloth, hush(5000),
  // 11-4
  hk('', ...HK, 'left'), no(...NK, 'left'), sp(...SK, 'left'), seeO(), ...S(NO, '……もう一針、いけないのか。'), ['face', 'towa', 'right'], ...S(TW, 'いけば、全部、出ます。', '町が、落ちます。外の海も。'), hush(1500), ['face', 'towa', 'up'], rustle, hush(1500), ...S(TW, 'ほどけません。'), hush(4000), ...S(TW, '……四十年、ためました。'), sfx('c18d_tori'), hush(5000),
  ...mark(K.hari), saveNow,
];

// ───── 12 根の先 ─────
const kuC = [OX + 6.4, OY + 3.4], SIT = '_sit', NIGIRI = [['ng0', TP[0] + 0.7, TP[1] + 0.3], ['ng1', NK[0] - 0.6, NK[1] + 0.3], ['ng2', KU[0] - 0.6, KU[1] + 0.3]];
const shimaScene = (from) => [
  ...(from ? [...stage('_hizatsuki', [siro('_hikuku', SHX, SHY, 'right')]), fadeIn, hush(1300)] : []), ku('', ...kuC, 'up'), sfx('c15c_tap'), hush(700), ['face', 'no', 'right'], ['face', 'sp', 'right'], ['face', 'hk', 'right'], mv('kuga', ...KU, 1.4), ['face', 'kuga', 'left'], seeO([KU]), ...S(NO, '……はしごか。'), ...S(KG, 'ああ。'), ...S(NO, '先に、言え。'), ['face', 'kuga', 'up'], hush(2600), rustle, hush(1200), ...S(KG, 'おれの前の、そのまた前の\n船医が、描いた。'), ...shot('e', 5000), pic(), seeO([KU]), ...S(SP, 'ここからも、出てる。鳥。'), ['face', 'kuga', 'left'], ...S(KG, '根の先にも、息の穴がある。\n小せえ穴だ。', '小せえ息なら、そこから、吐ける。'), hush(1500), ...S(KG, '……かもしれねえ。'), ...S(NO, 'かもしれない、か。'), ...S(KG, '見て来たやつが、いねえんだ。\n四十年、帆が、かぶってる。'),
  tw('_hizatsuki', ...TP, 'right'), hush(900), ...[0, 1, 2, 3].flatMap(() => [rustle, hush(500)]), ...S(TW, 'では、四つ、ほどいて来ます。'), tw('_tatenai', ...TP, 'right'), rustle, hush(3000), tw('_hizatsuki', ...TP, 'right'), hush(900), tw('_tatenai', ...TP, 'right'), rustle, hush(1700), tw('_hizatsuki', ...TP, 'right'), hush(1900),
  // 12-2 見てた
  ['face', 'hk', 'left'], ...S(HN, '三日、寝てない。'), ...S(TW, '二日です。'), ...S(HN, '三日。びんの山の灯、\n一晩中、消えなかった。'), hush(700), ...S(TW, '見ていたんですか。'), ...S(HN, '見て、'), hush(3000), ...S(HN, '…………見てた。', 'ずっと。小さい時から。'), hush(2000), ...S(HN, 'ぬい方は、知ってる。だから、\nほどき方も、分かる。', 'わたしが、ほどく。'),
  // 12-3 借り物
  hush(2000), ...S(TW, 'ゆび。まげて。'), rustle, hush(1500), ...S(TW, '……動きますね。'), rustle, hush(1700), ...S(TW, '借り物です。'), ...S(HN, '……知ってる。'), ...S(TW, '返すまで、なくさないで。'), ...S(HN, 'なくすわけ、ないでしょ。'), hk('_harisasu', ...HK, 'left'), rustle, hush(1900), hk('', ...HK, 'left'), hush(700), hk('_harisasu', ...HK, 'left'), cloth, hush(1700), hk('', ...HK, 'left'), hush(2000), ['bgm', TOWA_LOOP, { phase: 3 }],
  // 12-4 一つ 多い
  ['face', 'no', 'down'], sfx('c18d_tsutsumi'), hush(1100), ...S(NO, '昼だ。……もう、夕方だが。'), ...light('dusk'), ...NIGIRI.slice(0, 2).flatMap(([id, x, y]) => [prop(id, 'onigiri', x, y), rustle, hush(420)]), mv('no', KU[0] - 1.4, KU[1] + 0.2, 1.6), ['face', 'no', 'right'], ...S(KG, 'おれの分は、ねえだろ。'), ...S(NO, '数を、まちがえたらしい。'), prop(...NIGIRI[2].slice(0, 1), 'onigiri', ...NIGIRI[2].slice(1)), hush(2000), ...S(KG, '……そうか。'), ku('_sit', KU[0], KU[1], 'up'), ...gone('ng2'), rustle, hush(1500), mv('no', ...NK, 1.6), ['face', 'no', 'left'], tw('_hizatsuki', ...TP, 'right'), ...gone('ng0'), rustle, hush(2000), ...S(TW, '……こげていますね。'), rustle, hush(1700), ['bgm', TOWA_LOOP, { phase: 4 }], hush(900), tw('_nemuru', ...TP, 'right'), hush(4000), ...S(SP, '……トワさん？'), ['face', 'kuga', 'left'], ...S(KG, '寝たんだ。', 'けが人、なし。……起こすな。'), mv('hk', TP[0] + 1.2, TP[1] + 0.3, 0.8), ['face', 'hk', 'left'], rustle, hush(900), prop('ts', 'tsutsumi', TP[0] + 0.7, TP[1] + 0.5), cloth, hush(1300),
  ...shot('mittsu', 5000), pic(), seeO([KU]), ...S(SP, 'フウラ、立たないね。'), hush(500), ...S(NO, '笛をふけば、来るだろう。', '……今までも、ここから、\n来てたようなもんだ。'), mv('hk', HK[0] - 0.2, HK[1] - 1.6, 0.9), ['face', 'hk', 'up'], ['look', HK[0] + 1, HK[1] - 1], hush(900), rustle, hush(3000), fadeOut, hush(900),
  ...mark(K.shima), ...gone(...WHO, 'kuga', 'ng0', 'ng1', 'ng2', 'ts'), ['bgm', null],
];

// ───── 13 一羽 → 題 ─────  絵 58秒。33秒（ばちを 置いた 後）から 曲
const roboScene = (from) => [
  ...(from ? [['bgm', null], fadeOut, ['guestHide', true], ['teleport', W.top, EX, EY, 'up'], ...hideN(NPC)] : []), pic('dark'), fadeIn, hush(1500), pic('cut_d_robo'), hush(33000), ['bgm', M.end, { level: 1, phase: 0 }], hush(25000), pic('dark'), hush(2500), ['bgm', C18A_TRACKS.title], hush(1500),
  pic('title', { lines: ['第1章', C18_CHAPTER_TITLE, 'おわり'] }), hush(4600), pic('dark'), hush(4000), pic('title', { lines: ['第2章　ぬい閉じた空'] }), hush(3600), pic('dark'), hush(1700), fadeOut,
  ...mark(C.act4), toTime('morning'), ...gone(...WHO, 'kuga'), ...hideN(NPC, true), ['teleport', W.top, EX, EY - 1.5, 'up'], NOW, ['look'], ['bgm', 'resume'], pic(), saveNow, fadeIn, obj(),
];
const lastEvent = (x) => { const f = x.flag; return !f(C.iki) || f(C.act4) ? [] : [...(f(K.uro) ? [] : uroScene()), ...(f(K.hari) ? [] : hariScene()), ...(f(K.shima) ? [] : shimaScene(f(K.hari))), ...roboScene(f(K.shima))]; };

// ───── 題の 後の 一場面 ─────  丘の オルカ
const [HX, HY] = [HILL17D.stand.x - 2.5, HILL17D.stand.y + 0.6];
const orukaScene = () => [
  ['bgm', null], fadeOut, ['guestHide', true], ['teleport', HILL17D.map, HX + 1.8, HY + 1.7, 'left'], ...hideN(['c18d_orca_o', 'c18a_orca_h']), act('or', 'c18a_orca', HX, HY, 'down'), prop('nu', 'nuno', HX + 0.1, HY + 0.4), sp(HX + 2.2, HY - 0.4, 'left'), no(HX + 3.7, HY + 0.2, 'left'), lookAll(HX + 1.2, HY + 0.6, folk([HX, HY], [HX + 1.8, HY + 1.7], [HX + 2.2, HY - 0.4], [HX + 3.7, HY + 0.2]), 'talk'), fadeIn, hush(2600), ...shot('hansin', 6000), pic(), hush(500),
  ...S(OR, '草の上に、落ちとった。'), hush(4000), ...S(OR, '……折れたか、あいつの針。'), ['face', 'sp', 'down'], hush(1500), ['face', 'no', 'up'], hush(5000), ...S(OR, 'そうか。'), cloth, hush(700), ...gone('nu'), hush(2000), ['face', 'or', 'right'], ...S(OR, '替えは、あったか。'), ['face', 'no', 'left'], ...S(NO, '……あった。'), hush(900), ['face', 'or', 'down'], ...S(OR, 'なら、いい。'), hush(1500),
  fadeOut, ...mark(K.oruka), ...gone('or', 'sp', 'no', 'nu'), ...hideN(['c18d_orca_o', 'c18a_orca_h'], true), ['look'], ['bgm', 'resume'], fadeIn, obj(),
];
const orukaEvent = (x) => (x.flag(C.act4) && !x.flag(K.oruka) ? orukaScene() : []);

export const topScripts18d = (on) => ({
  c18d_uro_event: Object.assign(on(lastEvent), { late: uroScene }), c18d_hari_event: on(lastEvent), c18d_shima_event: on(lastEvent), c18d_robo_event: on(lastEvent), c18d_oruka_event: Object.assign(on(orukaEvent), { late: orukaScene }),
});
export const TOP18D_STORY = ['c18d_uro_event', 'c18d_hari_event', 'c18d_shima_event', 'c18d_robo_event', 'c18d_oruka_event'];
export const TOP18D_TARGETS = { [OB.uro]: [{ map: W.top, npc: 'c18d_towa_s', unless: K.shima }, { map: W.top, npc: 'c18d_haruka_s' }], [OB.act4]: [{ map: HILL17D.map, npc: 'c18d_orca_o', unless: K.oruka }] };
export const TOP18D_TALK = { [OB.uro]: T4('一番上まで、来た。', '……小さい声で、行こうぜ。', '急がなくて、いいと思います。', '息、しやすくなったね。'), [OB.act4]: T4('島は、四つあるそうだ。', 'まずは、寝ようぜ。おれたちも。', '絵の写しは、チズさんに。', '起こさないように、行こう。') };
void call; void SIT;
