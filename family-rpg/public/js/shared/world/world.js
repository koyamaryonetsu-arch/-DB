// ゲームの せかい（家族サーバー / ひとりモード 共通）
//
// クライアントとは メッセージ（JSON）で やりとりする。
// つなぎかたは なんでも よい（WebSocket でも ブラウザ内の ちょくせつ呼び出しでも）。
import { dishMessage } from './dish.js'; // 第147回: わが家の一品
// 第150回: 名前をつける（家族が つけた 場所の 名前・相棒の 名前。world/land.js）と、第5部の 相棒・首長の 足（world/c15a-steps.js）
import { loadLand, landOf, landMsg, mergeLandInto } from './land.js';
import { screenOld, screenBehind, tellScreenOld, SCREEN_OLD_TEXT, SCREEN_ACTS } from '../screen-maps.js';
import { fillLand } from '../land-names.js';
import { buddyAt, buddyNear, tickC15a } from './c15a-steps.js';
import { vehicleSnap } from './vehicles.js';
import { makeRng } from '../rng.js';
// 第53回 D: 色ちがいの 仲間の 絵（data/variants.js）
import { colorMon } from '../data/variants.js';
import { MAPS, isBlocked, effectiveTile, condOk, searchLoot, sparkleLoot, tileAt, POS, SEA_PLACES, canStand, standSpot, trapGate } from '../maps/index.js';
import { PLACES } from '../maps/overworld.js';
import { startNews } from '../data/news.js';
import { noteWake, wakeSpot } from './wake.js';
import { pastPlaceAt } from '../data/past-places.js';
import { VILLAGES } from '../data/rura-places.js';
import { T, TILE_INFO } from '../tiles.js';
import { ITEMS } from '../data/items.js';
import { JOBS } from '../data/jobs.js';
import { newCharacter, computeStats, addItem, fullHeal, migrateJobs, fixBodyJob } from '../stats.js';
import { mapState, spawnSymbols, moveSymbols, symbolSnapshot, symbolVisible } from './monsters.js';
// より道 2.0（攻めの クエスト）: 町に 入ると 出会い・手配の 魔物（world/quests-v2.js）
import { qvMove, qvTick, qvSyms, qvTouch } from './quests-v2.js';
import { sceneTick, sceneUse, sceneSnap, sceneLive, sceneOpens } from './qv-scenes.js';
import './qv-scenes-a.js';
import './qv-scenes-b.js';
import './qv-scenes-c14b.js'; // 第146回 A班: 50年前の 祭りの 遊び
import './qv-scenes-c15b2.js'; // 第151回: 水遊び・かけっこ・夜の 灯り
import './qv-scenes-c15c.js'; // 第153回: 太鼓の 合図・食べっこ
import './qv-scenes-c16a.js'; // 第156回: 湯かげん
import './qv-scenes-c15d.js'; // 第154回: 足音の 道・相棒の 背中
import './qv-scenes-c16b.js'; // 第157回: 第2章 第2幕（渡し台・石の 道）
import { raceMsg16, raceJump16 } from './qv-scenes-c16side.js'; // 第158回: 第2章の より道（溶岩すべり・氷の中の昔話）
import './qv-scenes-c16c.js'; // 第157回: 第2章 第3幕（渡し台・灯りの 坂）
import './qv-scenes-c16d.js'; // 第158回: 第2章 第4幕（暗い 沢・太鼓）
import './qv-scenes-c17side.js'; // 第159回: 第3章の より道（風鈴合わせ・ご先祖さがし）
import './qv-scenes-c17b.js'; // 第159回: 第3章 第2幕（ご先祖当て・走る 所）
import './qv-scenes-c17c.js'; // 第159回: 第3章 第3幕（友だちの 背中）
import './qv-scenes-c17a.js'; // 第159回: 第3章 第1幕（毛布くばり・みんなで 毛布を かける）
import './c15c-steps.js'; // 第153回: 入江の 魔物は ボスの あとから
import './qv-scenes-c15c4.js'; // 第153回: 太鼓の セッション・かくれんぼ・出前
import './qv-scenes-c15c3.js'; // 第153回: つる・乗れる 花・滝の とび石
import './qv-scenes-c15c2.js'; // 第153回: 見はりの 灯りを よけて おりを 開ける
import './qv-scenes-fd.js'; import './qv-scenes-fd-hall.js'; // 家族ダンジョン
import { fdOnPlay, tickFd, fdCame, bellAgain, fdBack, leaveFd, fdMayEnter, sameRun, fdSettle } from './family-dungeon.js';
import { FD_HOOKS } from '../data/story-fd.js';
import { onFa, tickFa } from './famact.js'; // 家族ダンジョン 2つ目（横から見る 冒険）
import { onMy } from './mystery.js'; // 同 謎解きの扉
import './mystery-escape.js';
import './mystery-case.js';
import './mystery-story.js'; // 名探偵の ★1（物語）
import { onRace, tickRace } from './race.js'; // その 3つ目（レース）
import { onTennis, tickTennis } from './tennis.js'; // その 4つ目（テニス）
import { onFuuraFly, tickFuuraFly } from './fuura-fly.js'; // フウラと飛ぶ（第6部）
import './qv-scenes-c15b.js'; // 第151回: 首長の 群れ・背中の 上の 1日
import { tickC15b } from './c15b-steps.js'; // 第151回: かき分けた 草の 道
import { tickC16 } from './c16-steps.js'; // 第158回: 湯だまりの 中に 立って いる 人を 岸へ
import { c14cBoard } from './qv-scenes-c14c.js'; // 第147回 A役: 四つの 国の 道の 遊び
import './qv-scenes-c14d.js'; // 第148回 A役: 招待状の 遊び・仕込みの 大なべ
import { nushiTick, nushiSyms, nushiTouch } from './nushi.js';
import { tickFieldChests, fieldChestSnap, fieldChestNear, openFieldChest } from './fieldchests.js';
import { chestVanishes } from '../data/fieldchests.js';
import { tickResults, startFieldBattle, battleTick, abortBattle, battleCommand, battleLeave, joinBattle, mineOf, resultDone, remoteJoinable } from './battles.js';
// 第89回: 同じ ことわりの 文を 何回も 出さない 間
import { JOIN_COOLDOWN_MS } from '../join-rule.js';
import { runScript, runSteps, ScriptRun, tickWaits, sceneWake } from './scripts.js';
// 第44回（ポケモン P1）: 進化を まっている 仲間（world/evolve.js）
import { checkEvolve } from './scripts.js';
import { tickOwnerSees } from './owner-sees.js';
import { serviceAction, menuAction } from './services.js';
import { addInvite, takeInvite, invitesOf, forBell, dropInvite } from './invites.js'; // とどいた さそい
import { newParty, partyOf, partyState, syncParty, ensureCompanions, companionWait, PARTY_MAX, befriendLevel, rosterFull, nameOfKey, dropMissingFam, companionOf, treasureSig } from './party.js';
import { rosterIsFull, befriendFullSteps } from './farewell.js';
import { hasWagon, dropGoneFamily } from '../data/wagon.js';
import { takeTavernNews, checkBefriendWait, pickWaiting } from './recruit-share.js';
import { askLetGo } from './ask-free.js';
// 第51回 B: 家族のけいじ板（world/family-board.js）
import { boardPost, boardMessage } from './family-board.js';
import { MONSTERS } from '../data/monsters.js';
import { jobLabel } from '../job-label.js';
// 第117回 G2班: 宝の地図の 主の 宝箱の ★5 は 開けた 人の 職業の ★5 の 武器（shared/job5-loot.js）
import { job5ChestItem } from '../job5-loot.js';
import { CH1_CLEAR_OBJECTIVE } from '../data/story.js';
import { upgradeSave, repairChar } from './save.js';
import { exportCode, parseCode, importChar } from './transfer.js';
import { memorySyncStore, buildSyncOut, applySyncIn, encodeSync, decodeSync, syncSummary } from './sync.js';
import { tryTreasureDig, treasureMenu, fixTreasurePos, normalizeTreasure, pruneTreasureStates, noteTreasureMove, treasureOnPlay, checkTreasureNote } from './treasure.js';
import { isNightFor, timeFlag, fracFor } from './clock.js';
import { rainingFor, weatherFor } from './weather.js';
import { bowCheck } from './rainbow.js';
import { onFly, setFlying, moveAllowed, ridingAlong, canFlyMap, mountKindFor } from './travel.js';
import { walkSteps } from './perks.js';
import { trapPoisonLeft } from '../trap-poison.js';
import { stepTrap, trapPoisonWalk, trapSnap, trapOnPlay } from './traps.js';
import { play18Flag, play18Snap, sleepTick18, PLAY18 } from './c18b-play.js'; // 第6部 第1章 第2幕の しかけ
import { tickYama18, yamaSyms, yamaTouch } from './c18b-watch.js';
import { play18cFlag, play18cSnap, tick18c, mapTick18c, syms18c, touch18c, PLAY18C } from './c18c-play.js'; // 第3幕の しかけ
import { play18dFlag, play18dSnap, tick18d, mapTick18d, fuuraAt18, PLAY18D } from './c18d-play.js'; // 第4幕の しかけ
import { teMsg19 } from './hand19.js';
import { play19bFlag, play19bSnap, play19bTick, play19bInteract, PLAY19B_API } from './c19b-play.js'; // 第2幕の しかけ
import { play19Flag, play19Snap, play19Tick, play19Msg, play19Move, play19Interact, PLAY19_API } from './c19a-play.js'; // 第2章 第1幕の しかけ
import { warpLanding, guardStair, stairGuarded } from './stairs.js';
// 第117回 T班: 魔物の 卵（歩いて あたためる・主の 卵の 宝箱・メニュー。world/eggs.js）
import { eggSteps, eggChestSteps, eggMenu } from './eggs.js';
import { shelfHint } from '../data/secret-hints.js';
import { migrateSky } from '../data/sky.js';
import { migrateCh4 } from '../data/story-ch4.js';
import { migrateCmdOffAll } from '../cmd-off.js';
// 第118回 R2（K1）: なくした 作戦（じゅもんせつやく）の 読みかえ
import { migrateTacticsAll } from '../ai.js';
import { repairObjective } from '../data/progress.js';
import { rejoinYukina } from '../data/story-ch3.js';
import { wagonLook } from './wagon.js';
import { tidyHold, noteHoldMove, holdTalkOwner, holdTalk } from './hold.js';
import { medalSearchSteps, medalChestSteps } from './casino.js';
import { ensureTmClears } from '../data/casino-tier.js';
import { stepHazard } from './hazards.js';
import { stepTremor } from './tremor.js';
import { stepSand } from './time-glass.js';
import { stepStars } from './star-sight.js';
import { stepTokei } from './tokei.js';
import { noteDungeonEntry } from './escape.js';
import { notePyramidMove } from './pyramid.js';
import { noteSecretMove, fixSecretPos, secretRespawn, pruneSecretStates } from './secret.js';
// 第37回 A: サファラ闘技場（だいほんの しょりを data/story-arena.js の ARENA_HOOKS に 入れる）
import './arena.js';
// 第38回 B: 職業の試練（だいほんの しょりを data/story-trials.js の TRIAL_HOOKS に 入れる）
import './job-trials.js';
// 第88回 G3班: まぼろしの回廊（とびら・ライバルの まぼろし。world/rivals-r88.js）
import { rivalHallEnter } from './rivals-r88.js';
import { shownEquipKey } from '../look-equip.js';
import { isFdMap, isFdRunMap, FD_LOBBY } from '../data/family-dungeon.js';
import { FD_IN } from '../maps/family-dungeon.js';
// 第67回 C: モンスター闘技場の その場の 対戦
import { tickMonLive } from './monarena-live.js';
// 第78回 3-10: 家族ミッション（world/missions.js）
import { missionMessage, missionChest, missionFloor, chatName } from './missions.js';
// 第8章 第4幕「時のはざま」: 青い 火が 歩くと 消える（world/c8r-steps.js）
import { stepC8r } from './c8r-steps.js';
// 第90回 A班: 第3部 第1章 第1幕の 光の輪・星の子の 連れ（world/c9a-steps.js）
import { stepC9a, c9aSnap, spicaFollows, spicaLook } from './c9a-steps.js';
// 第91回 A班: 第3部 第1章 第2幕の 大地の下（柱の 明かりと 魔物。world/c9b-steps.js）
import './c9b-steps.js';
// 第92回 A班: 第3部 第1章 第3幕の さかさの 台と ふきぬけ（world/c9c-steps.js）
import { stepC9c, noteC9cMove, c9cOnPlay, c9cChestSteps, c9cFlipSnap } from './c9c-steps.js';
// 第93回 A班: 第3部 第1章 第4幕の スピカと ふた手に（ひびきの石・スピカの 明かり。world/c9d-steps.js）
import { c9dSnap, spicaWalks9d } from './c9d-steps.js';
// 第94回 A班: 第3部 第2章 第1幕の 溶岩に 追われる（world/c10a-steps.js）
import { tickC10a, noteC10aMove, c10aSnap, c10aHold } from './c10a-steps.js';
// 第95回 A班: 第3部 第2章 第2幕の 水の 高さ・こっそり（world/c10b-steps.js）
import { c10bFlag, stepC10b, noteC10bMove, c10bOnPlay, tickC10b, c10bSnap, C10B_API } from './c10b-steps.js';
// 第97回 A班: 第3部 第2章 第3幕の 音の 橋・おし出される 箱（world/c10c-steps.js）
import { c10cFlag, stepC10c, c10cOnPlay, tickC10c, c10cSnap, C10C_API } from './c10c-steps.js';
// 第99回 A班: 第3部 第2章 第4幕の 星の 階段（門・いずみ・おどり場で 目を 覚ます。world/c10d-steps.js）
import { c10dRespawn, c10dOnPlay, C10D_API } from './c10d-steps.js';
// 第100回 A班: 第3部 第3章 第1幕の ひとふで書きの 星座（world/c11a-steps.js）
import { c11aInteract, stepC11a, tickC11a, c11aOnPlay, c11aSnap, C11A_API } from './c11a-steps.js';
// 第102回 A班: 第3部 第3章 第2幕の おもてと うら（月かげの 戸・光の ゆか・ランプ・助け。world/c11b-steps.js）
import { c11bInteract, stepC11b, c11bOnPlay, c11bSnap } from './c11b-steps.js';
// 第103回 A班: 第3部 第3章 第3幕の 相ぼうを 立たせる（かげの 台・光の さく・光の 橋・見はりの カード・助け。world/c11c-steps.js）
import { c11cFlag, c11cInteract, stepC11c, tickC11c, c11cOnPlay, c11cSnap, c11cAlgolFollows } from './c11c-steps.js';
// 第104回 A班: 第3部 第3章 第4幕の 音の 間（7色の 音の 台。1〜3階は 前の 幕の しくみの まま。world/c11d-steps.js）
import { stepC11d, tickC11d, c11dSnap, C11D_API } from './c11d-steps.js';
import { bossHintCheck } from './boss-hints.js';
// 第137回 T: 'self' を 軽く 送る（かわって いない 仲間は key だけ）
import { packSelf, noteAll } from '../slim-self.js';
import { rewardsAgain, rewardsSeen } from './fd-rewards.js';
import { giveSideRides } from './side-rides.js'; // クリアずみの クエストの 乗り物
import { warpAskAgain, answerWarp, tickWarpAsks } from './warp-ask.js';
import { takeOff, onFdKit, kitMenuNo } from './fd-kit.js'; // 家族ダンジョンの 出発の 前に 選ぶ 職業と 装備
import { endPrac, viewOf, dropFromRun, pracMenuNo } from './fd-practice.js'; // 家族ダンジョンの 練習
import { applyCaps, realChar, realData } from './level-cap.js'; // 家族と 一緒の 時の レベルの 上限
import { capOf } from '../level-cap.js';
import { worn } from '../worn.js'; // 家族ダンジョンで 選んだ 職業と 装備

