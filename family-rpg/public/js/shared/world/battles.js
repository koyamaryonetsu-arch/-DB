// たたかいの はじまりと おわり（ほうしゅう・ぜんめつ）
import { applyCaps } from './level-cap.js';
import { worn } from '../worn.js';
import { palAway17, C17C_TABLE } from '../maps/c17c-flags.js';
import { parcel17 } from '../maps/c17c-names.js';
import { rollGroup } from './monsters.js';
import { Battle, normBattleSettings, waitOn } from '../battle.js';
import { scaleExp, difficultyOf, rewardExp, rewardGold } from '../data/difficulty.js';
import { POWDER, powderLeft } from '../data/friend-powder.js';
import { MONSTERS } from '../data/monsters.js';
import { ITEMS } from '../data/items.js';
import { pkExpMult, pkGoldMult, ballBefriendMult } from '../gear-r88-pokemon.js'; // 第88回 G16班: がくしゅうそうち・おまもりこばん・ボール
import { abilityLabel } from '../ability-label.js';
import { JOBS } from '../data/jobs.js';
import { FIXED_ENCOUNTERS, ZONE_BG } from '../data/encounters.js';
import { expGain, battleCatchLv } from '../data/exp-slow.js';
import { gainExp, gainJobBattles, jobTrainMult, itemCount, removeItem, addItem, ownsItem, computeStats, fullHeal, hasKeyItem } from '../stats.js';
// より道 2.0: 先回りの 品（data/quests-v2.js の QV_PREP。ボスの 戦いの がわが prepReady・prepUse で 見る）
import { applyPrep, scaleByPeople, tierRepeatExp, peopleCount } from '../data/quests-v2.js';
import { nushiScale, dexSpecies } from '../data/monsters-nushi.js';
// 職業クエスト 2.0（J2）: クエストだけの ボスを いっしょに 戦う 人の 平均Lv に 合わせる（data/jq-monsters.js）
import { jqBattleMod, jqRoadMod, jqPartyLv } from '../data/jq-monsters.js';
// 第38回 B: 職業レベルの 上限（超級職からは 職業の試練で 上がる）・試練の 修行（その 職業の 技を 使って 勝つ）
import { jobLevelCap } from '../data/job-trials.js';
import { befriendShare, shareBefriend } from './recruit-share.js';
import { askLetGo } from './ask-free.js';
import { GUESTS } from '../data/shops.js';
import { guestForBattle, scaleGuestActor, guestAfterBattle } from '../guest-rule.js';
import { partyOf, creditSupportOwner, growCompanion, rollBefriend, befriendChance, befriendLevel, noteSeen, noteTried, noteDrop, selfPosOf, PARTY_MAX } from './party.js';
import { rollDrops, stealPick } from '../data/loot.js';
import { MAPS } from '../maps/index.js';
import { scaleEnemy, scaledRewardBonus } from '../data/treasure.js';
import { treasureAfterBattle } from './treasure.js';
import { wipeGoldLoss, bankGold } from './bank.js';
import { lureOn, lureGroup } from './field27.js';
import { wagonShare, wagonBattleSwap } from './wagon.js';
import { heldEntry } from './hold.js';
import { growthSummary } from './growth.js';
import { topLevel, battleTeamChars, expHatMult, wipeGuard } from './perks.js';
import { wipeShare } from '../data/items-r81.js';
import { battleTactics, battleAutoOff } from './tactics.js';
// 第6章 Step 3・4: 昼か 夜か（星座の 魔物。battle-road.js）
import { isNightFor } from './clock.js';
import { weatherFor } from './weather.js';
import { skyForBattle } from '../battle-sky.js';
// 第45回: お金が ふえる 魔物の 仲間（ゴールドぷるりん。data/companions-dqm.js の passive.gold）
import { MONSTER_FRIENDS } from '../data/companions.js';
// 第51回 B: 家族のけいじ板（ひらめき技・合体技を はじめて 覚えた）
import { boardHirameki, boardDual } from './family-board.js';
// 第51回 F: 幻の職業の 記録（自分の キャラの 戦いの 記録を 足す・条件が 見えた／なれるように なった 知らせ）
import { addFeats, phantomAfterBattle } from './phantom.js';
// 第53回 B: 第6章 Step 6 の 時のまぼろし（1日1回の ★5の 素材・はじめて 勝った 時の けいじ板）
import { tokiPhantomAfter } from './tokei-phantom.js';
// 第78回 3-10: 家族ミッション（人間の キャラが 2人 いじょうの 戦いだけ 数える。world/missions.js）
import { missionBattle, missionFriend } from './missions.js';
// 第80回 E班: ボスに 負けた 時の ヒント（負けた 回数・勝ったら 消す。world/boss-hints.js）
import { bossHintAfter } from './boss-hints.js';
// 第89回: とちゅうから 戦いに 入る きょり（画面と おなじ 数。shared/join-rule.js）
import { JOIN_NEAR, JOIN_LAG } from '../join-rule.js';
import { c9aMossWin } from './c9a-steps.js';
// 第114回 A2班: 弱点の しるしの きろく（その 人が その 技で その 敵の 種類に 当てた。shared/skill-identity.js）
import { addWkHits } from '../skill-identity.js';
// 第93回 A班: スピカと はなれて いる 間の 戦い（world/c9d-steps.js）
import { friends17Of } from '../data/c17d-friends.js'; // 第159回: ゼロバンの 戦いに 来る 友だち
import { spicaHelpHidden9d } from './c9d-steps.js';
// 第99回 A班: 星の いずみの ちからの水（次の 戦い 1回だけ。world/c10d-steps.js。戦いの 側は battle-c10d.js の setupC10d が hooks.c10dPower を よむ）
import { takePower10d } from './c10d-steps.js';
import { useUp, leftOf, goldOf, startPrac, quitPrac } from './fd-practice.js'; // 家族ダンジョンの 練習（opts.prac）: 何も ふえない・へらない
// 第114回 A1班: お気に入りの 系れつの 入れかえ
import { favLearned } from '../favorites.js';

let battleSeq = 1;

// いっしょに たたかいを はじめる きょり（がめんに うつるくらい）
export const JOIN_RADIUS = 10;
// たたかいの けっか（ボタンで 1行ずつ すすむ）を 読んでいる あいだの むてき（ミリびょう。読みおわったら 'resultDone' で みじかく なる）
// 読んでいる 人は つぎの たたかいに まきこまない（サーバーは またない。ほかの 人は そのまま あそべる）
export const RESULT_MAX_MS = 120000;
export const AFTER_RESULT_MS = 2500;
// とちゅうから さんか できる きょり（たたかっている なかまに ちかづく）
// 第89回: 画面が 送る きょりと そろえた（shared/join-rule.js）。サーバーは 位置の ずれの 分（JOIN_LAG）だけ ゆるく 見る
export const LATE_JOIN_RADIUS = JOIN_NEAR;

// いっしょに たたかう 人（おなじ マップの ちかくに いて、ほかの ことを していない パーティーの 人）
export function battleSessions(world, s) {
  const p = partyOf(world, s);
  const out = [s];
  for (const sid of p?.members || []) {
    if (sid === s.id) continue;
    const m = world.sessions.get(sid);
    // 大鳥で 空を とんでいる 人・たたかいの けっかを 読んでいる 人は まきこまれない（travel.js）
    if (!m || !m.inWorld || m.away || m.flying || m.map !== s.map || readingResult(m)) continue;
    if (Math.hypot(m.x - s.x, m.y - s.y) > JOIN_RADIUS || !askLetGo(world, m)) continue;
    out.push(m);
  }
  return out;
}

