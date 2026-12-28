// より道 2.0「攻めの クエスト」の 世界の しくみ（表と きまりは data/quests-v2.js・だいほんは data/quests-v2-scripts.js）
//
// A 出会い（qvMove … world.js の onMove から）
//   ・町（PLACES・SEA_PLACES・千年前の PAST_PLACES の わく）に 入ったら、その 町の 出会いを 1つだけ ためす
//   ・条件が そろって いれば、向こうから 人が 来て 場面（meetSteps）。パーティーの 人は いっしょに 見る
//   ・出さない 時: 戦いの すぐ あと（むてき の 間・けっかを 読んで いる 間）・物語の 場面の とちゅう・家族の だれかが 場面や 戦いの 中
//     （その 間は「入った」しるしを のこして、おちついたら 出す。町を 出たら わすれる）
//   ・家族で 遊ぶ 時は リーダーが 入った 時だけ（リーダーの フラグで 進む）
//   ・「あとで」の あとは、その 町に QV_SNOOZE 回 入るまで 自分からは 来ない（家の 中・洞窟から もどるのは 数えない）
// B 手配の 魔物（qvTick … world.js の tick。qvSyms … 見せる 人を しぼる。qvTouch … ふれた）
//   ・受けて いる 人（の リーダーの フラグ）が その マップに いる 間だけ、その 魔物が 1体 出る（夜だけの 魔物は 夜の 人が いる 時だけ）
//   ・ふつうの 魔物の しくみ（mapState の symbols）に 入れる。id は 'qw1' など。光と 大きさは 画面の しるし（w … 光の 色）
//   ・ふれると パーティーの みんなで 戦う（にげられる）。勝つと ごほうび・まれに 仲間（めずらしい 色）
//   ・強さの 段（H 係）: 受けた 段の 魔物と 戦う（data/quests-v2-scripts.js の wantedFight）。はじめて クリアした 段の ごほうび（tierFriend … 伝説・幻の 仲間）
// C 先回り（data/quests-v2.js の applyPrep … world/battles.js の startFixedBattle から）
import { MAPS, isBlocked, PLACES, SEA_PLACES } from '../maps/index.js';
import { PAST_PLACES } from '../data/past-places.js';
import { MONSTERS } from '../data/monsters.js';
import { MONSTER_FRIENDS } from '../data/companions.js';
import { EGG_RARITIES, eggName, eggRarLabel } from '../data/eggs.js';
import { hasKeyItem, itemCount, computeStats } from '../stats.js';
import {
  QV_MEET, QV_NEVER, QV_WANTED, QV_MEET_BY_ID, QV_WANTED_BY_ID, QV_WANTED_BY_SYM, QV_BEFRIEND, meetReady, racesOf, qvFlag, qvKey, qvSnooze, setQv,
  wantedLive, wantedSymId, tierNow, tierCleared, tierBeaten, tierWin, wantedTierReward, QV_TIERS,
} from '../data/quests-v2.js';
import { QV_HOOKS, meetSteps, wantedRewardSteps, befriendSteps } from '../data/quests-v2-scripts.js';
import { ScriptRun, runScript } from './scripts.js';
import { partyOf, companionOf, ensureStorage } from './party.js';
import { askLetGo } from './recruit-share.js';
import { isNightFor } from './clock.js';
import { mapState } from './monsters.js';
import { grantEgg } from './eggs.js';
import { grantPrizeMonster } from './prizes-r50.js';
import { colorMon } from '../data/variants.js';
import { questMarks } from '../data/quest-targets.js';
import { PART4_C14D_OPEN, C14D } from '../maps/c14d-flags.js';
import { C14D_NOW, C14D_MARK } from '../maps/c14d-names.js';