export const PROTOCOL_VERSION = 1;
const SPARKLE_RESPAWN_MS = 20 * 60 * 1000;
// まいフレーム エラーが この 回数 つづいた たたかいは おわらせる（tick は 1びょうに 20回くらい）
const BATTLE_ERROR_LIMIT = 20;
const START_POS = POS.heroHome;

let sessSeq = 1;

// 「ついていく」人を 置く 所（besideSpot）: リーダーから 歩いて 何歩までか
const BESIDE_STEPS = 4;
// 置いて よい ゆかか（tile … その マス、from … リーダーの マス）。落ちる 穴・流れる ゆか・時間の わなは だめ。
// 水の 上・乗り物で だけ 通れる マス・熱い 地面は、リーダーも 同じ 所に いる 時だけ
function safeFloor(map, x, y, tile, from) {
  const info = TILE_INFO[tile] || {}, base = TILE_INFO[from] || {};
  if (info.pit || info.flow || tile === T.C9A_HOLE || trapGate(map, x, y)) return false;
  return !(info.solid && !base.solid) && !(info.sail && !base.sail) && !(info.hurt && !base.hurt);
}

export class GameWorld {
  constructor(opts = {}) {
    this.storage = opts.storage;
    this.myStore = opts.myStore || null; // 謎解きの扉の 続きの 置き場所（world/mystery-save.js。無くても 動く）
    this.rng = opts.rng || makeRng();
    this.offline = !!opts.offline;
    // 第105回: 戦いの 会話は 読み終わるまで 待つ（server/main.js・client/offline.js が true。テストの 世界は 待たない）
    this.talkWait = !!opts.talkWait;
    // 第143回: 天気の うれしい 事・戦いへの 効き目（world/weather.js。家族が 遊ぶ 世界だけ。時こくで かわるので テストの 世界は はじめ なし）
    this.weatherOn = !!opts.weather;
    this.checkPassword = opts.checkPassword || (() => true);
    this.familyName = opts.familyName || 'わが家';
    this.now = opts.now || (() => Date.now());
    // 家族サーバーと スマホで キャラを 合わせる ときに おぼえておく 版（sync.js）
    this.syncStore = opts.syncStore || memorySyncStore();
    // むかしの セーブも 読める 形に（save.js）
    const up = upgradeSave(opts.data || this.storage?.load?.() || {});
    this.data = up.data;
    this.saveUpgradedFrom = up.from;
    loadLand(this); // 第150回: 家族が つけた 名前
    this.sessions = new Map();
    this.parties = new Map();
    this.battles = new Map();
    // 第95回 A班: 台本（data/story-c10b.js）から つかう 水の 高さ・見はりの しくみ（world/c10b-steps.js。data から world を 読まない ため）
    this.c10b = C10B_API;
    // 第97回 A班: 台本（data/story-c10c.js）から つかう 音の 橋の しくみ（world/c10c-steps.js）
    this.c10c = C10C_API;
    this.play18c = PLAY18C; this.play18d = { ...PLAY18D }; this.play19 = PLAY19_API; this.play19b = PLAY19B_API; // 第3幕（data/story-c18c-play.js から）・第4幕（data/story-c18d-play.js から）
    this.play18 = PLAY18; // 第6部 第1章 第2幕（data/story-c18b-play.js から）
    // 第99回 A班: 台本（data/story-c10d.js）から つかう 星の いずみ・門の しくみ（world/c10d-steps.js）
    this.c10d = C10D_API;
    // 第100回 A班: 台本（data/story-c11a.js）から つかう 星座の しくみ（world/c11a-steps.js）
    this.c11a = C11A_API;
    this.c11d = C11D_API; // 第104回 A班: 音の 間（台本から）
    this.runs = new Map();
    this.byConn = new Map(); // つなぎ → セッション（つなぎなおしで いれかわる）
    this.mapStates = new Map();
    this.dirty = false;
    this.saveTimer = 0;
    this.snapTimer = 0;
    this.log = opts.log || (() => {});
    this.rateLimit = opts.rateLimit !== false;
    // つうしんが きれても この じかんは パーティー・たたかいに のこしておく（スマホの スリープ たいさく）
    this.awayMs = opts.awayMs ?? 3 * 60 * 1000;
  }

  // ───────────── つなぐ ─────────────
  connect(conn) {
    const s = {
      id: 's' + (sessSeq++) + Math.random().toString(36).slice(2, 6),
      conn, authed: this.offline, charId: null, char: null, inWorld: false,
      map: null, x: 0, y: 0, dir: 'down', moving: false, busy: null, battleId: null, runId: null,
      partyId: null, invuln: 0, repelUntil: 0, lastMove: 0, follow: false, posSeq: 0, msgCount: 0, msgWindow: 0,
      level: 1,
    };
    this.sessions.set(s.id, s);
    if (conn && typeof conn === 'object') this.byConn.set(conn, s);
    return s;
  }

  sessionOf(s, conn) {
    return (conn && this.byConn.get(conn)) || s;
  }

  // conn: きれた つなぎ（べつの つなぎに ひきつがれた あとなら なにも しない）
  disconnect(s0, conn) {
    const s = this.sessionOf(s0, conn);
    if (conn) this.byConn.delete(conn);
    if (!this.sessions.has(s.id)) return;
    if (conn && s.conn !== conn) return;
    if (s.inWorld && !this.offline && this.awayMs > 0) {
      this.goAway(s);
      return;
    }
    this.leaveWorld(s);
    this.sessions.delete(s.id);
  }

  // つうしんが とぎれた: しばらくは そのまま（たたかいは オート）。もどってきたら つづきから
  goAway(s) {
    s.away = true;
    s.awayAt = this.now();
    s.conn = null;
    s.moving = false;
    s.hidden = s.napping = false;
    // パーティーの さそいと 鐘は のこす（つなぎ直したら もう 一度 出す）
    const scene = s.busy === 'script' && !!s.runId && !s.battleId; // 場面・話の 途中（戦いでは ない）
    battleLeave(this, s);
    resultDone(this, s); // 第61回: けっかを 読んでいる 時に 切れた リーダー → 仲間の まども とじる
    for (const run of [...this.runs.values()]) run.turnGone(s); // 名前を つけて いる とちゅうで 切れた → 台本を 始めた 人が かわりに
    const p = partyOf(this, s);
    if (p && p.members.length > 1) {
      this.broadcastToParty(p, { t: 'toast', text: `${s.char.name}の通信がとぎれた…\n${scene ? 'もどってくるまで、少し待ってね' : 'もどってくるまでオートで戦うよ'}` });
      this.sendParty(p);
    }
    this.broadcastPlayers();
    this.markDirty();
    this.saveNow();
  }

  // 立てなおし: のこった「とちゅう」の しるし（もう ない だいほん・たたかい）を かたづけて、
  // いまの ようす（いち・パーティー・たたかい・まっている だいほん）を つなぎなおしと おなじように おくりなおす
  //   freed … 台本の 待ちから 放した 時（world/scripts.js の letGo。知らせの 文は そちらで 出す）
  resync(s, { freed = false } = {}) {
    if (!s.inWorld || !s.char) return;
    const now = this.now();
    if (!freed && s.lastResync && now - s.lastResync < 1500) return;
    s.lastResync = now;
    if (s.busy === 'script' && !(s.runId && this.runs.get(s.runId))) {
      s.busy = null;
      s.runId = null;
    }
    if (s.busy === 'battle' && !(s.battleId && this.battles.get(s.battleId))) {
      s.busy = null;
      s.battleId = null;
    }
    s.posSeq++;
    const p = partyOf(this, s);
    this.send(s, {
      t: 'enter', sid: s.id, char: viewOf(s), ...(s.prac ? { prac: 1 } : {}), map: s.map, x: s.x, y: s.y, dir: s.dir, posSeq: s.posSeq,
      party: p ? partyState(this, p) : null, board: this.data.board || [], supportLog: [], tavernNews: takeTavernNews(s.char), serverTime: this.now(), ...landMsg(this),
      players: this.playerList(s), ...(freed ? { freed: true } : { resumed: true, rescued: true }), inScript: !!(s.runId && this.runs.get(s.runId)), fly: !!s.flying,
    });
    const ctx = s.battleId && this.battles.get(s.battleId);
    if (ctx && !ctx.battle.over) this.sendBattle(s, ctx);
    const run = s.runId && this.runs.get(s.runId);
    if (run) run.resend(s);
  }

  // いまの 戦いを もう一度 送る（とちゅうから）
  sendBattle(s, ctx, more = {}) {
    this.send(s, { t: 'battleStart', snap: ctx.snapFor ? ctx.snapFor(s.id) : ctx.battle.snapshot(), mine: mineOf(ctx, s.id), boss: !!ctx.opts.boss, story: !!ctx.opts.fixed, resume: true, ...more });
  }

  // クライアントの エラー: セーブの errorLog に さいきんの 30こ（家族サーバーの 画面にも 出す）
  onClientError(s, msg) {
    const log = Array.isArray(this.data.errorLog) ? this.data.errorLog : (this.data.errorLog = []);
    const str = (v, n) => String(v ?? '').slice(0, n);
    log.push({
      at: this.now(), who: str(s.char?.name, 20), map: str(s.map, 30), state: str(msg.state, 20),
      where: str(msg.where, 40), msg: str(msg.msg, 300), stack: str(msg.stack, 900),
    });
    if (log.length > 30) log.splice(0, log.length - 30);
    if (!this.offline) console.warn('[クライアントのエラー]', s.char?.name || '?', msg.where, msg.msg);
    this.markDirty();
  }

  // おなじ キャラクターで つなぎなおした: まえの セッションを そのまま ひきつぐ
  resumeSession(s, t) {
    const oldConn = t.conn;
    if (oldConn && oldConn !== s.conn) {
      // まえの たんまつ（まだ つながっている）は キャラを えらびなおせるように あたらしい セッションへ
      this.send(t, { t: 'kicked', text: '他のたんまつで同じキャラクターがログインしました' });
      const fresh = this.connect(oldConn);
      fresh.authed = true;
    }
    if (s.inWorld) this.leaveWorld(s);
    t.conn = s.conn;
    if (s.conn && typeof s.conn === 'object') this.byConn.set(s.conn, t);
    t.authed = true;
    t.away = false;
    t.awayAt = 0;
    t.trapMap = null; // もどった 直後は わなに 当たらない（world/traps.js）
    t.posSeq++;
    // 第95回 A班: 水鏡の うら・氷の 下の 道で 回線が 切れて もどった → 階の 入口・部屋の 入口（world/c10b-steps.js）
    if (!t.busy) c10bOnPlay(this, t);
    // 第97回 A班: 空の 小島で 回線が 切れて もどった → 階の 入口（world/c10c-steps.js）
    if (!t.busy) c10cOnPlay(this, t);
    // 第99回 A班: 星の 階段で 回線が 切れて もどった → 次の 門の 前の おどり場（world/c10d-steps.js）
    if (!t.busy) c10dOnPlay(this, t);
    // 第100回 A班: 星座の 上で 回線が 切れて もどった → その 星座の 地面（world/c11a-steps.js）
    if (!t.busy) c11aOnPlay(this, t);
    // 第102回 A班: おもて・うらで 回線が 切れて もどった → 立てない 所なら 近くの マス（world/c11b-steps.js）
    if (!t.busy) c11bOnPlay(this, t);
    // 第103回 A班: はかりの 回ろうで 回線が 切れて もどった → 階の 入口（world/c11c-steps.js）
    if (!t.busy) c11cOnPlay(this, t);
    this.sessions.delete(s.id);
    const ctx = t.battleId && this.battles.get(t.battleId);
    if (ctx) {
      for (const a of ctx.battle.allies) if (a.controller === t.id) ctx.battle.setAuto(a.id, !!t.char.battleSettings?.auto);
    }
    const p = partyOf(this, t);
    this.send(t, {
      t: 'enter', sid: t.id, char: viewOf(t), ...(t.prac ? { prac: 1 } : {}), lvCap: capOf(t.char) || undefined, map: t.map, x: t.x, y: t.y, dir: t.dir, posSeq: t.posSeq,
      party: p ? partyState(this, p) : null, board: this.data.board || [], supportLog: [], tavernNews: takeTavernNews(t.char), serverTime: this.now(), ...landMsg(this),
      players: this.playerList(t), resumed: true, inScript: !!(t.runId && this.runs.get(t.runId)), fly: !!t.flying,
    });
    if (ctx && !ctx.battle.over) {
      // 馬車に もどった 人は のぞく（その 人が うごかす キャラ）
      const mine = mineOf(ctx, t.id);
      this.send(t, { t: 'battleStart', snap: ctx.snapFor ? ctx.snapFor(t.id) : ctx.battle.snapshot(), mine, boss: !!ctx.opts.boss, story: !!ctx.opts.fixed, resume: true });
    }
    const run = t.runId && this.runs.get(t.runId);
    if (run) run.resend(t);
    sceneWake(this, t);
    for (const inv of invitesOf(t)) if (this.sessions.get(inv.sid)?.inWorld && this.parties.has(inv.partyId)) this.send(t, { t: 'invite', from: this.sessions.get(inv.sid).char.name, sid: inv.sid });
    bellAgain(this, t);
    warpAskAgain(this, t); // 「一緒に行く？」の 窓
    rewardsAgain(this, t); // 家族ダンジョンの ごほうび（まだ 見て いない 時）
    if (p && p.members.length > 1) {
      for (const sid of p.members) if (sid !== t.id) this.send(this.sessions.get(sid), { t: 'toast', text: `${t.char.name}がもどってきた！` });
      this.sendParty(p);
    }
    this.broadcastPlayers();
  }

  leaveWorld(s) {
    if (!s.inWorld) return;
    battleLeave(this, s);
    resultDone(this, s);
    for (const run of this.runs.values()) {
      if (run.init.id === s.id) { if (!run.keepFor()) run.abort(); }
      else if (run.owner === s && !run.init.inWorld) run.abort(); // のこして いた 続きの もちぬしも 抜けた
      else run.turnGone(s);
    }
    takeOff(this, s, false); endPrac(this, s);
    if (s.char) {
      if (!s.busy || s.busy === 'battle') s.char.pos = posOf(s);
      s.char.lastPlayed = this.now();
    }
    s.inWorld = false; s.invitedBy = s.invitedOld = s.fdCall = null;
    s.busy = null;
    this.leaveParty(s, true);
    applyCaps(this); // ぬけた 人は 元どおり
    this.broadcast({ t: 'left', sid: s.id, name: s.char?.name }, s);
    this.broadcastPlayers();
    this.markDirty();
    this.saveNow({ urgent: true });
  }

