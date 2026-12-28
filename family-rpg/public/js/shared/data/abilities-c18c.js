// 第6部 第1章 第3幕の 魔物・灯食い・ほころびの 技（戦いの 係。abilities.js で まぜる。きまりは abilities-c18a.js と おなじ）※ ネタバレ注意
// 呪文の ダメージは base（thr: 99 で 魔力に よらない）
// とくべつな こうか（shared/battle-c18c.js）: c18hRaise 命令「灯をかかげる」・c18hLost 迷う（休み）／ c18rHold 命令「押さえる」「代わる」・c18rLet 命令「手を放す」・c18rGasp 息をすう（前ぶれ）・c18rRip 引き裂く・c18rTear 別の 所が 裂ける
// 絵は ぜんぶ 主役の 見える skfx の 形（client/render/skfx-m18.js）
export const RAISE = 'm18h_raise', LOST = 'm18h_lost';
export const HOLD = 'm18r_hold', LETGO = 'm18r_letgo', GASP = 'm18r_gasp', RIP = 'm18r_rip', TEAR = 'm18r_tear';
const M = { kind: 'monster', mp: 0 };
const me = (name, kana, type, desc) => ({ name, kana, ...M, target: 'self', effect: { type }, cast: '', anim: 'charge', desc });
const cmd = (name, kana, type, desc) => ({ name, kana, kind: 'skill', mp: 0, target: 'self', noAuto: true, cmdOnly: true, effect: { type }, cast: '', anim: 'charge', desc });
const own = (name, kana, mp, target, effect, cast, anim, desc, more = {}) => ({ name, kana, kind: 'monster', mp, target, ...more, effect, cast, anim, desc });
const two = (...parts) => ({ type: 'multi', parts });

