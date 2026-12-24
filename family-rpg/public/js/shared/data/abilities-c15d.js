// 第5部「名もない大地」第1章 第4幕「大あごの王」の 魔物・カゲバシリの長・大あごの王の 技（戦いの 係。abilities.js で まぜる）
// 呪文の ダメージは base（thr: 99 で 魔力に よらない）。レベル22から 0.7倍に なる（battle.js の enemyFixedScale）
// とくべつな こうか（shared/battle-c15d.js の c15dEffect）:
//   長 … c15dCall 仲間を 呼ぶ（前ぶれ）・c15dPounce 群れの 飛びかかり・c15dLost 群れが いなくて きょろきょろ（休み）・c15dBack 命令「背中を合わせる」
//   王 … c15dOpen 大口（前ぶれ）・c15dBite がぶり・c15dStuck 口に 骨（休み）・c15dRaise 命令「骨を立てる」・c15dRoar ほえる・c15dBuddy 相棒が ほえる・c15dLook 巣の ほうを 見る（なにも しない）
// 絵は ぜんぶ 主役の 見える skfx の 形（client/render/skfx-m11.js）

export const CALL = 'm15p_call', POUNCE = 'm15p_pounce', LOST = 'm15p_lost', BACK = 'm15p_back';
export const OPENJ = 'm15k_open', BITE = 'm15k_bite', STUCK = 'm15k_stuck', RAISE = 'm15k_raise', ROAR = 'm15k_roar', BUDDY = 'm15k_buddy', LOOK = 'm15k_look';
const M = { kind: 'monster', mp: 0 };
const me = (name, type, desc) => ({ name, ...M, target: 'self', effect: { type }, cast: '', anim: 'charge', desc });
const mine = (name, kana, type, desc) => ({ name, kana, kind: 'skill', mp: 0, target: 'self', noAuto: true, cmdOnly: true, effect: { type }, cast: '', anim: 'charge', desc });

