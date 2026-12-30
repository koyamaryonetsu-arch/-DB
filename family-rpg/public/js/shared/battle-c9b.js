// 第3部 第1章 第2幕「鉱山の底の先」の 戦いの しかけ（battle-c9a.js から 短い よびだしで よぶ。ほかの たたかいは かわらない）
// docs/plan-part3.md の 10-3
//
// ・スピカの「てらす」（TERU）… リーダーが c9_act1 を 持って いて、てらすが 役に 立つ 戦い（teruNeeded）だけで 出る
//   だれでも えらべる（その 人の 番を 使う）。スピカの ほのかな光（みんなが 1回ずつ 動いた ＝ 1つの 番）ごとに 1つ たまり、max（4）で 使える
//   使うと lit（3）回の 番の 間 明るい: 大王の まっ暗でも 見て いる 皿が 見える・暗い 所の 魔物の「見えにくい」（c9b.hide）が 消える
//   オートでは 使わない（noAuto）。知って いる 人（シミュレーター）は まっ暗の 時に 使う
// ・幕の ボス「デデドン大王」（monsters-c9b.js の c9b.kind 'king'）… ごちそうを 先に 取り上げる
//   watch 回 動く ごとに 皿を 1つ じっと 見る（m9k_watch。前ぶれ）→ 次の 番で 食べる（m9k_eat）。にく … 攻撃が 強く なる・ケーキ … 回復・
//   からいスープ … 次の 番に 全体へ 炎（m9k_soup）。食べる 前に その 皿を こわすと 食べられず 1回 しょんぼり（m9k_sulk）
//   こわした（食べた）皿は back 回 動くと もどる。HPが 半分を 切ると 明かりを 食べて まっ暗（m9k_light）… 見て いる 皿が 出ない
//   大ジャンプ（jump 回 動く ごとに m9k_jumpup → 次に m9k_jump。身を 守ると guardCut ばい）
//   はこ（c9_box1〜3）1つに つき、はじめの 皿が 1つ へる（late 回 動くと 持って くる）
//   たおれない: HPが 1 に なると、おなかを 鳴らして すわりこむ（勝ち。b.killed に 入れて 経験値・落とし物は ふつう）
// ・自動の 仲間（酒場の 人）は、見えて いる 皿を 3回に 1回 ねらう（AUTO_DISH_EVERY。家族の キャラの「オート」と 魔物の 仲間は ねらわない）
import { MONSTERS } from './data/monsters.js';
import { ABILITIES } from './data/abilities.js';
import { TERU } from './data/abilities-c9b.js';
import { C9B_DEDEDON, C9B_DISH_IDS, DISH_NAME } from './data/monsters-c9b.js';
import { C9B_ACT1, C9B_BOXES } from './maps/c9b-flags.js';
import { canUse } from './ai.js';
// 第101回 R1班: 人数で 合わせる 数の えらび方（solo → bare → few）は 第1章 みんなで 同じ
import { pickPeople } from './battle-c9a.js';
// 第3部 第1章 第3幕: ナゾカケ・ヒックリカエール2号（battle-c9c.js）
import { setupC9c, c9cTurnStart, c9cEffect, c9cDamage, c9cKill, c9cPlan, c9cPub, c9cBusy, c9cTell } from './battle-c9c.js';
// 第3部 第1章 第4幕: あそびたい魔人 ムウ・スピカの 星のうた（battle-c9d.js）
import { c9dTele, setupC9d, addSong, c9dGlow, c9dTurnStart, c9dEffect, c9dDamage, c9dKill, c9dPlan, c9dPub, c9dBusy } from './battle-c9d.js';
// 第3部 第2章 第1幕: スピカの ごほうび・ドクター・タマゴン・カビだんしゃく モルド（battle-c10a.js）
import { setupC10a, c10Conf, c10TeruMax, c10aTurnStart, c10aEffect, c10aDamage, c10aPlan, c10aPub, c10aBusy, c10aTell, someoneChooses } from './battle-c10a.js';
// 第3部 第2章 第2幕: スピカの ごほうび・サー・ゲッコー・かいとう シロフクロウ（battle-c10b.js）
import { setupC10b, c10bConf, c10TeruFull, c10bTurnStart, c10bEffect, c10bDamage, c10bKill, c10bPlan, c10bPub, c10bBusy, c10bTell } from './battle-c10b.js';
// 第3部 第2章 第3幕: スピカの ごほうび・たいさムスカリ・アルゴル（battle-c10c.js）
import { setupC10c, c10cConf, c10TeruLit, c10cTurnStart, c10cEffect, c10cDamage, c10cPlan, c10cPub, c10cBusy, c10cTell } from './battle-c10c.js';
// 第3部 第2章 第4幕: スピカの ごほうび・ちからの 水・音を鳴らす・門の 番人・ミラーレ（battle-c10d.js）
import { setupC10d, c10dConf, c10dTurnStart, c10dEffect, c10dDamage, c10dPlan, c10dPub, c10dBusy, c10dTell } from './battle-c10d.js';
// 第3部 第3章 第1幕: スピカの ごほうび（ながれ星）・星座のけもの・いかり船長・時計を投げる（battle-c11a.js）
import { setupC11a, setStarDamage, c11aTurnStart, c11aEffect, c11aDamage, c11aPlan, c11aPub, c11aBusy, c11aTell } from './battle-c11a.js';
// 第3部 第3章 第2幕: スピカの ごほうび（名前をよぶ声）・ランプの番人・月のむかえ オボロ・よびかける（battle-c11b.js）
import { setupC11b, c11bTurnStart, c11bEffect, c11bDamage, c11bPlan, c11bPub, c11bBusy, c11bTell } from './battle-c11b.js';
// 第3部 第3章 第3幕: スピカの ごほうび（ふたりの光）・バラバラン3号・近衛の隊長エース・アルゴルにたのむ（battle-c11c.js）
import { setupC11c, c11cTurnStart, c11cEffect, c11cDamage, c11cPlan, c11cPub, c11cBusy, c11cTell } from './battle-c11c.js';
// 第3部 第3章 第4幕: スピカの さいごの ごほうび（八つの音のうた）・鏡と月の使い・かがやきの女王ポラリス・手をつなぐ・八つの音（battle-c11d.js）
import { setupC11d, c11dTurnStart, c11dEffect, c11dDamage, c11dPlan, c11dPub, c11dBusy, c11dTell } from './battle-c11d.js';
// 第4部 第1章 第1幕: ポケット団（名のり）・ポケット団と 大ダコ（足を たおすと 本体が 弱る）（battle-c12a.js）
import { setupC12a, c12aTurnStart, c12aEffect, c12aDamage, c12aPlan, c12aPub, c12aBusy, c12aTell } from './battle-c12a.js';
// 第4部 第1章 第2幕: ヌルリと ニュルリ（1ぴき だけ たおすと おこる）・海の魔女ウズーラ（声を うばう・貝の首かざり・大きく なる）（battle-c12b.js）
import { setupC12b, c12bTurnStart, c12bEffect, c12bDamage, c12bPlan, c12bPub, c12bBusy, c12bTell } from './battle-c12b.js';
// 第4部 第1章 第3幕: バブルボーイ（あわで つつむ・あわを こわすと 出られる）・ワイダムマシン（ボディの 色で 弱点が かわる）（battle-c12c.js）
import { setupC12c, c12cTurnStart, c12cEffect, c12cDamage, c12cPlan, c12cPub, c12cBusy, c12cTell } from './battle-c12c.js';
// 第4部 第1章 第4幕: ポケット団 ふたたび（ロボを こわすと 3人が 出て くる）・水のみ竜 ガブリュウ（水を 飲む 前ぶれ・止める・ねむる）（battle-c12d.js）
import { setupC12d, c12dTurnStart, c12dEffect, c12dDamage, c12dPlan, c12dPub, c12dBusy, c12dTell } from './battle-c12d.js';
// 第4部 第2章 第1幕: つまみぐい 3きょうだい（パンを 食べる 前ぶれ・止める）・みどりの グリンチョ（ごちそうを 投げる 前ぶれ・身を 守る・すわりこむ）（battle-c13a.js）
import { setupC13a, c13aTurnStart, c13aEffect, c13aDamage, c13aPlan, c13aPub, c13aBusy, c13aTell } from './battle-c13a.js';
// 第4部 第2章 第2幕: 城の門番 フランケボルト（かみなりを ためる 前ぶれ・雷で しびれる）・夜の伯爵 ドラキュロン（こうもりの むれ・まとめて たおす・顔を かくす）（battle-c13b.js）
import { setupC13b, c13bTurnStart, c13bEffect, c13bDamage, c13bPlan, c13bPub, c13bBusy, c13bTell } from './battle-c13b.js';
// 第4部 第2章 第3幕: 空とぶ猿の兵たち（つかんで 運ぶ 前ぶれ・つかんだ さるを ねらう）・西の魔女 ウエスティア（ほうきを 回す 前ぶれ・風で 弱まる・金のくつ・ほうきが おれる）（battle-c13c.js）
import { setupC13c, c13cTurnStart, c13cEffect, c13cDamage, c13cPlan, c13cPub, c13cBusy, c13cTell } from './battle-c13c.js';
// 第4部 第2章 第4幕: ポケット団 さいごの 挑戦（4つの 国の 道具の 前ぶれ・道具を 持った 人を ねらう）・ほしがりの影（しるしに 手を のばす 前ぶれ・攻撃を 集めて 取りもどす・湖へ にげる）（battle-c13d.js）
import { setupC13d, c13dTurnStart, c13dEffect, c13dDamage, c13dPlan, c13dPub, c13dBusy, c13dTell } from './battle-c13d.js';
// 第4部 第3章 第1幕: ガブロク（笛の 音に 耳を すませる 前ぶれ・音を 消す 技）・フエフキン（曲を 吹く 前ぶれ・行進・子守歌・踊り）
import { setupC14a, c14aTurnStart, c14aEffect, c14aDamage, c14aPlan, c14aPub, c14aBusy, c14aTell } from './battle-c14a.js';
// 第4部 第3章 第2幕: 金の卵の大ガチョウ・ドン・ガリガン（battle-c14b.js）
import { setupC14b, c14bTurnStart, c14bEffect, c14bDamage, c14bPlan, c14bPub, c14bTell } from './battle-c14b.js';
// 第4部 第3章 第3幕: ほしがり 4たい（battle-c14c.js）
import { setupC14c, c14cTurnStart, c14cEffect, c14cDamage, c14cPlan, c14cPub, c14cTell } from './battle-c14c.js';
// 第4部 第3章 第4幕: 大きなほしがり（battle-c14d.js）
import { setupC14d, c14dTurnStart, c14dEffect, c14dDamage, c14dPlan, c14dPub, c14dTell } from './battle-c14d.js';
// 第5部 第1章 第1幕: 大ガニの チョキと パチ・大ヤドカリの ヤドロック（battle-c15a.js）
import { setupC15a, c15aTurnStart, c15aEffect, c15aDamage, c15aPlan, c15aPub, c15aTell } from './battle-c15a.js';
// 第5部 第1章 第2幕: 風切りのオオツバサ・草山のドスン（battle-c15b.js）
import { setupC15b, c15bTurnStart, c15bEffect, c15bDamage, c15bPlan, c15bPub, c15bTell } from './battle-c15b.js';
// 第5部 第1章 第3幕: オオツバサ・船長と 大だる船（battle-c15c.js）
import { setupC15c, c15cTurnStart, c15cEffect, c15cDamage, c15cPlan, c15cPub, c15cTell } from './battle-c15c.js';
// 第5部 第1章 第4幕: カゲバシリの長・大あごの王（battle-c15d.js）
import { setupC15d, c15dTurnStart, c15dEffect, c15dDamage, c15dPlan, c15dPub, c15dTell } from './battle-c15d.js';
// 第5部 第2章 第1幕: ノボセ（battle-c16a.js）
import { setupC16a, c16aTurnStart, c16aEffect, c16aDamage, c16aPlan, c16aPub, c16aTell } from './battle-c16a.js';
// 第5部 第2章 第2幕・第3幕: ドロドン・モフ大王（battle-c16bc.js）
import { setupC16bc, c16bcTurnStart, c16bcEffect, c16bcDamage, c16bcPlan, c16bcPub, c16bcTell } from './battle-c16bc.js';
// 第4幕: ヒエモエ（battle-c16d.js）・相棒が いっしょに 戦う（battle-pal16.js）
import { setupC16d, c16dTurnStart, c16dEffect, c16dDamage, c16dPlan, c16dPub, c16dTell } from './battle-c16d.js';
import { setupC17, c17TurnStart, c17Effect, c17Damage, c17Plan, c17Pub, c17Tell } from './battle-c17.js'; // 第3章
import { setupC18, c18TurnStart, c18Effect, c18Damage, c18Plan, c18Pub, c18Tell } from './battle-c18.js'; // 第6部
import { setupPal16, pal16Damage, pal16Pub } from './battle-pal16.js';

