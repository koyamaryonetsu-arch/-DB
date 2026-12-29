// 第77回 C: 場面で かわる 音楽を ゲームに つなぐ（戦いの 曲えらび・ピンチ・ボスの だん・ダンジョンの 深さ・昼と 夜・まわりの音）。
//   上の 半分は「今の 場面 → 音の 設定」を きめる 純粋な 関数（node の テストで 表に できる。画面も 音も さわらない）。
//   下の SceneAudio は ゲームから まいフレーム よばれ、かわった 時だけ game.audio（GameAudio）を よぶ。
//   エンジンの 決まりは docs/plan-r77-audio.md の 5。きめた わりあては docs/plan-r77-audio-c.md

import { RAIN19, YAMU19, battleRain19, fieldRain19 } from './music-rain19.js';
import { C19A_TRACKS } from '../shared/maps/c19a-flags.js';
import { C19B_TRACKS } from '../shared/maps/c19b-flags.js';
import { C17C_CALLS, C17C_FLOAT } from '../shared/maps/c17c-flags.js';

// ───────────── 戦いの 曲 ─────────────
// 第2部（第6〜8章・千年前の 世界）の 場所。マップに past（true … 千年前 / false … その 今の すがた）が ある 所と、この 名前で はじまる 所
const PART2_PREFIX = ['overworld_past', 'toki_shrine', 'toki_ruin', 'hoshimichi', 'tokei_', 'c7_', 'c7s_', 'c7i_', 'c8a_', 'c8b_', 'c8c_'];
// 第8章 第4幕「時のはざま」（時の広間・さいごの 場所は past が ない ので 名前で）
PART2_PREFIX.push('c8r_');

export function isPart2Map(mapId, map = null) {
  if (isPart3Map(mapId, map) || isPart4Map(mapId, map) || isPart5Map(mapId, map) || isPart6Map(mapId, map)) return false;
  if (map && typeof map.past === 'boolean') return true;
  const id = String(mapId || map?.id || '');
  return PART2_PREFIX.some((p) => id.startsWith(p));
}

// 第90回 Z班: 第3部（第3部 第1章〜。中の 名前は c9〜c11）の 場所。この 名前で はじまる マップ（c9a_forest・c9a_b1 など）
//   曲は F班が 作る（第1幕の 曲の id は maps/c9a-flags.js の C9A_TRACKS。どれも c9 で はじまる）。今は 第3部の マップが ない ので、鳴り方は かわらない
export const PART3_PREFIX = ['c9', 'c10', 'c11'];
export function isPart3Map(mapId, map = null) {
  const id = String(mapId || map?.id || '');
  return PART3_PREFIX.some((p) => id.startsWith(p));
}
// 第3部の 曲の id か（c9a_festival など）
export const isPart3Track = (id) => PART3_PREFIX.some((p) => String(id || '').startsWith(p));
// 第3部の ふつうの 戦いの 曲（F班が 作ったら TRACKS に 入る。まだ ない 間は 下の battleBgm が battle に もどす）
export const PART3_BATTLE = 'battle3';

// 第120回 Z班: 第4部（第4部 第1章〜。中の 名前は c12〜c14）の 場所。この 名前で はじまる マップ（c12a_… など）
//   曲は F班が 作る（第1幕の 曲の id は shared/maps/c12a-flags.js の C12A_TRACKS。どれも c12 で はじまる。
//   F班は client/audio-c12a.js の C12A_TRACKS を client/audio.js の さいご〈overlayTracks(TRACKS, C11D_TRACKS) の あと〉で まぜる）。
//   今は 第4部の マップが ない ので、鳴り方は かわらない
export const PART4_PREFIX = ['c12', 'c13', 'c14'];
export function isPart4Map(mapId, map = null) {
  const id = String(mapId || map?.id || '');
  return PART4_PREFIX.some((p) => id.startsWith(p));
}
// 第4部の 曲の id か（c12a_open など）
export const isPart4Track = (id) => PART4_PREFIX.some((p) => String(id || '').startsWith(p));
// 第4部の ふつうの 戦いの 曲（F班が 作ったら TRACKS に 入る。まだ ない 間は battle。第3部の battle3 には しない）
export const PART4_BATTLE = 'battle4';
// 第150回 F班: 第5部（中の 名前は c15〜c17）の 場所・曲・ふつうの 戦いの 曲（audio-c15a.js）
export const PART5_PREFIX = ['c15', 'c16', 'c17'];
export function isPart5Map(mapId, map = null) {
  const id = String(mapId || map?.id || '');
  return PART5_PREFIX.some((p) => id.startsWith(p));
}
export const PART5_BATTLE = 'battle5';
// 第6部（中の 名前は c18〜c20。地図の しるしは c18: true）の 場所と ふつうの 戦いの 曲（audio-c18a.js）
export const PART6_PREFIX = ['c18', 'c19', 'c20'];
export function isPart6Map(mapId, map = null) {
  if (map?.c18) return true;
  const id = String(mapId || map?.id || '');
  return PART6_PREFIX.some((p) => id.startsWith(p));
}
export const PART6_BATTLE = 'battle6';

// 強敵（ボスでは ない）: 宝の地図の 洞窟（tm_）・ひみつのダンジョン（sd_）・モンスター闘技場・
//   物語の きまった 戦い（闘技場の 試合・たのまれごとの 戦い・待ちぶせ など。サーバーの story）・ボスの しるしの ある 魔物が まざった 戦い
export function isStrongBattle({ mapId = '', boss = false, story = false, enemies = [], monsters = {} } = {}) {
  if (boss) return false;
  const id = String(mapId || '');
  if (id.startsWith('tm_') || id.startsWith('sd_') || id === 'monarena') return true;
  if (story) return true;
  return enemies.some((e) => {
    const m = monsters[e?.species];
    return !!(m && (m.boss || m.tmBoss || m.phases));
  });
}

// 戦いの 曲の id。snap.bgm が 'battle'（ふつうの 戦い。サーバーは フィールドでも 'battle' を 入れる）か ない 時だけ えらぶ。
//   battle_strong（強敵）→ battle3（第3部）→ battle2（第2部）→ battle。曲が まだ ない 時は battle に もどる（has(id) で 見る）
export function battleBgm({ snapBgm = null, boss = false, story = false, mapId = '', map = null, enemies = [], monsters = {}, has = () => true } = {}) {
  if (snapBgm && snapBgm !== 'battle') return snapBgm;
  if (!snapBgm && boss) return 'boss';
  if (isStrongBattle({ mapId, boss, story, enemies, monsters }) && has('battle_strong')) return 'battle_strong';
  // 第4部（第120回 Z班。曲が できるまでは battle。第3部の battle3 には しない）
  if (isPart4Map(mapId, map)) return has(PART4_BATTLE) ? PART4_BATTLE : 'battle';
  if (isPart5Map(mapId, map)) return has(PART5_BATTLE) ? PART5_BATTLE : 'battle';
  if (isPart6Map(mapId, map)) return has(PART6_BATTLE) ? PART6_BATTLE : 'battle';
  // 第3部（曲が できるまでは battle。第2部の battle2 には しない）
  if (isPart3Map(mapId, map)) return has(PART3_BATTLE) ? PART3_BATTLE : 'battle';
  if (isPart2Map(mapId, map) && has('battle2')) return 'battle2';
  return 'battle';
}

// ───────────── ピンチ ─────────────
// 生きて いる 仲間の だれかが 25% を 切ったら ON、全員が 35% 以上に もどったら OFF（その 間は 前の まま）
export const PINCH_ON = 0.25;
export const PINCH_OFF = 0.35;

export function hpRate(c) {
  const hp = Number(c?.hp), max = Number(c?.maxHp);
  if (!Number.isFinite(hp) || !Number.isFinite(max) || max <= 0) return null;
  return Math.max(0, hp / max);
}

// 第101回 B班: 時計の おしつけ合い（battle-c11a.js）… 生きて いる 味方が 持つ 時計の 数が 2 いか
export const CLOCK_PINCH = 2;
export function clockPinch(list) {
  return (list || []).some((c) => c && c.side === 'ally' && c.alive !== false && Number.isInteger(c.clock11) && c.clock11 <= CLOCK_PINCH);
}
// 第102回 B班: わすれの 衣（battle-c11b.js）… スピカの 思い出が あと 1（オボロの pub の forget11b・forgetMax11b）
export function forgetPinch(list) {
  return (list || []).some((c) => c && c.side === 'enemy' && c.alive !== false && Number.isInteger(c.forget11b) && !c.c11bDown && (c.forgetMax11b || 3) - c.forget11b <= 1);
}
export function nextPinch(prev, allies) {
  const rates = (allies || []).filter((c) => c && c.alive !== false && !c.dead && !c.fled).map(hpRate).filter((r) => r !== null);
  if (!rates.length) return false;
  if (rates.some((r) => r < PINCH_ON)) return true;
  if (rates.every((r) => r >= PINCH_OFF)) return false;
  return !!prev;
}

// ───────────── ボスの だん ─────────────
// 形態の しるし（サーバーの pub。1 が はじめ）→ だん（0〜3）
//   第80回: 新しい ボスの しるしは addFormKey(名前) で 足せる（第8章 第4幕の 門番・最後の ボスの 段の しるしは B班が きめる）
export const FORM_KEYS = ['slPhase', 'zen', 'c7form', 'c8form', 'c8hform', 'bwForm', 'kmForm', 'impForm'];
export function addFormKey(...keys) {
  for (const k of keys) if (typeof k === 'string' && k && !FORM_KEYS.includes(k)) FORM_KEYS.push(k);
  return FORM_KEYS;
}
// 第8章 第4幕（B班の 戦いの しるし）: 門番の 形態 gForm（1〜4）・最後の ボスの 段 slStage（1〜3）
addFormKey('gForm', 'slStage');
// 第90回 F: ともしびの ためし（c9a_trial）の 夜明けの めもりの 段 dawnStage（1 夜 → 2 夜明け前 → 3 夜明け → 4 夜明けを 2つ 上で）。
//   B班が 戦いの pub に この 名前で 出すと だん 0〜3 に なる（出さない 間は 曲の 形が 時間で 進む）。くわしくは docs/plan-part3.md の「実装メモ（F班）」
addFormKey('dawnStage');
// 第90回 F: 星の石の地下道（c9a_cave）は「ダンジョンの 深さ」の まま（c9a_b1〜c9a_b4 → 0.4・0.6・0.8・1.0。曲の パートが 1つずつ ふえる）
export const C9A_CAVE_TRACK = 'c9a_cave';
// 第91回 F: 大地の下（c9b_under）は 水晶の 柱を ともした 数 pillarStage（0〜6）で 楽器が ふえる（強さ 0.4 + 0.1 × 数）。
//   A班が 画面の 状態 pillarStage を 出せば それを（field.pillarStage・game.pillarStage。数 でも 関数 でも よい）、
//   出て いない 間は 柱の フラグ c9_pillar1〜6 の 数を 使う。名前は addFormKey にも 入れて おく（戦いの pub に 出ても こまらない 段の 名前）
addFormKey('pillarStage');
// 第91回 A班（つなぐ 時）: デデドン大王（c9b_king）の 段 kingStage（B班の pub。1 ふつう・2 まっ暗・3 HP 2わり いか・4 すわりこんだ）→ だん 0〜3
addFormKey('kingStage');
export const C9B_UNDER_TRACK = 'c9b_under';
export const C9B_PILLAR_FLAGS = ['c9_pillar1', 'c9_pillar2', 'c9_pillar3', 'c9_pillar4', 'c9_pillar5', 'c9_pillar6'];
export function pillarIntensity(stage) {
  const n = Math.max(0, Math.min(C9B_PILLAR_FLAGS.length, Math.floor(Number(stage) || 0)));
  return Math.round((DEPTH_MIN + ((1 - DEPTH_MIN) * n) / C9B_PILLAR_FLAGS.length) * 1000) / 1000;
}
export function pillarStageOf(game, hasFlag = () => false) {
  for (const src of [game?.field, game]) {
    let v = src?.pillarStage;
    try { if (typeof v === 'function') v = v.call(src); } catch { v = null; }
    if (v !== null && v !== undefined && Number.isFinite(Number(v))) return Math.max(0, Math.min(C9B_PILLAR_FLAGS.length, Math.floor(Number(v))));
  }
  let n = 0;
  for (const f of C9B_PILLAR_FLAGS) {
    try { if (hasFlag(f)) n++; } catch { /* */ }
  }
  return n;
}

