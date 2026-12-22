









const sk = (job, o) => ({ kind: 'skill', job, hirameki: true, ...o });

export const HIRA_R29_ABILITIES = {

hi_ryutsui_shou: sk('hitokiri', {
name: '竜ついしょう閃', kana: 'りゅうついしょうせん', mp: 9, target: 'enemy',
effect: { type: 'phys', mult: 1.3, hits: 2 },
desc: '下から切り上げて飛び上がり、そのまま真上から打ち下ろす。敵1体を2回切る。', cast: '{a}の飛天御剣流！竜ついしょう閃！', anim: 'slash_heavy',
}),

hi_kogarashi: sk('himura', {
name: '竜巻閃・こがらし', kana: 'りゅうかんせんこがらし', mp: 12, target: 'enemy',
effect: { type: 'phys', mult: 2.9, critBonus: 0.1 },
desc: 'こがらしのように、すっと敵の後ろへ回り込んで切る。敵1体に大きなダメージ。会心も出やすい。', cast: '{a}の飛天御剣流！竜巻閃・こがらし！', anim: 'wind2',
}),

hi_shin_kuzu: sk('hiten', {
name: '真・九頭竜閃', kana: 'しんくずりゅうせん', mp: 30, target: 'enemy',
effect: { type: 'phys', mult: 0.45, hits: 9, ignoreDef: 0.2 },
desc: '神速で打ち込む、本当の九頭竜閃。敵1体を9回切る。守りの固い敵にもよく効く。', cast: '{a}の飛天御剣流！真・九頭竜閃！', anim: 'himura_sig',
}),

hi_dai_doryu: sk('hiten', {
name: '大土竜閃', kana: 'だいどりゅうせん', mp: 20, target: 'enemies',
effect: {
type: 'multi',
parts: [
{ type: 'phys', mult: 1.9 },
{ type: 'atbSet', sub: 40, chance: 0.45, msg: '{t}は、ゆれる地面で転んだ！', failMsg: '{t}は、ふんばった！' },
],
},
desc: '刀で大地を打ちわり、大きな岩を飛ばす。敵全体に大ダメージ。転んで動きが止まる敵もいる。', cast: '{a}の飛天御剣流！大土竜閃！', anim: 'quake',
}),
};


export const HIRAMEKI_R29 = {
hi_ryutsui_shou: { from: { htk_ryusho: 12, rurouni_sig: 6 } },
hi_kogarashi: { from: { hm_arashi: 10, hm_tsumuji: 6 } },
hi_shin_kuzu: { from: { ht_shinsoku: 10, himura_sig: 4 } },
hi_dai_doryu: { from: { ht_ootatsu: 8, rr_doryu: 20 } },
};
