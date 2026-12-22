











import { MONSTERS } from '../data/monsters.js?v=d0c8a3112ff6';
import { addMonsterEntry } from './party.js?v=d0c8a3112ff6';
import { MONSTER_FRIENDS } from '../data/companions.js?v=d0c8a3112ff6';

import { giftNewsText } from './gift.js?v=d0c8a3112ff6';

export const TAVERN_NEWS_MAX = 10;


export function befriendShare(sessions, receiver) {
const out = [];
for (const m of sessions || []) {
const id = m?.charId;
if (!id || m === receiver || id === receiver?.charId || out.includes(id)) continue;
out.push(id);
}
return out;
}


function liveSession(world, charId) {
for (const m of world.sessions.values()) if (m.charId === charId && m.inWorld && m.conn && !m.away) return m;
return null;
}


export function tavernNewsText(n) {
if (n?.gift) return giftNewsText(n);
const sp = MONSTERS[n?.species]?.name || '魔物';
const who = String(n?.who || '');
if (n?.full) return `${sp}が${who}の仲間にもなりたそうだったが、\n酒場がいっぱいで入れなかった…\n（酒場でだれかと別れると入れるよ）`;
const name = String(n?.name || sp);
return `${name}が、ルミナの町の酒場で待っている！\n（${n?.from ? `${n.from}と一緒に戦った` : ''}${sp}が、${who}の仲間にもなった）`;
}



export function shareBefriend(world, s, species, level, share) {
const got = [], full = [];
const spName = MONSTERS[species]?.name || '';
if (!Array.isArray(share) || !share.length || !spName) return { got, full, spName };
const from = s?.char?.name || '';
for (const id of share) {
const c = world.data.characters[id];
if (!c || c === s?.char) continue;
const r = addMonsterEntry(c, species, level);
if (!r.ok && !r.full) continue;
if (r.full) {

if (queueBefriendWait(c, species, level, from)) full.push(c.name);
continue;
}
const note = r.ok ? { species, name: r.name, from, who: c.name } : { species, from, who: c.name, full: true };
(r.ok ? got : full).push(c.name);
const m = liveSession(world, id);
if (m) {
world.send(m, { t: 'toast', text: tavernNewsText(note), afterBattle: true, sfx: r.ok ? 'join' : null });
world.sendSelf(m);
} else {
const list = Array.isArray(c.tavernNews) ? c.tavernNews : [];
c.tavernNews = [...list, note].slice(-TAVERN_NEWS_MAX);
}
}
if (got.length || full.length) world.markDirty();
return { got, full, spName };
}


export function takeTavernNews(c) {
if (!c || c.tavernNews === undefined) return [];
const list = Array.isArray(c.tavernNews) ? c.tavernNews : [];
delete c.tavernNews;
return list.filter((n) => n && typeof n === 'object').map(tavernNewsText);
}









export const BEFRIEND_WAIT_MAX = 5;

const waitOk = (w) => w && typeof w === 'object' && typeof w.id === 'string' && !!MONSTERS[w.species] && !!MONSTER_FRIENDS[w.species];

export function befriendWaitList(c) {
return Array.isArray(c?.befriendWait) ? c.befriendWait.filter(waitOk) : [];
}

export function queueBefriendWait(c, species, level, from) {
if (!c || !MONSTERS[species] || !MONSTER_FRIENDS[species]) return false;
const id = 'w' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
const lv = Math.max(1, Math.floor(Number(level) || 1));
c.befriendWait = [...befriendWaitList(c), { id, species, level: lv, from: String(from || '') }].slice(-BEFRIEND_WAIT_MAX);
return true;
}

export function dropBefriendWait(c, id) {
if (!c || c.befriendWait === undefined) return;
const list = befriendWaitList(c).filter((w) => w.id !== id);
if (list.length) c.befriendWait = list;
else delete c.befriendWait;
}


export function checkBefriendWait(world, s) {
if (!s?.char || s.char.befriendWait === undefined) return false;
if (!world.sessions.has(s.id) || !s.inWorld || s.busy || s.away || s.battleId || (s.reading && s.invuln > 0)) return false;
const list = befriendWaitList(s.char);
if (!list.length) {
delete s.char.befriendWait;
return false;
}
const w = list[0];
world.offerBefriend(s, w.species, w.level, null, { wait: w.id, from: w.from });
return !!s.busy;
}