// 第89回: 「戦いに入る」ボタンで どこからでも 入れる 戦いか（ボス・物語の 戦い。opts.fixed）
//   1人の けいこ（solo）・闘技場・すごろく・モンスター闘技場・ひみつのダンジョンは 入れない（近づいて 入る 形も 今の まま）
export function remoteJoinable(ctx) {
  const o = ctx?.opts || {};
  if (!o.fixed || o.solo || o.monarena || o.prac || ctx.mineFor) return false;
  const enc = FIXED_ENCOUNTERS[o.fixed];
  if (enc?.arena || enc?.sugoroku || enc?.solo) return false;
  return !MAPS[ctx.map]?.sd;
}

// ことわる わけ（自分が ほかの ことを して いる）
function busyReason(s) {
  if (s.busy === 'script') return '今は入れない（会話の途中）';
  if (s.busy === 'battle') return '今は入れない（戦いの途中）';
  return '今は入れない（ほかのことをしている）';
}

// たたかっている なかまの ところへ かけつけて さんかする（ふつうの たたかいも、ボス・物語の たたかいも。
//   第34回: 会話の 時に そばに いなかった 人・会話の タイミングが ずれた 人も、あとから かけつけられる）
// 第89回: remote … 「戦いに入る」ボタン（client/ui/join-btn.js）。ボス・物語の 戦いには どこからでも 入れる（自分は 動かない。
//   戦いの あとは 自分の いた 所に もどる）。近づいて 入る 時は 戦って いる 人の だれか 1人に 近ければ よい。
//   ことわる 時は かならず わけ（reason）を 返す（world.js が 知らせる。同じ 戦いに 入って いる 時だけ だまる）
export function joinBattle(world, s, targetSid, { remote = false } = {}) {
  if (!s.inWorld || s.away) return { ok: false };
  const t = world.sessions.get(targetSid);
  if (!t || t === s || !s.partyId || t.partyId !== s.partyId) return { ok: false, reason: 'その戦いには入れない' };
  const ctx = t.busy === 'battle' ? world.battles.get(t.battleId) : null;
  if (!ctx || ctx.battle.over) return { ok: false, reason: '戦いは、もう終わった' };
  if (ctx.sids.includes(s.id)) return { ok: false };
  // 1人で 戦う きまった 戦い（リオンの けいこ。encounters の solo）には 入れない
  if (ctx.opts.solo) return { ok: false, reason: 'これは1人で戦うけいこだ…' };
  if (ctx.opts.prac && !s.prac) return { ok: false, reason: 'これは練習だ。\nわいわいの門の扉から入れる' };
  if (ctx.battle.pendingEnd) return { ok: false, reason: 'もうすぐ戦いが終わる…' };
  // 同じ だいほんの 中で 戦いに 入らなかった 人（宝の地図を えらんで いた）は、だいほんの 中のまま 入れる
  const sameRun = s.busy === 'script' && !!s.runId && s.runId === ctx.runId;
  if (s.busy && !sameRun) return { ok: false, reason: busyReason(s) };
  if (s.flying) return { ok: false, reason: '空を飛んでいる間は入れない。\n地面に降りてから入ろう' };
  if (remote) {
    if (!remoteJoinable(ctx)) return { ok: false, reason: 'この戦いには、そばへ行くと入れる' };
  } else {
    // 戦って いる 人の だれか 1人に 近ければ よい
    const near = ctx.sids.some((sid) => {
      const m = world.sessions.get(sid);
      return m && m.map === s.map && Math.hypot(m.x - s.x, m.y - s.y) <= LATE_JOIN_RADIUS + JOIN_LAG;
    });
    if (!near) return { ok: false, reason: remoteJoinable(ctx) ? 'もう少し近づこう\n（「戦いに入る」ボタンでも入れる）' : 'もう少し近づこう' };
  }
  // プレイヤーは 5人まで いっしょに 戦える（world/party.js の PARTY_MAX）
  if (ctx.battle.allies.filter((a) => a.kind !== 'guest').length >= PARTY_MAX) return { ok: false, reason: '戦いの場所がいっぱいだ…' };
  // 家族ダンジョンの 練習中の 人が 本番の 戦いへ: 入れると 決まってから 練習を 終える（HP・MP・毒は 入る 前に もどる・広間へ）。それから 入る
  if (!ctx.opts.prac && quitPrac(world, s)) world.send(s, { t: 'toast', text: '練習を終えて、戦いに入った！' });
  const a = ctx.battle.joinAlly({ char: s.char, kind: 'player', controller: s.id, auto: !!s.char.battleSettings?.auto });
  ctx.actorMap[a.id] = { type: 'human', sid: s.id, char: s.char };
  if (!ctx.opts.prac) noteSeen(s.char, [...new Set(ctx.battle.combatants.filter((x) => x.side === 'enemy').map((x) => x.species))]);
  ctx.sids.push(s.id);
  s.busy = 'battle';
  s.battleId = ctx.id;
  s.moving = false;
  // じぶんの なかまで「めいれいさせろ」の なかまは、かけつけた じぶんが うごかす
  for (const ally of ctx.battle.allies) {
    const who = ctx.actorMap[ally.id];
    if (who?.type === 'support' && who.owner === s.charId && who.manual && !ally.controller) {
      ally.controller = s.id;
      ctx.battle.setAuto(ally.id, !!s.char.battleSettings?.auto);
    }
  }
  world.send(s, { t: 'battleStart', snap: ctx.battle.snapshot(), mine: mineOf(ctx, s.id), boss: !!ctx.opts.boss, story: !!ctx.opts.fixed, joined: true });
  world.broadcastPositions = true;
  // 「戦いに入る」ボタンを 消す（パーティーの 知らせ。party.js の partyState の fights）
  const p = world.parties.get(ctx.partyId);
  if (p && p.members.length > 1) world.sendParty(p);
  return { ok: true };
}

// 第89回: 戦いの あとの「とちゅう」の しるし。その 戦いを 始めた だいほんに 入って いる 人だけ「だいほん中」に もどす
//   （前は 物語の 戦いに とちゅうから 入った 人も「だいほん中」に なり、だいほんが ないので ずっと 動けなかった。
//     サーバーが 位置を うけとらず、次の 戦いにも 入れなかった）。宝の地図を えらんで いる 人は「えらんで いる」へ
function busyAfter(world, m, ctx) {
  const inRun = !!ctx.resolve && !!ctx.runId && m.runId === ctx.runId && !!world.runs?.get(ctx.runId);
  m.busy = inRun ? 'script' : null;
}

// たたかいの けっかを まだ 読んでいるか
export function readingResult(s) {
  return !!s.reading && s.invuln > 0;
}

// 第155回: リーダーが いま けっかを 閉じられない（通信が 切れた・画面を 閉じて いる・スマホが ねむって 何も とどかない）
const QUIET_FROM = 12000; // 画面は 10びょうごとに 知らせを 送る（world/scripts.js と 同じ）
const leadGone = (s) => !!(s.away || s.hidden || (s.conn?.quietMs?.() || 0) > QUIET_FROM);
// けっかを 読んで いる 間に そう なった: 待って いる 仲間は、自分で すぐ 閉じられる（かってには 閉じない。まだ 読んで いる ことが ある）
export function tickResults(world) {
  for (const s of world.sessions.values()) {
    if (!s.resultFollowers?.length || !s.reading || !leadGone(s)) continue;
    const fol = s.resultFollowers;
    s.resultFollowers = null;
    for (const sid of fol) {
      const m = world.sessions.get(sid);
      if (m?.reading) world.send(m, { t: 'resultFree', id: s.resultFollowId, who: s.char?.name || 'リーダー' });
    }
  }
}

