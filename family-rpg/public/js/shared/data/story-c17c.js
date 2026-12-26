// 第5部 第3章 第3幕「名前が消える朝」（第159回 物語の 係）※ ネタバレ注意（docs/plan-part5-ch3.md・台本 docs/part5-ch3/serifu-c17cd.txt）
//   0 野営地（c17c_camp_event。立て札を よぶ）→ 1 名前を よぶ 旅（海岸・川・丘・貝・谷・二つの山。好きな 順・家族で 分かれて よい）→ のこり 2つで チズ（c17c_rest）
//   → 2 海岸の 上: 船（c17c_ship）→ 歌（c17c_song）→ つめ（c17c_claw）→ 相棒が ねむって 浮く（c17c_float）→ 3 友だちの 背中（遊びは world/qv-scenes-c17c.js）→ 題（c17_act3）
// きまり: 相棒は つれて 行かれるのでは なく「ねむって しまう」。「さようなら」「消えた」などは 書かない。だれも わるものに しない。第4幕の ひみつは においも 出さない
//   場面の 印は、いつも 1つずつ。印の あとの どこで 切れても、入口（maps/c17c.js の 線）から つづきが はじまる（点検 test/c17c-play.mjs の cuts）
import { share16 } from './story-c16b.js';
import { SPICA_NAME } from '../maps/c9a-flags.js';
import { C15A_CHIZU, C15A_ORCA } from '../maps/c15a-names.js';
import { C15C_FOLK } from '../maps/c15c-names.js';
import { C17A_MAP } from '../maps/c17a-flags.js';
import { C17B_MAP } from '../maps/c17b-flags.js';
import { KP17 } from '../maps/c17a-names.js';
import { C17C, C17C_CALLS, C17C_NEED, C17C_HOME, C17C_MAP, C17C_BATTLE, C17C_TRACKS, C17C_ACT_TITLE } from '../maps/c17c-flags.js';
import { C17C_MARK, CALL17, TRIP17, left17, CHIZU17, SHORE17, TSUMA17 } from '../maps/c17c-names.js';
import { BACK_POS17C } from '../maps/c17c-rows.js';
import { CREW } from './c15c-crew.js';
import { MONSTERS } from './monsters.js';
import { LAND, landEntry, landName } from '../land-names.js';
import { C17C_OBJ, objective17c } from './c17c-objective.js';
import { mergeBossHints } from './boss-hints.js';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const SP = SPICA_NAME, NO = 'ノクト', CZ = C15A_CHIZU, OR = C15A_ORCA, KP = KP17, TM = TSUMA17;
const { captain: { name: CA }, ukio: { name: UK }, omori: { name: OM }, reel: { name: RE } } = CREW;
const FK = (k) => C15C_FOLK[k].name;
const mark = (...f) => [['sync'], ...f.map((k) => ['flag', k]), ['sync']]; // 前の sync … そこまでの 話を 見おわってから。2つ いっしょの 印は ならべて（間で 切れない）
// 印と 品は 1つの まとまり（印の すぐ 後に 品。間に sync・文を はさまない ＝ どこで 切れても、品は ちょうど 1回）
const gain = (f, items, show = []) => [['sync'], ['flag', f], ...show, share16(items, /^c1[567]/), ...items.map(([id, n]) => ['item', id, n]), ['sync']]; // share16 … 家族で 分かれて いて、その 場に いない 人にも 同じ 時に 1回
const wonMark = (f) => [['flag', f], ['sync']]; // 戦いに 勝った すぐ 後（前に sync を おかない ＝ 直後に 切れても、戦い なおしに ならない）
const w = (ms) => ['wait', ms], hush = (ms) => ['wait', ms, true], sfx = (n) => ['sfx', n];
const act = (id, sprite, x, y, dir = 'down', o = {}) => ['actor', id, { sprite, x, y, dir, ...o }];
const bd = (x, y, dir = 'down', mood = '', o = {}) => act('bd', `c15_buddy_5${mood ? `_${mood}` : ''}`, x, y, dir, o);
const kp = (art, x, y, dir = 'down', o = {}) => act('kp', `c17x_keeper${art}`, x, y, dir, o);
const mv = (id, x, y, speed = 2.6, o = {}) => ['move', id, [o.lift === undefined ? [x, y] : [x, y, o.lift]], { speed, ...o }];
const gone = (...l) => l.map((k) => ['remove', k]);
const obj = () => ['call', async (run) => { const c = run.owner.char; await run.runSteps([['objective', objective17c((f) => !!c.flags?.[f])]]); }];
const fx = (id, x, y) => act(id, 'c17bx_none', x, y, 'down', { shadow: false });
const lead = (run) => run.owner.char.name;
const named = (f) => ['call', async (run) => { await run.runSteps(f(lead(run))); }];
const KANA = ['', '一つ', '二つ', '三つ', '四つ', '五つ', '六つ'];
const has = (run) => (f) => !!run.owner.char.flags?.[f];

export const C17C_TITLE = { chapter: '第3章　落ちてきた星', act: `第3幕　${C17C_ACT_TITLE}` };
export const CALL_WORD = '名前を、呼ぼう！'; // えらぶ 窓の 見出し（ボタンは 名前 1つだけ）
// 名前を よぶ ボタン（大きな ボタン 1つ。家族の だれでも）→ 声（1人の 時は 相棒も いっしょに）
export const callOut = (key, tail = 'ー！') => [
  ['choice', CALL_WORD, [`{n:${key}}${tail}`], [[]]],
  ['call', async (run) => { const one = run.everyone.length < 2; await run.runSteps([sfx(one ? 'c15_kyu' : 'item'), ...(one ? N(`「{n:${key}}${tail}」\n{buddy}も、「きゅ！」と呼んだ。`) : N(`「{n:${key}}${tail}」`))]); }],
];
// 魔物の こまかい 絵を 先に かいて おく（出て くる 時に まにあう ように）・場面で 役者が 出る 間 しまう 物
const ready = (...l) => l.map((k) => ['monReady', k, 1500]), READY = { camp: ready('c15a_dome', 'c15a_runner', 'c15b_ostrich'), beach: ready('c15a_twin', 'c15a_twin2'), valley1: ready('c16a_nobose'), mt: ready('c16b_dorodon', 'c16c_mofu', 'c16d_hiemoe~calm'), hill1: [['monReady', 'c15dx_king', 6000]] };
const FLOATS = ['c17c_f_pot'], HIDE = { mt: ['c16a_bather', 'c16a_bather_kid', 'c16_bath0', 'c16_bath1', 'c16_bath2', 'c16_bath3'] }; // 場面の 間 かくす 人（湯に つかる 竜は、文の 箱の うしろに すける）
// 舞台: 1度 暗く して、その 所へ（よぶ 前の 番号の 色の まま）
const DAY = ['night', 'day'], NOW = ['night']; // 朝の お話（夜に 遊んで いても 明るく）
const PAL = { camp: [4.4, 2.6], river: [-3, 1.2], mt: [3.6, -1] }; // 相棒の 立つ 所（たき火と 人に かさならない ように）
const stage = (k, look, more = []) => { const q = CALL17[k]; return [['fade', 'out'], DAY, ...READY[k] || [], ['guestHide', false], ['teleport', q.map, q.stand.x, q.stand.y, 'up'], ...[...FLOATS, ...HIDE[k] || []].map((id) => ['hideNpc', id]), bd(q.stand.x + (PAL[k]?.[0] ?? 2.6), q.stand.y + (PAL[k]?.[1] ?? 0.6), 'up'), ['look', ...look], ...more, ['fade', 'in'], w(500)]; };

