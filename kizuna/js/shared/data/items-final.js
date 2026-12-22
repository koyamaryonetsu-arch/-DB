






const SWORD = [0, 6, 12, 20, 30, 40, 50, 61, 72, 85, 100];
const RAR_K = [1, 1, 1.04, 1.08, 1.12, 1.15];
const SELL = [0, 60, 150, 300, 600, 1000, 1500, 2100, 2800, 3600, 4500];
const W = (cat, rank, rarity, k = 1) => ({ type: 'weapon', cat, rank, rarity, atk: Math.round(SWORD[rank] * ({ sword: 1 }[cat] || 1) * RAR_K[rarity] * k) });
const C = (rank, rarity) => ({ type: 'acc', rank, rarity });

export const ITEMS_FINAL = {


nocto2_twin_charm: {
...C(10, 3), unique: true, name: '二つの紋章のお守り', bonus: { hp: 44, str: 12, mag: 12, agi: 10 }, resist: { dark: 0.6, confuse: 0.5 },
desc: '2つの紋章が、よりそうような形のお守り。本気のノクトとの戦いのあとに見つけた。だれでも装備でき、HP・力・魔力・素早さが上がり、闇と混乱に強い。',
},

nocto2_night_blade: {
...W('sword', 10, 2), src: 'boss', boss: 'nocto_2', name: '夜のとばりの剣', bonus: { str: 8, agi: 6 }, resist: { dark: 0.7 },
desc: 'ノクトの紋章のつるぎと同じ、夜の色をした剣。闇に強い。',
},


solitus_bond_star: {
...C(10, 3), unique: true, name: 'きずなの星', bonus: { hp: 70, str: 14, def: 14, mag: 14, agi: 12, heal: 10 }, resist: { dark: 0.5, light: 0.7, confuse: 0.5, sleep: 0.6 },
desc: '魔王ソリトゥスが光になって消えたあとに、残っていた小さな星。つないだ手のように、暖かい。だれでも装備でき、全ての力が大きく上がる。',
},
solitus_dawn_sword: {
...W('sword', 10, 5, 1.3), src: 'final', name: '夜明けの星の剣', bonus: { str: 14, agi: 8, mag: 8 }, crit: 0.05, resist: { dark: 0.6, light: 0.8 },
desc: '終わらない夜のあとに、一番最初に登った星の光でできた剣。会心が出やすく、闇と光に強い。',
},
};
for (const it of Object.values(ITEMS_FINAL)) {
it.price = 0;
it.sell = Math.round(SELL[Math.min(10, it.rank)] * (0.7 + 0.15 * it.rarity) / 10) * 10;
}


export const FINAL_ITEM_KANA = {
nocto2_twin_charm: 'ふたつのもんしょうのおまもり', nocto2_night_blade: 'よるのとばりのけん',
solitus_bond_star: 'きずなのほし', solitus_dawn_sword: 'よあけのほしのけん',
};
