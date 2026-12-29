// だいほん（イベント）を すすめる しくみ
import { clearWake } from './wake.js';
import { SCRIPTS, STORY_STEPS, STORY_SCRIPTS } from '../data/story.js';
import { ITEMS } from '../data/items.js';
import { addItem, removeItem, itemCount, hasKeyItem, fullHeal } from '../stats.js';
import { startFixedBattle, readingResult, joinBattle, remoteJoinable } from './battles.js';
import { FIXED_ENCOUNTERS } from '../data/encounters.js';
import { partyOf, syncParty, ensureCompanions, recruitNpc, addMonsterCompanion, befriendLevel } from './party.js';
import { sayFarewell } from './farewell.js';
// 第43回 C: 仲間が いっぱいの 時の えらぶ文・配合して あける・あずかり所へ 送る（world/farewell.js・world/storage.js）
import { befriendFullSteps, rosterIsFull } from './farewell.js';
import { depositMonster, storeText } from './storage.js';
import { tavernInfo, ensureStorage } from './party.js';
import { MONSTERS } from '../data/monsters.js';
import { dropBefriendWait, tellBefriended } from './recruit-share.js';
import { askLetGo } from './ask-free.js';
import { openService } from './services.js';
import { isNightFor, advanceClock, fracFor } from './clock.js';
import { skyCtx } from './weather.js';
import { grantWagon, wagonChars, wagonHere } from './wagon.js';
import { GUESTS } from '../data/shops.js';
import { unstickAll } from './hazards.js';
import { MAPS, isBlocked, condOk } from '../maps/index.js';
// 第44回（ポケモン P1）: 魔物の 進化（world/evolve.js）
import { pendingEvolve, capEvolve, evolveAskSteps, evolveScriptStep } from './evolve.js';

// 第150回: 名前をつける（第5部。文の 中の '{n:beach}' に 家族が つけた 名前・台本の ['nameLand', かぎ, …]。world/land.js）
import { nameLandStep, landOf } from './land.js';
import { together, takeTogether, tickTogether, watchTogether } from './together.js'; // 第159回: みんなで 答える 1歩（第5部 第3章 第4幕）
import { fuuraFly } from './fuura-fly.js'; // 第6部
import { fillLand } from '../land-names.js';
import { repairObjective, part5Stale } from '../data/progress.js';
import { screenOld, tellScreenOld, tellTheirScreenOld } from '../screen-maps.js';
import { ownerGone } from './owner-state.js';
import { ownerGate, noteMissed } from './owner-sees.js'; // 物語の リーダーが 1行も 見ない まま 進まない ように
import { fillHand19, giveTe19 } from './hand19.js'; // 第6部 第2章 第2幕: 手の 当て読み・匂い

let runSeq = 1;

// だいほんに わたす じょうほう
//  s … 話しかけた 人 / owner … その 世界の もちぬし（さそわれて 手伝っている ときは リーダー）
//  ものがたりの すすみぐあい（フラグ・大事な物・たのまれごと）は owner、ふつうの 道具は 話しかけた 人
//  night … 夜か（パーティーの 時計。world/clock.js）/ helper … さそわれて 手伝っている 人
//  clock … 1日の わりあい（パーティーの 時計。0 が 朝6時。第4章の 日時計の とびら。ない ときは null）
export function scriptCtx(s, owner = s, world = null) {
  const c = s.char;
  const o = owner.char;
  return {
    c,
    here: world ? { world, s, owner } : null, // だれが・どの 世界で（まだ 来ていない 家族を 呼ぶ。world/family-call.js）
    name: c.name,
    night: world ? isNightFor(world, owner) : false,
    clock: world ? fracFor(world, owner) : null,
    // 第143回: 今の 所の 天気（world/weather.js の skyCtx。ない 所は null）
    get sky() { return skyCtx(world, s); },
    helper: s !== owner,
    flag: (f) => !!o.flags[f],
    has: (id) => hasKeyItem(o, id) || (ITEMS[id]?.type !== 'key' && itemCount(c, id) > 0),
    count: (id) => (ITEMS[id]?.type === 'key' ? (hasKeyItem(o, id) ? 1 : 0) : itemCount(c, id)),
    guest: (id) => (o.guests || []).includes(id), // ものがたりの ゲストが いま いっしょに いるか
    kills: (sp) => o.kills?.[sp] || 0,
    quest: (k) => o.quests?.[k],
    // いっしょに 戦う 人の キャラ（自分・家族・パーティーの 仲間。馬車の 仲間は 入れない）。
    // ひらめきの賢者が、パーティーに 関係する 技の ヒントだけ 話す ため（stats.js の partyJobSet）
    partyChars: () => fightingChars(world, s),
  };
}

function fightingChars(world, s) {
  const p = world && s ? partyOf(world, s) : null;
  if (!p) return [s.char];
  const out = [s.char];
  for (const sid of p.members) {
    const m = world.sessions.get(sid);
    if (m?.char && m.char !== s.char) out.push(m.char);
  }
  for (const x of p.supports) if (x?.char) out.push(x.char);
  return out;
}

// ものがたりの すすみぐあい（STORY_STEPS の なんばんめまで おわったか。まだなら -1）
export function storyIndex(c) {
  let idx = -1;
  STORY_STEPS.forEach((f, i) => {
    if (c?.flags?.[f]) idx = i;
  });
  return idx;
}

export function setStoryFlag(c, f) {
  c.flags[f] = true;
  const i = STORY_STEPS.indexOf(f);
  if (i > 0) for (let j = 0; j < i; j++) c.flags[STORY_STEPS[j]] = true;
}

// ───── 第152回: 進める 人（リーダーなど）の 通信が 切れた 時、待って いる 家族を 放す ─────
//   つながって いて 画面も 開いて いる 人は、どんなに ゆっくり 読んで いても 待つ（急がせない）
export const WAIT_AWAY_MS = 22000; // 通信が 切れてから
export const WAIT_QUIET_MS = 24000; // 切れた 知らせは ないが、何も とどかない（スマホが ねむった）
export const WAIT_HIDDEN_MS = 30000; // つながった まま、画面だけ 閉じて いる（ほかの アプリを 見て いる など）
export const WAIT_NAME_MS = 60000; // 名前を 付ける 番の 間は、画面を 閉じて いても 長めに 待つ（名前を 調べる・相談する）
const QUIET_FROM = 12000; // 画面は 10びょうごとに 知らせを 送る（client/net.js）
// 見せる だけの 段。これしか 出して いない 台本は、頭から やり直しても 何も 二重に ならない
export const SHOW_ONLY = new Set(['if', 'choice', 'sync', 'say', 'fade', 'flash', 'shake', 'night', 'bgm', 'sfx', 'wait', 'actor', 'move', 'face', 'remove', 'chapter', 'guestHide',
  'followSeats', 'chestOpen', 'hideNpc', 'showMon', 'crest', 'hideMe', 'weather', 'roll', 'look', 'stage', 'timeShift', 'showEgg', 'monReady', 'c10Wide', 'choiceFree', 'pic18', 'voice18']);
