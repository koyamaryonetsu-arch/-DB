














export const JOBS_R84A = {
furyo: {
id: 'furyo', name: 'ふりょう', kana: 'ふりょう', short: 'ふりょう', tier: 0, family: 'phys', color: '#3a8a4a',
desc: '緑の学生服をきた、けんかっ早い中学生。口は悪いけど、困っている仲間は、絶対に見捨てない。こぶしやバットで戦う。極めると霊界探偵になれる。',
mods: { hp: 1.2, mp: 0.7, str: 1.3, def: 1.05, agi: 1.15, mag: 0.4, heal: 0.7 },
weapons: ['claw', 'bat', 'none'], shield: false, armor: ['cloth', 'gi'], helm: false,
perLv: { str: 0.5, hp: 1 },
learn: [[1, 'fr_punch'], [2, 'fr_gan'], [3, 'fr_zutsuki'], [5, 'fr_hirune'], [7, 'fr_kabau'], [10, 'furyo_sig']],
},
reikai_tantei: {
id: 'reikai_tantei', name: '霊界探偵', kana: 'れいかいたんてい', short: '霊界探', tier: 1, req: ['furyo'], family: 'phys', color: '#3a6ad8',
desc: '霊界からたのまれて、不思議な事件を追う探偵。指先から青い光の玉「霊丸」をうつ。霊丸は、1回の戦いで2発までしかうてないが、とても強い。ふりょうを極めるとなれる。',
mods: { hp: 1.25, mp: 0.95, str: 1.45, def: 1.1, agi: 1.3, mag: 0.4, heal: 0.55 },
weapons: ['claw', 'none'], shield: false, armor: ['cloth', 'gi'], helm: false,
perLv: { str: 1, agi: 0.5 },
learn: [[1, 'rt_reigan'], [2, 'rt_tame'], [3, 'rt_dougu'], [5, 'rt_shotgun'], [7, 'rt_konjou'], [10, 'reikai_tantei_sig']],
},
yusuke: {
id: 'yusuke', name: '浦飯幽助', kana: 'うらめしゆうすけ', short: '幽助', tier: 2, req: ['reikai_tantei'], family: 'phys', color: '#2a9ad8',
desc: '白い道着で、れい光波動けんを修行した、一発の重いけんか屋。霊丸は1回の戦いで4発。倒れても、1回だけ「まだ、終わってねえ！」と立ち上がる。霊界探偵を極めるとなれる。',
mods: { hp: 1.5, mp: 0.9, str: 1.7, def: 1.2, agi: 1.5, mag: 0.6, heal: 0.95 },
weapons: ['claw', 'none'], shield: false, armor: ['cloth', 'gi'], helm: false,
perLv: { str: 1, agi: 1 },
passive: { rise: { hp: 0.3 } },
learn: [[1, 'yu_reikou'], [2, 'yu_shugyou'], [3, 'yu_niren'], [5, 'yu_nakama'], [7, 'yu_bakuretsu'], [10, 'yusuke_sig']],
},
makai_prince: {
id: 'makai_prince', name: '魔界の王の子', kana: 'まかいのおうのこ', short: '王の子', tier: 3, req: ['yusuke'], reqSuper: 1, family: 'phys', color: '#5a4ab8',
desc: '魔界の王の血に目覚めた、長い髪の姿。霊丸は1回の戦いで6発。倒れても1回だけ、HP半分で立ち上がり、しばらく力が上がる。浦飯幽助と、ほかの超級職を1つきわめた者だけがなれる。',
mods: { hp: 1.75, mp: 1.0, str: 1.95, def: 1.45, agi: 1.7, mag: 0.75, heal: 1.0 },
weapons: ['claw', 'none'], shield: false, armor: ['cloth', 'gi'], helm: false,
perLv: { str: 1.5, agi: 1, hp: 1 },
passive: { rise: { hp: 0.5, pow: 1.3, acts: 3 } },
learn: [[1, 'mk_youga'], [3, 'mk_mazoku'], [5, 'mk_sandan'], [7, 'mk_touki'], [8, 'mk_tanoshii'], [10, 'makai_prince_sig']],
},
};


export const R84A_ORDERS = [['furyo'], ['reikai_tantei'], ['yusuke'], ['makai_prince']];
export const R84A_JOBS = R84A_ORDERS.flat();


export const HINTS_R84A = {
yusuke: '霊界探偵を極めた者は、倒れても1回だけ立ち上がる、けんか屋になれるらしい…',
makai_prince: '浦飯幽助と、ほかの超級職を1つきわめた者は、魔界の王の血に目覚めるらしい…',
};