// ───── 0 野営地 ─────
const C = CALL17.camp.stand, F0 = { x: 44.5, y: 41.5 };
const campScene = () => [
  ['bgm', null], ...stage('camp', [C.x + 1, C.y - 1], [kp('', C.x - 2, C.y + 0.4, 'up'), act('pt', 'c17cx_pot', F0.x + 1, F0.y, 'down', { lift: 0.4 })]), ['bgm', C17C_TRACKS.land],
  ...N('{n:camp}は、\nいつもの所にあった。', '…色だけが、なかった。'),
  ...S(SP, 'ぬり絵の、\nぬる前みたい…。'),
  ['look', C.x + 0.5, C.y - 2.4], w(500), ...N('「拠点　002」'),
  ...S(CZ, 'きょてん…！？\nち、地図は！', 'わたしの字が！\n五回も、書き直したのに！'),
  ...S(NO, '…おれは、10番のままか？'), ...S(KP, 'ノクトは、ノクトです。'), hush(700), ...S(NO, '……そうか。'),
  ...S(OR, 'おおい、手伝え！\n朝めしが、にげるぞ！'),
  ['look', F0.x + 1, F0.y], ['move', 'pt', [[F0.x + 3, F0.y - 1, 1.6], [F0.x + 7, F0.y - 3, 3]], { speed: 2.4, keepDir: true, nowait: true }], sfx('wind'), ...N('なべが、ふわふわ飛んでいく。\nスープが、後ろを付いていく。'),
  ...[['f1', 'mon:c15a_dome', -4.2, -3, 5], ['f2', 'mon:c15a_runner', -1.4, -4, 5.6], ['f3', 'mon:c15b_ostrich', 2.6, -2.6, 3.6]].map(([id, art, x, y, l]) => act(id, art, C.x + x, C.y + y, 'left', { lift: l, live: 'light', shadow: false })), ['look', C.x, C.y - 5.6], sfx('sparkle'), hush(2600),
  ...N('空に、竜たちが、ぷかぷか\n浮いている。みんな、寝ている。'),
  ...S(SP, '…みんな、いい夢の顔。'),
  ...S(KP, '船が、荷物の札を\n付けています。'), ...S(CZ, '荷物じゃ、ないです！'),
  ['look', C.x + 0.5, C.y - 2.4], ...N('スピカが、立て札をつついた。'), ...S(SP, 'ねえ、聞こえる？\n{n:camp}ってば。'),
  sfx('c15c_tap'), ...N('ぴくっ。'), hush(900), ...S(NO, '…今、動いたか？'),
  ...callOut('camp', '！'),
  sfx('c15b_rustle'), ...N('くるり。\n札が、裏返った。'), ...gone('f1', 'f2', 'f3'), ...mark(C17C_CALLS.camp), sfx('sparkle'), hush(1500),
  ['look', F0.x + 1, F0.y], ['move', 'pt', [[F0.x + 1, F0.y, 0]], { speed: 5, keepDir: true }], sfx('hit'), ...N('なべが、ことん。\nスープが、ちゃぽん。', 'おわんが、かたかたと並んだ。'),
  ...S(OR, '…よし。飯だ。'), ...S(NO, '早いな。'),
  sfx('c15_knock'), w(280), sfx('c15_knock'), ...N('とん、とん。\nたき火の木が、鳴りはじめた。'),
  ...S(CZ, '呼んだら、お返事しました！\n…名前、消えてません！'), ...S(SP, 'みんなの事も、\n呼びに行こう！'),
  ['chapter', C17C_TITLE.chapter, C17C_TITLE.act], ...gone('kp', 'bd', 'pt'), ['look'], NOW, obj(), offer(null),
];

