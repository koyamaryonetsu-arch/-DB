







import { skillStdPower, skillStdMp } from './skill-sort.js?v=d0c8a3112ff6';
import { ABILITIES } from './data/abilities.js?v=d0c8a3112ff6';

export const MENU_VIEWS = { full: '詳しい', simple: '簡単' };

export const SIMPLE_NOTE = '簡単表示（設定で変えられます）';


export function menuSimple(c) {
return c?.menuView === 'simple';
}


export function menuViewOf(c) {
return menuSimple(c) ? 'simple' : 'full';
}


export function setMenuView(c, v) {
if (!c || typeof c !== 'object') return false;
const before = menuViewOf(c);
if (v === 'simple') c.menuView = 'simple';
else delete c.menuView;
return before !== menuViewOf(c);
}




export function simpleLearnOrder(ids) {
const rows = (ids || []).map((id, i) => ({ id, i, known: !!ABILITIES[id], pow: skillStdPower(id), mp: skillStdMp(id) }));
rows.sort((x, y) => {
if (x.known !== y.known) return x.known ? -1 : 1;
const px = x.pow > 0, py = y.pow > 0;
if (px !== py) return px ? -1 : 1;
if (px && x.pow !== y.pow) return y.pow - x.pow;
if (x.mp !== y.mp) return y.mp - x.mp;
return x.i - y.i;
});
return rows.map((r) => r.id);
}





export const SIMPLE_GROUPS = { now: '今の職業の技', other: 'ほかの職業の技' };
export function simpleLearnGroups(ids, job, abs = (id) => ABILITIES[id]) {
const order = simpleLearnOrder(ids);
if (!job) return order.length ? [{ key: 'all', label: '', ids: order }] : [];
const isNow = (id) => abs(id)?.job === job;
return [
{ key: 'now', label: SIMPLE_GROUPS.now, ids: order.filter(isNow) },
{ key: 'other', label: SIMPLE_GROUPS.other, ids: order.filter((id) => !isNow(id)) },
].filter((g) => g.ids.length);
}
