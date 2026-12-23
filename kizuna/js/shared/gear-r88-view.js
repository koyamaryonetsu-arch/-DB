

import { ITEMS, baseItemId } from './data/items.js?v=9cac4326539a';
import { ABILITIES } from './data/abilities.js?v=9cac4326539a';
import { GEAR_SETS, tierRule } from './data/gear-sets.js?v=9cac4326539a';
import { WORKS } from './data/works.js?v=9cac4326539a';
import { GRADES } from './data/items-r88-kit.js?v=9cac4326539a';
import { REBIRTH } from './data/items-alchemy.js?v=9cac4326539a';
import { fxText, fxShort } from './data/gear-fx.js?v=9cac4326539a';
import { innateFx, ownedSetIds, wornSetIds, itemReach, rebirthNeedText } from './gear-r88.js?v=9cac4326539a';

import { job5Short, job5Parts, job5DetailLines } from './job5-view.js?v=9cac4326539a';

const EL = { fire: '炎', ice: '氷', bolt: '雷', wind: '風', light: '光', dark: '闇' };
const workIt = (id) => {
const it = ITEMS[baseItemId(id)];
return it?.work ? it : null;
};


export function r88Short(id) {
const it = workIt(id);
if (!it) return job5Short(id);
const parts = [];
const f = fxShort(innateFx(id));
if (f) parts.push(f);
if (it.orb?.el) parts.push(`${EL[it.orb.el] || ''}の玉`);
if (it.use?.ability) parts.push('使う');
return parts.join('・');
}


export function setLine(id, who = null) {
const it = workIt(id);
const set = GEAR_SETS[it?.set];
if (!set) return '';
const own = who ? ownedSetIds(who, it.set).length : 0;
const hasWear = set.tiers.some((t) => tierRule(set, t) === 'wear');
const wear = who && hasWear ? wornSetIds(who, it.set).length : 0;
return `${set.name} ${own}/${set.items.length}${hasWear && who ? `（つけている${wear}）` : ''}`;
}


export function r88DetailLines(id, who = null) {
const it = workIt(id);
if (!it) return job5DetailLines(id, who);
const out = [];
const g = GRADES[it.grade];
if (WORKS[it.work]) out.push(`作品：${WORKS[it.work].name}${g && it.grade !== 'shop' ? `（${g.name}）` : ''}`);
const fx = innateFx(id);
if (fx.length) out.push(`作品の力：${fx.map((x) => fxText(x.k, x.v)).join('・')}`);
if (it.orb?.el) out.push(`玉：つけると、武器の普通の攻撃が${EL[it.orb.el] || ''}になる（武器に属性があれば、そちらが先）`);
const a = ABILITIES[it.use?.ability];
if (a) out.push(`使う：${a.name}（1つの戦いで1回・MPなし）${a.desc ? `\n　${a.desc}` : ''}`);

if (a && it.use.hpCost) out.push(`　使うと、HPが少しへる（最大HPの${Math.round(it.use.hpCost * 100)}%）`);
if (it.shape && it.form) out.push(`形：${it.form}（装備の窓の「形を変える」で、持てる形にかえられる）`);
const set = GEAR_SETS[it.set];
if (set) {
out.push(`そろい：${setLine(id, who)}`);
for (const t of set.tiers) out.push(`　${t.text}`);
}
const rb = REBIRTH[baseItemId(id)];
if (rb && ITEMS[rb.to] && rb.need) out.push(`生まれ変わる条件：${rebirthNeedText(rb.need)}`);
return out;
}



export function r88Parts(id, who = null) {
const it = workIt(id);
if (!it) return job5Parts(id, who);
const fx = [];
const more = [];
const g = GRADES[it.grade];
if (WORKS[it.work]) more.push(`作品：${WORKS[it.work].name}${g && it.grade !== 'shop' ? `（${g.name}）` : ''}`);
const inn = innateFx(id);
if (inn.length) fx.push(`作品の力：${inn.map((x) => fxText(x.k, x.v)).join('・')}`);
if (it.orb?.el) fx.push(`玉：普通の攻撃が${EL[it.orb.el] || ''}になる`);
if (it.orb?.el) more.push('玉：武器に属性があれば、そちらが先');
const a = ABILITIES[it.use?.ability];
if (a) {
fx.push(`使う：${a.name}（1つの戦いで1回）`);
more.push(`使う：${a.name}（1つの戦いで1回・MPなし）${a.desc ? `\n　${a.desc}` : ''}`);
if (it.use.hpCost) more.push(`　使うと、HPが少しへる（最大HPの${Math.round(it.use.hpCost * 100)}%）`);
}
if (it.shape && it.form) {
fx.push(`形：${it.form}`);
more.push(`形：${it.form}（装備の窓の「形を変える」で、持てる形にかえられる）`);
}
const set = GEAR_SETS[it.set];
if (set) {
fx.push(`そろい：${setLine(id, who)}`);
more.push(`そろい：${set.name}`);
for (const t of set.tiers) more.push(`　${t.text}`);
}
const rb = REBIRTH[baseItemId(id)];
if (rb && ITEMS[rb.to] && rb.need) fx.push(`生まれ変わる条件：${rebirthNeedText(rb.need)}`);
return { fx, more };
}


export function r88ReachText(id) {
const r = itemReach(id);
if (!r) return '';
return `${r === 'group' ? '攻撃で同じ種類の敵みんなに当たる' : '攻撃で敵全体に当たる'}（2体目から少しずつ弱くなる）`;
}