// ───── 1 名前を よぶ 旅 ─────
// よんだ あと: 上の 帯の かわりの 1文 → （のこり 2つ なら チズ）→ 友だちが つぎの 所の 近くまで
const goTo = (k) => { const q = CALL17[k], z = q.zone; return [['fade', 'out'], ['teleport', q.map, q.stand.x, Math.min(z.y + z.h + (k === 'cave' ? -2 : 2), q.stand.y + 7), 'up'], ['look'], ['fade', 'in']]; };
const GUIDE = { beach: 'チョキとパチが、手招きしている。', river: '首長の子が、背中を向けた。', hill1: '王が、大きな手を下ろした。', cave: 'ヤドロックが、近道を知っている。', valley1: 'ノボセが、湯気で道を作った。', mt: 'モフ大王が、背中を向けた。' };
// つぎの 所へ: 友だちが 近くまで 乗せて くれる（自分で 歩いても よい）
function offer(k) {
  return ['call', async (run) => {
    const l = left17(has(run)); if (run.aborted || !l.length || has(run)(C17C.rest)) return;
    await run.runSteps([['choice', `${GUIDE[k] || '{buddy}が、背中を向けて待っている。'}\nどこへ行こう？`, [...l.map((q) => (q === 'mt' ? '二つの山' : `{n:${q}}`)), '歩いて行く'], [...l.map(goTo), []]]]);
  }];
}
// ほかの 地図で べつの 所を よんで いる 家族へ
const tell = (run, text) => { const p = run.owner; for (const s of run.world.sessions.values()) if (s !== p && s.inWorld && !run.everyone.includes(s) && (run.world.hostOf(s) || s) === p) run.world.send(s, { t: 'toast', text }); if (!run.everyone.includes(p)) run.world.send(p, { t: 'toast', text }); };
const own = (run) => has(run)(C17C_MARK.own);
const after = (k) => [obj(), ['call', async (run) => {
  const n = left17(has(run)).length, q = CALL17[k], line = `${q.inst}が、重なった！${n ? `\n（あと${KANA[n]}）` : ''}`; tell(run, `${lead17(run)}が、「${landName(q.keys[0])}」を呼んだ！`);
  await run.runSteps([sfx('sparkle'), ...N(line), ...gone('bd'), ['look'], NOW]); if (run.aborted) return;
  await run.runSteps(n && (n > CHIZU17 || own(run)) ? [offer(k)] : restScene(run));
}]];
const lead17 = (run) => run.everyone[0]?.char.name || 'だれか';
// 海岸「001」: いっぺんに 来る
const BS = CALL17.beach.stand;
const beachScene = () => [
  ...stage('beach', [BS.x - 2, BS.y - 1], [act('wv', 'c17cx_wave', BS.x - 6.4, BS.y + 0.4, 'right'), act('ck', 'mon:c15a_twin', BS.x - 1, BS.y - 2.4, 'left', { lift: 1.6, live: 'light' }), act('pc', 'mon:c15a_twin2', BS.x + 1, BS.y - 2.6, 'left', { lift: 1.2, live: 'light' })]),
  ...N('波が、持ち上がったまま止まって\nいる。ガラスの山みたいだ。'), ...S('チョキ', 'おれの方が、上だ！'), ...S('パチ', 'おれの方が、上だ！'), ...S(NO, '二ひきとも、逆さだ。'),
  ...callOut('beach'), hush(1500), sfx('c15_splash'), ['shake'], act('wv', 'c17cx_wave2', BS.x - 2, BS.y + 0.4, 'right'), ...mark(C17C_CALLS.beach), sfx('c15_splash'), ...N('ざっぱーーん！！'),
  ...gone('wv', 'ck', 'pc'), ...N('止まっていた波が、全部\nいっぺんに来た。'), ...S(CZ, '…元気な、お返事です。\nくつの、中まで。'), ...after('beach'),
];
// 川「003」: 名前が、一字ずつ 落ちて くる
const RS = CALL17.river.stand;
const riverScene = () => [
  ...stage('river', [RS.x + 1, RS.y + 1.6], [act('rv', 'c17cx_ribbon', RS.x + 2, RS.y + 4, 'down', { lift: 2.9, live: 'up:3.4', shadow: false }), act('nk', 'c17cx_neckkid', RS.x + 2.6, RS.y + 0.8, 'left')]),
  ...N('川が、空へ上っていた。\n長いリボンみたいに、ゆれている。', '魚が、頭の上を泳ぐ。首長の子が\n首を伸ばしても、水に届かない。'),
  ['call', async (run) => { if (!landEntry('river')) await run.runSteps([...S(CZ, 'ここ、まだ名前がないんです。\n…今、付けちゃいましょう！'), ['nameLand', 'river', {}]]); }],
  ...callOut('river'), hush(600),
  ['call', async (run) => { const l = [...landName('river')]; await run.runSteps([...l.flatMap((ch, i) => [act(`ch${i}`, `c17cx_drop`, RS.x - 2.4 + i * 0.9, RS.y + 4.4, 'down', { lift: 3 }), mv(`ch${i}`, RS.x - 2.4 + i * 0.9, RS.y + 4.4, 6, { lift: 0, keepDir: true }), sfx('c15_splash')]), ...N(`${l.map((ch) => `${ch}。`).join('…')}`), ...l.map((_, i) => ['remove', `ch${i}`])]); }],
  ...gone('rv'), sfx('c15_stomp'), ...mark(C17C_CALLS.river), ...N('すとん。\n川が、元の所に座った。'), sfx('c15_splash'), ...N('首長の子が、ごくごく飲んだ。\n…けぷっ。'), ...S(SP, 'いい、お返事。'), ...gone('nk'), ...after('river'),
];
// 丘「012」: 最初に 返事を するのは、だれ？
const HS = CALL17.hill1.stand;
const KG = { x: HS.x - 4.2, y: HS.y - 0.6 }; // 王（絵は render/c15d-king.js。役者の 名前は king）
const hillScene = () => [
  ...stage('hill1', [HS.x - 0.6, HS.y - 3], [fx('near17'), act('king', 'c15dx_king_shut', KG.x, KG.y, 'right', { lift: 1.6, shadow: false }), act('eg', 'c15d_egg_item', KG.x + 2.2, KG.y + 0.1, 'down', { lift: 5.4, live: 'held', shadow: false })]),
  ...N('大あごの王が、丘の上に\nぷかりと浮いている。', '卵を、大事にかかえたまま。'), ...callOut('hill1'),
  ['call', async (run) => { const l = [...landName('hill1')]; await run.runSteps([hush(500), ...N(`…${landName('hill1')}ー。\n……${l.at(-1)}ー。`)]); }], hush(700),
  sfx('c15_knock'), ...N('こつん。'), ...S(SP, '卵ちゃんが、一番だ！'), act('king', 'c15dx_king', KG.x, KG.y, 'right', { lift: 1.6, shadow: false }), ...N('王が、ぱちっと目を開けた。'),
  mv('king', KG.x, KG.y, 7, { lift: 0, keepDir: true, nowait: true }), mv('eg', KG.x + 2.2, KG.y + 0.1, 7, { lift: 3.8, keepDir: true }), sfx('c15_stomp'), ['shake'], ...mark(C17C_CALLS.hill1), ...N('ずしーーん！！', 'しりもち。卵は、ちゃんと\n両手の上。王は、遠くを見た。'),
  ...S(NO, '…転んでない、という顔だ。\n見なかった事にしてやれ。'), ...gone('king', 'eg', 'near17'), ...after('hill1'),
];
// 巻き貝「005」: 声が、ぐるぐる 上って いく
const VS = CALL17.cave.stand;
const caveScene = () => [
  ...stage('cave', [VS.x + 0.5, VS.y - 3]),
  sfx('c15b_rustle'), ['shake'], ...N('貝が、かたかたゆれている。\n飛んでいきそうに、そわそわと。'), ['shake'], ...S('ヤドロック', 'わしは、動いとらん！\n家が、勝手に動いとるんじゃ！'), ...N('貝の穴に、口を近づけて。'), ...callOut('cave'),
  ...[0, 1, 2, 3, 4].flatMap((i) => [act('li', 'c17bx_glow', VS.x + 0.5 + Math.cos(i * 2.2) * 1.6, VS.y - 1.6 - i * 0.2, 'down', { lift: 0.8 + i * 1.5, shadow: false }), sfx('c15c_tap'), hush(420)]), ...N('ぐるぐる。\n…ぐるぐる。'), hush(900), ...gone('li'), sfx('blast'), ...N('ぼおおおおっ！', 'てっぺんから、笛になって\n飛び出した。'),
  sfx('c15_stomp'), ['shake'], ...mark(C17C_CALLS.cave), ...N('どすん。'), hush(700), ...S('ヤドロック', '……。\nお前たち、くつは、ぬいだか？'), ...after('cave'),
];
// 谷「021」: 半分ずつ、もどる
const LS = CALL17.valley1.stand;
const valleyScene = () => [
  ...stage('valley1', [LS.x, LS.y - 3], [act('nb', 'monf:c16a_nobose@84', LS.x, LS.y - 5, 'down', { lift: 1, live: 'light' }), act('dk', C15C_FOLK.doko.art, LS.x - 2.6, LS.y + 0.4, 'right')]),
  ...N('夏の側も、冬の側も\n同じ、紙の色だ。'), ...callOut('valley1'), sfx('sparkle'), fx('half17', LS.x, LS.y), ...N('ぱっ。\n左だけ、夏になった。'), hush(1100),
  ...S(FK('doko'), '右の耳にも、言って！'), ...callOut('valley1'), sfx('sparkle'), ...mark(C17C_CALLS.valley1), ...N('ぱっ。\n右に、雪がふった。'), mv('nb', LS.x, LS.y - 5, 3, { lift: 0, keepDir: true }),
  ...S(SP, 'ノボセ、大丈夫だった？'), ...S('ノボセ', '…のぼー？'), ...S(NO, '浮いてた事に、\n気づいてないな。'), ...gone('nb', 'dk', 'half17'), ...after('valley1'),
];
// 二つの山「030」「031」: 片方が、もう 片方を 待つ
const MS = CALL17.mt.stand;
const mtScene = () => [
  ...stage('mt', [MS.x, MS.y - 2]), ...N('山が二つ。色も、形も\n同じに見える。'), ...S(CZ, '赤いのが、右で…。\n…あれ？　左？'),
  ['call', async (run) => {
    let one = 'mt_red'; await run.runSteps([['choice', CALL_WORD, ['{n:mt_red}ー！', '{n:mt_blue}ー！'], [[['call', () => { one = 'mt_red'; }]], [['call', () => { one = 'mt_blue'; }]]]]]); if (run.aborted) return;
    await run.runSteps([sfx('item'), ...N(`「{n:${one}}ー！」`), sfx('c15b_rustle'), ...N('ぽふん。', '…山は、となりを見て、\n待っている。'), ...callOut(one === 'mt_red' ? 'mt_blue' : 'mt_red')]);
  }],
  sfx('c15b_rustle'), ['shake'], ...mark(C17C_CALLS.mt), sfx('sparkle'), ...N('ぽふん！'), fx('bow17', MS.x, MS.y - 5), hush(1200), ...N('赤と青が、いっぺんに走って\n間に、虹が立った。'), // bow17 … 虹の 合図（場面の おわりまで。絵は 土地の 係）
  act('dr', 'monf:c16b_dorodon@84', MS.x - 9, MS.y - 0.6, 'right'), mv('dr', MS.x + 9, MS.y - 0.6, 9, { nowait: true }), act('hi', 'monf:c16d_hiemoe~calm@44', MS.x + 1, MS.y - 2.4, 'down'), act('mo', 'monf:c16c_mofu@84', MS.x - 2.6, MS.y - 1, 'down', { lift: 5 }), mv('mo', MS.x - 2.6, MS.y - 1, 8, { lift: 0, keepDir: true }), sfx('c15_stomp'), ...N('ぼふん。…もう一回、ぼふん。\nよく、はずむ。'),
  ...N('モフ大王が、ぺこりとした。\nちゃんと、こっちを向いて。'), ...S(NO, '…一ぴき、寝たままだぞ。'), ...S(SP, 'しーっ。いつもだよ。'), ...gone('dr', 'hi', 'mo', 'bow17'), ...after('mt'),
];
const SCENE = { beach: beachScene, river: riverScene, hill1: hillScene, cave: caveScene, valley1: valleyScene, mt: mtScene };
// のこり 2つ → チズが 地図から（または 全部 自分たちで）
function restScene(run) {
  const o = run.owner, busy = o.c17rest; if (busy && busy !== run.id && run.world.runs.has(busy)) return []; // 家族が べつの 所で もう 始めて いる
  const l = left17(has(run)); if (has(run)(C17C.rest) || (l.length && (l.length > CHIZU17 || own(run)))) return []; o.c17rest = run.id;
  const end = [
    ['look'], hush(500), sfx('sparkle'), ...S(NO, '…おい、海岸の上を見ろ。\nしましまのが、浮いてるぞ。'), ...mark(...l.map((k) => C17C_CALLS[k]), C17C.rest), obj(),
    ['choice', '海岸へ、行こう。', ['友達に、乗せてもらう', '歩いて行く'], [[['fade', 'out'], ['teleport', SHORE17.map, SHORE17.stand.x + 1, SHORE17.zone.y + SHORE17.zone.h + 2, 'up'], ['fade', 'in']], []]],
  ];
  if (!l.length) return [DAY, sfx('sparkle'), ...N('七つの音が、そろった。\n大地が、鼻歌を歌っている。'), ...end, NOW];
  const bare = l.includes('river') && !landEntry('river'); // 川に まだ 名前が ない 前の 版の セーブ: よぶ 前に つける
  const keys = [...l.flatMap((k) => CALL17[k].keys).filter((k) => landEntry(k) || k === 'river'), ...Object.keys(LAND).filter((k) => k !== 'buddy' && k !== 'keeper' && landEntry(k) && !Object.values(CALL17).some((q) => q.keys.includes(k)))].slice(0, 8);
  const all = [...(bare ? [...S(CZ, 'あっ、川に、まだ名前がないんです。\n…今、付けちゃいましょう！'), ['nameLand', 'river', {}]] : []), ...S(CZ, '残りは、わたしが、\n地図から呼びます。せーのっ！'), ...keys.flatMap((k) => [sfx('c15b_rustle'), ...N(`「{n:${k}}ー！」`)]), sfx('sparkle'), ...N('札が、ぱたぱたぱた、と裏返る。\n遠くで、ぽっ、ぽっ、と色がともる。'), ...S(CZ, '…はあ、はあ。\n全部、言えました！')];
  return [['choice', `あと${KANA[l.length]}。残りは…`, ['チズに、まかせる', '全部、自分たちで呼ぶ'], [[DAY, ...all, ...end, NOW], [...mark(C17C_MARK.own), ...S(CZ, '分かりました！\n行ってらっしゃい！'), obj(), offer(null)]]]];
}

