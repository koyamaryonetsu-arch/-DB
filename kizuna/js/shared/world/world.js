



import { vehicleSnap } from './vehicles.js?v=fa5bfdad8296';
import { makeRng } from '../rng.js?v=fa5bfdad8296';

import { colorMon } from '../data/variants.js?v=fa5bfdad8296';
import { MAPS, isBlocked, effectiveTile, condOk, searchLoot, sparkleLoot, tileAt, POS, SEA_PLACES, standSpot } from '../maps/index.js?v=fa5bfdad8296';
import { PLACES } from '../maps/overworld.js?v=fa5bfdad8296';
import { startNews } from '../data/news.js?v=fa5bfdad8296';
import { noteWake, wakeSpot } from './wake.js?v=fa5bfdad8296';
import { pastPlaceAt } from '../data/past-places.js?v=fa5bfdad8296';
import { T, TILE_INFO } from '../tiles.js?v=fa5bfdad8296';
import { ITEMS } from '../data/items.js?v=fa5bfdad8296';
import { JOBS } from '../data/jobs.js?v=fa5bfdad8296';
import { newCharacter, computeStats, addItem, fullHeal, migrateJobs, fixBodyJob } from '../stats.js?v=fa5bfdad8296';
import { mapState, spawnSymbols, moveSymbols, symbolSnapshot, symbolVisible } from './monsters.js?v=fa5bfdad8296';

import { qvMove, qvTick, qvSyms, qvTouch } from './quests-v2.js?v=fa5bfdad8296';
import { tickFieldChests, fieldChestSnap, fieldChestNear, openFieldChest } from './fieldchests.js?v=fa5bfdad8296';
import { chestVanishes } from '../data/fieldchests.js?v=fa5bfdad8296';
import { startFieldBattle, battleTick, abortBattle, battleCommand, battleLeave, joinBattle, mineOf, resultDone, remoteJoinable } from './battles.js?v=fa5bfdad8296';

import { JOIN_COOLDOWN_MS } from '../join-rule.js?v=fa5bfdad8296';
import { runScript, runSteps } from './scripts.js?v=fa5bfdad8296';

import { checkEvolve } from './scripts.js?v=fa5bfdad8296';
import { serviceAction, menuAction } from './services.js?v=fa5bfdad8296';
import { newParty, partyOf, partyState, syncParty, ensureCompanions, companionWait, PARTY_MAX, befriendLevel, rosterFull, nameOfKey, dropMissingFam, companionOf } from './party.js?v=fa5bfdad8296';
import { rosterIsFull, befriendFullSteps } from './farewell.js?v=fa5bfdad8296';
import { hasWagon, dropGoneFamily } from '../data/wagon.js?v=fa5bfdad8296';
import { takeTavernNews, checkBefriendWait } from './recruit-share.js?v=fa5bfdad8296';

import { boardPost, boardMessage } from './family-board.js?v=fa5bfdad8296';
import { MONSTERS } from '../data/monsters.js?v=fa5bfdad8296';
import { jobLabel } from '../job-label.js?v=fa5bfdad8296';

import { job5ChestItem } from '../job5-loot.js?v=fa5bfdad8296';
import { CH1_CLEAR_OBJECTIVE } from '../data/story.js?v=fa5bfdad8296';
import { upgradeSave, repairChar } from './save.js?v=fa5bfdad8296';
import { exportCode, parseCode, importChar } from './transfer.js?v=fa5bfdad8296';
import { memorySyncStore, buildSyncOut, applySyncIn, encodeSync, decodeSync, syncSummary } from './sync.js?v=fa5bfdad8296';
import { tryTreasureDig, treasureMenu, fixTreasurePos, normalizeTreasure, pruneTreasureStates } from './treasure.js?v=fa5bfdad8296';
import { isNightFor, timeFlag, fracFor } from './clock.js?v=fa5bfdad8296';
import { onFly, setFlying, moveAllowed, ridingAlong, canFlyMap } from './travel.js?v=fa5bfdad8296';
import { walkSteps } from './perks.js?v=fa5bfdad8296';
import { warpLanding, guardStair, stairGuarded } from './stairs.js?v=fa5bfdad8296';

import { eggSteps, eggChestSteps, eggMenu } from './eggs.js?v=fa5bfdad8296';
import { shelfHint } from '../data/secret-hints.js?v=fa5bfdad8296';
import { migrateSky } from '../data/sky.js?v=fa5bfdad8296';
import { migrateCh4 } from '../data/story-ch4.js?v=fa5bfdad8296';
import { migrateCmdOffAll } from '../cmd-off.js?v=fa5bfdad8296';

import { migrateTacticsAll } from '../ai.js?v=fa5bfdad8296';
import { repairObjective } from '../data/progress.js?v=fa5bfdad8296';
import { wagonLook } from './wagon.js?v=fa5bfdad8296';
import { medalSearchSteps, medalChestSteps } from './casino.js?v=fa5bfdad8296';
import { ensureTmClears } from '../data/casino-tier.js?v=fa5bfdad8296';
import { stepHazard } from './hazards.js?v=fa5bfdad8296';
import { stepTremor } from './tremor.js?v=fa5bfdad8296';
import { stepSand } from './time-glass.js?v=fa5bfdad8296';
import { stepStars } from './star-sight.js?v=fa5bfdad8296';
import { stepTokei } from './tokei.js?v=fa5bfdad8296';
import { noteDungeonEntry } from './escape.js?v=fa5bfdad8296';
import { notePyramidMove } from './pyramid.js?v=fa5bfdad8296';
import { noteSecretMove, fixSecretPos, secretRespawn, pruneSecretStates } from './secret.js?v=fa5bfdad8296';

