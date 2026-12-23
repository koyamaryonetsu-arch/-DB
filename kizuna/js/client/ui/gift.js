


import { confirmBox } from './dom.js?v=9cac4326539a';
import { ITEMS } from '../../shared/data/items.js?v=9cac4326539a';
import { itemCount } from '../../shared/stats.js?v=9cac4326539a';


export function canGift(g, id) {
const it = ITEMS[id];
if (!it || it.type === 'key' || it.unique) return false;
if (g.net?.mode === 'offline') return false;
return (g.chars || []).some((c) => c && c.id !== g.me?.id);
}


function qtyChoices(have) {
const out = [1, 2, 3, 5, 10, 20, 50].filter((n) => n < have).map((n) => ({ label: `${n}こ`, value: n }));
out.push({ label: `全部（${have}こ）`, value: have });
return out;
}


export async function giftFlow(menu, id) {
const g = menu.game;
const it = ITEMS[id];
const res = await menu.menuCall({ t: 'menu', action: 'giftList' }, () => true);
if (!menu.root) return;
const fam = Array.isArray(res?.family) ? res.family : [];
if (!fam.length) {
await menu.pick(res && !res.ok && res.text ? res.text : 'あげられる家族がいない', [{ label: 'もどる', value: null }]);
return;
}
const to = await menu.pick(`${it.name}をだれにあげる？`, [
...fam.map((f) => ({ label: `${f.name}　Lv${f.level}${f.online ? '（遊んでいる）' : ''}`, value: f.id })),
{ label: 'やめる', value: null },
]);
if (!to || !menu.root) return;
const who = fam.find((f) => f.id === to);
const have = itemCount(g.me, id);
if (have < 1) return;
let n = 1;
if (have > 1) {
n = await menu.pick(`${it.name}をいくつあげる？（${have}こ持っている）`, [...qtyChoices(have), { label: 'やめる', value: null }]);
if (!n || !menu.root) return;
}
const ask = `${who.name}に${it.name}を${n > 1 ? `${n}こ` : ''}あげますか？${who.online ? '' : `\n（${who.name}が次に遊ぶ時に知らせるよ）`}`;
if (!(await confirmBox(g.input, ask, 'あげる', 'やめる', menu.sfx))) return;
await menu.menuCall({ t: 'menu', action: 'gift', id, to, n });
}
