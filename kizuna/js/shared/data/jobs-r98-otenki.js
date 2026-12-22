








export const KIZUNA_OTENKI = {
job: {
id: 'otenki_shihan', name: 'おてんき格闘流の師範', kana: 'おてんきかくとうりゅうのしはん', short: 'おてんき', tier: 4, req: ['hiryu_master', 'tenkou_tsukai'], family: 'phys', color: '#2a8ad8',
desc: '天気を操る格闘流の師範。雨をよぶと自分で水の姿に、晴れをよぶとお湯の姿にもどる。雨の中では、水のこぶしがもっと強くなる。飛竜昇天破の達人と天候を操る者を極め、素手の技と、雨と晴れの技をたくさん使った者だけがなれる。',
mods: { hp: 1.8, mp: 2.5, str: 1.75, def: 1.45, agi: 1.8, mag: 1.0, heal: 1.2 },
weapons: ['claw', 'none'], shield: false, armor: ['cloth', 'gi'], helm: false,
perLv: { str: 1, agi: 1.5, mp: 0.5 },

formPct: 0.25,
learn: [[1, 'ot_kaburu'], [2, 'ot_niwaka'], [3, 'ot_amatsubu'], [4, 'ot_hare'], [5, 'ot_kokoro'], [6, 'ot_inazuma'], [7, 'ot_hiryu'], [8, 'ot_taifuu'], [10, 'otenki_shihan_sig']],
},
phantom: {
name: 'おてんき格闘流の師範', masters: ['hiryu_master', 'tenkou_tsukai'],
conds: [{ use: ['fist'], goal: 500, text: '素手の技を500回使う' }, { use: ['rain'], goal: 200, text: '雨の技を200回使う' }, { use: ['sun'], goal: 200, text: '晴れの技を200回使う' }],
},
hint: '竜巻を操る格闘家と、空の天気を操る者。2人の道を極めた者は、雨と晴れで、自分の姿を変えられるらしい…',


abilities: {

ot_kaburu: {
name: 'じょうろとやかん', kana: 'じょうろとやかん', kind: 'skill', job: 'otenki_shihan', mp: 2, target: 'self', role: 'sup',
effect: { type: 'r84bForm' },
desc: 'じょうろの水をかぶると、素早くよけやすい水の姿に。やかんのお湯をかぶると、力と守りの強いお湯の姿になる。すぐに次の番が来る。', cast: '{a}は、頭からざぶんとかぶった！', anim: 'r84b_form',
},
ot_amatsubu: {
name: '雨粒けん', kana: 'あまつぶけん', kind: 'skill', job: 'otenki_shihan', mp: 7, target: 'enemy',
effect: { type: 'phys', mult: 0.42, hits: 8, element: 'water', r84b: 'te' },
desc: '雨粒のような速さで、敵1体を8回なぐる。水のダメージ。水の姿なら、もっと手数が増える。雨の中では、もっと強い。', cast: '{a}の雨粒けん！ぱらぱらぱらっ！', anim: 'r84b_amaguri',
},
ot_kokoro: {
name: '心のお天気', kana: 'こころのおてんき', kind: 'skill', job: 'otenki_shihan', mp: 10, target: 'self', role: 'sup',
effect: { type: 'r84bKokoro', left: 3 },
desc: '心の中を、雨のち晴れにする。自分が3回動くまで、水の姿とお湯の姿の、両方のよい所を持つ。', cast: '{a}は、目を閉じた…心の空に、にじがかかる。', anim: 'r84b_kokoro',
},
ot_hiryu: {
name: 'お天気昇天破', kana: 'おてんきしょうてんは', kind: 'skill', job: 'otenki_shihan', mp: 20, target: 'enemies', role: 'dmg',
effect: { type: 'r84bHiryu', mult: 2.2, vsBuff: 0.25, water: 1.4, swing: 0.9 },
desc: 'うずをまくように構えて、次の自分の番まで待つ。敵の攻撃を受けると、大きな竜巻で敵全体にやり返す。敵が強くなっているほど、水の姿なら、もっと強い。', cast: '{a}は、空の風を集めて、構えた…！', anim: 'ranma_sig',
},

ot_niwaka: {
name: 'にわか雨よほう', kana: 'にわかあめよほう', kind: 'skill', job: 'otenki_shihan', mp: 14, target: 'allies', role: 'heal', weather: 'rain',
effect: { type: 'multi', parts: [{ type: 'weather', kind: 'rain', turns: 8 }, { type: 'heal', base: [50, 62], thr: 40 }] },
desc: '「このあと、にわか雨です！」空を雨に変える。雨の間は水の力が強くなり、自分は水の姿になる。仲間全員のHPも少し回復する。', cast: '{a}「このあと、にわか雨です！」', anim: 'heal2',
},
ot_hare: {
name: '晴れのち晴れよほう', kana: 'はれのちはれよほう', kind: 'skill', job: 'otenki_shihan', mp: 14, target: 'allies', role: 'sup', weather: 'sun',
effect: { type: 'multi', parts: [{ type: 'weather', kind: 'sun', turns: 8 }, { type: 'buff', stat: 'atk', mult: 1.25, dur: 40 }] },
desc: '「明日も、あさっても晴れ！」空を晴れに変える。晴れの間は炎の力が強くなり、自分はお湯の姿にもどる。仲間全員の攻撃力も上がる。', cast: '{a}「明日も、あさっても晴れです！」', anim: 'buff',
},
ot_inazuma: {
name: '稲妻かかと落とし', kana: 'いなずまかかとおとし', kind: 'skill', job: 'otenki_shihan', mp: 9, target: 'enemy', weather: 'thunder',
effect: { type: 'phys', mult: 3.4, element: 'bolt' },
desc: '雷と一緒に、高く振り上げたかかとを落とす。敵1体に雷の大ダメージ。', cast: '{a}の稲妻かかと落とし！ゴロゴロ…ドーン！', anim: 'r84b_kick',
},
ot_taifuu: {
name: '台風のまわしげり', kana: 'たいふうのまわしげり', kind: 'skill', job: 'otenki_shihan', mp: 16, target: 'enemies',
effect: {
type: 'multi',
parts: [
{ type: 'phys', mult: 1.4, element: 'wind' },
{ type: 'atbSet', sub: 30, chance: 0.25, msg: '{t}は、風に飛ばされて目を回した！', failMsg: '{t}は、ふみとどまった！' },
],
},
desc: '台風のように、ぐるぐる回ってけとばす。敵全体に風のダメージ。風に飛ばされて止まる敵もいる。', cast: '{a}「台風、上陸します！」ぐるぐるぐるっ！', anim: 'wind2',
},

otenki_shihan_sig: {
name: '雨ふり飛竜昇天破', kana: 'あめふりひりゅうしょうてんは', kind: 'skill', job: 'otenki_shihan', mp: 30, target: 'enemies', role: 'dmg', weather: 'rain',
effect: {
type: 'multi',
parts: [
{ type: 'weather', kind: 'rain', target: 'self', turns: 12 },
{ type: 'phys', mult: 2.1, element: 'wind', vsBuff84: 0.2 },
{ type: 'phys', mult: 0.6, hits: 4, random: true, element: 'water' },
],
},
desc: '空を雨に変えて、大きな竜巻を落とす。敵全体に風のダメージ。敵が強くなっているほど強い。さらに、雨粒の竜巻が、敵にランダムで4回、水の追い打ち。雨の間、自分は水の姿になる。', cast: '{a}「本日の天気は…雨のち、竜巻です！」', anim: 'otenki_shihan_sig',
},
},
hira: {
abilities: {
hi_niji: {
name: '雨上がりのにじキック', kana: 'あめあがりのにじきっく', kind: 'skill', job: 'otenki_shihan', hirameki: true, mp: 20, target: 'enemy', weather: 'sun',
effect: { type: 'multi', parts: [{ type: 'phys', mult: 2.4, element: 'light' }, { type: 'phys', mult: 1.0, element: 'water' }] },
desc: '雨上がりの空に、にじをかけるようなけり。敵1体に光と水の、2つのダメージ。', cast: '{a}「雨上がりには…にじキック！」', anim: 'kizuna_niji',
},
},
conds: { hi_niji: { from: { ot_amatsubu: 10, ot_niwaka: 6 } } },
},


tags: ['dark', 'wind', 'ice', 'bolt'],
say: '「本日の天気は、雨のち竜巻！」',
trial: '空も心も、自分でかえてみせよ。',
vehicle: { id: 'panda_amagumo', v: { name: 'パンダの雨雲', price: 27000, jobs: ['otenki_shihan'], phantom: true, desc: '雨雲にのった、大きなパンダ。かさをさして、空の上をのっしのっしと歩く。雨のあとには、にじが出る。' } },


trialAdj: [1.27, 1.12, 1.36],
work: 'ranma',
};