// 第92回 F: さかさのピラミッド（c9c_pyramid）は 画面の 状態 flipStage（0 ふつう・1 さかさ）で 楽器が かわる（曲の だん 0・1。
//   だん 1 は さかさの 形〈オルゴールの ふし・ベースの のばし・リムと オープンハット〉。次の 小節から かわり、もどる 時は イントロから）。
//   A班が 画面の 状態 flipStage を 出す（field.flipStage・game.flipStage。数・true/false・関数 どれでも よい）。出て いない 間は 0（ふつう）。
//   名前は addFormKey にも 入れて おく（戦いの pub に 出ても こまらない 段の 名前）
addFormKey('flipStage');
export const C9C_PYRAMID_TRACK = 'c9c_pyramid';
export function flipStageOf(game) {
  for (const src of [game?.field, game]) {
    let v = src?.flipStage;
    try { if (typeof v === 'function') v = v.call(src); } catch { v = null; }
    if (v === true) return 1;
    if (v === false) return 0;
    if (v !== null && v !== undefined && Number.isFinite(Number(v))) return Number(v) >= 1 ? 1 : 0;
  }
  return 0;
}

// 第93回 F: ふたごの道（c9d_lane）は 画面の 状態 apartStage（0 スピカと いっしょ・1 はなれて いる）で、はなれると ふしが 片方だけに なる（曲の だん 0・1）。
//   A班が 画面の 状態 apartStage を 出す（field.apartStage・game.apartStage。数・true/false・関数 どれでも よい）。出て いない 間は 0。
//   名前は addFormKey にも 入れて おく（戦いの pub に 出ても こまらない 段の 名前）
addFormKey('apartStage');
// 第4部 第1章 第2幕 B班: ウズーラが 大きく なった（uzuraForm 2。本体と 首飾り の 両方 … 首飾りの HP では かわらない）・
//   うつぼが 1ぴき だけ たおれて おこった（eelForm 2。HP 半分では かわらない）… shared/battle-c12b.js の c12bPub
addFormKey('uzuraForm', 'eelForm');
export const C9D_LANE_TRACK = 'c9d_lane';
export function apartStageOf(game) {
  for (const src of [game?.field, game]) {
    let v = src?.apartStage;
    try { if (typeof v === 'function') v = v.call(src); } catch { v = null; }
    if (v === true) return 1;
    if (v === false) return 0;
    if (v !== null && v !== undefined && Number.isFinite(Number(v))) return Number(v) >= 1 ? 1 : 0;
  }
  return 0;
}
// 第93回 F: スピカの歌（c9d_song）は 画面の 状態 songStage（1〜7。歌える ふしの 数）で だん 0〜6（のこりの ふしは 伴そうだけ）。
//   イベントの 曲でも よい（鳴って いる 曲が c9d_song なら、その 場所の 曲で なくても だんを 送る）。出て いない 間は 1
export const C9D_SONG_TRACK = 'c9d_song';
export const SONG_STAGES = 7;
export function songStageOf(game) {
  for (const src of [game?.field, game]) {
    let v = src?.songStage;
    try { if (typeof v === 'function') v = v.call(src); } catch { v = null; }
    if (v !== null && v !== undefined && v !== false && Number.isFinite(Number(v))) return Math.max(1, Math.min(SONG_STAGES, Math.floor(Number(v))));
  }
  return 1;
}
// 第93回 F: 0 から 数える 形態の しるし（0 が はじめ）。あそびたい魔人（c9d_mu）の muStage（B班の 戦いの pub。0 1体・1 2体に 分かれた）→ だん 0・1
export const FORM_KEYS0 = [];
export function addFormKey0(...keys) {
  for (const k of keys) if (typeof k === 'string' && k && !FORM_KEYS0.includes(k)) FORM_KEYS0.push(k);
  return FORM_KEYS0;
}
addFormKey0('muStage');
// 第94回 F: かけ上がる帰り道（c10r_run）は 画面の 状態 lavaStage（0〜3。ようがんが 近いほど 大きい）で、
//   強さ 0.4・0.6・0.8・1.0（たいこと 低い 音が ふえる）と だん 0〜3（テンポが 少し 上がる。形は かえない）。
//   A班が 画面の 状態 lavaStage を 出す（field.lavaStage・game.lavaStage。数・関数 どれでも よい。出て いない 間は 0）。
//   イベントの 曲でも よい（鳴って いる 曲が c10r_run なら、その 場所の 曲で なくても 送る）。
//   0 から 数える しるし なので addFormKey0 にも 入れて おく（戦いの pub に 出ても こまらない 段の 名前）
addFormKey0('lavaStage');
export const C10R_RUN_TRACK = 'c10r_run';
export const LAVA_STAGES = 4;
export function lavaStageOf(game) {
  for (const src of [game?.field, game]) {
    let v = src?.lavaStage;
    try { if (typeof v === 'function') v = v.call(src); } catch { v = null; }
    if (v === true) return LAVA_STAGES - 1;
    if (v === false) return 0;
    if (v !== null && v !== undefined && Number.isFinite(Number(v))) return Math.max(0, Math.min(LAVA_STAGES - 1, Math.floor(Number(v))));
  }
  return 0;
}
export function lavaIntensity(stage) {
  const n = Math.max(0, Math.min(LAVA_STAGES - 1, Math.floor(Number(stage) || 0)));
  return Math.round((DEPTH_MIN + ((1 - DEPTH_MIN) * n) / (LAVA_STAGES - 1)) * 1000) / 1000;
}

// 第95回 F: 水鏡のうらがわ（c10b_blue）は 画面の 状態 waterStage（0 水なし・1 中・2 上）で だん 0〜2（楽器と 調が かわる。
//   だんが かわると 次の 小節から その だんの イントロへ）。A班が 画面の 状態 waterStage を 出す
//   （field.waterStage・game.waterStage。数・関数 どれでも よい）。出て いない 間は 1（階に 入った 時と 同じ「中」）。
//   氷の下のしのび足（c10b_white）は 画面の 状態 alertStage（0 見はりが 遠い・1 近い・2 見つかった）で 強さ 0.4・0.7・1 と だん 0〜2
//   （1 は 低い 音が ふえる だけ ＝ ふしの とちゅうから 止まらない。2 は「見つかった！」の 形）。出て いない 間は 0。
//   どちらも イベントの 曲でも よい（鳴って いる 曲が それなら、その 場所の 曲で なくても 送る）。
//   0 から 数える しるし なので addFormKey0 にも 入れて おく（戦いの pub に 出ても こまらない 段の 名前）
addFormKey0('waterStage', 'alertStage');
export const C10B_BLUE_TRACK = 'c10b_blue';
export const C10B_WHITE_TRACK = 'c10b_white';
export const WATER_STAGES = 3;
export const ALERT_STAGES = 3;
function stageOf(game, key, n, dflt) {
  for (const src of [game?.field, game]) {
    let v = src?.[key];
    try { if (typeof v === 'function') v = v.call(src); } catch { v = null; }
    if (v === true) return n - 1;
    if (v === false) return 0;
    if (v !== null && v !== undefined && Number.isFinite(Number(v))) return Math.max(0, Math.min(n - 1, Math.floor(Number(v))));
  }
  return dflt;
}
export const waterStageOf = (game) => stageOf(game, 'waterStage', WATER_STAGES, 1);
export const alertStageOf = (game) => stageOf(game, 'alertStage', ALERT_STAGES, 0);
export function alertIntensity(stage) {
  const n = Math.max(0, Math.min(ALERT_STAGES - 1, Math.floor(Number(stage) || 0)));
  return [0.4, 0.7, 1][n];
}

// 第97回 F: 空にかかる音の橋（c10c_isles）は 画面の 状態 bridgeStage（かかって いる 音の 橋の 数 0〜5）で 強さ 0・0.2・0.4・0.6・0.8・1
//   （橋が 1本 ふえる ごとに 楽器が 1つ ふえる。形・調・テンポは かえない ＝ ふしの とちゅうから 止まらない。かわるのは 次の 小節の 頭から）。
//   A班が 画面の 状態 bridgeStage を 出す（field.bridgeStage・game.bridgeStage。数・関数 どれでも よい。true は 5）。出て いない 間は 0。
//   イベントの 曲でも よい（鳴って いる 曲が c10c_isles なら、その 場所の 曲で なくても 送る）。
//   ダンジョン（kind: 'dungeon'）の 階でも 深さの 強さより bridgeStage が 先。0 から 数える しるし なので addFormKey0 にも 入れて おく
addFormKey0('bridgeStage');
export const C10C_ISLES_TRACK = 'c10c_isles';
export const BRIDGE_STAGES = 6;
export const bridgeStageOf = (game) => stageOf(game, 'bridgeStage', BRIDGE_STAGES, 0);
export function bridgeIntensity(stage) {
  const n = Math.max(0, Math.min(BRIDGE_STAGES - 1, Math.floor(Number(stage) || 0)));
  return Math.round((n / (BRIDGE_STAGES - 1)) * 1000) / 1000;
}

// 第99回 F: 空への星の階段（c10d_stairs）は 画面の 状態 gateStage（開けた 門の 数 0〜4）で 強さ 0・0.25・0.5・0.75・1
//   （門を 1つ 開ける ごとに 楽器が 1つ ふえる）と だん 0〜4（調が 半音ずつ・テンポが 1% ずつ 上がる。形は かえない ＝
//   ふしの とちゅうから 止まらない。かわるのは 次の 小節の 頭から）。
//   A班が 画面の 状態 gateStage を 出す（field.gateStage・game.gateStage。数・関数 どれでも よい。true は 4）。出て いない 間は 0。
//   イベントの 曲でも よい（鳴って いる 曲が c10d_stairs なら、その 場所の 曲で なくても 送る）。
//   ダンジョン（kind: 'dungeon'）の 階でも 深さの 強さより gateStage が 先。0 から 数える しるし なので addFormKey0 にも 入れて おく
addFormKey0('gateStage');
export const C10D_STAIRS_TRACK = 'c10d_stairs';
export const GATE_STAGES = 5;
export const gateStageOf = (game) => stageOf(game, 'gateStage', GATE_STAGES, 0);
export function gateIntensity(stage) {
  const n = Math.max(0, Math.min(GATE_STAGES - 1, Math.floor(Number(stage) || 0)));
  return Math.round((n / (GATE_STAGES - 1)) * 1000) / 1000;
}

// 第101回 F: ひとふでの星座（c11a_isle）は 画面の 状態 conStage（その 島で できた 星座の 数 0〜2）で 強さ 0・0.5・1
//   （星座が 1つ できる ごとに 楽器が ふえる。形・調・テンポは かえない ＝ ふしの とちゅうから 止まらない。かわるのは 次の 小節の 頭から）。
//   A班が 画面の 状態 conStage を 出す（field.conStage・game.conStage。数・関数 どれでも よい。true は 2）。出て いない 間は 0。
//   イベントの 曲でも よい（鳴って いる 曲が c11a_isle なら、その 場所の 曲で なくても 送る）。だんは 送らない（bridgeStage と 同じ）。
//   ダンジョン（kind: 'dungeon'）の マップでも 深さの 強さより conStage が 先。0 から 数える しるし なので addFormKey0 にも 入れて おく
addFormKey0('conStage');
export const C11A_ISLE_TRACK = 'c11a_isle';
export const CON_STAGES = 3;
export const conStageOf = (game) => stageOf(game, 'conStage', CON_STAGES, 0);
export function conIntensity(stage) {
  const n = Math.max(0, Math.min(CON_STAGES - 1, Math.floor(Number(stage) || 0)));
  return Math.round((n / (CON_STAGES - 1)) * 1000) / 1000;
}

// 第102回 F: おもてとうらの塔（c11b_tower）は 画面の 状態 sideStage（0 おもて・1 うら）で 楽器が かわる（曲の だん 0・1。
//   だん 0 … マリンバ・ベル・リム（かたい 音）／ だん 1 … 笛・弦・シェイカー（やわらかい 音）。ふし・ベース・形・調・テンポは 同じ。
//   かわるのは 次の 小節の 頭から、その 方の イントロへ〈flipStage と 同じ〉）。
//   A班が 画面の 状態 sideStage を 出す（field.sideStage・game.sideStage。数・true/false・関数 どれでも よい。true は 1）。出て いない 間は 0。
//   イベントの 曲でも よい（鳴って いる 曲が c11b_tower なら、その 場所の 曲で なくても 送る）。
//   塔の 階が ダンジョン（kind: 'dungeon'）でも 強さは 1（深さで 楽器を へらさない）。0 から 数える しるし なので addFormKey0 にも 入れて おく
addFormKey0('sideStage');
export const C11B_TOWER_TRACK = 'c11b_tower';
export const SIDE_STAGES = 2;
export const sideStageOf = (game) => stageOf(game, 'sideStage', SIDE_STAGES, 0);

