









import { el } from './ui/dom.js?v=bcf5f347c9f8';
import { FAV_GROUPS, favGroup } from '../shared/favorites.js?v=bcf5f347c9f8';
import { SKILL_TABS } from '../shared/skill-tabs.js?v=bcf5f347c9f8';
import { moveInGrid, mergeSectionOrder } from '../shared/skill-sort.js?v=bcf5f347c9f8';
import { FAV_SORT_LABEL } from './ui/r120-css.js?v=bcf5f347c9f8';

const same = (x, y) => x.length === y.length && x.every((id) => y.includes(id));


export function favBattlePool(scene, a, ids) {
const p = scene.cmdPools;
return p && p.id === a.id ? [...p.spell, ...p.skill] : ids;
}



export function favBattleSecs(scene, a, page, ids, keep) {
const g = scene.favGrab;
if (g && (!keep || keep.tab !== 'fav' || g.actor !== a.id || g.page !== page)) scene.favGrab = null;
const set = new Set(favBattlePool(scene, a, ids));
const favs = scene.favsOf(a);
const grab = scene.favGrab;
const secs = FAV_GROUPS.map(([k, label]) => ({ k, label, ids: favs.filter((id) => set.has(id) && favGroup(id) === k) })).filter((s) => s.ids.length);
if (grab) {
const s = secs.find((x) => x.k === grab.sec);

if (!s || !same(s.ids, grab.orig)) scene.favGrab = null;
else s.ids = grab.ids;
}
return secs;
}


export function favBattleTabs(tabs, secs) {
const others = tabs.filter((t) => t.id !== 'fav');
if (!secs.length) return others;
return [{ ...SKILL_TABS[0], ids: secs.flatMap((s) => s.ids), secs }, ...others];
}


export function favBattleItems(scene, secs, row) {
const grab = scene.favGrab;
return secs.flatMap((s) => [
{ header: true, label: s.label, cls: 'fav-h' },
...s.ids.map((id) => {
const it = row(id, true);
const held = grab && grab.sec === s.k && grab.ids[grab.pos] === id;
const dim = grab && grab.sec !== s.k;
return { ...it, sec: s.k, cls: `${it.cls}${held ? ' fav-grab' : ''}${dim ? ' fav-dim' : ''}` };
}),
]);
}


export function favBattleStart(items, page) {
return items.find((it) => !it.header && it.sec === page)?.value ?? null;
}


export function favSortStart(scene, a, ids, page, id) {
const secs = favBattleSecs(scene, a, page, ids, { tab: 'fav' });
let s = secs.find((x) => x.ids.includes(id));
if (!s) s = secs.find((x) => x.k === page) || secs[0];
if (!s) return false;
const held = s.ids.includes(id) ? id : s.ids[0];
scene.favGrab = { actor: a.id, page, sec: s.k, orig: s.ids.slice(), ids: s.ids.slice(), pos: s.ids.indexOf(held) };
scene.game.audio.sfx('confirm');
scene.abilityMenu(ids, page, { value: held, tab: 'fav', off: scene.selOffset() });
return true;
}


function sendOrder(scene, a, full) {
const prev = scene.favsOf(a).slice();
(scene.localFavs || (scene.localFavs = new Map())).set(a.id, full);
a.favs = full;
const who = String(a.charId || '').includes(':') ? String(a.charId).split(':').pop() : 'self';
scene.game.menuWaiter = (m) => {
if (m && !m.ok && scene.localFavs?.get(a.id) === full) {
scene.localFavs.set(a.id, prev);
a.favs = prev;
}
return false;
};
scene.game.net.send({ t: 'menu', action: 'favorite', who, op: 'order', ids: full });
}







export function favBattleHooks(scene, { a, ids, page, cur }) {
const m = scene.menu;
if (!m || cur.id !== 'fav') return;
const grab = scene.favGrab;
if (!grab) return;
const btn = (text, cls, fn, aria = null) => el('button', {
class: `btn ${cls}`,
text,
...(aria ? { 'aria-label': aria } : {}),
onclick: (e) => {
e.stopPropagation();
fn();
},
});
const redo = () => scene.abilityMenu(ids, page, { value: grab.ids[grab.pos], tab: 'fav', off: scene.selOffset() });
const end = (ok) => {
scene.favGrab = null;
const held = grab.ids[grab.pos];
if (ok && grab.ids.some((id, i) => id !== grab.orig[i])) {
sendOrder(scene, a, mergeSectionOrder(scene.favsOf(a), grab.orig, grab.ids));
scene.game.audio.sfx('confirm');
} else scene.game.audio.sfx(ok ? 'confirm' : 'cancel');
scene.abilityMenu(ids, page, { value: held, tab: 'fav', off: scene.selOffset() });
};
const move = (dir) => {
const cols = Math.max(1, m.visualCols?.() || 1);
const r = moveInGrid(grab.ids, grab.pos, dir, cols);
if (!r) {
scene.game.audio.sfx('buzz');
return;
}
grab.ids = r.ids;
grab.pos = r.pos;
scene.game.audio.sfx('cursor');
redo();
};

const bar = () => el('div', { class: 'fav-sortbar' },
btn('やめる', 'bt-stop', () => end(false)),
el('span', { class: 'bt-slabel', text: `${FAV_SORT_LABEL}中` }),
btn('▲', 'bt-up', () => move('up'), '上へ'),
btn('▼', 'bt-down', () => move('down'), '下へ'),
btn('◀', 'bt-left', () => move('left'), '左へ'),
btn('▶', 'bt-right', () => move('right'), '右へ'),
btn('置く', 'bt-put', () => end(true), 'ここに置く'),
);

const nav0 = m.nav.bind(m);
const lr0 = m.onLR;
m.onLR = lr0 ? (d) => {
scene.favGrab = null;
lr0(d);
} : null;
m.nav = (act, rep) => {
if (['up', 'down', 'left', 'right'].includes(act)) return move(act);
if (act === 'a') return end(true);
if (act === 'b') return end(false);
if (act === 'pup' || act === 'pdown' || act === 'l' || act === 'r') return nav0(act, rep);
return undefined;
};

m.tap = (i) => {
const it = m.items[i];
if (!it || it.header) return;
const j = grab.ids.indexOf(it.value);
if (j === grab.pos) return end(true);
if (j < 0) {
scene.game.audio.sfx('buzz');
return;
}
const next = grab.ids.slice();
[next[grab.pos], next[j]] = [next[j], next[grab.pos]];
grab.ids = next;
grab.pos = j;
scene.game.audio.sfx('cursor');
redo();
};
m.onWide = null;
m.onToggle = null;
m.onLong = null;
m.onSide = null;
const touch = scene.touchUi();
const hint = () => {
scene.info(touch
? '▲▼◀▶で動かして「置く」。同じまとまりのほかの技をタップすると、そこと入れ替わる。「やめる」で元にもどる。'
: '十字キーで動かして、決定で置く。Bでやめる（元にもどる）。呪文・技は、それぞれのまとまりの中で並び替える。');
scene.infoEl?.prepend(bar());
scene.infoEl?.classList?.add('fav-sortinfo');
};
m.onMove = () => hint();
hint();
}