// ───────────── 町の わく ─────────────
const inRect = (x, y, [rx, ry, rw, rh]) => x >= rx && y >= ry && x < rx + rw && y < ry + rh;
let placeIndex = null;
function placesOn(mapId) {
  if (!placeIndex) {
    placeIndex = new Map();
    const add = (map, id, rect) => {
      if (!placeIndex.has(map)) placeIndex.set(map, []);
      placeIndex.get(map).push({ id, rect });
    };
    for (const [id, p] of Object.entries(PLACES)) add('overworld', id, [p.x, p.y, p.w, p.h]);
    for (const [id, p] of Object.entries(SEA_PLACES)) if (p.rect) add(p.map, id, p.rect);
    for (const [id, p] of Object.entries(PAST_PLACES)) if (p.rect) add(p.map, id, p.rect);
    // 第142回 Q: 洞窟・森の わく（data/quests-b.js の rect）
    for (const q of QV_MEET) if (q.rect) add(q.map, q.place, q.rect);
  }
  return placeIndex.get(mapId) || [];
}
// その マスの 町（なければ null）
export function placeAt(mapId, x, y) {
  for (const p of placesOn(mapId)) if (inRect(x, y, p.rect)) return p.id;
  return null;
}
// 外の マップ（フィールド・町の マップ・町の わくが ある マップ）。家の 中・洞窟は「町を 出た」に 数えない
const outside = (mapId) => {
  const m = MAPS[mapId];
  return !!m && (m.kind === 'field' || m.kind === 'town' || placesOn(mapId).length > 0);
};

