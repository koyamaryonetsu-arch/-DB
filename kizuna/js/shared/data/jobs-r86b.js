















export const JOBS_R86B = {

tenkaichi_king: {
id: 'tenkaichi_king', name: '天下一の格闘王', kana: 'てんかいちのかくとうおう', short: '格闘王', tier: 4, req: ['makai_prince', 'hiryu_master'], family: 'phys', color: '#d8302a',
desc: '武術会のリングで、だれにも負けなかった格闘の王。魔界の王の子と飛竜昇天破の達人を極め、素手の技とカウンターをたくさん使った者だけがなれる。霊丸は1回の戦いで8発。カウンターが決まるたびに、霊丸が1発もどる。水とお湯の姿も使え、倒れても1回だけ立ち上がる。',
mods: { hp: 1.95, mp: 1.35, str: 2.0, def: 1.6, agi: 1.9, mag: 1.1, heal: 1.2 },
weapons: ['claw', 'none'], shield: false, armor: ['cloth', 'gi'], helm: false,
perLv: { str: 1.5, agi: 1, hp: 1 },
passive: { rise: { hp: 0.5, pow: 1.3, acts: 3 } },
reiMax: 8,
formPct: 0.25,
learn: [[1, 'tkk_reigan'], [2, 'tkk_kaburu'], [3, 'tkk_mikiri'], [5, 'tkk_amaguri'], [6, 'tkk_kakehiki'], [7, 'tkk_sandan'], [8, 'tkk_touki'], [10, 'tenkaichi_king_sig']],
},

chaos_gunshi: {
id: 'chaos_gunshi', name: '混沌の大軍師', kana: 'こんとんのだいぐんし', short: '混沌軍師', tier: 4, req: ['doramata', 'hoshin_gunshi'], family: 'magic', color: '#5a2a9a',
desc: '作戦と大魔法を、一つの頭で組み立てる大軍師。ドラまたと封神の大軍師を極め、攻撃の呪文と作戦の技をたくさん使い、呪文で大きなダメージを与えた者だけがなれる。4つ目の作戦「大魔法の時間」では、唱えている仲間を守り、唱えた呪文を強くする。半分の確率で早口になり、唱えたらすぐに動ける。',
mods: { hp: 1.5, mp: 1.9, str: 1.35, def: 1.3, agi: 1.55, mag: 1.8, heal: 1.45 },
weapons: ['staff', 'whip', 'fan', 'dagger', 'none'], shield: false, armor: ['cloth', 'robe'], helm: true,
perLv: { mag: 1.5, mp: 1, agi: 0.5 },
passive: { hayakuchi: 0.5 },
sakusenSet: ['seme', 'mamori', 'sokkou', 'mahou'],
sakusenPct: 0.25,
learn: [[1, 'kon_sakusen'], [2, 'kon_tonaeru'], [3, 'kon_dashin'], [5, 'kon_ragna'], [6, 'kon_teishoku'], [7, 'kon_dragslave'], [8, 'kon_minna'], [10, 'chaos_gunshi_sig']],
},
};

export const R86B_JOBS = Object.keys(JOBS_R86B);


export const HINTS_R86B = {
tenkaichi_king: '魔界の王の子と飛竜昇天破の達人、2つの道を極めて、素手の技とカウンターを磨きつづけた者は、天下一の格闘王になれるらしい…',
chaos_gunshi: 'ドラまたと封神の大軍師、2つの道を極めて、呪文と作戦をたくさん使った者は、混沌の大軍師になれるらしい…',
};
