












import { ITEMS } from '../data/items.js?v=fa5bfdad8296';
import { itemCount, addItem, removeItem } from '../stats.js?v=fa5bfdad8296';

export const GIFT_STACK_MAX = 99;
const NEWS_MAX = 10; // recruit-share.js の TAVERN_NEWS_MAX と 同じ

const own = (o, k) => !!o && typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
const qtyText = (name, n) => (n > 1 ? `${name}を${n}こ` : `${name}を`);


function liveSession(world, charId) {
for (const m of world.sessions.values()) if (m.charId === charId && m.inWorld && m.conn && !m.away) return m;
return null;
}


export function giftBlock(c, id) {
const it = own(ITEMS, id) ? ITEMS[id] : null;
if (!it) return 'それはあげられない';
if (it.type === 'key' || c?.keyItems?.includes(id)) return '大事な物はあげられない';
if (it.unique) return `${it.name}は1人1つの品なので、あげられない`;
return null;
}


export function giftTargets(world, s) {
if (world.offline) return [];
const me = s?.char?.id;
return Object.values(world.data.characters || {})
.filter((c) => c && c.id && c.id !== me && !c.species)
.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0))
.map((c) => ({ id: c.id, name: c.name, level: c.level, online: !!liveSession(world, c.id) }));
}


export function giveItem(world, s, msg) {
const c = s?.char;
if (!c) return { ok: false, text: '' };
if (world.offline) return { ok: false, text: '家族サーバーで遊んでいる時だけ、家族に道具をあげられる' };
const id = msg?.id;
const why = giftBlock(c, id);
if (why) return { ok: false, text: why };
const it = ITEMS[id];
const to = typeof msg?.to === 'string' ? msg.to : '';
if (to && to === c.id) return { ok: false, text: '自分にはあげられない' };
const chars = world.data.characters || {};
const target = own(chars, to) ? chars[to] : null;
if (!target || target.species) return { ok: false, text: 'その人が見つからない' };
if (target === c) return { ok: false, text: '自分にはあげられない' };
const n = msg?.n;
if (!Number.isInteger(n) || n < 1 || n > GIFT_STACK_MAX) return { ok: false, text: 'その数はあげられない' };
const have = itemCount(c, id);
if (have < 1) {
const worn = Object.values(c.equip || {}).includes(id);
return { ok: false, text: worn ? `装備している${it.name}はあげられない\n（外してからにしよう）` : `${it.name}を持っていない` };
}
if (have < n) return { ok: false, text: `${it.name}は${have}こしか持っていない` };
if (!Array.isArray(target.items)) target.items = [];
if (itemCount(target, id) + n > GIFT_STACK_MAX) {
return { ok: false, text: `${target.name}の袋には、もう${it.name}が入らない\n（1つの品は${GIFT_STACK_MAX}こまで）` };
}

if (!removeItem(c, id, n)) return { ok: false, text: '' };
addItem(target, id, n);
const note = { gift: true, item: id, n, from: c.name, at: world.now() };
const m = liveSession(world, target.id);
if (m) {
world.send(m, { t: 'toast', text: giftNewsText(note, true), afterBattle: true, sfx: 'confirm' });
world.sendSelf(m);
} else {
const list = Array.isArray(target.tavernNews) ? target.tavernNews : [];
target.tavernNews = [...list, note].slice(-NEWS_MAX);
}
world.markDirty();
return { ok: true, text: `${target.name}に${qtyText(it.name, n)}あげた！` };
}


export function giftNewsText(n, now = false) {
const name = own(ITEMS, n?.item) ? ITEMS[n.item].name : '道具';
const k = Math.max(1, Math.floor(Number(n?.n) || 1));
const from = String(n?.from || '家族');
return now ? `${from}から${qtyText(name, k)}もらった！` : `${from}から${name}${k > 1 ? `が${k}こ` : 'が'}届いていた！\n（袋に入っているよ）`;
}