export const C18C_ABILITIES = {
  // ── つぎはぎ ──
  m18_ts_patch: own('当て布', 'あてぬの', 6, 'enemy', two({ type: 'phys', mult: 1.52 }, { type: 'debuff', stat: 'agi', mult: 0.86, chance: 0.3 }), '{a}の大きな前足が、{t}に、当て布のようにかぶさった！', 'smash', '体ごと、上からかぶさる。1体にダメージ。素早さを下げる事がある。'),
  m18_ts_roll: own('布だんご', 'ぬのだんご', 9, 'enemies', { type: 'phys', mult: 0.88 }, '{a}は体を丸め、布の坂を転がり下りて来た！', 'quake', '丸くなって転がる。敵みんなにダメージ。'),
  // ── 糸切り虫 ──
  m18_ik_snap: own('糸切り歯', 'いときりば', 6, 'enemy', two({ type: 'phys', mult: 0.8, hits: 2 }, { type: 'debuff', stat: 'def', mult: 0.87, chance: 0.28 }), '{a}のあごが、{t}のそばで、ぷつん、ぷつんと鳴った！', 'slash_heavy', '小さなあごで、2回切る。1体を2回攻撃。守りを下げる事がある。'),
  m18_ik_ball: own('糸玉ころがし', 'いとだまころがし', 8, 'allies', two({ type: 'buff', stat: 'agi', mult: 1.18, dur: 28 }, { type: 'buff', stat: 'atk', mult: 1.14, dur: 28 }), '{a}が、食べ残しの糸玉を、みんなの方へ転がした。', 'heal_dance', '糸玉を分け合う。味方みんなの素早さと力を上げる。'),
  // ── 夜なべ針 ──
  m18_yn_run: own('返しぬい', 'かえしぬい', 7, 'enemy', two({ type: 'phys', mult: 1.5 }, { type: 'debuff', stat: 'atk', mult: 0.87, chance: 0.28 }), '{a}は{t}の横を走りぬけ、一針だけ、もどって来た！', 'slash_heavy', '行きすぎて、少しもどる走り方。1体にダメージ。力を下げる事がある。'),
  m18_yn_hem: own('まつりぬい', 'まつりぬい', 9, 'allies', two({ type: 'heal', base: [150, 180], thr: 99 }, { type: 'buff', stat: 'def', mult: 1.14, dur: 26 }), '{a}が、みんなの服のほつれを、目立たないようにぬった。', 'heal_dance', 'ほつれをぬって回る。味方みんなのHPを回復し、守りを上げる。'),
  // ── 逆さてるてる ──
  m18_te_pour: own('頼まれた雨', 'たのまれたあめ', 9, 'enemies', two({ type: 'magic', base: [132, 146], thr: 99, element: 'ice' }, { type: 'debuff', stat: 'agi', mult: 0.87, chance: 0.28 }), '{a}が、くるりと回った。頼まれた分だけ、雨が降る。', 'blizzard', '冷たい雨を降らせる。敵みんなに氷のダメージ。素早さを下げる事がある。'),
  m18_te_drip: own('すそのしずく', 'すそのしずく', 8, 'enemy', { type: 'magic', base: [264, 290], thr: 99, element: 'dark' }, '{a}のすそから、重いしずくが一つ、{t}の上へ落ちた！', 'void', '夜の色をした、重いしずく。1体に大きな闇のダメージ。'),
  // ── 綱ねずみ ──
  m18_nz_spin: own('しっぽの一巻き', 'しっぽのひとまき', 6, 'enemy', two({ type: 'phys', mult: 1.54 }, { type: 'debuff', stat: 'def', mult: 0.87, chance: 0.28 }), '{a}の長いしっぽが、{t}に一巻きして、ほどけた！', 'smash', '綱のようなしっぽで巻く。1体にダメージ。守りを下げる事がある。'),
  m18_nz_knot: own('ほどけない結び', 'ほどけないむすび', 8, 'allies', two({ type: 'buff', stat: 'def', mult: 1.18, dur: 28 }, { type: 'regen', base: [30, 38], thr: 70, dur: 16 }), '{a}が、みんなの腰に、命綱を結んで回った。', 'heal_dance', '倉で覚えた結び方。味方みんなの守りを上げ、少しずつ回復する。'),
  // ── 灯のぬけがら ──
  m18_nk_ember: own('名残の明かり', 'なごりのあかり', 9, 'enemies', two({ type: 'magic', base: [132, 146], thr: 99, element: 'light' }, { type: 'debuff', stat: 'mag', mult: 0.87, chance: 0.28 }), '{a}が、灯の無い窓を開けた。明るかった時の形が、広がる。', 'holy', '残っていた明かりを広げる。敵みんなに光のダメージ。魔力を下げる事がある。'),
  m18_nk_shade: own('照らすふり', 'てらすふり', 8, 'allies', two({ type: 'buff', stat: 'mag', mult: 1.14, dur: 28 }, { type: 'mpHeal', base: [16, 22] }), '{a}が、みんなの足元を、照らすふりをした。', 'heal_dance', '見えないけれど、少し心強い。味方みんなの魔力を上げ、MPを少し回復する。'),

  // ── 灯食い ──
  m18h_edge: { name: '羽の縁', kana: 'はねのふち', ...M, target: 'enemy', effect: { type: 'phys', mult: 0.5 }, cast: '{a}が、羽の縁で、{t}をなでるように切った！', anim: 'slash_heavy', desc: '大きな羽の縁で切る。1体にダメージ。' },
  m18h_window: { name: '窓明かりの群れ', kana: 'まどあかりのむれ', ...M, target: 'enemies', effect: { type: 'magic', base: [250, 274], thr: 99, element: 'light' }, cast: '{a}が羽を開いた。何十もの窓が、こちらを向く。', anim: 'holy', desc: '羽の窓の明かりが、いっせいに照らす。全員に光のダメージ。' },
  m18h_draft: { name: '屋根なでの風', kana: 'やねなでのかぜ', ...M, target: 'enemies', effect: two({ type: 'magic', base: [226, 248], thr: 99, element: 'wind' }, { type: 'debuff', stat: 'def', mult: 0.9, chance: 0.3 }), cast: '{a}が、低くはばたいた。帆が、一面に波打つ。', anim: 'wind_petal', desc: '低くはばたいて、帆を波打たせる。全員に風のダメージ。守りを下げる事がある。' },
  [LOST]: me('迷う', 'まよう', 'c18hLost', '灯が二つ見えて、どちらへ行けばよいか、分からない。動けない。'),
  [RAISE]: cmd('灯をかかげる', 'ひをかかげる', 'c18hRaise', '灯食いを、呼び下ろす。だれでも使える。次に来た時、かじられる。続けて同じ人がかかげると、灯を食われる。'),

  // ── ほころび ──
  m18r_draft: { name: '布ごしの息', kana: 'ぬのごしのいき', ...M, target: 'enemy', effect: { type: 'magic', base: [416, 452], thr: 99, element: 'wind' }, cast: '{a}の口から、細い風が、{t}へまっすぐに吹いた！', anim: 'wind_petal', desc: '裂け目から吹く、細くて重い風。1体に風のダメージ。' },
  m18r_flap: { name: '帆ばたき', kana: 'ほばたき', ...M, target: 'enemies', effect: { type: 'phys', mult: 0.32 }, cast: '{a}のふちが、大きくひるがえった！布が、みんなを打つ！', anim: 'quake', desc: '裂けた布が、大きくはためく。全員にダメージ。' },
  [GASP]: me('息をすう', 'いきをすう', 'c18rGasp', '大きく息をすう。次の番に、帆を引き裂きに来る。だれかが押さえていれば、防げる。'),
  [RIP]: me('引き裂く', 'ひきさく', 'c18rRip', '帆を引き裂いて、ぬい目をほどく。全員に風のダメージ。'),
  [TEAR]: me('別の裂け目', 'べつのさけめ', 'c18rTear', '口をふさがれた風が、別の所を裂く。'),
  [HOLD]: cmd('押さえる', 'おさえる', 'c18rHold', '帆のふちを、押さえ続ける。続けるほど早くぬえて、風も強くなる。押さえている間は、攻撃できない。'),
  [LETGO]: cmd('手を放す', 'てをはなす', 'c18rLet', '押さえるのを、やめる。その後は、ハルカが押さえる。'),
};