// 第103回 F: 光のさくの回ろう（c11c_hall）は 画面の 状態 pairStage（0 相ぼうが 台に いない・1 台に 立って いる）で 強さ 0・1
//   （1 の 間は 低い のばしの 楽器が 1つ 足される だけ。ふし・形・調・テンポは かえない ＝ イントロへ もどらない。
//   かわるのは 次の 小節の 頭から〈conStage と 同じ 強さの 形〉）。
//   A班が 画面の 状態 pairStage を 出す（field.pairStage・game.pairStage。数・true/false・関数 どれでも よい。true は 1）。出て いない 間は 0。
//   イベントの 曲でも よい（鳴って いる 曲が c11c_hall なら、その 場所の 曲で なくても 送る）。だんは 送らない。
//   回ろうの 階が ダンジョン（kind: 'dungeon'）でも 深さの 強さより pairStage が 先。0 から 数える しるし なので addFormKey0 にも 入れて おく
addFormKey0('pairStage');
export const C11C_HALL_TRACK = 'c11c_hall';
export const PAIR_STAGES = 2;
export const pairStageOf = (game) => stageOf(game, 'pairStage', PAIR_STAGES, 0);
export function pairIntensity(stage) {
  const n = Math.max(0, Math.min(PAIR_STAGES - 1, Math.floor(Number(stage) || 0)));
  return Math.round((n / (PAIR_STAGES - 1)) * 1000) / 1000;
}

// 第104回 F: かがやきの塔（c11d_tower）は 画面の 状態 towerStage（今 いる 階 1〜4）で 強さ 0.25・0.5・0.75・1
//   （階ごとに その 幕の 曲の 楽器や ふしが 1つずつ 足される だけ。ふし・形・調・テンポは かえない ＝ イントロへ もどらない。
//   かわるのは 次の 小節の 頭から〈conStage と 同じ 強さの 形〉）。
//   A班が 画面の 状態 towerStage を 出す（field.towerStage・game.towerStage。数・関数 どれでも よい。true は 4）。出て いない 間は 0（強さ 0）。
//   イベントの 曲でも よい（鳴って いる 曲が c11d_tower なら、その 場所の 曲で なくても 送る）。だんは 送らない。
//   塔の 階が ダンジョン（kind: 'dungeon'）でも 深さの 強さより towerStage が 先。0 から 数える しるし なので addFormKey0 にも 入れて おく
addFormKey0('towerStage');
export const C11D_TOWER_TRACK = 'c11d_tower';
export const TOWER_STAGES = 5;
export const towerStageOf = (game) => stageOf(game, 'towerStage', TOWER_STAGES, 0);
export function towerIntensity(stage) {
  const n = Math.max(0, Math.min(TOWER_STAGES - 1, Math.floor(Number(stage) || 0)));
  return Math.round((n / (TOWER_STAGES - 1)) * 1000) / 1000;
}

// 第4部 第1章 第3幕 F班: はかせの マシンの ボディの 色 waidamForm（B班の 戦いの pub。1 赤・2 青・3 黄）→ だん 0〜2。
//   曲 c12_waidam は 色が かわる たびに 1だん 上がる（docs/plan-part4.md の「実装メモ（第3幕 F班 … 曲）」）
addFormKey('waidamForm');

// 第4部 第1章 第4幕 F班: 水のみ竜が 水を 飲んだ 回数 drinkStage（B班の 戦いの pub。0 まだ・1 1回・2 2回 より 上）→ だん 0〜2。
//   曲 c12_gabryu は 水を 飲む たびに 1だん 強く なる（docs/plan-part4.md の「実装メモ（第4幕 F班 … 曲）」）。0 から 数える しるし
addFormKey0('drinkStage');