// ───────────── A 出会い ─────────────
// いっしょに 戦う 人の キャラ（自分・家族・パーティーの 仲間。馬車の 仲間は 入れない）・家族の 人数
function partyChars(world, s) {
  const p = partyOf(world, s);
  if (!p) return { chars: [s.char], famN: 1 };
  const chars = [s.char];
  let famN = 0;
  for (const sid of p.members) {
    const m = world.sessions.get(sid);
    if (!m?.char) continue;
    famN++;
    if (m.char !== s.char) chars.push(m.char);
  }
  for (const x of p.supports) {
    if (!x?.char) continue;
    chars.push(x.char);
    if (x.kind === 'family') famN++;
  }
  return { chars, famN: Math.max(1, famN) };
}
export function meetEnv(world, s) {
  const c = s.char;
  const { chars, famN } = partyChars(world, s);
  return {
    flag: (f) => !!c.flags?.[f],
    night: isNightFor(world, s),
    chars,
    famN,
    level: c.level || 1,
    races: racesOf(chars),
    has: (id) => hasKeyItem(c, id) || itemCount(c, id) > 0,
  };
}
// おちついて いるか（戦いの すぐ あと・場面の とちゅう・家族の だれかが 場面や 戦いの 中 … では ない）
export function qvCalm(world, s) {
  if (s.busy || s.away || s.reading || s.battleId || s.invuln > 0 || s.flying) return false;
  const p = partyOf(world, s);
  for (const sid of p?.members || []) {
    const m = world.sessions.get(sid);
    if (m && m !== s && (m.busy || m.battleId || m.reading)) return false;
  }
  return true;
}
// 町に 入った（その 町の「あとで」を 1つ へらす）。もどり ＝ この 入り方では 来ない 出会いの id（第146回: 1つの 町に 2つ 以上 ある 時は、ほかの 出会いは 来て よい）
function enterPlace(s, pid) {
  const skip = [];
  for (const q of QV_MEET) {
    if (q.place !== pid) continue;
    const z = qvSnooze(s.char, q.id);
    if (z >= QV_NEVER) { skip.push(q.id); continue; } // 「今回はやめておく」
    if (z > 0) {
      setQv(s.char, qvKey(q.id, 'z'), z - 1);
      skip.push(q.id);
    }
  }
  return skip;
}
// world.js の onMove から（マスが かわった 時）
export function qvMove(world, s) {
  if (!s?.char || s.flying) return;
  // 手伝って いる 人は 数えない（リーダーの 冒険）
  if (world.hostOf(s)) {
    s.qvAt = null;
    s.qvPend = null;
    return;
  }
  const pid = placeAt(s.map, Math.floor(s.x), Math.floor(s.y));
  if (pid !== (s.qvAt ?? null) && (pid || outside(s.map))) {
    s.qvAt = pid;
    s.qvPend = null;
    if (pid) {
      s.qvSkip = enterPlace(s, pid);
      // 町に 入った 時に 物語の 場面が 始まった（world.js の onEnterTile）: この 入り方では 出さない（物語が 先）
      s.qvPend = s.busy === 'script' || !meetsAt(s, pid).length ? null : pid;
      world.markDirty();
    }
  }
  if (s.qvPend) tryMeet(world, s);
}
// 向こうから 来る 場面と 場面の 間（続けて 2つ 始まらない）
export const QV_REST_MS = 3 * 60 * 1000;
// メインの 目的地が、その 出会いの 場所（わく）の 中に あるか
function mainHere(s, q) {
  const r = placesOn(q.map).find((p) => p.id === q.place)?.rect;
  if (!r) return false;
  return questMarks(s.char, q.map).some((m) => m.kind === 'main' && !m.via && inRect(m.x, m.y, r));
}
// その 場所の 出会いの うち、この 入り方で 来て よい もの（表の じゅん）
const meetsAt = (s, pid) => QV_MEET.filter((q) => q.place === pid && !(s.qvSkip || []).includes(q.id));
// 第4部 第3章 第4幕: ボスに 勝ってから 第4部の 終わりまでは、谷の 村の 声かけを 出さない（夜明けの 場面の 直前に 入らない ように）
//   しるしは 何も かえない（終わった あと、つぎに 村に 入った 時から 今までどおり 来る）
export const dawnHush = (c, pid, open = PART4_C14D_OPEN) => open && pid === C14D_NOW && !!(c.flags?.[C14D.big] || c.flags?.[C14D_MARK.won]) && !c.flags?.[C14D.act4];
function tryMeet(world, s) {
  if (dawnHush(s.char, s.qvPend)) { s.qvPend = null; return false; }
  const list = meetsAt(s, s.qvPend);
  if (!list.length) { s.qvPend = null; return false; }
  if (!qvCalm(world, s)) return false;
  // 第142回 Q: 続けて 2つは 始まらない・物語の 目的地が その 場所に ある 間は 来ない（q.calm の 物。つぎに 入った 時に）
  s.qvPend = null;
  const env = meetEnv(world, s);
  const q = list.find((x) => meetReady(x, s.char, env) && !(x.calm && (world.now() - (s.qvMetAt ?? -1e15) < QV_REST_MS || mainHere(s, x))));
  if (!q) return false;
  s.qvMetAt = world.now();
  return startMeet(world, s, q);
}
// 人が 出る 所（自分から 3〜5マス はなれた 歩ける 所）と、自分の となり
export function meetPos(world, s) {
  const m = MAPS[s.map];
  const has = world.hasFlagFn(s);
  const px = Math.floor(s.x), py = Math.floor(s.y);
  const free = (x, y) => x > 0 && y > 0 && x < m.w - 1 && y < m.h - 1 && !isBlocked(m, x, y, has);
  const DIRS = [[0, -1, 'down', 'up'], [1, 0, 'left', 'right'], [-1, 0, 'right', 'left'], [0, 1, 'up', 'down']];
  for (const d of [4, 3, 5, 2]) {
    for (const [dx, dy, face, me] of DIRS) {
      const ax = px + dx * d, ay = py + dy * d;
      let ok = free(ax, ay);
      for (let k = 1; ok && k < d; k++) ok = free(px + dx * k, py + dy * k);
      if (ok) return { ax: ax + 0.5, ay: ay + 0.5, tx: px + dx + 0.5, ty: py + dy + 0.5, face, me };
    }
  }
  return { ax: px + 0.5, ay: py - 0.5, tx: px + 0.5, ty: py - 0.5, face: 'down', me: 'up' };
}
function startMeet(world, s, q) {
  const parts = [s];
  for (const sid of partyOf(world, s)?.members || []) {
    const m = world.sessions.get(sid);
    if (m && m !== s && m.inWorld && m.map === s.map && !m.away && askLetGo(world, m)) parts.push(m);
  }
  const run = new ScriptRun(world, s, parts, meetSteps(q, meetPos(world, s)), { scriptId: `qv_meet_${q.id}`, owner: s });
  run.start();
  return true;
}