  // 第51回 B: 家族のけいじ板に のせる（world/family-board.js。幻の職業の 知らせは F 班が よぶ）
  boardPost(entry) {
    return boardPost(this, entry);
  }

  send(s, msg) {
    if (!s || !s.conn) return;
    if (msg.t === 'enter') noteAll(s.conn, msg.char); // 全部 送る → おぼえなおす（slim-self.js）
    try {
      s.conn.send(msg);
    } catch (e) {
      // きれた
    }
  }

  broadcast(msg, except) {
    for (const s of this.sessions.values()) if (s !== except && s.authed) this.send(s, msg);
  }

  // ───────────── メッセージ ─────────────
  handle(s0, msg, conn) {
    if (!msg || typeof msg.t !== 'string') return;
    const s = this.sessionOf(s0, conn);
    if (conn && s.conn !== conn) return; // ひきつがれた まえの つなぎからは うけつけない
    // あまりに おおい メッセージは むし
    const now = this.now();
    if (now - s.msgWindow > 1000) {
      s.msgWindow = now;
      s.msgCount = 0;
    }
    if (++s.msgCount > 120 && this.rateLimit) return;
    if (!s.authed) {
      if (msg.t === 'hello') return this.onHello(s, msg);
      return;
    }
    if (s.napping && msg.t !== 'ping' && msg.t !== 'vis') sceneWake(this, s);
    switch (msg.t) {
      case 'hello': return this.onHello(s, msg);
      case 'createChar': return this.onCreateChar(s, msg);
      case 'deleteChar': return this.onDeleteChar(s, msg);
      case 'exportChar': return this.onExportChar(s, msg);
      case 'importChar': return this.onImportChar(s, msg);
      case 'syncOut': return this.onSyncOut(s, msg);
      case 'syncIn': return this.onSyncIn(s, msg);
      case 'play': return this.onPlay(s, msg);
      case 'quit': this.leaveWorld(s); return this.send(s, { t: 'chars', chars: this.charList() });
      // 第152回: 画面が 閉じた・もどった（client/net.js）
      case 'vis':
        if (msg.hidden && !s.hidden) s.hiddenAt = this.now();
        s.hidden = !!msg.hidden;
        if (!s.hidden) sceneWake(this, s);
        return;
      case 'ping': if (msg.rtt >= 0) s.rtt = Math.min(2000, Number(msg.rtt) || 0); return this.send(s, { t: 'pong', at: msg.at }); // rtt … 前の 往復に かかった ms（遅い 人の さわり方。qv-scenes-fd-storm.js）
    }
    if (!s.inWorld) return;
    switch (msg.t) {
      case 'move': return this.onMove(s, msg);
      case 'c19': if (msg.k === 'te') return teMsg19(this, s, msg); // 手の 覚え書き
        return play19Msg(this, s, msg); // 第6部 第2章: 葉の 舟の 左右
      case 'race16': return raceMsg16(this, s, msg);
      case 'fa': return onFa(this, s, msg);
      case 'rc': return onRace(this, s, msg);
      case 'my': return onMy(this, s, msg);
      case 'tn': return onTennis(this, s, msg);
      case 'ff': return onFuuraFly(this, s, msg);
      case 'fdKit': return onFdKit(this, s, msg);
      case 'fdSeen': return rewardsSeen(this, s, msg);
      case 'touch': return this.onTouch(s, msg);
      case 'interact': return this.onInteract(s, msg);
      case 'ack': {
        const run = this.runs.get(msg.runId);
        if (run) return run.ack(s, msg);
        if (msg.again) this.send(s, { t: 'scriptEnd', runId: msg.runId, again: true }); // もう おわって いる（おわりの 知らせが とどいて いない）
        return;
      }
      case 'svc': return serviceAction(this, s, msg);
      case 'menu': return this.onMenu(s, msg);
      case 'battle': return battleCommand(this, s, msg);
      // たたかいの けっかを 読みおわった（battles.js）
      case 'resultDone': return resultDone(this, s);
      case 'party': this.onParty(s, msg); if (forBell(s, msg)) { if (msg.action === 'accept') fdCame(this, s); else if (msg.action === 'decline' || msg.action === 'late') s.fdCall = null; } return; // 家族ダンジョンの 鐘
      case 'chat': return this.onChat(s, msg);
      case 'fboard': return boardMessage(this, s, msg);
      case 'dish': return dishMessage(this, s, msg);
      case 'mission': return missionMessage(this, s, s.prac && msg.action === 'claim' ? { t: 'mission' } : msg); // 練習中は 見るだけ（ごほうびは 広間へ 出てから）
      case 'explored': return this.onExplored(s, msg);
      case 'warpTo': return this.onMenu(s, { t: 'menu', action: 'useItem', id: 'return_wing', place: msg.place });
      case 'calm': return void checkBefriendWait(this, s, true); // 画面の 手が あいた（client/calm.js）
      case 'warpAns': return answerWarp(this, s, msg); // 「一緒に行く？」の 答え
      case 'fly': return onFly(this, s, msg); // 風の大鳥（travel.js）
      // 動けなく なった 人の 立てなおし（client の rescue）
      case 'resync': return this.resync(s);
      // 軽い 'self' が 読めなかった（ふつうは おきない）: 全部 送りなおす
      case 'selfAll':
        if (s.conn) s.conn.sentMates = null;
        return this.sendSelf(s);
      // クライアントで おきた エラー（ふぐあいの きろく）
      case 'clientError': return this.onClientError(s, msg);
      case 'joinBattle': {
        if (screenOld(s, this.sessions.get(msg.sid)?.map)) return tellScreenOld(this, s);
        // 第89回: remote … 「戦いに入る」ボタン（どこからでも）。ことわる 時は かならず わけを 出す（同じ 文は 間を あけて）
        const r = joinBattle(this, s, msg.sid, { remote: !!msg.remote });
        if (!r.ok && r.reason) {
          const now = this.now();
          if (msg.remote || r.reason !== s.joinRejText || now - (s.joinRejAt || 0) >= JOIN_COOLDOWN_MS) this.send(s, { t: 'toast', text: r.reason });
          s.joinRejText = r.reason;
          s.joinRejAt = now;
        }
        return;
      }
    }
  }

  onHello(s, msg) {
    if (!this.offline && !this.checkPassword(String(msg.pw || ''))) {
      this.send(s, { t: 'helloFail', reason: '合言葉がちがいます' });
      return;
    }
    s.authed = true;
    if (s.conn) s.conn.note = !!msg.note; // 長く 出る・押すと 消える お知らせを 出せる 画面
    if (s.conn) s.conn.fd = msg.fd === 1; // 家族ダンジョンを 知って いる 画面
    if (s.conn) s.conn.fdSide = msg.side === 1; // その 2つ目（横から見る 冒険）も 知って いる 画面
    if (s.conn) s.conn.sideLv = Number(msg.sideLv) || 3; // 横から見る 冒険の、★いくつまで 知って いる 画面か
    if (s.conn) s.conn.fdRace = msg.race === 1; // その 3つ目（レース）も
    if (s.conn) for (const k of SCREEN_ACTS) s.conn[k] = msg[k] === 1; // 第6部の 第2幕から（章の 番号は どの 幕も 同じ）
    if (s.conn) s.conn.fdMy = msg.my === 1; // 謎解きの扉を 知って いる 画面
    if (s.conn) s.conn.fdStory = msg.mys === 1; // 名探偵の ★1（物語。client/mystery-story-ui.js）を 知って いる 画面
    if (s.conn) s.conn.fdTennis = msg.tennis === 2; // その 4つ目（テニス）も（2 … 作り直した 後の 計算。1 の 画面は 読みこみ直す まで 入れない）
    if (s.conn) s.conn.fly = Number(msg.fly) || 0; // 「フウラと飛ぶ」を 知って いる 画面
    if (s.conn) s.conn.fdz = Number(msg.fdz) || 0; // 家族ダンジョンの ごほうびの 窓（client/fd-prize.js）
    if (s.conn) s.conn.fdKit = msg.kit === 1; // 出発の 前の「職業と装備」の 窓（client/fd-kit.js）
    if (s.conn) s.conn.calm = msg.calm === 1; // 窓が 開いて いない 時を 教えて くれる 画面（client/calm.js）
    if (s.conn) s.conn.warpAsk = msg.warpAsk === 1; // 「一緒に行く？」の 窓を 知って いる 画面（world/warp-ask.js）
    if (s.conn) s.conn.fdNight = msg.night >= 1, s.conn.fdStorm = msg.night >= 2; // おいかけっこの森の ★4（夜の遊園地）・★5（あらしの森）も
    if (s.conn) s.conn.maps = Number(msg.maps) || 0; // 画面が 知って いる 章（shared/screen-maps.js）
    if (s.conn) s.conn.slim = msg.slim === 1; // 'self' を 軽い 形で 読める 画面（shared/slim-self.js）
    this.send(s, {
      t: 'welcome', v: PROTOCOL_VERSION, offline: this.offline, family: this.familyName,
      chars: this.charList(), board: this.data.board || [], serverTime: this.now(), ...landMsg(this),
    });
  }

