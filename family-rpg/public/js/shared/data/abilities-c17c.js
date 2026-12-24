// 第5部「名もない大地」第3章「落ちてきた星」第3幕「名前が消える朝」の 魔物・ツマミーアの 技（戦いの 係。abilities.js で まぜる。きまりは abilities-c17a.js と おなじ）
// とくべつな こうか（shared/battle-c17c.js）: c17cPinch つまみ上げる・c17cDrop おとどけ・c17cHeavy 荷物の下（休み）・c17Call 命令「名前をよぶ」（ゼロバンの 戦いでも おなじ 命令）
// 絵は ぜんぶ 主役の 見える skfx の 形（client/render/skfx-m15c.js）

export const CLAWED = 'm17t_pinch', DROP = 'm17t_drop', HEAVY17 = 'm17t_heavy', CALL = 'm17t_call';
const M = { kind: 'monster', mp: 0 };
const me = (name, type, desc) => ({ name, ...M, target: 'self', effect: { type }, cast: '', anim: 'charge', desc });

export const C17C_ABILITIES = {
  // ── コヅツミ ──
  m17c_pk_bump: {
    name: 'おとどけころころ', kana: 'おとどけころころ', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 1.46 }, { type: 'debuff', stat: 'def', mult: 0.87, chance: 0.28 }] }, cast: 'ころころ、ころころ…ごつん！{a}が、{t}の足元に、とどいた！', anim: 'smash',
    desc: '角でころがって、1体にぶつかる。守りを下げることがある。あて名は、にじんで読めない。',
  },
  m17c_pk_open: {
    name: 'おすそわけの箱', kana: 'おすそわけのはこ', kind: 'monster', mp: 8, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'heal', base: [160, 192], thr: 99 }, { type: 'buff', stat: 'atk', mult: 1.12, dur: 24 }] }, cast: 'しゅるり…ぱかっ！{a}の中から、おいしそうなにおいがした！', anim: 'heal_dance',
    desc: 'リボンをほどいて、中のおやつを分ける。味方みんなのHPを回復する。力も上がる。中身は、毎回ちがう。',
  },

  // ── ツマミーア（運び手）──
  m17t_poke: { name: '受け取りの判子', kana: 'うけとりのはんこ', ...M, target: 'enemy', effect: { type: 'phys', mult: 0.37 }, cast: '「こちらに、判子をお願いしまーす。」ぺたっ！{a}が、{t}に判子を押した！', anim: 'smash', desc: '大きな判子を、ぺたっと押す。受け取ったのは、だれなのだろう。' },
  m17t_pile: { name: 'お荷物の山', kana: 'おにもつのやま', ...M, target: 'enemies', effect: { type: 'phys', mult: 0.27 }, cast: '「こちら、お荷物の山でーす！」どさどさどさ！', anim: 'quake', desc: '荷物を、いっせいに下ろす。全員に当たる。われ物は、入っていない。' },
  m17t_wind: { name: '特急の風', kana: 'とっきゅうのかぜ', ...M, target: 'enemies', effect: { type: 'magic', base: [246, 268], thr: 99, element: 'wind' }, cast: '「特急便、通りまーす！」びゅーん！{a}が通った後に、大きな風が起きた！', anim: 'wind', desc: 'すごい速さで通りすぎる。全員に風のダメージ。止まる時は、とても丁寧。' },
  [CLAWED]: me('つまみ上げ', 'c17cPinch', '大きなつめで、1人をつまみ上げる。つままれた人は、動けない。その人の「名前をよぶ」と、手がすべる。'),
  [DROP]: { name: 'おとどけ', kana: 'おとどけ', ...M, target: 'self', effect: { type: 'c17cDrop' }, cast: '', anim: 'smash', desc: 'つまんだ荷物を、ぽいっと下ろす。少しだけ、おしりが痛い。' },
  [HEAVY17]: me('荷物の下', 'c17cHeavy', '自分の荷物が、頭に落ちた。攻撃してこない。今が攻めどき。'),
  [CALL]: { name: '名前をよぶ', kana: 'なまえをよぶ', kind: 'skill', mp: 0, target: 'self', noAuto: true, cmdOnly: true, effect: { type: 'c17Call' }, cast: '', anim: 'charge', desc: '仲間の名前を、大きな声でよぶ。だれでも使える。よばれた人は、番号でも荷物でもなくなる。' },
};