// ───────────── B 手配の 魔物 ─────────────
const WANTED_BY_MAP = {};
for (const w of QV_WANTED) (WANTED_BY_MAP[w.map] = WANTED_BY_MAP[w.map] || []).push(w);
const tileCache = new Map();
// その 魔物が 出る マス（わくの 中の その zone の 歩ける マス）
export function wantedTiles(w) {
  if (tileCache.has(w.id)) return tileCache.get(w.id);
  const m = MAPS[w.map];
  const [x0, y0, ww, hh] = w.area;
  const out = [];
  for (let y = y0; y < y0 + hh; y++) {
    for (let x = x0; x < x0 + ww; x++) {
      if (x < 1 || y < 1 || x >= m.w - 1 || y >= m.h - 1) continue;
      if (isBlocked(m, x, y, () => false) || m.zoneAt(x, y) !== w.zone) continue;
      out.push([x, y]);
    }
  }
  tileCache.set(w.id, out);
  return out;
}
const runAlive = (world, rid) => !!rid && (world.runs.has(rid) || [...world.battles.values()].some((b) => b.runId === rid));
// その 人に 見える・ふれられるか（その 人の 世界〈手伝って いる 時は リーダー〉で 受けて いる）
const liveFor = (world, p, w) => wantedLive(world.worldFlags(p), w) && (!w.night || isNightFor(world, p));
export const QV_SPAWN_MS = 1000;
// world.js の tick（マップごと）
export function qvTick(world, ms, players, dt) {
  const list = WANTED_BY_MAP[ms.id];
  if (!list) return;
  ms.qvT = (ms.qvT || 0) + dt;
  if (ms.qvT < QV_SPAWN_MS) return;
  ms.qvT = 0;
  for (const w of list) {
    const id = wantedSymId(w);
    const sym = ms.symbols.get(id);
    if (sym?.busy) {
      // 戦いが おわった（にげた・負けた）: また うごく
      if (!runAlive(world, sym.qvRun)) { sym.busy = false; sym.stun = 4000; sym.qvRun = null; }
      continue;
    }
    const want = players.some((p) => !p.away && liveFor(world, p, w));
    if (!want) { if (sym) ms.symbols.delete(id); continue; }
    if (!sym) spawnWanted(world, ms, w, players);
  }
}
export function spawnWanted(world, ms, w, players = []) {
  const tiles = wantedTiles(w);
  if (!tiles.length) return null;
  const far = tiles.filter(([x, y]) => !players.some((p) => Math.hypot(p.x - x - 0.5, p.y - y - 0.5) < 8));
  const [x, y] = world.rng.pick(far.length ? far : tiles);
  const m = MONSTERS[w.mon];
  const sym = {
    id: wantedSymId(w), sp: w.mon, group: [w.mon], table: w.zone, zone: w.zone, tod: w.night ? 'night' : undefined,
    x: x + 0.5, y: y + 0.5, hx: x + 0.5, hy: y + 0.5, dir: 'down', vx: 0, vy: 0, t: 0, state: 'wander', busy: false, stun: 0,
    // ゆっくり 歩く・おいかけて こない（こちらから さがす 魔物）
    speed: 1.1, aggro: false, level: m?.lv || 1,
    qv: w.id, qvc: w.glow,
  };
  ms.symbols.set(sym.id, sym);
  return sym;
}
// その 人に 送る 魔物（手配の 魔物は 受けて いる 人だけ）
export function qvSyms(world, p, syms) {
  if (!syms.some((x) => QV_WANTED_BY_SYM[x.id])) return syms;
  return syms.filter((x) => !QV_WANTED_BY_SYM[x.id] || liveFor(world, p, QV_WANTED_BY_SYM[x.id]));
}
// ふれた（world.js の onTouch）。パーティーの みんなで 戦う（物語の 戦いと 同じ。リーダーが 遠い 時は「リーダーと 一緒に」）
export function qvTouch(world, s, sym) {
  const w = QV_WANTED_BY_SYM[sym.id];
  if (!w || !liveFor(world, s, w)) return false;
  if (!runScript(world, s, `qv_fight_${w.id}`)) return false;
  sym.busy = true;
  sym.qvRun = s.runId || world.sessions.get(partyOf(world, s)?.leader)?.runId || null;
  return true;
}

