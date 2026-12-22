
import { applyHand } from './ui/hand.js?v=d0c8a3112ff6';
import { bindLayout } from './ui/layout.js?v=d0c8a3112ff6';
import { Input } from './input.js?v=d0c8a3112ff6';
import { GameAudio, _TRACKS } from './audio.js?v=d0c8a3112ff6';

import { SceneAudio } from './audio-scene.js?v=d0c8a3112ff6';
import { MONSTERS } from '../shared/data/monsters.js?v=d0c8a3112ff6';
import { Field } from './field.js?v=d0c8a3112ff6';
import { Hud, STAMPS } from './ui/hud.js?v=d0c8a3112ff6';
import { FieldMenu, openWorldMap } from './ui/menu.js?v=d0c8a3112ff6';
import { ScriptPlayer, wait } from './ui/script.js?v=d0c8a3112ff6';
import { BattleScene } from './battle.js?v=d0c8a3112ff6';
import { showTitle, showLogin, showSelect, showCreate, showLoading, saveWhere } from './ui/title.js?v=d0c8a3112ff6';
import { showServerDown } from './ui/syncui.js?v=d0c8a3112ff6';
import { toast, confirmBox, el } from './ui/dom.js?v=d0c8a3112ff6';
import { MAPS } from '../shared/maps/index.js?v=d0c8a3112ff6';
import { applyBattlePrefs, applyUiFont } from './prefs.js?v=d0c8a3112ff6';
import { SkyClient } from './sky.js?v=d0c8a3112ff6';

import { QuickButton } from './ui/quick-item.js?v=d0c8a3112ff6';

import { FollowButton } from './ui/follow-btn.js?v=d0c8a3112ff6';

import { C9dCallButton } from './c9d-view.js?v=d0c8a3112ff6';

import { C10aLavaHud } from './c10a-view.js?v=d0c8a3112ff6';

import { C10bHud } from './c10b-view.js?v=d0c8a3112ff6';
import { C10cHud } from './c10c-view.js?v=d0c8a3112ff6';
import { HuntButton } from './ui/sources.js?v=d0c8a3112ff6';
import { reportError } from './errlog.js?v=d0c8a3112ff6';

import { onBoardMsg, boardOnEnter } from './ui/family-board.js?v=d0c8a3112ff6';

import { onMonLive } from './ui/monarena-live.js?v=d0c8a3112ff6';


import { JoinButton } from './ui/join-btn.js?v=d0c8a3112ff6';

