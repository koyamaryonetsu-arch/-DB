// 第6部 第1章 第2幕の 魔物・綱切り・声集めの 技（戦いの 係。abilities.js で まぜる。きまりは abilities-c18a.js と おなじ）※ ネタバレ注意
// 呪文の ダメージは base（thr: 99 で 魔力に よらない）
// とくべつな こうか（shared/battle-c18b.js）: c18tBlade 刃が上がる（前ぶれ）・c18tFall 荷が落ちる・c18tDizzy ふらつく・c18tPull 命令「引く」／
//   c18kCall 栓を抜く（前ぶれ）・c18kOpen びんを開ける・c18kCrack 耳をふさぐ（休み）。声集めの「歌う」は ふつうの 技で、終わりに 声が びんに 入る
// 絵は ぜんぶ 主役の 見える skfx の 形（client/render/skfx-m17.js）
export const BLADE = 'm18t_blade', FALL = 'm18t_fall', DIZZY = 'm18t_dizzy', PULL = 'm18t_pull';
export const CALL = 'm18k_call', SING = 'm18k_sing', OPEN = 'm18k_open', CRACK = 'm18k_crack';
const M = { kind: 'monster', mp: 0 };
const me = (name, kana, type, desc) => ({ name, kana, ...M, target: 'self', effect: { type }, cast: '', anim: 'charge', desc });
const own = (name, kana, mp, target, effect, cast, anim, desc, more = {}) => ({ name, kana, kind: 'monster', mp, target, ...more, effect, cast, anim, desc });
const two = (...parts) => ({ type: 'multi', parts });
const SUP = { role: 'sup' };