import './arena.js?v=fa5bfdad8296';

import './job-trials.js?v=fa5bfdad8296';

import { rivalHallEnter } from './rivals-r88.js?v=fa5bfdad8296';
import { shownEquipKey } from '../look-equip.js?v=fa5bfdad8296';

import { tickMonLive } from './monarena-live.js?v=fa5bfdad8296';

import { missionMessage, missionChest, missionFloor, chatName } from './missions.js?v=fa5bfdad8296';

import { stepC8r } from './c8r-steps.js?v=fa5bfdad8296';

import { stepC9a, c9aSnap, spicaFollows, spicaLook } from './c9a-steps.js?v=fa5bfdad8296';

import './c9b-steps.js?v=fa5bfdad8296';

import { stepC9c, noteC9cMove, c9cOnPlay, c9cChestSteps, c9cFlipSnap } from './c9c-steps.js?v=fa5bfdad8296';

import { c9dSnap, spicaWalks9d } from './c9d-steps.js?v=fa5bfdad8296';

import { tickC10a, noteC10aMove, c10aSnap, c10aHold } from './c10a-steps.js?v=fa5bfdad8296';

import { c10bFlag, stepC10b, noteC10bMove, c10bOnPlay, tickC10b, c10bSnap, C10B_API } from './c10b-steps.js?v=fa5bfdad8296';

import { c10cFlag, stepC10c, c10cOnPlay, tickC10c, c10cSnap, C10C_API } from './c10c-steps.js?v=fa5bfdad8296';

import { c10dRespawn, c10dOnPlay, C10D_API } from './c10d-steps.js?v=fa5bfdad8296';

import { c11aInteract, stepC11a, tickC11a, c11aOnPlay, c11aSnap, C11A_API } from './c11a-steps.js?v=fa5bfdad8296';

import { c11bInteract, stepC11b, c11bOnPlay, c11bSnap } from './c11b-steps.js?v=fa5bfdad8296';

import { c11cFlag, c11cInteract, stepC11c, tickC11c, c11cOnPlay, c11cSnap, c11cAlgolFollows } from './c11c-steps.js?v=fa5bfdad8296';

import { stepC11d, tickC11d, c11dSnap, C11D_API } from './c11d-steps.js?v=fa5bfdad8296';
import { bossHintCheck } from './boss-hints.js?v=fa5bfdad8296';

export const PROTOCOL_VERSION = 1;
const SPARKLE_RESPAWN_MS = 20 * 60 * 1000;

const BATTLE_ERROR_LIMIT = 20;
const START_POS = POS.heroHome;

let sessSeq = 1;

export class GameWorld {
constructor(opts = {}) {
this.storage = opts.storage;
this.rng = opts.rng || makeRng();
this.offline = !!opts.offline;

this.talkWait = !!opts.talkWait;
this.checkPassword = opts.checkPassword || (() => true);
this.familyName = opts.familyName || 'わが家';
this.now = opts.now || (() => Date.now());

this.syncStore = opts.syncStore || memorySyncStore();

const up = upgradeSave(opts.data || this.storage?.load?.() || {});
this.data = up.data;
this.saveUpgradedFrom = up.from;
this.sessions = new Map();
this.parties = new Map();
this.battles = new Map();

this.c10b = C10B_API;

this.c10c = C10C_API;

this.c10d = C10D_API;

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

this.awayMs = opts.awayMs ?? 3 * 60 * 1000;
}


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


goAway(s) {
s.away = true;
s.awayAt = this.now();
s.conn = null;
s.moving = false;
s.invitedBy = null;
battleLeave(this, s);
resultDone(this, s); // 第61回: けっかを 読んでいる 時に 切れた リーダー → 仲間の まども とじる
const p = partyOf(this, s);
if (p && p.members.length > 1) {
this.broadcastToParty(p, { t: 'toast', text: `${s.char.name}の通信がとぎれた…\nもどってくるまでオートで戦うよ` });
this.sendParty(p);
}
this.broadcastPlayers();
this.markDirty();
this.saveNow();
}



resync(s) {
if (!s.inWorld || !s.char) return;
const now = this.now();
if (s.lastResync && now - s.lastResync < 1500) return;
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
t: 'enter', sid: s.id, char: s.char, map: s.map, x: s.x, y: s.y, dir: s.dir, posSeq: s.posSeq,
party: p ? partyState(this, p) : null, board: this.data.board || [], supportLog: [], tavernNews: takeTavernNews(s.char), serverTime: this.now(),
players: this.playerList(s), resumed: true, rescued: true, inScript: !!(s.runId && this.runs.get(s.runId)), fly: !!s.flying,
});
const ctx = s.battleId && this.battles.get(s.battleId);
if (ctx && !ctx.battle.over) {
this.send(s, { t: 'battleStart', snap: ctx.snapFor ? ctx.snapFor(s.id) : ctx.battle.snapshot(), mine: mineOf(ctx, s.id), boss: !!ctx.opts.boss, story: !!ctx.opts.fixed, resume: true });
}
const run = s.runId && this.runs.get(s.runId);
if (run) run.resend(s);
}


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