// ───── 2 海岸の 上 ─────
const B = SHORE17.stand, SX = B.x - 3, SY = B.y - 0.4;
const crew = (o = {}) => [act('cp', CREW.captain.art, SX + 0.6, SY, 'right', { lift: 3.4, live: 'light', ...o }), act('uk', CREW.ukio.art, SX - 1.8, SY + 0.4, 'right', { lift: 2.4, live: 'light', ...o }), act('om', CREW.omori.art, SX + 3, SY + 0.6, 'left', { lift: 1.2, live: 'light', ...o }), act('re', CREW.reel.art, SX + 4.6, SY + 0.2, 'left', { lift: 3, live: 'light', ...o })];
const shore = (more, look = [B.x, B.y - 1.4]) => [['fade', 'out'], DAY, ['guestHide', false], ['teleport', SHORE17.map, B.x, B.y + 2, 'up'], ['hideNpc', 'c17c_ship'], bd(B.x + 3.4, B.y + 2.6, 'up'), kp('', B.x - 2.4, B.y + 2.6, 'up'), ['look', ...look], ...more, ['fade', 'in'], w(500)];
const landed = () => [act('cp', CREW.captain.art, SX + 0.6, SY, 'right'), act('uk', CREW.ukio.art, SX - 1.8, SY + 0.4, 'right'), act('om', CREW.omori.art, SX + 3, SY - 0.4, 'left'), act('re', CREW.reel.art, SX + 4.6, SY - 0.2, 'left')];
// 船長に くっつく 竜の子 3びき: [船長からの 横, 画面での 高さ]。lift は 船長と 同じ（いっしょに 下りる）
const kids = (l) => l.map(([d, up], i) => act(`k${i}`, 'c17cx_baby', SX + d, SY + 0.2, 'left', { lift: 3.4, live: `up:${up}`, shadow: false }));
const shipScene = () => [
  ['bgm', null], ...ready('c15c_ship'), ...shore([act('sh', 'monf:c15c_ship@96', SX, SY - 1.6, 'down', { lift: 5, live: 'light' }), ...crew()], [B.x - 1, B.y - 6.6]), // はじめは 船の ぜんぶが 見える 高さ（横長の 画面でも）→ つぎの せりふで みんなの 所へ
  ...N('船が、空に浮いていた。'), ['look', B.x, B.y - 3.6], ...S(UK, '船長ー。今日は、空に、\n流されてますー。'), ...S(CA, '見れば、分かるわ！\nいかりを、下ろせーっ！'), ...S(OM, '…下ろした。\nいかりも、浮いた。'),
  ...S(RE, 'そもそも、浮くと申しますのは、\nしずまない事でして…'), ...S(SP, 'オモリさんも、浮いてる！'), ...S(OM, '…生まれて、初めてだ。'), ...N('船の横に、大きな札。\n「荷物　7」'),
  ...S(CA, 'わ、わしが、荷物だと！？', 'しかも、7！\nなぜ、1番ではないのだ！'), ...S(NO, 'そこか。'),
  ...kids([[0.7, 1.95], [1.6, 0.4], [0.1, -0.2]]), ...N('船長の服とぼうしに、竜の子が\n三びき、くっついて寝ている。'), ...S(SP, '…その子たち、守ってくれてたの？'), ...S(CA, 'ちがう！　勝手に、\nくっついてきただけだ！'),
  ['call', async (run) => {
    const fall = (id, x, y) => [mv(id, x, y, 9, { lift: 0, keepDir: true }), sfx('c15_splash')], l = [
      [UK, [mv('uk', SX - 1.8, SY + 0.4, 0.7, { lift: 1.6, keepDir: true, nowait: true }), ...N('ぷかーり。…ぷかーり。\nなかなか、下りてこない。'), mv('uk', SX - 1.8, SY + 0.4, 2, { lift: 0, keepDir: true })]],
      [OM, [...fall('om', SX + 3, SY + 0.6), ['shake'], ...N('ずどん！\nだれよりも、早かった。')]], [RE, [...S(RE, 'お呼びいただき、\nまことに、そもそ…'), ...fall('re', SX + 4.6, SY + 0.2), ...N('ざぶん。')]],
    ];
    while (l.length && !run.aborted) { let i = 0; await run.runSteps([['choice', '呼んであげよう', l.map((q) => `${q[0]}！`), l.map((_, k) => [['call', () => { i = k; }]])]]); if (run.aborted) return; const [q] = l.splice(i, 1); await run.runSteps([...N(`「${q[0]}ー！」`), ...q[1]]); }
    for (let n = 0; n < 4 && !run.aborted; n++) { let i = 0; await run.runSteps([['choice', '船長を…', [`${CA}！`, `海の王者、${CA}！`], [[], [['call', () => { i = 1; }]]]]]); if (run.aborted || i) break; await run.runSteps(S(CA, 'んん？　聞こえんなあ。\n前に、何か付くだろう。')); }
  }],
  ...S(CA, 'うむ！　分かっておるで…'), sfx('wind'), ...kids([[0.6, 2.7], [1.6, 2.1], [-0.4, 2.1]]), ...N('ひゅーーん。'), ...[0.6, 1.6, -0.4].map((d, i) => mv(`k${i}`, SX + d, SY + 0.2, 10, { lift: 0, keepDir: true, nowait: true })), mv('sh', SX - 5, SY + 1, 10, { lift: 0, keepDir: true, nowait: true }), mv('cp', SX + 0.6, SY, 10, { lift: 0, keepDir: true }), sfx('c15_splash'), ['shake'], ...N('ざっぱーん！！\n船ごと、海にもどった。', '竜の子は、船長が高く\n持ち上げていて、ぬれていない。'),
  act('tk', CREW.tick.art, B.x + 6, B.y + 1, 'left'), mv('tk', B.x + 3, B.y - 0.2, 2.4), ...N('ちく、たく。ちく、たく。'), ...S(CA, '……。', 'もどせーっ！\n空に、もどせーっ！'), ...gone('k0', 'k1', 'k2', 'sh'), ...mark(C17C.ship),
];
const songScene = (cont) => [
  ...(cont ? [] : [['bgm', null], ...shore(landed())]), fx('song17', B.x, B.y), ['bgm', C17C_TRACKS.land], ...N('空から、歌が聞こえる。\n鈴のような、子守り歌だ。', '竜の子たちが、また、\nとろんとした。'), ...S(CA, 'む。…ちがうな。', 'そこは、もっと、ゆっくりだ。\nね〜むれ〜、波の〜…'), hush(700), ...S(CA, '……あっ。'),
  ['look', SX + 0.6, SY - 0.6], hush(3600), ...S(CA, '…今のは、風だ。'), ...S(OM, '毎晩、聞いてた。'), ...S(UK, 'あれがないと、\nねむれませーん。'), ...S(RE, '二番が、特に、名曲でして。'), sfx('hit'), ['shake'], ...S(CA, '知って、おったのかーっ！！'),
  ...S(KP, 'それは、船の歌です。\nどこで、覚えましたか。'), ...S(CA, '…鉄の森だ。\n葉っぱが、そう鳴っておった。', 'こわかったのでな。\n…歌いながら、にげた。'), ...S(KP, '王の卵にも、歌いましたか。'), ...S(CA, '…三番まで歌わんと、\nねむらんのだ、あやつは。'),
  mv('om', SX + 2.6, SY - 1.8, 2.4, { nowait: true }), mv('kp', SX + 2.2, SY + 1, 2.4), ['face', 'kp', 'left'], hush(700), sfx('c15b_rustle'), ...N(`${KP}は、かさを閉じた。\n深く、深く、おじぎをした。`), ...S(KP, 'ありがとう、ございました。'), act('cp', CREW.captain.art, SX + 0.6, SY, 'left'), ...N('船長は、海の方を向いた。'), hush(900), ...S(NO, '耳まで、赤いぞ。'), ...S(CA, '夕日だ！'), ...S(CZ, '空、真っ白です。'), ...gone('song17'), ...mark(C17C.song), obj(),
];
const T0 = [B.x + 0.4, B.y - 0.6], tm = (art, o = {}) => act('tm', MONSTERS[C17C_BATTLE.tsuma] ? `monf:${C17C_BATTLE.tsuma}${art}@84` : 'c17cx_claw', ...T0, 'down', o);
const clawScene = (cont) => [
  ...(cont ? [] : [['bgm', null], ...shore(landed())]), ['look', B.x, B.y - 2], tm('', { lift: 7 }), sfx('wind'), mv('tm', ...T0, 3, { lift: 0.3, keepDir: true }), ...N('空から、大きなつめが\n下りてきた。'),
  ...S(TM, 'おとどけでーす！\n荷物7番さま、いらっしゃいますか？'), ...S(CA, '…おらん！\nそんな者は、おらんぞ！'), ...S(TM, 'では、代わりに、こちらを。\n1番、2番、3番…。'), ...S(NO, '待て。増えてるぞ、荷物が。'), ...S(TM, 'お急ぎ便で、\nお空まで、おとどけします！'), ...S(CZ, '宛名が、ちがいますー！'), ...mark(C17C_MARK.seen),
];
const clawAgain = () => [['bgm', null], ...shore([...landed(), tm('')]), ...S(TM, 'さきほどは、おるすでしたので、\nもう一度、まいりました！'), ...S(NO, '律義だな。…今度は、呼ぶぞ。\n遠慮なく、大声でだ。')];
const calmScene = () => [
  ['bgm', null], ...shore([...landed(), tm('')]), ...S(TM, 'あの。みなさま、全員、\nお名前で、呼ばれています。', '…お荷物では、\nありませんでしたね？'), ...S(SP, 'うん。家族だよ。'), ...S(TM, 'たいへん、失礼しました！'), tm('~calm'), hush(900), ...S(TM, 'お急ぎの時は、呼んでください。\nツマミーアで、ございます！'),
  ...gain(C17C.claw, [['star_shard', 20], ['silver_shard', 20], ['land_shard', 22]]), obj(),
];
const fight = () => [...(MONSTERS[C17C_BATTLE.tsuma] ? [['showMon', C17C_BATTLE.tsuma]] : []), ['battle', C17C_BATTLE.tsuma], ['showMon', null], ...wonMark(C17C_MARK.won), ...calmScene()];
// 相棒が ねむって 浮く。顔の 場面: ゆっくり・気持ち よさそうに（こわい 絵に しない）
const P0 = [B.x - 1.6, B.y + 1.2];
const floatScene = () => [
  ['bgm', null], ['fade', 'out'], DAY, ['guestHide', false], ['teleport', SHORE17.map, B.x + 0.6, B.y + 2, 'left'], ['hideNpc', 'c17c_ship'], ...gone('cp', 'uk', 'om', 're', 'tk', 'tm'), kp('', B.x + 2.6, B.y + 2.4, 'left'), bd(...P0, 'right'), fx('song17', ...P0), ['bgm', C17C_TRACKS.land], ['look', P0[0] + 0.8, P0[1] - 0.6], w(400), ['fade', 'in'], hush(1700),
  sfx('c15_kyu'), bd(...P0, 'right', 'sit'), ...N('{buddy}が、大きなあくびをした。'), hush(700), bd(...P0, 'right', 'fuse'), fx('beam17', ...P0), hush(2400),
  named((n) => N(`{buddy}は、${n}を見た。\n…とろん、と目を細くした。`)), hush(900), bd(...P0, 'right', 'sleep'), hush(600), mv('bd', ...P0, 0.35, { lift: 0.5, keepDir: true }), ...N('足が、砂からはなれた。'), ['look', P0[0] + 0.8, P0[1] - 1.8], mv('bd', ...P0, 0.42, { lift: 2, keepDir: true }), hush(600),
  ['choice', '　', ['{buddy}！'], [[]]], sfx('item'), ...N('「{buddy}！」'), hush(900), sfx('c15c_tap'), fx('tail17', ...P0), ...N('ぱたん。'), hush(1500), ...gone('tail17'),
  ['choice', 'もう一度', ['{buddy}！'], [[]]], sfx('item'), ...N('「{buddy}！」'), hush(900), sfx('c15c_tap'), fx('tail17', ...P0), ...N('ぱたん。'), hush(2600),
  ...S(NO, '…おい。\n寝てるぞ、あいつ。'), ...S(SP, 'お返事は、したね。'), ...S(CZ, 'ねぼうの子、でしたもんね…。'), sfx('c15b_rustle'), kp('_fly', B.x + 2.6, B.y + 2.4, 'left'), ...N(`${KP}が、かさを、\nぽん、と開いた。`), ...S(KP, '一緒に、行きます。\n卵番ですから。', '毛布を、かけてきます。'),
  sfx('wind'), mv('kp', P0[0] + 2.2, P0[1], 1.8, { lift: 2, keepDir: true }), ['look', P0[0] + 1, P0[1] - 3.4], mv('bd', ...P0, 0.9, { lift: 8, keepDir: true, nowait: true }), mv('kp', P0[0] + 2.2, P0[1], 0.9, { lift: 8, keepDir: true }), hush(700), bd(...P0, 'right', 'sleep', { lift: 60, shadow: false }), ...gone('kp', 'beam17', 'song17', 'tail17'), ['look'], // 相棒の 役者は、しるしが 立つ まで 空の 上に のこす（けすと、ついて 来る 本物の 相棒が 出て しまう）
  ...S(NO, 'よし。起こしに行くぞ。'), ...S(SP, '朝ごはん、まだだもんね！'), ...mark(C17C.float), ...gone('bd'), obj(), ['bgm', 'resume'],
  ...S(CA, 'わしの船に乗れ！　…むっ。\nなぜ、今、海なのだ！'), sfx('c15_stomp'), ['shake'], w(500), sfx('c15_stomp'), ['shake'], ['look', SHORE17.neck.x + 1, SHORE17.neck.y + 1], ...N('ずしん。ずしん。\n首長が、頭を砂浜に下ろした。'), ['look'], NOW, ...climb(),
];
// ───── 3 友だちの 背中 ─────
function climb() { return [['choice', '首長が「乗れ」の形をしている。', ['乗る！', 'もう少し、待ってもらう'], [[['fade', 'out'], ['teleport', C17C_MAP.back, BACK_POS17C.arrive.x, BACK_POS17C.arrive.y, 'up'], ['fade', 'in']], []]]]; }
const DOWN = [['fade', 'out'], ['teleport', SHORE17.map, B.x + 1, B.y + 3, 'down'], ['fade', 'in']];
export const C17C_NEXT = { steps: () => DOWN }; // 第4幕（星の 甲板）が、題の あとへ そのまま つなぐ 所。閉じて いる 間は 海岸へ
const next17 = () => [['call', async (run) => { await run.runSteps(C17C_NEXT.steps(run)); }]];
const topScene = () => [
  ['bgm', null], ['fade', 'out'], ['teleport', C17C_MAP.back, BACK_POS17C.stand.x, BACK_POS17C.stand.y, 'up'], ['look', BACK_POS17C.stand.x + 0.5, BACK_POS17C.stand.y - 3], ['fade', 'in'], w(500), ...N('見上げると、大きな船の底。\n明かりが、だいだい色だ。'), ...S(TM, 'まもなく、星の甲板でーす！'), hush(700),
  ['chapter', C17C_TITLE.act, 'クリア！'], sfx('c15c_tap'), hush(900), ['fade', 'out'], ...mark(C17C.act3), obj(), ['look'], ['fade', 'in'], ['bgm', 'resume'], ...next17(),
];
// 走る 間の 上の 帯（world/qv-scenes-c17c.js）
export const C17C_ROAD = { neck: '首長の、長い長い首を走れ！', king: 'ぴょん！　大あごの王の、頭の上だ', doro: 'ドロドンの背中だ！　速い、速い！', mofu: 'モフ大王に、飛び込め！　…ぼふん！', high: '高い！', hand: `「お急ぎ便、まいりまーす！」　${TM}の、手の上へ！`, wave: '下で、みんなが、手をふっている' };