// 舞台の ようす（役者・夜・カメラ など）。もどった 人の 画面に、つづきの 前に ならべ直す
const STAGE_SETS = new Set(['actor', 'move', 'face', 'remove', 'hideNpc', 'guestHide', 'followSeats', 'hideMe', 'stage', 'night', 'weather', 'look', 'c10Wide', 'pic18']);
const STAGE_STAYS = new Set(['guestHide', 'followSeats', 'hideMe', 'night', 'weather']); // マップが かわっても のこる 物
export function tickWaits(world, dt) {
  if (world.offline) return;
  const d = Math.min(dt, 1000); // サーバーが 止まって いた 時間は 数えない
  for (const run of [...world.runs.values()]) {
    if (run.gather) tickTogether(run, d);
    const s = run.awaited; // 名前を つける 番の 人が いれば その 人
    if (!run.waiting) { run.goneMs = run.quietMs = 0; run.lost = false; continue; }
    if (run.auto && (run.auto.left -= d * (s.away || s.hidden ? 4 : 1)) <= 0) { run.autoPick(); continue; } // 選ばない まま（切れた・閉じた 人は 早く）
    run.quietMs = !s.away && (s.conn?.quietMs?.() || 0) > QUIET_FROM ? run.quietMs + d : 0;
    run.goneMs = s.away || s.hidden ? run.goneMs + d : 0;
    const shut = run.turn ? WAIT_NAME_MS : WAIT_HIDDEN_MS, quietMax = run.turn && s.hidden ? WAIT_NAME_MS : WAIT_QUIET_MS; // turn … 名前を 付ける 番
    run.lost = s === run.init && (run.quietMs >= quietMax - QUIET_FROM || run.goneMs >= (s.away ? WAIT_AWAY_MS : shut)); // もう 長く いない（後から 来た 人が すぐ 引きつげる）
    if (!run.watchers.length) continue;
    if (run.watchers.some(readingResult)) continue; // 戦いの けっかを まだ 読んで いる（待たされて いない）
    const go = () => (s === run.init ? run.letGo() : run.turnGone(s)); // 名前の 番の 人だけ いない: 名前は あとにして、話は つづく
    if (run.quietMs >= quietMax - QUIET_FROM) { s.conn?.drop?.(); go(); } // つなぎを 閉じる → 画面が 目を 覚ましたら、つなぎ直して つづきから
    else if (run.goneMs >= (s.away ? WAIT_AWAY_MS : shut)) go();
  }
}
// 閉じて いた 画面が もどった（world.js から）
export function sceneWake(world, s) {
  s.napping = false;
  for (const run of world.runs.values()) if (run.paused && run.init === s) for (const m of run.rejoin()) run.sendLast(m); // 画面は その まま。家族も また いっしょに
  if (!s.sceneCut) return;
  s.sceneCut = false;
  world.send(s, { t: 'toast', text: '話が、途中で止まっています。\nもう一度、話しかけるか、近づいてみよう' });
}

export class ScriptRun {
  constructor(world, initiator, participants, steps, meta = {}) {
    this.id = 'r' + (runSeq++);
    this.world = world;
    this.init = initiator;
    // ものがたりが すすむ 人（ふつうは はじめた 人。さそわれて 手伝っている 人が はじめた ときは リーダー）
    this.owner = meta.owner || initiator;
    this.parts = participants;
    this.steps = steps;
    this.meta = meta;
    this.batch = [];
    this.waiting = null;
    this.n = 0; // いま 送って ある ところの 番号（返事 ack の n と くらべる）
    this.aborted = false;
    this.goneMs = this.quietMs = 0;
    this.lost = false;
    this.progressed = false; // 見せる だけで ない 段（しるし・ごほうび・戦い・移動 など）に 入った
    this.let = []; // 放した 人（進める 人が もどったら また いっしょに）
    this.paused = false;
    this.stage = [];
    this.bgm = null;
    this.asking = !!steps.asking; // まだ「呼ぶ？」と 聞いて いる だけ（world/family-call.js）。場面は 始まって いない
    this.from = initiator.map; // 始めた 時の 地図
  }

  // まだ 何も 起きて いない（やめて、頭から やり直しても 二重に ならない）
  get fresh() { return !!this.meta.restart && (!this.progressed || this.asking); }

  get everyone() { return this.parts.filter((m) => this.world.sessions.has(m.id)); }

  // 1回きりの ごほうびを もらう 人（['item', 品, 数, 'away'] ['gold', 数, 'away']。第154回）:
  //   遊びの 終わりに ちょうど 通信が 切れて いた 人も。とくに 物語の もちぬし（リーダー）は、しるしだけ 立って もう 2度と もらえなく なる
  get owed() {
    const w = this.world, l = this.everyone;
    const away = (partyOf(w, this.owner)?.members || []).map((id) => w.sessions.get(id)).filter((m) => m?.away && m.inWorld && m.map === this.init.map);
    for (const m of [this.owner, ...away]) if (m.char && !l.includes(m)) l.push(m);
    return l;
  }

  // 物語の ふつうの ごほうび（品・お金）を もらう 人: その 場の 人 ＋ しるしが 立つ もちぬし（ほかの 所に いる・もう 物語を 去った・3分 切れた。どこでも 1回だけ）
  //   run.paid … もちぬしへ 先に おすそわけした 品（story-c16b.js の share16）/ run.solo … 話しかけた 人 1人だけの 品
  gets(id = null) {
    const l = this.everyone, o = this.owner;
    if (!this.meta.story || this.solo || !o.char || l.includes(o)) return l;
    const i = this.paid?.indexOf(id) ?? -1;
    if (i >= 0) { this.paid.splice(i, 1); return l; }
    if (id && o.inWorld && !o.away) this.world.send(o, { t: 'toast', text: `${this.init.char.name}の所から、おすそわけ！\n${id === 'gold' ? 'ゴールド' : ITEMS[id]?.name || id}を手に入れた` });
    return [...l, o];
  }

  // 進める 人の へんじを 待って いる 人（つながって いる 人だけ）
  get awaited() { return (this.turn && this.world.sessions.get(this.turn)) || this.init; }
  get watchers() { return this.everyone.filter((m) => m !== this.awaited && m.runId === this.id && m.inWorld && !m.away); }

  // 待って いる 人を 自由に する
  //   まだ 見せる だけ … 台本ごと やめる（もどった 人は、話しかける・近づくと 頭から）
  //   しるし・ごほうび・戦い・移動が あった … 台本は 止めた まま。もどった 人は その 続きから（やり直すと ごほうびが 二重に なる・しるしだけ 立って 進めなく なる ため）
  letGo() {
    const s = this.init, freed = this.watchers;
    s.napping = !s.away;
    if (this.fresh) {
      s.sceneCut = true;
      this.freed = freed;
      this.abort(); // 知らせは finish で
      return;
    }
    // しるしが 立って、もう その 線・人からは 始められない（のこりは 終わりの 話 だけ）: 放すと 続きを 見る 方法が ないので、すぐ 引きつぐ
    if (!this.reopens()) {
      const m = [this.owner, ...freed].find((q) => freed.includes(q) && !q.hidden && this.handsOver(q));
      if (m && this.takeOver(m)) return;
    }
    this.paused = true;
    this.let.push(...freed);
    this.parts = this.parts.filter((m) => !freed.includes(m));
    for (const m of freed) {
      m.runId = null;
      if (m.busy === 'script') m.busy = null;
      this.world.send(m, { t: 'scriptEnd', runId: this.id, cut: true });
      this.freeNote(m);
    }
  }

  freeNote(m) {
    this.world.resync(m, { freed: true });
    this.world.send(m, { t: 'toast', ms: 7000, text: `${this.init.char.name}の${this.init.away ? '通信が切れました' : '画面が閉じています'}。\n${this.handsOver(m) ? '同じ所へ行くと、続きを見られます' : 'もどるまで、自由に歩けます'}` });
  }

  // 進める 人が もどった: 近くに いて、手の あいて いる 人は また いっしょに
  // 画面の 版・後で 見る 場面を 決める id（前からの 人・物から 新しい 章の 場面が 始まる 時は、その 場面の id。fn.sceneOf）
  get sceneId() { return this.meta.scene || this.meta.scriptId; }

  rejoin() {
    const w = this.world, s = this.init, back = [];
    this.paused = false;
    for (const m of this.let.splice(0)) {
      if (!w.sessions.has(m.id) || !m.inWorld || m.away || m.battleId || m.flying || m.map !== s.map || !s.partyId || m.partyId !== s.partyId || !askLetGo(w, m)) continue;
      m.busy = 'script';
      m.runId = this.id;
      this.parts.push(m);
      back.push(m);
      // この 段で うつった 所へ（歩いて いた 人も、もとの ならびに）
      const land = this.lastSteps.filter((st) => st[0] === 'teleport').pop(), mine = land?.[5].find((e) => e[0] === m.id);
      if (mine) w.placeSession(m, land[1], mine[1], mine[2], land[4], true);
    }
    return back;
  }

