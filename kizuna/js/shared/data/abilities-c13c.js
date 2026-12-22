






export const GRAB = 'm13m_grab';
export const CARRY = 'm13m_carry';
export const SPIN = 'm13w_spin';
export const TORNADO = 'm13w_tornado';
export const STOP = 'm13w_stop';
export const C13C_ABILITIES = {

m13c_sh_ram: {
name: 'もこもこ頭突き', kind: 'monster', mp: 2, target: 'enemy',
effect: { type: 'phys', mult: 1.38 }, cast: '{a}が、もこもこの頭で、{t}に体当たりした！', anim: 'c13c_ram',
desc: 'もこもこの頭で体当たりして、1人に大きなダメージ。',
},
m13c_sh_wool: {
name: 'ふわふわの毛', kind: 'monster', mp: 4, target: 'enemies',
effect: { type: 'multi', parts: [{ type: 'magic', base: [120, 134], thr: 99, element: 'wind' }, { type: 'status', status: 'sleep', chance: 0.1, turns: [2, 2] }] }, cast: '{a}の毛が、ふわふわと、辺りに舞った！', anim: 'c13c_wool',
desc: 'ふわふわの毛を飛ばして、敵みんなに風のダメージ。ねむらせることがある。',
},

m13c_cr_peck: {
name: 'くるりくちばし', kind: 'monster', mp: 2, target: 'enemy',
effect: { type: 'phys', mult: 1.4 }, cast: '{a}が、くるりと回って、{t}をつついた！', anim: 'c13c_peck',
desc: 'くるりと回ってつつき、1人に大きなダメージ。',
},
m13c_cr_caw: {
name: 'カアカアさわぐ', kind: 'monster', mp: 4, target: 'enemies',
effect: { type: 'multi', parts: [{ type: 'magic', base: [118, 132], thr: 99, element: 'dark' }, { type: 'debuff', stat: 'def', mult: 0.85, chance: 0.25 }] }, cast: '{a}が、「風はどっちだ！」と、カアカアさわいだ！', anim: 'c13c_caw',
desc: 'さわがしく鳴いて、敵みんなに闇のダメージ。守りを下げることがある。',
},

m13c_ms_bite: {
name: '小麦かじり', kind: 'monster', mp: 2, target: 'enemy',
effect: { type: 'phys', mult: 1.36 }, cast: '{a}が、すばやく、{t}にかじりついた！', anim: 'c13c_bite',
desc: '素早くかじりついて、1人に大きなダメージ。',
},
m13c_ms_flour: {
name: '粉けむり', kind: 'monster', mp: 4, target: 'enemies',
effect: { type: 'multi', parts: [{ type: 'magic', base: [120, 134], thr: 99, element: 'blast' }, { type: 'status', status: 'blind', chance: 0.15, turns: [2, 2] }] }, cast: '{a}が、小麦粉を、ぱっとまき散らした！', anim: 'c13c_flour',
desc: '小麦粉をまき散らして、敵みんなにダメージ。目をくらませることがある。',
},

m13c_im_spin: {
name: 'くるくる体当たり', kind: 'monster', mp: 2, target: 'enemy',
effect: { type: 'phys', mult: 1.36 }, cast: '{a}が、くるくる回りながら、{t}にぶつかった！', anim: 'c13c_spin',
desc: 'くるくる回ってぶつかり、1人に大きなダメージ。',
},
m13c_im_dust: {
name: '砂ぼこり', kind: 'monster', mp: 4, target: 'enemies',
effect: { type: 'magic', base: [122, 136], thr: 99, element: 'wind' }, cast: '{a}の周りに、砂ぼこりが、うずをまいた！', anim: 'c13c_dust',
desc: '砂ぼこりのうずで、敵みんなに風のダメージ。',
},

m13c_bt_horn: {
name: '歯車づの', kind: 'monster', mp: 2, target: 'enemy',
effect: { type: 'phys', mult: 1.42 }, cast: '{a}が、ぎしぎしと、角で{t}を突き上げた！', anim: 'c13c_horn',
desc: '角で突き上げて、1人に大きなダメージ。',
},
m13c_bt_turn: {
name: '歯車を回す', kind: 'monster', mp: 3, target: 'self',
effect: { type: 'buff', stat: 'def', mult: 1.3 }, cast: '{a}は、背中の歯車を、ギギッと回した！', anim: 'c13c_turn',
desc: '背中の歯車を回して、自分の守りを上げる。',
},

m13c_wh_slam: {
name: 'ごうごう突風', kind: 'monster', mp: 2, target: 'enemy',
effect: { type: 'phys', mult: 1.4 }, cast: '{a}が、ごうっと、{t}にふきつけた！', anim: 'c13c_slam',
desc: '強い風をふきつけて、1人に大きなダメージ。',
},
m13c_wh_gust: {
name: 'つむじあらし', kind: 'monster', mp: 4, target: 'enemies',
effect: { type: 'multi', parts: [{ type: 'magic', base: [120, 134], thr: 99, element: 'wind' }, { type: 'debuff', stat: 'agi', mult: 0.85, chance: 0.25 }] }, cast: '{a}が、塔の中を、ごうごうと暴れまわった！', anim: 'c13c_gust',
desc: '暴れまわって、敵みんなに風のダメージ。素早さを下げることがある。',
},


m13m_claw: {
name: 'するどいツメ', kind: 'monster', mp: 0, target: 'enemy',
effect: { type: 'phys', mult: 1.15 }, cast: '{a}が、するどいツメで、{t}をひっかいた！', anim: 'c13m_claw',
desc: 'するどいツメで、1人にダメージ。',
},
m13m_dive: {
name: '急降下', kind: 'monster', mp: 0, target: 'enemy',
effect: { type: 'phys', mult: 1.12 }, cast: '{a}が、空から、{t}めがけて急降下した！', anim: 'c13m_dive',
desc: '空から急降下して、1人にダメージ。',
},
m13m_wing: {
name: '翼の風', kind: 'monster', mp: 0, target: 'enemies',
effect: { type: 'magic', base: [560, 620], thr: 99, element: 'wind' }, cast: '{a}が、大きな翼で、ばさばさと風を起こした！', anim: 'c13m_wing',
desc: '翼で風を起こして、敵みんなに風のダメージ。',
},

[GRAB]: {
name: 'つかんで飛び上がる', kind: 'monster', target: 'self',
effect: { type: 'c13cGrab' }, cast: '', anim: 'c13m_grab',
desc: '仲間を1人つかんで、空へ飛び上がる。つぎの番に、戦いの外へ運ぶつもりだ。',
},
[CARRY]: {
name: '遠くへ運ぶ', kind: 'monster', target: 'self',
effect: { type: 'c13cCarry' }, cast: '', anim: 'c13m_carry',
desc: 'つかんだ仲間を、戦いの外へ運んでいく。',
},


m13w_broom: {
name: 'ほうきでバシッ', kind: 'monster', mp: 0, target: 'enemy',
effect: { type: 'phys', mult: 0.36 }, cast: '{a}が、ほうきで、{t}をバシッとたたいた！', anim: 'c13w_broom',
desc: 'ほうきでたたいて、1人にダメージ。',
},
m13w_kick: {
name: 'とんがりぐつキック', kind: 'monster', mp: 0, target: 'enemy',
effect: { type: 'phys', mult: 0.36 }, cast: '{a}が、とんがったくつで、{t}をけとばした！', anim: 'c13w_kick',
desc: 'とんがったくつでけって、1人にダメージ。',
},
m13w_gust: {
name: 'つむじ風', kind: 'monster', mp: 0, target: 'enemies',
effect: { type: 'magic', base: [270, 294], thr: 99, element: 'wind' }, cast: '{a}が、ほうきをひとふりすると、つむじ風が起きた！', anim: 'c13w_gust',
desc: 'つむじ風を起こして、敵みんなに風のダメージ。',
},
m13w_hex: {
name: 'ひっひっひの呪い', kind: 'monster', mp: 0, target: 'enemies',
effect: { type: 'multi', parts: [{ type: 'magic', base: [262, 290], thr: 99, element: 'dark' }, { type: 'debuff', stat: 'atk', mult: 0.85, chance: 0.25 }] }, cast: '{a}が、「ひっひっひ！風は、全部わたしのものさ！」と笑った！', anim: 'c13w_hex',
desc: 'あやしい笑い声で、敵みんなに闇のダメージ。力を下げることがある。',
},

[SPIN]: {
name: 'ほうきを回す', kind: 'monster', target: 'self',
effect: { type: 'c13cSpin' }, cast: '', anim: 'c13w_spin',
desc: 'ほうきを、くるくる回す。つぎの番に、たつまきが来る。風の技を当てると、たつまきが弱まる。',
},
[TORNADO]: {
name: 'たつまき', kind: 'monster', target: 'enemies',
effect: { type: 'c13cTornado' }, cast: '', anim: 'c13w_tornado',
desc: '大きなたつまきで、敵みんなに大きなダメージ。1人が、目を回して1回休みになる。',
},
[STOP]: {
name: 'ほうきが止まる', kind: 'monster', target: 'self',
effect: { type: 'c13cStop' }, cast: '', anim: 'c13w_stop',
desc: '金のくつの力で、ほうきの風が止まってしまった。',
},
};
