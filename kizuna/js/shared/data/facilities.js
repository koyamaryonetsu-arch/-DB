





export const BANK_GOLD_MAX = 9999999;

export const BANK_KINDS = 60;
export const BANK_STACK = 99;

export const BANKS = {
town: {
name: 'ルミナの預かり所', keeper: '預かり所のおねえさん',
hello: 'ようこそ、預かり所へ。\nお金や道具を、大切にお預かりします。\nどんなご用でしょう？',
},
port: {
name: 'カモメ港の預かり所', keeper: '預かり所のおじさん',
hello: 'カモメ港の預かり所へ、ようこそ。\nルミナの町で預けた物も、ここで出し入れできますよ。\nどんなご用でしょう？',
},

kanatoko: {
name: 'カナトコの預かり所', keeper: '預かり所のおじさん',
hello: 'カナトコの預かり所へ、ようこそ。\nどこの預かり所で預けた物も、ここで出し入れできますぞ。\nどんなご用ですかな？',
},
};

export const FORGES = {
town: {
name: '不思議な鍛冶屋', keeper: '鍛冶屋の親方',
hello: 'おう、ここは不思議な鍛冶屋だ。\n素材とゴールドがあれば、装備を作ったり、\n鍛えたりできるぞ。今日は何をする？',
},
kanatoko: {
name: 'テツジイの鍛冶屋', keeper: '鍛冶屋のテツジイ',
hello: 'ふぉっふぉっ、わしはテツジイ。\nこの町一番の鍛冶屋じゃ。\n何を作る？それとも、鍛えるかの？',
},
port: {
name: 'カモメ港の鍛冶屋', keeper: '鍛冶屋の弟子',
hello: 'いらっしゃい！ルミナの親方に教わった、\n不思議な鍛冶の店です。\n今日は何をしますか？',
},
};


export const FACILITY_SCRIPTS = {
bank_town: () => [['bank', 'town']],
bank_port: () => [['bank', 'port']],
forge_town: () => [['forge', 'town']],
forge_port: () => [['forge', 'port']],

bank_kanatoko: () => [['bank', 'kanatoko']],
forge_kanatoko: () => [['forge', 'kanatoko']],

vehicle_shop: () => [['vehicles']],

monster_storage: () => [['storage']],
};