// 海岸の 上は、つづけて。どこで 切れても、その 先から
const shoreEvent = (x) => {
  const f = (k) => x.flag(k); if (!f(C17C.rest) || f(C17C.float)) return [];
  if (f(C17C.claw)) return floatScene(); if (f(C17C_MARK.won)) return [...calmScene(), ...floatScene()]; if (f(C17C_MARK.seen)) return [...clawAgain(), ...fight(), ...floatScene()];
  const tail = [...fight(), ...floatScene()]; if (f(C17C.song)) return [...clawScene(false), ...tail]; if (f(C17C.ship)) return [...songScene(false), ...clawScene(true), ...tail];
  return [...shipScene(), ...songScene(true), ...clawScene(true), ...tail];
};
export function c17cScripts(open) {
  const on = (f) => (x) => (open ? f(x) : []), hint = (...l) => on(() => N(...l));
  const visit = Object.fromEntries(Object.entries(SCENE).map(([k, f]) => [`c17c_${k}_event`, on((x) => (x.flag(C17C.start) && !x.flag(C17C.rest) && !x.flag(C17C_CALLS[k]) ? f(x) : []))]));
  return {
    c17c_camp_event: on((x) => (x.flag(C17C_NEED) && !x.flag(C17C.start) ? campScene() : [])), ...visit,
    c17c_rest_event: on((x) => { const n = left17(x.flag).length; return !x.flag(C17C.start) || x.flag(C17C.rest) || (n && (n > CHIZU17 || x.flag(C17C_MARK.own))) ? [] : [['call', async (run) => { await run.runSteps(restScene(run)); }]]; }),
    c17c_ship_event: on(shoreEvent),
    c17c_climb_event: on((x) => (x.flag(C17C.float) && !x.flag(C17C.act3) ? climb() : [])),
    c17c_down_event: on((x) => (x.flag(C17C.float) ? [['choice', '砂浜へ、下りる？', ['まだ、いる', '下りる'], [[], DOWN]]] : [])),
    c17c_top_event: on((x) => (x.flag(C17C.float) && !x.flag(C17C.act3) ? topScene() : [])),
    c17c_end_event: on((x) => (x.flag(C17C.act3) ? next17() : [])), // 第3幕の 印の すぐ 後で 切れた 人: 背中の 上から つづきへ
    c17c_guide: on((x) => (x.flag(C17C.start) && !x.flag(C17C.rest) ? [...S(CZ, '次は、どこを呼びましょう！'), offer(null)] : [])),
    c17c_x_ship: hint('船が、空に浮いている。\n横に、大きな札が見える。'), c17c_x_wood: hint('まきが、ふわふわ。\n一本つかんで、ぶら下がってみた。'), c17c_x_stone: hint('つつくと、くるりと回った。'), c17c_x_dino: hint('いい顔で、寝ている。\n足をくすぐると、少しだけ笑った。'),
    c17c_x_cap: on(() => S(CA, 'ええい、歌の話はするな！\n…四番も、あるのだがな。')), c17c_x_uki: on(() => S(UK, '海に、もどりましたー。\nちょっと、さみしいですー。')), c17c_x_omo: on(() => S(OM, '…やっぱり、下が、落ち着く。')), c17c_x_ree: on(() => S(RE, '浮いております間、わたくし、\n二時間しか、話せませんでした。')),
    c17c_x_tik: hint('ちく、たく。…おなかの時計が、\n子守り歌に、合わせている。'), c17c_x_tsuma: on(() => S(TM, 'お急ぎの時は、呼んでください。\nお名前で、おうかがいします！')), c17c_x_horn: hint('三本角が、しゃがんで待っている。\n代わりに、乗せてくれるらしい。'),
  };
}
export const CH17C_STORY_SCRIPTS = ['c17c_camp_event', ...TRIP17.map((k) => `c17c_${k}_event`), 'c17c_rest_event', 'c17c_ship_event', 'c17c_climb_event', 'c17c_down_event', 'c17c_top_event', 'c17c_end_event', 'c17c_guide'];