  // 後から 同じ 線を ふんだ 家族: とちゅうから いっしょに 見る・戦う（同じ 場面を 2つ 始めない）。もどり値 false … 今は 入れない
  join(s) {
    const w = this.world, i = this.init;
    if (this.aborted || this.gather || this.turn || s.busy || s.away || s.flying || s.battleId || !s.partyId || s.partyId !== i.partyId) return false;
    if (this.closed) return false; // 途中から 入れない 所（第6部の「声」。台本が run.closed を つけ外し する）
    if (s.map !== i.map && s.map !== this.from) return false; // ほかの 所で 始まった 場面へは 運ばない
    if (screenOld(s, this.sceneId) || screenOld(s, i.map)) return false;
    const ctx = [...w.battles.values()].find((c) => c.runId === this.id && !c.battle.over);
    if (ctx) {
      const f = ctx.sids.find((id) => w.sessions.get(id)?.busy === 'battle');
      if (!f || !joinBattle(w, s, f, { remote: remoteJoinable(ctx) }).ok) return false;
      s.runId = this.id; // 戦いの あとは、つづきも いっしょに
      this.parts.push(s);
      if (this.lastSteps) this.noteStage(this.lastSteps);
      this.lastSteps = null;
      this.sendStage(s);
      return true;
    }
    if (!this.waiting || !this.lastSteps) return false;
    s.busy = 'script';
    s.runId = this.id;
    this.parts.push(s);
    this.seat(s, i);
    this.sendLast(s);
    return true;
  }

  // 場面が 人を うつして いる 時: 今の 段の ならびへ（ならびに いない 人は、進めて いた 人〈i〉の となりへ）
  seat(m, i) {
    const w = this.world, land = this.lastSteps.filter((st) => st[0] === 'teleport'), last = land[land.length - 1];
    if (!last && m.map === i.map) return;
    let mine = last?.[5].find((e) => e[0] === m.id);
    if (!mine) {
      const map = MAPS[i.map], has = w.hasFlagFn(this.owner);
      const [x, y] = [[-1, 0], [1, 0], [0, 1], [0, 0]].map(([ox, oy]) => [i.x + ox, i.y + oy]).find(([a, b]) => !map || !isBlocked(map, Math.floor(a), Math.floor(b), has)) || [i.x, i.y];
      mine = [m.id, x, y];
      for (const st of land) { const e = st[5].find((q) => q[0] === i.id); st[5].push(st === last || !e ? [m.id, x, y, 0] : [m.id, e[1], e[2], 0]); } // 番号は 送る 時に（landStep）
    }
    w.placeSession(m, last ? last[1] : i.map, mine[1], mine[2], last ? last[4] : i.dir, true);
  }

  // 進める 人が いない 時、この 人が 線を ふめば 続きを 引きつげる 場面か（物語の もちぬし・分かれて 進めて よい 場面）
  handsOver(m) { return !!this.meta.restart && STORY_SCRIPTS.has(this.meta.scriptId) && this.init !== m && (this.owner === m || !!SCRIPTS[this.meta.scriptId]?.split); }

  // 今の しるしでも、同じ 線・人から また 始められるか
  reopens() {
    const id = this.meta.scriptId, has = this.world.hasFlagFn(this.owner);
    const on = [...new Set([this.init.map, this.from])].some((k) => [...(MAPS[k]?.triggers || []), ...(MAPS[k]?.npcs || []), ...(MAPS[k]?.actions || [])].some((t) => t.script === id && condOk(t.show, has)));
    return on && !!SCRIPTS[id]?.(scriptCtx(this.owner, this.owner, this.world))?.length;
  }

  // 進めて いた 人が 画面を 閉じて いる・切れて いる: s が 続きを 引きつぐ（ボスに 勝った 後なら 戦わない・しるしと ごほうびも 続きから 1回だけ）
  //   前の 人は「見て いる 人」に なる（もどれば そのまま 一緒に 見る・ごほうびも もらう）。もどり値 false … 引きつげない
  takeOver(s) {
    const w = this.world, old = this.init;
    if (this.aborted || !this.waiting || !this.lastSteps || (this.turn && this.turn !== old.id) || s === old || (s.busy && s.runId !== this.id) || s.busy === 'battle' || s.away || s.flying || s.battleId) return false;
    if (s.map !== old.map && s.map !== this.from) return false;
    if (screenOld(s, this.sceneId) || screenOld(s, old.map)) return false;
    if (this.lastSteps.some((st) => st[0] === 'ui')) return false; // 店などの 画面は、開いた 人の 物
    this.seat(s, old);
    s.busy = 'script';
    s.runId = this.id;
    const stay = old.inWorld && w.sessions.has(old.id) && old.partyId && old.partyId === s.partyId;
    if (!stay && old.runId === this.id) { old.runId = null; if (old.busy === 'script') old.busy = null; w.send(old, { t: 'scriptEnd', runId: this.id, cut: true }); }
    this.parts = [s, ...this.parts.filter((m) => m !== s && (stay || m !== old))];
    this.let = this.let.filter((m) => m !== s);
    this.goneMs = this.quietMs = 0;
    this.lost = false;
    this.init = s;
    if (this.turn) { this.turn = s.id; this.lastSteps = this.lastSteps.map((st) => (st[0] === 'nameLand' ? [st[0], st[1], { ...st[2], who: s.char.name }] : st)); }
    this.gather?.skip.delete(s.id);
    for (const m of this.rejoin()) this.sendLast(m);
    this.sendLast(s);
    return true;
  }

  // 進めて いた 手伝いの 人が、もどらない まま 抜けた: 物語の もちぬしが いる 間は、続きを のこして おく（やめると、ボスを もう一度 戦う ことに なる）
  keepFor() {
    const s = this.init, o = this.owner;
    if (o === s || !o.inWorld || !this.world.sessions.has(o.id) || this.fresh || this.aborted || !this.waiting || !this.handsOver(o) || !this.reopens()) return false;
    if (!this.paused) this.letGo();
    if (this.init !== s) return true; // 見て いた 家族が 引きついだ
    s.napping = false;
    this.parts = this.parts.filter((m) => m !== s);
    s.runId = null;
    return true;
  }

  // 「呼ぶ？」と 聞いて いる 間に 着いた 家族も、はじめから いっしょに（world/family-call.js）
  gatherNear() {
    const w = this.world, i = this.init;
    for (const id of partyOf(w, i)?.members || []) {
      const m = w.sessions.get(id);
      if (!m || this.parts.includes(m) || !m.inWorld || m.map !== i.map || m.battleId || m.flying || m.away || m.napping || (m === this.owner && m.hidden) || screenOld(m, this.sceneId) || !askLetGo(w, m)) continue;
      m.busy = 'script';
      m.runId = this.id;
      this.parts.push(m);
    }
  }

  // 送り終わった 段から、舞台の ようすを おぼえる
  noteStage(steps) {
    for (const st of steps) {
      if (st[0] === 'bgm') this.bgm = st;
      else if (st[0] === 'teleport') {
        if (st[1] !== this.stageMap) this.stage = this.stage.filter((q) => STAGE_STAYS.has(q[0]));
        this.stage = this.stage.filter((q) => q[0] !== 'look');
        this.stageMap = st[1];
      } else if (STAGE_SETS.has(st[0])) this.stage.push(st);
    }
  }

  sendStage(m, stage = this.stage) {
    const o = { t: 'script', runId: this.id, spectator: true, who: this.init.char.name, by: this.init.id };
    if (stage.length) this.world.send(m, { ...o, steps: stage, skip: true }); // skip … 動かさずに、すぐ おわりの 形に
    if (this.bgm) this.world.send(m, { ...o, steps: [this.bgm] });
  }

  sendLast(m, again = false) {
    // いまの 段の 中で べつの マップへ うつって いる: 前の マップの 役者は ならべない
    const moved = this.lastSteps.some((st) => st[0] === 'teleport' && st[1] !== this.stageMap);
    if (!again) this.sendStage(m, moved ? this.stage.filter((q) => STAGE_STAYS.has(q[0])) : this.stage);
    this.world.send(m, { t: 'script', runId: this.id, n: this.n, steps: fillHand19(this, m, this.lastSteps).map((st) => this.landStep(st, m)), spectator: this.watching(m), who: this.init.char.name, by: this.init.id, ...(again ? { again } : {}) });
  }

