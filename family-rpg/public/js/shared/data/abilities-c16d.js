// 第5部「名もない大地」第2章「燃える氷」第4幕「燃える氷」の 魔物・ヒエモエの 技（戦いの 係。abilities.js で まぜる）
// 呪文の ダメージは base（thr: 99 で 魔力に よらない）。レベル22から 0.7倍に なる（battle.js の enemyFixedScale）
// とくべつな こうか（shared/battle-c16d.js の c16dEffect）:
//   c16dHue 色が 出る（前ぶれ）・c16dBurst 色が あふれる・c16dSteam ほわほわ湯気（休み）・c16dThrow 命令「雪玉を投げる」「焼き石を投げる」
// 絵は ぜんぶ 主役の 見える skfx の 形（client/render/skfx-m14.js）

export const HUE_RED = 'm16h_red', HUE_BLUE = 'm16h_blue', BURST = 'm16h_burst', STEAM = 'm16h_steam', SNOW = 'm16h_snow', STONE = 'm16h_stone';
const M = { kind: 'monster', mp: 0 };
const me = (name, type, desc) => ({ name, ...M, target: 'self', effect: { type }, cast: '', anim: 'charge', desc });
const all = (o) => ({ ...o, target: 'enemies' });
const cmd = (name, kana, type, desc) => ({ name, kana, kind: 'skill', mp: 0, target: 'self', noAuto: true, cmdOnly: true, effect: { type }, cast: '', anim: 'charge', desc });

