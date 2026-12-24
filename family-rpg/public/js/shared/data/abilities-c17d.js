// 第5部「名もない大地」第3章「落ちてきた星」第4幕「名前をよぶ」の 魔物・ゼロバンの 技（戦いの 係。abilities.js で まぜる。きまりは abilities-c17a.js と おなじ）
// とくべつな こうか（shared/battle-c17d.js）: c17dTag 番号札・c17dWhy 二段め・c17dAll 三段め（全員に 札）・c17dKyu 相棒の 声・c17dStill 動けない（休み）。命令「名前をよぶ」は abilities-c17c.js の CALL
// 絵は ぜんぶ 主役の 見える skfx の 形（client/render/skfx-m15d.js）

export const TAG = 'm17z_tag', WHY = 'm17z_why', ALLTAG = 'm17z_all', KYU = 'm17z_kyu', STILL = 'm17z_still';
const M = { kind: 'monster', mp: 0 };
const me = (name, type, desc) => ({ name, ...M, target: 'self', effect: { type }, cast: '', anim: 'charge', desc });

export const C17D_ABILITIES = {
  // ── フダヒラリ ──
  m17d_fd_flap: {
    name: 'ぺたぺたアタック', kana: 'ぺたぺたあたっく', kind: 'monster', mp: 6, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 0.78, hits: 2 }, { type: 'debuff', stat: 'atk', mult: 0.87, chance: 0.28 }] }, cast: 'ぺたっ、ぺたたっ！{a}が、{t}のおでこに、くっついた！', anim: 'slash_heavy',
    desc: 'おでこに、すばやく2回くっつく。力を下げることがある。はがす時は、少しだけくすぐったい。',
  },
  m17d_fd_star: {
    name: '星のしおり', kana: 'ほしのしおり', kind: 'monster', mp: 8, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'heal', base: [140, 168], thr: 99 }, { type: 'buff', stat: 'mag', mult: 1.12, dur: 26 }] }, cast: 'ひらひら…きらっ。{a}が、星の光のしおりを、みんなにはさんだ！', anim: 'heal_dance',
    desc: '星の光のしおりで、味方みんなのHPを回復する。魔力も上がる。読みかけの本は、次の日も続きから。',
  },

  // ── ゼロバン（船の番）──
  m17z_nose: { name: '番号の確認', kana: 'ばんごうのかくにん', ...M, target: 'enemy', effect: { type: 'phys', mult: 0.37 }, cast: '「確認します。」こつん。{a}が、大きな鼻先で、{t}をつついた！', anim: 'smash', desc: '鼻先で、こつんとつつく。力の加減は、まだ練習中。' },
  m17z_wing: { name: '鉄の羽ばたき', kana: 'てつのはばたき', ...M, target: 'enemies', effect: { type: 'phys', mult: 0.27 }, cast: 'ぎいっ…ばさあっ！{a}の、鉄の羽ばたきで、こけが舞い上がった！', anim: 'whirl', desc: '大きな鉄の羽を広げる。全員に当たる。何百年ぶりなので、少しぎこちない。' },
  m17z_lamp: { name: '船の明かり', kana: 'ふねのあかり', ...M, target: 'enemies', effect: { type: 'magic', base: [250, 272], thr: 99, element: 'light' }, cast: 'ぽう…。{a}の胸の明かりが、大きく広がった！', anim: 'holy', desc: 'やわらかい明かりを広げる。全員に光のダメージ。本当は、足元を照らすための物。' },
  [TAG]: me('番号札', 'c17dTag', '番号札を付ける。付けられた人は、力が半分になる。「名前をよぶ」と、札が外れて、次の技が大きくなる。'),
  [WHY]: me('番号の方が、早いのに', 'c17dWhy', '名前をよぶわけを、考えている。友達が、助けに来る。'),
  [ALLTAG]: me('全員に番号を', 'c17dAll', '全員に番号札を付ける。だれの名前も、番号になる。'),
  [KYU]: me('小さな声', 'c17dKyu', 'ゆりかごの中から、とても小さな声が聞こえる。'),
  [STILL]: me('びっくり', 'c17dStill', '王の声に、びっくりしている。攻撃してこない。'),
};