export { TERU };
export const WATCH = 'm9k_watch';
export const EAT = 'm9k_eat';
export const SULK = 'm9k_sulk';
export const LIGHT = 'm9k_light';
export const JUMPUP = 'm9k_jumpup';
export const JUMP = 'm9k_jump';
export const SOUP = 'm9k_soup';
export const TERU_MAX = 4;
export const TERU_LIT = 3;
export const AUTO_DISH_EVERY = 3;

const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || {} : a?.effect || {});
const post = (ev) => (ev.postLines = ev.postLines || []);
const confOf = (m) => MONSTERS[m?.species]?.c9b || null;

// 人数（家族の キャラ ＝ kind 'player' の 数。1〜5。battle-c9a.js の peopleOf と おなじ。ただし 魔物の 仲間も 数える）
// 大王は 魔物の 仲間も 半人ぶんに 数える（魔物の 仲間は かたくて 強い ので、酒場の 人と おなじ 表に すると 全員 自動でも 勝って しまう）
export function kingPeople(b) {
  if (b?.c9kPeople) return b.c9kPeople;
  const al = b?.allies || [];
  const p = al.filter((a) => a.kind === 'player').length;
  const n = p ? Math.floor(p + al.filter((a) => a.kind === 'monster').length * 0.5) : 0;
  return Math.max(1, Math.min(5, n || 4));
}
// 仲間なしの ひとり（戦う 人が 1人だけ）は c9b.solo の 数を 先に 見る（人数の 表 few は 家族の キャラの 数。1人 ＋ 自動の 仲間と 分ける）
//   第101回 R1班: 仲間なしの 2人・3人は c9b.bare を few より 先に（battle-c9a.js の pickPeople）
export function kingConf(m, b = null) {
  const c = confOf(m) || {};
  const pick = pickPeople(c, b, kingPeople);
  // 魔物の 仲間 1体ごとに 大王を 少し 強く（monK。魔物の 仲間は かたい）
  const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
  return {
    watch: pick('watch', c.watch ?? 3), back: c.back ?? 3, late: c.late ?? 6, jump: pick('jump', c.jump ?? 5),
    jumpMult: c.jumpMult ?? 1.7, guardCut: c.guardCut ?? 0.6, meat: { up: 1.2, max: 3, ...(c.meat || {}) }, cake: c.cake ?? 0.1,
    dark: c.dark ?? true, lit: c.lit ?? TERU_LIT, dish: pick('dish', 1), wait: pick('wait', 0), hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons),
  };
}
export const kingOf = (b) => (b.c9king ? b.get(b.c9king.id) : null);
export const dishesOf = (b) => b.enemies.filter((e) => e.c9d);
export const aliveDishes = (b) => dishesOf(b).filter((e) => e.alive);
export const teruOf = (b) => b.c9sp?.teru || null;
export const litNow = (b) => (teruOf(b)?.lit || 0) > 0;
export const teruReady = (b) => { const t = teruOf(b); return !!t && t.charge >= t.max; };
// 見て いる 皿が 見えるか（まっ暗で なければ・てらして いれば）
export function kingVisible(b) {
  const k = kingOf(b)?.c9k;
  return !!k && (!k.dark || litNow(b));
}
// 暗い 所の 魔物の「見えにくい」（こちらの 物理の 攻撃が 外れやすい ばい）。てらして いる 間は 0
export function c9bEva(b, c, t) {
  if (c?.side !== 'ally' || t?.side !== 'enemy') return 0;
  const h = MONSTERS[t.species]?.c9b?.hide || 0;
  return h && !litNow(b) ? h : 0;
}

