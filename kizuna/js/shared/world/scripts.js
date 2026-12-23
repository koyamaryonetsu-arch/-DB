
import { clearWake } from './wake.js?v=fa5bfdad8296';
import { SCRIPTS, STORY_STEPS, STORY_SCRIPTS } from '../data/story.js?v=fa5bfdad8296';
import { ITEMS } from '../data/items.js?v=fa5bfdad8296';
import { addItem, removeItem, itemCount, hasKeyItem, fullHeal } from '../stats.js?v=fa5bfdad8296';
import { startFixedBattle } from './battles.js?v=fa5bfdad8296';
import { FIXED_ENCOUNTERS } from '../data/encounters.js?v=fa5bfdad8296';
import { partyOf, syncParty, ensureCompanions, recruitNpc, addMonsterCompanion, befriendLevel } from './party.js?v=fa5bfdad8296';
import { sayFarewell } from './farewell.js?v=fa5bfdad8296';

import { befriendFullSteps, rosterIsFull } from './farewell.js?v=fa5bfdad8296';
import { depositMonster, storeText } from './storage.js?v=fa5bfdad8296';
import { tavernInfo, ensureStorage } from './party.js?v=fa5bfdad8296';
import { MONSTERS } from '../data/monsters.js?v=fa5bfdad8296';
import { shareBefriend, dropBefriendWait } from './recruit-share.js?v=fa5bfdad8296';
import { openService } from './services.js?v=fa5bfdad8296';
import { isNightFor, advanceClock, fracFor } from './clock.js?v=fa5bfdad8296';
import { grantWagon, wagonChars, wagonHere } from './wagon.js?v=fa5bfdad8296';
import { GUESTS } from '../data/shops.js?v=fa5bfdad8296';
import { unstickAll } from './hazards.js?v=fa5bfdad8296';
import { MAPS, isBlocked } from '../maps/index.js?v=fa5bfdad8296';

import { pendingEvolve, evolveAskSteps, evolveScriptStep } from './evolve.js?v=fa5bfdad8296';

let runSeq = 1;