// けっかを 読みおわった（クライアントから）: ここから すこしだけ むてき
export function resultDone(world, s) {
  // 第61回: リーダーが とじた → いっしょに たたかった 仲間の けっかの まども とじる
  const fol = s.resultFollowers;
  s.resultFollowers = null;
  for (const sid of fol || []) {
    const m = world.sessions.get(sid);
    if (m?.reading) world.send(m, { t: 'resultClose', id: s.resultFollowId });
  }
  if (!s.reading) return;
  s.reading = false;
  s.invuln = Math.min(s.invuln, AFTER_RESULT_MS);
}

// 敵の 強さ（設定の「敵の強さ」。data/difficulty.js）: パーティーでは リーダーの 設定（ものがたりと おなじ）。ひとりなら 自分の 設定
export function enemyRateFor(world, party, sessions) {
  const leader = (party && world.sessions.get(party.leader)) || sessions?.[0];
  return difficultyOf(leader?.char).enemy;
}

// その 人が うごかす キャラ（じぶん＋「めいれいさせろ」の なかま）。じぶんが さいしょ
export function mineOf(ctx, sid) {
  // 第67回 C: その場の 対戦（敵の がわの 魔物も 人が うごかす。world/monarena-live.js）
  if (ctx.mineFor) return ctx.mineFor(sid);
  const out = ctx.battle.allies.filter((a) => a.controller === sid);
  out.sort((x, y) => (x.kind === 'player' ? 0 : 1) - (y.kind === 'player' ? 0 : 1));
  return out.map((a) => a.id);
}

function makeBattle(world, sessions, party, enemies, opts) {
  if (!opts.prac) for (const m of sessions) quitPrac(world, m); // さいごの 守り: どの 道から 来ても、練習の 印が ついた まま 本番の 戦いに しない
  else for (const m of sessions) startPrac(world, m);
  applyCaps(world); // 家族と 一緒の 時の レベルの 上限（この 戦いの 間は かわらない）
  const leader = world.sessions.get(party.leader) || sessions[0];
  const settings = leader.char.battleSettings || {};
  const allies = [];
  const actorMap = {};
  const entries = []; // ならびの じゅん（先頭ほど 敵に ねらわれやすい）
  // なかま: さくせんが「めいれいさせろ」なら もちぬしが コマンドを えらぶ（もちぬしが いない ときは AI）
  // 第53回: 1人で 戦う（opts.solo。リオンの けいこ）… 仲間・ゲストは 入らない
  const sups = (opts.solo || opts.famOnly ? [] : party.supports).map((sup) => {
    const tac = sup.char.tactics || 'balanced';
    const owner = tac === 'manual' ? sessions.find((m) => m.charId === sup.owner) : null;
    return {
      map: { type: 'support', key: sup.key, owner: sup.owner, kind: sup.kind, char: sup.char, manual: tac === 'manual' },
      ally: {
        char: sup.char, kind: sup.kind === 'monster' ? 'monster' : 'support',
        controller: owner ? owner.id : null, auto: owner ? !!owner.char.battleSettings?.auto : true,
        tactics: tac === 'manual' ? 'balanced' : tac, tacBy: sup.owner, manual: tac === 'manual',
      },
    };
  });
  const humans = sessions.map((m) => ({
    map: { type: 'human', sid: m.id, char: m.char },
    ally: { char: m.char, kind: 'player', controller: m.id, auto: m.prac?.auto ?? !!m.char.battleSettings?.auto },
  }));
  const pos = Math.max(0, Math.min(sups.length, selfPosOf(world, party)));
  entries.push(...sups.slice(0, pos), ...humans, ...sups.slice(pos));
  for (const e of entries) allies.push(e.ally);
  // 第54回: 味方が 5人（PARTY_MAX）そろって いる ときは、ゲストは 戦いに 入らない（6人目は いらない）
  const guests = opts.solo || opts.famOnly ? [] : party.guests.slice(0, Math.max(0, PARTY_MAX - allies.length));
  // 第78回: ゲストの 強さの きまり（shared/guest-rule.js）。その 戦いに 出る 家族の キャラ（人＋家族の 仲間。人間だけ）の 平均の 0.94 くらい。
  //   戦いの 中の キャラは きまりで 作った べつの キャラ（HP・MP は パーティーの ゲストの 割合）。戦いの あとで 割合を もどす
  const famChars = entries.filter((e) => e.map.type === 'human' || e.map.kind === 'family').map((e) => e.ally.char);
  const ruled = guests.map((g) => (GUESTS[g.id] ? guestForBattle(GUESTS[g.id], famChars.length ? famChars : entries.map((e) => e.ally.char), g.char) : null));
  guests.forEach((g, j) => allies.push({ char: ruled[j]?.char || g.char, kind: 'guest', auto: true, tactics: g.char.tactics }));
  const b = new Battle({
    id: 'b' + (battleSeq++),
    rng: world.rng,
    allies,
    enemies,
    ...normBattleSettings(settings),
    wait: waitOn(settings), // 第118回 R2（M5）: ウェイトは はじめから ON（リーダーの 設定。battle.js の waitOn）
    // 第105回: 会話は 家族が 読み終わるまで 待つ（サーバー・ひとりで 遊ぶ サイトの 世界だけ。テストの 世界は 待たない。shared/battle-talk.js）
    talkWait: !!world.talkWait,
    canFlee: opts.canFlee !== false,
    boss: !!opts.boss,
    // 呪文が ふうじられた マップ（王家のピラミッド 2階）
    noSpells: !!MAPS[sessions[0]?.map]?.noSpells,
    bg: opts.bg,
    bgm: opts.bgm,
    preemptive: opts.preemptive || null,
    sky: opts.sky, skyLook: opts.skyLook, // 第143回: フィールドの 天気（ふつうの 魔物との 戦いだけ。battle-sky.js）
    // 宝の洞窟: 魔物を 地図の レベルに あわせて 強くする（ひみつのダンジョンの 深い 階は enemyPow 倍）
    // 第40回: 宝の洞窟は その レベルの ふつうの 魔物と おなじ 強さ（enemyCurve。data/tm-curve.js）
    // 職業クエスト 2.0（J2）: opts.enemyMod … べつの 合わせ方（いっしょに 戦う 人の 平均Lv。startFixedBattle の enc.partyLv）
    enemyMod: opts.enemyMod || (opts.enemyLv ? (m) => scaleEnemy(m, opts.enemyLv, opts.enemyPow, { curve: !!opts.enemyCurve }) : null),
    // 敵の 強さ（ハード 1.2倍 など）。リーダーの 設定。宝の洞窟の 強さの 上に かける（ほうしゅうは かわらない）
    enemyRate: enemyRateFor(world, party, sessions),
    hooks: {
      // リーダー（物語の もちぬし）の フラグ（第5章 Step 9 の ノクト〈本気〉: 思い出の かけら・ピピの 手紙で ことばが かわる。battle-final.js）
      // 第93回 A班: スピカと はなれて いる 人が いる 戦いでは、スピカの 助け（ほのかな光・てらす・星のうた）が ない（world/c9d-steps.js）
      // 第154回: その 世界で 家族が つけた 相棒の 名前（第5部 第1章 第4幕「大あごの王」。battle-c15d.js の buddyName）
      buddyName: () => world.data?.buddy?.n || '',
      // 第159回: 卵番の 名前・助けに 来る 友だち（第5部 第3章 第4幕「ゼロバン」。battle-c17d.js）
      keeperName: () => world.data?.names?.keeper?.n || '',
      friends17: () => friends17Of((f) => sessions.some((m) => m.char?.flags?.[f])),
      // 第158回: 相棒が いっしょに 戦うか（第5部 第2章 第4幕で 大きく なった あと。battle-pal16.js）
      palHelp: () => sessions.some((m) => m.char?.flags?.c16d_side && !palAway17(m.char.flags)), // 第159回: 相棒が 船で ねむって いる 間は いない
      leaderFlag: (id) => !spicaHelpHidden9d(world, sessions, id) && !!leader?.char?.flags?.[id],
      // 第99回 A班: ちからの水の しるし（いっしょに 戦う 人の だれかに あれば この 戦いの 間 1.2倍。読むと 消える ＝ 勝っても 負けても 1回だけ）
      c10dPower: () => !opts.prac && takePower10d(world, sessions),
      // 第2部 第8章 第4幕: ソリトゥスの 段ごとの 記録（しるし c8s_p2・c8s_p3。いっしょに 戦った 人 みんなに。次は その 段から。battle-c8r.js）
      markFlag: (id) => {
        if (!opts.prac) for (const m of sessions) if (m.char) m.char.flags = { ...(m.char.flags || {}), [id]: true };
      },
      // 第6章 Step 3・4: 昼か 夜か（星座の 魔物は 夜だけ 強い／昼だけ 強い。battle-road.js）
      night: () => isNightFor(world, leader),
      hasItem: (actor, id) => {
        const m = actor.controller && world.sessions.get(actor.controller);
        return m ? leftOf(m, id) > 0 : false;
      },
      consumeItem: (actor, id) => {
        const m = actor.controller && world.sessions.get(actor.controller);
        if (!m) return false;
        const ok = opts.prac ? !!m.prac && useUp(m, id) : removeItem(m.char, id, 1);
        if (ok) world.sendSelf(m);
        return ok;
      },
      // 銭投げ: 持っている お金から はらう（たりなければ あるだけ）
      spendGold: (actor, want) => {
        const m = actor.controller && world.sessions.get(actor.controller);
        if (!m || !(goldOf(m) > 0)) return 0;
        const paid = Math.min(goldOf(m), Math.max(1, Math.round(want)));
        if (opts.prac) { if (!m.prac) return 0; m.prac.gold -= paid; } else m.char.gold -= paid;
        world.sendSelf(m);
        return paid;
      },
      // 大型買収: おいだした 敵の お金を もらう
      gainGold: (actor, species, mult = 1) => {
        const m = (actor.controller && world.sessions.get(actor.controller)) || sessions[0];
        const g = rewardGold(Math.round((MONSTERS[species]?.gold || 0) * mult));
        if (!m || g <= 0 || opts.prac) return 0;
        m.char.gold = Math.min(9999999, m.char.gold + g);
        world.sendSelf(m);
        return g;
      },
      // 盗塁・お宝さがし: 敵の 持ち物を ぬすむ
      steal: (actor, species) => {
        const m = (actor.controller && world.sessions.get(actor.controller)) || sessions[0];
        const id = m && !opts.prac ? stealPick(species, world.rng) : null;
        if (!id) return null;
        addItem(m.char, id, 1);
        noteDrop(m.char, species, id);
        world.sendSelf(m);
        return ITEMS[id].name;
      },
    },
  });
  // 第38回 B: 戦いを 作った すぐ あとの しかけ（職業の試練の 師しょうのまぼろし。world/job-trials.js）
  if (opts.setup) opts.setup(b);
  if (opts.prac) b.noHira = true;
  // だれが どの キャラか
  let i = 0;
  for (const e of entries) actorMap[b.allies[i++].id] = e.map;
  guests.forEach((g, j) => {
    const a = b.allies[i++];
    actorMap[a.id] = { type: 'guest', id: g.id, char: g.char, ruled: !!ruled[j] };
    if (ruled[j]) scaleGuestActor(a, ruled[j].plan.k);
  });
  // モンスターマスターが いると なかまの まものが つよくなる
  const boost = Math.max(1, ...sessions.map((m) => JOBS[worn(m.char).job]?.passive?.monsterBoost || 1));
  if (boost > 1) {
    for (const a of b.allies) if (a.mon) { a.atk = Math.round(a.atk * boost); a.dfn = Math.round(a.dfn * boost); }
  }
  // ずかん: みた まもの
  const seen = [...new Set(enemies)];
  if (!opts.prac) for (const m of sessions) noteSeen(m.char, seen);
  const ctx = { id: b.id, battle: b, sids: sessions.map((m) => m.id), partyId: party.id, map: sessions[0].map, actorMap, opts };
  world.battles.set(ctx.id, ctx);
  for (const m of sessions) {
    m.busy = 'battle';
    m.battleId = ctx.id;
    world.send(m, { t: 'battleStart', snap: b.snapshot(), mine: mineOf(ctx, m.id), boss: !!opts.boss, story: !!opts.fixed, preemptive: opts.preemptive || null });
  }
  world.broadcastPositions = true;
  return ctx;
}