// ───────────── はじめ（battle-c9a.js の setupC9a から）─────────────
// かえす 値: スピカを 出すか（大王の 戦い・リーダーが c9_act1）
export function setupC9b(b, lines) {
  let teru = false;
  try {
    teru = !!b.hooks?.leaderFlag?.(C9B_ACT1);
  } catch { /* */ }
  for (const e of b.enemies) {
    // がめんへ 出す ときに 戦いを 見る（pub は 戦いを 知らない。JSON に 出ない ように 見えない 形で）
    if (confOf(e)) Object.defineProperty(e, '_b9', { value: b, enumerable: false, configurable: true, writable: true });
    if (confOf(e)?.kind === 'king') {
      setupKing(b, e, lines);
      teru = true;
    }
  }
  // 第3部 第1章 第3幕: ナゾカケ・ヒックリカエール2号（スピカは かならず 出る。battle-c9c.js）
  if (setupC9c(b, lines)) teru = true;
  // 第3部 第1章 第4幕: 魔人ムウ（スピカは かならず 出る）・星のうた（リーダーが c9_song1。battle-c9d.js）
  if (setupC9d(b, lines)) teru = true;
  // 第3部 第2章 第1幕: 2人の 中ボス（スピカは かならず 出る）・スピカの ごほうび（battle-c10a.js）
  if (setupC10a(b, lines)) teru = true;
  // 第3部 第2章 第2幕: 2人の 中ボス（スピカは かならず 出る）・スピカの ごほうび（battle-c10b.js）
  if (setupC10b(b, lines)) teru = true;
  // 第3部 第2章 第3幕: たいさ・アルゴル（スピカは かならず 出る）・スピカの ごほうび（battle-c10c.js）
  if (setupC10c(b, lines)) teru = true;
  // 第3部 第2章 第4幕: 門の 番人・ミラーレ（スピカは かならず 出る）・スピカの ごほうび・ちからの 水（battle-c10d.js）
  if (setupC10d(b, lines)) teru = true;
  // 第3部 第3章 第1幕: 星座のけもの・いかり船長（スピカは かならず 出る）・スピカの ごほうび（battle-c11a.js）
  if (setupC11a(b, lines)) teru = true;
  // 第3部 第3章 第2幕: ランプの番人・月のむかえ オボロ（スピカは かならず 出る）・スピカの ごほうび（battle-c11b.js）
  if (setupC11b(b, lines)) teru = true;
  // 第3部 第3章 第3幕: バラバラン3号・近衛の隊長エース（スピカは かならず 出る）・スピカの ごほうび（battle-c11c.js）
  if (setupC11c(b, lines)) teru = true;
  // 第3部 第3章 第4幕: 鏡と月の使い・かがやきの女王ポラリス（スピカは かならず 出る）・スピカの ごほうび（battle-c11d.js）
  if (setupC11d(b, lines)) teru = true;
  // 第4部 第1章 第1幕: ポケット団・ポケット団と 大ダコ（スピカは かならず 出る。battle-c12a.js）
  if (setupC12a(b, lines)) teru = true;
  // 第4部 第1章 第2幕: ヌルリと ニュルリ・海の魔女ウズーラ（スピカは かならず 出る。battle-c12b.js）
  if (setupC12b(b, lines)) teru = true;
  // 第4部 第1章 第3幕: バブルボーイ・ワイダムマシン（スピカは かならず 出る。battle-c12c.js）
  if (setupC12c(b, lines)) teru = true;
  // 第4部 第1章 第4幕: ポケット団の ロボ・ガブリュウ（スピカは かならず 出る。battle-c12d.js）
  if (setupC12d(b, lines)) teru = true;
  // 第4部 第2章 第1幕: つまみぐい 3きょうだい・グリンチョ（スピカは かならず 出る。battle-c13a.js）
  if (setupC13a(b, lines)) teru = true;
  // 第4部 第2章 第2幕: フランケボルト・ドラキュロン（スピカは かならず 出る。battle-c13b.js）
  if (setupC13b(b, lines)) teru = true;
  // 第4部 第2章 第3幕: 猿の兵たち・ウエスティア（スピカは かならず 出る。battle-c13c.js）
  if (setupC13c(b, lines)) teru = true;
  // 第4部 第2章 第4幕: ポケット団・ほしがりの影（スピカは かならず 出る。battle-c13d.js）
  if (setupC13d(b, lines)) teru = true;
  // 第4部 第3章 第1幕: ガブロク・フエフキン（スピカは かならず 出る。battle-c14a.js）
  if (setupC14a(b, lines)) teru = true;
  // 第4部 第3章 第2幕（スピカは かならず 出る。battle-c14b.js）
  if (setupC14b(b, lines)) teru = true;
  // 第4部 第3章 第3幕（battle-c14c.js）
  if (setupC14c(b, lines)) teru = true;
  // 第4部 第3章 第4幕（battle-c14d.js）
  if (setupC14d(b, lines)) teru = true;
  // 第5部 第1章 第1幕（battle-c15a.js）
  if (setupC15a(b, lines)) teru = true;
  // 第5部 第1章 第2幕（battle-c15b.js）
  if (setupC15b(b, lines)) teru = true;
  // 第5部 第1章 第3幕（battle-c15c.js）
  if (setupC15c(b, lines)) teru = true;
  // 第5部 第1章 第4幕（battle-c15d.js）
  if (setupC15d(b, lines)) teru = true;
  // 第5部 第2章 第1幕（battle-c16a.js）
  if (setupC16a(b, lines)) teru = true;
  // 第2幕・第3幕（battle-c16bc.js）
  if (setupC16bc(b, lines)) teru = true;
  // 第4幕（battle-c16d.js・battle-pal16.js）
  if (setupC16d(b, lines)) teru = true;
  if (setupC17(b, lines)) teru = true; // 第3章（battle-c17.js）
  if (setupC18(b, lines)) teru = true; // 第6部（battle-c18.js）
  setupPal16(b, lines);
  b.c9teruOn = teru;
  return teru;
}
// この 敵に てらすが 効くか（見えにくい 魔物・てらすで かわる しくみ。表の 数で 外して ある しくみ … 第110回 M班 … は 数えない）
function teruFor(b, e) {
  const m = MONSTERS[e.species] || {};
  if (m.c9b?.hide || m.c14d) return true;
  if (m.c9b?.kind === 'king') return kingConf(e, b).dark;
  if (m.c10?.kind === 'mold') { const cf = c10Conf(e.species, b); return cf.wall < 1 || cf.mist.on; }
  if (m.c10b?.kind === 'owl') return !c10bConf(e.species, b).seeAll;
  if (m.c10c?.kind === 'algol') return c10cConf(e.species, b).veil.k < 1;
  if (m.c10d?.kind === 'mirror') return c10dConf(e.species, b).copy.at > 0;
  return m.c10c?.kind === 'colonel' || m.c11c?.kind === 'ace' || m.c11d?.kind === 'queen' || m.c14c?.kind === 'dark';
}
export const teruNeeded = (b) => b.enemies.some((e) => teruFor(b, e));
// スピカが 入った あと（てらすの たまりぐあい。役に 立つ 戦いだけ。何回 よんでも おなじ。シミュレーター・テストからも よぶ）
export function addTeru(b) {
  const s = b.c9sp;
  // 第3部 第1章 第4幕: 星のうた（battle-c9d.js）
  if (s && b.c9songOn) addSong(b);
  if (!s || s.teru || !teruNeeded(b)) return s?.teru || null;
  // 第3部 第2章 第1幕: 緑の 音の ごほうび … 3回で たまる（battle-c10a.js）
  // 第3部 第2章 第2幕: 白の 音の ごほうび … はじめから たまって いる（battle-c10b.js）
  const max = c10TeruMax(b, TERU_MAX);
  s.teru = { charge: c10TeruFull(b) ? max : 0, max, lit: 0, uses: 0 };
  for (const a of b.allies) if (!a.abilities.includes(TERU)) a.abilities = [TERU, ...a.abilities];
  return s.teru;
}
export function teruPub(b) {
  const t = teruOf(b);
  return t ? { charge: t.charge, max: t.max, lit: t.lit } : null;
}