// ───────────── だいほんから よぶ しくみ（data/quests-v2-scripts.js の QV_HOOKS）─────────────
// 卵（ここだけの 超レアの 卵。いっしょに いる みんなに 1こずつ）
QV_HOOKS.egg = (run, e, to) => { // to 'away' … 遊びの 終わりに ちょうど 切れて いた 人にも（scripts.js の owed）
  for (const m of to === 'away' ? run.owed : run.everyone) {
    const got = grantEgg(run.world, m.char, { theme: e.theme }, m.char.level || 1);
    if (!got) {
      run.say(`${m.char.name}は、卵がいっぱいで、もらえなかった…`);
      continue;
    }
    got.egg.rar = 'sr';
    got.egg.need = EGG_RARITIES.sr.steps;
    run.batch.push(['showEgg', got.egg], ['sfx', 'sparkle']);
    run.say(`${m.char.name}は、${eggName(got.egg)}（${eggRarLabel(got.egg)}）を手に入れた！\n${got.where === 'warm' ? '（歩くと、いつか魔物が生まれる）' : '（卵の預かり所へ送った）'}`);
    run.batch.push(['showEgg', null]);
  }
  run.world.markDirty();
};
// 手配の 魔物に 勝った（フィールドから 消す・ごほうび・まれに 仲間）
//   強さの 段（H 係）: 受けた 段（リーダーの q<id>k）を はじめて クリアした 時だけ その 段の ごほうび。クリアした 段の 数（q<id>c）を 上げる
QV_HOOKS.wantedWin = async (run, w) => {
  const world = run.world;
  const c = run.owner.char;
  mapState(world, w.map).symbols.delete(wantedSymId(w));
  const t = tierNow(c, w);
  const before = tierCleared(c, w), first = !tierBeaten(c, w, t);
  // クリアした 数・飛ばした 段は ごほうびを わたす 前に 書く（わたした あとの 返事待ちで サーバーが 落ちても、ごほうびと おなじ セーブに 入る）
  tierWin(c, w, t, before);
  setQv(c, qvKey(w.id, 'k'), 0);
  await run.runSteps(wantedRewardSteps(w, first, t));
  // まれに 仲間に なりたがる（伝説・幻は ごほうびで かならず 仲間が 来るので 出さない）
  const gift = first && wantedTierReward(w, t)?.friend;
  if (!gift && !c.flags?.[qvFlag.friend(w.id)] && MONSTER_FRIENDS[w.base] && world.rng.chance(QV_BEFRIEND)) await run.runSteps(befriendSteps(w));
  world.markDirty();
};
// 強さの 段の ごほうびの 仲間（伝説 … めずらしい 色・幻 … 金色。かならず。リーダー）。
//   仲間も 預かり所も いっぱいの 時は q<id>p に 段を のこして、手配書の 板で あとから わたす
QV_HOOKS.tierFriend = (run, w, t) => {
  const world = run.world;
  const s = run.owner;
  const c = s.char;
  const f = wantedTierReward(w, t)?.friend;
  if (!f) return;
  const r = grantPrizeMonster(world, s, w.base);
  if (!r.ok) {
    setQv(c, qvKey(w.id, 'p'), t);
    run.say(`${MONSTERS[w.base]?.name || '魔物'}が仲間になりたがっている…\nでも、仲間も預かり所もいっぱいだ。\n（空きを作ってから、手配書の板に来ると、仲間にできる）`);
    world.markDirty();
    return;
  }
  setQv(c, qvKey(w.id, 'p'), 0);
  const e = companionOf(c, r.key) || ensureStorage(c).storage.find((x) => x.key === r.key);
  if (e?.char) {
    e.char.color = f.color;
    e.char.plus = Math.max(e.char.plus || 0, f.plus || 0);
    const st = computeStats(e.char);
    e.char.hp = st.maxHp;
    e.char.mp = st.maxMp;
  }
  c.bestiary = c.bestiary || {};
  const b = c.bestiary[w.base] || (c.bestiary[w.base] = {});
  b[`color_${f.color}`] = (b[`color_${f.color}`] || 0) + 1;
  const where = { party: 'パーティーに加わった！', wagon: '馬車に乗った！', tavern: '酒場で待っている。', storage: '仲間がいっぱいなので、魔物預かり所で待っている。' }[r.where] || '仲間になった！';
  run.batch.push(['showMon', colorMon(w.base, f.color)], ['sfx', 'join']);
  run.say(`${QV_TIERS[t]}の強さに勝った証に、\n${f.color === 'gold' ? '金色にかがやく' : 'めずらしい色の'}${MONSTERS[w.base]?.name || '魔物'}の${r.name}（＋${f.plus}）が、仲間になった！\n${r.name}は${where}`);
  run.batch.push(['showMon', null]);
  world.sendSelf(s);
  world.markDirty();
};
// 仲間に する（リーダー。もとの 魔物を めずらしい 色で。仲間が いっぱいなら 魔物預かり所）
QV_HOOKS.befriend = (run, w) => {
  const world = run.world;
  const s = run.owner;
  const c = s.char;
  const r = grantPrizeMonster(world, s, w.base);
  if (!r.ok) {
    run.say(r.reason || '仲間がいっぱいで、連れていけない…');
    return;
  }
  const e = companionOf(c, r.key) || ensureStorage(c).storage.find((x) => x.key === r.key);
  if (e?.char) {
    e.char.color = w.color;
    const st = computeStats(e.char);
    e.char.hp = st.maxHp;
    e.char.mp = st.maxMp;
  }
  c.bestiary = c.bestiary || {};
  const b = c.bestiary[w.base] || (c.bestiary[w.base] = {});
  b[`color_${w.color}`] = (b[`color_${w.color}`] || 0) + 1;
  c.flags[qvFlag.friend(w.id)] = true;
  const where = { party: 'パーティーに加わった！', wagon: '馬車に乗った！', tavern: '酒場で待っている。', storage: '仲間がいっぱいなので、魔物預かり所で待っている。' }[r.where] || '仲間になった！';
  run.batch.push(['sfx', 'join']);
  run.say(`めずらしい色の${MONSTERS[w.base]?.name || '魔物'}の${r.name}が、仲間になった！\n${r.name}は${where}`);
  world.sendSelf(s);
  world.markDirty();
};