export function startFieldBattle(world, s, sym) {
  const party = partyOf(world, s);
  const sessions = battleSessions(world, s);
  sym.busy = true;
  const zone = sym.zone;
  // うしろから ふれたら せんせいこうげき、おいかけられて ぶつかったら ふいうち
  let preemptive = null;
  const r = world.rng.next();
  if (sym.state !== 'chase' && r < 0.12) preemptive = 'ally';
  else if (sym.state === 'chase' && r < 0.06) preemptive = 'enemy';
  // 魔物よせ（マモノヨセ・魔物よせの笛）: 強めの 組が 出やすい（world/field27.js の lureGroup）
  if (sessions.some((m) => lureOn(m, world.now()))) sym.group = lureGroup(world, sym);
  // 第143回: その 場所の 天気（world/weather.js）
  const wx = world.weatherOn && !MAPS[s.map].enemyLv ? weatherFor(world, s, MAPS[s.map]) : null;
  const nightNow = !!wx && isNightFor(world, s);
  const at17 = parcel17(MAPS[s.map], sym, world.hasFlagFn(s)) !== sym.sp ? C17C_TABLE.land : null; // 第159回: 番号の 大地は、船の 荷物と 戦う
  const ctx = makeBattle(world, sessions, party, at17 ? rollGroup(world.rng, at17) : sym.group, {
    sky: skyForBattle(wx, nightNow),
    skyLook: !wx ? null : wx.bow > 0.3 && !nightNow ? 'bow' : wx.k >= 0.5 ? wx.kind : null,
    bg: ZONE_BG[at17 || sym.table] || (MAPS[s.map].kind === 'dungeon' ? 'cave' : 'grass'),
    bgm: sym.table === 'rare' ? 'battle' : 'battle',
    canFlee: true,
    preemptive,
    symbolId: sym.id,
    mapId: s.map,
    enemyLv: MAPS[s.map].enemyLv,
    enemyPow: MAPS[s.map].enemyPow,
    enemyCurve: !!MAPS[s.map].enemyCurve,
  });
  return ctx;
}

