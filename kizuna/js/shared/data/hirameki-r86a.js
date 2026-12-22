





const sk = (job, o) => ({ kind: 'skill', job, hirameki: true, ...o });

export const HIRA_R86A_ABILITIES = {

hi_shiroinu: sk('yokai_bridge', {
name: '白い犬のきば', kana: 'しろいいぬのきば', mp: 18, target: 'enemy',
effect: { type: 'phys', mult: 3.0, element: 'wind', vsBuff: 1.3, oni: true },
desc: '大きな白い犬のきばのような風が、敵1体にかみつく。自分を強くしている敵には、もっとよく効く。', cast: '{a}の後ろに、白い犬の姿がうかんだ！', anim: 'r86a_onizume',
}),

hi_nihiki: sk('ryujin_kenshi', {
name: '二ひきの竜のきば', kana: 'にひきのりゅうのきば', mp: 24, target: 'enemies', sword: true,
effect: { type: 'phys', mult: 0.95, hits: 2, r86a: 'dual' },
desc: '雷の竜と火の竜が、敵全体に2回ずつかみつく。1体ずつ、今の玉の属性と炎の、よく効く方で当たる。', cast: '{a}の刀から、2ひきの竜が飛び出した！', anim: 'r86a_senpu',
}),
};


export const HIRAMEKI_R86A = {
hi_shiroinu: { from: { kb_onizume: 10, kb_kaze: 6 } },
hi_nihiki: { from: { rs_futae: 10, rs_senpu: 6 } },
};
