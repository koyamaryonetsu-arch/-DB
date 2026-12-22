






import { MONSTERS } from '../data/monsters.js?v=9507974a6014';
import { ROSTER_MAX } from '../data/companions.js?v=9507974a6014';
import { SLOTS } from '../data/items.js?v=9507974a6014';
import { addItem, fullHeal } from '../stats.js?v=9507974a6014';
import { ensureCompanions, ensureStorage, storedOf, companionOf, companionInfo, afterRosterChange, STORAGE_MAX } from './party.js?v=9507974a6014';

export const STORAGE_KEEPER = '魔物預かり所のモモ';


export function depositMonster(world, s, key) {
const c = ensureStorage(ensureCompanions(s.char));
const e = companionOf(c, String(key || ''));
if (!e) return { ok: false, reason: '見つかりません' };
if (e.kind !== 'monster') return { ok: false, reason: '預かれるのは魔物の仲間だけです' };
if (c.storage.length >= STORAGE_MAX) return { ok: false, full: true, reason: `預かり所はいっぱいです（${STORAGE_MAX}ひきまで）` };

const stowed = [];
for (const slot of SLOTS) {
const id = e.char.equip?.[slot];
if (!id) continue;
addItem(c, id, 1);
e.char.equip[slot] = null;
stowed.push(id);
}
c.companions = c.companions.filter((x) => x !== e);
c.partyKeys = c.partyKeys.filter((k) => k !== e.key);
if (Array.isArray(c.wagonKeys)) c.wagonKeys = c.wagonKeys.filter((k) => k !== e.key);
c.storage.push(e);
afterRosterChange(world, s);
return { ok: true, key: e.key, name: e.char.name, stowed };
}


export function withdrawMonster(world, s, key) {
const c = ensureStorage(ensureCompanions(s.char));
const e = storedOf(c, String(key || ''));
if (!e) return { ok: false, reason: '見つかりません' };
if (c.companions.length >= ROSTER_MAX) return { ok: false, full: true, reason: `仲間がいっぱいです（${ROSTER_MAX}）。\n酒場でだれかと別れるか、ほかの魔物をあずけてね` };
c.storage = c.storage.filter((x) => x !== e);

if (companionOf(c, e.key)) {
while (c.companions.some((x) => x.key === `m${c.monsterSeq}`) || c.storage.some((x) => x.key === `m${c.monsterSeq}`)) c.monsterSeq++;
e.key = `m${c.monsterSeq++}`;
e.char.id = `${c.id}:${e.key}`;
}
fullHeal(e.char);
c.companions.push(e);
afterRosterChange(world, s);
return { ok: true, key: e.key, name: e.char.name };
}


export function storeText(r) {
if (!r?.ok) return r?.reason || '';
return `${r.name}を預かり所へ送った。\n「またむかえに来てね！」${r.stowed?.length ? '\n（装備は袋にしまった）' : ''}`;
}



function strength(e, none) {
const { hp, maxHp, mp, maxMp, st, abilities } = companionInfo(e, none, []);
return { hp, maxHp, mp, maxMp, st, abilities };
}
export function storageInfo(world, s) {
const c = ensureStorage(ensureCompanions(s.char));
const busy = new Set([...(c.partyKeys || []), ...(c.wagonKeys || [])]);
const none = new Set();
const row = (e, where) => ({
...strength(e, none),
key: e.key, name: e.char.name, species: e.species, level: e.char.level || 1, plus: e.char.plus || 0, color: e.char.color || undefined,
spName: MONSTERS[e.species]?.name || '', where,
});
return {
name: '魔物預かり所', keeper: STORAGE_KEEPER,
hello: `ここは魔物預かり所。\n仲間の魔物を、${STORAGE_MAX}ぴきまで預かるよ。\nあずけた魔物は戦わないけど、酒場の配合の親になれるんだ。`,
roster: c.companions.filter((e) => e.kind === 'monster').map((e) => row(e, busy.has(e.key) ? '一緒' : '酒場')),
stored: c.storage.map((e) => row(e, '預かり中')),
rosterCount: c.companions.length, rosterMax: ROSTER_MAX, storageMax: STORAGE_MAX,
};
}


export function storageAction(world, s, msg, reply) {
if (!s.openStorage) return reply(false, '預かり所で話しかけてね');
const r = msg.action === 'deposit' ? depositMonster(world, s, msg.key) : msg.action === 'withdraw' ? withdrawMonster(world, s, msg.key) : null;
if (!r) return reply(false, 'できません', { storage: storageInfo(world, s) });
if (!r.ok) return reply(false, r.reason, { storage: storageInfo(world, s) });
const text = msg.action === 'deposit'
? `${r.name}をおあずかりしました。${r.stowed.length ? '\n（装備は袋にしまった）' : ''}`
: `${r.name}を酒場へ送りました。\n（ルミナの町の酒場で待っている）`;
return reply(true, text, { storage: storageInfo(world, s) });
}