// 人の ひとこと。pale … 番号の 間（はじまる 前〜7つ よぶ まで）・away … 相棒が いない 間。前からの 用事が ある 時は、つづけて そのまま
export const C17C_AFTER = {
  c15a_board: { need: C17C_NEED, until: C17C.start, say: () => N('「拠点　002」。字が、きれい\nすぎて、落ち着かない。') },
  c15a_chizu: { need: C17C.start, until: C17C.rest, say: () => [], goto: 'c17c_guide' },
  c15a_orca: { need: C17C.float, until: C17C_HOME, say: () => S(OR, '起こしに行くんだろ。\n…めし時までには、帰ってこいよ。') },
  c16a_doko: { need: C17C.float, until: C17C_HOME, say: () => S(FK('doko'), 'お空へ、太鼓で呼んでる！\nしっぽが動いたの、見えたもん！') },
  c15c_v_oodon: { need: C17C_NEED, until: C17C_HOME, say: (x) => (x.flag(C17C.float) ? S(FK('oodon'), '声は、高い所まで届く。\nわしは、よく知っておる。') : S(FK('oodon'), '番号？　知らんなあ！\n朝から、名前を呼ぶのに忙しい！')) },
  c15c_v_keeper: { need: C17C_NEED, until: C17C_HOME, say: (x) => (x.flag(C17C.float) ? S(FK('keeper'), 'よくねむる子は、よく育つの。\n起きたら、また大きくなってるわ。') : S(FK('keeper'), '竜の子たちはね、浮かないように、\n一ぴきずつ、だっこしてるの。')) },
  c15d_x_king: { need: C17C.float, until: C17C_HOME, say: () => N('王が、空を見上げている。\n卵も、空の方へ、ころんと向いた。') },
};
// 白い 空の あと、鉄の 森から 野営地へ（相棒に 乗る）。場面は 歩いて 着いた 時と 同じ 台本で 始める（家族を 呼ぶ・リーダーを 待つ・二重に 始めない。world/scripts.js の run.next）
const backAsk = (stay = []) => [['choice', '{buddy}が、背中を向けて待っている。', ['{n:camp}へ、もどろう', '少し、見て回る'], [[['call', (run) => { run.next = 'c17c_camp_event'; }]], stay]]];
const waits17 = (x) => x.flag(C17C_NEED) && !x.flag(C17C.start) && x.here?.s.map === C17A_MAP.iron;
const list = (f, x) => (typeof f === 'function' ? f(x) || [] : f || []);
const plain = (l) => l.length <= 1 && l.every((st) => st[0] === 'call');
const wrap = (prev, a, SCRIPTS) => (x) => {
  if (!x.flag(a.need) || x.flag(a.until)) return list(prev, x);
  if (a.goto) { const l = list(SCRIPTS[a.goto], x); if (l.length) return l; }
  const l = list(prev, x); return l.some((st) => !['say', 'sfx', 'wait'].includes(st[0])) && !plain(l) ? [...a.say(x), ...l] : a.say(x);
};