  // もう いちど 送る ['teleport']: いちの 番号を 今の 物に（古い 番号だと、そのあと 歩いても サーバーが うけつけない）
  landStep(st, m) {
    return st[0] !== 'teleport' ? st : [...st.slice(0, 5), st[5].map((e) => (e[0] === m.id ? [e[0], e[1], e[2], m.posSeq] : e))];
  }

  // パーティーの イベントは リーダー（さそった 人）の ものがたり（this.owner）。
  // さそわれて 来ている なかまの ものがたり（フラグ・目標・大事な物・ゲスト・いのりの場所）は かえない。
  // ごほうび（ゴールド・ふつうの 道具・たたかいの 経験値）は みんなで もらえる

  async start() {
    this.stageMap = this.init.map;
    for (const m of this.everyone) {
      askLetGo(this.world, m); // 前の「仲間に するか」の 窓を のこさない
      m.busy = 'script';
      m.runId = this.id;
    }
    this.world.runs.set(this.id, this);
    try {
      await this.runSteps(this.steps);
      await this.flush();
    } catch (e) {
      if (!this.aborted) console.error('script error', e);
    }
    // おわりの かたづけで エラーが おきても、うごけなく ならない ように する
    // （ここで エラーが 出ると、Promise の エラーで 家族サーバーが 止まる おそれが あった）
    try {
      this.finish();
    } catch (e) {
      console.error('script finish error', e);
      this.world.runs.delete(this.id);
      for (const m of this.parts) {
        if (m.runId !== this.id) continue;
        m.runId = null;
        if (m.busy === 'script') m.busy = null;
      }
    }
  }

  finish() {
    this.world.runs.delete(this.id);
    noteMissed(this);
    // 第44回: 台本が おわったら、進化を まっている 仲間が いないか 見る（world.js の tick。checkEvolve）
    if (!this.aborted) for (const m of this.everyone) m.evoCheck ||= true;
    // リーダーの ものがたりが すすんだら、なかまの 画面の 世界（人・橋 など）も あわせる
    const p = partyOf(this.world, this.owner);
    if (p && p.members.length > 1) this.world.sendParty(p);
    // 第5部: とちゅうで 切れて、しるしだけ 進んだ 時、残った リーダーの 目標も あわせる（切れた 人は 入り直した 時）
    if (this.aborted) for (const m of new Set([this.owner, ...this.everyone, ...this.let])) if (m.char && part5Stale(m.char)) { repairObjective(m.char); if (m.runId !== this.id) this.world.sendSelf(m); }
    // 人数を しぼって いる 間（run.parts を 入れかえる 所）に とちゅうから 来た 人も、かならず 放す
    for (const m of new Set([...this.everyone, ...this.world.sessions.values()])) {
      if (m.runId === this.id) {
        m.runId = null;
        if (m.busy === 'script') m.busy = null;
        this.world.send(m, { t: 'scriptEnd', runId: this.id, ...(this.aborted ? { cut: true } : {}) });
        this.world.sendSelf(m);
      }
    }
    for (const m of this.freed || []) if (this.world.sessions.has(m.id) && !m.busy) this.freeNote(m);
    if (this.freed && !this.init.away && this.world.sessions.has(this.init.id)) this.world.resync(this.init, { freed: true });
    // 手伝いの 人が リーダーの 世界を かえた（レバー など）: リーダーの 画面も あわせる
    if (this.owner !== this.init && !this.everyone.includes(this.owner) && this.world.sessions.has(this.owner.id)) this.world.sendSelf(this.owner);
    this.world.markDirty();
    // 台本の さいごに「つぎは この 場面へ」と 決めた 時（run.next）: 歩いて 始まる 時と 同じ 決まり（リーダー・家族を 呼ぶ・二重に 始めない）で 始める
    //   窓を 開けて いる 間に リーダーが 切れて、パーティーから いなく なった（3分）: 自分の 物語では 始めず、知らせる
    const i = this.init;
    if (this.next && !this.aborted && this.world.sessions.has(i.id) && i.inWorld && !i.busy && !i.away) {
      if ((this.world.hostOf?.(i) || i).charId !== this.owner.charId) this.world.send(i, { t: 'toast', text: `${this.owner.char.name}がもどるまで、少し待とう` });
      else runScript(this.world, i, this.next);
    }
  }

  abort() {
    this.aborted = true;
    if (this.waiting) {
      const w = this.waiting;
      this.waiting = null;
      w.resolve({ aborted: true });
    }
  }

  // うけとった へんじ
  //   n … 何番目の ところへの 返事か。古い 番号（回線が 遅くて、同じ 返事が 2回 とどいた など）では 進めない（つぎの「どうする？」に かってに 答えない）
  //   again … 画面からの 聞き直し（client/game.js の watchStuck）: 前の 返事で もう 進んで いたら、いまの ところを もう一度 送る
  ack(s, msg) {
    if (this.gather && this.waiting) { takeTogether(this, s, msg); return; }
    const mine = s.id === (this.turn || this.init.id); // turn … 今 答える 人（名前を つける 人。ふつうは 台本を 始めた 人）
    if (!mine && !(msg.again && s.runId === this.id)) return; // 番の かわった あとの 聞き直しには、見て いる 人として 答える
    if (msg.again && !this.waiting) {
      const ctx = s.battleId && this.world.battles.get(s.battleId);
      if (ctx && !ctx.battle.over) this.world.sendBattle(s, ctx, { runId: this.id, again: true });
      return;
    }
    if (!this.waiting) return;
    if (!mine || (msg.n !== undefined && msg.n !== this.n)) {
      if (msg.again && msg.n !== this.n) this.sendLast(s, true);
      return;
    }
    const back = s === this.init ? this.rejoin() : [];
    if (back.length) {
      this.noteStage(this.lastSteps); // いまの 段は 読み終わった
      this.lastSteps = null;
      for (const m of back) this.sendStage(m);
    }
    const w = this.waiting;
    this.waiting = null;
    w.resolve(msg);
  }

  // 第6部: 時間が すぎたら、決まった 物で 進む 選ぶ所（['choiceFree', 問い, [選ぶ物], [段], { def, ms }]）。選んで いた 窓は 閉じる
  autoPick() {
    const w = this.waiting, def = this.auto.def; this.waiting = this.auto = null;
    for (const m of this.everyone) this.world.send(m, { t: 'choiceClose', runId: this.id, n: this.n });
    w.resolve({ choice: def });
  }

  // 第150回: その 1歩だけ、ほかの 人（who）に 答えて もらう（名前を つける）。もどり値 … 答えの 文字（通信が 切れたら undefined）
  async askTurn(who, step) {
    const r0 = await this.flush();
    if (r0.aborted) { this.abort(); return undefined; }
    // 「だれが 付ける？」と 聞いて いる 間に、その 人が もう いなく なって いた（切れて 3分・終わった）: 答えは 来ないので 待たない
    if (who !== this.init && !(this.world.sessions.has(who.id) && who.inWorld)) return undefined;
    this.turn = who.id;
    this.batch.push(step);
    const r = await this.flush();
    this.answered = this.world.sessions.get(this.turn) || who; // 本当に 答えた 人（とちゅうで 引きついだ 時は、ちがう 人）
    this.turn = null;
    if (r.aborted) { this.abort(); return undefined; }
    return r.gone ? undefined : typeof r.choice === 'string' ? r.choice.slice(0, 64) : '';
  }

  // 答える はずの 人（始めた 人では ない）が いなく なった・通信が 切れた
  turnGone(s) {
    if (this.turn !== s.id || s.id === this.init.id || !this.waiting) return;
    const w = this.waiting;
    this.waiting = null;
    // ほかの 人の「待って いる」窓も とじる
    for (const m of this.everyone) this.world.send(m, { t: 'landClose', runId: this.id });
    w.resolve({ gone: true });
  }

  // その 人は 見て いる だけか
  watching(m) { return this.gather ? watchTogether(this, m) : m.id !== (this.turn || this.init.id); }

