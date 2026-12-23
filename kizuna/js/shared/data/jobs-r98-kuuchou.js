














import { RYU_SET } from './abilities-r85b.js?v=9cac4326539a';

const STATUS_ALL = ['poison', 'sleep', 'paralyze', 'confuse', 'blind', 'silence'];



RYU_SET.kuuchou = ['nadare', 'homura', 'madoka', 'kokuu', 'resshin'];

export const KIZUNA_KUUCHOU = {
job: {
id: 'kuuchou_master', name: '熱と風の空調マスター', kana: 'ねつとかぜのくうちょうますたー', short: '空調', tier: 4, req: ['rekka', 'facility_genius'], family: 'tech', color: '#e8603a',
desc: '火竜で温め、冷房で冷やし、かん気で悪いものを吹き飛ばす。戦いの温度を操る、空調のプロ。八竜の炎術士・烈火と天才しせつ管理者を極め、火竜と補助の技をたくさん使った者だけがなれる。',

mods: { hp: 1.7, mp: 2.1, str: 1.85, def: 1.5, agi: 1.45, mag: 1.7, heal: 1.15 },
weapons: ['axe', 'dagger', 'staff', 'claw', 'none'], shield: true, armor: ['cloth', 'gi', 'heavy'], helm: true,
perLv: { hp: 1.5, str: 0.5, mag: 1, heal: 0.5 },

passive: { foresee: 0.6 },
learn: [[1, 'km_ryu'], [2, 'km_mieruka'], [3, 'km_kiba'], [4, 'km_yochou'], [5, 'km_danbou'], [6, 'km_reibou'], [7, 'km_netpuu'], [8, 'km_kanki'], [10, 'kuuchou_master_sig']],
},
phantom: {
name: '熱と風の空調マスター', masters: ['rekka', 'facility_genius'],
conds: [{ use: ['karyu'], goal: 300, text: '火竜の技を300回使う' }, { use: ['support'], goal: 800, text: '補助の技を800回使う' }, { stat: 'heal', goal: 50000, text: '回復量の合計5万' }],
},
hint: '8ひきの火竜を従える炎術士と、建物の全てを見守る天才。2人の道を極めて火竜と補助の技を使い込んだ者は、熱と風を操れるらしい…',


abilities: {

km_ryu: {
name: '火竜をよぶ・冷暖', kana: 'かりゅうをよぶれいだん', kind: 'skill', job: 'kuuchou_master', mp: 7, target: 'self', role: 'dmg',
effect: { type: 'r85bRyu', set: 'kuuchou', pow: 1.15 },
desc: '火竜を1ぴき呼び出す。なだれ・ほむら・まどか・こくう・れっしんの5ひきから、自分で選ぶ。火竜ごとに、やくめとMPがちがう。', cast: '{a}の右腕で、竜の印が赤くかがやいた…！', anim: 'r85b_call',
},
km_kiba: {
name: '火竜の熱風きば', kana: 'かりゅうのねっぷうきば', kind: 'skill', job: 'kuuchou_master', mp: 10, target: 'enemy',
effect: { type: 'phys', mult: 3.4, element: 'fire' },
desc: '火竜のきばに、こうおんの熱風を乗せて、敵1体にかみつく。炎の大きなダメージ。', cast: '{a}の火竜の熱風きば！', anim: 'r85b_kiba',
},
km_danbou: {
name: '火竜の暖房', kana: 'かりゅうのだんぼう', kind: 'skill', job: 'kuuchou_master', mp: 14, target: 'allies', role: 'sup',
effect: { type: 'multi', parts: [{ type: 'buff', stat: 'atk', mult: 1.3, dur: 45 }, { type: 'heal', base: [55, 70], thr: 40 }] },
desc: '火竜のぬくい炎で、仲間全員の体をぽかぽかにする。攻撃力が上がり、HPも少し回復する。', cast: '{a}「体があたたまれば、力も出ます」', anim: 'r85b_kaina',
},
km_netpuu: {
name: '熱風の大れんぱつ', kana: 'ねっぷうのだいれんぱつ', kind: 'skill', job: 'kuuchou_master', mp: 18, target: 'enemies',
effect: { type: 'phys', mult: 0.56, hits: 6, random: true, element: 'fire' },
desc: '火竜のはく熱風の塊を、次々にうち出して、敵に、ばらばらに6回当てる。炎のダメージ。', cast: '{a}は、火竜に熱風を次々とはかせた！', anim: 'r85b_hanabi',
},

km_mieruka: {
name: '温度の見える化', kana: 'おんどのみえるか', kind: 'skill', job: 'kuuchou_master', mp: 4, target: 'enemies', role: 'sup',
effect: { type: 'multi', parts: [{ type: 'scan' }, { type: 'debuff', stat: 'def', mult: 0.85, dur: 30, chance: 0.7 }] },
desc: '敵全体の温度を、センサーで見える化する。弱点と効かない属性が全てわかり（図鑑にも残る）、守備力も下げる。', cast: '{a}は、敵の温度を見える化した！', anim: 'mieruka',
},
km_yochou: {
name: '予兆保全・冷暖', kana: 'よちょうほぜんれいだん', kind: 'skill', job: 'kuuchou_master', mp: 16, target: 'allies', role: 'sup',
effect: { type: 'multi', parts: [{ type: 'buff', stat: 'def', mult: 1.35, dur: 45 }, { type: 'regen', base: [14, 18], thr: 50, dur: 30 }] },
desc: 'こわれる前に、全て手を打つ。仲間全員の守備力が上がり、HPがしばらく少しずつ回復する。', cast: '{a}は、予兆を一つものがさない！', anim: 'yochou_shield',
},
km_reibou: {
name: '冷房全開', kana: 'れいぼうぜんかい', kind: 'skill', job: 'kuuchou_master', mp: 22, target: 'enemies',
effect: { type: 'magic', element: 'ice', base: [190, 225], thr: 90 },
desc: '大きな空調を全開にして、冷たい風で敵全体を凍らせる。氷の大きなダメージ。', cast: '{a}は、冷房を全開にした！', anim: 'aircon',
},
km_kanki: {
name: '大かん気', kana: 'だいかんき', kind: 'skill', job: 'kuuchou_master', mp: 20, target: 'allies', role: 'heal', field: true,
effect: { type: 'multi', parts: [{ type: 'cure', statuses: STATUS_ALL }, { type: 'heal', base: [115, 140], thr: 60 }] },
desc: '大きな風で空気を一気に入れ替える。仲間全員の悪いじょうたいを吹き飛ばして治し、HPも大きく回復する。', cast: '{a}は、大かん気で空気を一気に入れ替えた！さわやかな風がふく！', anim: 'heal_dance',
},

kuuchou_master_sig: {
name: '熱と風の全館運転', kana: 'ねつとかぜのぜんかんうんてん', kind: 'skill', job: 'kuuchou_master', mp: 40, target: 'enemies', role: 'dmg',
effect: {
type: 'multi',
parts: [
{ type: 'phys', mult: 1.75, element: 'fire' },
{ type: 'magic', element: 'ice', base: [200, 235], thr: 95 },
{ type: 'cure', target: 'allies', statuses: STATUS_ALL },
],
},
desc: '火竜の熱風で敵全体を温め、すぐに冷房の風で冷やす。炎と氷の、2つの大きなダメージ。最後に、かん気の風で仲間全員の悪いじょうたいを吹き飛ばす。', cast: '{a}「全館、運転開始！」火竜と空調が、一斉に動き出した！', anim: 'kuuchou_master_sig',
},
},
hira: {
abilities: {
hi_ondosa: {
name: '温度差の一撃', kana: 'おんどさのいちげき', kind: 'skill', job: 'kuuchou_master', hirameki: true, mp: 20, target: 'enemy',
effect: { type: 'multi', parts: [{ type: 'phys', mult: 2.0, element: 'fire' }, { type: 'magic', element: 'ice', base: [150, 175], thr: 85 }] },
desc: 'あつい熱風と、冷たい冷房を、続けて敵1体にぶつける。炎と氷の、2つのダメージ。', cast: '{a}は、あつい風と冷たい風を、続けてぶつけた！', anim: 'kizuna_ondo',
},
},
conds: { hi_ondosa: { from: { km_kiba: 10, km_reibou: 6 } } },
},


tags: ['ice', 'machine', 'work', 'guard'],
say: '「温度も風も、任せてください！」',
trial: '熱も風も、人のために操るものだ。',
vehicle: { id: 'netsukikyu', v: { name: '火竜の熱気球', price: 27000, jobs: ['kuuchou_master'], phantom: true, desc: '小さな火竜が、袋の中に熱い風を送る熱気球。空のうえは、いつもちょうどよい温度。' } },

trialAdj: [0.75, 0.78, 1.55],
work: 'rekka',
};