// 第4部 第2章 第2幕 F班: 夜の 伯爵が こうもりの むれに なって いる 間（B班の 戦いの pub `batForm`。true・1 など）は、
//   送る だんを HP の だん ＋ 4（だん 4〜7 ＝ 曲 c13_dracul の こうもりの 形）に する。本体に もどる（batForm が ない・false・0）と HP の だんに もどる。
//   HP の だん（battlePhase）は 今までと 同じく 下がらない。こうもりの 間だけ 上に ずらす ので、もどった 時は 曲が ワルツの はじめから 鳴る。
//   batForm は 形態の しるし（FORM_KEYS）では ない（HP の だんを 上げない）。くわしくは docs/plan-part4.md の「実装メモ（第2章 第2幕 F班 … 曲）」
export const SWARM_KEYS = ['batForm'];
export const SWARM_PHASE = 4;
const swarmFlag = (v) => v === true || (typeof v === 'number' && v >= 1) || (typeof v === 'string' && v !== '' && v !== '0' && v !== 'false');
export function swarmOn(enemies = []) {
  return (enemies || []).some((e) => e && e.side !== 'ally' && SWARM_KEYS.some((k) => swarmFlag(e[k])));
}
// 第4部 第2章 第3幕 F班: 西の 魔女の たつまきの 前ぶれ「ほうきを、くるくる回し始めた…」の 間（B班の 戦いの pub `whirl`。true・1 など）も、
//   こうもりと 同じ ように 送る だんを HP の だん ＋ 4（だん 4〜7 ＝ 曲 c13_witch の うずまきの 形）に する。
//   たつまきが おわる（whirl が ない・false・0）と HP の だんに もどり、曲は はじめ（ほうきに 乗りなおす）から 鳴る。
//   whirl も 形態の しるし（FORM_KEYS）では ない。くわしくは docs/plan-part4.md の「実装メモ（第2章 第3幕 F班 … 曲）」
export const WHIRL_KEYS = ['whirl'];
export function whirlOn(enemies = []) {
  return (enemies || []).some((e) => e && e.side !== 'ally' && WHIRL_KEYS.some((k) => swarmFlag(e[k])));
}
// 第4部 第3章 第2幕 F班: ドン・ガリガンが 大皿を かばって いる 間（B班の 戦いの pub `plateGuard`。true・1 など）も、
//   送る だんを HP の だん ＋ 4（だん 4〜7 ＝ 曲 c14b_giant の しずかな 所だけの 形 ＝「今は なぐらない」）に する。おわると HP の だんに もどる
export const PLATE_KEYS = ['plateGuard'];
export function plateOn(enemies = []) {
  return (enemies || []).some((e) => e && e.side !== 'ally' && PLATE_KEYS.some((k) => swarmFlag(e[k])));
}
// 第4部 第3章 第3幕 F班: 弱った ほしがり（B班の 戦いの pub `hoshiWeak`。true・1 など）の 間も だん ＋ 4（曲 c14c_hoshi の「子どもの ふしだけ」の 形）
export const HOSHI_KEYS = ['hoshiWeak'];
export function hoshiWeakOn(enemies = []) {
  return (enemies || []).some((e) => e && e.side !== 'ally' && HOSHI_KEYS.some((k) => swarmFlag(e[k])));
}
// 第4幕 F班: 大きな ほしがりに「わける」を した 数（B班の 戦いの pub `shareStep`。0 まだ・1〜4。4 ＝ さいごの 人）→ だん 4〜7
//   （曲 c14d_big の わけあう日の うた。1つ わける たびに 楽器が ふえる）。家族が 1〜3人の 時は shareStepOf(わけた 数, 人数) で 1〜4 に する
export const SHARE_KEY = 'shareStep';
export function shareStepOf(done, people) {
  const d = Math.max(0, Math.floor(Number(done) || 0));
  const n = Math.max(1, Math.floor(Number(people) || 1));
  return d <= 0 ? 0 : d >= n ? 4 : Math.max(1, Math.min(3, Math.round((d * 4) / n)));
}
export function sharePhase(phase, enemies = []) {
  let s = 0;
  for (const e of enemies || []) if (e && e.side !== 'ally') s = Math.max(s, Math.min(4, Math.floor(Number(e[SHARE_KEY]) || 0)));
  return s > 0 ? SWARM_PHASE - 1 + s : phase;
}
// 第3幕 F班: 国の しるし（曲の パートの tag）。here … 今 いる 国 ／ done … おわった 国（その 国の 楽器が ほかの 組にも とどく）
export const C14C_LANDS = ['water', 'bread', 'lamp', 'wind'];
export const C14C_TAG_TRACKS = ['c14c_road', 'c14c_hoshi'];
const C14C_BOSS_LAND = { c14c_hw: 'water', c14c_hb: 'bread', c14c_hl: 'lamp', c14c_hf: 'wind' };
export function landOfMap(mapId) {
  const m = /^c14c_(water|bread|lamp|wind)(_|$)/.exec(String(mapId || ''));
  return m ? m[1] : null;
}
export function landOfFoes(enemies = []) {
  for (const e of enemies || []) {
    const k = C14C_BOSS_LAND[String(e?.species || '').split(/[~+]/)[0]];
    if (k) return k;
  }
  return null;
}
export function landTags(here, hasFlag = () => false) {
  const done = C14C_LANDS.filter((k) => { try { return hasFlag(`c14c_h_${k}`); } catch { return false; } });
  if (!here && !done.length) return null;
  return [...new Set([...(here ? [`at:${here}`, here] : [`at:${done[0]}`]), ...done])];
}
// 第5部 第1章 第1幕 F班: 大ヤドカリの 貝（B班の 戦いの pub。shell15 'stone'・'mirror' ／ tight15 きゅうくつ ／ naked15 はだか）→ 曲 c15_hermit の だん
//   石 0（HP 半分から 1）・かがみ 2（3）・きゅうくつ 4・はだか 5。大ヤドカリが いなければ null（いつもの だん）
export function shellPhase(phase, enemies = []) {
  const e = (enemies || []).find((x) => x && x.side !== 'ally' && (x.shell15 || swarmFlag(x.naked15)));
  if (!e) return null;
  if (swarmFlag(e.naked15)) return 5;
  if (swarmFlag(e.tight15)) return 4;
  return (e.shell15 === 'mirror' ? 2 : 0) + Math.min(1, Math.max(0, Math.floor(Number(phase) || 0)));
}
// 第1章 第2幕 F班: 草山の ドスン（B班の 戦いの pub c15bKind 'dosun'・ball15b 丸まって いる・rest15b 目が 回って いる）→ 曲 c15b_boss の だん 0〜3
export function dosunPhase(phase, enemies = []) {
  const e = (enemies || []).find((x) => x && x.side !== 'ally' && x.c15bKind === 'dosun');
  if (!e) return null;
  if (swarmFlag(e.ball15b)) return 2;
  if (swarmFlag(e.rest15b)) return 3;
  return Math.min(1, Math.max(0, Math.floor(Number(phase) || 0)));
}
// 第1章 第3幕 F班: 船団（c15c_boss）。船長が 時計の 音に おびえて いる 間（戦いの pub tick15c）は だん 2。おり（c15cKind15 'cage'）は HP の だん 0・1
export function crewPhase(phase, enemies = []) {
  const e = (enemies || []).find((x) => x && x.side !== 'ally' && x.c15cKind15);
  if (!e) return null;
  if (swarmFlag(e.tick15c)) return 2;
  return Math.min(1, Math.max(0, Math.floor(Number(phase) || 0)));
}
// 第1章 第4幕 F班: 大あごの王（c15d_king。戦いの pub c15dKind15 'king'）… 大口 open15d 2・口に 骨 rest15d 3・ほえた あと roar15d／calm15d 1・はじめ 0（HP の だんは 使わない）
//   カゲバシリの長（'pack'）が 同じ 曲を 使う 時は、いつも 0（大口の 形などに ならない）
export function kingPhase(enemies = [], track = 'c15d_king') {
  const e = (enemies || []).find((x) => x && x.side !== 'ally' && x.c15dKind15);
  if (!e || track !== 'c15d_king') return null;
  if (e.c15dKind15 !== 'king') return 0;
  if (swarmFlag(e.open15d)) return 2;
  if (swarmFlag(e.rest15d)) return 3;
  return swarmFlag(e.roar15d) || swarmFlag(e.calm15d) ? 1 : 0;
}
// 第2章 第1幕: 湯気の 竜（c16a_nobose。戦いの pub c16aKind 'nobose'）… 休み rest16a・たおれた down16a 3 ／ ためて いる 湯気 heat16a 'hot' 1・'cold' 2 ／ ふつう 0（HP の だんは 使わない）
export function nobosePhase(enemies = [], track = 'c16a_nobose') {
  const e = track === 'c16a_nobose' && (enemies || []).find((x) => x && x.side !== 'ally' && x.c16aKind === 'nobose');
  if (!e) return null;
  if (swarmFlag(e.rest16a) || swarmFlag(e.down16a)) return 3;
  return e.heat16a === 'hot' ? 1 : e.heat16a === 'cold' ? 2 : 0;
}
// 第2章 第2〜4幕の 主（どれも HP の だんは 使わない。戦いの pub だけを 見る）
//   ドロドン（c16bKind 'dorodon'）: たおれた down16b 3 ／ われた こうら crack16b 0〜2
//   モフ大王（c16cKind 'mofu'）: たおれた down16c 2 ／ ふるえて いる quake16c 1
//   ヒエモエ（c16dKind 'hiemoe'）: たおれた down16d 4 ／ 湯気 steam16d 3 ／ 色 hue16d 'red' 1・'blue' 2
const lord16 = (enemies, key, kind) => (enemies || []).find((x) => x && x.side !== 'ally' && x[key] === kind);
export function lord16Phase(enemies = [], track = '') {
  if (track === 'c16b_dorodon') {
    const e = lord16(enemies, 'c16bKind', 'dorodon');
    return !e ? null : swarmFlag(e.down16b) ? 3 : Math.max(0, Math.min(2, Math.floor(Number(e.crack16b)) || 0));
  }
  if (track === 'c16c_mofu') {
    const e = lord16(enemies, 'c16cKind', 'mofu');
    return !e ? null : swarmFlag(e.down16c) ? 2 : swarmFlag(e.quake16c) ? 1 : 0;
  }
  if (track === 'c16d_hiemoe') {
    const e = lord16(enemies, 'c16dKind', 'hiemoe');
    return !e ? null : swarmFlag(e.down16d) ? 4 : swarmFlag(e.steam16d) ? 3 : e.hue16d === 'red' ? 1 : e.hue16d === 'blue' ? 2 : 0;
  }
  return null;
}
// 第3章の 主（HP の だんは 使わない。戦いの pub だけを 見る）
//   中ボスの 曲（c17_mid。c17Kind 'cleaner'・'counter'・'claw'）: たおれた down17 3 ／ 目が 回った・荷物が 落ちた（チャンス）dizzy17 2 ／ 数が ずれた slip17 1 ／ ふつう 0
//   さいごの 主（c17_boss。c17Kind 'zero'）: たおれた down17 4 ／ 音楽が 止まる 間 hush17 2 ／ 段 stage17（0・1・2）→ 番号 0・友だち 1・名前 3
export function lord17Phase(enemies = [], track = '') {
  const e = (enemies || []).find((x) => x && x.side !== 'ally' && x.c17Kind);
  if (!e) return null;
  if (track === 'c17_mid') return swarmFlag(e.down17) ? 3 : swarmFlag(e.dizzy17) ? 2 : swarmFlag(e.slip17) ? 1 : 0;
  if (track === 'c17_boss') {
    const n = Math.floor(Number(e.stage17)) || 0;
    return swarmFlag(e.down17) ? 4 : swarmFlag(e.hush17) ? 2 : n >= 2 ? 3 : n === 1 ? 1 : 0;
  }
  return null;
}
// 第6部 第1章 第1幕の 主（HP の だんは 使わない。戦いの pub だけを 見る。shared/battle-c18a.js）
//   中ボス（c18_mid。c18Kind 'ikari'）: mode18 'stand' 0・'down' 1（下ろして いる）・'lift' 2（引き上げる ＝ 攻めどき）
//   ボス（c18_boss。c18Kind 'nomi'）: pos18（人ごとの 所。0 遠い・1 近い・2 口の 前・3 口の 中）の いちばん 近い 人 → だん 0〜2 ／ 終わった down18 3
//   第2幕 中ボス（c18_mid を つかう。c18Kind 'tsuna'）: blade18 刃を 上げて いる 1 ／ open18 攻めどき 2 ／ ほか 0
//   第2幕 ボス（c18b_boss。c18Kind 'koe'）: rest18（響き合い・攻めどき）1 ／ 終わった down18 2 ／ ほか 0。びんの 中の 声は koe18Tags
//   第3幕 中ボス（c18_mid を つかう。c18Kind 'hikui'）: dark18 だれも 灯を かかげて いない 1 ／ open18 攻めどき 2 ／ ほか 0
//   第3幕 ボス（c18c_boss。c18Kind 'hokorobi'）: down18 3 ／ shut18 口が ふさがって いる 1 ／ broke18 針が 折れて いる 2 ／ ほか 0。ぬい目の 数は seam18Tags
//   第4幕 中ボス（c18_mid を つかう。c18Kind 'karisu'）: creak18 細い 枝が 鳴って いる（もう 一度で 折れる）1 ／ open18 落ちた ＝ 攻めどき 2 ／ ほか 0
//   第4幕 ボス（c18d_boss。c18Kind 'ikizumari'・寄り道の 'ooiki'）: down18 4 ／ open18 帆が 大きく ゆるんだ（loose18 が 2 から）1 ／ tome18 息を 止めて いる 2 ／ fast18 半分より 後 3 ／ ほか 0。胸の 風は chest18Tags
export function lord18Phase(enemies = [], track = '') {
  const e = (enemies || []).find((x) => x && x.side !== 'ally' && x.c18Kind);
  if (!e) return null;
  if (track === 'c18_mid' && e.c18Kind === 'tsuna') return swarmFlag(e.open18) ? 2 : swarmFlag(e.blade18) ? 1 : 0;
  if (track === 'c18_mid' && e.c18Kind === 'hikui') return swarmFlag(e.open18) ? 2 : swarmFlag(e.dark18) ? 1 : 0;
  if (track === 'c18_mid' && e.c18Kind === 'karisu') return swarmFlag(e.open18) ? 2 : swarmFlag(e.creak18) ? 1 : 0;
  if (track === BACK19_TRACK) return swarmFlag(e.down18) ? 3 : swarmFlag(e.open18) ? 1 : swarmFlag(e.fast18) ? 2 : 0;
  if (track === ROOT19_TRACK) return swarmFlag(e.down18) ? 3 : swarmFlag(e.open18) ? 1 : swarmFlag(e.fast18) ? 2 : 0;
  if (track === IKI6_TRACK) return swarmFlag(e.down18) ? 4 : swarmFlag(e.open18) ? 1 : swarmFlag(e.tome18) ? 2 : swarmFlag(e.fast18) ? 3 : 0;
  if (track === TEAR6_TRACK) return swarmFlag(e.down18) ? 3 : swarmFlag(e.shut18) ? 1 : swarmFlag(e.broke18) ? 2 : 0;
  if (track === KOE6_TRACK) return swarmFlag(e.down18) ? 2 : swarmFlag(e.rest18) ? 1 : 0;
  if (track === 'c18_mid') return e.mode18 === 'lift' ? 2 : e.mode18 === 'down' ? 1 : 0;
  if (track === 'c18_boss') return swarmFlag(e.down18) ? 3 : Math.min(2, Math.max(0, ...Object.values(e.pos18 || {}).map((n) => Math.floor(Number(n)) || 0)));
  return null;
}
// 第2章 第1幕 ボス（c19_boss。c18Kind 'nekosogi'・'nagaame'）: down18 3 ／ open18 今だ 1 ／ fast18 半分より 後 2 ／ ほか 0
export const ROOT19_TRACK = 'c19_boss';
const root19 = (enemies) => (enemies || []).find((x) => x && x.side !== 'ally' && ['nekosogi', 'nagaame'].includes(x.c18Kind));
// ねこそぎ: me19 の 所ごとに 芽から me1〜me3・実で mi1〜mi3、ひげが のびた hige、実の 力を もつ 人が いる big ／ ながあめ: 今の 空が どしゃ降り zaa、つぎが 雷 kami。ボスが いなければ null
export function root19Tags(enemies = []) {
  const e = root19(enemies);
  if (!e) return null;
  if (e.c18Kind === 'nagaame') return [e.sky19?.[0] === 'zaa' && 'zaa', e.sky19?.[1] === 'kami' && 'kami'].filter(Boolean);
  return [...(e.me19 || []).slice(0, 3).flatMap((v, i) => [v >= 1 && `me${i + 1}`, v >= 3 && `mi${i + 1}`]), Number.isFinite(e.hige19) && 'hige', e.big19?.length > 0 && 'big'].filter(Boolean);
}
// 第2章 第2幕 ボス（c19_boss2。c18Kind 'nariyamazu'・'kusuburi'）: だんは c19_boss と 同じ（down18 3 ／ open18 1 ／ fast18 2 ／ ほか 0）
export const BACK19_TRACK = 'c19_boss2';
const back19 = (enemies) => (enemies || []).find((x) => x && x.side !== 'ally' && ['nariyamazu', 'kusuburi'].includes(x.c18Kind));
const bothOn = (e) => e.kemu19?.length > 1 && e.kemu19.every((id) => String(id) === String(e.id));
// 鳴りやまず: いつも nari・三つ 重なった 人が いる oto3・耳を すまして いる mimi ／ くすぶり: いつも kusu・火が 赤い aka・けむりが 二つとも ボスに kemu。ボスが いなければ null
export function back19Tags(enemies = []) {
  const e = back19(enemies);
  if (!e) return null;
  if (e.c18Kind === 'nariyamazu') return ['nari', Object.values(e.oto19 || {}).some((x) => x?.[1] >= 3) && 'oto3', swarmFlag(e.mimi19) && 'mimi'].filter(Boolean);
  return ['kusu', e.iro19 === 'aka' && 'aka', bothOn(e) && 'kemu'].filter(Boolean);
}
// 戦いの 音（sfx-c19b.js）: 前の 状態と くらべて、かわった 時に 1つだけ。was … 前の back19State
export function back19State(enemies = []) {
  const e = back19(enemies);
  if (!e) return null;
  return { k: e.c18Kind, down: swarmFlag(e.down18), open: swarmFlag(e.open18), mimi: swarmFlag(e.mimi19), oto: Object.fromEntries(Object.entries(e.oto19 || {}).map(([id, x]) => [id, `${x[0]}:${x[1]}`])), iro: e.iro19 || null, kemu: (e.kemu19 || []).map(String).sort().join() };
}
export function back19Sound(was, now) {
  if (!was || !now || was.k !== now.k || now.down) return null;
  if (now.k === 'kusuburi') {
    if (now.open && !was.open) return 'c19b_seki';
    if (was.iro === 'aka' && now.iro === 'shiro') return 'c19b_haze';
    return now.kemu !== was.kemu && !was.open ? 'c19b_aogu' : null;
  }
  if (now.mimi && !was.mimi) return 'c19b_mimi';
  if (was.mimi && !now.mimi) return now.open ? null : 'c19b_kaeru'; // 何も 返らなかった 時は 静かな まま
  const n = Object.keys(now.oto).filter((id) => now.oto[id] !== was.oto[id]).map((id) => Number(now.oto[id].split(':')[1]) || 0);
  return n.length && Math.max(...n) > 0 ? ['c19b_kasanaru', 'c19b_kasanaru2', 'c19b_kasanaru3'][Math.min(3, Math.max(...n)) - 1] : null;
}
// びんに 入った 声（jars18）の ふしだけ 重ねる。響き合いと 終わった あとは 三つとも。ボスが いなければ null
export const KOE6_TRACK = 'c18b_boss';
const KOE6_VOICES = ['atk', 'heal', 'def'];
export function koe18Tags(enemies = []) {
  const e = (enemies || []).find((x) => x && x.side !== 'ally' && x.c18Kind === 'koe');
  if (!e) return null;
  return swarmFlag(e.rest18) || swarmFlag(e.down18) ? KOE6_VOICES : KOE6_VOICES.filter((k) => (e.jars18 || []).includes(k));
}
// ぬい目（seam18 … 今の 数、need18 … 口が ふさがる 数。8 か 6）→ ふしの 小節 s1〜s8（いっぱいに なると いつも 8つ ぜんぶ）。ボスが いなければ null
export const TEAR6_TRACK = 'c18c_boss';
export function seam18Tags(enemies = []) {
  const e = (enemies || []).find((x) => x && x.side !== 'ally' && x.c18Kind === 'hokorobi');
  if (!e) return null;
  const need = Math.max(1, Number(e.need18) || 8), n = Math.max(0, Math.min(8, Math.floor(((Number(e.seam18) || 0) * 8) / need + 1e-9)));
  return Array.from({ length: n }, (_, i) => `s${i + 1}`);
}
// 帆の 上（c18c_sail）: 今 いる 面の 帆が 'tight' 張って いる → haru ／ 'loose' ゆるんで いる → yurumu ／ ほか → どちらも 鳴らない
export const SAIL6_TRACK = 'c18c_sail';
export const sail18Tags = (state) => (state === 'tight' ? ['haru'] : state === 'loose' ? ['yurumu'] : []);
// 胸の 風（ボスの mune18 { 人の id: 0〜3 }。人の じゅんは 味方の ならび）→ 1 で 1枚、2 で もう1枚。吐いて 0 に なると、その人の 音が はがれる。だれかが あと 1つで むせる（cap18 − 1）なら full
//   5人め からは、はじめの 人に もどって 重ねる（多い 方）。寄り道の 大息づまり（dim18）は 数を かくす 戦いなので、いつも おなじ 2枚。ボスが いなければ null
export const IKI6_TRACK = 'c18d_boss';
export function chest18Tags(combatants = []) {
  const list = [...(combatants || [])].filter(Boolean), e = list.find((x) => x.side !== 'ally' && ['ikizumari', 'ooiki'].includes(x.c18Kind));
  if (!e) return null;
  if (e.c18Kind === 'ooiki' || swarmFlag(e.dim18)) return ['m11', 'm21'];
  const m = e.mune18 || {}, ids = list.filter((x) => x.side === 'ally' && x.id in m).map((x) => x.id), all = (ids.length ? ids : Object.keys(m)).map((id) => m[id]), full = (Number(e.cap18) || 4) - 1;
  const n = [0, 0, 0, 0];
  all.forEach((v, i) => { n[i % 4] = Math.max(n[i % 4], Math.floor(Number(v)) || 0); });
  return [...n.flatMap((v, i) => [v >= 1 && `m${i + 1}1`, v >= 2 && `m${i + 1}2`]), n.some((v) => v >= full) && 'full'].filter(Boolean);
}
// 幹（c18d_trunk）: 木の 息が 'up' 上がって いる → omote ／ 'stop' 止まって いる・もどる → ura ／ ほか → null（両方 鳴る）
export const TRUNK6_TRACK = 'c18d_trunk';
export const iki18Tags = (state) => (state === 'up' ? ['omote'] : state === 'stop' ? ['ura'] : null);
export function swarmPhase(phase, on) {
  const n = Math.max(0, Math.min(3, Math.floor(Number(phase) || 0)));
  return on ? SWARM_PHASE + n : Math.max(0, Math.floor(Number(phase) || 0));
}
// 第4部 第2章 第4幕 F班: ほしがりの影が うばった 約束の しるしの 数（B班の 戦いの pub `stolenSeals`。0〜4）だけ、
//   送る だんを HP の だん ＋ うばった 数（7まで）に する（曲 c13_shadow は 1だんずつ 強く なる）。
//   しるしを 取りもどすと 数が へって、だんも もどる。HP の だん（battlePhase）は 今までと 同じく 下がらない。
//   stolenSeals も 形態の しるし（FORM_KEYS）では ない（下がる ことが ある ため）。くわしくは docs/plan-part4.md の「実装メモ（第2章 第4幕 F班 … 曲）」
export const SEAL_KEYS = ['stolenSeals'];
export const SEAL_MAX = 4;
// しるしの 数（0〜4）。どの 敵にも 出て いない 時は null
export function sealsOf(enemies = []) {
  let n = null;
  for (const e of enemies || []) {
    if (!e || e.side === 'ally') continue;
    for (const k of SEAL_KEYS) {
      if (e[k] === null || e[k] === undefined || e[k] === '') continue;
      const v = Number(e[k]);
      if (Number.isFinite(v)) n = Math.max(n ?? 0, Math.max(0, Math.min(SEAL_MAX, Math.floor(v))));
    }
  }
  return n;
}
export function sealPhase(phase, seals) {
  const n = Math.max(0, Math.floor(Number(phase) || 0));
  return seals === null || seals === undefined ? n : Math.min(7, Math.min(3, n) + seals);
}