// ───────────── クエストの 画面の「やめる」（world/services.js の menuAction 'qv'）─────────────
export function qvMenu(world, s, msg, reply) {
  if (msg.op !== 'quit') return reply(false, '');
  if (world.hostOf(s)) return reply(false, 'クエストは、リーダーの冒険で進んでいます。\n（やめるのは、リーダーの人）');
  const c = s.char;
  const q = QV_MEET_BY_ID[msg.id] || QV_WANTED_BY_ID[msg.id];
  if (!q || !c.flags?.[qvFlag.on(q.id)]) return reply(false, '');
  delete c.flags[qvFlag.on(q.id)];
  if (QV_WANTED_BY_ID[q.id]) {
    setQv(c, qvKey(q.id, 'k'), 0);
    const sym = mapState(world, q.map).symbols.get(wantedSymId(q));
    if (sym && !sym.busy) mapState(world, q.map).symbols.delete(sym.id);
  }
  world.sendSelf(s);
  const p = partyOf(world, s);
  if (p && p.members.length > 1) world.sendParty(p);
  world.markDirty();
  return reply(true, `「${q.name}」をやめた。\n${QV_WANTED_BY_ID[q.id] ? '（また手配書を受けると、続きからさがせる）' : '（町で「！」の人に話しかけると、続きからできる）'}`);
}