// ストーリーの たたかい（まけると だいほんが とまる）
// extra … makeBattle に わたす ほかの もの（第38回 B: setup … 戦いを 作った すぐ あとの しかけ。world/job-trials.js）
// 第53回: enc.solo … はじめた 人 1人だけで 戦う（リオンの けいこ）/ enc.pick(now) … その 日の 敵の むれ（時のまぼろし）
export function startFixedBattle(world, initiator, participants, encId, extra = {}) {
  const enc = FIXED_ENCOUNTERS[encId];
  const party = partyOf(world, initiator);
  const sessions = (enc.solo ? [initiator] : participants).filter((m) => m && m.inWorld);
  const enemies = [];
  const group = typeof enc.pick === 'function' ? enc.pick(world.now()) : enc.group;
  for (const [sp, mn] of group) for (let i = 0; i < mn; i++) enemies.push(sp);
  // 職業クエスト 2.0（J2）: enc.partyLv … いっしょに 戦う 人（家族・家族の 仲間・酒場の 仲間。魔物の 仲間と ゲストは 数えない）の 平均Lv
  //   （最低 enc.partyLv）まで ボスを 強く する（data/jq-monsters.js の jqLvScale）。人数で 合わせるのは その あと（setup）
  let lvMod = null;
  const minLv = enc.partyLv || enc.roadLv;
  if (minLv) {
    const sups = enc.solo ? [] : party.supports;
    const L = jqPartyLv([...sessions.map((m) => m.char), ...sups.map((x) => x.char)], minLv);
    // 人数（scaleByPeople と 同じ 数え方。呼ばれて 出てくる 手下を 合わせる）
    const n = peopleCount([...sessions.map(() => ({ kind: 'player' })), ...sups.map((x) => ({ kind: x.kind === 'monster' ? 'monster' : 'support' })), ...(enc.solo ? [] : party.guests.map(() => ({ kind: 'guest' })))].slice(0, 6));
    lvMod = jqBattleMod(L, n);
    // 道を ふさぐ 魔物（enc.roadLv）: 前の 合わせ方（もらえる 経験値の もと）→ 強さは 平均Lv から
    if (enc.roadLv) { const mod = jqRoadMod(L, n, enc.roadHp); lvMod = (m) => mod(scaleEnemy(m, enc.enemyLv, enc.enemyPow)); }
  }
  return new Promise((resolve) => {
    for (const m of sessions) m.busy = null; // だいほんの あいだは busy='script' だが たたかいに きりかえる
    const ctx = makeBattle(world, sessions, party, enemies, { bg: enc.bg, bgm: enc.bgm, canFlee: enc.canFlee, boss: enc.boss, fixed: encId, enemyLv: enc.enemyLv, enemyPow: enc.enemyPow, enemyCurve: !!enc.enemyCurve, loseOk: !!enc.loseOk, solo: !!enc.solo, famOnly: !!enc.famOnly, ...(lvMod ? { enemyMod: lvMod } : {}), ...extra,
      // より道 2.0: 手配の 魔物は 戦いの 人数で 強さを 合わせる（魔物の 表の people。data/quests-v2.js）
      setup: (b) => { if (enc.sureFlee) b.sureFlee = true; if (enc.nushi) nushiScale(b); scaleByPeople(b, undefined, enc.people); tierRepeatExp(b, world.sessions.get(party.leader)?.char || initiator.char); extra.setup?.(b); } });
    // より道 2.0: リーダーが 持って いる 先回りの 品（その ボスが 1回 弱まる。b.prep）
    applyPrep(ctx.battle, encId, (id) => hasKeyItem(world.sessions.get(party.leader)?.char || initiator.char, id));
    ctx.resolve = resolve;
    // 第89回: どの だいほんの 戦いか（戦いの あと だいほんに もどる 人を きめる。busyAfter）
    ctx.runId = initiator.runId || null;
    // 家族の 画面に「戦いに入る」ボタン（party.js の partyState の fights）
    const p = world.parties.get(ctx.partyId);
    if (p && p.members.length > 1) world.sendParty(p);
  });
}

export function battleTick(world, ctx, dt) {
  const evs = ctx.battle.tick(dt);
  if (evs.length) {
    if (!ctx.opts.prac) markDuals(world, ctx, evs);
    for (const sid of ctx.sids) {
      const m = world.sessions.get(sid);
      // 第67回 C: ctx.evsFor … 人ごとに 見え方を かえる（その場の 対戦の 相手の 画面は 敵と みかたを 入れかえる。world/monarena-live.js）
      if (m) world.send(m, { t: 'battleEv', id: ctx.id, evs: ctx.evsFor ? ctx.evsFor(sid, evs) : evs });
    }
  }
  // 第67回 B: ctx.finish … べつの おわり方（モンスター闘技場。world/monarena.js の finishMon）
  if (ctx.battle.over) (ctx.finish || finishBattle)(world, ctx);
}

// たたかいが こわれて すすまない（まいフレーム エラー）: にげた ことに して みんなを フィールドへ もどす
// （物語の たたかいは だいほんが そこで おわる。もう一度 話しかければ やりなおせる）
export function abortBattle(world, ctx) {
  try {
    if (!ctx.battle.over) ctx.battle.endBattle({ outcome: 'flee' });
    (ctx.finish || finishBattle)(world, ctx);
    return;
  } catch (e) {
    console.error('battle abort error', e);
  }
  // さいごの 手だて: たたかいを けして「たたかい中」の しるしを とく
  world.battles.delete(ctx.id);
  for (const sid of ctx.sids) {
    const m = world.sessions.get(sid);
    if (!m || m.battleId !== ctx.id) continue;
    busyAfter(world, m, ctx);
    m.battleId = null;
    m.reading = false;
    m.invuln = 3000;
    world.send(m, { t: 'battleEnd', id: ctx.id, outcome: 'flee', lines: [], levelUp: false, story: !!ctx.resolve });
    world.sendSelf(m);
  }
  if (ctx.resolve) ctx.resolve('flee');
}

// 合体技は 一度 使うと 効果が わかる（出した 人 みんなの もちぬしの キャラに char.dualSeen）
function markDuals(world, ctx, evs) {
  for (const ev of evs) {
    const d = ev.dual;
    if (!d?.id) continue;
    ctx.mDual = (ctx.mDual || 0) + 1; // 家族ミッション（world/missions.js）
    const fresh = [];
    for (const id of d.m || [d.a, d.b]) {
      const who = ctx.actorMap[id];
      const ch = who?.type === 'human' ? who.char : who?.type === 'support' ? world.data.characters[who.owner] : null;
      if (ch && !ch.dualSeen?.[d.id]) {
        ch.dualSeen = { ...(ch.dualSeen || {}), [d.id]: 1 };
        if (!fresh.includes(ch)) fresh.push(ch);
      }
    }
    // 第51回 B: はじめて 使った 家族を けいじ板に（1回の 合体技で 1こ）
    if (fresh.length) boardDual(world, fresh, d.id);
  }
}

export function battleCommand(world, s, msg) {
  const ctx = world.battles.get(s.battleId);
  if (!ctx) return;
  const b = ctx.battle;
  // 第105回: 会話を 読み終わった（client/battle-talk.js）
  if (msg.talk !== undefined) return b.talkRead?.(s.id, Number(msg.talk));
  if (msg.auto !== undefined) {
    const a = b.get(msg.actor);
    if (a && a.controller === s.id) {
      b.setAuto(msg.actor, !!msg.auto);
      if (a.kind === 'player' && s.prac) s.prac.auto = !!msg.auto; // 練習: 次の 練習の 戦いまで おぼえる だけ
      else if (a.kind === 'player') s.char.battleSettings = { ...(s.char.battleSettings || {}), auto: !!msg.auto };
    }
    return;
  }
  // 馬車の 仲間と いれかえ（world/wagon.js）
  if (msg.cmd?.type === 'swap') return wagonBattleSwap(world, s, ctx, msg);
  // なかまの さくせんを かえる（world/tactics.js）
  // 第67回 C: ctx.tactics … その場の 対戦（敵の がわの 魔物の 作戦も その もちぬしが かえる。world/monarena-live.js）
  if (msg.tactics !== undefined) return (ctx.tactics || battleTactics)(world, s, ctx, msg);
  // 第111回 A班: 技の 一覧で「オートで 使う／使わない」（world/tactics.js）
  if (msg.autoOff !== undefined) return battleAutoOff(world, s, ctx, msg);
  const r = b.command(msg.actor, msg.cmd, s.id);
  if (!r.ok) world.send(s, { t: 'battleRej', reason: r.reason || 'できません' });
}

// サーバーから プレイヤーが ぬけたとき
export function battleLeave(world, s) {
  const ctx = world.battles.get(s.battleId);
  if (!ctx) return;
  for (const a of ctx.battle.allies) if (a.controller === s.id) ctx.battle.setAuto(a.id, true);
}