// 形態の しるしが ない 魔物は null
function formStage(c) {
  let n = null;
  for (const k of FORM_KEYS) {
    const v = Number(c[k]);
    if (Number.isFinite(v) && v >= 1) n = Math.max(n ?? 0, v - 1);
  }
  for (const k of FORM_KEYS0) {
    if (c[k] === null || c[k] === undefined || c[k] === '') continue;
    const v = Number(c[k]);
    if (Number.isFinite(v) && v >= 0) n = Math.max(n ?? 0, Math.floor(v));
  }
  if (c.p2) n = Math.max(n ?? 0, 1);
  return n;
}

// 1体の ボスの だん: 形態の しるし・その 魔物の 段階（MONSTERS の phases の hpBelow）・どちらも ない ときは HP 半分で 1
export function bossStage(c, monsters = {}) {
  if (!c) return 0;
  const form = formStage(c);
  const r = hpRate(c);
  const phases = monsters[c.species]?.phases;
  let hp = 0;
  if (r !== null) {
    if (Array.isArray(phases) && phases.length) hp = phases.filter((p) => Number.isFinite(p?.hpBelow) && r < p.hpBelow).length;
    else if (form === null) hp = r < 0.5 ? 1 : 0;
  }
  return Math.max(0, Math.min(3, Math.max(form ?? 0, hp)));
}

// 戦いの だん（ボス戦だけ）。ボスの しるしの ある 敵（なければ HP の いちばん 多い 敵）の だんの 大きい 方。
//   prev より 下げない（回復で テンポが 行ったり 来たり しない ように）
export function battlePhase({ boss = false, enemies = [], monsters = {}, prev = 0 } = {}) {
  if (!boss) return 0;
  const live = enemies.filter((e) => e && e.side !== 'ally' && e.alive !== false);
  let list = live.filter((e) => e.boss || monsters[e.species]?.boss);
  if (!list.length && live.length) list = [live.reduce((a, b) => ((Number(b.maxHp) || 0) > (Number(a.maxHp) || 0) ? b : a))];
  let n = 0;
  for (const e of list) n = Math.max(n, bossStage(e, monsters));
  return Math.max(prev || 0, n);
}

// ───────────── ダンジョンの 深さ ─────────────
// マップの id から 「なかま（同じ ダンジョン）」と 階の 番号を 出す。
//   cave_b1・tower_2f・mine3・peak_top・tokei_10f・c7_temple_3f_now など。てっぺん（top・boss）は いちばん 上の 階の つぎ
export function floorKey(id) {
  const s = String(id || '').replace(/_(now|past)$/, '');
  let m = /^(.*?)_(top|boss)$/.exec(s);
  if (m) return { group: m[1], n: Infinity };
  m = /^(.*?)_?b?(\d+)f?$/.exec(s);
  if (m && m[1]) return { group: m[1].replace(/_$/, ''), n: Number(m[2]) };
  return null;
}

// maps（{ id, kind, past } の ならび）→ Map(id → { floor（1から）, floors })。ダンジョンだけ。
//   千年前（past: true）と 今の すがたは べつの ダンジョン
export function buildFloorIndex(maps) {
  const groups = new Map();
  for (const m of maps || []) {
    if (!m || m.kind !== 'dungeon') continue;
    const k = floorKey(m.id);
    if (!k) continue;
    const g = `${k.group}|${m.past === true ? 'past' : 'now'}`;
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push({ id: m.id, n: k.n });
  }
  const out = new Map();
  for (const list of groups.values()) {
    const ns = [...new Set(list.map((x) => x.n))].sort((a, b) => a - b);
    for (const x of list) out.set(x.id, { floor: ns.indexOf(x.n) + 1, floors: ns.length });
  }
  return out;
}

// 階 → 強さ（最初の 階 0.4 → 最後の 階 1.0 を 直線で）。階が わからない・1〜2階しか ない 所は 1
//   B2 との やくそく: 0 … メロディ・ベース・軽い きざみ ／ 0.55 … しっかりした たいこ ／ 0.8 … 対旋律
export const DEPTH_MIN = 0.4;
export function depthIntensity(floor, floors) {
  const f = Number(floor), n = Number(floors);
  if (!Number.isFinite(f) || !Number.isFinite(n) || n <= 2 || f < 1) return 1;
  const v = DEPTH_MIN + ((1 - DEPTH_MIN) * (Math.min(f, n) - 1)) / (n - 1);
  return Math.round(v * 1000) / 1000;
}

// 第80回: 時の広間（c8r_hall）の 強さ ＝ クリアした つばさの 数（物語の しるし）。0こ 0.4 → 4こ 1.0
//   曲の 強さの 段（audio-c8r.js）: 0.4 ベル・きざみ ／ 0.55 ＋ 低音 ／ 0.7 ＋ のばし ／ 0.85 ＋ 笛 ／ 1.0 ＋ ハープ・たいこ
export const HALL_TRACK = 'c8r_hall';
export const HALL_WING_FLAGS = ['c8w_moon', 'c8w_fire', 'c8w_iron', 'c8w_ice'];
export function hallIntensity(hasFlag = () => false) {
  let n = 0;
  for (const f of HALL_WING_FLAGS) {
    try { if (hasFlag(f)) n++; } catch { /* */ }
  }
  return Math.round((DEPTH_MIN + ((1 - DEPTH_MIN) * n) / HALL_WING_FLAGS.length) * 1000) / 1000;
}

// 第4部 第3章 第2幕 F班: まつりの 曲（c14b_fair）の 強さ ＝ 集めた 歌の 行の 数（0〜4）。1行 集める たびに 楽器が 1つ ふえる（audio-c14b.js の FAIR_LAYERS）
export const FAIR_TRACK = 'c14b_fair';
export const FAIR_SONG_FLAGS = ['c14b_v_water', 'c14b_v_bread', 'c14b_v_lamp', 'c14b_v_wind'];
export function fairIntensity(hasFlag = () => false) {
  let n = 0;
  for (const f of FAIR_SONG_FLAGS) {
    try { if (hasFlag(f)) n++; } catch { /* */ }
  }
  return Math.round((0.2 + 0.2 * n) * 10) / 10;
}

// 第5部 第1章 第1幕 F班: 野営地の 曲（c15_camp）の 強さ ＝ 物語の しるしの 数（0〜4）。0.2 ずつ 楽器が ふえる（audio-c15a.js の CAMP5_LEVELS）
export const CAMP5_TRACK = 'c15_camp';
export const CAMP5_FLAGS = ['c15a_hatch', 'c15a_grass', 'c15a_mid', 'c15_act1'];
export function campIntensity(hasFlag = () => false) {
  let n = 0;
  for (const f of CAMP5_FLAGS) {
    try { if (hasFlag(f)) n++; } catch { /* */ }
  }
  return Math.round((0.2 + 0.2 * n) * 10) / 10;
}

// 第5部 第1章 第2幕 F班: 草の 海の 曲（c15b_sea）の 強さ ＝ 太鼓（map.drum15 { x, y }）までの 近さ。45マスより 遠い 0.4 → 0.6 → 0.8 → 14マスより 近い 1
//   太鼓の ない 地図（岩・丸い 所）と、1つめの 見晴らし岩に 着いた あと（c15b_view）は 0.8。村の けむりを 見た あと（c15_act2）は 1
export const SEA5_TRACK = 'c15b_sea';
export function seaIntensity(drum, me, hasFlag = () => false) {
  try { if (hasFlag('c15_act2')) return 1; if (hasFlag('c15b_view')) return 0.8; } catch { /* */ }
  if (!drum || !me) return 0.8;
  const d = Math.hypot(drum.x + 0.5 - me.x, drum.y + 0.5 - me.y);
  return d < 14 ? 1 : d < 28 ? 0.8 : d < 45 ? 0.6 : 0.4;
}
// 首長の 背中の 上（c15b_back）の だん: 夕方 0・星 1・朝 2。lt … その 場面の 時こく（0〜1。field.qs.lt）。場面の 外では、背中の 1日が すぎて いれば 朝
export const BACK5_TRACK = 'c15b_back';
export function backPhase(lt, hasFlag = () => false) {
  if (Number.isFinite(lt)) return lt >= 0.93 || lt < 0.3 ? 2 : lt >= 0.69 ? 1 : 0;
  try { return hasFlag('c15b_back') ? 2 : 0; } catch { return 0; }
}

// 第1章 第3幕 F班: 村の 曲（c15c_village）は 太鼓の 合図を おぼえる 前 0.6 → おぼえた 0.8 → お祝いの あと 1 ／ 密林の 曲（c15c_jungle）は 滝の 地図だけ 1 ／ 船団の 曲（c15c_boss）は フィールドでは いつも しのび足（だん 3）
export const VILLAGE5_TRACK = 'c15c_village';
export function villageIntensity(hasFlag = () => false) {
  try { return hasFlag('c15c_feast') ? 1 : hasFlag('c15c_words') ? 0.8 : 0.6; } catch { return 0.6; }
}
export const JUNGLE5_TRACK = 'c15c_jungle';
export const jungleIntensity = (mapId) => (mapId === 'c15c_fall' ? 1 : 0.7);
export const CREW5_TRACK = 'c15c_boss';
export const CREW5_FIELD = 3;
// 第1章 第4幕 F班: 骨の 谷の 曲（c15d_bone）… 谷 0.5・奥 0.75・王が 前を 通る 間（場面の field.qs.kg）1
export const BONE5_TRACK = 'c15d_bone';
export const boneIntensity = (mapId, king) => (king ? 1 : mapId === 'c15d_deep' ? 0.75 : 0.5);
// 走る 朝と 夜空の 曲（c15d_run）の だん: 朝日 0・夜明け前 1・走り出す 2・夜空 3。lt … その 場面の 時こく（field.qs.lt。0.97 夜明け前 → 1 → 0.06 朝）
//   場面の 外: 走った あと（c15d_ride）は 夜なら 夜空・昼なら 朝日。まだなら 夜明け前
export const RUN5_TRACK = 'c15d_run';
export function runPhase(lt, night = false, hasFlag = () => false) {
  if (Number.isFinite(lt)) return lt >= 0.995 || lt < 0.5 ? 0 : lt >= 0.975 ? 2 : 1;
  try { return hasFlag('c15d_ride') ? (night ? 3 : 0) : 1; } catch { return 1; }
}