resumeSession(s, t) {
const oldConn = t.conn;
if (oldConn && oldConn !== s.conn) {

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
t.posSeq++;

if (!t.busy) c10bOnPlay(this, t);

if (!t.busy) c10cOnPlay(this, t);

if (!t.busy) c10dOnPlay(this, t);

if (!t.busy) c11aOnPlay(this, t);

if (!t.busy) c11bOnPlay(this, t);

if (!t.busy) c11cOnPlay(this, t);
this.sessions.delete(s.id);
const ctx = t.battleId && this.battles.get(t.battleId);
if (ctx) {
for (const a of ctx.battle.allies) if (a.controller === t.id) ctx.battle.setAuto(a.id, !!t.char.battleSettings?.auto);
}
const p = partyOf(this, t);
this.send(t, {
t: 'enter', sid: t.id, char: t.char, map: t.map, x: t.x, y: t.y, dir: t.dir, posSeq: t.posSeq,
party: p ? partyState(this, p) : null, board: this.data.board || [], supportLog: [], tavernNews: takeTavernNews(t.char), serverTime: this.now(),
players: this.playerList(t), resumed: true, inScript: !!(t.runId && this.runs.get(t.runId)), fly: !!t.flying,
});
if (ctx && !ctx.battle.over) {

const mine = mineOf(ctx, t.id);
this.send(t, { t: 'battleStart', snap: ctx.snapFor ? ctx.snapFor(t.id) : ctx.battle.snapshot(), mine, boss: !!ctx.opts.boss, story: !!ctx.opts.fixed, resume: true });
}
const run = t.runId && this.runs.get(t.runId);
if (run) run.resend(t);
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
if (run.init.id === s.id) run.abort();
}
if (s.char) {
if (!s.busy || s.busy === 'battle') s.char.pos = posOf(s);
s.char.lastPlayed = this.now();
}
s.inWorld = false;
s.busy = null;
this.leaveParty(s, true);
this.broadcast({ t: 'left', sid: s.id, name: s.char?.name }, s);
this.broadcastPlayers();
this.markDirty();
this.saveNow({ urgent: true });
}


boardPost(entry) {
return boardPost(this, entry);
}

send(s, msg) {
if (!s || !s.conn) return;
try {
s.conn.send(msg);
} catch (e) {

}
}

broadcast(msg, except) {
for (const s of this.sessions.values()) if (s !== except && s.authed) this.send(s, msg);
}


handle(s0, msg, conn) {
if (!msg || typeof msg.t !== 'string') return;
const s = this.sessionOf(s0, conn);
if (conn && s.conn !== conn) return; // ひきつがれた まえの つなぎからは うけつけない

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
case 'ping': return this.send(s, { t: 'pong', at: msg.at });
}
if (!s.inWorld) return;
switch (msg.t) {
case 'move': return this.onMove(s, msg);
case 'touch': return this.onTouch(s, msg);
case 'interact': return this.onInteract(s, msg);
case 'ack': return this.runs.get(msg.runId)?.ack(s, msg);
case 'svc': return serviceAction(this, s, msg);
case 'menu': return this.onMenu(s, msg);
case 'battle': return battleCommand(this, s, msg);

case 'resultDone': return resultDone(this, s);
case 'party': return this.onParty(s, msg);
case 'chat': return this.onChat(s, msg);
case 'fboard': return boardMessage(this, s, msg);
case 'mission': return missionMessage(this, s, msg);
case 'explored': return this.onExplored(s, msg);
case 'warpTo': return this.onMenu(s, { t: 'menu', action: 'useItem', id: 'return_wing', place: msg.place });
case 'fly': return onFly(this, s, msg); // 風の大鳥（travel.js）

case 'resync': return this.resync(s);

case 'clientError': return this.onClientError(s, msg);
case 'joinBattle': {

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
this.send(s, {
t: 'welcome', v: PROTOCOL_VERSION, offline: this.offline, family: this.familyName,
chars: this.charList(), board: this.data.board || [], serverTime: this.now(),
});
}


charList() {
return Object.values(this.data.characters)
.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0))
.map((c) => ({ id: c.id, name: c.name, job: c.job, level: c.level, look: c.look, equip: c.equip, lookEquip: c.lookEquip, objective: c.objective }));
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


onExportChar(s, msg) {
const c = this.data.characters[msg.id];
if (!c) return this.send(s, { t: 'exportCode', ok: false, text: '見つかりません' });

for (const x of this.sessions.values()) {
if (x.inWorld && x.charId === c.id && !x.busy) c.pos = posOf(x);
}
this.send(s, { t: 'exportCode', ok: true, id: c.id, name: c.name, code: exportCode(c, this.now()) });
}

onImportChar(s, msg) {
const r = parseCode(msg.code);
if (!r.ok) return this.send(s, { t: 'importResult', ok: false, text: r.reason });
const before = JSON.stringify(this.data);
const res = importChar(this.data, r.char, { online: (id) => [...this.sessions.values()].some((x) => x.inWorld && x.charId === id) });
if (!res.ok) return this.send(s, { t: 'importResult', ok: false, text: res.reason });
const text = {
new: `${res.name}がやってきた！\n「だれで遊ぶ？」から選んでね。`,
updated: `${res.name}を、引っ越しコードの新しいデータにしました。`,
kept: `${res.name}は、こちらのデータが同じか新しいので、そのままにしました。`,
}[res.mode];
if (res.mode !== 'kept') {

if (res.mode === 'updated') this.storage?.backup?.('before-import', before);
this.markDirty();
this.saveNow({ urgent: true });
this.broadcast({ t: 'chars', chars: this.charList() });
}
this.send(s, { t: 'importResult', ok: true, mode: res.mode, name: res.name, text });
}


onSyncOut(s, msg) {
const ids = Array.isArray(msg.ids) ? msg.ids.map(String).slice(0, 24) : null;

for (const x of this.sessions.values()) {
if (x.inWorld && x.char && (!ids || ids.includes(x.charId)) && !x.busy) x.char.pos = posOf(x);
}
const out = buildSyncOut(this, { ids, onlyChanged: !!msg.onlyChanged, from: this.offline ? 'site' : 'server', now: this.now() });
this.markDirty();
this.send(s, { t: 'syncPayload', text: out.data.chars.length ? encodeSync(out.data) : '', names: out.names, ids: out.data.chars.map((e) => e.char.id) });
}


