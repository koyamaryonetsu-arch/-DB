// 第5部「名もない大地」第3章「落ちてきた星」第2幕「ねむる卵の船」の 魔物・カゾエールの 技（戦いの 係。abilities.js で まぜる。きまりは abilities-c17a.js と おなじ）
// とくべつな こうか（shared/battle-c17b.js）: c17bStart 数えはじめる（前ぶれ）・c17bTick 数える・c17bLight 0の光・c17bDizzy 目が回る（休み）・c17bSay 命令「ちがう数を言う」
// 絵は ぜんぶ 主役の 見える skfx の 形（client/render/skfx-m15b.js）

export const START = 'm17k_start', TICK = 'm17k_tick', LIGHT = 'm17k_light', DIZZY = 'm17k_dizzy', SAY = 'm17k_say';
const M = { kind: 'monster', mp: 0 };
const me = (name, type, desc) => ({ name, ...M, target: 'self', effect: { type }, cast: '', anim: 'charge', desc });
const cmd = (name, kana, type, desc) => ({ name, kana, kind: 'skill', mp: 0, target: 'self', noAuto: true, cmdOnly: true, effect: { type }, cast: '', anim: 'charge', desc });

export const C17B_ABILITIES = {
  // ── ミマワリン ──
  m17b_lp_glow: {
    name: '見回りライト', kana: 'みまわりらいと', kind: 'monster', mp: 7, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [196, 214], thr: 99, element: 'light' }, { type: 'debuff', stat: 'atk', mult: 0.87, chance: 0.28 }] }, cast: 'ぴかっ。「…そこの方、起きてますね？」{a}の明かりが、{t}を照らした！', anim: 'holy',
    desc: '丸い明かりで照らして、1体に光のダメージ。力を下げることがある。起きている子は、すぐ見つかる。',
  },
  m17b_lp_night: {
    name: 'おやすみランプ', kana: 'おやすみらんぷ', kind: 'monster', mp: 8, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'regen', base: [36, 44], thr: 70, dur: 20 }, { type: 'buff', stat: 'def', mult: 1.14, dur: 26 }] }, cast: 'ぽうっ…。{a}が、だいだい色の、小さな明かりになった！', anim: 'heal_dance',
    desc: 'やさしい明かりで、味方みんなの守りを上げる。HPも少しずつ回復する。まぶしくないように、気をつけている。',
  },
  // ── ホコリン ──
  m17b_ds_achoo: {
    name: 'もふもふくしゅん', kana: 'もふもふくしゅん', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 1.46 }, { type: 'status', status: 'blind', chance: 0.18, turns: [2, 3] }] }, cast: 'もふっ！…は、は、はくしゅん！{a}に包まれて、{t}は、くしゃみが止まらない！', anim: 'smash',
    desc: 'もふもふの体で、1体をぎゅっと包む。目が見えにくくなることがある。くしゃみは、うつらない。',
  },
  m17b_ds_fluff: {
    name: 'ふかふか毛布', kana: 'ふかふかもうふ', kind: 'monster', mp: 8, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'heal', base: [156, 188], thr: 99 }, { type: 'buff', stat: 'def', mult: 1.12, dur: 24 }] }, cast: 'ふかぁ…。{a}が、毛布のように広がって、みんなを包んだ！', anim: 'heal_dance',
    desc: '毛布のように広がって、味方みんなのHPを回復する。守りも上がる。洗ったばかりの時は、特にふかふか。',
  },
  // ── カリコット ──
  m17b_sn_snip: {
    name: 'ちょきちょき仕上げ', kana: 'ちょきちょきしあげ', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 0.78, hits: 2 }, { type: 'debuff', stat: 'agi', mult: 0.87, chance: 0.28 }] }, cast: 'ちょきちょき、ちょきん！{a}が、{t}の髪の毛を、丸く整えようとした！', anim: 'slash_heavy',
    desc: '庭ばさみで、すばやく2回ダメージ。素早さを下げることがある。はさみの先は、丸くしてある。',
  },
  m17b_sn_shape: {
    name: '真ん丸がりこみ', kana: 'まんまるがりこみ', kind: 'monster', mp: 8, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'buff', stat: 'atk', mult: 1.18, dur: 28 }, { type: 'buff', stat: 'def', mult: 1.1, dur: 28 }] }, cast: 'ちょきん、ちょきん…ぽん！{a}が、丸い木を、みんなの形に刈りこんだ！', anim: 'heal_dance',
    desc: '木をみんなの形に刈りこんで、味方みんなの力と守りを上げる。似ているかどうかは、聞かないこと。',
  },
  // ── ハナハコビ ──
  m17b_pt_storm: {
    name: '花びらおとどけ', kana: 'はなびらおとどけ', kind: 'monster', mp: 9, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [128, 142], thr: 99, element: 'wind' }, { type: 'debuff', stat: 'mag', mult: 0.87, chance: 0.25 }] }, cast: 'ぶうーん…ばさっ！{a}が運んでいた花びらが、いっせいに舞い上がった！', anim: 'wind_petal',
    desc: '運んでいた花びらを舞い上げて、敵みんなに風のダメージ。魔力を下げることがある。後で、一枚ずつ拾う。',
  },
  m17b_pt_honey: {
    name: '花のみつ配り', kana: 'はなのみつくばり', kind: 'monster', mp: 8, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'heal', base: [132, 158], thr: 99 }, { type: 'buff', stat: 'agi', mult: 1.12, dur: 26 }] }, cast: 'とろーり。{a}が、花のみつを、みんなに一さじずつ配った！', anim: 'heal_dance',
    desc: '甘い花のみつで、味方みんなのHPを回復する。素早さも上がる。おかわりは、明日の朝。',
  },

  // ── カゾエール（数え係）──
  m17k_stamp: { name: '点検スタンプ', kana: 'てんけんすたんぷ', ...M, target: 'enemy', effect: { type: 'phys', mult: 0.37 }, cast: '「はい、点検ずみ。」ぽんっ！{a}のスタンプが、{t}のおでこに当たった！', anim: 'smash', desc: '大きなスタンプを、ぽんと押す。力が入るのは、まじめな証拠。' },
  m17k_memo: { name: 'メモの吹雪', kana: 'めものふぶき', ...M, target: 'enemies', effect: { type: 'phys', mult: 0.27 }, cast: 'ばさばさばさーっ！{a}の、何百年分ものメモが、みんなに舞い落ちた！', anim: 'whirl', desc: '書きためたメモを、いっせいにまき散らす。全員に当たる。全部、数字しか書いていない。' },
  m17k_beads: { name: '数え玉ころがし', kana: 'かぞえだまころがし', ...M, target: 'enemies', effect: { type: 'magic', base: [240, 262], thr: 99 }, cast: 'じゃらじゃらじゃらーっ！{a}の数え玉が、みんなの足元に転がった！', anim: 'void', desc: '丸い数え玉を、床いっぱいに転がす。全員にダメージ。後で、また数え直し。' },
  [START]: me('数えはじめる', 'c17bStart', '10から、数えはじめる。0になると、まぶしく光る。だれかが技を使うと、数がずれる。'),
  [TICK]: me('数える', 'c17bTick', '数を、順番に数えている。「ちがう数を言う」と、数が分からなくなる。'),
  [LIGHT]: { name: '0の光', kana: 'ぜろのひかり', ...M, target: 'enemies', effect: { type: 'c17bLight' }, cast: '', anim: 'smash', desc: '0まで数えて、まぶしく光る。全員にダメージ。防御すると、しのげる。' },
  [DIZZY]: me('目が回る', 'c17bDizzy', '数が分からなくなって、目を回している。攻撃してこない。今が攻めどき。'),
  [SAY]: cmd('ちがう数を言う', 'ちがうかずをいう', 'c17bSay', '思いついた数を、大きな声で言う。何の数でもいい。だれでも使える。カゾエールの数が、2つもどる。'),
};