function setupKing(b, m, lines) {
  const kc = kingConf(m, b);
  // 大王の HP・攻撃力も 人数で 合わせる（few.hp・few.atk）
  if (kc.hp !== 1) m.maxHp = m.hp = Math.max(1, Math.round(m.maxHp * kc.hp));
  if (kc.atk !== 1) m.atk = Math.max(1, Math.round(m.atk * kc.atk));
  m.c9k = {
    acts: 0, watchLeft: kc.watch, watch: null, wait: 0, rest: 0, jumpLeft: kc.jump, jumpReady: false, dark: false, down: false,
    power: 1, atk0: m.atk, meats: 0, eats: 0, cakes: 0, soups: 0, breaks: 0, stops: 0, sulks: 0, jumps: 0, guards: 0, backs: 0,
  };
  b.c9king = { id: m.id };
  let boxes = 0;
  for (const f of C9B_BOXES) {
    try {
      if (b.hooks?.leaderFlag?.(f)) boxes++;
    } catch { /* */ }
  }
  m.c9k.boxes = boxes;
  // 皿（べつの 的）: HP は 人数で 合わせる。はこの 数だけ はじめは ない（late 回 動くと もぐら兵が 持って くる）
  const ds = b.enemies.filter((e) => C9B_DISH_IDS.includes(e.species));
  ds.forEach((d, i) => {
    d.c9d = { kind: MONSTERS[d.species].c9b.dish, back: 0 };
    if (kc.dish !== 1) d.maxHp = d.hp = Math.max(1, Math.round(d.maxHp * kc.dish));
    if (i >= ds.length - boxes) {
      Object.assign(d, { alive: false, hp: 0 });
      d.c9d.back = kc.late;
    }
  });
  lines.push(
    'デデドン大王「わっはっは！明かりもごちそうも、ぜーんぶわしのものだ！」',
    'デデドン大王「わしのごちそうに、手を出すでないぞ！」',
  );
  if (boxes) lines.push(`（食料庫で、ごちそうのはこを${boxes}つ取り返している。テーブルの皿が、少ない！）`);
  lines.push('（大王が皿をじっと見たら、食べられる前に、その皿をこわそう！）');
}

// ───────────── スピカの ほのかな光の あと（battle-c9a.js の glow から。1つの 番）─────────────
export function c9bGlow(b, out, lines) {
  const t = teruOf(b);
  if (t) {
    if (t.lit > 0) {
      t.lit--;
      if (!t.lit) {
        lines.push('スピカの光が、すうっと小さくなった…。');
        out.dim = true;
      }
    }
    if (t.charge < t.max) {
      t.charge++;
      if (t.charge >= t.max) {
        lines.push('スピカ「光が、たまったよ！照らせるよ！」');
        out.teruReady = true;
      }
    }
    out.teru = teruPub(b);
  }
  // 第3部 第1章 第4幕: 星のうたが たまる（battle-c9d.js）
  c9dGlow(b, out, lines);
}

// ───────────── 行動の はじめ（battle-c9a.js の c9aTurnStart から。敵の 番だけ）─────────────
export function c9bTurnStart(b, c, ev, stuck) {
  if (c.side === 'ally') return;
  // 第3部 第1章 第3幕（battle-c9c.js）
  if (!c.c9k) {
    // 第3部 第2章 第1幕（battle-c10a.js）
    c10aTurnStart(b, c, ev, stuck);
    // 第3部 第2章 第2幕（battle-c10b.js）
    c10bTurnStart(b, c, ev, stuck);
    // 第3部 第2章 第3幕（battle-c10c.js）
    c10cTurnStart(b, c, ev, stuck);
    // 第3部 第2章 第4幕（battle-c10d.js）
    c10dTurnStart(b, c, ev, stuck);
    // 第3部 第3章 第1幕（battle-c11a.js）
    c11aTurnStart(b, c, ev, stuck);
    // 第3部 第3章 第2幕（battle-c11b.js）
    c11bTurnStart(b, c, ev, stuck);
    // 第3部 第3章 第3幕（battle-c11c.js）
    c11cTurnStart(b, c, ev, stuck);
    // 第3部 第3章 第4幕（battle-c11d.js）
    c11dTurnStart(b, c, ev, stuck);
    // 第4部 第1章 第1幕（battle-c12a.js）
    c12aTurnStart(b, c, ev, stuck);
    // 第4部 第1章 第2幕（battle-c12b.js）
    c12bTurnStart(b, c, ev, stuck);
    // 第4部 第1章 第3幕（battle-c12c.js）
    c12cTurnStart(b, c, ev, stuck);
    // 第4部 第1章 第4幕（battle-c12d.js）
    c12dTurnStart(b, c, ev, stuck);
    // 第4部 第2章 第1幕（battle-c13a.js）
    c13aTurnStart(b, c, ev, stuck);
    // 第4部 第2章 第2幕（battle-c13b.js）
    c13bTurnStart(b, c, ev, stuck);
    // 第4部 第2章 第3幕（battle-c13c.js）
    c13cTurnStart(b, c, ev, stuck);
    // 第4部 第2章 第4幕（battle-c13d.js）
    c13dTurnStart(b, c, ev, stuck);
    // 第4部 第3章 第1幕（battle-c14a.js）
    c14aTurnStart(b, c, ev, stuck);
    // 第4部 第3章 第2幕（battle-c14b.js）
    c14bTurnStart(b, c, ev, stuck);
    // 第4部 第3章 第3幕（battle-c14c.js）
    c14cTurnStart(b, c, ev, stuck);
    // 第4部 第3章 第4幕（battle-c14d.js）
    c14dTurnStart(b, c, ev, stuck);
    // 第5部 第1章 第1幕（battle-c15a.js）
    c15aTurnStart(b, c, ev, stuck);
    // 第5部 第1章 第2幕（battle-c15b.js）
    c15bTurnStart(b, c, ev, stuck);
    // 第5部 第1章 第3幕（battle-c15c.js）
    c15cTurnStart(b, c, ev, stuck);
    // 第5部 第1章 第4幕（battle-c15d.js）
    c15dTurnStart(b, c, ev, stuck);
    // 第5部 第2章 第1幕（battle-c16a.js）
    c16aTurnStart(b, c, ev, stuck);
    // 第2幕・第3幕（battle-c16bc.js）
    c16bcTurnStart(b, c, ev, stuck);
    c16dTurnStart(b, c, ev, stuck);
    c17TurnStart(b, c, ev, stuck); // 第3章
    c18TurnStart(b, c, ev, stuck); // 第6部
    // 第3部 第1章 第4幕（battle-c9d.js）
    c9dTurnStart(b, c, ev, stuck);
    return c9cTurnStart(b, c, ev, stuck);
  }
  const k = c.c9k;
  const kc = kingConf(c, b);
  if (c.telegraph || k.down) return;
  k.acts++;
  // こわした・食べた 皿が もどる
  for (const d of dishesOf(b)) {
    if (d.alive || !(d.c9d.back > 0)) continue;
    d.c9d.back--;
    if (d.c9d.back > 0) continue;
    Object.assign(d, { alive: true, hp: d.maxHp, status: {}, buffs: {}, debuffs: {}, atb: 0, ready: false, queued: false, telegraph: null });
    k.backs++;
    ev.lines.push(`もぐら兵が、新しい${DISH_NAME[d.c9d.kind]}の皿を、テーブルに運んできた！`, 'もぐら兵「大王様、おまちどおさまです！」');
    ev.c9kBack = { id: c.id, dish: d.id };
    ev.upd.push(d);
  }
  ev.upd.push(c);
  if (stuck) return;
  // HPが 半分を 切った: 明かりを 食べて まっ暗
  // 第110回 M班: dark false … まっ暗に しない
  if (kc.dark && !k.dark && c.hp <= c.maxHp * 0.5) {
    c.telegraph = LIGHT;
    return;
  }
  if (k.rest > 0) {
    k.rest--;
    c.telegraph = SULK;
    return;
  }
  if (k.jumpReady) {
    c.telegraph = JUMP;
    return;
  }
  if (k.watch) {
    const d = b.get(k.watch);
    if (d?.alive) {
      if (k.wait > 0) {
        k.wait--;
        ev.c9kWait = { id: c.id, left: k.wait };
        return;
      }
      c.telegraph = EAT;
      return;
    }
    k.watch = null;
  }
  k.watchLeft--;
  if (k.watchLeft <= 0) {
    if (aliveDishes(b).length) {
      c.telegraph = WATCH;
      return;
    }
    k.watchLeft = 0;
  }
  k.jumpLeft--;
  if (k.jumpLeft <= 0) {
    c.telegraph = JUMPUP;
    return;
  }
  ev.c9kLeft = { id: c.id, left: Math.max(0, k.watchLeft), every: kc.watch };
}