// 家族ダンジョンの 練習の 戦いの 終わり: HP・MPだけ 次の 遊びへ。経験値・お金・品・図鑑・技の 記録・ミッション・掲示板には 何も 書かない
function finishPrac(world, ctx) {
  world.battles.delete(ctx.id);
  const b = ctx.battle, outcome = b.result.outcome, sessions = ctx.sids.map((sid) => world.sessions.get(sid)).filter((m) => m?.char);
  for (const a of b.allies) {
    const m = sessions.find((q) => q.id === ctx.actorMap[a.id]?.sid);
    if (!m?.prac) continue; // とちゅうで 練習を 終えた 人には 書かない
    m.char.hp = a.alive ? a.hp : 0; m.char.mp = a.mp;
    m.char.status = a.status.poison && a.alive ? { poison: true } : {};
    if (outcome === 'lose') fullHeal(m.char);
  }
  for (const m of sessions) {
    const lines = outcome === 'win' ? ['戦いに勝った！', '（練習なので、経験値やお金は入らない）'] : outcome === 'lose' ? [`${m.char.name}たちは力尽きた…`] : [];
    busyAfter(world, m, ctx);
    m.battleId = null;
    m.reading = lines.length > 0;
    m.invuln = m.reading ? RESULT_MAX_MS : 3000;
    world.send(m, { t: 'battleEnd', id: ctx.id, outcome, lines, levelUp: false, story: !!ctx.resolve });
  }
  applyCaps(world);
  for (const m of sessions) world.sendSelf(m);
  const party = world.parties.get(ctx.partyId);
  if (party) world.sendParty(party);
  if (ctx.resolve) ctx.resolve(outcome);
}

