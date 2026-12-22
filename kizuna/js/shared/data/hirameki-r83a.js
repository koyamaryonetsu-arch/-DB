






const sk = (job, o) => ({ kind: 'skill', job, hirameki: true, ...o });

export const HIRA_R83A_ABILITIES = {

hi_iwashi: sk('fishing_doshi', {
name: 'いわしの大群', kana: 'いわしのおおぐん', mp: 5, target: 'group',
effect: { type: 'magic', element: 'water', base: [24, 32], thr: 26 },
desc: '釣り糸にかかったいわしのむれが、一斉に飛びかかる。同じ種類の敵をまとめて、水のダメージ。', cast: '{a}の釣り糸に、いわしの大群がかかった！', anim: 'r83a_fish',
}),

hi_tsumujifuda: sk('sennin_doshi', {
name: 'つむじ風のおふだ', kana: 'つむじかぜのおふだ', mp: 9, target: 'enemies',
effect: { type: 'magic', element: 'wind', base: [46, 58], thr: 42 },
desc: 'たくさんのおふだを、つむじ風に乗せてばらまく。敵全体に風のダメージ。', cast: '{a}は、おふだをつむじ風に乗せた！', anim: 'r83a_ofuda',
}),

hi_supu_kaze: sk('taikobo', {
name: 'スープーのつむじ風', kana: 'すーぷーのつむじかぜ', mp: 14, target: 'enemy',
effect: { type: 'magic', element: 'wind', base: [122, 142], thr: 62 },
desc: '空飛ぶカバのスープーが、空の上から大きなつむじ風を起こす。敵1体に風の大ダメージ。', cast: '{a}「スープー、たのむ！」', anim: 'r83a_wind2',
}),

hi_taikyoku_kaze: sk('hoshin_gunshi', {
name: '太極の大風', kana: 'たいきょくのおおかぜ', mp: 28, target: 'enemies',
effect: { type: 'magic', element: 'wind', base: [134, 156], thr: 86 },
desc: '白と黒の太極の力を、大きな風に乗せる。敵全体に風の大ダメージ。', cast: '{a}「太極の大風！」', anim: 'sennin_doshi_sig',
}),
};


export const HIRAMEKI_R83A = {
hi_iwashi: { from: { fd_tsurizao: 20, fd_nonbiri: 8 } },
hi_tsumujifuda: { from: { sd_dashin: 10, fd_ofuda: 15 } },
hi_supu_kaze: { from: { tk_supu: 6, tk_yaiba: 10 } },
hi_taikyoku_kaze: { from: { hg_ten: 10, taikobo_sig: 6 } },
};