export const C16D_ABILITIES = {
  // ── アトツケ ──
  m16d_ms_step: {
    name: 'ぬき足さし足', kana: 'ぬきあしさしあし', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'phys', mult: 0.76, hits: 2 }, cast: 'そろり…そろり…。{a}が、{t}のうしろに回って、ちょん、ちょん！', anim: 'slash_heavy',
    desc: 'ぬき足でうしろに回って、1体に2回ダメージ。足あとが光るので、だいたい、ばれている。',
  },
  m16d_ms_trail: {
    name: '光る足あと', kana: 'ひかるあしあと', kind: 'monster', mp: 8, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'buff', stat: 'agi', mult: 1.18, dur: 28 }, { type: 'buff', stat: 'atk', mult: 1.12, dur: 28 }] }, cast: '{a}が先に歩くと、足あとが、ぽっ、ぽっと光って、道になった！', anim: 'heal_dance',
    desc: '光る足あとで道を教えて、味方みんなの素早さと力を上げる。先頭は、少しこわい。',
  },
  // ── ボワット ──
  m16d_sh_spore: {
    name: 'ぼわっと胞子', kana: 'ぼわっとほうし', kind: 'monster', mp: 8, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [122, 136], thr: 99, element: 'light' }, { type: 'debuff', stat: 'atk', mult: 0.87, chance: 0.25 }] }, cast: 'むずむず…ぼわっ！{a}のかさから、光る胞子が、たくさん飛び出した！', anim: 'wind_petal',
    desc: '光る胞子を飛ばして、敵みんなに光のダメージ。力を下げることがある。くしゃみに似ている。',
  },
  m16d_sh_lamp: {
    name: 'きのこのランプ', kana: 'きのこのらんぷ', kind: 'monster', mp: 9, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'heal', base: [160, 190], thr: 99 }, { type: 'buff', stat: 'mag', mult: 1.12, dur: 26 }] }, cast: 'ぼわーん…。{a}が、やさしく光って、みんなを照らした！', anim: 'heal_dance',
    desc: 'やさしい光で照らして、味方みんなのHPを回復する。魔力も上がる。絵本を1さつ読む間、光っている。',
  },
  // ── モグホタル ──
  m16d_ml_pop: {
    name: 'ぽこっと頭つき', kana: 'ぽこっとずつき', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 1.44 }, { type: 'debuff', stat: 'def', mult: 0.87, chance: 0.28 }] }, cast: 'もこもこもこ…ぽこっ！{a}が、{t}の足元から飛び出した！', anim: 'smash',
    desc: '足元の土から飛び出して、1体にダメージ。守りを下げることがある。出る所は、本人にも分からない。',
  },
  m16d_ml_glow: {
    name: '鼻あかりのお迎え', kana: 'はなあかりのおむかえ', kind: 'monster', mp: 8, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'regen', base: [32, 40], thr: 70, dur: 20 }, { type: 'buff', stat: 'def', mult: 1.16, dur: 26 }] }, cast: 'ぴかっ。{a}が、鼻のあかりで、みんなをお迎えに来た！', anim: 'heal_dance',
    desc: '鼻のあかりで照らして、味方みんなの守りを上げる。HPも少しずつ回復する。暗い帰り道で、大人気。',
  },
  // ── ユラリン ──
  m16d_jl_zap: {
    name: 'ゆらゆらしびれ', kana: 'ゆらゆらしびれ', kind: 'monster', mp: 9, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [118, 132], thr: 99, element: 'bolt' }, { type: 'atbSet', sub: 12, chance: 0.24, msg: '{t}は、ぴりっとしびれた！', failMsg: '{t}は、平気だった！' }] }, cast: 'ゆらーり…ぴりりっ！{a}の足から、小さな電気が、みんなにとどいた！', anim: 'void',
    desc: '長い足をゆらして、敵みんなに雷のダメージ。しびれた人は、次の番が遅くなる。',
  },
  m16d_jl_sway: {
    name: '空気の海', kana: 'くうきのうみ', kind: 'monster', mp: 8, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'buff', stat: 'mag', mult: 1.16, dur: 28 }, { type: 'buff', stat: 'agi', mult: 1.12, dur: 28 }] }, cast: 'ぷかぁ…。{a}が、みんなを、空気の海にうかべた！', anim: 'heal_dance',
    desc: '味方みんなを、ふわりとうかべて、魔力と素早さを上げる。くつが、ぬげそうになる。',
  },

  // ── ヒエモエ（燃える氷の 竜）──
  m16h_tail: { name: 'びっくりしっぽ', ...M, target: 'enemy', effect: { type: 'phys', mult: 0.37 }, cast: 'びくっ！{a}が、自分の足音におどろいて、しっぽが、{t}に当たった！', anim: 'smash', desc: '自分の足音におどろいて、しっぽをふり回す。近くの1人に当たる。' },
  m16h_wing: { name: 'あわてた羽', ...M, target: 'enemies', effect: { type: 'phys', mult: 0.27 }, cast: 'ばたばたばた！{a}が、飛び方が分からなくて、羽をばたつかせた！', anim: 'wind_petal', desc: 'まだ飛び方を知らない羽を、ばたばたさせる。全員に当たる。' },
  m16h_breath: { name: 'あつつめたい息', ...M, target: 'enemies', effect: { type: 'magic', base: [228, 250], thr: 99 }, cast: 'ふうううっ…！{a}が息をはいた！熱い！…いや、冷たい！…どっち！？', anim: 'void', desc: '熱いのに冷たい息。全員にダメージ。はいた本人も、首をかしげている。' },
  [HUE_RED]: me('赤い炎', 'c16dHue', '体が、赤い炎でいっぱいになる。冷たい物で落ち着く。'),
  [HUE_BLUE]: me('青いとげ', 'c16dHue', '体が、青い氷のとげでいっぱいになる。熱い物で落ち着く。'),
  [BURST]: all(me('色があふれる', 'c16dBurst', 'がまんできなくなって、体の色があふれ出す。全員にダメージ。')),
  [STEAM]: me('ほわほわ湯気', 'c16dSteam', '赤と青が、いっしょに落ち着いて、湯気になった。ねむそう。攻撃してこない。今が攻めどき。'),
  [SNOW]: cmd('雪玉を投げる', 'ゆきだまをなげる', 'c16dThrow', '氷の山の雪で作った、冷たい雪玉を投げる。だれでも使える。ヒエモエが赤い時に、よく効く。'),
  [STONE]: cmd('焼き石を投げる', 'やきいしをなげる', 'c16dThrow', '火の山の、ほかほかの焼き石を投げる。だれでも使える。ヒエモエが青い時に、よく効く。'),
};