function finishBattle(world, ctx) {
  if (ctx.opts.prac) return finishPrac(world, ctx);
  world.battles.delete(ctx.id);
  const b = ctx.battle;
  const res = b.result;
  const party = world.parties.get(ctx.partyId);
  const sessions = ctx.sids.map((sid) => world.sessions.get(sid)).filter(Boolean);
  // 石の 上で 待って いる 仲間（全滅で 目を 覚ますと もどるので、先に 見て おく。world/hold.js）
  const held = ctx.opts.solo ? null : heldEntry(world, party);
  // 第78回 3-10: 家族ミッション（技の 回数を 書きかえる 前に）
  missionBattle(world, ctx, sessions);
  // HP・MPを もどす
  for (const a of b.allies) {
    const who = ctx.actorMap[a.id];
    const ch = who?.char;
    if (!ch) continue;
    // 第78回: きまりで 作った ゲストは HP・MP の 割合を もどす
    if (who.ruled) guestAfterBattle(ch, a);
    else {
      ch.hp = a.alive ? a.hp : 0;
      ch.mp = a.mp;
    }
    ch.status = a.status.poison && a.alive ? { poison: true } : {};
  }
  // 第114回 A2班: 弱点の しるしの きろく（勝っても 負けても。その 人の キャラに。家族の キャラは 本人の きろくに）
  for (const a of b.allies) {
    if (!a.wkHit?.size) continue;
    const who = ctx.actorMap[a.id];
    if (!who?.char || who.type === 'guest' || who.char.species) continue;
    const real = who.kind === 'family' && String(who.key || '').startsWith('fam:') ? world.data.characters?.[who.key.slice(4)] : who.char;
    if (real && !real.species) addWkHits(real, a.wkHit);
  }
  // 技を 使った 回数と、ひらめいた 技を のこす（自分・自分の 仲間。家族の キャラと ゲストは のこさない）
  const hiraLines = [];
  // 第118回 K6: 職業の試練の 修行（技を 使った 回数を 数える 段）は なくした
  // 第66回: 幻の職業の 記録は 主人公 いがいも（人の 仲間・家族の キャラは 本人の 記録に。うつしでは なく）
  const featChars = [];
  for (const a of b.allies) {
    const who = ctx.actorMap[a.id];
    if (!who?.char || !a.feat || who.type === 'guest' || who.char.species) continue;
    const real = who.kind === 'family' && String(who.key || '').startsWith('fam:') ? world.data.characters?.[who.key.slice(4)] : who.char;
    if (!real || real.species) continue;
    addFeats(real, a.feat);
    if (who.type === 'support') featChars.push({ char: real, owner: who.owner });
  }
  for (const a of b.allies) {
    const who = ctx.actorMap[a.id];
    const ch = who?.char;
    if (!ch || !a.use || who.type === 'guest' || who.kind === 'family') continue;
    ch.skillUse = { ...a.use };
    if (a.hiraNew?.length) {
      ch.hirameki = [...new Set([...(Array.isArray(ch.hirameki) ? ch.hirameki : []), ...a.hiraNew])];
      // 第114回 A1班: ひらめいた 技が 上の 技なら、お気に入りの 同じ 系れつの 下の 技を 入れかえ（favorites.js）
      favLearned(ch, a.hiraNew);
      for (const id of a.hiraNew) hiraLines.push(`★ ${ch.name}は「${abilityLabel(id, ch)}」をひらめいた！（これからも使える）`);
      boardHirameki(world, ch, a.hiraNew);
    }
  }

  const outcome = res.outcome;
  const perSession = {};
  let befriend = null;
  if (outcome === 'win') {
    let exp = 0, gold = 0;
    for (const sp of res.killed) {
      const m = MONSTERS[sp];
      exp += m.exp;
      gold += m.gold;
    }
    const bonus = scaledRewardBonus(b); // 強くした 魔物の ぶん
    exp += bonus.exp;
    gold += bonus.gold;
    // 海賊・会社員など: お金が ふえる 職業が いると ゴールドが ふえる
    //   第45回: ゴールドぷるりん（魔物の 仲間）も（いちばん 大きい 倍率だけ）
    const goldMult = Math.max(1, ...Object.values(ctx.actorMap).map((w) => JOBS[worn(w?.char)?.job]?.passive?.gold || MONSTER_FRIENDS[w?.char?.species]?.passive?.gold || 1));
    // きほんの 倍率（経験値 0.6・お金 0.7。data/difficulty.js。設定の「もらえる経験値」は この あとの scaleExp）
    exp = rewardExp(exp);
    gold = rewardGold(Math.round(gold * goldMult));
    // 職業の しゅぎょう: かった たたかい 1かい（ボスは 3かいぶん）。
    // ワンパンチ（なかまの 1回めの こうどうで おわった たたかい）は 半分。なかま・馬車の なかまも おなじ
    const oneBlow = (b.allyActs || 0) <= 1;
    const trainN = (b.boss ? 3 : 1) * jobTrainMult(oneBlow);
    const leaderName = sessions[0]?.char.name || '';
    // しあわせのぼうし: その 戦いの パーティー（馬車も ふくむ）で いちばん レベルが 高い 人には 効かない（world/perks.js）
    // （レベルが 上がる 前に きめる）
    const top = topLevel(battleTeamChars(world, ctx));
    const hat = (ch) => expHatMult(ch, top);
    // 第133回 G1: 追いつきの レベル（敵の いちばん 高い レベル。Lv100 から 上の 経験値の 倍率。data/exp-slow.js）
    const catchLv = battleCatchLv(b);
    // レベルアップの まとめ（world/growth.js）: 人ごとの 行・★の 知らせ
    const own = {};
    for (const m of sessions) {
      const c = m.char;
      // ゲームの むずかしさ（設定）で 経験値が へる（difficulty.js）
      const hm = hat(c);
      // 第88回 G16班: がくしゅうそうち（経験値 2わり）・おまもりこばん（お金 5わり）。つけた 人だけ（gear-r88-pokemon.js）
      const pkX = pkExpMult(c), pkG = pkGoldMult(c);
      const myExp = pkX > 1 ? Math.round(scaleExp(c, exp) * hm * pkX) : scaleExp(c, exp) * hm;
      const myGold = pkG > 1 ? Math.round(gold * pkG) : gold;
      const lines = [];
      // 第148回: たおさない ボス（第4部 第3章）は「やっつけた」と 言わない
      const calm = res.killed.some((sp) => { const q = MONSTERS[sp]; return q?.c14b || q?.c14c || q?.c14d || q?.c15d || q?.c16a || q?.c16bc || q?.c16d || q?.c17 || q?.c18; });
      lines.push(calm ? '戦いは、終わった。' : res.killed.length ? '魔物たちをやっつけた！' : '戦いに勝った！');
      // 実際に 入る 数（Lv100 から 上は へる。gainExp の 前に きめる）
      const gotExp = expGain(c, myExp, catchLv);
      if (gotExp > 0) lines.push(`${c.name}は${gotExp}ポイントの経験値をかくとく！${hm > 1 ? '（しあわせのぼうしで2倍）' : ''}${pkX > 1 ? '（がくしゅうそうちでふえた）' : ''}`);
      if (myGold > 0) lines.push(`${myGold}ゴールドを手に入れた！${pkG > 1 ? '（おまもりこばんでふえた）' : ''}`);
      c.gold = Math.min(9999999, c.gold + myGold);
      for (const sp of res.killed.map(dexSpecies)) c.kills[sp] = (c.kills[sp] || 0) + 1; // 幻の主は 仲間の すがた（図鑑の 方）に 数える
      // ドロップ（1体から 1つまで。ボスは かならず。loot.js）
      const drops = [];
      for (const sp of res.killed) {
        for (const id of rollDrops(sp, world.rng, { map: ctx.map })) {
          if (ITEMS[id].unique && ownsItem(c, id)) continue; // ボスの 品は 1人 1つ
          addItem(c, id, 1);
          noteDrop(c, sp, id);
          drops.push(id);
          // 1つ 1行（第31回: 「手に入れた！」の 行は はぶく。けっかの まどで 緑の 字）
          lines.push(`${MONSTERS[sp].name}は${ITEMS[id].name}を持っていた！`);
        }
        // 第4部 第1章 第1幕 B班: ボスの 小さな メダル（魔物の drops.medal … まだ もらって いない 人に 1まい。c.medalSpots の id。2回めは ない）
        const medal = MONSTERS[sp]?.drops?.medal;
        if (medal) {
          c.medalSpots = c.medalSpots && typeof c.medalSpots === 'object' ? c.medalSpots : {};
          if (!c.medalSpots[medal]) {
            c.medalSpots[medal] = world.now();
            lines.push(`${MONSTERS[sp].name}は小さなメダルを持っていた！`);
          }
        }
      }
      // 戦いの 中で きまった ごほうび（大ガチョウの 金の卵。battle-c14b.js の b.prizes）: 1人ずつ みんなに
      for (const [id, n] of Object.entries((b.prizes || []).reduce((o, id) => ({ ...o, [id]: (o[id] || 0) + 1 }), {}))) {
        if (!ITEMS[id]) continue;
        addItem(c, id, n);
        lines.push(`${ITEMS[id].name}を${n > 1 ? `${n}こ` : ''}手に入れた！`);
      }
      const ups = gainExp(c, myExp, { catchLv });
      let jups = [];
      const job = worn(c).job; // 家族ダンジョンで 職業を 選んで いる 時は、その 職業の 修行に
      if (JOBS[job] && (c.jobs[job]?.lv || 1) < jobLevelCap(c, job)) {
        jups = gainJobBattles(c, trainN, job);
        if (oneBlow) lines.push('（一撃で終わったので、職業の修行は半分）');
      }
      own[m.id] = growthSummary(c.name, ups, jups, c, { self: true });
      perSession[m.id] = { lines, levelUp: ups.length > 0, jobUp: jups.length > 0, drops };
    }
    // なかま: たたかいに でた なかまだけ そだつ。家族の キャラには おれいが とどく
    const compRows = [], compNotes = [], expLines = [];
    const grow = (ch, x, trains) => {
      const { ups, jups } = growCompanion(ch, x * hat(ch), trains, catchLv);
      const g = growthSummary(ch.name, ups, jups, ch);
      compRows.push(...g.lines);
      compNotes.push(...g.notes);
    };
    const mates = b.allies.map((a) => ctx.actorMap[a.id]).filter((who) => who?.type === 'support' && who.char);
    // 石の 上で 待って いる 仲間も、戦った 仲間と 同じだけ（はなれた ことで 損を しない）
    if (held && held.kind !== 'guest' && !mates.some((who) => who.char === held.char)) {
      mates.push(held);
      expLines.push(`${held.def.place}で待つ${held.char.name}も、同じ経験値をかくとく！`);
    }
    for (const who of mates) {
      if (who.kind === 'family') {
        if (who.char.ownerId) creditSupportOwner(world, who.char.ownerId, scaleExp(world.data.characters[who.char.ownerId], exp) * hat(who.char), gold, leaderName, catchLv);
        continue;
      }
      const trains = !who.char.species ? trainN : 0;
      // 仲間は もちぬしの むずかしさ
      grow(who.char, scaleExp(world.data.characters[who.owner], exp), trains);
    }
    // 馬車の 仲間（フィールドは 同じ・洞窟などは 半分。world/wagon.js）
    wagonShare(world, ctx, { exp, trainN, grow, mult: hat, say: (l) => expLines.push(l) });
    // 1画面に まとめる: 経験値・お金・ドロップ → レベルアップ（自分 → いっしょに 戦った 家族 → 仲間・馬車）→ ★の 知らせ
    for (const m of sessions) {
      const L = perSession[m.id].lines;
      L.push(...expLines);
      const rows = [...own[m.id].lines];
      for (const o of sessions) if (o !== m) rows.push(...own[o.id].lines);
      rows.push(...compRows);
      L.push(...rows, ...own[m.id].notes, ...compNotes);
      perSession[m.id].levelUp = rows.length > 0;
    }
    // まものが なかまに なりたがる（ふつうの たたかい だけ。ひみつのダンジョンの 中では ならない: map.noBefriend）
    if (!ctx.resolve && !b.boss && res.killed.length && !MAPS[ctx.map]?.noBefriend) {
      const target = sessions.find((m) => m.id === party?.leader) || sessions[0];
      // まもの使い・モンスターマスターが いると なかまに なりやすい
      let mult = Math.max(1, ...b.allies.map((a) => JOBS[a.job]?.passive?.befriend || 1));
      mult *= ballBefriendMult(b.allies); // 第88回 G16班: ボール（いちばん 大きい 1つ。gear-r88-pokemon.js）
      // 仲間の粉（data/friend-powder.js）: いっしょに 戦った だれかが 使っていれば 2倍。使った 人 みんな のこりが 1回 へる
      // （仲間に なれる 魔物が いた 戦い だけ 数える）
      const can = !!target?.char?.flags?.monster_bond && res.killed.some((x) => befriendChance(target.char, x) > 0);
      const powdered = can ? sessions.filter((m) => powderLeft(m.char) > 0) : [];
      if (powdered.length) mult *= POWDER.mult;
      const info = {};
      const sp = target && rollBefriend(world, target.char, res.killed, mult, info);
      if (sp) befriend = { s: target, species: sp, level: befriendLevel(target.char, sp) };
      for (const m of powdered) {
        m.char.befriendBoost = powderLeft(m.char) - 1;
        if (!m.char.befriendBoost) delete m.char.befriendBoost;
        perSession[m.id]?.lines.push(m.char.befriendBoost ? `（仲間の粉の力：残り${m.char.befriendBoost}回）` : '（仲間の粉の力が消えた）');
      }
      // 仲間が いっぱいで 入れなかった（だまって 消えると「仲間に ならない」と 思うので 知らせる）
      if (info.full && perSession[target.id]) perSession[target.id].lines.push(`${MONSTERS[info.full].name}が仲間になりたそうにしていたが、仲間がいっぱいだ…`, '（酒場でだれかと別れると、また仲間になる）');
    }
    // 家族の パーティー: いっしょに 戦った 家族にも、ひとりずつ べつべつに きく（world/recruit-share.js）
    if (befriend) befriend.share = shareBefriend(world, befriend.s, befriend.species, befriend.level, befriendShare(sessions, befriend.s));
    if (befriend) missionFriend(world, sessions);
  } else if (outcome === 'lose') {
    // ほんとうの 全滅: それぞれ 自分の 持っている お金が 半分に（預かり所の お金は へらない）
    // 負けても 物語が すすむ 戦い（encounters の loseOk）では へらない
    for (const m of sessions) {
      if (ctx.opts.loseOk) {
        perSession[m.id] = { lines: [`${m.char.name}たちは力尽きた…`] };
        continue;
      }
      // ひみつのダンジョンの 中では お金は へらない（入口の 広間で 目を覚ます。world/secret.js）
      if (MAPS[ctx.map]?.sd) {
        perSession[m.id] = { lines: [`${m.char.name}たちは全滅してしまった…`, '秘密のダンジョンでは、お金はへらない。'] };
        continue;
      }
      const lines = [`${m.char.name}たちは全滅してしまった…`];
      // 第81回: へそくりのさいふ・金庫番のお守り（つけている その 人の お金だけ。world/perks.js の wipeGuard）
      const guard = wipeGuard(m.char);
      const g = wipeGoldLoss(m.char, guard.div);
      let note = '';
      if (g.lost > 0 && guard.item) {
        const thanks = `（${ITEMS[guard.item]?.wipeWord || ITEMS[guard.item]?.name}のおかげで、へったのは${wipeShare(guard.div)}ですんだ）`;
        note = `所持金がへってしまった…\n${thanks}${bankGold(m.char) > 0 ? '\n（預かり所のお金は無事だ）' : ''}`;
        lines.push(`所持金がへってしまった…（${g.before}G→${g.after}G）`, thanks);
      } else if (g.lost > 0) {
        note = `所持金が半分になってしまった…${bankGold(m.char) > 0 ? '\n（預かり所のお金は無事だ）' : ''}`;
        lines.push(`所持金が半分になってしまった…（${g.before}G→${g.after}G）`);
      }
      perSession[m.id] = { lines, wipeNote: note };
    }
  } else if (outcome === 'flee') {
    for (const m of sessions) perSession[m.id] = { lines: [] };
  }

  if (hiraLines.length) for (const m of sessions) (perSession[m.id] = perSession[m.id] || { lines: [] }).lines.push(...hiraLines);
  // 宝の地図を 拾う（第1章クリアの あと）
  treasureAfterBattle(world, ctx, sessions, perSession);
  // 第51回 F: 幻の職業の 条件が 見えた・なれるように なった（1回だけ。掲示板にも。world/phantom.js）
  for (const m of sessions) {
    const pn = phantomAfterBattle(world, m.char);
    if (pn.length) (perSession[m.id] = perSession[m.id] || { lines: [] }).lines.push(...pn);
  }
  // 第66回: 人の 仲間・家族の キャラ（なった 知らせは 仲間の もちぬしに）
  for (const { char, owner } of featChars) {
    const pn = phantomAfterBattle(world, char);
    const m = sessions.find((x) => x.charId === owner) || sessions[0];
    if (pn.length && m) (perSession[m.id] = perSession[m.id] || { lines: [] }).lines.push(...pn);
  }
  // 第53回 B: 時のまぼろし（止まった時の間）に 勝った: 1日1回の 素材・はじめての 勝ちは けいじ板へ（world/tokei-phantom.js）
  tokiPhantomAfter(world, ctx, sessions, perSession, outcome);
  // 第80回 E班: ボスに 負けた 時の ヒント（world/boss-hints.js）
  bossHintAfter(world, ctx, sessions, outcome);

  // シンボル
  if (ctx.opts.symbolId) {
    const ms = world.mapStates.get(ctx.opts.mapId);
    const sym = ms?.symbols.get(ctx.opts.symbolId);
    if (sym) {
      if (outcome === 'win') {
        ms.symbols.delete(sym.id);
        // 第90回 A班: 星の石の地下道で こけ玉に 勝つと まわりの こけが 光る（world/c9a-steps.js）
        c9aMossWin(world, sessions[0], ctx.opts.mapId, sym);
      }
      else {
        sym.busy = false;
        sym.stun = 3000;
      }
    }
  }
  // 第61回: パーティーで たたかった ときは、仲間の けっかの まどは リーダーが とじた 時に いっしょに とじる
  //   （リーダーも いっしょに たたかって、リーダーにも 読む 行が ある 時だけ。resultDone で 'resultClose' を 送る）
  const lead = party ? sessions.find((m) => m.id === party.leader) : null;
  //   第155回: 戦いの とちゅうで リーダーの 通信が 切れた・画面を 閉じた 時は 待たない（閉じる 人が いないので、ずっと 待たされた）
  const leadReads = !!lead && !leadGone(lead) && (perSession[lead.id]?.lines || []).length > 0;
  if (lead) { lead.resultFollowers = []; lead.resultFollowId = ctx.id; }
  for (const m of sessions) {
    busyAfter(world, m, ctx);
    m.battleId = null;
    // 第44回: レベルが 上がって 進化を まっている 仲間は、けっかを 読みおわった あとで たずねる（world.js の tick・world/evolve.js）
    m.evoCheck = outcome === 'win' ? 'battle' : true; // 第139回 M1: 勝った あとは 上限の 仲間も（world/scripts.js の checkEvolve）
    const r = perSession[m.id] || { lines: [] };
    // けっかの まどを 読んでいる あいだは むてき（読みおわると AFTER_RESULT_MS だけ のこる）
    m.reading = r.lines.length > 0;
    m.invuln = m.reading ? RESULT_MAX_MS : 3000;
    const follow = leadReads && m !== lead && m.reading;
    if (follow) lead.resultFollowers.push(m.id);
    world.send(m, { t: 'battleEnd', id: ctx.id, outcome, lines: r.lines, levelUp: !!r.levelUp, story: !!ctx.resolve,
      ...(follow ? { followLeader: lead.char?.name || 'リーダー' } : {}) });
  }
  if (outcome === 'lose') {
    // 負けても よい 戦いは その場で 立ち上がって 物語の つづきへ
    if (ctx.opts.loseOk) for (const m of sessions) fullHeal(m.char);
    else for (const m of sessions) world.respawn(m, perSession[m.id]?.wipeNote);
    for (const a of b.allies) {
      const who = ctx.actorMap[a.id];
      if (who && who.type !== 'human' && who.char) fullHeal(who.char);
    }
    if (held) fullHeal(held.char);
  }
  // ずかん: ためした 属性を おぼえる（いっしょに たたかった 人 みんな）
  for (const m of sessions) noteTried(m.char, ctx.battle.tried);
  applyCaps(world); // 戦いの とちゅうで パーティーが かわって いた・リーダーの レベルが 上がった
  for (const m of sessions) world.sendSelf(m);
  if (party) world.sendParty(party);
  world.markDirty();
  if (ctx.resolve) ctx.resolve(outcome);
  if (befriend && world.sessions.has(befriend.s.id) && !befriend.s.away) world.offerBefriend(befriend.s, befriend.species, befriend.level, befriend.share);
}