// 第2章 第1幕: 湯けむりの 谷の 曲（c16a_valley）は 湯が できると（c16a_bath）太鼓が ふえる ／ 洞くつの 曲（c16a_cave）は 奥（c16a_cave_2）で 声と 太鼓
export const STEAM5_TRACK = 'c16a_valley';
export function steamIntensity(hasFlag = () => false) { try { return hasFlag('c16a_bath') ? 1 : 0.7; } catch { return 0.7; } }
export const STEAMCAVE5_TRACK = 'c16a_cave';
// 第2章 第2〜4幕の 土地の 曲: 火の 山は 子どもの 竜の 火が 大きく なると（c16_act2）太鼓と ベル ／ 氷の 山は 坂の 灯り（c16c_l1〜l5。リーダーの 印）1つに 楽器 1つ ／ 光る 森は 地図ごと
export const LAND16_TRACKS = ['c16b_volcano', 'c16c_ice', 'c16d_forest'];
const ICE16_LEVELS = [0.4, 0.5, 0.6, 0.7, 0.8, 1], FOREST16_LEVELS = { c16d_1: 0.6, c16d_2: 0.8, c16d_3: 1, c16d_4: 0.6 };
export function land16Intensity(mapId, hasFlag = () => false) {
  const on = (f) => { try { return !!hasFlag(f); } catch { return false; } };
  return { c16b_volcano: on('c16_act2') ? 1 : 0.7, c16c_ice: ICE16_LEVELS[[1, 2, 3, 4, 5].filter((i) => on(`c16c_l${i}`)).length], c16d_forest: FOREST16_LEVELS[mapId] ?? 0.6 };
}
// 第3章の 土地の 曲: 風鈴の 森（c17a）は 第1幕の あと（c17_act1）声と 遠い 太鼓 ／ 子守り歌（c17b）は ゆりかごの 間 0.6・船の 庭 1（みんなの 声）
export const LAND17_TRACKS = ['c17a', 'c17b'];
export function land17Intensity(mapId, hasFlag = () => false) {
  const on = (f) => { try { return !!hasFlag(f); } catch { return false; } };
  return { c17a: on('c17_act1') ? 1 : 0.7, c17b: mapId === 'c17b_garden' ? 1 : 0.6 };
}
// 第3幕の 色の ない 大地（c17c）: 名前を よんだ 所の しるし（C17C_CALLS）だけ、その 土地の 楽器を 鳴らす。まだ 0こ なら []（遠くの うただけ）
//   だん: 場面の field.qs.song17（歌だけが 近い）1 ／ 相棒が 浮いた あと（C17C_FLOAT）2 … 七つ ぜんぶ ／ ほかは 0
export const NAME17_TRACK = 'c17c';
export function name17State(qs = null, hasFlag = () => false) {
  const on = (f) => { try { return !!hasFlag(f); } catch { return false; } };
  const phase = qs?.song17 ? 1 : on(C17C_FLOAT) ? 2 : 0;
  return { phase, tags: Object.keys(C17C_CALLS).filter((k) => phase === 2 || on(C17C_CALLS[k])) };
}
// 第4幕の 終わりの 曲（c17_end）: 場面の field.qs.end17 … 'names'（一覧）・'hush'（さいごの 1枚から あと）・'dawn'（大地の 名前が 決まった）・'title'（題）
//   一覧の 間は qs.names17（出た 札 ÷ ぜんぶの 札。0〜1）で 楽器が ふえる。end17 が ない 間は 何も 送らない（場面と 場面の あいだで、勝手に 題へ 進まない ように）
export const END17_TRACK = 'c17_end';
// 今の だん: 名前の 一覧が 出て いる 間は f.end17（render/c17d-names.js）→ 台本の 役者 end17_hush・end17_dawn・end17_title → 遊びの qs
export const end17Of = (f) => f?.end17 || (['title', 'dawn', 'hush'].map((k) => f?.actors?.has?.(`end17_${k}`) && { end17: k }).find(Boolean) || null) || f?.qs;
const END17_PHASE = { title: 0, names: 1, hush: 2, dawn: 3 }, END17_STEPS = [0.2, 0.35, 0.5, 0.65, 0.8];
export function end17State(qs = null) {
  const phase = END17_PHASE[qs?.end17];
  if (phase === undefined) return null;
  const p = Math.max(0, Math.min(1, Number(qs.names17) || 0));
  return { phase, intensity: phase === 1 ? END17_STEPS[Math.min(END17_STEPS.length - 1, Math.floor(p * END17_STEPS.length))] : 1 };
}
// 第6部 第1章 第1幕: 重なった 山の 曲（c18_wreck）は、上の 階ほど 楽器が ふえる（c18a_wreck_1〜4 → 0.4・0.6・0.8・1。ほかの 所は 1）
export const WRECK6_TRACK = 'c18_wreck';
// 第2幕: びんの 山の 曲（c18b_bottle）は、上の 階ほど ふしが 重なる（c18b_bottle_1〜3 → 0.4・0.7・1。ほかの 所は 1）
export const BOTTLE6_TRACK = 'c18b_bottle';
export function bottleIntensity(mapId) {
  const m = /^c18b_bottle_(\d+)/.exec(String(mapId || ''));
  return m ? [0.4, 0.7, 1][Math.max(0, Math.min(2, Number(m[1]) - 1))] : 1;
}
// 第2幕: たなの 曲（c18b_shelf）は、場面が 終わった あと（印 c18b_m_shelf）だけ だん 2（44の あとに 17拍の 休み）。場面の 間は 送らない（台本の ['bgm', id, { phase: 1 }] の まま）
export const SHELF6_TRACK = 'c18b_shelf';
export const shelfPhase = (hasFlag = () => false) => (hasFlag('c18b_m_shelf') ? 2 : null);
export function wreckIntensity(mapId) {
  const m = /^c18a_wreck_(\d+)/.exec(String(mapId || ''));
  return m ? [0.4, 0.6, 0.8, 1][Math.max(0, Math.min(3, Number(m[1]) - 1))] : 1;
}
// 風の 音: 重なった 山と その 上だけ（下の 浜は、わざと 風が ない）。いちばん 上は、c18_birds が 鳴って いる 間と 主の あと（c18a_eater）は 風も 止まる ＝ はじめの 7秒が 本当の 無音に なる
export function wind18(mapId, hasFlag = () => false, music = null) {
  const id = String(mapId || '');
  if (music === 'c18_birds') return false;
  return /^c18a_wreck_\d/.test(id) || (id === 'c18a_top' && !hasFlag('c18a_eater'));
}
// 第2章 第1幕: 種の 島は おくへ 行くほど 土地の ふしが ふえる。雨の 島の 船の 腹の 下（2）は ピアノだけ
export const land19Intensity = (mapId) => ({ c19a_tane_1: 0.6, c19a_tane_2: 0.8, c19a_ame_2: 0.5 })[mapId] ?? 1;
// 第2幕（docs/part6-c19b.md の 9）: 音の 島は、音が 帰った 後（c19b_m_shizuka）0.5（返る 音が ぬける）・夕けむりの 島は、宿の 中（2 の 右下の 部屋）だけ 0.4
export const land19bIntensity = (mapId, x, y, has) => (/^c19b_oto_/.test(mapId) ? (has?.('c19b_m_shizuka') ? 0.5 : 1) : mapId === 'c19b_kemuri_2' && x >= 28 && y >= 39 ? 0.4 : 1);
// 場面が 強さを きめて いる 間（['bgm', その 場所の 曲, { level }]）は、それを そのまま。'resume' で 場所の 強さに もどる
export const level19 = (game, track, base) => (game?.scriptBgm === track && Number.isFinite(game.scriptLevel) ? game.scriptLevel : base);
export const steamCaveIntensity = (mapId) => (mapId === 'c16a_cave_2' ? 1 : 0.6);

// 第4部 第3章 第4幕 F班: 谷の いちばん 下の 曲（c14d_deep）。1階（c14d_deep_1）0 暗い 形 ／ 2階 1 明るい 形。ほかの 所では 送らない（台本の ['bgm', id, { phase }] の まま）
export const DEEP_TRACK = 'c14d_deep';
export function deepPhase(mapId) {
  const m = /^c14d_deep_(\d+)$/.exec(String(mapId || ''));
  return m ? (Number(m[1]) >= 2 ? 1 : 0) : null;
}

// その マップの 階（宝の地図の 洞窟は map.tm に 階と 階の 数が ある）
export function floorOf(mapId, map, index) {
  if (map?.tm && Number.isFinite(map.tm.floor) && Number.isFinite(map.tm.floors)) return { floor: map.tm.floor, floors: map.tm.floors };
  return index?.get(mapId) || null;
}

// ───────────── 昼と 夜 ─────────────
// 屋外の フィールドだけ 夜に なる。ダンジョン・建物の 中・戦い・夜専用の 曲が ある 所（bgmAt で 夜に 曲が かわる）は 'day'
export function timeOfDayFor({ inBattle = false, kind = 'field', indoor = false, night = false, hasNightTrack = false } = {}) {
  if (inBattle || kind !== 'field' || indoor || hasNightTrack) return 'day';
  return night ? 'night' : 'day';
}

// 屋根の 下（家の 中）。field.js の drawRoof と 同じ きまり
export function underRoof(map, x, y) {
  for (const r of map?.roofs || []) {
    if (x >= r.x + 1 && x < r.x + r.w - 1 && y >= r.y + 1 && y < r.y + r.h) return true;
  }
  return false;
}

// ───────────── まわりの音 ─────────────
// 場所の 名前（areaName）で きめる 所
export const AMBIENCE_BY_AREA = {
  // 港・海辺の 町・村
  'カモメ港': 'waves', 'ナギの村': 'waves',
  // 市場の ある 大きな 町
  'ルミナの町': 'market', '王都サファラ': 'market', '緑の王国': 'market',
  // 雪・高い 所の 町・村
  '竜守りの村': 'wind', '温泉の里ユノハ': 'wind', '鉱山の町カナトコ': 'wind', '白雪の里': 'wind',
  'ハネノの町': 'wind', '星読みの里': 'wind', '砂の港ドゥナ': 'wind',
};

// マップごとに きめる 所（場所の 名前に ない 時）
export const AMBIENCE_BY_MAP = {
  // 野営・たき火（星竜山の 山小屋の だんろ）
  peak3: 'fire',
  sea: 'waves', c7s_sea: 'waves', sea_cave: 'waves',
  north: 'wind', c7i_snow: 'wind', kumoi: 'wind', hanono: 'wind', hoshiyomi: 'wind',
  peak1: 'wind', peak5: 'wind', peak_top: 'wind',
};

// 洞窟の しずく（くらい 洞窟・鉱山・古井戸・氷の 洞窟）
const DRIP_BGM = new Set(['cave', 'mine']);
const DRIP_MAPS = new Set(['north_well', 'ice_cave1', 'ice_cave2', 'peak2', 'peak4']);

// weather … 今の 天気（field.weatherKind()）。雨は 'rain'、ふぶき・砂あらしは 'wind'
export function ambienceFor({ mapId = '', map = null, area = '', weather = null } = {}) {
  if (weather === 'rain') return 'rain'; // 第143回: 雨の 日は どこの 町でも 雨の 音
  if (area && Object.prototype.hasOwnProperty.call(AMBIENCE_BY_AREA, area)) return AMBIENCE_BY_AREA[area];
  if (Object.prototype.hasOwnProperty.call(AMBIENCE_BY_MAP, mapId)) return AMBIENCE_BY_MAP[mapId];
  if (weather === 'blizzard' || weather === 'sandstorm' || weather === 'wind') return 'wind';
  if (map?.kind === 'dungeon' && !map.indoor && (DRIP_MAPS.has(mapId) || (DRIP_BGM.has(map.bgm) && !String(mapId).startsWith('fq_')))) return 'cave_drip';
  return null;
}

// ───────────── つなぐ（ゲームから よぶ）─────────────
// audio … GameAudio（または テストの にせもの）。deps … { tracks, maps, monsters }
//   どれも 同じ 値を 何度も 送らない。曲が かわった（audio.music が 新しく なった）ら 曲の 値は 送りなおす
export class SceneAudio {
  constructor(audio, { tracks = {}, maps = null, monsters = {} } = {}) {
    this.audio = audio;
    this.tracks = tracks;
    this.maps = maps;
    this.monsters = monsters;
    this.floorIndex = null;
    this.music = undefined;
    this.sent = {};
    this.amb = undefined;
    this.pinch = false;
    this.phase = 0;
    this.nextField = 0;
  }

  has(id) { return !!this.tracks?.[id]; }

  floors() {
    if (!this.floorIndex) this.floorIndex = buildFloorIndex(this.maps ? Object.values(this.maps) : []);
    return this.floorIndex;
  }