// ───────────── 技の こうか（battle-c9a.js の c9aEffect の のこり）─────────────
export function c9bEffect(b, c, a, eff, ev) {
  switch (eff.type) {
    case 'c9kWatch': watch(b, c, ev); return true;
    case 'c9kEat': eat(b, c, ev); return true;
    case 'c9kSulk': sulk(b, c, ev); return true;
    case 'c9kLight': eatLight(b, c, ev); return true;
    case 'c9kJumpUp': jumpUp(b, c, ev); return true;
    case 'c9kJump': jump(b, c, ev); return true;
    case 'c9bTeru': teru(b, c, ev); return true;
    // 第3部 第1章 第3幕（battle-c9c.js）
    // 第3部 第1章 第4幕（battle-c9d.js）
    // 第3部 第2章 第1幕（battle-c10a.js）
    // 第3部 第2章 第2幕（battle-c10b.js）
    // 第3部 第2章 第3幕（battle-c10c.js）
    // 第3部 第2章 第4幕（battle-c10d.js）
    // 第3部 第3章 第1幕（battle-c11a.js）
    // 第3部 第3章 第2幕（battle-c11b.js）
    // 第3部 第3章 第3幕（battle-c11c.js）
    // 第3部 第3章 第4幕（battle-c11d.js。中ボスの 戦いでは「音を鳴らす」「よびかける」も 先に 受ける）
    // 第4部 第1章 第1幕（battle-c12a.js。名のり・目を 回して いる）
    // 第4部 第1章 第2幕（battle-c12b.js。声を うばう・首かざりが 光る）
    // 第4部 第1章 第3幕（battle-c12c.js。あわで つつむ・あわの 番）
    // 第4部 第1章 第4幕（battle-c12d.js。水を 飲む・せきこむ）
    // 第4部 第2章 第1幕（battle-c13a.js。パンを 食べる・ごちそうを 投げる）
    // 第4部 第2章 第2幕（battle-c13b.js。かみなりを ためる・こうもりに 化ける・ちを すう）
    // 第4部 第2章 第3幕（battle-c13c.js。つかんで 運ぶ・ほうきを 回す・たつまき）
    // 第4部 第2章 第4幕（battle-c13d.js。道具を 出す・使う・しるしに 手を のばす・うばう・ひるむ）
    default: return c18Effect(b, c, a, eff, ev) || c17Effect(b, c, a, eff, ev) || c16dEffect(b, c, a, eff, ev) || c16bcEffect(b, c, a, eff, ev) || c16aEffect(b, c, a, eff, ev) || c15dEffect(b, c, a, eff, ev) || c15cEffect(b, c, a, eff, ev) || c15bEffect(b, c, a, eff, ev) || c15aEffect(b, c, a, eff, ev) || c14dEffect(b, c, a, eff, ev) || c14cEffect(b, c, a, eff, ev) || c14bEffect(b, c, a, eff, ev) || c14aEffect(b, c, a, eff, ev) || c13dEffect(b, c, a, eff, ev) || c13cEffect(b, c, a, eff, ev) || c13bEffect(b, c, a, eff, ev) || c13aEffect(b, c, a, eff, ev) || c12dEffect(b, c, a, eff, ev) || c12cEffect(b, c, a, eff, ev) || c12bEffect(b, c, a, eff, ev) || c12aEffect(b, c, a, eff, ev) || c11dEffect(b, c, a, eff, ev) || c11cEffect(b, c, a, eff, ev) || c11bEffect(b, c, a, eff, ev) || c11aEffect(b, c, a, eff, ev) || c10dEffect(b, c, a, eff, ev) || c10cEffect(b, c, a, eff, ev) || c10bEffect(b, c, a, eff, ev) || c10aEffect(b, c, a, eff, ev) || c9dEffect(b, c, a, eff, ev) || c9cEffect(b, c, a, eff, ev);
  }
}

function watch(b, c, ev) {
  const k = c.c9k;
  if (!k) return;
  const kc = kingConf(c, b);
  const pool = aliveDishes(b);
  k.watchLeft = kc.watch;
  if (!pool.length) {
    ev.lines.push(`${c.name}「…ごちそうが、ないではないか！」`);
    return;
  }
  const d = pool[b.rng.int(0, pool.length - 1)];
  k.watch = d.id;
  k.wait = kc.wait;
  const vis = kingVisible(b);
  if (vis) ev.lines.push(`${c.name}が、${DISH_NAME[d.c9d.kind]}を、じーっと見ている！`, '（次に、食べられてしまう…！その皿を先にこわそう！）');
  else ev.lines.push(`${c.name}が、何かを、じーっと見ている…`, '（暗くて、どの皿か分からない…！スピカに照らしてもらおう！）');
  ev.c9kWatch = { id: c.id, dish: vis ? d.id : null, kind: vis ? d.c9d.kind : null };
  ev.warn = true;
  ev.upd.push(c, d);
}

function eat(b, c, ev) {
  const k = c.c9k;
  const d = k?.watch ? b.get(k.watch) : null;
  if (!k) return;
  k.watch = null;
  if (!d?.alive) {
    sulk(b, c, ev);
    return;
  }
  const kc = kingConf(c, b);
  const kind = d.c9d.kind;
  b.c9kEating = true;
  try {
    b.kill(d, null, ev);
  } finally {
    b.c9kEating = false;
  }
  d.c9d.back = kc.back;
  k.eats++;
  ev.fx = { type: 'ability', anim: 'c9k_eat', actor: c.id, targets: [d.id], side: 'enemy' };
  ev.lines.push(`${c.name}は、${DISH_NAME[kind]}を、ぺろりと平らげた！`);
  ev.results = ev.results || [];
  if (kind === 'meat') {
    k.meats++;
    if (k.meats <= kc.meat.max) {
      k.power *= kc.meat.up;
      c.atk = Math.round(k.atk0 * k.power);
    }
    ev.lines.push(`${c.name}「むふー、力がわいてきたぞ！」（大王の攻撃力が上がった）`);
  } else if (kind === 'cake') {
    k.cakes++;
    const heal = Math.min(c.maxHp - c.hp, Math.round(c.maxHp * kc.cake));
    c.hp += heal;
    if (heal > 0) ev.results.push({ id: c.id, heal });
    ev.lines.push(`${c.name}「あまーい！」`, `${c.name}のHPが${heal}回復した！`);
  } else {
    k.soups++;
    c.telegraph = SOUP;
    ev.lines.push(`${c.name}「…か、か、か…」（顔が真っ赤だ！次に、炎が来る…！）`);
  }
  ev.c9kEat = { id: c.id, dish: d.id, kind };
  ev.warn = true;
  ev.upd.push(c, d);
}

function sulk(b, c, ev) {
  const k = c.c9k;
  if (k) k.sulks++;
  ev.lines.push(`${c.name}「…わしの、ごちそう…。」`);
  ev.c9kSulk = { id: c.id };
  ev.upd.push(c);
}

function eatLight(b, c, ev) {
  const k = c.c9k;
  if (!k) return;
  k.dark = true;
  ev.lines.push(`${c.name}は、広間の明かりを、ぱくっと食べてしまった！`, '辺りが、真っ暗になった…！', '（どの皿を見ているか、分からない…！スピカに照らしてもらおう！）');
  ev.fx = { type: 'ability', anim: 'c9k_light', actor: c.id, targets: [c.id], side: 'enemy' };
  ev.c9kDark = { id: c.id };
  ev.warn = true;
  ev.upd.push(c, ...dishesOf(b));
}

function jumpUp(b, c, ev) {
  const k = c.c9k;
  if (!k) return;
  k.jumpReady = true;
  ev.lines.push('（次に、みんなの上に落ちてくる…！「防御」で身を守ろう！）');
  ev.c9kJumpUp = { id: c.id };
  ev.warn = true;
  ev.upd.push(c);
}

function jump(b, c, ev) {
  const k = c.c9k;
  if (!k) return;
  const kc = kingConf(c, b);
  k.jumpReady = false;
  k.jumpLeft = kc.jump;
  k.jumps++;
  const targets = b.aliveAllies();
  ev.fx = { type: 'ability', anim: 'c9k_jump', actor: c.id, targets: targets.map((x) => x.id), side: 'enemy' };
  let guarded = 0;
  for (const t of targets) {
    if (t.defending) guarded++;
    b.physHit(c, t, { mult: kc.jumpMult * (t.defending ? kc.guardCut : 1), acc: 9 }, ev, 'phys');
  }
  k.guards += guarded;
  if (guarded) ev.lines.push(guarded === targets.length ? 'みんな、身を守って、こらえた！' : '身を守った人は、こらえた！');
  ev.c9kJump = { id: c.id, guarded };
  ev.upd.push(c);
}