onSyncIn(s, msg) {
const r = decodeSync(msg.text);
if (!r.ok) return this.send(s, { t: 'syncResult', ok: false, text: r.reason, results: [] });

for (const x of [...this.sessions.values()]) {
if (x.away && x.inWorld && r.data.chars.some((e) => e?.char?.id === x.charId)) {
this.leaveWorld(x);
this.sessions.delete(x.id);
}
}
const before = JSON.stringify(this.data);
const results = applySyncIn(this, r.data, { online: (id) => [...this.sessions.values()].some((x) => x.inWorld && x.charId === id), now: this.now() });
const changed = results.some((x) => ['new', 'updated', 'merged'].includes(x.mode));
if (changed) {

this.storage?.backup?.('before-sync', before);
this.markDirty();
this.saveNow({ urgent: true });
this.broadcast({ t: 'chars', chars: this.charList() });
}
const place = this.offline ? 'このスマホ' : '家族サーバー';
this.send(s, { t: 'syncResult', ok: true, changed, results, lines: syncSummary(results, place) });
}

onDeleteChar(s, msg) {
const c = this.data.characters[msg.id];
if (!c) return;
if ([...this.sessions.values()].some((x) => x.charId === c.id && x.inWorld)) return this.send(s, { t: 'error', text: '今遊んでいるキャラクターは消せません' });
if (msg.confirm !== c.name) return this.send(s, { t: 'error', text: '名前がちがいます' });
delete this.data.characters[msg.id];

this.data.deleted = this.data.deleted || {};
this.data.deleted[msg.id] = this.now();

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

if (!this.offline) {
const prev = [...this.sessions.values()].find((o) => o !== s && o.charId === c.id && o.inWorld);
if (prev) return this.resumeSession(s, prev);
}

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


const home = validPos(c.soloPos);
delete c.soloPos;
const pos = home || validPos(c.pos) || { map: 'overworld', x: START_POS[0] + 0.5, y: START_POS[1] + 0.5, dir: 'down' };
s.map = pos.map;
s.x = pos.x;
s.y = pos.y;
s.dir = pos.dir || 'down';
s.inWorld = true;

c9cOnPlay(this, s);

c10bOnPlay(this, s);

c10cOnPlay(this, s);

c10dOnPlay(this, s);

c11aOnPlay(this, s);

c11bOnPlay(this, s);

c11cOnPlay(this, s);
s.busy = null;
s.level = c.level;

s.evoCheck = true;

setFlying(s, canFlyMap(pos.map) && (home ? !!home.fly : pos === c.pos && !!c.riding));
const p = newParty(this, s.id);
s.partyId = p.id;
syncParty(this, p);
if (c.hp <= 0) c.hp = 1;
const supportLog = c.supportLog || [];
c.supportLog = [];
this.send(s, {
t: 'enter', sid: s.id, char: c, map: s.map, x: s.x, y: s.y, dir: s.dir, posSeq: s.posSeq,
party: partyState(this, p), board: this.data.board || [], supportLog, tavernNews: takeTavernNews(c), serverTime: this.now(),
players: this.playerList(s), fly: !!s.flying,
});
this.broadcast({ t: 'joined', sid: s.id, name: c.name }, s);
this.broadcast({ t: 'chars', chars: this.charList() });
this.broadcastPlayers();
this.markDirty();

if (!c.flags.p_opening) runScript(this, s, 'opening');

else if (c.flags.c1_treant && !c.flags.monster_bond) runScript(this, s, 'bond_dream');
}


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