  flush() {
    if (!this.batch.length) return Promise.resolve({});
    // 第150回: 文の 中の '{n:beach}'（家族が つけた 名前）を 入れる（shared/land-names.js）
    const land = landOf(this.world);
    const steps = this.batch.map((st) => (st[0] === 'say' ? ['say', fillLand(st[1], land), fillLand(st[2], land)]
      : st[0] === 'choice' ? ['choice', fillLand(st[1], land), st[2]?.map((o) => fillLand(o, land)), ...st.slice(3)] : st[0] === 'chapter' ? ['chapter', ...st.slice(1).map((t) => fillLand(t, land))] : st));
    this.batch = [];
    if (this.lastSteps) this.noteStage(this.lastSteps);
    this.lastSteps = steps;
    this.n += 1;
    if (!this.asking && this.everyone.includes(this.owner)) this.ownerSaw = true;
    for (const m of this.everyone) { // 手の 当て読み・匂いは 人ごとの 字（world/hand19.js。印の 無い 文は そのまま）
      this.world.send(m, { t: 'script', runId: this.id, n: this.n, steps: fillHand19(this, m, steps), spectator: this.watching(m), who: this.init.char.name, by: this.init.id });
    }
    if (!this.world.sessions.has(this.init.id)) return Promise.resolve({ aborted: true });
    return new Promise((resolve) => { this.waiting = { resolve }; });
  }

  // つなぎなおした 人に、いま まっている ところを もういちど おくる
  resend(m) {
    if (!this.waiting || !this.lastSteps) return;
    if (m === this.init) for (const q of this.rejoin()) this.sendLast(q);
    this.sendLast(m);
  }

  // パーティーの いま（だいほんの 'call' から つかう。第3章の きずなの間）
  //  people: いっしょに いる 人（セッション）/ helpers: サポート・ゲスト・馬車の なかまの キャラ
  partyNow() {
    const w = this.world;
    const p = partyOf(w, this.init);
    const people = (p ? p.members : [this.init.id]).map((id) => w.sessions.get(id)).filter(Boolean);
    const helpers = p ? [...p.supports.map((x) => x.char), ...p.guests.map((g) => g.char), ...wagonChars(w, p)].filter(Boolean) : [];
    return { people, helpers };
  }

  say(text, who = null) {
    this.batch.push(['say', who, text]);
  }

  who() {
    return this.everyone.length > 1 ? `${this.init.char.name}たち` : this.init.char.name;
  }