// てらす（だれでも。その 人の 番を 使う）
function teru(b, c, ev) {
  const t = teruOf(b);
  if (!t) {
    ev.lines.push('しかし、何も起こらなかった。');
    return;
  }
  if (t.charge < t.max) {
    ev.lines.push('しかし、スピカの光が、まだたまっていない…。');
    return;
  }
  t.charge = 0;
  t.uses++;
  const king = kingOf(b);
  // 第3部 第2章 第3幕: 紫の 音の ごほうび … 明るい 間が 4回（battle-c10c.js）
  t.lit = king?.c9k ? kingConf(king, b).lit : c10TeruLit(b, TERU_LIT);
  ev.lines.push('スピカの光が、ぱあっと広がった！', '辺りが、明るくなった！');
  ev.fx = { type: 'ability', anim: 'c9b_teru', actor: c.id, targets: [c.id], side: 'ally' };
  const k = king?.c9k;
  if (k?.watch) {
    const d = b.get(k.watch);
    if (d?.alive) ev.lines.push(`${king.name}は、${DISH_NAME[d.c9d.kind]}を見ている！`);
  }
  const hid = b.enemies.filter((e) => e.alive && MONSTERS[e.species]?.c9b?.hide);
  if (hid.length) ev.lines.push(`${hid[0].name}の姿が、よく見えるようになった！`);
  ev.c9bTeru = { by: c.id, lit: t.lit, watch: k?.watch && b.get(k.watch)?.alive ? k.watch : null };
  ev.c9Spica = { light: b.c9sp.light, max: b.c9sp.max, teru: teruPub(b), lit: true };
  ev.upd.push(c, ...b.enemies.filter((e) => e.alive));
}

