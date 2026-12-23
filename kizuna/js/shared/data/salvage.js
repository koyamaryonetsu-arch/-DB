




import { ITEMS } from './items.js?v=fa5bfdad8296';
import { RECIPES, upgradeMat } from './forge.js?v=fa5bfdad8296';
import { isShopGear } from './items-rare.js?v=fa5bfdad8296';

const EQUIP_TYPES = ['weapon', 'armor', 'shield', 'head', 'acc'];
const RECIPE_OF = new Map(RECIPES.map((r) => [r.id, r]));


export function salvageBlock(id) {
const it = ITEMS[id];
if (!it || !EQUIP_TYPES.includes(it.type)) return 'それは分解できないな。';
const base = ITEMS[it.base || id] || it;
if (isShopGear(base)) return '店の品（★1）は、分解しても素材にならないんだ。\n売ってしまうといい。';
if (base.unique || base.boss) return 'それは大事な品だ。分解はやめておこう。';
if (base.perk || base.equipUse) return '不思議な力のある品だ。分解はやめておこう。';

if (base.work && (base.grade === 'den' || base.use)) return '作品の力が宿る大事な品だ。分解はやめておこう。';
return null;
}


export function salvageOf(id) {
if (salvageBlock(id)) return null;
const it = ITEMS[id];
const base = ITEMS[it.base || id] || it;
const rank = base.rank || 1;
const plus = it.plus || 0;
const out = new Map();
const add = (m, n) => { if (n > 0 && ITEMS[m]) out.set(m, (out.get(m) || 0) + n); };
add(upgradeMat(base), 1 + Math.floor(rank / 3) + Math.floor(plus / 2));
if (rank >= 5) add('silver_shard', Math.floor(rank / 4));
if ((base.rarity || 0) >= 3 || plus >= 4) add('star_shard', Math.max(1, Math.floor(plus / 3)));

const r = RECIPE_OF.get(it.base || id);
if (r) {
const cap = new Map(r.mats.map(([m, n]) => [m, Math.floor(n / 2)]));
for (const [m, n] of [...out]) {
const c = cap.get(m);
if (c === undefined) continue;
if (c <= 0) out.delete(m);
else out.set(m, Math.min(n, c));
}
if (!out.size) out.set(upgradeMat(base), 1);
}
return [...out];
}
