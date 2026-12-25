// 第5部「名もない大地」第3章「落ちてきた星」第1幕「とびらの中」の 魔物・ピカピカンの 技（戦いの 係。abilities.js で まぜる）
// 呪文の ダメージは base（thr: 99 で 魔力に よらない）。レベル22から 0.7倍に なる（battle.js の enemyFixedScale）
// とくべつな こうか（shared/battle-c17a.js）: c17aFoam お次の方、どうぞ（前ぶれ）・c17aWash 泡で洗う・c17aShine 自分を磨く（休み）・c17aRaise 命令「手を上げる」
// 絵は ぜんぶ 主役の 見える skfx の 形（client/render/skfx-m15.js）

export const FOAM = 'm17p_foam', WASH = 'm17p_wash', SHINE = 'm17p_shine', RAISE = 'm17p_raise';
const M = { kind: 'monster', mp: 0 };
const me = (name, type, desc) => ({ name, ...M, target: 'self', effect: { type }, cast: '', anim: 'charge', desc });
const cmd = (name, kana, type, desc) => ({ name, kana, kind: 'skill', mp: 0, target: 'self', noAuto: true, cmdOnly: true, effect: { type }, cast: '', anim: 'charge', desc });

export const C17A_ABILITIES = {
  // ── コケボット ──
  m17a_ms_nap: {
    name: 'ねぼけたいあたり', kana: 'ねぼけたいあたり', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 1.46 }, { type: 'debuff', stat: 'agi', mult: 0.86, chance: 0.28 }] }, cast: 'すう…すう…どすん！{a}が、ねむったまま歩いて、{t}にぶつかった！', anim: 'smash',
    desc: 'ねむったまま歩いて、1体にぶつかる。素早さを下げることがある。起きたら、ていねいにあやまる。',
  },
  m17a_ms_pillow: {
    name: 'こけのふとん', kana: 'こけのふとん', kind: 'monster', mp: 8, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'heal', base: [150, 180], thr: 99 }, { type: 'buff', stat: 'def', mult: 1.16, dur: 26 }] }, cast: 'ふわん。{a}が、こけのふとんを、みんなにかけた！', anim: 'heal_dance',
    desc: 'ふかふかのこけのふとんをかけて、味方みんなのHPを回復する。守りも上がる。少しだけ、土のにおいがする。',
  },
  // ── サビマル ──
  m17a_rs_munch: {
    name: 'さびもぐもぐ', kana: 'さびもぐもぐ', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 0.78, hits: 2 }, { type: 'debuff', stat: 'def', mult: 0.87, chance: 0.28, failMsg: 'しかし、装備はびくともしなかった！' }] }, cast: 'もぐ、もぐ！{a}が、{t}の装備を、おいしそうにかじった！', anim: 'slash_heavy',
    desc: '相手の装備のさびをかじって、1体に2回ダメージ。守りを下げることがある。さびがない所は、かじらない。',
  },
  m17a_rs_polish: {
    name: 'ころころみがき', kana: 'ころころみがき', kind: 'monster', mp: 8, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'buff', stat: 'atk', mult: 1.16, dur: 28 }, { type: 'buff', stat: 'agi', mult: 1.1, dur: 28 }] }, cast: 'ころころころ…ぴかっ！{a}が転がって、みんなの装備を磨いた！', anim: 'heal_dance',
    desc: 'ころころ転がって装備を磨き、味方みんなの力と素早さを上げる。さびは、自分のおやつにする。',
  },
  // ── チリンバサ ──
  m17a_ch_ring: {
    name: 'ちりりん突風', kana: 'ちりりんとっぷう', kind: 'monster', mp: 9, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [124, 138], thr: 99, element: 'wind' }, { type: 'debuff', stat: 'mag', mult: 0.87, chance: 0.25 }] }, cast: 'ちりりりーん！{a}が羽をふると、鳴る風が、みんなをつつんだ！', anim: 'wind_petal',
    desc: '羽を鳴らして、敵みんなに風のダメージ。魔力を下げることがある。本人は、演奏のつもり。',
  },
  m17a_ch_lull: {
    name: '風鈴の子守り歌', kana: 'ふうりんのこもりうた', kind: 'monster', mp: 8, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'regen', base: [34, 42], thr: 70, dur: 20 }, { type: 'buff', stat: 'mag', mult: 1.14, dur: 26 }] }, cast: 'ちりん…ちりん…。{a}が、やさしい音をひびかせた！', anim: 'heal_dance',
    desc: 'やさしい音で、味方みんなの魔力を上げる。HPも少しずつ回復する。最後まで聞くと、あくびが出る。',
  },

  // ── ピカピカン（そうじ係）──
  m17p_brush: { name: 'ごしごしブラシ', ...M, target: 'enemy', effect: { type: 'phys', mult: 0.37 }, cast: 'ごしごしごし！{a}が、10本のブラシで、{t}を磨いた！…力が、強すぎる！', anim: 'slash_heavy', desc: '10本のブラシで、ごしごし磨く。まじめなので、とても力が入っている。' },
  m17p_mop: { name: 'くるくるモップ', ...M, target: 'enemies', effect: { type: 'phys', mult: 0.27 }, cast: 'くるくるくるーっ！{a}が、モップになって、床ごとみんなをふいた！', anim: 'whirl', desc: 'くるくる回って、床をふく。全員に当たる。床は、本当にきれいになる。' },
  m17p_shower: { name: '仕上げのシャワー', ...M, target: 'enemies', effect: { type: 'magic', base: [236, 258], thr: 99 }, cast: '「仕上げです。」ざばーっ！{a}のシャワーが、みんなに降りそそいだ！', anim: 'void', desc: '温かいシャワーで、一気に流す。全員にダメージ。お湯の温度には、自信がある。' },
  [FOAM]: me('お次の方、どうぞ', 'c17aFoam', 'ブラシを泡だらけにして、洗うお客様を待っている。「手を上げる」と、先に洗ってもらえる。'),
  [WASH]: me('泡で洗う', 'c17aWash', 'まだの人を、泡で洗う。すべって少しおくれるが、ぴかぴかになって、次の技が大きくなる。'),
  [SHINE]: me('自分を磨く', 'c17aShine', '自分の鼻のよごれに気づいて、夢中で磨いている。攻撃してこない。今が攻めどき。'),
  [RAISE]: cmd('手を上げる', 'てをあげる', 'c17aRaise', '「お願いします！」と手を上げて、先に洗ってもらう。だれでも使える。ぴかぴかになって、次の技が大きくなる。'),
};