// ───────────── ダメージ（battle-c9a.js の c9aDamage の さいご。味方 → 敵）─────────────
// 大王は HP 1 より 下がらない（1 に なると すわりこんで 勝ち）
export function c9bDamage(b, c, t, dmg, info, ev) {
  if (!(dmg > 0)) return dmg;
  // 第3部 第1章 第3幕: なぞの守り・目が回る（battle-c9c.js）
  // 第3部 第1章 第4幕: 分かれる 前の ムウは たおれない（battle-c9d.js）
  // 第3部 第2章 第1幕: カビ・かべ・オーバーヒート・メカの あつさ・HP 1 で 止まる（battle-c10a.js）
  // 第3部 第2章 第2幕: 砂の体・ぬれた・大かんそうを 止める・まぼろし・HP 1 で 止まる（battle-c10b.js）
  // 第3部 第2章 第3幕: せまい・休んで いる たいさ・やみの とばり・HP 1 ／ 3わりで 止まる（battle-c10c.js）
  // 第3部 第2章 第4幕: ちからの 水・色の まく・ミラーレは HP 1 で 止まる（battle-c10d.js）
  // 第3部 第3章 第1幕: 船長は ふだん かたい・目を 回すと よく 通る・HP 1 で にげる（battle-c11a.js）
  // 第3部 第3章 第2幕: 番人の 明かり・天人が いる 間の オボロは かたい・HP 1 で 引く（battle-c11b.js）
  // 第3部 第3章 第3幕: メカの あたまは かたい・へいたいは 全体の 技を 受けにくい・隊長は HP 1 で ちらばる（battle-c11c.js）
  // 第3部 第3章 第4幕: 中ボスの うしろ・まく・衣・女王の 八つめの 音・HP 1 で 引く（battle-c11d.js）
  // 第4部 第1章 第1幕: 名のりの 間の 2人は 固い・ポケット団は HP 1 で 下がる・大ダコは HP 1 で 海へ（battle-c12a.js。いちばん 外）
  // 第4部 第1章 第2幕: ウズーラは HP 1 で しぼむ・首かざりを たたいた 数（battle-c12b.js。いちばん 外）
  // 第4部 第1章 第3幕: バブルボーイ・ワイダムマシンは HP 1 で 止まる・赤の 間は 色を 2つ とばさない・あわを たたいた 数（battle-c12c.js。いちばん 外）
  // 第4部 第1章 第4幕: ロボ・3人・ガブリュウは HP 1 で 止まる・前ぶれの 間に 当てた ダメージ（battle-c12d.js。いちばん 外）
  // 第4部 第2章 第1幕: 3きょうだい・グリンチョは HP 1 で 止まる・手を のばした 子に 当てると 止まる（battle-c13a.js。いちばん 外）
  // 第4部 第2章 第2幕: フランケボルト・ドラキュロンは HP 1 で 止まる・前ぶれの 間の 雷・こうもりは まとめて たおす（battle-c13b.js。いちばん 外）
  // 第4部 第2章 第3幕: つかんだ さるを へらすと 手を はなす・前ぶれの 間の 風・ウエスティアは HP 1 で 止まる（battle-c13c.js。いちばん 外）
  // 第4部 第2章 第4幕: 道具を 持った 人を へらすと 落とす・3人は HP 1 で 止まる・前ぶれの 間の 攻撃で しるしを 取りもどす・影は HP 1 で 止まる（battle-c13d.js。いちばん 外）
  if (!t?.c9k) return pal16Damage(b, c, t, c18Damage(b, c, t, c17Damage(b, c, t, c16dDamage(b, c, t, c16bcDamage(b, c, t, c16aDamage(b, c, t, c15dDamage(b, c, t, c15cDamage(b, c, t, c15bDamage(b, c, t, c15aDamage(b, c, t, c14dDamage(b, c, t, c14cDamage(b, c, t, c14bDamage(b, c, t, c14aDamage(b, c, t, c13dDamage(b, c, t, c13cDamage(b, c, t, c13bDamage(b, c, t, c13aDamage(b, c, t, c12dDamage(b, c, t, c12cDamage(b, c, t, c12bDamage(b, c, t, c12aDamage(b, c, t, c11dDamage(b, c, t, c11cDamage(b, c, t, c11bDamage(b, c, t, c11aDamage(b, c, t, c10dDamage(b, c, t, c10cDamage(b, c, t, c10bDamage(b, c, t, c10aDamage(b, c, t, c9cDamage(b, c, t, c9dDamage(b, c, t, dmg, info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), ev);
  const k = t.c9k;
  if (k.down) return 0;
  if (dmg >= t.hp) {
    dmg = Math.max(0, t.hp - 1);
    kingDown(b, t, ev);
  }
  return dmg;
}
function kingDown(b, c, ev) {
  const k = c.c9k;
  k.down = true;
  k.watch = null;
  k.jumpReady = false;
  c.telegraph = null;
  b.killed.push(c.species);
  if (ev) {
    post(ev).push(
      'ぐううう〜〜〜っ…！',
      `${c.name}の、おなかが鳴った…。`,
      `${c.name}は、ぺたんと、座りこんでしまった。`,
      `${c.name}「…もう、うごけん…。おなかが、すいた…。」`,
    );
    ev.c9kDown = { id: c.id };
    ev.upd.push(c);
  }
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}

// ───────────── たおれた（battle-c9a.js の c9aKill から。t.alive は まだ true）─────────────
export function c9bKill(b, t, ev) {
  // 第3部 第1章 第3幕: ナゾカケ・メカ（battle-c9c.js）
  c9cKill(b, t, ev);
  // 第3部 第1章 第4幕: ばたんきゅう・すわりこむ（battle-c9d.js）
  c9dKill(b, t, ev);
  // 第3部 第2章 第2幕: 本物の シロフクロウ（battle-c10b.js）
  c10bKill(b, t, ev);
  if (!t?.c9d || b.c9kEating) return;
  const king = kingOf(b);
  const k = king?.c9k;
  if (!k || !king.alive || k.down) return;
  const kc = kingConf(king, b);
  t.c9d.back = kc.back;
  k.breaks++;
  const nm = DISH_NAME[t.c9d.kind];
  if (k.watch === t.id) {
    k.watch = null;
    k.wait = 0;
    k.rest = 1;
    k.stops++;
    k.watchLeft = kc.watch;
    if (king.telegraph === EAT) king.telegraph = null;
    if (ev) {
      post(ev).push(`大王の目の前で、${nm}を取り上げた！`, `${king.name}「あっ…！わしの${nm}が…！」`);
      ev.c9kBreak = { id: king.id, dish: t.id, stop: true };
      ev.upd.push(king);
    }
    return;
  }
  if (ev) {
    post(ev).push(`${nm}の皿を、取り上げた！`);
    ev.c9kBreak = { id: king.id, dish: t.id, stop: false };
  }
}

// ───────────── オート（battle-c9a.js の c9aPlan の はじめ）─────────────
// 大王の 戦いで なければ undefined（c9a の 考えへ）。ふつうの オート（家族の キャラ）は null
export function c9bPlan(b, c, decide, bestHit) {
  // 第3部 第1章 第3幕: ナゾカケ・メカ（battle-c9c.js）
  // 第3部 第1章 第4幕: 魔人ムウ（battle-c9d.js）
  // 第3部 第2章 第1幕: タマゴン・モルド（battle-c10a.js）
  // 第3部 第2章 第2幕: ゲッコー・シロフクロウ（battle-c10b.js）
  // 第3部 第2章 第3幕: たいさ・アルゴル（battle-c10c.js）
  // 第3部 第2章 第4幕: 門の 番人・ミラーレ（battle-c10d.js）
  // 第3部 第3章 第1幕: 星座のけもの・いかり船長（battle-c11a.js）
  // 第3部 第3章 第2幕: ランプの番人・月のむかえ オボロ（battle-c11b.js）
  // 第3部 第3章 第3幕: バラバラン3号・近衛の隊長エース（battle-c11c.js）
  // 第3部 第3章 第4幕: 鏡と月の使い・かがやきの女王ポラリス（battle-c11d.js）
  // 第4部 第1章 第1幕: ポケット団・大ダコ（battle-c12a.js）
  // 第4部 第1章 第2幕: ヌルリと ニュルリ・海の魔女ウズーラ（battle-c12b.js）
  // 第4部 第1章 第3幕: バブルボーイ・ワイダムマシン（battle-c12c.js）
  // 第4部 第1章 第4幕: ポケット団・ガブリュウ（battle-c12d.js）
  // 第4部 第2章 第1幕: つまみぐい 3きょうだい・グリンチョ（battle-c13a.js）
  // 第4部 第2章 第2幕: フランケボルト・ドラキュロン（battle-c13b.js）
  // 第4部 第2章 第3幕: 空とぶ猿の兵たち・ウエスティア（battle-c13c.js）
  // 第4部 第2章 第4幕: ポケット団・ほしがりの影（battle-c13d.js）
  // 第4部 第3章 第1幕: ガブロク・フエフキン（battle-c14a.js）
  // 第5部 第2章 第1幕（battle-c16a.js）
  const p16a = c16aPlan(b, c, decide);
  if (p16a !== undefined) return p16a;
  // 第2幕・第3幕（battle-c16bc.js）
  const p16bc = c16bcPlan(b, c, decide);
  if (p16bc !== undefined) return p16bc;
  const p18 = c18Plan(b, c, decide); // 第6部
  if (p18 !== undefined) return p18;
  const p17 = c17Plan(b, c, decide); // 第3章
  if (p17 !== undefined) return p17;
  const p16d = c16dPlan(b, c, decide); // 第4幕
  if (p16d !== undefined) return p16d;
  // 第5部 第1章 第4幕（battle-c15d.js）
  const p15d = c15dPlan(b, c, decide);
  if (p15d !== undefined) return p15d;
  // 第5部 第1章 第3幕（battle-c15c.js）
  const p15c = c15cPlan(b, c, decide, bestHit);
  if (p15c !== undefined) return p15c;
  // 第5部 第1章 第2幕（battle-c15b.js）
  const p15b = c15bPlan(b, c, decide);
  if (p15b !== undefined) return p15b;
  // 第5部 第1章 第1幕（battle-c15a.js）
  const p15a = c15aPlan(b, c, decide);
  if (p15a !== undefined) return p15a;
  // 第4部 第3章 第3幕（battle-c14c.js）
  const p14d = c14dPlan(b, c, decide);
  if (p14d !== undefined) return p14d;
  const p14c = c14cPlan(b, c, decide);
  if (p14c !== undefined) return p14c;
  // 第4部 第3章 第2幕（battle-c14b.js）
  const p14b = c14bPlan(b, c, decide, bestHit);
  if (p14b !== undefined) return p14b;
  const p14a = c14aPlan(b, c, decide, bestHit);
  if (p14a !== undefined) return p14a;
  const p13d = c13dPlan(b, c, decide, bestHit);
  if (p13d !== undefined) return p13d;
  const p13c = c13cPlan(b, c, decide, bestHit);
  if (p13c !== undefined) return p13c;
  const p13b = c13bPlan(b, c, decide);
  if (p13b !== undefined) return p13b;
  const p13a = c13aPlan(b, c, decide, bestHit);
  if (p13a !== undefined) return p13a;
  const p12d = c12dPlan(b, c, decide, bestHit);
  if (p12d !== undefined) return p12d;
  const p12c = c12cPlan(b, c, decide, bestHit);
  if (p12c !== undefined) return p12c;
  const p12b = c12bPlan(b, c, decide, bestHit);
  if (p12b !== undefined) return p12b;
  const p12a = c12aPlan(b, c, decide, bestHit);
  if (p12a !== undefined) return p12a;
  const p11d = c11dPlan(b, c, decide, bestHit);
  if (p11d !== undefined) return p11d;
  const p11c = c11cPlan(b, c, decide, bestHit);
  if (p11c !== undefined) return p11c;
  const p11b = c11bPlan(b, c, decide, bestHit);
  if (p11b !== undefined) return p11b;
  const p11a = c11aPlan(b, c, decide, bestHit);
  if (p11a !== undefined) return p11a;
  const p10d = c10dPlan(b, c, decide, bestHit);
  if (p10d !== undefined) return p10d;
  const p10c = c10cPlan(b, c, decide, bestHit);
  if (p10c !== undefined) return p10c;
  const p10b = c10bPlan(b, c, decide, bestHit);
  if (p10b !== undefined) return p10b;
  const p10 = c10aPlan(b, c, decide, bestHit);
  if (p10 !== undefined) return p10;
  const p9d = c9dPlan(b, c, decide, bestHit);
  if (p9d !== undefined) return p9d;
  const p9c = c9cPlan(b, c, decide, bestHit);
  if (p9c !== undefined) return p9c;
  const king = kingOf(b);
  if (!king?.c9k) return undefined;
  if (c.side !== 'ally' || b.c9Inner || c.status?.rift || king.c9k.down || !king.alive) return null;
  const k = king.c9k;
  const mode = c.knows9 ?? b.knowsCh9;
  const vis = kingVisible(b);
  const watched = k.watch && vis ? b.get(k.watch) : null;
  if (mode !== 'know' && mode !== 'blind') return autoDish(b, c, watched, bestHit);
  // 大ジャンプの 前ぶれ: 身を 守る（知らない 人は たまに 気づく）
  if (k.jumpReady && !c.defending && (mode === 'know' || b.rng.chance(0.15))) return { type: 'defend' };
  if (mode !== 'know') {
    if (watched?.alive && b.rng.chance(0.12)) return bestHit(b, c, watched);
    return null;
  }
  const cmd = base(b, c, decide);
  const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
  // だれかが とても あぶない ときの 回復・生き返りは そのまま
  if (a && ['heal', 'revive', 'reviveAll'].includes(prim(a).type) && b.allies.some((x) => !x.fled && (!x.alive || x.hp / x.maxHp < 0.4))) return cmd;
  // まっ暗: てらす（だれかが もう えらんで いれば ほかは ふつう。ひとりの ときは 何かを 見て いる 時だけ … 番が 短い ので）
  const alone = b.allies.length === 1;
  if (k.dark && (k.watch || !alone) && !litNow(b) && teruReady(b) && canUse(b, c, TERU) && !b.queue.some((q) => q.cmd?.id === TERU)) return { type: 'ability', id: TERU };
  // 見て いる 皿を 先に こわす
  if (watched?.alive) {
    const hit = bestHit(b, c, watched);
    if (hit) return hit;
  }
  // ふだんは 大王の 本体を ねらう
  const onDish = (id) => !!b.get(id)?.c9d;
  if (cmd?.type === 'attack' && onDish(cmd.target)) return { type: 'attack', target: king.id };
  if (a?.target === 'enemy' && onDish(cmd.target)) return { ...cmd, target: king.id };
  return cmd;
}
function base(b, c, decide) {
  b.c9Inner = true;
  try {
    return decide(b, c);
  } finally {
    b.c9Inner = false;
  }
}
// 自動の 人の 仲間（酒場の 人。魔物の 仲間は かたいので ねらわない）: 見えて いる 皿を 3回に 1回 ねらう（数は 自動の 仲間 みんなで 1つ）
function autoDish(b, c, watched, bestHit) {
  // 第101回 R3班: 自動の 仲間が しくみを 使うのは、人が えらんで いる 時だけ（第2章と 同じ きまり。battle-c10a.js の someoneChooses。完全オートは 勝てない）
  if (c.kind === 'player' || c.kind === 'monster' || !watched?.alive || !someoneChooses(b)) return null;
  b.c9kAuto = (b.c9kAuto || 0) + 1;
  if (b.c9kAuto % AUTO_DISH_EVERY) return null;
  return bestHit(b, c, watched);
}
// しくみの 用が ある 間（シミュレーターの 知って いる 人は 合体技を しない）
export function c9bBusy(b) {
  // 第3部 第1章 第3幕（battle-c9c.js）
  if (c14aBusy(b) || c9cBusy(b) || c9dBusy(b) || c10aBusy(b) || c10bBusy(b) || c10cBusy(b) || c10dBusy(b) || c11aBusy(b) || c11bBusy(b) || c11cBusy(b) || c11dBusy(b) || c12aBusy(b) || c12bBusy(b) || c12cBusy(b) || c12dBusy(b) || c13aBusy(b) || c13bBusy(b) || c13cBusy(b) || c13dBusy(b)) return true;
  const k = kingOf(b)?.c9k;
  if (!k || k.down) return false;
  if (k.jumpReady) return true;
  if (k.watch && kingVisible(b) && b.get(k.watch)?.alive) return true;
  if (k.dark && (k.watch || b.allies.length > 1) && !litNow(b) && teruReady(b)) return true;
  return false;
}

// 第92回 第3便: 今、こたえが いる 前ぶれが 出て いるか（battle-tell.js の b.tell。battle-c9a.js の c9Tell から）
//   大王 … 皿を 見て いる（見える とき）・大ジャンプの 前ぶれ。第3幕（battle-c9c.js の c9cTell）
export function c9bTell(b) {
  const king = kingOf(b);
  const k = king?.alive ? king.c9k : null;
  if (k && !k.down) {
    if (k.jumpReady) return 'jump';
    if (k.watch && kingVisible(b) && b.get(k.watch)?.alive) return 'watch';
  }
  // 第3部 第1章 第4幕: おかしビームの ねらい（beam）・いっしょに ドーン（doon）… battle-c9d.js の c9dTele
  // 第3部 第2章 第1幕: ドリル（drill）・大カビばくだん（bomb）… battle-c10a.js の c10aTell
  // 第3部 第2章 第2幕: 大かんそう（dry）・ぬすむ（steal）… battle-c10b.js の c10bTell
  // 第3部 第2章 第3幕: 雷（bolt）・星の音（ring）… battle-c10c.js の c10cTell
  // 第3部 第2章 第4幕: 光を はかる（measure）… battle-c10d.js の c10dTell
  // 第3部 第3章 第1幕: かみつき（fang）・よみがえる 前（revive）・いかりなげ（anchor）… battle-c11a.js の c11aTell
  // 第3部 第3章 第2幕: 明かりが かわる（lamp）・わすれの衣（robe）・わすれの光（flash）… battle-c11b.js の c11bTell
  // 第3部 第3章 第3幕: ロケットパンチ（rocket）・直す（fix）・カード（cards）… battle-c11c.js の c11cTell
  // 第3部 第3章 第4幕: 入れかわる（swap）・わすれの衣（robe）・八つめの 音（eight）・光の はかり（measure）・かがやき（shine）… battle-c11d.js の c11dTell
  // 第4部 第1章 第1幕: 名のり（nanori）… battle-c12a.js の c12aTell
  // 第4部 第1章 第2幕: 声を うばう 前ぶれ（steal）・声が 入って いる（voice）… battle-c12b.js の c12bTell
  // 第4部 第1章 第3幕: あわの 前ぶれ（trap）・あわに 人が いる（held）・ワイダム（waidam）… battle-c12c.js の c12cTell
  // 第4部 第1章 第4幕: ロボ（robo）・3人（pocket）・水を 飲む 前ぶれ（drink）・ガブリュウ（gabryu）… battle-c12d.js の c12dTell
  // 第4部 第2章 第1幕: パンに 手を のばした（reach）・3きょうだい（snack）・ごちそうを 抱えあげた（feast）・グリンチョ（grincho）… battle-c13a.js の c13aTell
  // 第4部 第2章 第2幕: かみなりを ためた（charge）・フランケボルト（franken）・マントを 広げた（cloak）・こうもり（bats）・ドラキュロン（dracul）… battle-c13b.js の c13bTell
  // 第4部 第2章 第3幕: つかんで いる（grab）・猿の兵（monkeys）・ほうきを 回して いる（spin）・ウエスティア（witch）… battle-c13c.js の c13cTell
  // 第4部 第2章 第4幕: 道具を 持って いる（tool）・ポケット団（pocket）・しるしに 手を のばして いる（reach）・ほしがりの影（shadow）… battle-c13d.js の c13dTell
  return c18Tell(b) || c17Tell(b) || c16dTell(b) || c16bcTell(b) || c16aTell(b) || c15dTell(b) || c15cTell(b) || c15bTell(b) || c15aTell(b) || c14dTell(b) || c14cTell(b) || c14bTell(b) || c14aTell(b) || c13dTell(b) || c13cTell(b) || c13bTell(b) || c13aTell(b) || c12dTell(b) || c12cTell(b) || c12bTell(b) || c12aTell(b) || c11dTell(b) || c11cTell(b) || c11bTell(b) || c11aTell(b) || c10dTell(b) || c10cTell(b) || c10bTell(b) || c10aTell(b) || c9dTele(b) || c9cTell(b);
}

// ───────────── がめんへ（battle-c9a.js の c9aPub から。敵だけ）─────────────
// 大王: kWatch（見て いる 皿の id。まっ暗で 見えない ときは '?'）・kWatchLeft・kWatchEvery・kJump（大ジャンプの 前ぶれ）・kJumpLeft・
//   kDark（まっ暗で てらして いない）・kLit（まっ暗だが てらして いる）・kRest（しょんぼり）・kMeat（にくを 食べた 数）・kDown（すわりこんだ）
// 皿: dish9（にく・ケーキ・からいスープ）・dishWatched（見られて いる。見える とき）・dishDark（まっ暗で 見えない）
// 見えにくい 魔物: hide9
export function c9bPub(c, b = c?._b9) {
  const o = {};
  if (c.c9k && b) {
    const k = c.c9k;
    const kc = kingConf(c, b);
    const vis = kingVisible(b);
    o.kWatch = k.watch ? (vis ? k.watch : '?') : null;
    o.kWatchLeft = Math.max(0, k.watchLeft);
    o.kWatchEvery = kc.watch;
    o.kJump = k.jumpReady ? 1 : 0;
    o.kJumpLeft = Math.max(0, k.jumpLeft);
    o.kDark = k.dark && !litNow(b) ? 1 : 0;
    o.kLit = k.dark && litNow(b) ? 1 : 0;
    o.kRest = k.rest > 0 || c.telegraph === SULK ? 1 : 0;
    o.kMeat = Math.min(k.meats, kc.meat.max);
    o.kDown = k.down ? 1 : 0;
    // 曲の もりあがり（F班。1 ふつう・2 まっ暗・3 さいご 〈HP 2わり いか〉・4 すわりこんだ）
    o.kingStage = k.down ? 4 : c.hp <= c.maxHp * 0.2 ? 3 : k.dark ? 2 : 1;
  }
  if (c.c9d && b) {
    const king = kingOf(b);
    const k = king?.c9k;
    o.dish9 = c.c9d.kind;
    const vis = kingVisible(b);
    o.dishWatched = k?.watch === c.id && vis ? 1 : 0;
    o.dishDark = k?.dark && !vis ? 1 : 0;
  }
  if (b && MONSTERS[c.species]?.c9b?.hide) o.hide9 = litNow(b) ? 0 : 1;
  // 第3部 第1章 第3幕: ナゾカケ・メカ（battle-c9c.js）
  // 第3部 第1章 第4幕: ムウ・ムウムウ（battle-c9d.js）
  // 第3部 第2章 第1幕: タマゴン・モルド（battle-c10a.js）
  // 第3部 第2章 第2幕: ゲッコー・シロフクロウ（battle-c10b.js）
  // 第3部 第2章 第3幕: たいさ・アルゴル（battle-c10c.js）
  return Object.assign(o, c18Pub(c), c17Pub(c), c16dPub(c), pal16Pub(c), c16bcPub(c), c16aPub(c), c15dPub(c), c15cPub(c), c15bPub(c), c15aPub(c), c14dPub(c), c14cPub(c), c14bPub(c), c9cPub(c, b), c9dPub(c, b), c10aPub(c), c10bPub(c), c10cPub(c), c10dPub(c), c11aPub(c), c11bPub(c), c11cPub(c), c11dPub(c), c12aPub(c), c12bPub(c), c12cPub(c), c12dPub(c), c13aPub(c), c13bPub(c), c13cPub(c), c13dPub(c), c14aPub(c));
}

// 第3部 第3章 第1幕: スピカの「ながれ星」も しかけの ダメージを 通す（battle-c11a.js）
setStarDamage(c9bDamage);