const at = (map, p) => ({ map, x: p.x, y: p.y }), spot = (k) => ({ ...at(CALL17[k].map, CALL17[k].stand), unless: C17C_CALLS[k] }), trip = TRIP17.filter((k) => k !== 'hill1').map(spot), chizu = { map: CALL17.camp.map, npc: 'c15a_chizu', need: TRIP17.filter((k) => CALL17[k].map === CALL17.camp.map).map((k) => C17C_CALLS[k]), unless: C17C.rest }; // チズ … 海岸で よぶ 所が なくなってから（赤い しるしを ふやさない）
export const CH17C_OBJECTIVE_TARGETS = {
  // 鉄の森では、野営地まで 乗せて くれる 相棒（卵番の となり）。庭・ゆりかごの 間は 外への 出口（ルーラでも 帰れる 所なので、書かないと しるしが 出ない）
  [C17C_OBJ.go]: [at(CALL17.camp.map, CALL17.camp.stand), { map: C17A_MAP.iron, npc: 'c17b_keeper3', tip: '{n:keeper}に話すと、{n:camp}へもどれる。' }, { map: C17B_MAP.cradle, x: 32, y: 102, via: true }, { map: C17B_MAP.garden, x: 24, y: 49, via: true }], ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [C17C_OBJ[`call${n}`], [...trip, spot('hill1'), chizu]])),
  [C17C_OBJ.all]: [at(CALL17.camp.map, CALL17.camp.stand)], [C17C_OBJ.rest]: [at(SHORE17.map, B)], [C17C_OBJ.song]: [at(SHORE17.map, B)], [C17C_OBJ.float]: [{ map: SHORE17.map, npc: 'c17c_neck', need: C17C.float }, { ...at(SHORE17.map, B), unless: C17C.float }, at(C17C_MAP.back, BACK_POS17C.stand)],
};
const T4 = (self, bold, kind, kid) => ({ self, bold, kind, kid }), callTalk = T4('好きな所から、回っていいよ。', 'でっかい声なら、だれにも負けないぜ！', '手分けをするのも、いいですね。', 'もしもーし、って、いうの！');
export const CH17C_OBJECTIVE_TALK = {
  [C17C_OBJ.go]: T4('空が白い。いったん、帰ろう。', '腹がへった！　まずは、朝めしだ！', 'みんなの様子を、見に行きましょう。', 'おうち、かえろ。おなかすいた。'), ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [C17C_OBJ[`call${n}`], callTalk])), [C17C_OBJ.all]: callTalk,
  [C17C_OBJ.rest]: T4('海岸の空に、見た事のある船だ。', 'あの船長、今度は空か！', '助けて、あげましょうか。', 'おふね、ふわふわ！'), [C17C_OBJ.song]: T4('つままれた人の、名前を呼ぼう。', 'おれは、荷物じゃないぜ！', 'とても、丁寧な方なんですが…。', 'わたし、にもつ、ちがうよー！'),
  [C17C_OBJ.float]: T4('友達の背中から、船へ登れる。', 'ねぼすけめ、待ってろよ！', 'ぐっすり、でしたね。', '{buddy}、あさだよー！'), [C17C_OBJ.act3]: T4('船は、もう目の前だ。', 'ねぼすけめ、待ってろよ！', 'もうすぐ、会えますよ。', '{buddy}、あさだよー！'),
};
export function applyCh17c(SCRIPTS, STORY_SCRIPTS, { open = false, next = null } = {}) {
  Object.assign(SCRIPTS, c17cScripts(open));
  for (const id of CH17C_STORY_SCRIPTS) { STORY_SCRIPTS.add(id); SCRIPTS[id].split = true; } // split … 家族が 分かれて 同時に 進めて よい（印は リーダーの 冒険に つく）
  SCRIPTS.c17c_rest_event.late = () => [DAY, sfx('sparkle'), ...N('七つの音が、そろった。\n大地が、鼻歌を歌っている。'), hush(500), ...S(NO, '…おい、海岸の上を見ろ。\nしましまのが、浮いてるぞ。')]; // 見ないで 終わった リーダーが、後で 見る 形（world/owner-sees.js）
  SCRIPTS.c17c_ship_event.late = () => [...shipScene(), ...songScene(true), ...clawScene(true), ...calmScene(), ...floatScene()];
  if (!open) return;
  for (const [id, a] of Object.entries(C17C_AFTER)) { const prev = SCRIPTS[id], f = wrap(prev, a, SCRIPTS); if (prev?.split) f.split = true; if (prev?.storyIf) f.storyIf = prev.storyIf; if (prev?.was17) f.was17 = prev.was17; SCRIPTS[id] = f; }
  // 第2幕の 白い 空の あと: 相棒が 野営地まで 乗せて くれる（歩いて 帰っても よい）
  if (next) next.steps = () => backAsk();
  // 「見て回る」の あとも、鉄の 森の 卵番・となりの 相棒に 話せば、何度でも 同じ 窓が 出る（野営地の 場面を 見る まで）
  for (const [id, f] of [['c17b_x_keeper', (l) => [...l, ...backAsk()]], ['c15a_buddy', (l) => backAsk(l)]]) { const prev = SCRIPTS[id]; SCRIPTS[id] = Object.assign((x) => { const l = list(prev, x); return waits17(x) ? f(l) : l; }, prev); }
}
mergeBossHints({}, { retry: { [C17C_BATTLE.tsuma]: 'c17c_ship_event' }, who: { [C17C_BATTLE.tsuma]: NO } }); // ヒントの 3つの 文は 戦いの 係（data/boss-hints-c17c.js）