export const C18B_ABILITIES = {
  // ── つりかぎ ──
  m18_kg_hook: own('船底さらい', 'ふなぞこさらい', 6, 'enemy', two({ type: 'phys', mult: 1.5 }, { type: 'debuff', stat: 'agi', mult: 0.86, chance: 0.3 }), '{a}が音もなく下りて来て、{t}をさらい上げた！', 'slash_heavy', '下からすくい上げて、放す。1体にダメージ。素早さを下げることがある。'),
  m18_kg_swing: own('大ぶりの弧', 'おおぶりのこ', 9, 'enemies', { type: 'phys', mult: 0.88 }, '{a}は綱いっぱいに振れて、端から端まで通りぬけた！', 'whirl', '長い綱の先で、大きく弧をえがく。敵みんなにダメージ。'),
  // ── からっぽの上着 ──
  m18_uw_sleeve: own('そでの抱擁', 'そでのほうよう', 7, 'enemy', two({ type: 'magic', base: [226, 250], thr: 99, element: 'dark' }, { type: 'debuff', stat: 'atk', mult: 0.86, chance: 0.3 }), '{a}の長いそでが、{t}をだれかとまちがえて抱きしめた！', 'void', 'からのそでで、強く抱きしめる。1体に闇のダメージ。力を下げることがある。'),
  m18_uw_lining: own('裏地のぬくもり', 'うらじのぬくもり', 9, 'allies', two({ type: 'heal', base: [150, 180], thr: 99 }, { type: 'buff', stat: 'def', mult: 1.14, dur: 26 }), '{a}が前を開いた。裏地に、まだ少し、ぬくもりがある。', 'heal_dance', '残っていたぬくもりで包む。味方みんなのHPを回復し、守りを上げる。', SUP),
  // ── 板ばしり ──
  m18_it_dash: own('一枚渡り', 'いちまいわたり', 6, 'enemy', two({ type: 'phys', mult: 0.8, hits: 2 }, { type: 'debuff', stat: 'def', mult: 0.87, chance: 0.28 }), '{a}は板の上をかけぬけ、返す足で、{t}をもう一度ふんだ！', 'smash', '細い板をかけて、行きと帰りに当たる。1体を2回攻撃。守りを下げることがある。'),
  m18_it_bridge: own('渡し板', 'わたしいた', 8, 'allies', two({ type: 'buff', stat: 'agi', mult: 1.18, dur: 28 }, { type: 'buff', stat: 'def', mult: 1.14, dur: 28 }), '{a}が、すき間に板をかけた。足もとが、もう揺れない。', 'heal_dance', '次の船まで板を渡す。味方みんなの素早さと守りを上げる。', SUP),
  // ── びん詰めの嵐 ──
  m18_bn_uncork: own('栓抜きの突風', 'せんぬきのとっぷう', 9, 'enemies', two({ type: 'magic', base: [130, 144], thr: 99, element: 'wind' }, { type: 'debuff', stat: 'def', mult: 0.87, chance: 0.28 }), '{a}の栓が飛んだ！小さな嵐が、外へおどり出る！', 'wind_petal', '閉じこめた嵐を、少しだけ出す。敵みんなに風のダメージ。守りを下げることがある。'),
  m18_bn_bolt: own('びんの中の稲光', 'びんのなかのいなびかり', 8, 'enemy', { type: 'magic', base: [262, 288], thr: 99, element: 'bolt' }, '{a}の中で雲が巻き、細い稲光が、{t}へのびた！', 'thunder', 'びんの底にたまった稲光。1体に大きな雷のダメージ。'),
  // ── ガラスのやどかり ──
  m18_yd_pinch: own('みがいたはさみ', 'みがいたはさみ', 6, 'enemy', two({ type: 'phys', mult: 1.54 }, { type: 'debuff', stat: 'atk', mult: 0.87, chance: 0.28 }), '{a}の、よくみがいたはさみが、{t}をぱちんとはさんだ！', 'smash', '毎日みがいているはさみではさむ。1体にダメージ。力を下げることがある。'),
  m18_yd_glint: own('ガラスの宿', 'がらすのやど', 9, 'allies', two({ type: 'buff', stat: 'def', mult: 1.18, dur: 28 }, { type: 'regen', base: [30, 38], thr: 70, dur: 16 }), '{a}が、宿のガラスを光へ向けた。色の付いた影が、みんなをおおう。', 'heal_dance', '色ガラスの宿に、少しの間入れてもらう。味方みんなの守りを上げ、HPを少しずつ回復する。', SUP),
  // ── 宛名なし ──
  m18_tg_paper: own('紙ふぶきの返送', 'かみふぶきのへんそう', 10, 'enemies', two({ type: 'magic', base: [132, 146], thr: 99, element: 'light' }, { type: 'debuff', stat: 'mag', mult: 0.87, chance: 0.28 }), '{a}の体から、白い手紙が何百通も飛び立った！', 'holy', '行き先の無い手紙が、いっせいに飛ぶ。敵みんなに光のダメージ。魔力を下げることがある。'),
  m18_tg_stamp: own('消印', 'けしいん', 8, 'allies', two({ type: 'buff', stat: 'atk', mult: 1.14, dur: 28 }, { type: 'buff', stat: 'mag', mult: 1.14, dur: 28 }), '{a}が、みんなの手の甲に、丸い消印を一つずつ押した。', 'heal_dance', '確かに出発した、という印。味方みんなの力と魔力を上げる。', SUP),

  // ── 綱切り ──
  m18t_snip: { name: '首なぎの刃', kana: 'くびなぎのは', ...M, target: 'enemy', effect: { type: 'phys', mult: 0.5 }, cast: '{a}の片刃が、{t}を横からなぎ払った！', anim: 'slash_heavy', desc: '大ばさみの片方の刃でなぐ。1体にダメージ。' },
  m18t_sweep: { name: '荷くずし', kana: 'にくずし', ...M, target: 'enemies', effect: { type: 'phys', mult: 0.34 }, cast: '{a}が綱をまとめて引いた！つるした船が、大きく揺れる！', anim: 'quake', desc: 'つるされた船ごと揺らす。全員にダメージ。' },
  m18t_whir: { name: '刃の回る音', kana: 'はのまわるおと', ...M, target: 'enemies', effect: two({ type: 'magic', base: [236, 258], thr: 99, element: 'wind' }, { type: 'debuff', stat: 'def', mult: 0.9, chance: 0.3 }), cast: '{a}の刃が回った。うなる風が、甲板を走る。', anim: 'wind_petal', desc: '回る刃の風。全員に風のダメージ。守りを下げることがある。' },
  [BLADE]: me('刃を上げる', 'はをあげる', 'c18tBlade', '大ばさみを、いっぱいに開く。次の番に、つるした荷が全部落ちる。'),
  [FALL]: me('綱を切る', 'つなをきる', 'c18tFall', '荷をつるした綱を、まとめて切る。荷の下の人に、大きなダメージ。'),
  [DIZZY]: me('ふらつく', 'ふらつく', 'c18tDizzy', '自分のつるした荷が当たって、ふらついている。動けない。'),
  [PULL]: { name: '引く', kana: 'ひく', kind: 'skill', mp: 0, target: 'self', noAuto: true, cmdOnly: true, effect: { type: 'c18tPull' }, cast: '', anim: 'charge', desc: '頭の上の荷を一つ、綱切りの上へ送る。だれでも使える。その番は、攻撃できない。' },

  // ── 声集め ──
  m18k_ring: { name: 'びんの口笛', kana: 'びんのくちぶえ', ...M, target: 'enemy', effect: { type: 'magic', base: [420, 456], thr: 99, element: 'wind' }, cast: '{a}の口元で、びんが鳴った。細い音が、{t}をつらぬく！', anim: 'wind_petal', desc: 'びんの口を吹く、細い音。1体に風のダメージ。' },
  m18k_shard: { name: 'ガラスの波', kana: 'がらすのなみ', ...M, target: 'enemies', effect: { type: 'phys', mult: 0.3 }, cast: '{a}が身を起こすと、びんの山が、波のようにくずれた！', anim: 'quake', desc: 'びんの山がくずれる。全員にダメージ。' },
  [CALL]: me('栓を抜く', 'せんをぬく', 'c18kCall', 'びんを一本、開けて待つ。次の番に、最後に聞いた声が入る。'),
  [SING]: { name: '集めた声', kana: 'あつめたこえ', ...M, target: 'enemies', effect: { type: 'magic', base: [250, 274], thr: 99, element: 'dark' }, cast: '{a}が歌った。何百人もの声が、少しずつ、ずれて重なる。', anim: 'void', desc: '山に積もった声が、重なって響く。全員に闇のダメージ。歌の終わりに、最後に聞いた声をびんに入れる。' },
  [OPEN]: me('びんを開ける', 'びんをあける', 'c18kOpen', '三本のびんを、一度に開ける。攻めの声は全員にはね返り、いやしの声は、声集めの傷をふさぐ。'),
  [CRACK]: me('聞きほれる', 'ききほれる', 'c18kCrack', '響き合った声に、聞きほれている。動かない。'),
};
