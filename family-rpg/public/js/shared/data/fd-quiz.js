// 家族ダンジョン「みんなで答えよう」の 問題。ほかの ファイルは 読まない（答えが 本当の データと 合って いるかは test/fd-quiz.test.js）
//   { id, q … 問題, o … 3つの 札（はじめが 正しい 答え。出す 時に まぜる）, c … 確かめ方, h … むずかしい（★3だけ） }
//   札: { m } 魔物の 絵 ／ { t } 文字（i 品・s 呪文・j 職業・p 所 … 確かめる ための id）／ { n } 星の 数
const m = (id) => ({ m: id }), it = (t, i) => ({ t, i }), sp = (t, s) => ({ t, s }), jo = (t, j) => ({ t, j }), pl = (t, p) => ({ t, p });
export const FD_QUIZ = [
  // 名前と 絵
  { id: 'n1', q: '「ぷるりん」は、どれ？', o: [m('pururin'), m('tsunousagi'), m('kobushi')], c: ['name', 'ぷるりん'] },
  { id: 'n2', q: '「ツノうさぎ」は、どれ？', o: [m('tsunousagi'), m('wolf'), m('koumorin')], c: ['name', 'ツノうさぎ'] },
  { id: 'n3', q: '「こうもりん」は、どれ？', o: [m('koumorin'), m('crow'), m('pururin')], c: ['name', 'こうもりん'] },
  { id: 'n4', q: '「ゆきだるまん」は、どれ？', o: [m('snowman'), m('rockman'), m('golem')], c: ['name', 'ゆきだるまん'] },
  { id: 'n5', q: '「ちびドラゴン」は、どれ？', o: [m('chibi_dragon'), m('frog'), m('lava_lizard')], c: ['name', 'ちびドラゴン'] },
  { id: 'n6', q: '「ペンギン騎士」は、どれ？', o: [m('penguin_knight'), m('shell_knight'), m('pururin_knight')], c: ['name', 'ペンギン騎士'] },
  { id: 'n7', q: '「大ガラス」は、どれ？', o: [m('crow'), m('koumorin'), m('night_owl')], c: ['name', '大ガラス'] },
  { id: 'n8', q: '「がいこつ剣士」は、どれ？', o: [m('skeleton'), m('mummy_soldier'), m('goblin')], c: ['name', 'がいこつ剣士'] },
  { id: 'n9', q: '「ココナッツン」は、どれ？', o: [m('coconut'), m('kobushi'), m('hedoron')], c: ['name', 'ココナッツン'] },
  { id: 'n10', q: '「キングぷるりん」は、どれ？', o: [m('king_pururin'), m('pururin'), m('pururin_beth')], c: ['name', 'キングぷるりん'] },
  { id: 'n11', q: '「どくどくガエル」は、どれ？', o: [m('frog'), m('armor_crab'), m('tsunousagi')], c: ['name', 'どくどくガエル'] },
  { id: 'n12', q: '「よろいガニ」は、どれ？', o: [m('armor_crab'), m('scorpion_soldier'), m('shell_knight')], c: ['name', 'よろいガニ'] },
  { id: 'n13', q: 'この魔物の名前は？', show: 'nemuri', o: [{ t: 'ねむりキノコ' }, { t: 'こぶしキノコ' }, { t: 'おどりキノコ' }], c: ['show'] },
  { id: 'n14', q: 'この魔物の名前は？', show: 'goblin', o: [{ t: 'いたずら／ゴブリン' }, { t: 'のんびり／ゴブリン' }, { t: 'ねぼすけ／ゴブリン' }], c: ['show'] },
  { id: 'n15', q: 'この魔物の名前は？', show: 'moon_pururin', o: [{ t: '月夜ぷるりん' }, { t: 'ゆきぷるりん' }, { t: '砂ぷるりん' }], c: ['show'], h: 1 },
  { id: 'n16', q: 'この森の主は、だれ？', o: [m('fd_nushi'), m('wolf'), m('chibi_treant')], c: ['name', 'チョロマル'] },
  // 仲間わけ
  { id: 'r1', q: 'スライム系の魔物は、どれ？', o: [m('pururin_beth'), m('wolf'), m('skeleton')], c: ['race', 'slime'] },
  { id: 'r2', q: 'ドラゴン系の魔物は、どれ？', o: [m('chibi_dragon'), m('pururin'), m('crow')], c: ['race', 'dragon'] },
  { id: 'r3', q: '植物系の魔物は、どれ？', o: [m('chibi_treant'), m('goblin'), m('armor_crab')], c: ['race', 'plant'] },
  { id: 'r4', q: '1つだけ、スライム系ではないのは？', o: [m('tsunousagi'), m('pururin'), m('ice_pururin')], c: ['not', 'slime'] },
  { id: 'r5', q: '1つだけ、植物系ではないのは？', o: [m('frog'), m('kobushi'), m('coconut')], c: ['not', 'plant'] },
  { id: 'r6', q: 'ゾンビ系の魔物は、どれ？', o: [m('ghost_pirate'), m('demon_knight'), m('golem')], c: ['race', 'undead'], h: 1 },
  { id: 'r7', q: '物質系の魔物は、どれ？', o: [m('cursed_pot'), m('lamp'), m('wolf')], c: ['race', 'material'], h: 1 },
  { id: 'l1', q: 'いちばん強いのは、どれ？', o: [m('golem'), m('pururin'), m('koumorin')], c: ['lv'] },
  { id: 'l2', q: 'いちばん強いのは、どれ？', o: [m('great_dragon'), m('tsunousagi'), m('frog')], c: ['lv'] },
  // 品
  { id: 'i1', q: '毒を治すのは、どれ？', o: [it('毒消し草', 'antidote'), it('薬草', 'herb'), it('聖水', 'holy_water')], c: ['cure', 'poison'] },
  { id: 'i2', q: 'HPが回復するのは、どれ？', o: [it('薬草', 'herb'), it('聖水', 'holy_water'), it('けむり玉', 'smoke_ball')], c: ['effect', 'heal'] },
  { id: 'i3', q: '倒れた人が起き上がるのは、どれ？', o: [it('よみがえり／の花', 'revive_flower'), it('満月草', 'moonherb'), it('薬草', 'herb')], c: ['effect', 'revive'] },
  { id: 'i4', q: '一度に、町へ帰れるのは、どれ？', o: [it('帰り道の羽', 'return_wing'), it('聖水', 'holy_water'), it('薬草', 'herb')], c: ['effect', 'warp'] },
  { id: 'i5', q: 'いちばん高い物は、どれ？', o: [it('特薬草', 'toku_herb'), it('上薬草', 'jou_herb'), it('薬草', 'herb')], c: ['price'], h: 1 },
  // 呪文・職業
  { id: 's1', q: 'HPを回復する呪文は、どれ？', o: [sp('ホイミ', 'hoimi'), sp('メラ', 'mera'), sp('ラリホー', 'rariho')], c: ['spell', 'heal'] },
  { id: 's2', q: '炎の呪文は、どれ？', o: [sp('メラ', 'mera'), sp('ヒャド', 'hyado'), sp('ホイミ', 'hoimi')], c: ['element', 'fire'] },
  { id: 's3', q: '氷の呪文は、どれ？', o: [sp('ヒャド', 'hyado'), sp('メラ', 'mera'), sp('バギ', 'bagi')], c: ['element', 'ice'] },
  { id: 's4', q: '相手を眠らせる呪文は、どれ？', o: [sp('ラリホー', 'rariho'), sp('ザオ', 'zao'), sp('イオ', 'io')], c: ['status', 'sleep'], h: 1 },
  { id: 'j1', q: '剣が得意なのは、だれ？', o: [jo('戦士', 'warrior'), jo('魔法使い', 'mage'), jo('武闘家', 'monk')], c: ['weapon', 'sword'] },
  { id: 'j2', q: 'バットで戦うのは、だれ？', o: [jo('プロ／野球選手', 'ballplayer'), jo('僧侶', 'priest'), jo('鉄道員', 'railman')], c: ['weapon', 'bat'] },
  { id: 'j3', q: 'ツメで戦うのは、だれ？', o: [jo('武闘家', 'monk'), jo('僧侶', 'priest'), jo('戦士', 'warrior')], c: ['weapon', 'claw'], h: 1 },
  // 所
  { id: 'p1', q: '冒険が始まった村は、どこ？', o: [pl('ホシフル村', 'village'), pl('ルミナの町', 'town'), pl('星見の丘', 'shrine')], c: ['start'] },
  { id: 'p2', q: 'わいわいの門に、近い町は？', o: [pl('ルミナの町', 'town'), pl('ホシフル村', 'village'), pl('星見の丘', 'shrine')], c: ['gate'] },
];
// その 場で 作る 問題（人数・家族の 名前・目の 前の 魔物の 数）。w … { n 人数, names, jobs [名前, 職業の 名前], rnd(n) }。作れない 時は null
const near = (a, w) => { const l = [a - 2, a - 1, a + 1, a + 2].filter((v) => v > 0), p = l.splice(w.rnd(l.length), 1)[0]; return [p, l[w.rnd(l.length)]]; };
const nums = (a, w, u) => [a, ...near(a, w)].map((v) => (u ? { t: `${v}${u}` } : { n: v }));
const COUNT = [['pururin', 'ぷるりん', 'tsunousagi'], ['tsunousagi', 'ツノうさぎ', 'kobushi'], ['kobushi', 'こぶしキノコ', 'pururin']];
export const FD_QUIZ_MADE = {
  people: (w) => ({ q: 'みんなの人数と、同じ数の星は？', o: nums(w.n, w) }),
  plus: (w) => ({ q: '今の人数に、あと1人来たら何人？', o: nums(w.n + 1, w, '人') }),
  eyes: (w) => ({ q: 'みんなの目を合わせると、いくつ？', o: nums(w.n * 2, w, 'こ') }),
  many: (w) => { const a = 4 + w.rnd(4); return { q: '星がいちばん多いのは、どれ？', o: [a, a - 1, a - 2].map((n) => ({ n })) }; },
  few: (w) => { const a = 1 + w.rnd(3); return { q: '星がいちばん少ないのは、どれ？', o: [a, a + 1, a + 3].map((n) => ({ n })) }; },
  count: (w) => { const c = COUNT[w.rnd(COUNT.length)], n = 2 + w.rnd(4); return { q: `「${c[1]}」は、何びきいる？`, crowd: [...Array(n).fill(c[0]), ...Array(2 + w.rnd(2)).fill(c[2])], o: nums(n, w, 'ひき') }; },
  stranger: (w) => (w.names.length < 2 ? null : { q: '家族じゃないのは、だれ？', o: [{ t: 'チョロマル' }, ...w.names.slice(0, 2).map((t) => ({ t }))] }),
  job: (w) => { const [n, j] = w.jobs[w.rnd(w.jobs.length)] || []; if (!j) return null; const l = ['戦士', '僧侶', '魔法使い', '武闘家', '旅芸人'].filter((x) => x !== j), a = l.splice(w.rnd(l.length), 1)[0]; return { q: `${n}の今の職業は、どれ？`, o: [{ t: j }, { t: a }, { t: l[w.rnd(l.length)] }] }; },
};
// 出す 3問: 1問は その 場で 作る。前に 出た 物（seen）は さける
export function drawQuiz(w, star, seen) {
  const from = (l) => { const f = l.filter((k) => !seen.includes(k)); const p = f.length ? f : l; return p[w.rnd(p.length)]; }, out = [], made = Object.keys(FD_QUIZ_MADE), base = FD_QUIZ.filter((q) => star > 2 || !q.h);
  for (let i = 0; i < 3; i++) {
    let id = '', q = null;
    if (i === 1 || (i === 2 && w.rnd(3) === 0)) { for (let k = 0; k < 9 && !q; k++) { id = from(made); q = FD_QUIZ_MADE[id](w); if (!q) seen.push(id); } } else { id = from(base.map((x) => x.id)); q = base.find((x) => x.id === id); }
    q ||= FD_QUIZ_MADE.people(w);
    seen.push(id); while (seen.length > 30) seen.shift();
    const o = q.o.map((x, k) => ({ ...x, ok: k === 0 }));
    for (let k = 2; k > 0; k--) { const r = w.rnd(k + 1); [o[k], o[r]] = [o[r], o[k]]; }
    out.push({ ...q, id, o });
  }
  return out;
}
