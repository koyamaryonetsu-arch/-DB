








const STONE = (o) => ({ type: 'use', price: 0, sell: 250, target: 'ally', field: true, ...o });

export const POKEMON_ITEMS = {
fire_stone: STONE({
name: 'ほのおのいし', effect: { type: 'evoStone' },
desc: '中で炎がゆらめく、赤い石。イーブイに使うと、ブースターに進化する。',
}),
water_stone: STONE({
name: 'みずのいし', effect: { type: 'evoStone' },
desc: '水の模様がうかぶ、青い石。イーブイに使うと、シャワーズに進化する。',
}),
thunder_stone: STONE({
name: 'かみなりのいし', effect: { type: 'evoStone' },
desc: '稲妻の模様の、黄色い石。イーブイに使うと、サンダースに進化する。',
}),
moon_stone: STONE({
name: 'つきのいし', effect: { type: 'evoStone' },
desc: '月の光を吸い込んだ、黒い石。イーブイに使うと、ブラッキーに進化する。',
}),
everstone: {
name: 'かわらずのいし', type: 'acc', rank: 2, price: 0, sell: 150, monsterOnly: true,
desc: '持っていると、姿が変わらない、不思議な石。魔物だけが装備できる。装備しているあいだは、レベルが上がっても進化しない。',
},
mew_gene: {
name: 'ふしぎないでんし', type: 'key',
desc: '秘密のダンジョンの奥で見つけた、不思議な光のつぶ。進化したポケモン2ひきと配合すると、何かが生まれるという。',
},
};

export const POKEMON_ITEM_KANA = {
fire_stone: 'ほのおのいし', water_stone: 'みずのいし', thunder_stone: 'かみなりのいし', moon_stone: 'つきのいし',
everstone: 'かわらずのいし', mew_gene: 'ふしぎないでんし',
};