  // 「だれで遊ぶ？」の 一覧。いつ 遊んだか・今 遊んでいるかは 入れない（その 画面には 出さない）
  charList() {
    return Object.values(this.data.characters)
      .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0))
      .map((c) => ({ id: c.id, name: c.name, job: c.job, level: c.level, look: c.look, equip: c.equip, lookEquip: c.lookEquip, objective: fillLand(c.objective, landOf(this)), ...(c.dish ? { dish: c.dish } : {}) }));
  }

  onCreateChar(s, msg) {
    const name = String(msg.name || '').replace(/[<>&"'\s]/g, '').slice(0, 8);
    if (!name) return this.send(s, { t: 'error', text: '名前を入れてね' });
    if (Object.keys(this.data.characters).length >= 12) return this.send(s, { t: 'error', text: 'キャラクターは12人までです' });
    if (Object.values(this.data.characters).some((c) => c.name === name)) return this.send(s, { t: 'error', text: '同じ名前のキャラクターがいます' });
    const id = 'c' + this.now().toString(36) + Math.floor(this.rng.next() * 1e6).toString(36);
    const c = newCharacter({ id, name, look: msg.look, job: msg.job });
    c.pos = { map: 'overworld', x: START_POS[0] + 0.5, y: START_POS[1] + 0.5, dir: 'down' };
    startNews(c); // 第135回 F4班: 今までの お知らせは 読んだ ことに する（data/news.js）
    c.spawn = { map: 'overworld', x: POS.villageChurch[0] + 0.5, y: POS.villageChurch[1] + 0.5 };
    this.data.characters[id] = c;
    this.markDirty();
    this.saveNow({ urgent: true });
    this.send(s, { t: 'charCreated', id });
    this.broadcast({ t: 'chars', chars: this.charList() });
  }

  // 引っこしコード（transfer.js）
  onExportChar(s, msg) {
    const c = this.data.characters[msg.id];
    if (!c) return this.send(s, { t: 'exportCode', ok: false, text: '見つかりません' });
    // 遊んでいる とちゅうなら 今の いちも 入れる
    for (const x of this.sessions.values()) {
      if (x.inWorld && x.charId === c.id && !x.busy) c.pos = posOf(x);
    }
    this.send(s, { t: 'exportCode', ok: true, id: c.id, name: c.name, code: exportCode(realChar(c), this.now(), landMsg(this).land) });
  }

  onImportChar(s, msg) {
    const r = parseCode(msg.code);
    if (!r.ok) return this.send(s, { t: 'importResult', ok: false, text: r.reason });
    const before = JSON.stringify(realData(this.data));
    const res = importChar(this.data, r.char, { online: (id) => [...this.sessions.values()].some((x) => x.inWorld && x.charId === id) });
    if (!res.ok) return this.send(s, { t: 'importResult', ok: false, text: res.reason });
    const text = {
      new: `${res.name}がやってきた！\n「だれで遊ぶ？」から選んでね。`,
      updated: `${res.name}を、引っ越しコードの新しいデータにしました。`,
      kept: `${res.name}は、こちらのデータが同じか新しいので、そのままにしました。`,
    }[res.mode];
    const land = mergeLandInto(this, r.land); // 第150回: 家族が つけた 名前も
    if (res.mode !== 'kept') {
      // 入れかえる まえの セーブを とっておく
      if (res.mode === 'updated') this.storage?.backup?.('before-import', before);
      this.markDirty();
      this.saveNow({ urgent: true });
      this.broadcast({ t: 'chars', chars: this.charList() });
    }
    this.send(s, { t: 'importResult', ok: true, mode: res.mode, name: res.name, text: [text, ...land].join('\n') });
  }

  // 家族サーバー ⇄ スマホ: キャラを 送る（ids が なければ ぜんぶ）
  onSyncOut(s, msg) {
    const ids = Array.isArray(msg.ids) ? msg.ids.map(String).slice(0, 24) : null;
    // 遊んでいる とちゅうなら 今の いちも 入れる
    for (const x of this.sessions.values()) {
      if (x.inWorld && x.char && (!ids || ids.includes(x.charId)) && !x.busy) x.char.pos = posOf(x);
    }
    const out = buildSyncOut(this, { ids, onlyChanged: !!msg.onlyChanged, from: this.offline ? 'site' : 'server', now: this.now() });
    this.markDirty();
    this.send(s, { t: 'syncPayload', text: out.data.chars.length ? encodeSync(out.data) : '', names: out.names, ids: out.data.chars.map((e) => e.char.id) });
  }

  // 家族サーバー ⇄ スマホ: とどいた キャラと 合わせる
  onSyncIn(s, msg) {
    const r = decodeSync(msg.text);
    if (!r.ok) return this.send(s, { t: 'syncResult', ok: false, text: r.reason, results: [] });
    // 通信が とぎれた ままの キャラは おわらせてから
    for (const x of [...this.sessions.values()]) {
      if (x.away && x.inWorld && r.data.chars.some((e) => e?.char?.id === x.charId)) {
        this.leaveWorld(x);
        this.sessions.delete(x.id);
      }
    }
    const before = JSON.stringify(realData(this.data));
    const results = applySyncIn(this, r.data, { online: (id) => [...this.sessions.values()].some((x) => x.inWorld && x.charId === id), now: this.now() });
    const changed = results.some((x) => ['new', 'updated', 'merged'].includes(x.mode));
    if (changed) {
      // 入れかえる まえの セーブを とっておく
      this.storage?.backup?.('before-sync', before);
      this.markDirty();
      this.saveNow({ urgent: true });
      this.broadcast({ t: 'chars', chars: this.charList() });
    }
    const land = mergeLandInto(this, r.data.land); // 第150回: 家族が つけた 名前も 合わせる
    const place = this.offline ? 'このスマホ' : '家族サーバー';
    this.send(s, { t: 'syncResult', ok: true, changed: changed || land.length > 0, results, lines: [...syncSummary(results, place), ...land] });
  }

  onDeleteChar(s, msg) {
    const c = this.data.characters[msg.id];
    if (!c) return;
    if ([...this.sessions.values()].some((x) => x.charId === c.id && x.inWorld)) return this.send(s, { t: 'error', text: '今遊んでいるキャラクターは消せません' });
    if (msg.confirm !== c.name) return this.send(s, { t: 'error', text: '名前がちがいます' });
    delete this.data.characters[msg.id];
    // 消した しるし（スマホから おなじ キャラが もどってこない ように）
    this.data.deleted = this.data.deleted || {};
    this.data.deleted[msg.id] = this.now();
    // ほかの 人の パーティー・馬車に いた この 人の うつしも はずす（data/wagon.js）
    for (const other of Object.values(this.data.characters)) dropGoneFamily(other, this.data.characters);
    for (const p of this.parties.values()) {
      syncParty(this, p);
      this.sendParty(p);
    }
    this.markDirty();
    this.saveNow({ urgent: true });
    this.broadcast({ t: 'chars', chars: this.charList() });
  }

  onPlay(s, msg) {
    const c = this.data.characters[msg.id];
    if (!c) return this.send(s, { t: 'error', text: 'キャラクターが見つかりません' });
    // 画面の 版が 古い まま、第5部の 地図に いる 人で 始めようと した: 入れずに 知らせる（データは そのまま。screen-maps.js）
    const there = [...this.sessions.values()].find((o) => o !== s && o.charId === c.id && o.inWorld)?.map || (validPos(c.soloPos) || validPos(c.pos))?.map;
    if (screenOld(s, there)) {
      if (s.inWorld) this.leaveWorld(s);
      return this.send(s, { t: 'kicked', text: SCREEN_OLD_TEXT });
    }
    // つなぎなおし（スマホの スリープの あと など）: パーティーも たたかいも そのまま つづける
    if (!this.offline) {
      const prev = [...this.sessions.values()].find((o) => o !== s && o.charId === c.id && o.inWorld);
      if (prev) return this.resumeSession(s, prev);
    }
    // ほかの たんまつで つかっていたら そちらを おわらせる
    for (const other of this.sessions.values()) {
      if (other !== s && other.charId === c.id && other.inWorld) {
        this.send(other, { t: 'kicked', text: '他のたんまつで同じキャラクターがログインしました' });
        this.leaveWorld(other);
      }
    }
    if (s.inWorld) this.leaveWorld(s);
    s.charId = c.id;
    s.char = c;
    normalizeChar(c);
    // ほかの 人の 冒険を 手伝っていた ときは、自分の 冒険の 場所から。
    // 知らない マップ・マップの 外なら はじまりの 場所から
    const home = validPos(c.soloPos);
    delete c.soloPos;
    const pos = home || validPos(c.pos) || { map: 'overworld', x: START_POS[0] + 0.5, y: START_POS[1] + 0.5, dir: 'down' };
    s.map = pos.map;
    s.x = pos.x;
    s.y = pos.y;
    s.dir = pos.dir || 'down';
    s.inWorld = true;
    trapOnPlay(s);
    treasureOnPlay(this, s, c.pos); // 第142回 T: 宝の地図を ほかの 地方へ 移す（1回だけ）・洞窟の 中で 終わった 人
    // 第92回 A班: さかさのピラミッドで 場所と 向きが 食いちがったら、さいごに ふんだ 台へ（world/c9c-steps.js）
    c9cOnPlay(this, s);
    fdOnPlay(this, s); // 家族ダンジョンの 中で 終わった 人 → 町の 入口（world/family-dungeon.js）
    // 第95回 A班: 水鏡の うら・氷の 下の 道で 回線が 切れて もどった → 階の 入口・部屋の 入口（world/c10b-steps.js）
    c10bOnPlay(this, s);
    // 第97回 A班: 空の 小島で 回線が 切れて もどった → 階の 入口（world/c10c-steps.js）
    c10cOnPlay(this, s);
    // 第99回 A班: 星の 階段で 回線が 切れて もどった → 次の 門の 前の おどり場（world/c10d-steps.js）
    c10dOnPlay(this, s);
    // 第100回 A班: 星座の 上で 回線が 切れて もどった → その 星座の 地面（world/c11a-steps.js）
    c11aOnPlay(this, s);
    // 第102回 A班: おもて・うらで 回線が 切れて もどった（world/c11b-steps.js）
    c11bOnPlay(this, s);
    // 第103回 A班: はかりの 回ろうで 回線が 切れて もどった → 階の 入口（world/c11c-steps.js）
    c11cOnPlay(this, s);
    s.busy = null;
    s.level = c.level;
    // 第44回: 前に 進化を まっていた 仲間が いれば、フィールドに 出た あとで たずねる
    s.evoCheck = true;
    // 大鳥に のったまま 終わった ときは 空から つづける
    setFlying(s, canFlyMap(pos.map) && (home ? !!home.fly : pos === c.pos && !!c.riding));
    const p = newParty(this, s.id);
    s.partyId = p.id;
    const rides = giveSideRides(c); // もう 終えて いる クエストの 乗り物（1つの 知らせに まとめる）
    const back = []; // 石の 上で 待って いた 仲間が もどった 知らせ（ちがう 階から・前の 版の しるし だけ）
    tidyHold(this, p, back);
    syncParty(this, p);
    applyCaps(this);
    if (c.hp <= 0) c.hp = 1;
    const supportLog = c.supportLog || [];
    c.supportLog = [];
    this.send(s, {
      t: 'enter', sid: s.id, char: c, ...(s.prac ? { prac: 1 } : {}), map: s.map, x: s.x, y: s.y, dir: s.dir, posSeq: s.posSeq,
      party: partyState(this, p), board: this.data.board || [], supportLog, tavernNews: takeTavernNews(c), serverTime: this.now(), ...landMsg(this),
      players: this.playerList(s), fly: !!s.flying,
    });
    for (const text of back) this.send(s, { t: 'toast', text });
    if (rides) this.send(s, { t: 'toast', text: rides, ms: 8000 });
    rewardsAgain(this, s);
    this.broadcast({ t: 'joined', sid: s.id, name: c.name }, s);
    this.broadcast({ t: 'chars', chars: this.charList() });
    this.broadcastPlayers();
    this.markDirty();
    // はじめての ときは オープニング
    if (!c.flags.p_opening) runScript(this, s, 'opening');
    // まえの バージョンで 森の ぬしを たおしていた 人は、ゆめの なかで 紋章の ちからに めざめる
    else if (c.flags.c1_treant && !c.flags.monster_bond) runScript(this, s, 'bond_dream');
  }

  // 第89回: パーティーの 家族が して いる ボス・物語の 戦い（「戦いに入る」ボタン。party.js の partyState の fights）
  partyFights(p) {
    const out = [];
    for (const ctx of this.battles.values()) {
      if (ctx.partyId !== p.id || ctx.battle.over || !remoteJoinable(ctx)) continue;
      const names = ctx.sids.map((sid) => this.sessions.get(sid)?.char?.name).filter(Boolean);
      if (!names.length) continue;
      out.push({ id: ctx.id, sid: ctx.sids[0], name: names.length > 1 ? `${names[0]}たち` : names[0], sids: [...ctx.sids], boss: !!ctx.opts.boss });
    }
    return out;
  }

  // たおした まものが なかまに なりたがっている（レベルは いつも 1。party.js の befriendLevel）
  //   パーティーが あいていれば パーティー、いっぱいなら あいている 馬車、どちらも いっぱいの ときだけ だれが 酒場へ もどるか えらぶ
  //   share: べつに きいて いる 家族の キャラの id（なりたそうに している 知らせを 出さない。world/recruit-share.js）
  //   opts.wait … 一緒に 戦った 家族に きく 時（c.befriendWait の id。world/recruit-share.js）。「はい」なら いつも 酒場へ（パーティー・馬車は かえない）/ opts.from … いっしょに 戦った 人
  offerBefriend(s, species, level = befriendLevel(), share = null, opts = {}) {
    const m = MONSTERS[species];
    if (!m || s.busy) return;
    const c = s.char;
    ensureCompanions(c);
    dropMissingFam(this, c);
    const id = 'o' + (++this.offerSeq || (this.offerSeq = 1)) + Math.floor(this.rng.next() * 1e6).toString(36);
    s.befriendOffer = { id, species, level, wait: opts.wait || null };
    const p = partyOf(this, s);
    let yes;
    // 仲間が いっぱい（ROSTER_MAX）: 配合して あける・あずかり所へ 送る・さよなら・やめる（world/farewell.js。第35回・第43回 C）
    if (rosterIsFull(c)) yes = [['call', (run) => { run.meta.ask = false; }], ...befriendFullSteps(c, id, m.name)];
    else if (opts.wait) yes = [['befriend', id, '__tavern']];
    else if (!rosterFull(c)) {
      yes = [['befriend', id, null]];
    } else {
      const wagon = hasWagon(c) ? c.wagonKeys : [];
      const name = (k) => nameOfKey(this, c, k) || '？';
      // 第67回: しゅるい・レベルも 出す（だれを もどすか 決めやすく。家族が ねがった）
      const charOf = (k) => (k.startsWith('fam:') ? this.data.characters[k.slice(4)] : companionOf(c, k)?.char) || null;
      const label = (k, where) => {
        const ch = charOf(k);
        const kind = ch ? (ch.species ? MONSTERS[ch.species]?.name || '' : jobLabel(ch.job, ch)) : '';
        const body = [kind, ch ? `Lv${ch.level}` : ''].filter(Boolean).join(' ');
        return body || where ? `${name(k)}（${body}${body ? where : where.replace('・', '')}）` : name(k);
      };
      const keys = [...c.partyKeys, ...wagon];
      yes = [
        ['say', null, wagon.length ? 'パーティーも馬車もいっぱいだ。\nだれかに酒場で待っていてもらおう。' : 'パーティーがいっぱいだ。\nだれかに酒場で待っていてもらおう。'],
        ['choice', 'だれが酒場へもどる？', [...c.partyKeys.map((k) => label(k, wagon.length ? '・パーティー' : '')), ...wagon.map((k) => label(k, '・馬車')), `${m.name}が酒場で待つ`],
          [...keys.map((k) => [['befriend', id, k]]), [['befriend', id, '__tavern']]]],
      ];
    }
    const run = runSteps(this, s, [
      ['showMon', species],
      ['sfx', 'sparkle'],
      ['say', null, opts.wait ? `${opts.from ? `${opts.from}と一緒に倒した` : ''}${m.name}が\n起き上がり、${c.name}の仲間に\nなりたそうにこちらを見ている！` : `なんと${m.name}が起き上がり\n仲間になりたそうにこちらを見ている！`],
      ['choice', `${m.name}を仲間にしてあげますか？`, ['はい', 'いいえ'], [
        yes,
        [['say', null, `${m.name}はさびしそうに去っていった…`], ['befriend', id, false]],
      ]],
      ['showMon', null],
    ]);
    if (opts.wait) run.meta.ask = true; // 家族の 戦い などが 始まったら とじて よい（ask-free.js の askLetGo）
    if (p && p.members.length > 1 && !opts.wait) for (const sid of p.members) {
      const q = this.sessions.get(sid);
      if (q && !share?.includes(q.charId)) this.send(q, { t: 'toast', text: `${m.name}が${c.name}の仲間になりたそうにしている！` });
    }
  }

  // 家族と 一緒に 戦った 魔物が 2ひき 以上 まって いる: 1つの 一らんで えらぶ（world/recruit-share.js の pickWaiting）
  offerWaiting(s, n) {
    dropMissingFam(this, ensureCompanions(s.char));
    runSteps(this, s, [
      ['sfx', 'sparkle'],
      ['say', null, `家族と一緒に倒した魔物が${n}ひき、\n${s.char.name}の仲間になりたそうに\nこちらを見ている！`],
      ['call', pickWaiting],
    ]).meta.ask = true;
  }

  broadcastPlayers() {
    const list = this.playerList(null);
    for (const s of this.sessions.values()) if (s.inWorld) this.send(s, { t: 'players', players: list });
  }

  playerList(except) {
    return [...this.sessions.values()].filter((x) => x.inWorld && x !== except).map((x) => ({ sid: x.id, name: x.char.name, level: x.char.level, job: worn(x.char).job, map: x.map, partyId: x.partyId, away: !!x.away }));
  }

  // ───────────── いどう ─────────────
  onMove(s, msg) {
    if (play19Move(this, s, msg)) return; // 舟に 乗って いる（world/c19a-play.js）
    if (s.busy) return;
    if (msg.seq !== undefined && msg.seq !== s.posSeq) return; // テレポートより まえの いち
    const x = Number(msg.x), y = Number(msg.y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const map = MAPS[s.map];
    if (x < 0 || y < 0 || x >= map.w || y >= map.h) return;
    // あまりに とおくへの いどうは みとめない（ワープ いがい）。
    // 歩けない ところ（山・海 など）は 大鳥で とんでいる ときだけ（travel.js）
    if ((Math.hypot(x - s.x, y - s.y) > 6 && !raceJump16(this, s, x, y)) || (!moveAllowed(this, s, map, x, y) && !sceneOpens(this, s, x, y))) { // 空の 上の 凧（第147回 A役）
      this.send(s, { t: 'setPos', map: s.map, x: s.x, y: s.y, dir: s.dir, seq: s.posSeq });
      return;
    }
    const oldTx = Math.floor(s.x), oldTy = Math.floor(s.y);
    s.x = x;
    s.y = y;
    s.dir = ['up', 'down', 'left', 'right'].includes(msg.dir) ? msg.dir : s.dir;
    s.moving = !!msg.moving;
    if (msg.turn) s.turnN = (s.turnN || 0) + 1; // その場で 向きだけ 入れた 回数（家族ダンジョンの 案内役。client/turn-only.js）
    // 走っている（乗り物の 絵。world/vehicles.js）
    s.running = !!msg.run && s.moving;
    s.follow = !!msg.follow;
    s.moveAt = Number.isFinite(msg.at) ? Math.round(msg.at) : undefined; // その 人の 画面の 時計（そのまま 配る だけ。client/mate-pos.js）
    const tx = Math.floor(x), ty = Math.floor(y);
    // こうふくのくつ: 歩いた マスを 数える（world/perks.js）
    if (!s.prac && (tx !== oldTx || ty !== oldTy)) walkSteps(this, s, Math.abs(tx - oldTx) + Math.abs(ty - oldTy));
    // 時間の わなの 毒（しばらく）と、わなの マスに 入った 時（world/traps.js）
    if (tx !== oldTx || ty !== oldTy) { trapPoisonWalk(this, s, Math.abs(tx - oldTx) + Math.abs(ty - oldTy)); stepTrap(this, s); }
    // 第117回 G1班: れん金がまは なくした（前の かまの 中みは セーブを 読む 時に できあがり。world/alchemy.js）
    // 第117回: 魔物の 卵も 歩くと かえりに 近づく（どこを 歩いても）
    if (!s.prac && (tx !== oldTx || ty !== oldTy)) eggSteps(this, s, Math.abs(tx - oldTx) + Math.abs(ty - oldTy), this.weatherOn ? weatherFor(this, s, map) : null);
    // 第143回: 虹の ふもとの 光（近づくと 拾う。world/rainbow.js）
    if (this.weatherOn && (tx !== oldTx || ty !== oldTy)) bowCheck(this, s, map);
    if (tx !== oldTx || ty !== oldTy) this.onEnterTile(s, tx, ty);
    // より道 2.0: 町に 入ると 向こうから 人が 来る（world/quests-v2.js）
    if (tx !== oldTx || ty !== oldTy) qvMove(this, s);
  }

  // 世界の フラグ（橋・とびら・人・イベントの 場所）。さそわれて 手伝っている ときは リーダーの ものがたりの 世界
  worldFlags(s) {
    return (this.hostOf(s) || s).char?.flags || {};
  }

  // '@night' … 夜の あいだ（夜だけ 出る 人・夜は 家に 帰る 人。パーティーの 時計で）
  // '@noon'・'@am'・'@pm' … お日さまの むき（第4章の オベリスクの 影。clock.js の timeFlag）
  hasFlagFn(s) {
    const flags = this.worldFlags(s);
    // 第92回 A班: '@flip' … その 人の 向きが さかさ（さかさのピラミッド。人ごと。world/c9c-steps.js）
    // 第95回 A班: '@w0'〜'@w2' … パーティーの 水の 高さ（水鏡の うら）・'@&a&b' … a と b の 両方（world/c10b-steps.js）
    // 第97回 A班: '@br<すき間>:<色>' … パーティーの 音の 橋（空の 小島。world/c10c-steps.js）
    // 第143回: '@rain' … 今 いる 所が 雨・雷雨（world/weather.js）
    // 第103回 A班: '@cf<g>'・'@lb<g>' … パーティーの アルゴルと 家族の 台（はかりの 回ろう。world/c11c-steps.js）
    const has = (f) => (f === '@flip' ? !!s.char?.c9cFlip : f[0] === '@' ? (play19Flag(this, s, f) ?? play19bFlag(this, s, f, has) ?? play18Flag(this, s, f, has) ?? play18cFlag(this, s, f, has) ?? play18dFlag(this, s, f) ?? c10bFlag(this, s, f, has) ?? c10cFlag(this, s, f) ?? c11cFlag(this, s, f) ?? (f === '@rain' ? rainingFor(this, s) : undefined) ?? timeFlag(f, fracFor(this, s))) : !!flags[f]);
    return has;
  }

  onEnterTile(s, tx, ty) {
    // 空の 上: 出入り口・イベント・ばしょの きろくは なし
    // 第71回: 階だんで ついた 階だんの 上から 1マスでも うごいたら、その 階だんは また つかえる（world/stairs.js）
    const guarded = stairGuarded(s, tx, ty);
    if (!guarded) s.stairGuard = null;
    if (s.flying) return;
    const map = MAPS[s.map];
    // 第90回 A班: フラグで 出てくる 出入り口（warp.show。守り星の石の 南の 階段 など）
    const w0 = !guarded && map.warpAt.get(ty * map.w + tx);
    const w1 = w0 && (!w0.show || condOk(w0.show, this.hasFlagFn(s))) ? w0 : null;
    // 第146回 A班: alt … その しるしが ある 間は 別の 所へ（谷の 奥: 50年前の 夕方は 昔の 村）
    const warp = w1?.alt && this.hasFlagFn(s)(w1.alt.flag) ? { ...w1, to: w1.alt.to } : w1;
    if (warp) {
      const to = warp.to;
      const fromMap = s.map, fx = s.x, fy = s.y;
      if (s.fdFrom && fdBack(this, s, to)) return; // 家族ダンジョンの 鐘で 洞窟などから 来た 人は 元の 場所へ
      // 第71回: 階だんから 階だんへは、行き先の 階だんの 真上に つく（ほかの 出入り口は これまで どおり）
      const land = warpLanding(fromMap, warp, this.hasFlagFn(s));
      this.placeSession(s, land.map, land.x, land.y, land.dir, true);
      guardStair(s, land);
      this.warpFollowers(s, fromMap, fx, fy, land);
      missionFloor(this, s, land.map); // 家族ミッション（いっしょに ダンジョンの 階へ）
      // ついた ときの しかけ（「○階に 来た」など）は これまでの つく マス（to）で みる
      this.checkTriggers(s, Math.floor(to.x), Math.floor(to.y));
      return;
    }
    // 第67回: 千年前の 町（ルーラの 行き先。data/past-places.js）。物語の しかけより 先に おぼえる
    const pid = !this.hostOf(s) && pastPlaceAt(s.map, tx, ty);
    if (pid && !s.char.visited?.[pid]) {
      s.char.visited = s.char.visited || {};
      s.char.visited[pid] = true;
      noteWake(s.char, pid);
      const party = partyOf(this, s);
      if (party && party.members.length > 1) this.sendParty(party);
    }
    // 第8章 第4幕: 青い 火は 歩くと 消える（world/c8r-steps.js）
    stepC8r(this, s, tx, ty);
    // 第3部 第1章 第1幕: 光の輪（こけ・とびら・見えない 穴。world/c9a-steps.js）
    if (stepC9a(this, s, tx, ty)) return;
    // 第3部 第1章 第3幕: さかさの 台・ふきぬけ（world/c9c-steps.js）
    if (stepC9c(this, s, tx, ty)) return;
    // 第3部 第2章 第2幕: 氷の 下の こっそり（見はり・うすい 氷。world/c10b-steps.js）
    if (stepC10b(this, s, tx, ty)) return;
    // 第3部 第2章 第3幕: ベルトの 工場の おし出される 箱（world/c10c-steps.js）
    if (stepC10c(this, s, tx, ty)) return;
    // 第3部 第3章 第1幕: ひとふで書きの 星座（星に 入った・地面へ おりた。world/c11a-steps.js）
    stepC11a(this, s, tx, ty);
    // 第3部 第3章 第2幕: 月の 光の ゆか・助けの 歩数（world/c11b-steps.js）
    stepC11b(this, s, tx, ty);
    // 第3部 第3章 第3幕: 家族の 台・見はりの カード・助けの 歩数（world/c11c-steps.js）
    if (stepC11c(this, s, tx, ty)) return;
    // 第3部 第3章 第4幕: 音の 間の 7色の 台（world/c11d-steps.js）
    if (stepC11d(this, s, tx, ty)) return;
    if (this.checkTriggers(s, tx, ty)) return;
    // ようがんの 地面（第3章。world/hazards.js）
    if (!sceneLive(this, s)) stepHazard(this, s, tx, ty); // 遊びの 場面（竜の 卵はこび）の 間は へらない
    // 大地の こどう（第5章 Step 6 の 大地の 神殿 7階。world/tremor.js）
    stepTremor(this, s, tx, ty);
    // 時のほこらの 砂時計の とびら（第6章。world/time-glass.js）
    stepSand(this, s, tx, ty);
    // 星めぐりの古道の 星の もや・ミナモの 星読みの 歩数（第6章 Step 3・4。world/star-sight.js）
    if (stepStars(this, s, tx, ty)) return;
    // 止まった時計塔の 止まった 部屋の 歩数（第6章 Step 5。world/tokei.js）
    if (stepTokei(this, s, tx, ty)) return;
    // ばしょの きろく（きかんのはね）。リーダーの 冒険を 手伝っている あいだは 自分の きろくに しない
    if (this.hostOf(s)) return;
    let found = false;
    for (const [id, p] of Object.entries(PLACES)) {
      if (s.map === 'overworld' && tx >= p.x && ty >= p.y && tx < p.x + p.w && ty < p.y + p.h && !s.char.visited?.[id]) {
        s.char.visited = s.char.visited || {};
        s.char.visited[id] = true;
        found = true;
        noteWake(s.char, id);
      }
    }
    for (const [id, p] of Object.entries(SEA_PLACES)) {
      const [rx, ry, rw, rh] = p.rect;
      if (s.map === p.map && tx >= rx && ty >= ry && tx < rx + rw && ty < ry + rh && !s.char.visited?.[id]) {
        s.char.visited = s.char.visited || {};
        s.char.visited[id] = true;
        found = true;
        noteWake(s.char, id);
      }
    }
    // 小さな 村（ルーラの 行き先に 出る だけ。data/rura-places.js の VILLAGES）
    const vil = VILLAGES[s.map];
    if (vil && !vil.need && !s.char.visited?.[s.map]) {
      s.char.visited = s.char.visited || {};
      s.char.visited[s.map] = true;
      found = true;
    }
    // リーダーが 新しい 場所に 来たら、なかまの 行き先（帰り道の羽・ルーラ）も ふえる
    const party = found && partyOf(this, s);
    if (party && party.members.length > 1) this.sendParty(party);
  }

  // リーダーに「ついていく」に している なかまは、でいりぐちも いっしょに とおる
  //   skip … 動かさない 人（「一緒に行く？」と 聞く 家族。world/warp-ask.js）
  warpFollowers(s, fromMap, fx, fy, to, skip = null) {
    const p = partyOf(this, s);
    if (!p || p.leader !== s.id) return;
    let i = 0;
    for (const sid of p.members) {
      const m = this.sessions.get(sid);
      if (!m || m === s || skip?.has(m) || !m.follow || m.away || !m.inWorld || m.map !== fromMap) continue;
      if (Math.hypot(m.x - fx, m.y - fy) > 12 || !askLetGo(this, m)) continue;
      const at = this.besideSpot(to, i++, s, m);
      this.placeSession(m, to.map, at.x, at.y, to.dir, true);
    }
  }
  // to（リーダー s の 着いた 所）の そばの、m が 立てる 所（i … 何人目か）。なければ to と 同じ マス
  //   リーダーの マスから 数歩で 歩いて 行ける 所だけ（かべの 向こう・囲まれた マスに 置かない）。立てるかは、今の 物語の 印で、リーダーと 本人の 両方で 見る
  //   list … ならべる 順を 自分で 決める 時（[[dx, dy], …]。負けた あとの「もう一度いどむ」。world/boss-hints.js）
  besideSpot(to, i = 0, s = null, m = null, list = null) {
    // 第57回: 出入り口（ワープ）の 上には 置かない（すごろく場で 上り階だんの 上に 置かれ、ふみ直せず 出られなかった）
    const offs = list || [[0, 1], [-1, 1], [1, 1], [0, 2], [-1, 0], [1, 0], [-1, 2], [1, 2], [0, -1]];
    const map = MAPS[to.map], sx = Math.floor(to.x), sy = Math.floor(to.y);
    if (!map) return { x: to.x, y: to.y };
    // その 人が to の 地図に いる ことに して 聞く（印には、今 いる 地図で かわる 物が ある）
    const hass = [s, m].filter(Boolean).map((p) => this.hasFlagFn(Object.create(p, { map: { value: to.map }, x: { value: to.x }, y: { value: to.y } })));
    if (!hass.length) hass.push(() => false);
    const from = hass.map((has) => effectiveTile(map, sx, sy, has));
    const ok = (x, y) => hass.every((has, k) => canStand(map, x + 0.5, y + 0.5, has) && safeFloor(map, x, y, effectiveTile(map, x, y, has), from[k]));
    const seen = new Set([`${sx},${sy}`]);
    for (let q = [[sx, sy]], n = 0; n < BESIDE_STEPS; n++) {
      const next = [];
      for (const [x, y] of q) for (const [dx, dy] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) {
        const key = `${x + dx},${y + dy}`;
        if (!seen.has(key) && ok(x + dx, y + dy)) { seen.add(key); next.push([x + dx, y + dy]); }
      }
      q = next;
    }
    for (let k = 0; k < offs.length; k++) {
      const [ox, oy] = offs[(i + k) % offs.length];
      if (!seen.has(`${sx + ox},${sy + oy}`)) continue;
      const x = to.x + ox, y = to.y + oy;
      return hass.every((has) => canStand(map, x, y, has)) ? { x, y } : { x: sx + ox + 0.5, y: sy + oy + 0.5 }; // 体が かべに かかる 時は マスの まん中
    }
    return { x: to.x, y: to.y };
  }

  checkTriggers(s, tx, ty) {
    const map = MAPS[s.map];
    for (const tr of map.triggers) {
      if (tx >= tr.x && ty >= tr.y && tx < tr.x + tr.w && ty < tr.y + tr.h) {
        if (!condOk(tr.show, this.hasFlagFn(s))) continue;
        if (runScript(this, s, tr.script)) return true;
      }
    }
    return false;
  }

  // サーバーが いちを きめる（テレポート・ワープ）。opts.fly … 大鳥に のったまま（ほかは おりる）
  placeSession(s, mapId, x, y, dir, notify = true, opts = {}) {
    if (s.map !== mapId && screenOld(s, mapId)) return tellScreenOld(this, s); // 古い 画面: 知らない 章の 地図へは うつさない
    // 家族ダンジョンの 部屋へは、その 冒険に 入って いる 人だけ（家族を 追う どの 道から 来ても、広間へ。部屋へは 扉から）
    if (isFdRunMap(s.map) && !(isFdRunMap(mapId) && fdMayEnter(this, s, mapId))) fdSettle(this, s); // 勝って いて、宝箱が まだの 人へ（leaveFd から 来た 時は、そこで もう わたして いる）
    if (isFdRunMap(mapId) && !fdMayEnter(this, s, mapId)) return s.map === FD_LOBBY ? undefined : leaveFd(this, s);
    // 洞窟に 入った 場所を おぼえる（みちびきの糸。escape.js）
    const prac = !!s.prac;
    if (!isFdRunMap(mapId) && (prac || isFdRunMap(s.map))) takeOff(this, s, !prac), endPrac(this, s), dropFromRun(this, s); // 家族ダンジョンの 部屋を 出た（練習なら、練習も 終わり）
    if (!prac) noteDungeonEntry(s, { map: s.map, x: s.x, y: s.y, dir: s.dir }, mapId);
    noteTreasureMove(this, s, mapId); // 第142回 T: クリアした 宝の洞窟から 出た（地図を どうするか 聞く しるし。world/treasure.js）
    // のろいの宝の のろいは ピラミッドの 外に 出ると とける（world/pyramid.js）
    notePyramidMove(this, s, mapId);
    // 第92回 A班: さかさのピラミッドの 向きは 階を かわると ふつうに もどる（world/c9c-steps.js）
    noteC9cMove(this, s, mapId);
    // 第94回 A班: 溶岩に 追われる 階に 入った（つなぎなおしと 見分ける。world/c10a-steps.js）
    noteC10aMove(this, s, mapId);
    // 第95回 A班: こっそりの 歩数は 階ごと（world/c10b-steps.js）
    noteC10bMove(this, s, mapId);
    // ひみつのダンジョンの ちょうせん（つづきか・とちゅうから 来たか・外へ 出たか。world/secret.js）
    noteSecretMove(this, s, mapId);
    // 第88回 G3班: まぼろしの回廊へ 入る 時、とびらの 光を 持ち物に 合わせる（world/rivals-r88.js）
    rivalHallEnter(this, s, mapId);
    // 第142回 M: 家族の 地図の「緑の しるし」（いっしょに 冒険して いる 人が どの 地図に いるか。地図が かわった 時だけの 短い 知らせ）
    if (s.map !== mapId) {
      const p = partyOf(this, s);
      if (p?.members.length > 1) for (const sid of p.members) if (sid !== s.id) this.send(this.sessions.get(sid), { t: 'pmap', sid: s.id, map: mapId });
    }
    s.map = mapId;
    s.x = x;
    s.y = y;
    s.dir = dir || s.dir;
    s.posSeq++;
    s.invuln = 1500;
    s.stairGuard = null;
    setFlying(s, !!opts.fly && canFlyMap(mapId));
    if (notify) this.send(s, { t: 'setPos', map: mapId, x, y, dir: s.dir, seq: s.posSeq, fly: !!s.flying });
    noteHoldMove(this, s); // 石の 上で 待って いた 仲間は、リーダーが その 階を 出ると もどって くる（world/hold.js）
    this.markDirty();
  }

  // さそわれて リーダーの 冒険を 手伝っている ときは、その リーダー（ほかは null）
  hostOf(s) {
    const p = partyOf(this, s);
    if (!p || p.members.length < 2 || p.leader === s.id) return null;
    const leader = this.sessions.get(p.leader);
    return leader?.char ? leader : null;
  }

  // パーティーが おわって ひとりに なった: 自分の 冒険の 場所へ もどる
  returnHome(s) {
    const pos = validPos(s.char.soloPos);
    delete s.char.soloPos;
    this.markDirty();
    const by = isFdMap(s.map) ? s.leftBy : '', called = !!s.fdFrom?.solo; // 家族ダンジョンの 中で 1人に なった 時は、わけも
    s.fdFrom = null;
    if (!pos || (pos.map === s.map && Math.hypot(pos.x - s.x, pos.y - s.y) < 1)) return;
    this.goBack(s, pos, called);
    this.send(s, { t: 'toast', text: `${by ? `${by}がパーティーからはなれて、1人になったので、\n` : ''}${s.char.name}は自分の冒険にもどった！\n（${called ? '鐘で呼ばれる' : 'パーティーに入る'}前の場所へ）`, ...(by ? { ms: 7000 } : {}) });
    this.broadcastPlayers();
  }

  // おぼえて おいた 場所へ。fix … つなぎ直した 時と 同じ 直し（その 階の 入口からに なる 所・立てない 所）も する（家族ダンジョンの 鐘）
  goBack(s, at, fix = true) {
    const pos = validPos(at);
    if (!pos) return false;
    this.placeSession(s, pos.map, pos.x, pos.y, pos.dir || s.dir, true, { fly: !!pos.fly });
    if (fix && s.map === pos.map && [c9cOnPlay, c10bOnPlay, c10cOnPlay, c10dOnPlay, c11aOnPlay, c11bOnPlay, c11cOnPlay].map((f) => f(this, s)).some(Boolean)) this.placeSession(s, s.map, s.x, s.y, s.dir, true);
    return true;
  }

  // 第59回: いのりの場所（ルーラ・帰り道の羽の「最後にお祈りしたところ」）。手伝っている 人は リーダーの いのりの場所。
  //   使えない（まだ いのって いない・きえた マップ・宝の洞窟・ひみつのダンジョン）ときは null
  prayDest(s) {
    const own = this.hostOf(s)?.char.spawn || s.char?.spawn;
    if (!own || typeof own.map !== 'string' || !MAPS[own.map] || /^(tm_|sd_)/.test(own.map)) return null;
    const sp = layoutFix(own);
    const at = standSpot(MAPS[sp.map], sp.x, sp.y, this.hasFlagFn(s));
    return { map: sp.map, x: at.x, y: at.y, dir: 'down' };
  }

  // note: 目を覚ました ときの おしらせに 足す ことば（全滅で お金が へった など）
  respawn(s, note = '') {
    // ひみつのダンジョンの 階で 全滅: 入口の 広間で 目を覚ます（world/secret.js）
    if (secretRespawn(this, s, note)) return;
    // 第99回 A班: 星の 階段・いただきで 全滅: その 門の 前の おどり場で 目を 覚ます（world/c10d-steps.js）
    if (c10dRespawn(this, s, note)) return;
    // さそわれて 来ている 人は リーダーの いのりの場所で（みんな いっしょに 目を覚ます）
    // 第135回 F4班: 新しい 町に 着いた あと、まだ お祈りを して いない 時は その 町で（world/wake.js）
    const home = this.hostOf(s)?.char || s.char;
    const wake = wakeSpot(home, s.map);
    const own = home.spawn || s.char.spawn;
    const sp = wake || (own && MAPS[own.map] ? layoutFix(own) : { map: 'overworld', x: POS.villageChurch[0] + 0.5, y: POS.villageChurch[1] + 0.5 });
    // 教会の 人・かべ・宝箱と 重ならない、いちばん ちかい ところで 目を覚ます（重なると 動けなく なる）
    const at = standSpot(MAPS[sp.map], sp.x, sp.y, this.hasFlagFn(s));
    fullHeal(s.char);
    this.placeSession(s, sp.map, at.x, at.y, 'down', true);
    this.send(s, { t: 'toast', text: `${s.char.name}は${wake ? wake.name : '祈りの場所'}で目を覚ました。\n「無理はいけませんよ」${note ? `\n${note}` : ''}`, afterBattle: true });
  }

  mapKind(id) { return MAPS[id]?.kind; }

  // ───────────── モンスターに ふれた ─────────────
  onTouch(s, msg) {
    if (s.busy || s.invuln > 0 || s.flying || s.calm19 > this.now()) return; // calm19 … 残り足の しかけの 間（第6部。c19b-play.js）
    const ms = this.mapStates.get(s.map);
    const sym = ms?.symbols.get(msg.id);
    if (!sym || sym.busy || sym.stun > 0) return;
    // 昼の 人には 夜の まものは 見えない（その ぎゃくも）
    if (!symbolVisible(sym, isNightFor(this, s))) return;
    if (Math.hypot(sym.x - s.x, sym.y - s.y) > 2.5) return;
    const zone = MAPS[s.map].zoneAt(Math.floor(s.x), Math.floor(s.y));
    if (zone.startsWith('safe') && !sym.yn) return; // yn … 夜の 屋根番の 虫（ぬい目は、ふだんの 魔物が 出ない 所にも ある。world/c18c-watch.js）
    // より道 2.0: 手配の 魔物（パーティーの みんなで 戦う。world/quests-v2.js）
    if (sym.nu) { nushiTouch(this, s, sym); return; } // 第139回 M1: 夜の 幻の主（world/nushi.js）
    if (sym.qv) { qvTouch(this, s, sym); return; }
    if (sym.slp || yamaTouch(this, s, sym) || touch18c(this, s, sym)) return; // 眠って いる 魔物・夜の 山番（第6部）
    startFieldBattle(this, s, sym);
  }

  // ───────────── しらべる・はなす ─────────────
  onInteract(s, msg) {
    if (s.busy || s.flying) return;
    if (sceneUse(this, s)) return; // 第142回 Q: サブクエストの 物（world/qv-scenes.js）
    const map = MAPS[s.map];
    // 人・宝箱が 出ているかは 世界の フラグで（手伝っている ときは リーダーの 世界）
    const hasFlag = this.hasFlagFn(s);
    if (msg.kind === 'npc') {
      const n = map.npcById[msg.id];
      // 今は いない 人に 話した: 画面が 古くて、前の 版の 人が まだ 見えて いる 時は 知らせる
      if (!n || !condOk(n.show, hasFlag)) return screenBehind(s) ? tellScreenOld(this, s) : undefined;
      const reach = (n.wander || 0) + (n.big ? 3.5 : 2.6);
      const w18 = fuuraAt18(this, s, n); // 第4幕: 前を 歩く フウラ（いる 所が かわる）
      if (Math.hypot((w18 ? w18.x : n.x + 0.5) - s.x, (w18 ? w18.y : n.y + 0.5) - s.y) > reach + 1.5) return;
      runScript(this, s, n.script);
      return;
    }
    // 石の 上で 待って いる 仲間（world/hold.js）
    if (msg.kind === 'hold') {
      const owner = holdTalkOwner(this, s);
      if (owner) new ScriptRun(this, s, [s], [['call', holdTalk]], { owner, scriptId: 'hold_talk' }).start();
      return;
    }
    // 第150回: 第5部の 相棒（むいて 調べると 遊べる）
    if (msg.kind === 'buddy') { if (buddyNear(this, s)) runScript(this, s, 'c15a_buddy'); return; }
    if (msg.kind !== 'tile') return;
    const tx = Math.floor(msg.x), ty = Math.floor(msg.y);
    if (Math.hypot(tx + 0.5 - s.x, ty + 0.5 - s.y) > 3) return;
    // 第100回 A班: ひとふで書きの 星座（星の 上で 線の 向きを しらべる・星を しらべて やり直す。world/c11a-steps.js）
    if (c11aInteract(this, s, tx, ty)) return;
    // 第102回 A班: 月かげの 戸（乗って A）・ランプ（world/c11b-steps.js）
    if (c11bInteract(this, s, tx, ty)) return;
    // 第103回 A班: かげの 台で アルゴルを よぶ・よびもどす（world/c11c-steps.js）
    if (c11cInteract(this, s, tx, ty)) return;
    if (play19bInteract(this, s, tx, ty)) return; // ふいご（world/c19b-play.js）
    if (play19Interact(this, s, tx, ty)) return; // 種・土・葉の 舟（world/c19a-play.js）
    const key = ty * map.w + tx;
    // たからばこ（フィールドの 宝箱は 開けると きえる）
    const chest = map.chestAt.get(key);
    if (chest && condOk(chest.show, hasFlag) && !(chestVanishes(map) && s.char.chests[chest.id])) return this.openChest(s, chest);
    // フィールドに ランダムに 出る 宝箱（fieldchests.js）
    const fc = fieldChestNear(this.mapStates.get(s.map), s, tx, ty);
    if (fc) {
      missionChest(this, s); // 家族ミッション（いっしょに 宝箱）
      return runSteps(this, s, openFieldChest(this, s, mapState(this, s.map), fc));
    }
    // 小さなメダル（つぼ・井戸・光る 場所 など。casino.js）
    const medal = medalSearchSteps(this, s, tx, ty);
    if (medal) return runSteps(this, s, medal);
    // きらきら（むいている マスの まわりと 自分の 足もとの、光っている もの）
    const sp = this.sparkleNear(s, map, tx, ty);
    if (sp?.medal) {
      const st = medalSearchSteps(this, s, sp.x, sp.y);
      if (st) return runSteps(this, s, st);
    } else if (sp) return this.pickSparkle(s, sp);
    // 宝の地図の 場所（ほる）
    if (tryTreasureDig(this, s, tx, ty)) return;
    // しかけの マス（レバー・かがり火・温泉 など。第3章）
    let act = map.actionAt?.get(key);
    if (act?.show && !condOk(act.show, hasFlag)) act = map.actions.find((a) => a.x === act.x && a.y === act.y && condOk(a.show, hasFlag)) || act; // 同じ マスに、時によって ちがう 台本（第3章の 庭の 月）
    if (act && condOk(act.show, hasFlag)) return runScript(this, s, act.script);
    const tile = effectiveTile(map, tx, ty, this.hasFlagFn(s));
    // かんばん
    if (tile === T.SIGN) {
      const sign = map.signAt.get(key);
      if (sign) return runSteps(this, s, [['say', null, sign.text]]);
      // 町の でんごんばん
      return runScript(this, s, 'board');
    }
    if (tile === T.BED && s.map === 'overworld' && tx >= PLACES.village.x + 3 && tx < PLACES.village.x + 10 && ty >= PLACES.village.y + 2 && ty < PLACES.village.y + 7) {
      return runScript(this, s, 'home_bed');
    }
    if (tile === T.LOCKED_DOOR) return runScript(this, s, 'locked_door');
    if (TILE_INFO[tile]?.search) return this.searchTile(s, tx, ty, tile);
    if (tile === T.STAR_ALTAR) return runScript(this, s, map.altarScript || 'star_stone');
    if (tile === T.ALTAR && s.map === 'overworld' && Math.abs(tx - POS.shrineAltar[0]) <= 1 && Math.abs(ty - POS.shrineAltar[1]) <= 1) {
      return runScript(this, s, 'star_flower');
    }
    if (tile === T.WELL) return runSteps(this, s, [['say', null, '井戸をのぞきこんだ。\n深くて底が見えない…']]);
    if (tile === T.FOUNTAIN) return runSteps(this, s, [['say', null, 'きれいなふんすいだ。\n水がきらきら光っている。']]);
    if (tile === T.STATUE) return runSteps(this, s, [['say', null, '勇者の像だ。\n「きずなは星のようにかがやく」と刻まれている。']]);
    // 知らない 章の 地図への 戸の そば（古い 画面では、道も 戸も ただの 床や かべに 見えて、近づけない）
    if (screenBehind(s) && map.warps.some((w) => Math.abs(w.x - tx) <= 1 && Math.abs(w.y - ty) <= 1 && condOk(w.show, hasFlag) && screenOld(s, w.to?.map))) tellScreenOld(this, s);
  }

  openChest(s, chest) {
    const c = s.char;
    // だいほんで 開ける 宝箱（第6章 Step 6 の てっぺんの 宝箱。中みを えらぶ。data/story-ch6d.js）
    if (chest.script) return runScript(this, s, chest.script);
    // 第92回 A班: さかさのピラミッドの 天じょうの 宝箱・ゆかの 宝箱（world/c9c-steps.js）
    const c9c = !c.chests[chest.id] && c9cChestSteps(this, s, chest);
    if (c9c) return runSteps(this, s, c9c);
    if (c.chests[chest.id]) return runSteps(this, s, [['say', null, '宝箱は空っぽだ。']]);
    if (chest.medal) return runSteps(this, s, medalChestSteps(this, s, chest));
    // 第117回: 宝の洞窟の 主の 卵の 宝箱（1人 1こ。world/eggs.js）
    if (chest.egg) {
      missionChest(this, s);
      return runSteps(this, s, eggChestSteps(this, s, chest));
    }
    // 手伝いに 来ている ときは、ものがたりの 大事な物は とらない（自分の 冒険で）
    if (!chest.gold && ITEMS[chest.item]?.type === 'key' && this.hostOf(s)) {
      return runSteps(this, s, [['say', null, '宝箱には、大切な物が入っているみたいだ。\n自分の冒険のときに開けよう。']]);
    }
    c.chests[chest.id] = true;
    missionChest(this, s); // 家族ミッション（いっしょに 宝箱）
    const steps = [['sfx', 'chest'], ['chestOpen', chest.id]];
    if (chest.gold) {
      c.gold += chest.gold;
      steps.push(['say', null, `${c.name}は宝箱を開けた！\n${chest.gold}ゴールドを手に入れた！`]);
    } else {
      const n = chest.n || 1;
      const item = chest.job5 ? job5ChestItem(c, chest, this.rng) || chest.item : chest.item;
      addItem(c, item, n);
      steps.push(['say', null, `${c.name}は宝箱を開けた！\n${ITEMS[item].name}${n > 1 ? `を${n}個` : 'を'}手に入れた！`]);
      if (chest.item === 'cave_key') {
        c.objective = 'カギで、奥のとびらを開けよう';
        steps.push(['objective', c.objective]);
      }
    }
    this.markDirty();
    runSteps(this, s, steps);
  }

  // ひろえる きらきら（もう ひろって 光っていない ものは のぞく）。近い ものから
  sparkleNear(s, map, tx, ty) {
    const now = this.now();
    let best = null, bd = Infinity;
    for (const sp of map.sparkles || []) {
      if (Math.abs(sp.x - tx) > 2 || Math.abs(sp.y - ty) > 2) continue;
      if (now - (s.char.sparkles?.[sp.id] || 0) < SPARKLE_RESPAWN_MS) continue;
      const dFace = Math.hypot(sp.x - tx, sp.y - ty);
      const dMe = Math.hypot(sp.x + 0.5 - s.x, sp.y + 0.5 - s.y);
      if (dFace > 1.01 && dMe > 1.6) continue;
      const d = Math.min(dFace, dMe);
      if (d < bd) {
        bd = d;
        best = sp;
      }
    }
    return best;
  }

  pickSparkle(s, sp) {
    const c = s.char;
    c.sparkles = c.sparkles || {};
    const last = c.sparkles[sp.id] || 0;
    if (this.now() - last < SPARKLE_RESPAWN_MS) return runSteps(this, s, [['say', null, '何もない。\n（しばらくするとまた光るかも）']]);
    c.sparkles[sp.id] = this.now();
    const id = sparkleLoot(sp.zone, this.rng.next());
    addItem(c, id, 1);
    this.markDirty();
    runSteps(this, s, [['sfx', 'item'], ['say', null, `${c.name}は${ITEMS[id].name}を拾った！`]]);
  }

  searchTile(s, tx, ty, tile) {
    const c = s.char;
    c.searched = c.searched || {};
    const key = `${s.map}:${tx}:${ty}`;
    const names = { [T.POT]: 'つぼ', [T.BARREL]: 'たる', [T.SHELF]: 'たな', [T.BOOKSHELF]: '本棚', [T.CRATE]: '箱' };
    const nm = names[tile] || 'それ';
    // 第35回: 本だなの かくし要素の ヒント（data/secret-hints.js。物が 入っていない・もう 調べた 本だなで 読める）
    const hint = tile === T.BOOKSHELF ? shelfHint(s.map, tx, ty) : null;
    if (c.searched[key]) return runSteps(this, s, [['say', null, hint || `${nm}を調べた。\nしかし何も見つからなかった。`]]);
    c.searched[key] = true;
    const loot = searchLoot(s.map, tx, ty);
    this.markDirty();
    if (!loot) {
      if (tile === T.BOOKSHELF) return runSteps(this, s, [['say', null, hint || '難しそうな本が並んでいる…\n「魔法剣の基本」「星の歌」…']]);
      return runSteps(this, s, [['say', null, `${nm}を調べた。\nしかし何も見つからなかった。`]]);
    }
    if (loot.gold) {
      c.gold += loot.gold;
      return runSteps(this, s, [['sfx', 'item'], ['say', null, `${nm}を調べた。\n${loot.gold}ゴールドを見つけた！`]]);
    }
    addItem(c, loot.item, 1);
    runSteps(this, s, [['sfx', 'item'], ['say', null, `${nm}を調べた。\n${ITEMS[loot.item].name}を見つけた！`]]);
  }

  // ───────────── メニュー ─────────────
  onMenu(s, msg) {
    const no = pracMenuNo(s, msg) || kitMenuNo(s, msg);
    if (no) { this.send(s, { t: 'menuRes', ok: false, text: no }); return; }
    if (msg.action === 'tmap') return treasureMenu(this, s, msg);
    if (msg.action === 'egg') return eggMenu(this, s, msg);
    // 第94回 A班: メニューを 開いて いる 間は 溶岩が 止まる（world/c10a-steps.js）
    if (msg.action === 'c10Hold') return c10aHold(this, s, msg.on);
    menuAction(this, s, msg);
  }

  // ───────────── パーティー ─────────────
  onParty(s, msg) {
    const p = partyOf(this, s);
    switch (msg.action) {
      case 'invite': {
        const t = this.sessions.get(msg.sid);
        if (!t || !t.inWorld || t === s) return;
        if (p.leader !== s.id) return this.send(s, { t: 'toast', text: 'さそえるのはリーダーだけです' });
        if (p.members.length >= PARTY_MAX) return this.send(s, { t: 'toast', text: `パーティーがいっぱいです（${PARTY_MAX}人まで）` });
        addInvite(t, { sid: s.id, partyId: p.id, at: this.now() });
        this.send(t, { t: 'invite', from: s.char.name, sid: s.id });
        this.send(s, { t: 'toast', text: `${t.char.name}をパーティーにさそった！` });
        return;
      }
      case 'accept': {
        const bell = forBell(s, msg), inv = takeInvite(s, msg);
        if (!inv) return msg.sid || (msg.fd && !bell) ? this.send(s, { t: 'toast', text: 'さそいが切れてしまった…' }) : undefined;
        const target = this.parties.get(inv.partyId);
        const inviter = this.sessions.get(inv.sid);
        if (!target || !inviter) return this.send(s, { t: 'toast', text: 'さそいが切れてしまった…' });
        if (s.busy) { // 答えた すぐに 場面が 始まった: さそいは なくさない（窓は 終わってから もう 一度）
          if (!bell) { addInvite(s, inv); this.send(s, { t: 'invite', from: inviter.char.name, sid: inv.sid }); }
          return this.send(s, { t: 'toast', text: '今はパーティーに入れません' });
        }
        if (target.members.length >= PARTY_MAX) return this.send(s, { t: 'toast', text: `パーティーがいっぱいです（${PARTY_MAX}人まで）` });
        // 家族ダンジョンの 部屋に いる 人（本番・練習）は、先に 広間へ（リーダーと 同じ 冒険の 中なら、そのまま 続ける）
        const together = sameRun(this, s, this.sessions.get(target.leader));
        if (isFdRunMap(s.map) && !together) leaveFd(this, s);
        // じぶんの パーティーを ぬける
        this.leaveParty(s, true);
        // 自分の 冒険の 場所を おぼえておく（パーティーが おわったら ここへ もどる）
        if (!s.char.soloPos) s.char.soloPos = together ? { map: FD_IN.map, x: FD_IN.x, y: FD_IN.y - 2, dir: 'down' } : posOf(s, s.flying ? { fly: true } : {}); // 部屋の 中は 帰る 所に しない
        const own = this.parties.get(s.partyId);
        if (own) this.parties.delete(own.id);
        target.members.push(s.id);
        s.partyId = target.id;
        dropInvite(s, inv.sid);
        // にんげんが ふえたので はいりきらない なかまは いったん まつ
        syncParty(this, target);
        this.sendParty(target);
        this.broadcastToParty(target, { t: 'toast', text: `${s.char.name}がパーティーに加わった！` });
        // さそってくれた リーダーの ところへ（ひとりで きたえた キャラも すぐ いっしょに 冒険できる）
        const leader = this.sessions.get(target.leader);
        if (leader?.inWorld && leader !== s && isFdRunMap(leader.map)) { // リーダーは 家族ダンジョンの 部屋の 中: 広間まで（部屋へは 扉の「とちゅうから入る」で）
          if (!together) {
            if (s.map !== FD_LOBBY) leaveFd(this, s);
            if (s.map === FD_LOBBY) this.send(s, { t: 'toast', text: `${leader.char.name}は、扉の中にいる。\n広間の扉から、とちゅうで入れる`, ms: 5000 });
            this.broadcastPlayers();
          }
        } else if (leader && leader !== s && leader.inWorld && (leader.map !== s.map || Math.hypot(leader.x - s.x, leader.y - s.y) > 6)) {
          this.placeSession(s, leader.map, leader.x, leader.y, leader.dir, true, { fly: !!leader.flying });
          if (s.map === leader.map) this.send(s, { t: 'toast', text: `${leader.char.name}のところへ移動した！` });
          this.broadcastPlayers();
        }
        return;
      }
      case 'decline': {
        const inv = takeInvite(s, msg);
        const inviter = inv && this.sessions.get(inv.sid);
        if (inviter) this.send(inviter, { t: 'toast', text: `${s.char.name}は今は難しいようだ…` });
        return;
      }
      case 'leave': {
        if (p.members.length <= 1) return;
        this.leaveParty(s, false);
        return;
      }
      case 'kick': {
        if (p.leader !== s.id) return;
        const t = this.sessions.get(msg.sid);
        if (!t || !p.members.includes(t.id)) return;
        this.leaveParty(t, false);
        return;
      }
      case 'leader': {
        if (p.leader !== s.id || !p.members.includes(msg.sid)) return;
        p.leader = msg.sid;
        syncParty(this, p);
        this.sendParty(p);
        return;
      }
      case 'dismiss': {
        // なかまに 酒場で まっていて もらう
        if (p.leader !== s.id || s.busy) return;
        const r = companionWait(this, s, String(msg.key || ''));
        if (r.ok) this.send(s, { t: 'toast', text: `${r.name}は酒場へもどった。${r.stowed?.length ? `\n（装備は袋にしまった）` : ''}\n（ルミナの町の酒場でまた連れていけるよ）` });
        return;
      }
      default:
    }
  }

  leaveParty(s, silent) {
    const p = this.parties.get(s.partyId);
    if (!p) return;
    p.members = p.members.filter((x) => x !== s.id);
    for (const sid of p.members) { const m = this.sessions.get(sid); if (m) m.leftBy = s.char?.name || ''; }
    s.leftBy = '';
    if (!p.members.length) {
      this.parties.delete(p.id);
    } else {
      if (p.leader === s.id) {
        p.leader = p.members[0];
      }
      syncParty(this, p);
      this.sendParty(p);
      if (!silent) this.broadcastToParty(p, { t: 'toast', text: `${s.char.name}がパーティーからはなれた。` });
    }
    if (s.inWorld) {
      const np = newParty(this, s.id);
      s.partyId = np.id;
      syncParty(this, np);
      this.sendParty(np);
    } else {
      s.partyId = null;
    }
  }

  sendParty(p) {
    if (!p) return;
    applyCaps(this); // 人・リーダー・レベルが かわった → 上限を 合わせてから 知らせる（world/level-cap.js）
    const st = partyState(this, p);
    p.tmSig = treasureSig(this.sessions.get(p.leader)?.char);
    for (const sid of p.members) this.send(this.sessions.get(sid), { t: 'party', party: st });
    clearTimeout(this.playersTimer);
    this.playersTimer = setTimeout(() => {
      try {
        this.broadcastPlayers();
      } catch (e) {
        console.error('players error', e);
      }
    }, 50);
  }

  broadcastToParty(p, msg) {
    for (const sid of p.members) this.send(this.sessions.get(sid), msg);
  }

  sendSelf(s) {
    if (!s?.char) return;
    const up = s.level !== s.char.level;
    s.level = s.char.level;
    this.send(s, { t: 'self', char: packSelf(s.conn, viewOf(s)), lvCap: capOf(s.char) || undefined, ...(s.prac ? { prac: 1 } : {}) });
    // リーダーの レベルが 上がった → その場で 上限も（戦いの 間は 戦いの 後で。world/level-cap.js）
    // リーダーの 宝の地図が かわった（ほった・クリア・捨てた・もらった）→ 手伝う 人の 画面の 光と 階段も
    const p = this.parties.get(s.partyId);
    if (p && p.leader === s.id && p.members.length > 1 && (up || p.tmSig !== treasureSig(s.char))) this.sendParty(p);
  }

  // ───────────── チャット ─────────────
  onChat(s, msg) {
    const text = String(msg.text || '').replace(/[<>]/g, '').slice(0, 80).trim();
    const stamp = msg.stamp ? String(msg.stamp).slice(0, 12) : null;
    if (!text && !stamp) return;
    // 第78回 3-10: 家族ミッションの しょうごうを つけて いれば 名前の 横に
    this.broadcast({ t: 'chat', from: chatName(s.char), sid: s.id, text, stamp });
  }

  onExplored(s, msg) {
    if (!MAPS[msg.map] || typeof msg.data !== 'string' || msg.data.length > 20000) return;
    if (MAPS[msg.map].noExplore || s.prac) return; // 第91回 A班: 大地の下は「行った 所」を 取らない（地図は 柱の 明るさ）
    s.char.explored = s.char.explored || {};
    s.char.explored[msg.map] = msg.data;
    this.markDirty();
  }

  // ───────────── まいフレーム ─────────────
  tick(dt) {
    // バトル
    for (const ctx of [...this.battles.values()]) {
      try {
        battleTick(this, ctx, dt);
        ctx.errors = 0;
      } catch (e) {
        // 1つの たたかいが こわれても 世界は とめない。なんども こわれる ときは おわらせて フィールドへ
        ctx.errors = (ctx.errors || 0) + 1;
        if (ctx.errors === 1) console.error('battle error', e);
        if (ctx.errors >= BATTLE_ERROR_LIMIT && this.battles.get(ctx.id) === ctx) abortBattle(this, ctx);
      }
    }
    // 第67回 C: モンスター闘技場の その場の 対戦（申しこみの 時間切れ・2人が そろったら 戦いを はじめる。world/monarena-live.js）
    tickMonLive(this);
    // つうしんが とぎれた まま もどってこない人
    tickResults(this); // 第155回: けっかの まどで、いない リーダーを 待たせない
    tickWarpAsks(this); // 「一緒に行く？」
    tickOwnerSees(this); // 物語の リーダーを 待って いる 場面・リーダーが 見なかった 場面
    tickWaits(this, dt); // 第152回: 進める 人の 通信が 切れた 台本で 待って いる 人を 放す
    const now = this.now();
    for (const s of [...this.sessions.values()]) {
      if (s.away && now - s.awayAt > this.awayMs) {
        this.leaveWorld(s);
        this.sessions.delete(s.id);
      }
    }
    // プレイヤーの むてき時間
    const byMap = new Map();
    for (const s of this.sessions.values()) {
      if (!s.inWorld) continue;
      if (s.invuln > 0) s.invuln -= dt;
      stepTrap(this, s); // 立って いる 間に わなが 出た・台本や 戦いの 間は 守る（world/traps.js）
      // 第44回: 戦いの けっかを 読みおわった・台本が おわった あと（ひまな とき）に、進化を まっている 仲間を たずねる（world/evolve.js）
      if (s.evoCheck && !s.prac && !s.busy && !s.away && !(s.reading && s.invuln > 0)) {
        const afterBattle = s.evoCheck === 'battle';
        s.evoCheck = false;
        checkEvolve(this, s, afterBattle);
      }
      // 第80回 E班: ボスに 負けた あと（いのりの場所で 目を 覚まして、けっかを 読みおわった あと）に ヒント（world/boss-hints.js）
      if (s.bossHint && !s.busy && !s.away && !(s.reading && s.invuln > 0)) bossHintCheck(this, s);
      // 家族と 一緒に 戦った 魔物を 仲間に するか（手が あいたら その 人だけに えらぶ まど。world/recruit-share.js）
      if (s.char?.befriendWait !== undefined) checkBefriendWait(this, s);
      if (s.char?.tmNote) checkTreasureNote(this, s); // 第142回 T: 宝の地図の 場所を 移した 知らせ
      // 夜か（パーティーの 時計。夜の まものが 見える）
      s.night = isNightFor(this, s);
      // さそわれて 来ていた 人が ひとりに なった → 自分の 冒険の 場所へ
      if (s.char?.soloPos && !s.busy && !s.away && (partyOf(this, s)?.members.length || 1) < 2) this.returnHome(s);
      if (!byMap.has(s.map)) byMap.set(s.map, []);
      byMap.get(s.map).push(s);
    }
    // 第94回 A班: 溶岩に 追われる（人ごと。world/c10a-steps.js）
    tickC10a(this, dt);
    // 第95回 A班: だれも いなく なった パーティーの 水・ねむった 見はりを わすれる（world/c10b-steps.js）
    tickC10b(this);
    // 第97回 A班: だれも いなく なった パーティーの 音の 橋を わすれる（world/c10c-steps.js）
    tickC10c(this);
    // 第100回 A班: できた 星座の 台本・だれも いなく なった パーティーの 星座を わすれる（world/c11a-steps.js）
    tickC11a(this);
    // 第103回 A班: 見はりの カード・だれも いなく なった パーティーの アルゴルを わすれる（world/c11c-steps.js）
    tickC11c(this, dt);
    // 第104回 A班: だれも いなく なった パーティーの 音の 間を わすれる（world/c11d-steps.js）
    tickC11d(this);
    tickC15a(this); // 第150回: 首長の 足（しりもち・くぐりぬけ）
    // モンスター（とぎれている 人は おいかけない）
    for (const [mapId, players] of byMap) {
      const ms = mapState(this, mapId);
      spawnSymbols(this, ms, dt, players);
      moveSymbols(this, ms, dt, players.filter((p) => !p.away));
      // フィールドの ランダムな 宝箱（fieldchests.js）
      tickFieldChests(this, ms, dt, players);
      // より道 2.0: 手配の 魔物（受けて いる 人が いる 間だけ 1体。world/quests-v2.js）
      qvTick(this, ms, players, dt);
      // 第139回 M1: 夜の 地方に まれに 出る 幻の主（world/nushi.js）
      nushiTick(this, ms, players, dt);
      sleepTick18(this, ms, players, dt); // 第6部: 眠って いる 魔物
      mapTick18c(this, ms, players, dt); mapTick18d(this, ms, players, dt); // 第3幕・第4幕
    }
    tickYama18(this, dt); tick18c(this, dt); tick18d(this); play19Tick(this); play19bTick(this);
    // 第142回 Q: サブクエストの その場で 遊ぶ 場面（world/qv-scenes.js）
    tickC15b(this);
    tickC16(this);
    tickFd(this, dt); // 家族ダンジョン
    tickFa(this, dt);
    tickRace(this, dt);
    tickTennis(this, dt);
    tickFuuraFly(this, dt);
    sceneTick(this, byMap, dt);
    pruneTreasureStates(this, byMap);
    pruneSecretStates(this, byMap);
    // いちを おくる（10かい/びょう）
    this.snapTimer += dt;
    if (this.snapTimer >= 100) {
      this.snapTimer = 0;
      for (const [mapId, players] of byMap) {
        const ms = mapState(this, mapId);
        // 昼の 人・夜の 人で 見える まものが ちがう
        const syms = { day: symbolSnapshot(ms, false), night: symbolSnapshot(ms, true) };
        const ps = players.map((p) => ({
          sid: p.id, name: p.char.name, look: p.char.look, job: worn(p.char).job, eq: equipLook(p.char), x: Math.round(p.x * 100) / 100, y: Math.round(p.y * 100) / 100,
          dir: p.dir, ...(p.moveAt === undefined ? {} : { at: p.moveAt }), mv: p.moving ? 1 : 0, b: p.busy === 'battle' ? 1 : 0, pid: p.partyId, aw: p.away ? 1 : 0,
          fl: this.followerLooks(p), wg: wagonLook(this, p),
          // 第92回 A班: さかさのピラミッドで さかさの 人（ちがう 向きの 家族は うすく 見える）
          ...(c9cFlipSnap(p) ? { fp: 1 } : {}),
          // 大鳥で とんでいる / なかまの 大鳥に いっしょに のっている
          ...(p.flying ? { air: 1, ride: ridingAlong(this, p) ? 1 : 0 } : {}),
          // 星の竜に のって とんでいる（第3章の あと。client/sky.js が 竜の え に する。mt が ない ときは 大鳥）
          ...(p.flying && mountKindFor(this, p) !== 'bird' ? { mt: mountKindFor(this, p) } : {}),
          // 走って 乗り物に 乗っている（第37回。client/field.js が その 乗り物の 絵に する）
          ...(vehicleSnap(p) ? { vh: vehicleSnap(p) } : {}),
          ...(buddyAt(this, p) ? { bd: buddyAt(this, p) } : {}), // 第150回: 相棒（大きさ）
          ...(trapPoisonLeft(p.char) ? { po: 1 } : {}), // わなの 毒（頭の 上の しるし）
        }));
        for (const p of players) {
          const fc = fieldChestSnap(p, ms);
          const c9a = c9aSnap(this, p); // 第90回 A班: 光の輪（パーティーの 明かり）
          const c9d = c9dSnap(this, p); // 第93回 A班: スピカと ふた手に（スピカの いる 石・鳴って いる 石・ランプ）
          const c10 = c10aSnap(this, p); // 第94回 A班: 溶岩に 追われる（その 人の 溶岩）
          const c10b = c10bSnap(this, p); // 第95回 A班: 水の 高さ・こっそり（その 人の 見はり）
          const c10c = c10cSnap(this, p); // 第97回 A班: 音の 橋（パーティーの 橋）
          const sc18 = play18Snap(this, p); // 第6部: つり合いの かご
          const sc18c = play18cSnap(this, p); // 第3幕: 帆の 面・屋根番
          const sc19b = play19bSnap(this, p); // 第2幕: 残り足・ふいご
          const sc19 = play19Snap(this, p); // 第2章 第1幕: 育つ道・葉の 舟・根の 海の 舟
          const sc18d = play18dSnap(this, p); // 第4幕: 下がった 枝・前を 歩く フウラ
          const c11a = c11aSnap(this, p); // 第100回 A班: ひとふで書きの 星座（パーティーの 光った 線・助け）
          const c11b = c11bSnap(this, p); // 第102回 A班: おもてと うらの 助け（ホタルが 光らせる 所）
          const c11c = c11cSnap(this, p); // 第103回 A班: アルゴルの 台・家族の 台・見はりの カード・助け
          const c11d = c11dSnap(this, p); // 第104回 A班: 音の 間（鳴らした 数・次の 台・じゅんが 光る）
          const c14 = c14cBoard(this, p); // 第147回 A役: 家族が 分かれて いる 時の、四つの 国の ようす
          const bd = buddyAt(this, p); // 第150回: 第5部の 相棒（大きさ）
          const tr = trapSnap(this, p); // 時間の わな: おそい のこり・毒
          const qs = sceneSnap(this, p); // 第142回 Q: サブクエストの その場で 遊ぶ 場面（物・上の 帯・音）
          this.send(p, { t: 'snap', map: mapId, players: ps.filter((x) => x.sid !== p.id), syms: sceneLive(this, p) ? [] : syms18c(this, p, yamaSyms(this, p, nushiSyms(this, p, qvSyms(this, p, p.night ? syms.night : syms.day)))), ...(qs ? { qs } : {}), ...(fc ? { fc } : {}), ...(c9a ? { c9a } : {}), ...(c9d ? { c9d } : {}), ...(c10 ? { c10 } : {}), ...(c10b ? { c10b } : {}), ...(c10c ? { c10c } : {}), ...(sc18 ? { sc18 } : {}), ...(sc18c ? { sc18c } : {}), ...(sc18d ? { sc18d } : {}), ...(sc19 ? { sc19 } : {}), ...(sc19b ? { sc19b } : {}), ...(c11a ? { c11a } : {}), ...(c11b ? { c11b } : {}), ...(c11c ? { c11c } : {}), ...(c11d ? { c11d } : {}), ...(c14 ? { c14 } : {}), ...(bd ? { bd } : {}), ...(tr ? { tr } : {}) });
        }
      }
    }
    // セーブ
    if (this.dirty) {
      this.saveTimer += dt;
      if (this.saveTimer > 3000) this.saveNow();
    }
  }

  followerLooks(s) {
    const p = partyOf(this, s);
    if (!p || p.leader !== s.id || MAPS[s.map]?.famOnly) return []; // famOnly … 家族ダンジョン（仲間は 入口で 待つ）
    return [
      ...p.supports.map((x) => ({ look: x.char.look, job: x.char.job, eq: equipLook(x.char), mon: colorMon(x.char.species, x.char.color), name: x.char.name })),
      ...p.guests.map((g) => ({ look: g.char.look, job: g.char.job, eq: equipLook(g.char), name: g.char.name, guest: g.id })),
      // 第90回 A班: 星の子（フィールドだけの 連れ。world/c9a-steps.js）
      // 第93回 A班: ひびきの石に のこって 歌って いる 間は ついて 来ない（world/c9d-steps.js）
      ...(spicaFollows(s) && spicaWalks9d(this, s) ? [spicaLook()] : []),
      // 第103回 A班: アルゴル（回ろうで 台に 立って いない 間。world/c11c-steps.js）
      ...(c11cAlgolFollows(this, s) ? [{ algol: true, guest: 'algol', name: 'アルゴル' }] : []),
    ];
  }

  markDirty() {
    this.dirty = true;
  }

  // opts.urgent … 宿屋・教会・終わる など、すぐに 書いて ほしい とき（クラウドセーブ用）
  saveNow(opts) {
    this.saveTimer = 0;
    if (!this.dirty) return;
    this.dirty = false;
    // ログイン中の いちも きろく
    for (const s of this.sessions.values()) {
      if (s.inWorld && s.char && !s.busy) s.char.pos = posOf(s);
    }
    try {
      this.storage?.save?.(realData(this.data), opts); // 上限の 中の HP・MP は 本当の 強さの 時の 数に もどして 書く
    } catch (e) {
      // 書けなかった（ディスクが いっぱい・ほかの ソフトが つかんでいる など）: 3びょう あとに もう一度
      this.dirty = true;
      this.log('save error', e);
    }
  }
}

// みための ための そうび（ぶき・よろい・たて・あたま）
//   見た目装備（char.lookEquip）が あれば そちらを 見せる（shared/look-equip.js）
FD_HOOKS.look = (c) => equipLook(c); // 家族写真（家族ダンジョンの 終わり）
export function equipLook(c) {
  return shownEquipKey(c);
}

// セーブに のこす 場所（マップの レイアウトの 版 lv も いっしょに。maps の layoutVer。ダンジョンを ひろげた 時に、前の 版の 場所を 見分ける）
export function posOf(s, extra = {}) {
  const lv = MAPS[s.map]?.layoutVer;
  return { map: s.map, x: s.x, y: s.y, dir: s.dir, ...(lv ? { lv } : {}), ...extra };
}
// 前の 版の レイアウトで のこした 場所（lv が ちがう）は、その 階の 着く ところ（layoutArrive）へ
//   （第38回: 第5章の ダンジョンの 階を ひろげて、マスが ずれた。前の 場所の ままだと かべの 中や、しかけの 向こうに なる）
export function layoutFix(pos) {
  const m = MAPS[pos?.map];
  if (!m?.layoutVer || pos.lv === m.layoutVer || !m.layoutArrive) return pos;
  return { map: pos.map, x: m.layoutArrive.x, y: m.layoutArrive.y, dir: m.layoutArrive.dir || pos.dir || 'down', lv: m.layoutVer, ...(pos.fly ? { fly: true } : {}) };
}

// セーブの 場所が つかえるか（知らない マップ・マップの 外なら null。前の 版の レイアウトなら 着く ところへ）
function validPos(pos) {
  if (typeof pos?.map === 'string' && pos.map.startsWith('tm_')) return fixTreasurePos(pos); // 宝の洞窟
  if (typeof pos?.map === 'string' && /^sd_\d+(_[0-9a-z]+)?$/.test(pos.map)) return fixSecretPos(pos); // ひみつのダンジョンの 階
  const pm = pos && typeof pos.map === 'string' && Object.prototype.hasOwnProperty.call(MAPS, pos.map) ? MAPS[pos.map] : null;
  const inside = pm && Number.isFinite(pos.x) && Number.isFinite(pos.y) && pos.x >= 0 && pos.y >= 0 && pos.x < pm.w && pos.y < pm.h;
  if (!pm) return null;
  const fixed = layoutFix(pos);
  if (fixed !== pos) return fixed;
  return inside ? pos : null;
}

function normalizeChar(c) {
  repairChar(c);
  c.flags = c.flags || {};
  c.chests = c.chests || {};
  c.items = c.items || [];
  c.keyItems = c.keyItems || [];
  c.kills = c.kills || {};
  c.quests = c.quests || {};
  c.visited = c.visited || { village: true };
  c.seeds = c.seeds || {};
  c.status = c.status || {};
  c.jobs = c.jobs || { [c.job]: { lv: 1, b: 0 } };
  migrateJobs(c);
  if (!JOBS[c.job]) c.job = 'warrior';
  if (!c.jobs[c.job]) c.jobs[c.job] = { lv: 1, b: 0 };
  c.battleSettings = c.battleSettings || { speed: 1, wait: true, auto: false };
  // 第118回 R2（M5）: ウェイトは はじめから ON。設定で 自分で 切りかえた ことの ない 人（waitSet が ない）は ON（battle.js の waitOn）
  if (!c.battleSettings.waitSet) c.battleSettings.wait = true;
  // オートで ねらう 合体技は なくなった（合体技は 戦いの 中で えらんで よやく する）
  delete c.battleSettings.autoDual;
  // 第1章クリアの あとの もくひょう（第2章が できた ので あんない を かえる）
  if (c.flags.c1_clear && !c.flags.c2_start && /続きはアップデート/.test(c.objective || '')) c.objective = CH1_CLEAR_OBJECTIVE;
  // 第2章クリアずみで 風の笛を まだ もらっていない 人に 知らせる（sky.js）
  migrateSky(c);
  // 第3章クリアで「続きはアップデートで！」の ままの 人は、第4章の 入り口へ（story-ch4.js）
  migrateCh4(c);
  // 目標の 文が 古い 版の まま・からっぽ なら、ストーリーの すすみぐあいから なおす（progress.js）
  repairObjective(c);
  ensureCompanions(c);
  rejoinYukina(c); // 竜の門の 所で 切れて ユキナが いない（story-ch3.js）
  // 第71回: 前の「使わない技」（autoOff）を「命令の一覧に出さない技」（cmdOff）にも うつす（1回だけ。shared/cmd-off.js）
  // 第118回 R2（M4）: 2つを 1つの「使わない 技」に そろえる（どちらかで オフ だった 技は オフ）
  migrateCmdOffAll(c);
  // 第118回 R2（K1）: じゅもんせつやく の 人（仲間も）は MPせつやく に（shared/ai.js の TACTIC_ALIAS）
  migrateTacticsAll(c);
  // 体で なれない 職業（フルーツジッパー・アラシ）に なっていたら もとに もどす（stats.js）
  fixBodyJob(c);
  for (const e of c.companions || []) fixBodyJob(e?.char);
  normalizeTreasure(c);
  ensureTmClears(c); // 第37回 B: 宝の地図の クリア数（data/casino-tier.js）
}