  async runSteps(steps) {
    const w = this.world;
    for (const step of steps) {
      if (this.aborted) return;
      const [op, ...a] = step;
      if (!SHOW_ONLY.has(op)) this.progressed = true;
      const all = this.everyone;
      switch (op) {
        case 'if': {
          const ok = a[0](scriptCtx(this.init, this.owner, w), this);
          await this.runSteps(ok ? a[1] || [] : a[2] || []);
          break;
        }
        case 'choice': {
          // a[3] … えらぶ 物ごとの せつめい（なくても よい。第65回 お仕事いらい板: カーソルを 合わせた はり紙の 職業・ごほうび）
          // a[4] … 第76回: お仕事いらい板の はり紙（大きな まどで 見せる 中み。sidequests-family.js の boardPaper）
          if (a[4] && typeof a[4] === 'object') this.batch.push(['choice', a[0], a[1], Array.isArray(a[3]) ? a[3] : null, a[4]]);
          else this.batch.push(Array.isArray(a[3]) ? ['choice', a[0], a[1], a[3]] : ['choice', a[0], a[1]]);
          const r = await this.flush();
          if (r.aborted) return this.abort();
          const idx = Math.max(0, Math.min(a[1].length - 1, Number(r.choice) || 0));
          await this.runSteps(a[2][idx] || []);
          break;
        }
        case 'choiceFree': {
          const r0 = await this.flush(); // ここまでの 文を 読み終わってから 数える
          if (r0.aborted) return this.abort();
          this.batch.push(['choice', a[0], a[1]]);
          this.auto = { def: a[3]?.def || 0, left: a[3]?.ms || 45000 };
          const r = await this.flush();
          this.auto = null;
          if (r.aborted) return this.abort();
          await this.runSteps(a[2][Math.max(0, Math.min(a[1].length - 1, Number(r.choice) || 0))] || []);
          break;
        }
        case 'askText': {
          // 第120回 A班: 文字を 入れて もらう（第4部 第1章 第1幕の 船の 名前）。a[0] … 見出し・a[1] … { max, placeholder }。
          //   答えは this.lastText（文字で ない 答え・やめた 時は ''。中みの きまりは 使う 台本の 方で 見る）
          this.batch.push(['askText', String(a[0] || ''), { max: Math.max(1, Math.min(20, Number(a[1]?.max) || 8)), placeholder: String(a[1]?.placeholder || '') }]);
          const r = await this.flush();
          if (r.aborted) return this.abort();
          this.lastText = typeof r.choice === 'string' ? r.choice.slice(0, 64) : '';
          break;
        }
        // 第150回: 名前をつける（['nameLand', かぎ, { skip, rename }]。world/land.js）
        case 'nameLand':
          if (!(await nameLandStep(this, a[0], a[1] || {}))) return;
          break;
        // 第159回: みんなで 答える（['together', { kind: 'shout', label }] など。world/together.js）
        case 'together':
          if (!(await together(this, a[0]))) return;
          break;
        case 'fuuraFly': // 第6部: フウラと 飛ぶ（終わるまで 待つ。world/fuura-fly.js）
          if (!(await fuuraFly(this, a[0]))) return;
          break;
        case 'flag':
          setStoryFlag(this.owner.char, a[0]);
          break;
        case 'unflag':
          // フラグを もどす（しかけの やりなおし など。ものがたりの すすみぐあいの フラグには つかわない）
          delete this.owner.char.flags[a[0]];
          break;
        case 'toggle': {
          // レバー: フラグを 入れかえる。かわった マスに 立っている 人は となりへ よける（world/hazards.js）
          const c = this.owner.char;
          if (c.flags[a[0]]) delete c.flags[a[0]];
          else c.flags[a[0]] = true;
          unstickAll(w, this.owner);
          break;
        }
        case 'sync': {
          // ここまでの えんしゅつを 見せてから、フラグの かわった 世界（とびら・橋）を 画面に 出す
          const r = await this.flush();
          if (r.aborted) return this.abort();
          for (const m of this.everyone) w.sendSelf(m);
          if (!this.everyone.includes(this.owner)) w.sendSelf(this.owner);
          const p = partyOf(w, this.owner);
          if (p && p.members.length > 1) w.sendParty(p);
          break;
        }
        case 'questBase': {
          const c = this.owner.char;
          c.quests = c.quests || {};
          c.quests[a[0]] = c.kills?.[a[1]] || 0;
          break;
        }
        case 'item': {
          const [id, n = 1, to] = a;
          // 大事な物は ものがたりの もちぬし（リーダー）だけ（なかまの ものがたりは かえない）
          const key = ITEMS[id]?.type === 'key';
          if (key) addItem(this.owner.char, id, n);
          else for (const m of to === 'away' ? this.owed : this.gets(id)) addItem(m.char, id, n);
          const name = ITEMS[id]?.name || id;
          this.batch.push(['sfx', key ? 'key' : 'item']);
          this.say(`${key ? this.owner.char.name : this.who()}は${name}${n > 1 ? `を${n}個` : 'を'}手に入れた！`);
          break;
        }
        case 'takeItem': {
          // 大事な物は もちぬしから、ふつうの 道具は 話しかけた 人から
          const [id, n = 1] = a;
          if (ITEMS[id]?.type === 'key') this.owner.char.keyItems = this.owner.char.keyItems.filter((k) => k !== id);
          else removeItem(this.init.char, id, n);
          break;
        }
        case 'gold':
          for (const m of a[1] === 'away' ? this.owed : this.gets('gold')) m.char.gold += a[0];
          this.batch.push(['sfx', 'item']);
          this.say(`${this.who()}は${a[0]}ゴールドを手に入れた！`);
          break;
        // お礼を しるしと 同じ 段で わたす（give）→ 「手に入れた！」の 文は 言葉の あとで 出す（got）。間で 切れても なくならない
        //   a … ['gold', 2000], ['item', 'seed_hp', 1]（大事な物は 使わない）
        case 'give':
          for (const m of all) for (const [k, v, n = 1] of a) k === 'gold' ? (m.char.gold += v) : addItem(m.char, v, n);
          break;
        case 'got':
          for (const [k, v, n = 1] of a) {
            this.batch.push(['sfx', 'item']);
            this.say(`${this.who()}は${k === 'gold' ? `${v}ゴールドを` : `${ITEMS[v]?.name || v}${n > 1 ? `を${n}個` : 'を'}`}手に入れた！`);
          }
          break;
        case 'objective': {
          this.owner.char.objective = a[0];
          this.batch.push(['objective', a[0]]);
          // なかまの 画面にも リーダーの 目標を 出す
          const p = partyOf(w, this.owner);
          if (p && p.members.length > 1) w.sendParty(p);
          break;
        }
        case 'heal': {
          // ['heal', { mp: 0.3 }] … HPは ぜんぶ、MPは さいだいの 3わり だけ ふえる（大臣ザイードの あとの 月の光）
          const [opt] = a;
          const heal = (ch) => {
            const mp = ch.mp;
            fullHeal(ch);
            if (opt?.mp !== undefined && Number.isFinite(mp)) ch.mp = Math.min(ch.mp, mp + Math.round(ch.mp * opt.mp));
          };
          for (const m of all) heal(m.char);
          const p = partyOf(w, this.init);
          for (const sup of p?.supports || []) heal(sup.char);
          for (const g of p?.guests || []) heal(g.char);
          for (const ch of wagonChars(w, p)) heal(ch);
          for (const m of all) w.sendSelf(m);
          if (p) w.sendParty(p);
          break;
        }
        case 'inn': {
          // ['inn', ねだん, 宿屋の人, 'morning'|'night'|'noon']（ねだん 0 は 家の ベッド。宿屋は ふつう 朝まで。昼までは 王都サファラの 宿屋）
          const price = a[0] || 0;
          const keeper = a[1] || null;
          const until = a[2] || (price ? 'morning' : null);
          const c = this.init.char;
          if (c.gold < price) {
            this.say('おや？ゴールドが足りないようですね。', keeper);
            break;
          }
          c.gold -= price;
          for (const m of all) fullHeal(m.char);
          const p = partyOf(w, this.init);
          for (const sup of p?.supports || []) fullHeal(sup.char);
          for (const g of p?.guests || []) fullHeal(g.char);
          for (const ch of wagonChars(w, p)) fullHeal(ch);
          if (price) this.say('では、ごゆっくりお休みください。', keeper);
          this.batch.push(['fade', 'out'], ['bgm', 'inn'], ['wait', 2200]);
          // 時間を すすめる（パーティーの 時計。さそわれて 手伝っている 人は かえない）
          if (until && this.owner === this.init) this.batch.push(['clock', advanceClock(w, this.init, until)]);
          this.batch.push(['bgm', 'resume'], ['fade', 'in']);
          if (price && until === 'night') {
            this.say('こんばんは。\nよくお休みになれましたか？', keeper);
            this.say('HPとMPがすっかり回復した！');
            this.say('外はもう夜です。夜は魔物が強くなりますから、お気を付けて。', keeper);
          } else if (price && until === 'noon') {
            this.say('おはようございます…と言っても、\nもうすぐお昼ですよ。ずいぶん、よくおねむりでしたね。', keeper);
            this.say('HPとMPがすっかり回復した！');
            this.say('日が高くなってきました。では、いってらっしゃいませ。', keeper);
          } else if (price) {
            this.say('おはようございます。\nゆうべは、よくねむれましたか？', keeper);
            this.say('HPとMPがすっかり回復した！');
            this.say('では、いってらっしゃいませ。', keeper);
          } else {
            this.say('{name}はぐっすりねむった。');
            this.say('HPとMPがすっかり回復した！');
          }
          for (const m of all) w.sendSelf(m);
          if (p) w.sendParty(p);
          // 宿屋で ねたら すぐ セーブ（ドラクエと おなじ 安心感）
          w.markDirty();
          w.saveNow({ urgent: true });
          break;
        }
        case 'guest': case 'unguest': {
          // ゲストは セーブデータに のこす（アプリを おとしても いなくならない）。リーダーだけ
          // ['guest', id] くわわる / ['guest', null] みんな はなれる / ['unguest', id] その 人だけ はなれる
          const gc = this.owner.char;
          ensureCompanions(gc);
          const before = gc.guests.slice();
          if (op === 'guest' && a[0]) {
            if (!gc.guests.includes(a[0])) gc.guests.push(a[0]);
          } else if (op === 'unguest') gc.guests = gc.guests.filter((g) => g !== a[0]);
          else gc.guests = [];
          const left = before.filter((g) => !gc.guests.includes(g));
          if (left.length) {
            this.batch.push(['sfx', 'leave']);
            this.say(`${left.map((g) => GUESTS[g]?.name || g).join('と')}はパーティーからはなれた。`);
          }
          const p = partyOf(w, this.owner);
          if (p) {
            syncParty(w, p);
            w.sendParty(p);
          }
          w.markDirty();
          break;
        }
        case 'recruit': {
          // ものがたりで なかまに なる（パーティーが いっぱいなら 酒場で まつ）。リーダーだけ
          const r = recruitNpc(w, this.owner, a[0], { force: true });
          if (r.ok) {
            this.batch.push(['sfx', 'join']);
            this.say(r.joined ? `${r.name}が仲間に加わった！${r.where === 'wagon' ? `\n${r.name}は馬車に乗り込んだ。` : ''}` : `${r.name}が仲間になった！\n（今はルミナの町の酒場で待っている）`);
          }
          break;
        }
        case 'wagon': {
          // 馬車を もらう（話しかけた 人の もの。data/wagon.js）
          grantWagon(this.init.char);
          const p = partyOf(w, this.init);
          if (p) w.sendParty(p);
          w.sendSelf(this.init);
          w.markDirty();
          break;
        }
        case 'befriend': {
          // たおした まものが なかまに なる（a[1]: 酒場へ もどる なかま / false: ことわった）
          const s = this.init;
          const off = s.befriendOffer;
          if (!off || off.id !== a[0]) break;
          s.befriendOffer = null;
          // まっていた 魔物（家族と 一緒に 戦った）は、えらび おわったので けす（world/recruit-share.js）
          if (off.wait) dropBefriendWait(s.char, off.wait);
          if (a[1] === false) break;
          // 仲間が いっぱいの ときは a[2] の 仲間と さよならしてから（world/farewell.js）
          if (a[2]) this.say(sayFarewell(w, s, a[2]));
          // a[3] の 魔物を あずかり所へ 送ってから（world/storage.js。第43回 C）
          if (a[3]) this.say(storeText(depositMonster(w, s, a[3])));
          // たたかいで なかまに なった まものは いつも レベル1（party.js の befriendLevel）
          const r = addMonsterCompanion(w, s, off.species, befriendLevel(), off.wait ? '__tavern' : a[1]);
          if (!r.ok) {
            this.say(r.reason);
            break;
          }
          this.batch.push(['sfx', 'join']);
          if (r.where === 'wagon') {
            // パーティーが いっぱいで 馬車が あいていた（洞窟の 中では 馬車は 入り口で 待っている）
            this.say(wagonHere(s.map) ? `${r.name}が仲間に加わった！\n${r.name}は馬車に乗り込んだ！` : `${r.name}が仲間に加わった！\n${r.name}は入り口で待つ馬車へ向かった！`);
          } else if (r.joined) this.say(`${r.name}が仲間に加わった！`);
          else this.say(`${r.name}が仲間になった！\n${r.name}はルミナの町の酒場で待っている。`);
          if (r.benchedName) this.say(`${r.benchedName}は酒場へもどった。${r.stowed?.length ? '\n（装備は袋にしまった）' : ''}`);
          if (!off.wait) this.say(`（名前は酒場で変えられるよ）`);
          tellBefriended(w, s, `${MONSTERS[off.species].name}を`); // 一緒に いる 家族へ 短い 知らせ
          w.sendSelf(s);
          break;
        }
        case 'evolve': case 'evolveStop': {
          // 第44回: 魔物の 進化（['evolve', 仲間の key, 進化した すがた] … みまもる / ['evolveStop', key] … とめる。world/evolve.js）
          for (const st of evolveScriptStep(w, this.init, op, a[0], a[1])) this.batch.push(st);
          break;
        }
        case 'befriendFull': case 'breedOpen': {
          // 第43回 C: 仲間が いっぱいの 時（world/farewell.js の befriendFullSteps）
          //   ['befriendFull', id] … えらぶ文に もどる / ['breedOpen', id] … 酒場の 配合の 画面を「あける モード」で 開く
          //   配合が すんで 1つ あいたら、まっていた 魔物が 仲間に なる。とじたら（やめたら）えらぶ文に もどる
          //   この 台本は なつかれた 人だけ（world.js の offerBefriend の runSteps）なので、家族の ほかの 人には 画面は 出ない
          const s = this.init;
          const off = s.befriendOffer;
          if (!off || off.id !== a[0]) break;
          const name = MONSTERS[off.species]?.name || '';
          let bred = false;
          if (op === 'breedOpen' && rosterIsFull(s.char)) {
            const before = s.char.companions.length + ensureStorage(s.char).storage.length;
            const r = await this.flush();
            if (r.aborted) return this.abort();
            this.batch.push(['ui', 'tavern', { ...tavernInfo(w, s), makeRoom: { name } }]);
            const r2 = await this.flush();
            if (r2.aborted) return this.abort();
            if (s.befriendOffer !== off) break;
            bred = s.char.companions.length + ensureStorage(s.char).storage.length < before;
          }
          if (!rosterIsFull(s.char)) {
            await this.runSteps([['befriend', off.id, null]]);
            break;
          }
          // あずかり中の 2ひきで 配合した 時は、仲間は あかない
          if (bred) this.say('預かり中の魔物どうしの配合では、仲間はあかない…');
          await this.runSteps(befriendFullSteps(s.char, off.id, name, true));
          break;
        }
        case 'battle': {
          const r = await this.flush();
          if (r.aborted) return this.abort();
          const res = await startFixedBattle(w, this.init, this.everyone, a[0]);
          // 職業クエスト 2.0: 戦いの けっか（負けても よい 戦いの あとで 勝ち・負けを 見る。data/job-quests-scripts.js）
          this.lastBattle = res;
          // 負けても よい 戦い（loseOk）は 負けても 物語が つづく
          if (res !== 'win' && !(res === 'lose' && FIXED_ENCOUNTERS[a[0]]?.loseOk)) return this.abort();
          break;
        }
        case 'call':
          // ほかの しくみの しょり（宝の地図など）。a[0](run) を まつ
          await a[0](this);
          break;
        case 'teleport': {
          const [map, x, y, dir] = a;
          // 画面の 版が 古い 人は、知らない 章の 地図へ 入れない（shared/screen-maps.js）。進める 人なら 台本ごと やめる・家族なら その 人だけ のこる
          if (screenOld(this.init, map)) {
            tellScreenOld(w, this.init);
            this.batch = [['fade', 'in']]; // まだ 送って いない 文・暗転は 見せない
            return this.abort();
          }
          for (const m of all.filter((q) => q.map !== map && screenOld(q, map))) {
            all.splice(all.indexOf(m), 1);
            this.parts = this.parts.filter((q) => q !== m);
            m.runId = null;
            if (m.busy === 'script') m.busy = null;
            tellScreenOld(w, m);
            w.send(m, { t: 'scriptEnd', runId: this.id, cut: true });
            w.sendSelf(m);
          }
          const offs = [[0, 0], [-1, 0], [1, 0], [0, 1], [-1, 1], [1, 1]];
          const dest = MAPS[map];
          const has = w.hasFlagFn(this.owner);
          // かべの 中には おかない（ふさがって いたら まん中に）
          const pos = all.map((m, i) => {
            const [ox, oy] = offs[i % offs.length];
            return !dest || isBlocked(dest, Math.floor(x + ox), Math.floor(y + oy), has) ? [x, y] : [x + ox, y + oy];
          });
          const from = { map: this.init.map, x: this.init.x, y: this.init.y };
          all.forEach((m, i) => w.placeSession(m, map, pos[i][0], pos[i][1], dir || m.dir, false));
          // 「ついていく」なかまも いっしょに（トロッコ・船 など。だいほんに 入っていない 人）
          if (all.includes(this.init) && !this.meta.again) w.warpFollowers(this.init, from.map, from.x, from.y, { map, x, y, dir: dir || 'down' });
          // それぞれの いちを つたえる
          this.batch.push(['teleport', map, x, y, dir || 'down', all.map((m, i) => [m.id, pos[i][0], pos[i][1], m.posSeq])]);
          break;
        }
        case 'spawn': {
          const [map, x, y] = a;
          this.owner.char.spawn = { map, x, y, ...(MAPS[map]?.layoutVer ? { lv: MAPS[map].layoutVer } : {}) };
          clearWake(this.owner.char);
          break;
        }
        case 'curse': {
          // のろいの宝（第4章の 王家のピラミッド）: いっしょに いる みんなに のろい。ピラミッドの 外に 出ると とける（world/pyramid.js）
          for (const m of all) {
            if (a[0]) m.char.pyrCurse = true;
            else delete m.char.pyrCurse;
          }
          break;
        }
        // 第43回 C: 魔物あずかり所（world/storage.js）
        case 'storage':
        case 'shop': case 'jobChange': case 'tavern': case 'board': case 'starTrade': case 'church': case 'bank': case 'forge': case 'casino': case 'medalKing': case 'salon': case 'vehicles': {
          const r = await this.flush();
          if (r.aborted) return this.abort();
          const ui = openService(w, this.init, op, a[0]);
          if (!ui) break;
          if (op === 'shop' && a[1]) Object.assign(ui, a[1]); // { box: true } … 店の 人が いない 箱の 店（client/ui/shop.js）
          this.batch.push(['ui', op, ui]);
          const r2 = await this.flush();
          if (r2.aborted) return this.abort();
          break;
        }
        // 第147回: わが家の一品を 決める（いっしょに いる 家族 ひとりずつの 画面。答えは world/dish.js の dishMessage）
        case 'dish':
          //   ['dish', 'new'] … まだ 決めて いない 人だけ（切れて やり直した 時に、決めた 人へ もう一度 聞かない）
          for (const m of this.everyone) m.dishAsk = true;
          this.batch.push(a[0] === 'new' ? ['dish', 'new'] : ['dish']);
          break;
        case 'te19': giveTe19(this.world, this.everyone); this.batch.push(['te19']); break; // 第6部 第2章 第2幕: 手の 覚え書き（いっしょに いる 家族 ひとりずつの 画面）
        // 第150回: つけた 名前の 大きな 立て札（['landShown', かぎ, 名前, つけた 人]。client/ui/name-land.js）
        case 'landShown':
        case 'names17': // 第159回: 星の 間の 名前（client/render/c17d-names.js）
        case 'say':
        case 'fade': case 'flash': case 'shake': case 'night': case 'bgm': case 'sfx': case 'wait':
        case 'actor': case 'move': case 'face': case 'remove': case 'chapter': case 'guestHide': case 'followSeats': case 'chestOpen': case 'hideNpc': case 'showMon': case 'crest':
        // 第3章: トロッコに のる・自分を かくす・天気・大きな 役者
        case 'ride': case 'hideMe': case 'weather':
        // 第5章 Step 9: エンディングの ふりかえり（スタッフロールふう。client/ui/script.js の roll）
        case 'roll':
        // カメラを その 場所へ（['look', x, y]）・自分に もどす（['look']）
        case 'look':
        // 芸の 舞台: 客席の 関係の ない 人・ついて 来る 仲間を かくす（['stage', x0, y0, x1, y1, のこす NPC の id の はじめ]・['stage'] で もどす。client/field.js の stageView）
        case 'stage':
        // 第6章: 時の砂時計の 砂の うず（client/time-shift.js）
        case 'timeShift':
        // 第117回 T班: 魔物の 卵の 絵（['showEgg', 卵]。卵が かえる 所。world/eggs.js・client/ui/eggs.js）
        //   （第89回の 'tmAsk'〈宝の地図が いっぱいの 時に えらぶ〉は 第117回で なくした）
        case 'showEgg':
        // 第139回 M1: 魔物の こまかい 絵を 先に かいて おく（['monReady', しゅぞく, 待つ ms]。world/evolve.js・client/ui/script.js）
        case 'monReady':
        // 第159回: 空の 大きな 名前 ['skyName', 名前, つけた 人]・題の 字が かわる ['title17', { … }]（client/ui/title17.js）
        case 'skyName': case 'title17':
        // 第6部: 画面 いっぱいの 絵 ['pic18', 絵, { … }]・うすい 遠くの 声 ['voice18', 文]（client/ui/pic18.js）
        case 'pic18': case 'voice18':
        // 第94回 A班: 見はらし台で 画面を 広く 引く（['c10Wide', true/false]。client/c10a-view.js）
        case 'c10Wide':
          this.batch.push(step);
          break;
        default:
          console.warn('unknown step', op);
      }
    }
  }
}

