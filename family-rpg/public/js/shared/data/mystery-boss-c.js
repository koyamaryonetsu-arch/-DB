// 名探偵の 犯人の 正体（ボス 5体）my_k1〜my_k5。強さの 形は 脱出の 番人（data/mystery.js の MONSTERS_MY・trio）と 同じ
const BODY = {
  lv: 60, hp: 5200, mp: 999, str: 150, def: 80, agi: 70, mag: 100, exp: 0, gold: 0,
  race: 'demon', size: 'l', hit: 'claw', region: 1, boss: true, turns: 1, dexExtra: true,
  resist: { fire: 1, ice: 1, wind: 1, blast: 1, bolt: 1, light: 1, dark: 1, poison: 0.3, sleep: 0, paralyze: 0, confuse: 0, blind: 0.35, silence: 0 }, drops: {},
};
const acts = (n) => [{ w: 3, id: `my_k${n}a` }, { w: 2, id: `my_k${n}b`, cond: `notRecent:my_k${n}b` }, { w: 1, id: `my_k${n}c`, cond: `notRecent:my_k${n}c` }, { w: 1, id: 'attack' }];
const soul = (n, name, desc) => ({ ...BODY, name, art: `mys_c${n}`, actions: acts(n), desc });
export const MONSTERS_MYC = {
  my_k1: soul(1, '氷雪の仮面鬼', '山荘のうそと憎しみが、吹雪をまとった姿。氷の仮面の下は、だれにも見せようとしない。'),
  my_k2: soul(2, '渦潮の亡霊', '船の底にたまった、言えなかった言葉のかたまり。黒い水を引きつれて、深い海から上がってくる。'),
  my_k3: soul(3, '千の顔の怪人', '舞台で隠された心が、いくつもの仮面になった姿。どれが本当の顔か、自分でも分からない。'),
  my_k4: soul(4, '霧笛の巨人', '霧の島にうずもれた思いが、立ち上がった姿。その声は、遠い船の笛によく似ている。'),
  my_k5: soul(5, '黒き舞踏王', '城の夜に積もった憎しみが、王の姿で踊り出した物。音楽が終わるまで、決して止まらない。'),
};
const phys = (mult) => ({ type: 'phys', mult }), M = { kind: 'monster', mp: 0 }, blind = { type: 'status', status: 'blind', chance: 0.25, turns: [2, 2] };
const trio = (n, a, b, c) => ({
  [`my_k${n}a`]: { ...M, name: a[0], target: 'enemy', effect: phys(1.5), cast: a[1], anim: a[2] || 'slash_multi', desc: '1人に大きなダメージ。' },
  [`my_k${n}b`]: { ...M, name: b[0], target: 'enemies', effect: phys(0.75), cast: b[1], anim: b[2] || 'hit_all', desc: 'みんなにダメージ。' },
  [`my_k${n}c`]: { ...M, name: c[0], target: 'enemies', effect: blind, cast: c[1], anim: 'breath', desc: 'みんなの目をくらませることがある。' },
});
export const ABILITIES_MYC = {
  ...trio(1, ['氷のつめ', '{a}の氷のつめが、{t}を切りさいた！'], ['うその吹雪', '{a}がほえると、山荘中に吹雪がふきあれた！'], ['白い闇', '{a}は、雪のけむりで姿を隠した！']),
  ...trio(2, ['いかりの一げき', '{a}は、さびたいかりを{t}へ投げつけた！', 'tackle'], ['黒い大波', '黒い波が、甲板をのみこんだ！'], ['深海のすみ', '{a}は、まっ黒な水をまき散らした！']),
  ...trio(3, ['怒りの仮面', '怒った顔の仮面が、{t}にかみついた！'], ['千の仮面', 'たくさんの仮面が、みんなの上に降りそそいだ！'], ['まぶしい灯り', '舞台の灯りが、いっせいに{a}の後ろで光った！']),
  ...trio(4, ['霧の拳', '{a}の大きな拳が、{t}をなぐりつけた！', 'tackle'], ['腹にひびく笛', '{a}の低い笛の音が、空気をふるわせた！'], ['深い霧', '{a}は、白い霧をはき出した！']),
  ...trio(5, ['黒いステップ', '{a}は、踊りながら{t}を切りつけた！'], ['終わらない円舞', '{a}がマントをひるがえし、みんなを踊りにまきこんだ！'], ['灯りを消す手', '{a}が指を鳴らすと、灯りが消えた！']),
};