  // 曲が かわったら 送った 値を わすれる
  watchTrack() {
    const m = this.audio.music || null;
    if (m === this.music) return false;
    this.music = m;
    this.sent = {};
    return true;
  }

  send(key, value, call) {
    if (this.sent[key] === value) return;
    this.sent[key] = value;
    call(value);
  }

  // しるし（同じ ならびは 送りなおさない）
  sendTags(list) {
    this.send('tags', list ? list.join(',') : '', (v) => this.audio.setTags?.(v ? v.split(',') : null));
  }

  // lv … 重ねの 大きさ（雨の 島の 雨 rain19 だけ。music-rain19.js）
  setAmbience(id, lv = null) {
    const v = this.hidden && id === RAIN19 ? null : id || null, k = v && lv ? lv.join(',') : '';
    if (this.amb === v && (this.ambLv || '') === k) return;
    this.amb = v;
    this.ambLv = k;
    if (v && lv) this.audio.playAmbience(v, lv);
    else if (v) this.audio.playAmbience(v);
    else this.audio.stopAmbience();
  }

  // 画面が 閉じた・もどった: 雨は 止める（もどった 後は、つぎの syncField・battleTick が また 鳴らす）
  setHidden(on) {
    this.hidden = !!on;
    if (this.hidden && this.amb === RAIN19) this.setAmbience(null);
    this.nextField = 0;
  }

  // ── 戦い ──
  battleTrack({ snap = {}, boss = false, story = false, mapId = '', map = null } = {}) {
    return battleBgm({ snapBgm: snap.bgm || null, boss, story, mapId, map, enemies: (snap.combatants || []).filter((c) => c.side === 'enemy'), monsters: this.monsters, has: (id) => this.has(id) });
  }

  // 戦いが はじまった（曲を 鳴らした あと）
  // look … その 日の 天気の 絵（第143回。雨の 日の 戦いは 雨の 音を つづける）
  battleStart(look = null) {
    this.pinch = false;
    this.phase = 0;
    this.b19 = null;
    this.watchTrack();
    this.setAmbience((look === 'rain' && !this.wet19) || look === 'thunder' ? 'rain' : null); // 雨の 島の ふつうの 戦いは 雨の 音なし（曲だけ）
    this.send('tod', 'day', (v) => this.audio.setTimeOfDay(v));
  }

  // 戦いの 間 まいフレーム。combatants … 戦いの 中の 人と 魔物（side・alive・hp・maxHp・形態の しるし）
  battleTick({ combatants = [], boss = false, ended = false, hasFlag = () => false } = {}) {
    this.watchTrack();
    if (ended) return this.battleEnd();
    const list = [...combatants];
    this.pinch = nextPinch(this.pinch, list.filter((c) => c.side === 'ally'));
    // 第101回 B班: 第3部 第3章 第1幕の いかり船長 … 味方が 持って いる 時計の 数が 2 いかの 時も ピンチと おなじ きざみ（pub の clock11）
    // 第102回 B班: 第3部 第3章 第2幕の オボロ … スピカの 思い出が あと 1 の 時も ピンチと おなじ きざみ
    const hot = clockPinch(list) || forgetPinch(list);
    this.phase = battlePhase({ boss, enemies: list.filter((c) => c.side === 'enemy'), monsters: this.monsters, prev: this.phase });
    this.send('pinch', this.pinch || hot, (v) => this.audio.setPinch(v));
    // 第4部 第2章 第2幕 F班: こうもりの むれの 間は だん ＋ 4（swarmPhase）。第3幕 F班: たつまきの 前ぶれ（whirl）の 間も
    const foes = list.filter((c) => c.side === 'enemy');
    // 第4幕 F班: ほしがりの影が うばった しるしの 数（stolenSeals）が 出て いる 間は HP の だん ＋ うばった 数
    const seals = sealsOf(foes);
    const sent = seals !== null ? sealPhase(this.phase, seals) : shellPhase(this.phase, foes) ?? dosunPhase(this.phase, foes) ?? crewPhase(this.phase, foes) ?? kingPhase(foes, this.audio.music?.id) ?? nobosePhase(foes, this.audio.music?.id) ?? lord16Phase(foes, this.audio.music?.id) ?? lord17Phase(foes, this.audio.music?.id) ?? lord18Phase(foes, this.audio.music?.id) ?? sharePhase(swarmPhase(this.phase, swarmOn(foes) || whirlOn(foes) || plateOn(foes) || hoshiWeakOn(foes)), foes);
    if (boss) this.send('phase', sent, (v) => this.audio.setPhase(v));
    // 第4部 第3章 第3幕 F班: ほしがり戦は その 国の 楽器（と、ほかの 組が おわった 国の 楽器）
    if (C14C_TAG_TRACKS.includes(this.audio.music?.id)) this.sendTags(landTags(landOfFoes(foes), hasFlag));
    // 第6部 第1章 第2幕: びんの 中の 声（0本でも [] を 送る。null だと ぜんぶ 鳴る）
    if (this.audio.music?.id === TEAR6_TRACK) { const v = seam18Tags(foes); if (v) this.send('tags', v.join(','), (x) => this.audio.setTags?.(x ? x.split(',') : [])); }
    if (this.audio.music?.id === IKI6_TRACK) { const v = chest18Tags(list); if (v) this.send('tags', v.join(','), (x) => this.audio.setTags?.(x ? x.split(',') : [])); }
    if (this.audio.music?.id === ROOT19_TRACK) { const v = root19Tags(foes); if (v) this.send('tags', v.join(','), (x) => this.audio.setTags?.(x ? x.split(',') : [])); }
    if (this.audio.music?.id === BACK19_TRACK) { const v = back19Tags(foes); if (v) this.send('tags', v.join(','), (x) => this.audio.setTags?.(x ? x.split(',') : [])); }
    const b19 = back19State(foes), hit19 = back19Sound(this.b19, b19);
    this.b19 = b19;
    if (hit19) this.audio.sfx?.(hit19);
    const wet = battleRain19(foes); // ながあめ: 今の 空の 雨
    if (wet) this.setAmbience(wet.some(Boolean) ? RAIN19 : null, wet);
    if (this.audio.music?.id === KOE6_TRACK) { const v = koe18Tags(foes); if (v) this.send('tags', v.join(','), (x) => this.audio.setTags?.(x ? x.split(',') : [])); }
  }

  battleEnd() {
    if (this.amb === RAIN19) this.setAmbience(null);
    this.pinch = false;
    this.send('pinch', false, (v) => this.audio.setPinch(v));
  }

  // ── フィールド・町・ダンジョン ──
  // st … fieldState() の 答え
  fieldApply(st) {
    this.watchTrack();
    const id = this.audio.music?.id || null;
    // 強さは 今 鳴っている 曲が その 場所の 曲の 時だけ（イベントの 曲・ジングルは さわらない）
    if (id && id === st.areaTrack) this.send('intensity', st.intensity, (v) => this.audio.setIntensity(v));
    // 第94回 F: かけ上がる帰り道は イベントの 曲でも ようがんの 近さで 強さを 送る
    else if (id === C10R_RUN_TRACK && st.lavaIntensity !== null && st.lavaIntensity !== undefined) this.send('intensity', st.lavaIntensity, (v) => this.audio.setIntensity(v));
    // 第95回 F: 氷の下のしのび足は イベントの 曲でも 見はりの 近さで 強さを 送る
    else if (id === C10B_WHITE_TRACK && st.alertIntensity !== null && st.alertIntensity !== undefined) this.send('intensity', st.alertIntensity, (v) => this.audio.setIntensity(v));
    // 第97回 F: 空にかかる音の橋は イベントの 曲でも 橋の 数で 強さを 送る
    else if (id === C10C_ISLES_TRACK && st.bridgeIntensity !== null && st.bridgeIntensity !== undefined) this.send('intensity', st.bridgeIntensity, (v) => this.audio.setIntensity(v));
    // 第99回 F: 空への星の階段は イベントの 曲でも 開けた 門の 数で 強さを 送る
    else if (id === C10D_STAIRS_TRACK && st.gateIntensity !== null && st.gateIntensity !== undefined) this.send('intensity', st.gateIntensity, (v) => this.audio.setIntensity(v));
    // 第101回 F: ひとふでの星座は イベントの 曲でも できた 星座の 数で 強さを 送る
    else if (id === C11A_ISLE_TRACK && st.conIntensity !== null && st.conIntensity !== undefined) this.send('intensity', st.conIntensity, (v) => this.audio.setIntensity(v));
    // 第103回 F: 光のさくの回ろうは イベントの 曲でも 相ぼうが 台に 立って いるかで 強さを 送る
    else if (id === C11C_HALL_TRACK && st.pairIntensity !== null && st.pairIntensity !== undefined) this.send('intensity', st.pairIntensity, (v) => this.audio.setIntensity(v));
    // 第104回 F: かがやきの塔は イベントの 曲でも 今 いる 階で 強さを 送る
    else if (id === C11D_TOWER_TRACK && st.towerIntensity !== null && st.towerIntensity !== undefined) this.send('intensity', st.towerIntensity, (v) => this.audio.setIntensity(v));
    // 第4部 第3章 第2幕 F班: まつりの 曲は イベントの 曲でも 集めた 歌の 数で 強さを 送る
    else if (id === FAIR_TRACK && st.fairIntensity !== null && st.fairIntensity !== undefined) this.send('intensity', st.fairIntensity, (v) => this.audio.setIntensity(v));
    else if (id === CAMP5_TRACK && st.campIntensity !== null && st.campIntensity !== undefined) this.send('intensity', st.campIntensity, (v) => this.audio.setIntensity(v));
    else if (id === SEA5_TRACK && st.seaIntensity !== null && st.seaIntensity !== undefined) this.send('intensity', st.seaIntensity, (v) => this.audio.setIntensity(v));
    else if (id === VILLAGE5_TRACK && Number.isFinite(st.villageIntensity)) this.send('intensity', st.villageIntensity, (v) => this.audio.setIntensity(v));
    else if (id === JUNGLE5_TRACK && Number.isFinite(st.jungleIntensity)) this.send('intensity', st.jungleIntensity, (v) => this.audio.setIntensity(v));
    else if (id === BONE5_TRACK && Number.isFinite(st.boneIntensity)) this.send('intensity', st.boneIntensity, (v) => this.audio.setIntensity(v));
    else if (id === STEAM5_TRACK && Number.isFinite(st.steamIntensity)) this.send('intensity', st.steamIntensity, (v) => this.audio.setIntensity(v));
    else if (id === STEAMCAVE5_TRACK && Number.isFinite(st.steamCaveIntensity)) this.send('intensity', st.steamCaveIntensity, (v) => this.audio.setIntensity(v));
    else if (LAND16_TRACKS.includes(id) && Number.isFinite(st.land16Intensity?.[id])) this.send('intensity', st.land16Intensity[id], (v) => this.audio.setIntensity(v));
    else if (LAND17_TRACKS.includes(id) && Number.isFinite(st.land17Intensity?.[id])) this.send('intensity', st.land17Intensity[id], (v) => this.audio.setIntensity(v));
    else if (id === WRECK6_TRACK && Number.isFinite(st.wreckIntensity)) this.send('intensity', st.wreckIntensity, (v) => this.audio.setIntensity(v));
    else if (id === BOTTLE6_TRACK && Number.isFinite(st.bottleIntensity)) this.send('intensity', st.bottleIntensity, (v) => this.audio.setIntensity(v));
    if (id === SAIL6_TRACK && st.sail18) this.send('tags', st.sail18.join(','), (v) => this.audio.setTags?.(v ? v.split(',') : []));
    if (id === TRUNK6_TRACK) this.sendTags(st.iki18 || null);
    if (id === 'c18d_doors' && id === st.areaTrack) this.send('phase', 0, (v) => this.audio.setPhase(v)); // 三軒の 戸を 回る 夜: 5人の 弦（場面の 中は 台本が だんを かえる）
    if (id === SHELF6_TRACK && Number.isFinite(st.shelfPhase)) this.send('phase', st.shelfPhase, (v) => this.audio.setPhase(v));
    if (id === CREW5_TRACK) this.send('phase', CREW5_FIELD, (v) => this.audio.setPhase(v));
    if (id === RUN5_TRACK && Number.isFinite(st.runPhase)) this.send('phase', st.runPhase, (v) => this.audio.setPhase(v));
    if (id === BACK5_TRACK && st.backPhase !== null && st.backPhase !== undefined) this.send('phase', st.backPhase, (v) => this.audio.setPhase(v));
    if (C14C_TAG_TRACKS.includes(id)) this.sendTags(st.landTags || null);
    if (id === END17_TRACK && st.end17) {
      this.send('phase', st.end17.phase, (v) => this.audio.setPhase(v));
      this.send('intensity', st.end17.intensity, (v) => this.audio.setIntensity(v));
    }
    if (id === NAME17_TRACK && st.name17) {
      this.send('phase', st.name17.phase, (v) => this.audio.setPhase(v));
      this.send('tags', st.name17.tags.join(','), (v) => this.audio.setTags?.(v ? v.split(',') : []));
    }
    // 第4部 第3章 第4幕 F班: 谷の いちばん 下は 2階から 明るい 形
    if (id === DEEP_TRACK && st.deepPhase !== null && st.deepPhase !== undefined) this.send('phase', st.deepPhase, (v) => this.audio.setPhase(v));
    // 第92回 F: 場所で だんが かわる 曲（さかさのピラミッド・第93回 ふたごの道）
    if (id && id === st.areaTrack && st.phase !== null && st.phase !== undefined) this.send('phase', st.phase, (v) => this.audio.setPhase(v));
    // 第93回 F: スピカの歌は イベントの 曲でも 歌える ふしの 数を 送る
    else if (id === C9D_SONG_TRACK && st.songPhase !== null && st.songPhase !== undefined) this.send('phase', st.songPhase, (v) => this.audio.setPhase(v));
    else if (id === C10R_RUN_TRACK && st.lavaPhase !== null && st.lavaPhase !== undefined) this.send('phase', st.lavaPhase, (v) => this.audio.setPhase(v));
    // 第95回 F: 水鏡のうらがわ・氷の下のしのび足（イベントの 曲でも）
    else if (id === C10B_BLUE_TRACK && st.waterPhase !== null && st.waterPhase !== undefined) this.send('phase', st.waterPhase, (v) => this.audio.setPhase(v));
    else if (id === C10B_WHITE_TRACK && st.alertPhase !== null && st.alertPhase !== undefined) this.send('phase', st.alertPhase, (v) => this.audio.setPhase(v));
    // 第99回 F: 空への星の階段（イベントの 曲でも）
    else if (id === C10D_STAIRS_TRACK && st.gatePhase !== null && st.gatePhase !== undefined) this.send('phase', st.gatePhase, (v) => this.audio.setPhase(v));
    // 第102回 F: おもてとうらの塔（イベントの 曲でも）
    else if (id === C11B_TOWER_TRACK && st.sidePhase !== null && st.sidePhase !== undefined) this.send('phase', st.sidePhase, (v) => this.audio.setPhase(v));
    this.send('tod', st.tod, (v) => this.audio.setTimeOfDay(v));
    // まわりの音は その 場所の 曲が 鳴って いる 間だけ（イベントの 曲・ジングルの 間は 止める）
    // 第6部: 曲の ない 場面でも、風だけは 鳴らす（wind18 の 所）
    // 雨の 島の 雨は、曲が 無い 場面でも 降って いる（曲とは べつの 線）
    this.wet19 = !!st.rain19;
    if (st.rain19) this.setAmbience(st.rain19.some(Boolean) ? RAIN19 : null, st.rain19);
    else this.setAmbience((id && id === st.areaTrack) || (!id && st.wind18) ? st.ambience : null);
  }