// NPCや ばしょから だいほんを はじめる
// ストーリーを いっしょに すすめられる くらい 近いか
const STORY_NEAR = 16;

export function runScript(world, s, scriptId, opts = {}) {
  const fn = SCRIPTS[scriptId];
  if (!fn) return false;
  // 第140回 A班: fn.storyIf … その 時だけ みんなで 見る 場面（ふだんは ふつうの 町の 人。第4部 第3章 第1幕の おみやげの お願い）
  const story = STORY_SCRIPTS.has(scriptId) || opts.story || !!fn.storyIf?.(scriptCtx(s, world.hostOf?.(s) || s, world));
  const p = story ? partyOf(world, s) : null;
  // パーティーでは、リーダー（さそった 人）の ストーリーを みんなで すすめる
  let init = s;
  let splitOwner = null;
  if (p && p.leader !== s.id) {
    const leader = world.sessions.get(p.leader);
    if (leader?.inWorld) {
      // fn.sameMap … 同じ マップなら 遠くても（第4章の 砂の古城の 2つの 石の 板。家族が はなれた 板を べつべつに ふむ）
      const split = fn.split || fn.splitIf?.(scriptCtx(s, leader, world));
      const near = leader.map === s.map && !(split && fn.sees && ownerGone(world, leader)) && !leader.away && !leader.napping && (fn.sameMap || Math.hypot(leader.x - s.x, leader.y - s.y) <= STORY_NEAR) && askLetGo(world, leader);
      // 第120回 A班: fn.split … 家族が 分かれて 同時に 進めて よい 場面（第4部 第1章 第1幕の 材料 集め）。
      //   リーダーが そばに いなくても、その 場に いる 人で 見て 戦う。物語の フラグは リーダーの もの（owner）
      // 第146回: fn.splitIf … その 時だけ（50年前と 今の 行き来。後から 来た 人・残った 人が、リーダーの いる 方へ 自分で 行ける）
      if (!near && split) splitOwner = leader;
      else if (!near) {
        const now = world.now();
        if (!(s.storyHintAt > now - 8000)) {
          s.storyHintAt = now;
          // リーダーが ボス・物語の たたかいの 中なら、そばへ 行けば とちゅうから 入れる（battles.js の joinBattle）
          const fighting = leader.busy === 'battle' && leader.map === s.map && world.battles.get(leader.battleId)?.opts.fixed;
          world.send(s, { t: 'toast', text: fighting ? `${leader.char.name}が戦っている！そばへ行くと、戦いに入れるよ` : `ストーリーは、リーダーの${leader.char.name}と一緒に進めよう` });
        }
        return false;
      } else init = leader;
    }
  }
  // さそわれて 手伝っている 人が 町の 人に 話しかけた ときも、リーダーの 世界（ものがたり）で
  const owner = story ? (splitOwner || init) : (world.hostOf?.(init) || init);
  // 同じ 物語（owner）の 同じ 場面が もう 動いて いる: 二重に 始めない（二重に すると、ボスも ごほうびも 2回分に なる）
  //   「呼ぶ？」と 聞いて いる 間・戦って いる 間も 動いて いる と 数える。ちがう 場面は、今までどおり 同時に 進めて よい（fn.split）
  for (const r of world.runs.values()) {
    if (r.owner !== owner || r.meta.scriptId !== scriptId || (!story && !r.paused)) continue;
    // 始めた 人が いなくて（切れた・長く 画面を 閉じて いる）、まだ 何も 起きて いない・ほかに 見て いる 人も いない: その 台本は やめて、今 来た 人が 始める
    if ((r.init.away || r.lost) && r.fresh && !r.watchers.length) { r.abort(); continue; }
    // もう 何か 起きて いる: 続きを 引きつぐ。引きつげない 所は、頭から（しるしの 立った 所までは くり返さない）
    if (story && (r.paused || r.lost)) {
      if (r.takeOver(s)) return true;
      if (!r.watchers.length && r.waiting && !screenOld(init, r.sceneId)) { r.abort(); continue; }
    }
    if (!r.paused && r.join(s)) return true;
    const now = world.now();
    if (!(s.storyHintAt > now - 8000)) {
      s.storyHintAt = now;
      world.send(s, { t: 'toast', text: r.paused || r.init.away ? `${r.init.char.name}がもどったら、一緒に続きを見よう` : `${r.init.char.name}が、もう始めているよ。\n終わるまで、少し待とう` });
    }
    return false;
  }
  // 画面の 版が 古い 人: 新しい 章の 場面は 始めない（知らない 絵・しかけで 画面が 固まる。shared/screen-maps.js）
  const scene = fn.sceneOf?.(scriptCtx(init, owner, world)) || null, sceneId = scene || scriptId;
  if (screenOld(init, sceneId)) {
    tellScreenOld(world, init);
    if (init !== s) (screenOld(s, sceneId) ? tellScreenOld(world, s) : tellTheirScreenOld(world, s, init)); // 自分の 画面は 新しい 人には、だれの 画面かを
    return false;
  }
  if (splitOwner && fn.sees && !ownerGate(world, s, scriptId, fn, splitOwner)) return false;
  const steps = fn(scriptCtx(init, owner, world));
  if (!steps || !steps.length) {
    if (story && fn.held?.(world, owner) && !(s.storyHintAt > world.now() - 8000)) { s.storyHintAt = world.now(); world.send(s, { t: 'toast', text: '家族が来るまで、少し待とう' }); }
    return false;
  }
  const participants = [init];
  if (init !== s && !s.busy) participants.push(s);
  if (story) {
    for (const sid of p?.members || []) {
      const m = world.sessions.get(sid);
      if (m && !participants.includes(m) && m.inWorld && m.map === init.map && !m.away && !m.napping && !(m === splitOwner && fn.sees && ownerGone(world, m)) && askLetGo(world, m)) participants.push(m);
    }
  }
  for (const m of participants.filter((q) => screenOld(q, sceneId))) {
    participants.splice(participants.indexOf(m), 1);
    tellScreenOld(world, m);
  }
  const run = new ScriptRun(world, init, participants, steps, { scriptId, scene, owner, story, restart: true });
  run.start();
  return true;
}

// 第44回: 進化を まっている 仲間が いれば「…おや？」の 台本を その 人だけに 出す（world.js の tick から。ひまな ときだけ）
//   afterBattle … 戦いの あと（第139回 M1: レベルが 上限の 仲間も、1回の 遊びで 1回だけ たずねる）
export function checkEvolve(world, s, afterBattle = false) {
  if (!s || !world.sessions.has(s.id) || !s.inWorld || s.busy || s.away) return false;
  const e = pendingEvolve(s.char) || (afterBattle ? capEvolve(s.char, s.evoAsked ||= new Set()) : null);
  if (!e) return false;
  runSteps(world, s, evolveAskSteps(e));
  return true;
}

export function runSteps(world, s, steps) {
  const run = new ScriptRun(world, s, [s], steps, {});
  run.start();
  return run;
}