export const C15D_ABILITIES = {
  // ── ホネカブリ ──
  m15_sk_drop: {
    name: 'あばら家どっしん', kana: 'あばらやどっしん', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 1.4 }, { type: 'debuff', stat: 'agi', mult: 0.85, chance: 0.3 }] }, cast: 'よっこい…どっしーん！{a}が、骨の家ごと、{t}に乗っかった！', anim: 'smash',
    desc: '骨の家をしょったまま、1体に体当たり。素早さを下げることがある。',
  },
  m15_sk_house: {
    name: '骨の中へどうぞ', kana: 'ほねのなかへどうぞ', kind: 'monster', mp: 8, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'buff', stat: 'def', mult: 1.24, dur: 28 }, { type: 'buff', stat: 'mag', mult: 1.12, dur: 28 }] }, cast: '{a}が、骨の家を広げて、みんなを手まねきした！', anim: 'heal_dance',
    desc: '味方みんなを骨の家に入れて、守りと魔力を上げる。少しせまい。',
  },
  // ── ガラガラシッポ ──
  m15_cl_rattle: {
    name: 'しっぽガラガラ', kana: 'しっぽがらがら', kind: 'monster', mp: 8, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [112, 126], thr: 99 }, { type: 'atbSet', sub: 12, chance: 0.22, msg: '{t}は、音が気になって、動きが止まった！', failMsg: '{t}は、気にしない！' }] }, cast: 'ガラガラガラガラ！{a}が、しっぽを高く上げて鳴らした！', anim: 'void',
    desc: 'しっぽの骨を鳴らして、敵みんなにダメージ。次の番が、遅くなることがある。',
  },
  m15_cl_spin: {
    name: '骨しっぽ回し', kana: 'ほねしっぽまわし', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'phys', mult: 0.5, hits: 3 }, cast: 'ぶん、ぶん、ぶん！{a}が、くるくる回って、{t}にしっぽをぶつけた！', anim: 'slash_heavy',
    desc: '走りながらくるりと回って、しっぽで1体に3回ダメージ。',
  },
  // ── ソラノソウジヤ ──
  m15_vu_sweep: {
    name: '大そうじの風', kana: 'おおそうじのかぜ', kind: 'monster', mp: 9, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [124, 138], thr: 99, element: 'wind' }, { type: 'debuff', stat: 'atk', mult: 0.87, chance: 0.25 }] }, cast: '「はい、どいて、どいて！」{a}が、大きなほうきで、一気にはいた！', anim: 'wind_petal',
    desc: 'ほうきと翼で大風を起こし、敵みんなに風のダメージ。力を下げることがある。',
  },
  m15_vu_check: {
    name: 'ぴかぴか点検', kana: 'ぴかぴかてんけん', kind: 'monster', mp: 9, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'heal', base: [150, 180], thr: 99 }, { type: 'regen', base: [20, 26], thr: 70, dur: 16 }] }, cast: '{a}が、みんなの顔をのぞきこんで、きゅっきゅっとふいてくれた！', anim: 'heal_dance',
    desc: '味方みんなのよごれをふいて、HPを回復する。その後も、少しずつ回復する。',
  },
  // ── スナケムリン ──
  m15_du_sneeze: {
    name: '砂のくしゃみ', kana: 'すなのくしゃみ', kind: 'monster', mp: 8, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [118, 132], thr: 99, element: 'wind' }, { type: 'status', status: 'blind', chance: 0.2, turns: [2, 3] }] }, cast: 'は…は…はーっくしょん！{a}が、体ごと、ぶわっと広がった！', anim: 'quake',
    desc: '自分の体の砂を、くしゃみで飛ばす。敵みんなにダメージ。目が見えにくくなることがある。',
  },
  m15_du_hide: {
    name: 'もくもくかくれんぼ', kana: 'もくもくかくれんぼ', kind: 'monster', mp: 8, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'buff', stat: 'agi', mult: 1.25, dur: 28 }, { type: 'buff', stat: 'def', mult: 1.12, dur: 28 }] }, cast: 'もくもくもく…{a}が、みんなを砂けむりでかくした！', anim: 'heal_dance',
    desc: '味方みんなを砂けむりでつつみ、素早さと守りを上げる。みんな、少しざらざらになる。',
  },
  // ── ホネミガキ ──
  m15_bt_tackle: {
    name: 'つや出しタックル', kana: 'つやだしたっくる', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'phys', mult: 0.74, hits: 2, critBonus: 0.08 }, cast: 'きゅっきゅっ、つるーん！{a}が、ぴかぴかの体で、{t}にぶつかった！', anim: 'smash',
    desc: 'みがいた体ですべって、1体に2回ダメージ。会心が、少し出やすい。',
  },
  m15_bt_shine: {
    name: '七色のつや', kana: 'なないろのつや', kind: 'monster', mp: 9, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [122, 136], thr: 99, element: 'light' }, { type: 'debuff', stat: 'def', mult: 0.86, chance: 0.25 }] }, cast: '{a}の背中が、七色にきらり！みんな、思わず見とれてしまった！', anim: 'void',
    desc: 'じまんのつやを見せて、敵みんなに光のダメージ。守りを下げることがある。',
  },
  // ── カゲバシリ ──
  m15_rp_dash: {
    name: '影走り', kana: 'かげばしり', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'phys', mult: 0.76, hits: 2, critBonus: 0.12 }, cast: 'さっ…！{a}の姿が影になって、{t}の横を走りぬけた！', anim: 'slash_heavy',
    desc: '影のように走りぬけて、1体を2回切る。会心が出やすい。',
  },
  m15_rp_glare: {
    name: 'せいいっぱいのにらみ', kana: 'せいいっぱいのにらみ', kind: 'monster', mp: 6, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [100, 114], thr: 99, element: 'dark' }, { type: 'debuff', stat: 'atk', mult: 0.86, chance: 0.35 }] }, cast: '{a}が、せいいっぱい、こわい顔でにらんだ！…足は、ぷるぷるしている。', anim: 'void',
    desc: 'こわい顔でにらんで、敵みんなにダメージ。力を下げることがある。本当は、自分が一番こわい。',
  },

  // ── カゲバシリの長 ──
  m15p_claw: { name: '月夜のツメ', ...M, target: 'enemy', effect: { type: 'phys', mult: 0.37 }, cast: 'ひゅっ…！{a}のツメが、{t}の前を走った！', anim: 'slash_heavy', desc: 'かぎ形のツメで、1人にダメージ。' },
  m15p_tail: { name: '砂けりターン', ...M, target: 'enemies', effect: { type: 'phys', mult: 0.27 }, cast: 'ザザザッ！{a}が、急に向きを変えて、砂としっぽをぶつけてきた！', anim: 'quake', desc: '砂をけり上げて回り、全員にダメージ。' },
  m15p_cry: { name: '長のひと声', ...M, target: 'enemies', effect: { type: 'magic', base: [226, 248], thr: 99, element: 'dark' }, cast: 'クルルル…ギャオウ！{a}の声が、谷にひびいた！', anim: 'void', desc: '低い声をひびかせて、全員にダメージ。' },
  [CALL]: me('仲間を呼ぶ', 'c15dCall', '群れがまわりを走りだす。次の番に、背中があいている人へ飛びかかる。「背中を合わせる」と、2人いっしょに守れる。'),
  [POUNCE]: { ...me('群れの飛びかかり', 'c15dPounce', '背中があいている人みんなに、群れが飛びかかる。背中を合わせていれば、当たらない。'), target: 'enemies' },
  [LOST]: me('きょろきょろ', 'c15dLost', '群れが目を回して、長だけになっている。攻撃してこない。今が攻めどき。'),
  [BACK]: mine('背中を合わせる', 'せなかをあわせる', 'c15dBack', 'となりの人と背中を合わせる。1人が選べば、2人とも、群れの飛びかかりから守られる。'),

  // ── 大あごの王 ──
  m15k_tail: { name: '王のしっぽ', ...M, target: 'enemy', effect: { type: 'phys', mult: 0.38 }, cast: 'ブオオン！{a}の太いしっぽが、{t}をはらった！', anim: 'smash', desc: '太いしっぽで、1人にダメージ。' },
  m15k_step: { name: '王の足音', ...M, target: 'enemies', effect: { type: 'phys', mult: 0.27 }, cast: 'ずしーん！ずしーん！{a}の足音で、谷じゅうがゆれた！', anim: 'quake', desc: '大きな足で地面をゆらして、全員にダメージ。' },
  m15k_breath: { name: '王の鼻息', ...M, target: 'enemies', effect: { type: 'magic', base: [230, 252], thr: 99, element: 'wind' }, cast: 'フシューーッ！{a}の熱い鼻息が、砂をまき上げた！', anim: 'wind_petal', desc: '強い鼻息で、全員にダメージ。' },
  [OPENJ]: me('大口を開ける', 'c15dOpen', '大きな口を開けて、次の番にかみつく。開いている間だけ、口に「骨を立てる」ことができる。'),
  [BITE]: { ...me('大あご', 'c15dBite', '大きな口で、1人にがぶり。まわりの人にも、少しダメージ。'), target: 'enemy' },
  [STUCK]: me('口に骨', 'c15dStuck', '口に骨が立って、閉じられない。攻撃してこない。今が攻めどき。'),
  [RAISE]: mine('骨を立てる', 'ほねをたてる', 'c15dRaise', '大きな骨を、王の口の中に立てる。みんなで持ち上げよう。足りなくても、持ち上げた分は、次に残る。'),
  [ROAR]: { ...me('王の声', 'c15dRoar', '谷じゅうにひびく声。みんなの行動ゲージが、0にもどる。'), target: 'enemies' },
  [BUDDY]: me('相棒の声', 'c15dBuddy', '相棒が、みんなの前に立ってほえる。'),
  [LOOK]: me('巣のほうを見る', 'c15dLook', '戦うのを忘れて、空っぽの巣のほうを見ている。'),
};
