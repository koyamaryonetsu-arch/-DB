









const SWORD = [0, 6, 12, 20, 30, 40, 50, 61, 72, 85, 100];
const CLOTH = [0, 5, 10, 14, 17, 22, 27, 33, 39, 46, 54];
const CAT_K = { sword: 1, axe: 1.1, dagger: 0.72, spear: 0.92, claw: 0.9, whip: 0.85, staff: 0.36, fan: 0.66, boomerang: 0.62, bat: 0.95 };
const ARMOR_K = { cloth: 1, heavy: 1.65, robe: 1.1, gi: 1.2 };
const RAR_K = [1, 1, 1.04, 1.08, 1.12, 1.15];
const SELL = [0, 60, 150, 300, 600, 1000, 1500, 2100, 2800, 3600, 4500];

export const R88_SRC = 'r88';
export const GRADES = {
den: { rank: 10, rarity: 5, k: 1, name: '伝説' },
mei: { rank: 8, rarity: 4, k: 0.95, name: '名品' },
fu3: { rank: 6, rarity: 3, k: 0.95, name: '普通' },
fu2: { rank: 4, rarity: 2, k: 0.95, name: '普通' },
shop: { rank: 1, rarity: 0, k: 1, name: '初めの品' },
};

const base = (type, grade) => {
const g = GRADES[grade];
if (!g) throw new Error(`r88: grade ${grade}`);
return { type, grade, rank: g.rank, rarity: g.rarity, src: R88_SRC };
};
const k = (grade) => GRADES[grade].k * RAR_K[GRADES[grade].rarity];


export const weapon = (cat, grade) => ({ ...base('weapon', grade), cat, atk: Math.round(SWORD[GRADES[grade].rank] * CAT_K[cat] * k(grade)) });
export const armor = (armorType, grade) => ({ ...base('armor', grade), armorType, def: Math.round(CLOTH[GRADES[grade].rank] * ARMOR_K[armorType] * k(grade)) });
export const shield = (grade) => ({ ...base('shield', grade), def: Math.round(CLOTH[GRADES[grade].rank] * k(grade)) });
export const head = (grade, helm = false) => ({ ...base('head', grade), ...(helm ? { helm: true } : {}), def: Math.round(CLOTH[GRADES[grade].rank] * (helm ? 0.6 : 0.4) * k(grade)) });
export const acc = (grade) => ({ ...base('acc', grade) });


export function priceUp(table, shopPrice = {}) {
for (const [id, it] of Object.entries(table)) {
if (it.grade === 'shop') {
it.price = shopPrice[id] || 50;
continue;
}
it.price = 0;
it.sell = Math.round(SELL[it.rank] * (0.7 + 0.15 * it.rarity) / 10) * 10;
}
return table;
}