export function scriptCtx(s, owner = s, world = null) {
const c = s.char;
const o = owner.char;
return {
c,
name: c.name,
night: world ? isNightFor(world, owner) : false,
clock: world ? fracFor(world, owner) : null,
helper: s !== owner,
flag: (f) => !!o.flags[f],
has: (id) => hasKeyItem(o, id) || (ITEMS[id]?.type !== 'key' && itemCount(c, id) > 0),
count: (id) => (ITEMS[id]?.type === 'key' ? (hasKeyItem(o, id) ? 1 : 0) : itemCount(c, id)),
kills: (sp) => o.kills?.[sp] || 0,
quest: (k) => o.quests?.[k],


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

export class ScriptRun {
constructor(world, initiator, participants, steps, meta = {}) {
this.id = 'r' + (runSeq++);
this.world = world;
this.init = initiator;

this.owner = meta.owner || initiator;
this.parts = participants;
this.steps = steps;
this.meta = meta;
this.batch = [];
this.waiting = null;
this.aborted = false;
}

get everyone() { return this.parts.filter((m) => this.world.sessions.has(m.id)); }





async start() {
for (const m of this.everyone) {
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

if (!this.aborted) for (const m of this.everyone) m.evoCheck = true;

const p = partyOf(this.world, this.owner);
if (p && p.members.length > 1) this.world.sendParty(p);
for (const m of this.everyone) {
if (m.runId === this.id) {
m.runId = null;
if (m.busy === 'script') m.busy = null;
this.world.send(m, { t: 'scriptEnd', runId: this.id, ...(this.aborted ? { cut: true } : {}) });
this.world.sendSelf(m);
}
}

if (this.owner !== this.init && !this.everyone.includes(this.owner) && this.world.sessions.has(this.owner.id)) this.world.sendSelf(this.owner);
this.world.markDirty();
}

abort() {
this.aborted = true;
if (this.waiting) {
const w = this.waiting;
this.waiting = null;
w.resolve({ aborted: true });
}
}


ack(s, msg) {
if (!this.waiting) return;
if (s.id !== this.init.id) return;
const w = this.waiting;
this.waiting = null;
w.resolve(msg);
}

flush() {
if (!this.batch.length) return Promise.resolve({});
const steps = this.batch;
this.batch = [];
this.lastSteps = steps;
for (const m of this.everyone) {
this.world.send(m, { t: 'script', runId: this.id, steps, spectator: m.id !== this.init.id, who: this.init.char.name, by: this.init.id });
}
if (!this.world.sessions.has(this.init.id)) return Promise.resolve({ aborted: true });
return new Promise((resolve) => { this.waiting = { resolve }; });
}


resend(m) {
if (!this.waiting || !this.lastSteps) return;
this.world.send(m, { t: 'script', runId: this.id, steps: this.lastSteps, spectator: m.id !== this.init.id, who: this.init.char.name, by: this.init.id });
}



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
const all = this.everyone;
switch (op) {
case 'if': {
const ok = a[0](scriptCtx(this.init, this.owner, w));
await this.runSteps(ok ? a[1] || [] : a[2] || []);
break;
}
case 'choice': {


if (a[4] && typeof a[4] === 'object') this.batch.push(['choice', a[0], a[1], Array.isArray(a[3]) ? a[3] : null, a[4]]);
else this.batch.push(Array.isArray(a[3]) ? ['choice', a[0], a[1], a[3]] : ['choice', a[0], a[1]]);
const r = await this.flush();
if (r.aborted) return this.abort();
const idx = Math.max(0, Math.min(a[1].length - 1, Number(r.choice) || 0));
await this.runSteps(a[2][idx] || []);
break;
}
case 'askText': {


this.batch.push(['askText', String(a[0] || ''), { max: Math.max(1, Math.min(20, Number(a[1]?.max) || 8)), placeholder: String(a[1]?.placeholder || '') }]);
const r = await this.flush();
if (r.aborted) return this.abort();
this.lastText = typeof r.choice === 'string' ? r.choice.slice(0, 64) : '';
break;
}
case 'flag':
setStoryFlag(this.owner.char, a[0]);
break;
case 'unflag':

delete this.owner.char.flags[a[0]];
break;
case 'toggle': {

const c = this.owner.char;
if (c.flags[a[0]]) delete c.flags[a[0]];
else c.flags[a[0]] = true;
unstickAll(w, this.owner);
break;
}
case 'sync': {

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
const [id, n = 1] = a;

const key = ITEMS[id]?.type === 'key';
if (key) addItem(this.owner.char, id, n);
else for (const m of all) addItem(m.char, id, n);
const name = ITEMS[id]?.name || id;
this.batch.push(['sfx', key ? 'key' : 'item']);
this.say(`${key ? this.owner.char.name : this.who()}は${name}${n > 1 ? `を${n}個` : 'を'}手に入れた！`);
break;
}
case 'takeItem': {

const [id, n = 1] = a;
if (ITEMS[id]?.type === 'key') this.owner.char.keyItems = this.owner.char.keyItems.filter((k) => k !== id);
else removeItem(this.init.char, id, n);
break;
}
case 'gold':
for (const m of all) m.char.gold += a[0];
this.batch.push(['sfx', 'item']);
this.say(`${this.who()}は${a[0]}ゴールドを手に入れた！`);
break;
case 'objective': {
this.owner.char.objective = a[0];
this.batch.push(['objective', a[0]]);

const p = partyOf(w, this.owner);
if (p && p.members.length > 1) w.sendParty(p);
break;
}
case 'heal': {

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

w.markDirty();
w.saveNow({ urgent: true });
break;
}
case 'guest': case 'unguest': {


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

const r = recruitNpc(w, this.owner, a[0], { force: true });
if (r.ok) {
this.batch.push(['sfx', 'join']);
this.say(r.joined ? `${r.name}が仲間に加わった！${r.where === 'wagon' ? `\n${r.name}は馬車に乗り込んだ。` : ''}` : `${r.name}が仲間になった！\n（今はルミナの町の酒場で待っている）`);
}
break;
}
case 'wagon': {

grantWagon(this.init.char);
const p = partyOf(w, this.init);
if (p) w.sendParty(p);
w.sendSelf(this.init);
w.markDirty();
break;
}
case 'befriend': {

const s = this.init;
const off = s.befriendOffer;
if (!off || off.id !== a[0]) break;
s.befriendOffer = null;

if (off.wait) dropBefriendWait(s.char, off.wait);
if (a[1] === false) break;

if (a[2]) this.say(sayFarewell(w, s, a[2]));

if (a[3]) this.say(storeText(depositMonster(w, s, a[3])));

const r = addMonsterCompanion(w, s, off.species, befriendLevel(), a[1]);
if (!r.ok) {
this.say(r.reason);
break;
}
this.batch.push(['sfx', 'join']);
if (r.where === 'wagon') {

this.say(wagonHere(s.map) ? `${r.name}が仲間に加わった！\n${r.name}は馬車に乗り込んだ！` : `${r.name}が仲間に加わった！\n${r.name}は入り口で待つ馬車へ向かった！`);
} else if (r.joined) this.say(`${r.name}が仲間に加わった！`);
else this.say(`${r.name}が仲間になった！\n${r.name}はルミナの町の酒場で待っている。`);
if (r.benchedName) this.say(`${r.benchedName}は酒場へもどった。${r.stowed?.length ? '\n（装備は袋にしまった）' : ''}`);
this.say(`（名前は酒場で変えられるよ）`);

const sh = shareBefriend(w, s, off.species, befriendLevel(), off.share);
if (sh.got.length) this.say(`一緒に戦った${sh.got.join('と')}の酒場にも、\n${sh.spName}が仲間になってくれた！`);
if (sh.full.length) this.say(`${sh.full.join('と')}の酒場はいっぱいなので、\n${sh.spName}をどうするか、後で選んでもらおう。`);
w.sendSelf(s);
break;
}
case 'evolve': case 'evolveStop': {

for (const st of evolveScriptStep(w, this.init, op, a[0], a[1])) this.batch.push(st);
break;
}
case 'befriendFull': case 'breedOpen': {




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

if (bred) this.say('預かり中の魔物どうしの配合では、仲間はあかない…');
await this.runSteps(befriendFullSteps(s.char, off.id, name, true));
break;
}
case 'battle': {
const r = await this.flush();
if (r.aborted) return this.abort();
const res = await startFixedBattle(w, this.init, this.everyone, a[0]);

this.lastBattle = res;

if (res !== 'win' && !(res === 'lose' && FIXED_ENCOUNTERS[a[0]]?.loseOk)) return this.abort();
break;
}
case 'call':

await a[0](this);
break;
case 'teleport': {
const [map, x, y, dir] = a;
const offs = [[0, 0], [-1, 0], [1, 0], [0, 1], [-1, 1], [1, 1]];
const dest = MAPS[map];
const has = w.hasFlagFn(this.owner);

const pos = all.map((m, i) => {
const [ox, oy] = offs[i % offs.length];
return !dest || isBlocked(dest, Math.floor(x + ox), Math.floor(y + oy), has) ? [x, y] : [x + ox, y + oy];
});
const from = { map: this.init.map, x: this.init.x, y: this.init.y };
all.forEach((m, i) => w.placeSession(m, map, pos[i][0], pos[i][1], dir || m.dir, false));

if (all.includes(this.init)) w.warpFollowers(this.init, from.map, from.x, from.y, { map, x, y, dir: dir || 'down' });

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

for (const m of all) {
if (a[0]) m.char.pyrCurse = true;
else delete m.char.pyrCurse;
}
break;
}

case 'storage':
case 'shop': case 'jobChange': case 'tavern': case 'board': case 'starTrade': case 'church': case 'bank': case 'forge': case 'casino': case 'medalKing': case 'salon': case 'vehicles': {
const r = await this.flush();
if (r.aborted) return this.abort();
const ui = openService(w, this.init, op, a[0]);
if (!ui) break;
this.batch.push(['ui', op, ui]);
const r2 = await this.flush();
if (r2.aborted) return this.abort();
break;
}
case 'say':
case 'fade': case 'flash': case 'shake': case 'night': case 'bgm': case 'sfx': case 'wait':
case 'actor': case 'move': case 'face': case 'remove': case 'chapter': case 'guestHide': case 'chestOpen': case 'hideNpc': case 'showMon': case 'crest':

case 'ride': case 'hideMe': case 'weather':

case 'roll':

case 'look':

case 'stage':

case 'timeShift':


case 'showEgg':

case 'c10Wide':
this.batch.push(step);
break;
default:
console.warn('unknown step', op);
}
}
}
}



const STORY_NEAR = 16;

export function runScript(world, s, scriptId, opts = {}) {
const fn = SCRIPTS[scriptId];
if (!fn) return false;
const story = STORY_SCRIPTS.has(scriptId) || opts.story;
const p = story ? partyOf(world, s) : null;

let init = s;
let splitOwner = null;
if (p && p.leader !== s.id) {
const leader = world.sessions.get(p.leader);
if (leader?.inWorld) {

const near = leader.map === s.map && !leader.busy && !leader.away && (fn.sameMap || Math.hypot(leader.x - s.x, leader.y - s.y) <= STORY_NEAR);


if (!near && fn.split) splitOwner = leader;
else if (!near) {
const now = world.now();
if (!(s.storyHintAt > now - 8000)) {
s.storyHintAt = now;

const fighting = leader.busy === 'battle' && leader.map === s.map && world.battles.get(leader.battleId)?.opts.fixed;
world.send(s, { t: 'toast', text: fighting ? `${leader.char.name}が戦っている！そばへ行くと、戦いに入れるよ` : `ストーリーは、リーダーの${leader.char.name}と一緒に進めよう` });
}
return false;
} else init = leader;
}
}

const owner = story ? (splitOwner || init) : (world.hostOf?.(init) || init);
const steps = fn(scriptCtx(init, owner, world));
if (!steps || !steps.length) return false;
const participants = [init];
if (init !== s && !s.busy) participants.push(s);
if (story) {
for (const sid of p?.members || []) {
const m = world.sessions.get(sid);
if (m && !participants.includes(m) && m.inWorld && m.map === init.map && !m.busy && !m.away) participants.push(m);
}
}
const run = new ScriptRun(world, init, participants, steps, { scriptId, owner });
run.start();
return true;
}


export function checkEvolve(world, s) {
if (!s || !world.sessions.has(s.id) || !s.inWorld || s.busy || s.away) return false;
const e = pendingEvolve(s.char);
if (!e) return false;
runSteps(world, s, evolveAskSteps(e));
return true;
}

export function runSteps(world, s, steps) {
const run = new ScriptRun(world, s, [s], steps, {});
run.start();
return run;
}