  // game から 今の 場所の ようすを 読む（Field と SkyClient を つかう）
  fieldState(game) {
    const f = game.field;
    const map = f.map;
    const mapId = f.mapId;
    const x = Math.floor(f.me.x), y = Math.floor(f.me.y);
    const hasFlag = (fl) => f.hasFlag(fl);
    const areaTrack = f.areaBgm();
    const sky = game.sky;
    const night = f.nightOverride !== null && f.nightOverride !== undefined ? f.nightOverride === true : !map.ride15 && !!sky?.isNight?.(); // ride15 … いつも 朝の 地図
    const blow = wind18(mapId, hasFlag, this.audio.music?.id);
    let hasNightTrack = false;
    if (map.bgmAt) {
      try { hasNightTrack = map.bgmAt(x, y, true, hasFlag) !== map.bgmAt(x, y, false, hasFlag); } catch { /* */ }
    }
    let intensity = 1;
    if (areaTrack === HALL_TRACK) intensity = hallIntensity(hasFlag);
    else if (areaTrack === FAIR_TRACK) intensity = fairIntensity(hasFlag);
    else if (areaTrack === CAMP5_TRACK) intensity = campIntensity(hasFlag);
    else if (areaTrack === SEA5_TRACK) intensity = seaIntensity(map.drum15, f.me, hasFlag);
    else if (areaTrack === VILLAGE5_TRACK) intensity = villageIntensity(hasFlag);
    else if (areaTrack === JUNGLE5_TRACK) intensity = jungleIntensity(mapId);
    else if (areaTrack === BONE5_TRACK) intensity = boneIntensity(mapId, !!f.qs?.kg);
    else if (areaTrack === STEAM5_TRACK) intensity = steamIntensity(hasFlag);
    else if (areaTrack === STEAMCAVE5_TRACK) intensity = steamCaveIntensity(mapId);
    else if (LAND16_TRACKS.includes(areaTrack)) intensity = land16Intensity(mapId, hasFlag)[areaTrack];
    else if (LAND17_TRACKS.includes(areaTrack)) intensity = land17Intensity(mapId, hasFlag)[areaTrack];
    else if (areaTrack === WRECK6_TRACK) intensity = wreckIntensity(mapId);
    else if (areaTrack === BOTTLE6_TRACK) intensity = bottleIntensity(mapId);
    else if ([C19A_TRACKS.sea, C19A_TRACKS.tane, C19A_TRACKS.ame].includes(areaTrack)) intensity = level19(game, areaTrack, land19Intensity(mapId));
    else if ([C19B_TRACKS.oto, C19B_TRACKS.kemuri].includes(areaTrack)) intensity = level19(game, areaTrack, land19bIntensity(mapId, x, y, hasFlag));
    else if (areaTrack === C9B_UNDER_TRACK) intensity = pillarIntensity(pillarStageOf(game, hasFlag));
    else if (areaTrack === C10R_RUN_TRACK) intensity = lavaIntensity(lavaStageOf(game));
    else if (areaTrack === C10B_WHITE_TRACK) intensity = alertIntensity(alertStageOf(game));
    else if (areaTrack === C10C_ISLES_TRACK) intensity = bridgeIntensity(bridgeStageOf(game));
    else if (areaTrack === C10D_STAIRS_TRACK) intensity = gateIntensity(gateStageOf(game));
    else if (areaTrack === C11A_ISLE_TRACK) intensity = conIntensity(conStageOf(game));
    // 第102回 F: おもてとうらの塔は 階の 深さで 楽器を へらさない（おもて／うらで かわる）
    else if (areaTrack === C11B_TOWER_TRACK) intensity = 1;
    // 第103回 F: 光のさくの回ろうは 相ぼうが 台に 立って いる 間 1（低い 楽器が 足される）
    else if (areaTrack === C11C_HALL_TRACK) intensity = pairIntensity(pairStageOf(game));
    // 第104回 F: かがやきの塔は 今 いる 階（1〜4）で 楽器が 足される
    else if (areaTrack === C11D_TOWER_TRACK) intensity = towerIntensity(towerStageOf(game));
    else if (map.kind === 'dungeon' && areaTrack === map.bgm) {
      const fl = floorOf(mapId, map, this.floors());
      if (fl) intensity = depthIntensity(fl.floor, fl.floors);
    }
    // さかさの ピラミッドの 曲の 時だけ だん（ふつう 0・さかさ 1）。ほかの 曲では だんを 送らない
    let phase = areaTrack === C9C_PYRAMID_TRACK ? flipStageOf(game) : null;
    // 第93回 F: ふたごの道（いっしょ 0・はなれて いる 1）・スピカの歌（歌える ふしの 数 - 1）
    if (areaTrack === C9D_LANE_TRACK) phase = apartStageOf(game);
    else if (areaTrack === C9D_SONG_TRACK) phase = songStageOf(game) - 1;
    else if (areaTrack === C10R_RUN_TRACK) phase = lavaStageOf(game);
    else if (areaTrack === C10B_BLUE_TRACK) phase = waterStageOf(game);
    else if (areaTrack === C10B_WHITE_TRACK) phase = alertStageOf(game);
    else if (areaTrack === C10D_STAIRS_TRACK) phase = gateStageOf(game);
    else if (areaTrack === C11B_TOWER_TRACK) phase = sideStageOf(game);
    const songPhase = songStageOf(game) - 1;
    // 第94回 F: かけ上がる帰り道（イベントの 曲の 時も 使う）
    const lavaPhase = lavaStageOf(game);
    // 第95回 F: 水の 高さ・見はりの 近さ（イベントの 曲の 時も 使う）
    const waterPhase = waterStageOf(game);
    const alertPhase = alertStageOf(game);
    // 第97回 F: かかって いる 音の 橋の 数（イベントの 曲の 時も 使う）
    const bridgePhase = bridgeStageOf(game);
    // 第99回 F: 開けた 門の 数（イベントの 曲の 時も 使う）
    const gatePhase = gateStageOf(game);
    let area = '';
    try { area = f.areaName(); } catch { /* */ }
    let weather = null;
    try { weather = f.weatherKind(); } catch { /* */ }
    const indoor = !!map.indoor || (!sky?.flying && underRoof(map, f.me.x, f.me.y));
    return {
      areaTrack,
      intensity,
      phase,
      songPhase,
      lavaPhase,
      lavaIntensity: lavaIntensity(lavaPhase),
      waterPhase,
      alertPhase,
      alertIntensity: alertIntensity(alertPhase),
      bridgeIntensity: bridgeIntensity(bridgePhase),
      gatePhase,
      gateIntensity: gateIntensity(gatePhase),
      // 第101回 F: その 島で できた 星座の 数（イベントの 曲の 時も 使う）
      conIntensity: conIntensity(conStageOf(game)),
      // 第102回 F: おもて（0）・うら（1）（イベントの 曲の 時も 使う）
      sidePhase: sideStageOf(game),
      // 第103回 F: 相ぼうが 台に 立って いるか（イベントの 曲の 時も 使う）
      pairIntensity: pairIntensity(pairStageOf(game)),
      // 第104回 F: 今 いる 塔の 階（イベントの 曲の 時も 使う）
      towerIntensity: towerIntensity(towerStageOf(game)),
      // 第4部 第3章 第2幕 F班: 集めた 歌の 行の 数（イベントの 曲の 時も 使う）
      fairIntensity: fairIntensity(hasFlag),
      // 第3幕 F班: 今 いる 国と、おわった 国 ／ 第4幕 F班: 谷の いちばん 下の 階
      landTags: landTags(landOfMap(mapId), hasFlag),
      deepPhase: deepPhase(mapId),
      // 第5部 F班: 野営地の 育ちぐあい（イベントの 曲の 時も 使う）
      campIntensity: campIntensity(hasFlag),
      seaIntensity: seaIntensity(map.drum15, f.me, hasFlag),
      backPhase: backPhase(f.qs?.lt, hasFlag),
      villageIntensity: villageIntensity(hasFlag),
      jungleIntensity: jungleIntensity(mapId),
      boneIntensity: boneIntensity(mapId, !!f.qs?.kg),
      runPhase: runPhase(f.qs?.lt, night, hasFlag),
      steamIntensity: steamIntensity(hasFlag),
      steamCaveIntensity: steamCaveIntensity(mapId),
      land16Intensity: land16Intensity(mapId, hasFlag),
      land17Intensity: land17Intensity(mapId, hasFlag),
      wreckIntensity: wreckIntensity(mapId),
      bottleIntensity: bottleIntensity(mapId),
      shelfPhase: shelfPhase(hasFlag),
      sail18: sail18Tags(f.sail18 ?? f.qs?.sail18),
      iki18: iki18Tags(f.iki18 ?? f.qs?.iki18),
      name17: name17State(f.actors?.has?.('song17') ? { song17: 1 } : f.qs, hasFlag),
      end17: end17State(end17Of(f)),
      tod: timeOfDayFor({ kind: map.kind, indoor, night, hasNightTrack }),
      ambience: ambienceFor({ mapId, map, area, weather }) ?? (blow ? 'wind' : null),
      wind18: blow,
      rain19: fieldRain19({ mapId, map, x: f.me.x, y: f.me.y, hasFlag, pic: this.pic }),
    };
  }

  // まいフレーム（フィールドの 時）。now … ミリびょう。force … 曲を 鳴らした すぐ あと（つぎの 小節に まにあわせる）
  syncField(game, now = 0, force = false) {
    // 雨が やむ 絵の さいごの 一しずく（水に 落ちる 時に 合わせる）
    const yamu = this.pic?.kind === YAMU19.cut ? this.pic.s : -1;
    if (yamu >= YAMU19.drop && this.dropWait) this.audio.sfx?.('c19a_shizuku');
    this.dropWait = yamu >= 0 && yamu < YAMU19.drop;
    const changed = (this.audio.music || null) !== this.music;
    if (!force && !changed && now < this.nextField) return;
    this.nextField = now + 250;
    this.fieldApply(this.fieldState(game));
  }
}