offerBefriend(s, species, level = befriendLevel(), share = null, opts = {}) {
const m = MONSTERS[species];
if (!m || s.busy) return;
const c = s.char;
ensureCompanions(c);
dropMissingFam(this, c);
const id = 'o' + (++this.offerSeq || (this.offerSeq = 1)) + Math.floor(this.rng.next() * 1e6).toString(36);
s.befriendOffer = { id, species, level, share: Array.isArray(share) ? share : [], wait: opts.wait || null };
const p = partyOf(this, s);
let yes;

if (rosterIsFull(c)) yes = befriendFullSteps(c, id, m.name);
else if (!rosterFull(c)) {
yes = [['befriend', id, null]];
} else {
const wagon = hasWagon(c) ? c.wagonKeys : [];
const name = (k) => nameOfKey(this, c, k) || '？';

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
runSteps(this, s, [
['showMon', species],
['sfx', 'sparkle'],
['say', null, opts.wait ? `${opts.from ? `${opts.from}と一緒に戦った` : ''}${m.name}が\n${c.name}の仲間にもなりたそうに\nこちらを見ている！` : `なんと${m.name}が起き上がり\n仲間になりたそうにこちらを見ている！`],
['choice', `${m.name}を仲間にしてあげますか？`, ['はい', 'いいえ'], [
yes,
[['say', null, `${m.name}はさびしそうに去っていった…`], ['befriend', id, false]],
]],
['showMon', null],
]);
if (p && p.members.length > 1 && !opts.wait) this.broadcastToParty(p, { t: 'toast', text: `${m.name}が${c.name}の仲間になりたそうにしている！` });
}

broadcastPlayers() {
const list = this.playerList(null);
for (const s of this.sessions.values()) if (s.inWorld) this.send(s, { t: 'players', players: list });
}

playerList(except) {
return [...this.sessions.values()].filter((x) => x.inWorld && x !== except).map((x) => ({ sid: x.id, name: x.char.name, level: x.char.level, job: x.char.job, map: x.map, partyId: x.partyId, away: !!x.away }));
}


onMove(s, msg) {
if (s.busy) return;
if (msg.seq !== undefined && msg.seq !== s.posSeq) return; // テレポートより まえの いち
const x = Number(msg.x), y = Number(msg.y);
if (!Number.isFinite(x) || !Number.isFinite(y)) return;
const map = MAPS[s.map];
if (x < 0 || y < 0 || x >= map.w || y >= map.h) return;


if (Math.hypot(x - s.x, y - s.y) > 6 || !moveAllowed(this, s, map, x, y)) {
this.send(s, { t: 'setPos', map: s.map, x: s.x, y: s.y, dir: s.dir, seq: s.posSeq });
return;
}
const oldTx = Math.floor(s.x), oldTy = Math.floor(s.y);
s.x = x;
s.y = y;
s.dir = ['up', 'down', 'left', 'right'].includes(msg.dir) ? msg.dir : s.dir;
s.moving = !!msg.moving;

s.running = !!msg.run && s.moving;
s.follow = !!msg.follow;
const tx = Math.floor(x), ty = Math.floor(y);

if (tx !== oldTx || ty !== oldTy) walkSteps(this, s, Math.abs(tx - oldTx) + Math.abs(ty - oldTy));


if (tx !== oldTx || ty !== oldTy) eggSteps(this, s, Math.abs(tx - oldTx) + Math.abs(ty - oldTy));
if (tx !== oldTx || ty !== oldTy) this.onEnterTile(s, tx, ty);

if (tx !== oldTx || ty !== oldTy) qvMove(this, s);
}


worldFlags(s) {
return (this.hostOf(s) || s).char?.flags || {};
}



hasFlagFn(s) {
const flags = this.worldFlags(s);




const has = (f) => (f === '@flip' ? !!s.char?.c9cFlip : f[0] === '@' ? (c10bFlag(this, s, f, has) ?? c10cFlag(this, s, f) ?? c11cFlag(this, s, f) ?? timeFlag(f, fracFor(this, s))) : !!flags[f]);
return has;
}

onEnterTile(s, tx, ty) {


const guarded = stairGuarded(s, tx, ty);
if (!guarded) s.stairGuard = null;
if (s.flying) return;
const map = MAPS[s.map];

const w0 = !guarded && map.warpAt.get(ty * map.w + tx);
const warp = w0 && (!w0.show || condOk(w0.show, this.hasFlagFn(s))) ? w0 : null;
if (warp) {
const to = warp.to;
const fromMap = s.map, fx = s.x, fy = s.y;

const land = warpLanding(fromMap, warp, this.hasFlagFn(s));
this.placeSession(s, land.map, land.x, land.y, land.dir, true);
guardStair(s, land);
this.warpFollowers(s, fromMap, fx, fy, land);
missionFloor(this, s, land.map); // 家族ミッション（いっしょに ダンジョンの 階へ）

this.checkTriggers(s, Math.floor(to.x), Math.floor(to.y));
return;
}

const pid = !this.hostOf(s) && pastPlaceAt(s.map, tx, ty);
if (pid && !s.char.visited?.[pid]) {
s.char.visited = s.char.visited || {};
s.char.visited[pid] = true;
noteWake(s.char, pid);
const party = partyOf(this, s);
if (party && party.members.length > 1) this.sendParty(party);
}

stepC8r(this, s, tx, ty);

if (stepC9a(this, s, tx, ty)) return;

if (stepC9c(this, s, tx, ty)) return;

if (stepC10b(this, s, tx, ty)) return;

if (stepC10c(this, s, tx, ty)) return;

stepC11a(this, s, tx, ty);

stepC11b(this, s, tx, ty);

if (stepC11c(this, s, tx, ty)) return;

if (stepC11d(this, s, tx, ty)) return;
if (this.checkTriggers(s, tx, ty)) return;

stepHazard(this, s, tx, ty);

stepTremor(this, s, tx, ty);

stepSand(this, s, tx, ty);

if (stepStars(this, s, tx, ty)) return;

if (stepTokei(this, s, tx, ty)) return;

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

const party = found && partyOf(this, s);
if (party && party.members.length > 1) this.sendParty(party);
}


warpFollowers(s, fromMap, fx, fy, to) {
const p = partyOf(this, s);
if (!p || p.leader !== s.id) return;

const offs = [[0, 1], [-1, 1], [1, 1], [0, 2], [-1, 0], [1, 0], [-1, 2], [1, 2], [0, -1]];
const map = MAPS[to.map];
const onWarp = (x, y) => (map?.warps || []).some((w) => w.x === Math.floor(x) && w.y === Math.floor(y));
const ok = (x, y) => map && !isBlocked(map, Math.floor(x), Math.floor(y), () => false) && !onWarp(x, y);
let i = 0;
for (const sid of p.members) {
const m = this.sessions.get(sid);
if (!m || m === s || !m.follow || m.busy || m.away || !m.inWorld || m.map !== fromMap) continue;
if (Math.hypot(m.x - fx, m.y - fy) > 12) continue;
let x = to.x, y = to.y;
for (let k = 0; k < offs.length; k++) {
const [ox, oy] = offs[(i + k) % offs.length];
if (ok(to.x + ox, to.y + oy)) { x = to.x + ox; y = to.y + oy; break; }
}
i++;
this.placeSession(m, to.map, x, y, to.dir, true);
}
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


placeSession(s, mapId, x, y, dir, notify = true, opts = {}) {

noteDungeonEntry(s, { map: s.map, x: s.x, y: s.y, dir: s.dir }, mapId);

notePyramidMove(this, s, mapId);

noteC9cMove(this, s, mapId);

noteC10aMove(this, s, mapId);

noteC10bMove(this, s, mapId);

noteSecretMove(this, s, mapId);

rivalHallEnter(this, s, mapId);
s.map = mapId;
s.x = x;
s.y = y;
s.dir = dir || s.dir;
s.posSeq++;
s.invuln = 1500;
s.stairGuard = null;
setFlying(s, !!opts.fly && canFlyMap(mapId));
if (notify) this.send(s, { t: 'setPos', map: mapId, x, y, dir: s.dir, seq: s.posSeq, fly: !!s.flying });
this.markDirty();
}


hostOf(s) {
const p = partyOf(this, s);
if (!p || p.members.length < 2 || p.leader === s.id) return null;
const leader = this.sessions.get(p.leader);
return leader?.char ? leader : null;
}


returnHome(s) {
const pos = validPos(s.char.soloPos);
delete s.char.soloPos;
this.markDirty();
if (!pos || (pos.map === s.map && Math.hypot(pos.x - s.x, pos.y - s.y) < 1)) return;
this.placeSession(s, pos.map, pos.x, pos.y, pos.dir || s.dir, true, { fly: !!pos.fly });
this.send(s, { t: 'toast', text: `${s.char.name}は自分の冒険にもどった！\n（パーティーに入る前の場所へ）` });
this.broadcastPlayers();
}



prayDest(s) {
const own = this.hostOf(s)?.char.spawn || s.char?.spawn;
if (!own || typeof own.map !== 'string' || !MAPS[own.map] || /^(tm_|sd_)/.test(own.map)) return null;
const sp = layoutFix(own);
const at = standSpot(MAPS[sp.map], sp.x, sp.y, this.hasFlagFn(s));
return { map: sp.map, x: at.x, y: at.y, dir: 'down' };
}


respawn(s, note = '') {

if (secretRespawn(this, s, note)) return;

if (c10dRespawn(this, s, note)) return;


const home = this.hostOf(s)?.char || s.char;
const wake = wakeSpot(home, s.map);
const own = home.spawn || s.char.spawn;
const sp = wake || (own && MAPS[own.map] ? layoutFix(own) : { map: 'overworld', x: POS.villageChurch[0] + 0.5, y: POS.villageChurch[1] + 0.5 });

const at = standSpot(MAPS[sp.map], sp.x, sp.y, this.hasFlagFn(s));
fullHeal(s.char);
this.placeSession(s, sp.map, at.x, at.y, 'down', true);
this.send(s, { t: 'toast', text: `${s.char.name}は${wake ? wake.name : '祈りの場所'}で目を覚ました。\n「無理はいけませんよ」${note ? `\n${note}` : ''}`, afterBattle: true });
}

mapKind(id) { return MAPS[id]?.kind; }


onTouch(s, msg) {
if (s.busy || s.invuln > 0 || s.flying) return;
const ms = this.mapStates.get(s.map);
const sym = ms?.symbols.get(msg.id);
if (!sym || sym.busy || sym.stun > 0) return;

if (!symbolVisible(sym, isNightFor(this, s))) return;
if (Math.hypot(sym.x - s.x, sym.y - s.y) > 2.5) return;
const zone = MAPS[s.map].zoneAt(Math.floor(s.x), Math.floor(s.y));
if (zone.startsWith('safe')) return;

if (sym.qv) { qvTouch(this, s, sym); return; }
startFieldBattle(this, s, sym);
}


onInteract(s, msg) {
if (s.busy || s.flying) return;
const map = MAPS[s.map];

const hasFlag = this.hasFlagFn(s);
if (msg.kind === 'npc') {
const n = map.npcById[msg.id];
if (!n || !condOk(n.show, hasFlag)) return;
const reach = (n.wander || 0) + (n.big ? 3.5 : 2.6);
if (Math.hypot(n.x + 0.5 - s.x, n.y + 0.5 - s.y) > reach + 1.5) return;
runScript(this, s, n.script);
return;
}
if (msg.kind !== 'tile') return;
const tx = Math.floor(msg.x), ty = Math.floor(msg.y);
if (Math.hypot(tx + 0.5 - s.x, ty + 0.5 - s.y) > 3) return;

if (c11aInteract(this, s, tx, ty)) return;

if (c11bInteract(this, s, tx, ty)) return;

if (c11cInteract(this, s, tx, ty)) return;
const key = ty * map.w + tx;

const chest = map.chestAt.get(key);
if (chest && condOk(chest.show, hasFlag) && !(chestVanishes(map) && s.char.chests[chest.id])) return this.openChest(s, chest);

const fc = fieldChestNear(this.mapStates.get(s.map), s, tx, ty);
if (fc) {
missionChest(this, s); // 家族ミッション（いっしょに 宝箱）
return runSteps(this, s, openFieldChest(this, s, mapState(this, s.map), fc));
}

const medal = medalSearchSteps(this, s, tx, ty);
if (medal) return runSteps(this, s, medal);

const sp = this.sparkleNear(s, map, tx, ty);
if (sp?.medal) {
const st = medalSearchSteps(this, s, sp.x, sp.y);
if (st) return runSteps(this, s, st);
} else if (sp) return this.pickSparkle(s, sp);

if (tryTreasureDig(this, s, tx, ty)) return;

const act = map.actionAt?.get(key);
if (act && condOk(act.show, hasFlag)) return runScript(this, s, act.script);
const tile = effectiveTile(map, tx, ty, this.hasFlagFn(s));

if (tile === T.SIGN) {
const sign = map.signAt.get(key);
if (sign) return runSteps(this, s, [['say', null, sign.text]]);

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
}

openChest(s, chest) {
const c = s.char;

if (chest.script) return runScript(this, s, chest.script);

const c9c = !c.chests[chest.id] && c9cChestSteps(this, s, chest);
if (c9c) return runSteps(this, s, c9c);
if (c.chests[chest.id]) return runSteps(this, s, [['say', null, '宝箱は空っぽだ。']]);
if (chest.medal) return runSteps(this, s, medalChestSteps(this, s, chest));

if (chest.egg) {
missionChest(this, s);
return runSteps(this, s, eggChestSteps(this, s, chest));
}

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


onMenu(s, msg) {
if (msg.action === 'tmap') return treasureMenu(this, s, msg);
if (msg.action === 'egg') return eggMenu(this, s, msg);

if (msg.action === 'c10Hold') return c10aHold(this, s, msg.on);
menuAction(this, s, msg);
}


onParty(s, msg) {
const p = partyOf(this, s);
switch (msg.action) {
case 'invite': {
const t = this.sessions.get(msg.sid);
if (!t || !t.inWorld || t === s) return;
if (p.leader !== s.id) return this.send(s, { t: 'toast', text: 'さそえるのはリーダーだけです' });
if (p.members.length >= PARTY_MAX) return this.send(s, { t: 'toast', text: `パーティーがいっぱいです（${PARTY_MAX}人まで）` });
t.invitedBy = { sid: s.id, partyId: p.id, at: this.now() };
this.send(t, { t: 'invite', from: s.char.name, sid: s.id });
this.send(s, { t: 'toast', text: `${t.char.name}をパーティーにさそった！` });
return;
}
case 'accept': {
const inv = s.invitedBy;
s.invitedBy = null;
if (!inv) return;
const target = this.parties.get(inv.partyId);
const inviter = this.sessions.get(inv.sid);
if (!target || !inviter) return this.send(s, { t: 'toast', text: 'さそいが切れてしまった…' });
if (s.busy) return this.send(s, { t: 'toast', text: '今はパーティーに入れません' });
if (target.members.length >= PARTY_MAX) return this.send(s, { t: 'toast', text: `パーティーがいっぱいです（${PARTY_MAX}人まで）` });

this.leaveParty(s, true);

if (!s.char.soloPos) s.char.soloPos = posOf(s, s.flying ? { fly: true } : {});
const own = this.parties.get(s.partyId);
if (own) this.parties.delete(own.id);
target.members.push(s.id);
s.partyId = target.id;

syncParty(this, target);
this.sendParty(target);
this.broadcastToParty(target, { t: 'toast', text: `${s.char.name}がパーティーに加わった！` });

const leader = this.sessions.get(target.leader);
if (leader && leader !== s && leader.inWorld && (leader.map !== s.map || Math.hypot(leader.x - s.x, leader.y - s.y) > 6)) {
this.placeSession(s, leader.map, leader.x, leader.y, leader.dir, true, { fly: !!leader.flying });
this.send(s, { t: 'toast', text: `${leader.char.name}のところへ移動した！` });
this.broadcastPlayers();
}
return;
}
case 'decline': {
const inv = s.invitedBy;
s.invitedBy = null;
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
const st = partyState(this, p);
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
s.level = s.char.level;
this.send(s, { t: 'self', char: s.char });
}


onChat(s, msg) {
const text = String(msg.text || '').replace(/[<>]/g, '').slice(0, 80).trim();
const stamp = msg.stamp ? String(msg.stamp).slice(0, 12) : null;
if (!text && !stamp) return;

this.broadcast({ t: 'chat', from: chatName(s.char), sid: s.id, text, stamp });
}

onExplored(s, msg) {
if (!MAPS[msg.map] || typeof msg.data !== 'string' || msg.data.length > 20000) return;
if (MAPS[msg.map].noExplore) return; // 第91回 A班: 大地の下は「行った 所」を 取らない（地図は 柱の 明るさ）
s.char.explored = s.char.explored || {};
s.char.explored[msg.map] = msg.data;
this.markDirty();
}


tick(dt) {

for (const ctx of [...this.battles.values()]) {
try {
battleTick(this, ctx, dt);
ctx.errors = 0;
} catch (e) {

ctx.errors = (ctx.errors || 0) + 1;
if (ctx.errors === 1) console.error('battle error', e);
if (ctx.errors >= BATTLE_ERROR_LIMIT && this.battles.get(ctx.id) === ctx) abortBattle(this, ctx);
}
}

tickMonLive(this);

const now = this.now();
for (const s of [...this.sessions.values()]) {
if (s.away && now - s.awayAt > this.awayMs) {
this.leaveWorld(s);
this.sessions.delete(s.id);
}
}

const byMap = new Map();
for (const s of this.sessions.values()) {
if (!s.inWorld) continue;
if (s.invuln > 0) s.invuln -= dt;

if (s.evoCheck && !s.busy && !s.away && !(s.reading && s.invuln > 0)) {
s.evoCheck = false;
checkEvolve(this, s);
}

if (s.bossHint && !s.busy && !s.away && !(s.reading && s.invuln > 0)) bossHintCheck(this, s);

if (s.char?.befriendWait !== undefined) checkBefriendWait(this, s);

s.night = isNightFor(this, s);

if (s.char?.soloPos && !s.busy && !s.away && (partyOf(this, s)?.members.length || 1) < 2) this.returnHome(s);
if (!byMap.has(s.map)) byMap.set(s.map, []);
byMap.get(s.map).push(s);
}

tickC10a(this, dt);

tickC10b(this);

tickC10c(this);

tickC11a(this);

tickC11c(this, dt);

tickC11d(this);

for (const [mapId, players] of byMap) {
const ms = mapState(this, mapId);
spawnSymbols(this, ms, dt, players);
moveSymbols(this, ms, dt, players.filter((p) => !p.away));

tickFieldChests(this, ms, dt, players);

qvTick(this, ms, players, dt);
}
pruneTreasureStates(this, byMap);
pruneSecretStates(this, byMap);

this.snapTimer += dt;
if (this.snapTimer >= 100) {
this.snapTimer = 0;
for (const [mapId, players] of byMap) {
const ms = mapState(this, mapId);

const syms = { day: symbolSnapshot(ms, false), night: symbolSnapshot(ms, true) };
const ps = players.map((p) => ({
sid: p.id, name: p.char.name, look: p.char.look, job: p.char.job, eq: equipLook(p.char), x: Math.round(p.x * 100) / 100, y: Math.round(p.y * 100) / 100,
dir: p.dir, mv: p.moving ? 1 : 0, b: p.busy === 'battle' ? 1 : 0, pid: p.partyId, aw: p.away ? 1 : 0,
fl: this.followerLooks(p), wg: wagonLook(this, p),

...(c9cFlipSnap(p) ? { fp: 1 } : {}),

...(p.flying ? { air: 1, ride: ridingAlong(this, p) ? 1 : 0 } : {}),

...(p.flying && p.char.flags?.c3_dragon ? { mt: p.char.flags?.c5_wings ? 'star_dragon' : 'dragon' } : {}),

...(vehicleSnap(p) ? { vh: vehicleSnap(p) } : {}),
}));
for (const p of players) {
const fc = fieldChestSnap(p, ms);
const c9a = c9aSnap(this, p); // 第90回 A班: 光の輪（パーティーの 明かり）
const c9d = c9dSnap(this, p); // 第93回 A班: スピカと ふた手に（スピカの いる 石・鳴って いる 石・ランプ）
const c10 = c10aSnap(this, p); // 第94回 A班: 溶岩に 追われる（その 人の 溶岩）
const c10b = c10bSnap(this, p); // 第95回 A班: 水の 高さ・こっそり（その 人の 見はり）
const c10c = c10cSnap(this, p); // 第97回 A班: 音の 橋（パーティーの 橋）
const c11a = c11aSnap(this, p); // 第100回 A班: ひとふで書きの 星座（パーティーの 光った 線・助け）
const c11b = c11bSnap(this, p); // 第102回 A班: おもてと うらの 助け（ホタルが 光らせる 所）
const c11c = c11cSnap(this, p); // 第103回 A班: アルゴルの 台・家族の 台・見はりの カード・助け
const c11d = c11dSnap(this, p); // 第104回 A班: 音の 間（鳴らした 数・次の 台・じゅんが 光る）
this.send(p, { t: 'snap', map: mapId, players: ps.filter((x) => x.sid !== p.id), syms: qvSyms(this, p, p.night ? syms.night : syms.day), ...(fc ? { fc } : {}), ...(c9a ? { c9a } : {}), ...(c9d ? { c9d } : {}), ...(c10 ? { c10 } : {}), ...(c10b ? { c10b } : {}), ...(c10c ? { c10c } : {}), ...(c11a ? { c11a } : {}), ...(c11b ? { c11b } : {}), ...(c11c ? { c11c } : {}), ...(c11d ? { c11d } : {}) });
}
}
}

if (this.dirty) {
this.saveTimer += dt;
if (this.saveTimer > 3000) this.saveNow();
}
}

followerLooks(s) {
const p = partyOf(this, s);
if (!p || p.leader !== s.id) return [];
return [
...p.supports.map((x) => ({ look: x.char.look, job: x.char.job, eq: equipLook(x.char), mon: colorMon(x.char.species, x.char.color), name: x.char.name })),
...p.guests.map((g) => ({ look: g.char.look, job: g.char.job, eq: equipLook(g.char), name: g.char.name, guest: g.id })),


...(spicaFollows(s) && spicaWalks9d(this, s) ? [spicaLook()] : []),

...(c11cAlgolFollows(this, s) ? [{ algol: true, guest: 'algol', name: 'アルゴル' }] : []),
];
}

markDirty() {
this.dirty = true;
}


saveNow(opts) {
this.saveTimer = 0;
if (!this.dirty) return;
this.dirty = false;

for (const s of this.sessions.values()) {
if (s.inWorld && s.char && !s.busy) s.char.pos = posOf(s);
}
try {
this.storage?.save?.(this.data, opts);
} catch (e) {
this.log('save error', e);
}
}
}



export function equipLook(c) {
return shownEquipKey(c);
}


export function posOf(s, extra = {}) {
const lv = MAPS[s.map]?.layoutVer;
return { map: s.map, x: s.x, y: s.y, dir: s.dir, ...(lv ? { lv } : {}), ...extra };
}


export function layoutFix(pos) {
const m = MAPS[pos?.map];
if (!m?.layoutVer || pos.lv === m.layoutVer || !m.layoutArrive) return pos;
return { map: pos.map, x: m.layoutArrive.x, y: m.layoutArrive.y, dir: m.layoutArrive.dir || pos.dir || 'down', lv: m.layoutVer, ...(pos.fly ? { fly: true } : {}) };
}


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

if (!c.battleSettings.waitSet) c.battleSettings.wait = true;

delete c.battleSettings.autoDual;

if (c.flags.c1_clear && !c.flags.c2_start && /続きはアップデート/.test(c.objective || '')) c.objective = CH1_CLEAR_OBJECTIVE;

migrateSky(c);

migrateCh4(c);

repairObjective(c);
ensureCompanions(c);


migrateCmdOffAll(c);

migrateTacticsAll(c);

fixBodyJob(c);
for (const e of c.companions || []) fixBodyJob(e?.char);
normalizeTreasure(c);
ensureTmClears(c); // 第37回 B: 宝の地図の クリア数（data/casino-tier.js）
}