export class Game {
constructor(net) {
this.net = net;
this.input = new Input();
this.audio = new GameAudio();

this.audio.placeOf = () => this.field?.areaName?.();
this.sceneAudio = new SceneAudio(this.audio, { tracks: _TRACKS, maps: MAPS, monsters: MONSTERS });
this.field = new Field(this);
this.hud = new Hud(this);

this.sky = new SkyClient(this);

this.quick = new QuickButton(this);
this.followBtn = new FollowButton(this);
this.c9dCallBtn = new C9dCallButton(this);
this.c10LavaHud = new C10aLavaHud(this);
this.c10bHud = new C10bHud(this);
this.c10cHud = new C10cHud(this); // 第97回 A班: 音の 橋の 色（●●○○○）
this.joinBtn = new JoinButton(this);
this.huntBtn = new HuntButton(this); // 第64回 ⑥a: 素材を 落とす 魔物を さがす
this.menu = new FieldMenu(this);
this.script = new ScriptPlayer(this);
this.state = 'boot';
this.me = null;
this.party = null;
this.players = [];
this.busy = false;
this.menuOpen = false;
this.follow = false;
this.posSeq = 0;
this.invulnUntil = 0;
this.exploredTimer = 0;
this.bgmTimer = 0;
this.titleStars = null;
this.waiters = new Set(); // 返事を まっている もの（ui/syncui.js の request）
this.input.fieldHandler = (a) => this.onFieldAction(a);

this.input.onStack = () => this.updatePad();
net.on((m) => this.onMessage(m));
net.onStatus((s) => {
this.hud.setConnection(s);
this.onNetStatus(s);
});

net.local?.cloud?.onChange((st) => this.onCloudState(st));
try { if (localStorage.getItem('kizuna_bigtext')) document.body.classList.add('big-text'); } catch { /* */ }
applyHand(); // 第64回: たて持ちの ボタンの ならび（ui/hand.js）
bindLayout(); // 第67回: 自分で ならべた ボタン（ui/layout.js。たて・よこ 別々）
applyUiFont();
applyBattlePrefs();

const kick = () => this.audio.resumeIfNeeded();
addEventListener('touchend', kick, { passive: true });
addEventListener('pointerup', kick);
addEventListener('keydown', kick);
document.addEventListener('visibilitychange', () => {
if (document.hidden) return;
this.audio.resumeIfNeeded();
if (this.inWorld) this.keepAwake(true);

if (this.lostAt) {
this.lostAt = Date.now();
this.watchDown();
}
});
}

get inWorld() {
return !!this.me && ['field', 'battle', 'battle-intro'].includes(this.state);
}


get awakeOn() {
try { return localStorage.getItem('kizuna_awake') !== 'off'; } catch { return true; }
}

set awakeOn(on) {
try { localStorage.setItem('kizuna_awake', on ? 'on' : 'off'); } catch { /* */ }
this.keepAwake(on && this.inWorld);
}

async keepAwake(on) {
try {
if (on && this.awakeOn && !this.wakeLock && navigator.wakeLock && !document.hidden) {
const lock = await navigator.wakeLock.request('screen');
this.wakeLock = lock;
lock.addEventListener('release', () => { if (this.wakeLock === lock) this.wakeLock = null; });
} else if (!on && this.wakeLock) {
const lock = this.wakeLock;
this.wakeLock = null;
await lock.release();
}
} catch { /* ゆるされない ときは なにも しない */ }
}

start() {
this.state = 'title';
showTitle(this);

this.field.setView(this.field.savedView());
let last = performance.now();
const loop = (t) => {
const dt = Math.min(50, t - last);
last = t;
try {
this.frame(dt);
} catch (e) {
reportError(this, e, `frame:${this.state}`);
}
requestAnimationFrame(loop);
};
requestAnimationFrame(loop);

addEventListener('error', (ev) => reportError(this, ev.error || ev.message, 'window'));
addEventListener('unhandledrejection', (ev) => reportError(this, ev.reason, 'promise'));

window.__game = this;
}

afterTitle() {
if (this.net.mode === 'server') {
this.state = 'login';
if (this.welcomed) this.onWelcomeReady();
else showLogin(this);
} else {
this.state = 'select';

if (['loading', 'asking'].includes(this.net.local?.cloud?.state)) showLoading(this);
this.net.send({ t: 'hello' });
}
}


onNetStatus(st) {
if (st === 'ok') {
clearTimeout(this.downTimer);
this.lostAt = 0;
showServerDown(this, false);
return;
}

if (this.net.mode !== 'server' || st !== 'lost' || this.lostAt) return;
this.lostAt = Date.now();
this.watchDown();
}



watchDown() {
clearTimeout(this.downTimer);
if (!this.lostAt || this.net.status === 'ok' || document.hidden) return;
const left = (this.inWorld ? 15000 : 4000) - (Date.now() - this.lostAt);
if (left > 0) {
this.downTimer = setTimeout(() => this.watchDown(), left);
return;
}
showServerDown(this, true);
}

onCloudState(st) {
const label = document.querySelector('.title-save');
if (label) {
const w = saveWhere(this);
label.textContent = w.long;
label.className = `small ${w.warn ? 'warn' : 'muted'} title-save`;
}
if (this.state === 'select' && !this.welcomed && ['loading', 'asking'].includes(st)) showLoading(this);
if (this.state === 'select' && this.welcomed && !document.querySelector('.create, .transfer-panel, .modal-back')) showSelect(this, this.chars || []);
if (st === 'error' && !this.cloudErrorShown) {
this.cloudErrorShown = true;
toast('今はclaude.aiにセーブできません。このブラウザには残っているので、そのまま遊べます', 6000);
}
if (st === 'readonly') toast('見るだけの共有なので、claude.aiにはセーブできません（このブラウザだけにセーブします）', 7000);
}


frame(dt) {
this.input.update();
this.input.prune();
const inField = this.state === 'field';
const touchEl = document.getElementById('touch');
this.updatePad();
const hideTouch = !(inField && this.input.touch && !this.menuOpen) || this.padShown;
if (hideTouch && !touchEl.hidden) this.input.releaseTouch();
touchEl.hidden = hideTouch;

this.c10bHud.update();
this.c10cHud.update();
if (inField) {
const canMove = !this.busy && !this.menuOpen && !this.input.busy;
this.watchStuck(dt, canMove);
this.sky.update(dt);
this.quick.update();
this.followBtn.update();
this.c9dCallBtn.update();
this.c10LavaHud.update();
this.joinBtn.update();
this.huntBtn.update();
this.field.update(dt, { dir: this.input.dir, canMove, run: this.input.run });
this.field.render();
this.hud.update(dt);
this.bgmTimer -= dt;
if (this.bgmTimer <= 0 && !this.busy) {
this.bgmTimer = 600;
this.audio.play(this.field.areaBgm());
}
this.syncSceneAudio();
this.exploredTimer -= dt;
if (this.exploredTimer <= 0 && this.field.exploredDirty) {
this.exploredTimer = 12000;
this.field.exploredDirty = false;

if (this.field.explored[this.field.mapId]) this.net.send({ t: 'explored', map: this.field.mapId, data: this.field.exploredB64() });
}
} else if (this.state === 'battle' || this.state === 'battle-intro') {
this.battle?.update(dt);
this.watchBattle();

this.noBattleT = this.battle ? 0 : (this.noBattleT || 0) + dt;
if (this.noBattleT > 8000) {
this.noBattleT = 0;
reportError(this, new Error('battle state without scene'), 'stuck:battle');
this.rescue();
}
} else {

this.sceneAudio.setAmbience(null);
this.drawTitleBg(dt);
}
}


updatePad() {
const inp = this.input;
const on = !!(inp.touch && inp.padEl && inp.padOn && inp.padWanted && !['battle', 'battle-intro', 'boot'].includes(this.state) && !document.querySelector('.sync-cover'));
if (on === !!this.padShown) return;
this.padShown = on;
if (!on) inp.stopPad?.();
inp.padEl.hidden = !on;
document.body.classList.toggle('pad-on', on);
}

drawTitleBg(dt) {
const f = this.field;
const x = f.ctx;
const W = f.vw, H = f.vh;
if (!this.titleStars || this.titleStars.w !== W) {
this.titleStars = { w: W, list: Array.from({ length: 90 }, () => ({ x: Math.random() * W, y: Math.random() * H * 0.75, p: Math.random() * 6, s: Math.random() < 0.15 ? 2 : 1 })), t: 0, shoot: null };
}
const st = this.titleStars;
st.t += dt;
const g = x.createLinearGradient(0, 0, 0, H);
g.addColorStop(0, '#05071a');
g.addColorStop(0.7, '#1a1a52');
g.addColorStop(1, '#3a2a6a');
x.fillStyle = g;
x.fillRect(0, 0, W, H);
for (const s of st.list) {
const tw = (Math.sin(st.t / 500 + s.p) + 1) / 2;
x.fillStyle = tw > 0.6 ? '#ffffff' : '#9aa8ff';
x.fillRect(Math.round(s.x), Math.round(s.y), s.s, s.s);
}
if (!st.shoot && Math.random() < dt / 2500) st.shoot = { x: Math.random() * W * 0.7 + W * 0.2, y: Math.random() * H * 0.3, a: 0 };
if (st.shoot) {
st.shoot.a += dt;
const k = st.shoot.a / 700;
x.fillStyle = '#fff6d8';
for (let i = 0; i < 12; i++) x.fillRect(Math.round(st.shoot.x - (k * 120) + i * 2), Math.round(st.shoot.y + (k * 60) - i), 1, 1);
if (k > 1) st.shoot = null;
}

x.fillStyle = '#0c0a24';
for (let px = 0; px < W; px++) {
const h = 20 + Math.abs(Math.sin(px * 0.02) * 26) + Math.abs(Math.sin(px * 0.07) * 8);
x.fillRect(px, H - h, 1, h);
}
x.fillStyle = '#ffd66b';
for (let i = 0; i < 6; i++) x.fillRect(Math.round(W * (0.15 + i * 0.13)), H - 14 - (i % 2) * 4, 2, 2);
}


onFieldAction(a) {

if (this.state === 'field' && this.busy && (a === 'a' || a === 'b') && this.script.advance) {
this.script.advance();
return;
}
if (this.state !== 'field' || this.busy || this.menuOpen) return;
if (a === 'a') this.field.interact();
else if (a === 'b' || a === 'menu') this.openMenu();
else if (a === 'map') openWorldMap(this);
else if (a === 'chat') this.hud.chatInput();
else if (a === 'fly') this.sky.toggle();
else if (a === 'ride') this.sky.padButton();
else if (a === 'quick') this.quick.use();
}

openMenu(section) {
if (this.state !== 'field' || this.busy || this.menuOpen) return;
this.audio.sfx('confirm');
this.menu.open();
if (section) {
const idx = this.menu.menu.items.findIndex((it) => it.value === section);
if (idx >= 0) {
this.menu.menu.idx = idx;
this.menu.menu.updateSel();
this.menu.preview(section);
}
}
}


fade(out) {
const c = document.getElementById('curtain');
c.classList.remove('flash');
c.classList.toggle('on', out);
return wait(480);
}

async flash() {
const c = document.getElementById('curtain');
const was = c.classList.contains('on');
c.classList.add('flash', 'on');
await wait(140);
c.classList.remove('on');
await wait(140);
c.classList.remove('flash');
if (was) c.classList.add('on');
}

applyPos(map, x, y, dir, seq, fly = false) {
if (seq !== undefined) this.posSeq = seq;
this.sky.setFlying(fly);
const changed = this.field.mapId !== map;
this.field.setMap(map, x, y, dir);
this.field.lastSent = { x, y, moving: false };
if (changed) {
this.audio.sfx('stairs');
this.hud.lastArea = null;
}
}

setObjective(text) {
if (this.me) this.me.objective = text;
this.refreshObjective();
}


visitingLeader() {
const p = this.party;
if (!p || (p.members?.length || 0) < 2 || !this.sid || p.leader === this.sid) return null;
return p.members.find((m) => m.sid === p.leader) || null;
}

refreshObjective() {
const leader = this.visitingLeader();
if (leader) this.hud.setObjective(this.party.objective, leader.name);
else this.hud.setObjective(this.me?.objective);
}

async quitToTitle() {
this.net.send({ t: 'quit' });
this.leaveField();
this.state = 'select';
}

leaveField() {
this.waitNote(false);
this.field.clearLabels();
this.hud.show(false);
document.getElementById('ui').innerHTML = '';
this.me = null;
this.keepAwake(false);
}

waitBattleClosed() {
if (this.state !== 'battle' && !this.battleClosing) return Promise.resolve();
return new Promise((r) => { this.battleWaiters = (this.battleWaiters || []).concat(r); });
}


async onMessage(m) {
for (const w of [...this.waiters]) w(m);
switch (m.t) {
case '_open':
if (this.pwSent || this.me) {
let pw = '';
try { pw = localStorage.getItem('kizuna_pw') || ''; } catch { /* */ }
this.net.send({ t: 'hello', pw });
}
break;
case '_close':
break;
case 'welcome':
this.welcomed = true;
this.chars = m.chars;
this.timeOffset = (m.serverTime || Date.now()) - Date.now();
this.pwSent = true;
if (this.me && this.lastCharId) {
this.net.send({ t: 'play', id: this.lastCharId });
return;
}
if (this.state === 'login' || this.state === 'select') this.onWelcomeReady();
break;
case 'helloFail':

if (!m.code) {
try { localStorage.removeItem('kizuna_pw'); } catch { /* */ }
}
if (this.state !== 'title') showLogin(this, m.reason, m.code);
break;
case 'chars':
this.chars = m.chars;
if (this.state === 'select' && !this.pendingPlay && !document.querySelector('.create, .transfer-panel')) showSelect(this, m.chars);
break;
case 'exportCode':
case 'importResult':
this.transferWaiter?.(m);
break;
case 'charCreated':
if (this.pendingPlay) {
this.pendingPlay = false;
this.net.send({ t: 'play', id: m.id });
}
break;
case 'enter': return this.onEnter(m);
case 'self': {
const prevJob = this.me?.job;
this.me = m.char;

if (m.char?.objective !== undefined) this.refreshObjective();
this.hud.renderParty();
this.menu.refresh();
if (prevJob && prevJob !== m.char.job) this.hud.renderParty();
break;
}
case 'party':
this.party = m.party;
this.worldFlagSet = Array.isArray(m.party?.worldFlags) ? new Set(m.party.worldFlags) : null;
this.worldVisited = Array.isArray(m.party?.worldVisited) ? new Set(m.party.worldVisited) : null;
this.worldTreasure = Array.isArray(m.party?.worldTreasure) ? m.party.worldTreasure : null;
this.sky.onParty(m.party);
this.hud.renderParty();
this.refreshObjective();
this.menu.refresh();
break;
case 'players':
this.players = m.players;
break;
case 'setPos':
this.applyPos(m.map, m.x, m.y, m.dir, m.seq, m.fly);
break;
case 'fly':
this.sky.onFly(m);
break;
case 'flyAsk':
this.sky.onAsk(m);
break;
case 'flyAskEnd':
this.sky.onAskEnd(m);
break;
case 'clock':
this.sky.onClock(m);
break;
case 'snap':
this.field.onSnap(m);
break;
case 'hurt':

this.onHurt(m);
break;
case 'script':
this.scriptEnded = false;
{

const n = this.battleCount || 0;
await this.waitBattleClosed();
if (m.spectator && n !== (this.battleCount || 0)) m.skip = true;
}

this.watchRun = m.spectator ? m.runId : null;
this.script.enqueue(m);
break;
case 'scriptEnd':
await this.waitBattleClosed();
if (m.runId === undefined || m.runId === this.watchRun) this.watchRun = null;

if (m.cut) this.clearScene();
this.scriptEnded = true;
if (!this.script.running) this.endScript();
break;
case 'svcRes':
if (this.svcWaiter) {
const w = this.svcWaiter;
this.svcWaiter = null;
w(m);
}
break;
case 'menuRes': {

const w = this.menuWaiter;
this.menuWaiter = null;
let shown = false;
try { shown = !!w?.(m); } catch (e) { console.error(e); }
if (m.text && !shown) toast(m.text);
this.audio.sfx(m.ok ? 'confirm' : 'buzz');
break;
}

case 'monLive':
onMonLive(this, m);
break;
case 'battleStart': return this.onBattleStart(m);
case 'battleEv':

if (this.battleEvBuf) this.battleEvBuf.push(m);
else this.battle?.onEvents(m.evs);
break;
case 'battleRej':
toast(m.reason);
this.audio.sfx('buzz');
this.battle?.onReject();
break;
case 'battleEnd': return this.onBattleEnd(m);

case 'resultClose':
if (this.battle && (m.id === undefined || this.battle.id === m.id)) this.battle.leaderClose();
break;
case 'invite': {

for (let i = 0; i < 600 && (this.state !== 'field' || this.busy || this.menuOpen); i++) await wait(200);
if (this.state !== 'field') break;
this.audio.sfx('join');
const ok = await confirmBox(this.input, `${m.from}からパーティーのおさそいが来た！\n一緒に冒険する？\n（${m.from}のストーリーを手伝うよ。自分のストーリーは進まないけど、レベルやお金はもらえる）`, '入る！', '今はいい', (x) => this.audio.sfx(x));
this.net.send({ t: 'party', action: ok ? 'accept' : 'decline' });
break;
}
case 'toast':

if (m.afterBattle && (this.state === 'battle' || this.battleClosing)) this.waitBattleClosed().then(() => {
if (m.sfx) this.audio.sfx(m.sfx);
toast(m.text, 6000);
});
else {
if (m.sfx) this.audio.sfx(m.sfx);
toast(m.text, m.afterBattle ? 6000 : undefined);
}
break;
case 'chat':
this.hud.addChat(m.from, m.text, m.stamp);
if (this.state === 'field') this.field.bubble(m.sid === this.sid ? this.sid : m.sid, m.stamp || m.text);
this.audio.sfx('stamp');
break;

case 'fboardNew': case 'fboardList': case 'fboardLast':
onBoardMsg(this, m);
break;
case 'joined':
toast(`${m.name}が冒険にやって来た！`);
break;
case 'left':
toast(`${m.name}が一休みしている`);
break;
case 'kicked':
toast(m.text, 6000);
this.leaveField();
this.state = 'select';
this.net.send({ t: 'hello', pw: (() => { try { return localStorage.getItem('kizuna_pw') || ''; } catch { return ''; } })() });
break;
case 'error':
toast(m.text);
this.audio.sfx('buzz');
if (this.state === 'select' && this.pendingPlay) {
this.pendingPlay = false;
showCreate(this);
}
break;
default:
}
}






watchStuck(dt, canMove) {

const now = performance.now();
const w = this.stuckT || (this.stuckT = {});
const ui = document.getElementById('ui');

const shown = [...ui.children].some((x) => !x.hidden && x.id !== 'rescue' && x.getClientRects().length > 0);
const curtain = document.getElementById('curtain');
const dark = curtain?.classList.contains('on');
const since = (k, on) => { w[k] = on ? (w[k] || now) : 0; return w[k] ? now - w[k] : 0; };



const waiting = !!this.watchRun && this.busy && !this.script.running;
if (since('busy', this.busy && !waiting && !this.script.running && !this.battleClosing) > 3000) {
w.busy = 0;
reportError(this, new Error('busy without script'), 'stuck:busy');
this.endScript();
}
if (since('input', !this.busy && this.input.busy && !shown) > 3000) {
w.input = 0;
reportError(this, new Error('input handler without window'), 'stuck:input');
this.input.stack.length = 0;
}
if (since('menu', this.menuOpen && !shown) > 3000) {
w.menu = 0;
reportError(this, new Error('menu flag without window'), 'stuck:menu');
this.menu.close();
this.menuOpen = false;
}
if (since('ride', !!this.field.riding && !this.busy) > 3000) {
w.ride = 0;
reportError(this, new Error('cart ride outside script'), 'stuck:ride');
const r = this.field.riding;
this.field.riding = null;
r?.resolve?.();
}
if (since('dark', dark && !this.busy && !this.battleClosing) > 3000) {
w.dark = 0;
curtain.classList.remove('on', 'flash');
}


const still = since('still', this.busy && this.script.running && !shown && !this.script.rolling);
const push = since('push', !canMove && !shown && !!(this.input.dir.x || this.input.dir.y));

this.waitNote(since('note', waiting && !shown && !this.battleClosing) > 2000);
const wait30 = since('waiting', waiting && !shown && !this.battleClosing);
if (still > 15000 || push > 4000 || wait30 > 30000) this.showRescue();
else if (canMove && this.rescueBtn && !this.rescueBtn.hidden) this.rescueBtn.hidden = true;
}


watchBattle() {
const b = this.battle;

const lost = !!b && !b.ended && !b.destroyed && !this.battleClosing && !b.menu && !b.invite && !b.talkBusy?.() && b.readyQ.some((id) => {
const a = b.c.get(id);
return a && a.alive && a.ready && !a.auto && !(a.status || []).some((x) => x === 'sleep' || x === 'paralyze' || x === 'okashi' || x === 'nobose' || x === 'kinoko');
});
if (!lost) {
this.cmdLostAt = 0;
this.cmdRetried = false;
return;
}
const now = performance.now();
if (!this.cmdLostAt) this.cmdLostAt = now;
const t = now - this.cmdLostAt;
if (t > 8000) {
this.cmdLostAt = 0;
this.cmdRetried = false;
this.rescue();
} else if (t > 2500 && !this.cmdRetried) {
this.cmdRetried = true;
reportError(this, new Error('command window lost'), 'stuck:battlecmd');
b.nextCommand();
}
}


showRescue() {
if (!this.rescueBtn) {
this.rescueBtn = el('button', { id: 'rescue', class: 'win rescue-btn', text: '動けない時はここをタップ', onclick: () => this.rescue() });
document.getElementById('app').append(this.rescueBtn);
}
this.rescueBtn.hidden = false;
}



rescue() {
reportError(this, new Error(`rescue busy=${this.busy} menu=${this.menuOpen} input=${this.input.stack.length} script=${this.script.running}`), 'rescue');
if (this.rescueBtn) this.rescueBtn.hidden = true;
this.stuckT = null;
const f = this.field;
if (f) {
const r = f.riding;
f.riding = null;
r?.resolve?.();
f.slide = null;
f.lookAt = null;
f.hideMe = false;
f.stageView = null;
f.weatherOverride = null;
}
document.getElementById('curtain')?.classList.remove('on', 'flash');
this.resetUI();
if (this.state === 'field' || this.state === 'battle') this.net.send({ t: 'resync' });
toast('立てなおしています…');
}


clearScene() {
this.field?.actors?.clear();
this.field?.scriptHidden?.clear();
if (this.field) this.field.stageView = null;
}


waitNote(on) {
if (on === !!this.waitEl) return;
this.waitEl?.remove();
this.waitEl = on ? el('div', { class: 'win t wait-note', text: 'リーダーが読み終わるのを\n待っています' }) : null;
if (on) document.getElementById('toast')?.append(this.waitEl);
}

endScript() {
this.waitNote(false);
this.busy = false;
if (this.field) this.field.lookAt = null;
this.sky.scriptEnd();
this.scriptBgm = null;
this.field.nightOverride = null;
this.field.hideGuests = false;
this.field.hideMe = false;
this.field.stageView = null;
this.field.weatherOverride = null;
}


onHurt(m) {

if (m.kind === 'tremor') {
this.audio.sfx('rumble');
if (this.field) this.field.shakeT = 900;
return;
}
if (m.kind === 'rock') {
this.audio.sfx('hurt');
if (this.field) this.field.shakeT = 400;
const cr = document.getElementById('curtain');
cr.classList.add('hurt');
clearTimeout(this.hurtT);
this.hurtT = setTimeout(() => cr.classList.remove('hurt'), 180);
return;
}
this.audio.sfx('hurt');
const c = document.getElementById('curtain');
c.classList.add('hurt');
clearTimeout(this.hurtT);
this.hurtT = setTimeout(() => c.classList.remove('hurt'), 180);
const now = performance.now();
if (!(this.hurtToastAt > now - 20000)) {
this.hurtToastAt = now;
toast('あつい！溶岩の熱で、ダメージを受けた！\n（熱を防ぐ方法が、どこかにあるかもしれない…）', 4200);
}
}

onWelcomeReady() {
this.state = 'select';
showSelect(this, this.chars || []);
}


resetUI() {
this.menu.close();
this.script.reset();
this.input.stack.length = 0;
if (this.battle) {
try {
this.battle.destroy();
} catch (e) {
reportError(this, e, 'battle destroy');
}
this.battle = null;
}
this.battleClosing = false;
this.battleWaiters = []; // まえの だいほんは つかわない（サーバーが いまの ところを おくりなおす）
this.hud.stampBox = null;
document.getElementById('ui').innerHTML = '';
this.busy = false;
this.scriptEnded = false;
this.watchRun = null;
this.waitNote(false);
}

onEnter(m) {
this.resetUI();
this.me = m.char;
this.sid = m.sid;
this.lastCharId = m.char.id;
this.party = m.party;
this.worldFlagSet = Array.isArray(m.party?.worldFlags) ? new Set(m.party.worldFlags) : null;
this.worldVisited = Array.isArray(m.party?.worldVisited) ? new Set(m.party.worldVisited) : null;
this.worldTreasure = Array.isArray(m.party?.worldTreasure) ? m.party.worldTreasure : null;
this.players = m.players || [];
this.posSeq = m.posSeq || 0;

if (m.serverTime) this.timeOffset = m.serverTime - Date.now();
this.sky.onEnter(m);
this.busy = false;
this.state = 'field';
this.field.setMap(m.map, m.x, m.y, m.dir);
if (!m.inScript) this.clearScene();
this.hud.show(true);
this.hud.renderParty();
this.refreshObjective();
this.audio.play(this.field.areaBgm());
this.syncSceneAudio(true);
this.keepAwake(true);
if (m.rescued) toast('立てなおしました。動けるか、ためしてみてね', 5000);
else if (m.resumed) toast('つなぎ直しました。続きから遊べます');

for (const text of m.tavernNews || []) toast(text, 7000);
boardOnEnter(this);
for (const log of m.supportLog || []) {
toast(`${log.helper}の冒険を${log.count}回手伝って\n経験値${log.exp}と${log.gold}ゴールドをもらった！${log.level ? `\nレベルが${log.level}に上がった！` : ''}`, 6000);
}
if (this.net.mode === 'offline' && !this.saveWarned) {
this.saveWarned = true;
const cloud = this.net.local?.cloud;
import('./offline.js?v=d0c8a3112ff6').then(({ offlineStorage }) => {
offlineStorage.load();
if (cloud?.state === 'on') return;
if (!offlineStorage.ok) toast('このブラウザではセーブができないかもしれません', 5000);
else if (cloud?.inViewer && cloud.state === 'off') toast('claude.aiにセーブできないので、このブラウザだけにセーブします。ブラウザを閉じると消えることがあるので、大事なキャラは引っ越しコードをメモしておいてください', 8000);
});
}
}

async onBattleStart(m) {
this.battleCount = (this.battleCount || 0) + 1;
this.menu.close();
this.waitNote(false);
if (this.field) this.field.stageView = null;
this.script.skipForBattle();
this.closeFieldUI();
if (this.battle) {
this.battle.destroy();
this.battle = null;
}

const buf = [];
this.battleEvBuf = buf;
if (!m.resume) {
this.audio.sfx('encounter');
this.state = 'battle-intro';
await this.flash();
if (this.battleEvBuf === buf) document.getElementById('curtain')?.classList.remove('on'); // 飛ばした 場面の 暗転を のこさない
}
if (this.battleEvBuf !== buf) return; // その 間に べつの 戦いが はじまった
this.battleEvBuf = null;
this.hud.show(false);
this.field.clearLabels();
this.state = 'battle';
this.battle = new BattleScene(this, m);
for (const x of buf) if (!x.id || x.id === this.battle.id) this.battle.onEvents(x.evs);
}


syncSceneAudio(force = false) {
if (!this.field?.map || !this.field.me || this.sceneAudioBroken) return;
try {
this.sceneAudio.syncField(this, performance.now(), force);
} catch (e) {

this.sceneAudioBroken = true;
reportError(this, e, 'scene audio');
}
}

closeFieldUI() {
for (const p of document.querySelectorAll('#ui .panel, #ui .modal-back')) {
if (!p.classList.contains('dialog')) p.remove();
}
this.input.stack.length = 0;
}

async onBattleEnd(m) {

for (let i = 0; i < 40 && this.battleEvBuf && !this.battle; i++) await wait(50);
const b = this.battle;
if (!b) {
this.net.send({ t: 'resultDone' });
return;
}
this.battleClosing = true;

for (let i = 0; i < 100 && (b.queue.length || b.showing); i++) await wait(100);
await wait(300);


try {
await b.showResult(m);
} catch (e) {
reportError(this, e, 'result');
}

this.net.send({ t: 'resultDone' });

if (this.battle !== b) return;
await this.fade(true);
try {
b.destroy();
} catch (e) {
reportError(this, e, 'battle destroy');
}
this.battle = null;
this.state = 'field';
this.hud.show(true);
this.invulnUntil = performance.now() + 2500;
this.audio.play(this.scriptBgm && this.scriptBgm !== 'resume' ? this.scriptBgm : this.field.areaBgm(), { force: true });
this.syncSceneAudio(true);
await this.fade(false);
this.battleClosing = false;
const ws = this.battleWaiters || [];
this.battleWaiters = [];
for (const w of ws) w();
}
}
