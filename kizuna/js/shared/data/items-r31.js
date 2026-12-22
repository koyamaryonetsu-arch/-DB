





export const HAT_EXP_MULT = 2;
export const SHOE_STEPS = 10;
export const SHOE_MP = 1;

export const ITEMS_R31 = {
shiawase_boushi: {
name: 'しあわせのぼうし', type: 'head', rank: 4, star: true, def: 5, bonus: { mp: 5 }, perk: 'expHat', price: 0, sell: 500,
desc: 'かぶるとしあわせな気持ちになるぼうし。かぶった人は、戦いでもらえる経験値が2倍になる。でも、パーティーで一番レベルが高い人がかぶっても効かない。',
},
koufuku_kutsu: {
name: 'こうふくのくつ', type: 'acc', rank: 5, star: true, bonus: { agi: 4 }, perk: 'walkMp', price: 0, sell: 500,
desc: 'はくと足取りが軽くなる、不思議なくつ。フィールドやダンジョンを10歩歩くごとに、はいている人のMPが1回復する。',
},
};

export const R31_ITEM_KANA = { shiawase_boushi: 'しあわせのぼうし', koufuku_kutsu: 'こうふくのくつ' };


export const PERK_TEXT = {
expHat: `経験値${HAT_EXP_MULT}倍（パーティーで一番レベルが高い人は効かない）`,
walkMp: `${SHOE_STEPS}歩歩くごとにMP+${SHOE_MP}（フィールド・ダンジョン）`,
};
export function perkText(it) {
return (it && PERK_TEXT[it.perk]) || '';
}
