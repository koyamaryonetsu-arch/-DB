// 職業クエスト 2.0（docs/plan-job-quests-v2.md の 1）の 2回目の 6こ（J2）の だいほん（data/job-quests-scripts.js の JQ_SCRIPTS に まぜる）
// 表は data/job-quests.js・人と 物と 小さな ダンジョンは maps/job-quests2.js・どうぐは data/jq-kit.js
//
// ・どれも ① 出会い → ② 調べる 3か所 → ③ 見せ場 → ④ ボス → ⑤ 結末。見せ場の 遊び方は 6こ とも ちがう（J1 の 3つとも ちがう）:
//   地方公務員 … 足跡を たどる（町を 歩いて、分かれ道で どろぼうの 足跡を 見ぬく）/ 小学生 … なぞなぞを といて、村を 歩いて 宝物を さがす /
//   料理人 … 材料を 組み合わせる（きまりと お客の たのみを みたす）/ プロ野球選手 … ピッチャーの くせを 見て、打つ・当てる・見送るを 決める /
//   鉄道員 … 分かれ道の 切りかえを えらんで、トロッコを 運ぶ（線路の 図・こわれた 所）/ アイドル … ランプの 色と 音の 合図を 覚えて、同じ じゅんに 歌う
// ・答え（作る 人むけ。家族への 報告には 書かない）:
//   地方公務員 … ぎざぎざの くつで 左だけ 深い 足跡（東の 市場 → 広場の 南 → 西の 路地）/ 小学生 … 井戸・村の 南の 立て札・家の 前の つぼ /
//   料理人 … ヒカリダケ＋里のわき水（か あまい木のみるく）＋ヒカリゴケの粉（岩キノコなら あまい木のみるく）/
//   プロ野球選手 … 帽子 → 見送る・首を かしげる → 当てる・しっぽ → 思い切り ふる / 鉄道員 … 左・左・右 / アイドル … IDOL_ROUNDS
import { S, N } from './fq-common.js';
import { JQ_BY_LINE, jqPro } from './job-quests.js';
import {
  F, stageOf, need, dirty, clueGot, rewardSteps, entry, bossSteps, bossSpot,
  at, put, go, fly, rm, look, turn, W, later, hide, unhide, cast, uncast, hop, takeJob, nowJob, bossCome, koBoss, koEnd,
} from './jq-kit.js';
import { POL_TRAIL, KID_FOUND } from '../maps/job-quests2.js';

// まだ 見て いない 所（たのむ 人の ことば）
const leftOf = (x, q, names) => q.clues.map((c, i) => (!x.flag(F(q, c.k)) ? names[i] : null)).filter(Boolean);

// ═════════════ 地方公務員: 王都サファラの、夜の宝石どろぼう ═════════════
const QL = JQ_BY_LINE.pol;
const HASAN = QL.who;
const THIEF = '夜歩きの大泥棒';
// 足跡の 分かれ道（answer … 正しい 番号。why … まちがえた 時の 一言）
export const POL_FORKS = [
  {
    look: '宝石屋の前に、足跡がたくさんある。3つの方へ、分かれている…。',
    opts: ['左の足跡（北の通りへ）', '真ん中の足跡（東の市場へ）', '右の足跡（西の通りへ）'],
    answer: 1,
    why: ['…足跡の先で、ネコが「ニャー」と鳴いた。ネコの足跡だった！', '', '…足跡の先には、両手に荷物をかかえた、荷物運びの人がいた。'],
    next: '足跡は、東の市場のほうへ続いている…。',
  },
  {
    look: '市場の前で、足跡が、また3つに分かれている…。',
    opts: ['左の足跡（南へ）', '真ん中の足跡（北へ）', '右の足跡（広場の南へ）'],
    answer: 2,
    why: ['…足跡の先には、右手に重いやりを持った、町の兵士がいた。', '…足跡の先では、子どもたちが、はだしで水をかけあって遊んでいた。', ''],
    next: '足跡は、広場の南のほうへ続いている…。',
  },
  {
    look: '広場の南。水たまりの近くで、ぬれた足跡が、3つに分かれている…。',
    opts: ['左の足跡（細い路地へ）', '真ん中の足跡（北へ）', '右の足跡（南の門へ）'],
    answer: 0,
    why: ['', '…足跡の先には、大きな箱を両手でかついだ、荷物運びがいた。', '…くつのうらが、平らだ。足跡の先には、ねぼけた夜回りのおじさんがいた。'],
    next: '足跡は、神殿と宮殿の間の、細い路地へ続いている…。',
  },
];
const polHost = (x) => {
  const pro = jqPro(x, QL);
  const st = stageOf(x, QL);
  if (st === 5) return S(HASAN, '夜の見回りも、すっかり楽になったわい。', 'あんたのおかげで、王都の夜は、また静かになった。\nわしも、足跡の見方を、若い者に教えておるところじゃ。');
  if (st === 4) {
    return [
      ...S(HASAN, '大泥棒を、つかまえたのか！'),
      ...later(() => {
        const h = at('jq_pol_host');
        const y = h.y + 2;
        const men = [['a', 'woman', { x: h.x - 2.4, y }, 'jq_gem'], ['b', 'merchant', { x: h.x, y: y + 0.4 }, 'fq_bell_stand_bell'], ['c', 'boy', { x: h.x + 2.4, y }, 'jq_gold']];
        return [
          ['bgm', 'festival'], look({ x: h.x, y: h.y + 1 }), ...men.map(([id, sp, p]) => put(id, sp, { x: p.x, y: p.y + 5 })), ...men.map(([id, , p]) => fly(id, p, { speed: 4 })), W(1400), ...men.map(([id]) => turn(id, 'up')),
          ...S(HASAN, 'さあ、みんなの宝物じゃ！\n持ち主に、返すぞ！'),
          ...men.flatMap(([id, , p, art]) => [put(`t${id}`, `mon:${art}`, { x: h.x, y: h.y + 0.6 }, { lift: 0.6, shadow: false }), ['sfx', 'item'], go(`t${id}`, [{ x: (h.x + p.x) / 2, y: h.y + 1, lift: 2.2 }, { ...p, lift: 1.3 }], { speed: 5 })]),
          ...hop(['a', 'b', 'c'], men.map(([, , p]) => p), 2),
          ...S('宝石屋のおかみさん', 'わたしの、青い宝石…！'), ...S('パン屋のおじさん', 'うちの、金のすずだ！'), ...S('町の子ども', '噴水の金貨も、もどってきた！'),
          ...uncast(men), ...rm('ta', 'tb', 'tc'), ['look'],
        ];
      }),
      ...S(HASAN, '足跡一つで、泥棒を見つけるとは…。\n町を守る仕事の、お手本じゃな。'),
      ...(pro ? S(pro.name, '町を守るのは、毎日の見回りと、小さな手掛かりを見逃さない目なんだね。') : []),
      ['takeItem', 'jq_pol_glove', 1], ['takeItem', 'jq_pol_bell', 1], ['takeItem', 'jq_pol_map', 1],
      ...S(HASAN, 'これは、王都の見回り番が、町を守った人に渡す、金のバッジじゃ。'),
      ...rewardSteps(QL),
      ['bgm', 'resume'],
    ];
  }
  if (st === 3) return S(HASAN, '細い路地に、大泥棒がおるんじゃな！', 'あいつは、口笛で子分を呼ぶ。\n子分は、まとめてたおすんじゃ！');
  if (st === 2) {
    return [
      ...S(HASAN, '手掛かりが、そろったな。', '泥棒は、左手に、重いふくろを持っておるはずじゃ。\n…その足跡は、どんな形になるかのう？'),
      ...S(HASAN, '宝石屋の前の足跡から、たどってくれ。\n町には、似た足跡が、たくさんある。よく見分けるんじゃぞ。'),
      ...(pro ? S(HASAN, `${pro.name}なら、きっと見分けられる！`) : need(QL)),
    ];
  }
  if (st === 1) {
    const left = leftOf(x, QL, ['町の西の宝石屋の窓', '北の門の外の砂漠', '古い井戸の下の地下水路']);
    return S(HASAN, `まだ見ていない所は…${left.join('・')}じゃ。`, '古い井戸は、町の東の広場のはしにある。');
  }
  return [
    ...S(HASAN, 'おお、旅の人。わしは、この王都の見回り番、ハッサンじゃ。'),
    ...S(HASAN, 'このごろ、夜になると、町の宝物が消えるんじゃ。\n宝石屋の青い宝石、パン屋の金のすず、噴水の金貨…。'),
    ...S(HASAN, '残っているのは、足跡だけ。\nじゃが、わしの目では、もう足跡の見分けがつかん…。'),
    ...(pro ? S(HASAN, `…ん？${pro.name}、あんた、${nowJob(pro, QL) ? '町を守る仕事の人' : '町を守ったことが、あるよう'}じゃな？\nその、するどい目つきで分かる。力をかしてくれんか。`) : S(HASAN, '町を守る仕事の者が、いてくれたら…。')),
    ...takeJob(x, QL, '泥棒探しを、手伝う？', ['手伝う', 'またこんど'], [
        ...S(HASAN, 'ありがたい！', 'まずは、町の西の、宝石屋の割れた窓を見てくれ。\nそれから、北の門の外の砂漠と、東の広場の古い井戸じゃ。'),
    ], S(HASAN, 'そうか…。気が向いたら、また来ておくれ。')),
  ];
};
const polWindow = (x) => {
  if (!x.flag(F(QL, 'on'))) return N('宝石屋の窓だ。', 'ガラスが、割れている…。');
  if (x.flag(F(QL, 'c1'))) return N('宝石屋の割れた窓だ。', '窓の下に、ぎざぎざのくつの足跡がある。左だけ、深い。');
  return [
    ...N('宝石屋の窓だ。ガラスが、割れている…。'),
    ...S('宝石屋のおかみさん', '夕べ、店の青い宝石を、盗まれたのよ！\n音がして、外に出たら、もうだれもいなくて…。'),
    ...N('窓の下に、黒い手袋が落ちている。\n左手のほうだけ、すり切れている…。'),
    ['item', 'jq_pol_glove', 1],
    ...N('地面には、ぎざぎざのくつの足跡がある。', '左の足跡だけが、深くしずんでいる。\n（左手に、重いふくろを持っているのかも…）'),
    ...clueGot(x, QL, 'c1'),
  ];
};
const polBirds = (x) => {
  if (x.flag(F(QL, 'c2'))) return null;
  return [
    ...N('砂ハゲタカたちが、金貨を持って、道をふさいでいる！'),
    ['bgm', null], ['battle', 'jq_pol_road'], ['bgm', 'resume'],
    ...N('砂ハゲタカたちは、砂嵐の向こうへ、にげていった。', '砂の上に、金のすずが落ちている。\nパン屋の金のすずだ！'),
    ['item', 'jq_pol_bell', 1],
    ...N('すずに、紙が結んである。\n「子分たちへ。夜になったら、古い井戸の下に集まれ」'),
    ...clueGot(x, QL, 'c2'),
  ];
};
const polWell = entry('jq_pol_well', ['広場のはしの、古い井戸だ。', '水はかれていて、はしごが、下へ続いている…。']);
const polDen = (x) => {
  if (!x.flag(F(QL, 'on'))) return N('古い木の箱が、積み上げてある。');
  if (x.flag(F(QL, 'c3'))) return N('どろぼうのかくれがだ。', '今は、空っぽだ。');
  return [
    ...N('木の箱で作った、泥棒のかくれがだ。', '…今は、だれもいない。'),
    ...N('かべに、王都の地図がはってある。\n宝石屋・パン屋・噴水…宝のある所に、しるしがついている！'),
    ['item', 'jq_pol_map', 1],
    ...N('床には、ぎざぎざのくつの足跡が、上の町へ続いている。', '（泥棒は、今夜も、町のどこかで宝をねらっている…！）'),
    ...clueGot(x, QL, 'c3'),
  ];
};
// 足跡を 見失った（たどった しるしを 消す）
const polLost = (pro, why) => [
  ['sfx', 'cancel'],
  ...N(why),
  ...S(pro.name, 'しまった、ちがう足跡だった…。'),
  ...POL_TRAIL.map((f) => ['unflag', f]), ['sync'], dirty,
  ...N('（足跡を見失ってしまった。宝石屋の前の足跡から、もう一度たどろう）'),
];
// 分かれ道の 足跡（i … 0〜2。前の 足跡を たどって いないと 何も ない）
const polFork = (i) => (x) => {
  if (stageOf(x, QL) !== 2) return N('地面に、足跡がたくさんある。');
  if (i > 0 && !x.flag(POL_TRAIL[i - 1])) return null;
  if (x.flag(POL_TRAIL[i])) return N(POL_FORKS[i].next);
  const pro = jqPro(x, QL);
  const f = POL_FORKS[i];
  if (!pro) return [...N(f.look, '…どれが、泥棒の足跡だろう？見分けがつかない。'), ...need(QL)];
  return [
    ...N(f.look),
    ['showMon', `jq_prints_${i}`],
    ['choice', 'どの足跡をたどる？', [...f.opts, 'やめる'], [...f.opts.map((_, k) => (k === f.answer ? [
      ['showMon', null], ['sfx', 'step'],
      ...S(pro.name, '足跡は、この先へ、ずっと続いている…！'),
      ['flag', POL_TRAIL[i]], ['sync'], dirty,
      ...N(f.next),
    ] : [['showMon', null], ...polLost(pro, f.why[k])])), [['showMon', null]]]],
  ];
};
// 足跡の 行き止まり（ここで 大どろぼうが 出る）
const polEnd = (x) => {
  if (stageOf(x, QL) !== 2 || !x.flag(POL_TRAIL[2])) return null;
  const pro = jqPro(x, QL);
  if (!pro) return [...N('足跡は、ここで止まっている…。'), ...need(QL)];
  return [
    ...N('神殿と宮殿の間の、細い路地だ。足跡は、ここで止まっている…。'),
    ...S(pro.name, '…足跡が、消えた？\nいや、ちがう。上だ！'),
    ...later(() => {
      const b = at('jq_pol_bossmon');
      const kob = [['k0', 'mon:jq_m_kobun', { x: b.x - 0.2, y: b.y - 1.2 }], ['k1', 'mon:jq_m_kobun', { x: b.x + 1, y: b.y - 0.8 }]];
      return [['bgm', null], ...bossCome(QL, 'jq_b_thief', [{ x: b.x - 1.5, y: b.y - 1, lift: 6 }, { x: b.x - 1, y: b.y - 0.6, lift: 3 }], S(THIEF, 'ちっ、足跡をたどってくるとは！\nおい、子分ども、出てこい！')), ['sfx', 'run'], ...kob.map(([id, a, p]) => put(id, a, { x: p.x, y: p.y - 0.4 }, { lift: 4 })), ...kob.map(([id, , p]) => fly(id, { ...p, lift: 0 }, { speed: 7 })), W(700), ...uncast(kob), ['look']];
    }),
    ...bossSteps(QL, polBossTalk),
  ];
};
const polBossTalk = {
  pre: [],
  win: [...later(() => {
    const b = at('jq_pol_bossmon');
    const g = [[-1.6, 0.6, 'gem'], [-0.7, 1.2, 'gold'], [0.6, 1.3, 'gem'], [1.5, 0.7, 'gold'], [2, 0, 'gold']];
    return [put('b', 'mon:jq_b_thief', b), ...g.map(([, , a], i) => put(`g${i}`, `mon:jq_${a}`, { ...b }, { lift: 1.6, shadow: false })), ...g.map(([dx, dy], i) => fly(`g${i}`, [{ x: b.x + dx * 0.6, y: b.y + dy * 0.5, lift: 2 }, { x: b.x + dx, y: b.y + dy, lift: 0 }], { speed: 5 })), ['sfx', 'item'], W(700), ...N('大泥棒の袋から、王都の宝物が、ざらざらとこぼれ出た！'), ...N('大泥棒は、目を回して、ばったりたおれた。'),
      put('ha', 'guard', { x: b.x, y: b.y - 6 }), ['sfx', 'run'], go('ha', { x: b.x, y: b.y - 1 }, { speed: 5 }), ...S(HASAN, 'はあ、はあ…。見事じゃ！\nこやつは、わしが、つれていく！'),
      ...rm(...g.map((_, i) => `g${i}`)), fly('b', { x: b.x, y: b.y - 6 }, { speed: 4 }), go('ha', { x: b.x, y: b.y - 7 }, { speed: 4 }), ...rm('b', 'ha')];
  })],
  lose: [...N('大泥棒は、袋をかついで、屋根の上で笑っている…。'), ...S(HASAN, '（子分は、まとめてたおすんじゃ！\nあいつは、動けなくなる技や、まどわす技に弱いはずじゃ！）')],
};
const polBoss = bossSpot(QL, { name: '大泥棒', again: ['細い路地で、大泥棒が、袋をかついで笑っている！'], ...polBossTalk });
const polJeweler = () => S('宝石屋のおかみさんサリマ', '青い宝石が、帰ってきたのよ！', '窓も、新しくしたわ。\n今度は、かぎも二つつけたの。');
const polKid = () => S('噴水で遊ぶ子ども', '噴水の金貨、もどってきたんだ！', 'ぼくも大きくなったら、町を守る仕事をするんだ！');

// ═════════════ 小学生: ホシフル村の、なぞなぞかくれんぼ ═════════════
const QK = JQ_BY_LINE.kid;
const TAKERU = QK.who;
const MONKEY = 'いたずら大ザル';
// なぞなぞ（かくし場所は maps/job-quests2.js の jq_kid_s1〜s3）
export const KID_RIDDLES = [
  '丸い口で、いつも空を見ている。\nのぞきこむと、もう一人の自分がいる。\n水をくむ所、なーんだ？',
  '字は書いてあるけど、しゃべれない。\n村の外で、ずっと旅人を待っている。\n村の南にある物、なーんだ？',
  'おなかはまんまる、口は上。\nじっと口を開けて、家の中で待っている。\nわると、おこられる物、なーんだ？',
];
const KID_FINDS = [
  { look: '井戸のふちだ。', found: '井戸のふちの石のすきまに、ビー玉の袋が、はさまっている！' },
  { look: '村の南の立て札だ。', found: '立て札のうらに、ガラスの星が、ひもでぶら下がっている！' },
  { look: '家の中の、大きなつぼだ。', found: 'つぼの中に、手紙が入っている！\n村の子が、お母さんに書いた手紙だ。' },
];
const kidFoundCount = (x) => KID_FOUND.filter((f) => x.flag(f)).length;
const kidHost = (x) => {
  const pro = jqPro(x, QK);
  const st = stageOf(x, QK);
  if (st === 5) return S(TAKERU, '大ザルとは、もう友達なんだ！', '今日も、みんなでかくれんぼするんだ。\n大ザルは、分身するから、ずるいんだよ！');
  if (st === 4) {
    return [
      ...S(TAKERU, '大ザルを、やっつけたの！？'),
      ...later(() => {
        const h = at('jq_kid_host'), m = at('jq_kid_bossmon');
        const y = h.y + 2.4;
        const kids = [['a', 'boy', { x: h.x - 2, y }, 'jq_ball_b'], ['b', 'girl', { x: h.x, y: y + 0.4 }, 'jq_gem'], ['c', 'boy', { x: h.x + 2, y }, 'fq_note']];
        const mk = { x: h.x - 3.4, y: h.y + 1 };
        return [
          ['bgm', 'festival'], look({ x: h.x - 0.6, y: h.y + 1.2 }), ...kids.map(([id, sp, p]) => put(id, sp, { x: p.x + 1, y: p.y + 5 })), ...kids.map(([id, , p]) => fly(id, p, { speed: 4.4 })), W(1300), ...kids.map(([id, , p, a]) => put(`t${id}`, `mon:${a}`, p, { lift: 1.4, shadow: false })), ['sfx', 'sparkle'],
          ...hop(['a', 'b', 'c'], kids.map(([, , p]) => p), 1), ...S('村の子どもたち', 'ビー玉に、ガラスの星に、お母さんへの手紙！\n全部、もどってきたー！'),
          put('mk', 'mon:jq_b_monkey', { x: m.x - 3, y: m.y }), go('mk', mk, { speed: 3 }),
          ...S(MONKEY, '…ウキ。ごめんなさい。\nみんなと、遊びたかっただけなんだ…。'),
          ...S(TAKERU, 'なーんだ！それなら、最初から言えばいいのに！\n一緒に、かくれんぼしようよ！'),
          ...hop(['mk', 'a', 'b', 'c'], [mk, ...kids.map(([, , p]) => p)], 2), ...S(MONKEY, 'ウキー！やるやるー！'),
          ...rm('mk', 'a', 'b', 'c', 'ta', 'tb', 'tc'), ['look'],
        ];
      }),
      ...(pro ? S(pro.name, 'なぞなぞも、かくれんぼも、みんなでやるのが一番楽しいね。') : []),
      ['takeItem', 'jq_kid_q1', 1], ['takeItem', 'jq_kid_q2', 1], ['takeItem', 'jq_kid_q3', 1], ['takeItem', 'jq_kid_treasure', 1],
      ...S(TAKERU, 'これ、ぼくたちの秘密基地の、一番の宝物。\n金のランドセル！なぞとき名人に、あげる！'),
      ...rewardSteps(QK),
      ['bgm', 'resume'],
    ];
  }
  if (st === 3) return S(TAKERU, '大ザルが、広場で暴れてる！', 'あいつ、分身の術を使うんだ。\n本物の足元にだけ、影があるんだって！');
  if (st === 2) {
    const n = kidFoundCount(x);
    const head = S(TAKERU, n ? `宝物は、あと${3 - n}つ！` : 'なぞなぞの紙が、3まいそろったね！');
    if (!pro) return [...head, ...S(TAKERU, 'でも、ぼくたちには、難しくて分からないんだ…。'), ...need(QK)];
    return [
      ...head,
      ...S(TAKERU, `${pro.name}、なぞなぞを読んで！`),
      ...KID_RIDDLES.flatMap((r, i) => (x.flag(KID_FOUND[i]) ? [] : N(`なぞなぞ${i + 1}：\n${r}`))),
      ...S(pro.name, '答えが分かったら、その物のそばで、調べてみよう。'),
    ];
  }
  if (st === 1) {
    const left = leftOf(x, QK, ['広場の黒板', '村の北の野原', '村の南の秘密基地']);
    return S(TAKERU, `まだ見てない所は…${left.join('・')}だよ。`, '秘密基地は、村の南の門を出て、すぐ西のほら穴だよ。');
  }
  return [
    ...S(TAKERU, 'うわーん！…あ、旅の人！', 'ぼくはタケル。村の子どもの、リーダーなんだ。'),
    ...S(TAKERU, 'いたずら大ザルが、ぼくたちの宝物を、村に隠しちゃったんだ。\nなぞなぞがとけたら、返してやるって…。'),
    ...S(TAKERU, 'なぞなぞの紙は、ばらばら。\n大人に聞いても、「子どものなぞなぞは、分からん」って…。'),
    ...(pro ? S(TAKERU, `…あれ？${pro.name}、子どもの気持ちが分かる人でしょ！\nお願い、手伝って！`) : S(TAKERU, 'だれか、子どもの気持ちが分かる人、いないかなあ…。')),
    ...takeJob(x, QK, 'なぞなぞかくれんぼを、手伝う？', ['手伝う', 'またこんど'], [
        ...S(TAKERU, 'やったー！', 'まずは、広場の黒板を見て！大ザルのいたずら書きがあるんだ。\nそれから、村の北の野原と、村の南の秘密基地！'),
    ], S(TAKERU, 'そっか…。また来てね。')),
  ];
};
const kidBoard = (x) => {
  if (!x.flag(F(QK, 'on'))) return N('村の広場の黒板だ。', 'サルの絵が、らくがきしてある…。');
  if (x.flag(F(QK, 'c1'))) return N('いたずら書きの黒板だ。', '「なぞなぞがとけたら、返してやる。ウキキ」');
  return [
    ...N('村の広場の黒板だ。大きな字で、いたずら書きがしてある。'),
    ...N('「村の子どもの宝物は、もらった。\nなぞなぞがとけたら、返してやる。ウキキ」'),
    ...N('黒板のすみに、なぞなぞの紙が1まい、はさまっている。'),
    ['item', 'jq_kid_q1', 1],
    ...clueGot(x, QK, 'c1'),
  ];
};
const kidCrows = (x) => {
  if (x.flag(F(QK, 'c2'))) return null;
  return [
    ...N('大ガラスたちが、紙を持って、カアカアさわいでいる！'),
    ['bgm', null], ['battle', 'jq_kid_road'], ['bgm', 'resume'],
    ...N('カラスたちは、森のほうへにげていった。', '野原に、なぞなぞの紙が1まい、落ちている。'),
    ['item', 'jq_kid_q2', 1],
    ...clueGot(x, QK, 'c2'),
  ];
};
const kidBaseIn = entry('jq_kid_base_in', ['村の南の、小さなほら穴だ。', '入り口に、「秘密基地」と、子どもの字で書いてある。']);
const kidBase = (x) => {
  if (!x.flag(F(QK, 'on'))) return N('子どもたちの、秘密基地だ。', 'おもちゃが、たくさん置いてある。');
  if (x.flag(F(QK, 'c3'))) return N('秘密基地の奥だ。', 'バナナの皮が、散らばっている。');
  return [
    ...N('子どもたちの、秘密基地の奥だ。', 'おもちゃの山に、バナナの皮が、たくさん散らばっている…。'),
    ...N('大ザルの、ねどこにされていたらしい。', 'おもちゃの間に、なぞなぞの紙が1まい、はさまっている！'),
    ['item', 'jq_kid_q3', 1],
    ...clueGot(x, QK, 'c3'),
  ];
};
// なぞなぞの かくし場所（i … 0〜2）。3つ そろうと 大ザルが 出る
const kidSpot = (i) => (x) => {
  const st = stageOf(x, QK);
  if (st !== 2 || x.flag(KID_FOUND[i])) return null;
  const pro = jqPro(x, QK);
  if (!pro) return [...N(KID_FINDS[i].look, '（何かありそうだけど…なぞなぞがとけないと、分からない）'), ...need(QK)];
  const n = kidFoundCount(x) + 1;
  return [
    ...N(KID_FINDS[i].look),
    ...S(pro.name, `なぞなぞ${i + 1}の答えは、ここだ！`),
    ...later((run) => { const p = { x: run.init.x, y: run.init.y }; return [put('t', `mon:${['jq_ball_b', 'jq_gem', 'fq_note'][i]}`, p, { lift: 0.6, shadow: false }), ['sfx', 'item'], go('t', { ...p, lift: 2.2 }, { speed: 2.4, keepDir: true })]; }),
    ...N(KID_FINDS[i].found), ...rm('t'),
    ['flag', KID_FOUND[i]], ['sync'], dirty,
    ...(n < 3 ? N(`（宝物 ${n}/3）`) : [
      ['item', 'jq_kid_treasure', 1],
      ...N('（宝物が、3つともそろった！）'),
      ...N('そのとき、広場のほうから、キキキと、笑い声がした！'),
      ...later(() => { const b = at('jq_kid_bossmon'); return bossCome(QK, 'jq_b_monkey', [{ x: b.x - 2, y: b.y - 1.5, lift: 5 }, { x: b.x - 1, y: b.y - 0.8, lift: 1.4 }, { x: b.x + 0.6, y: b.y - 0.4, lift: 2 }], S(MONKEY, 'ウキキー！なぞなぞを、全部といただと！？\nずるいぞ！宝物は、返さないもんね！'), { speed: 6, sfx: 'run' }); }),
      ...bossSteps(QK, kidBossTalk),
    ]),
  ];
};
const kidBossTalk = {
  pre: [],
  win: [...later(() => {
    const b = at('jq_kid_bossmon'), c = [[-1.8, 0.3], [1.8, 0.3]].map(([dx, dy]) => ({ x: b.x + dx, y: b.y + dy }));
    return [
      look({ x: b.x, y: b.y - 0.5 }), ...['b', 'c0', 'c1'].map((id, i) => put(id, 'mon:jq_b_monkey', [b, ...c][i], { shadow: i === 0 })), W(500),
      ['sfx', 'item'], ...c.map((p, i) => put(`s${i}`, 'mon:jq_smoke', p, { shadow: false })), ...rm('c0', 'c1'), W(450), ...rm('s0', 's1'),
      ...N('大ザルの分身が、ぽんっと消えた。'), ...rm('b'), ...koBoss(b, 'jq_b_monkey', { dx: -2 }),
      ...N('大ザルは、目を回して、座りこんだ…。'), ...S(MONKEY, 'ウ、ウキ〜…。まいった…。'), ...koEnd(), ['look'],
    ];
  })],
  lose: [...N('大ザルは、3びきに分かれて、木の上でキキキと笑っている…。'), ...S(TAKERU, '（本物の足元にだけ、影があるんだ！\nリコーダーの音で、ねむくなるかも！）')],
};
const kidBoss = bossSpot(QK, { name: '大ザル', again: ['いたずら大ザルが、広場の木の上で、キキキと笑っている！'], ...kidBossTalk });
const kidFriend = () => S('なかよくなった大ザル', 'ウキキ！', '（大ザルは、子どもたちと、かくれんぼのおにを決めている…）');
const kidKids = () => S('かくれんぼする子ども', 'もういいかい？', 'まーだだよ！…大ザル、分身はだめだからね！');

// ═════════════ 料理人: ヒカリゴケの里の、光るなべ ═════════════
const QC = JQ_BY_LINE.cook;
const KOTOKO = QC.who;
const MOLE = 'くいしんぼうの大モグラ';
// 材料（ぐ・だし・しあげ。1つずつ えらぶ）
export const COOK_PARTS = [
  { ask: 'なべに入れる、ぐは？', opts: ['ヒカリダケ', '岩キノコ', 'とうがらしダケ'] },
  { ask: 'スープのもとは？', opts: ['地下の川の水', '里の湧き水', 'あまい木のみるく'] },
  { ask: '最後の仕上げは？', opts: ['炎の実', '岩しお', 'ヒカリゴケの粉'] },
];
// 組み合わせの きまり（g・d・f … えらんだ 番号）。だめな 時は その わけ（なければ できあがり）
export function cookCheck(g, d, f) {
  if (g === 2 || f === 0) return '子どもたちが、ひと口食べて「からーい！」と泣き出した…。\n（からい物は、入れちゃだめだ）';
  if (g === 1 && d !== 2) return '長老さまが、もぐもぐ…「かたくて、かめんのう…」\n（かたい岩キノコは、やわらかくにこまないと）';
  if (d === 0) return 'なべの光が、すうっと消えてしまった…。\n（にごった水は、光を消してしまう）';
  const glow = (g === 0 || g === 1 ? 1 : 0) + (f === 2 ? 1 : 0);
  if (glow < 2) return 'なべが、ほんのり光っただけだ…。\n（光る材料を、2つ入れないと、光るなべにならない）';
  return null;
}
const cookHost = (x) => {
  const pro = jqPro(x, QC);
  const st = stageOf(x, QC);
  if (st === 5) return S(KOTOKO, '光るなべのまつりは、大成功だったねえ。', 'あの大モグラも、今は、里の畑を耕してくれているよ。\nまた、いつでも食べにおいで。');
  if (st === 4) {
    return [
      ...S(KOTOKO, '大モグラを、こらしめてくれたんだね！'),
      ...later(() => {
        const c = at('jq_cook_pot');
        const folk = [['a', 'c9b_kid', { x: c.x - 2, y: c.y + 0.6 }], ['b', 'c9b_kid', { x: c.x - 1, y: c.y + 1.6 }], ['c', 'c9b_folk4', { x: c.x + 1, y: c.y + 1.6 }], ['d', 'c9b_kid', { x: c.x + 2, y: c.y + 0.6 }]];
        return [
          ['bgm', 'festival'], look({ x: c.x, y: c.y + 0.4 }), ...folk.map(([id, sp, p]) => put(id, sp, { x: p.x * 1, y: p.y + 5 })), ...folk.map(([id, , p]) => fly(id, p, { speed: 4 })), W(1400), ...folk.map(([id]) => turn(id, 'up')),
          ...S('里の子どもたち', 'わあ、なべが光ってるー！'),
          ...folk.map(([id, , p]) => put(`s${id}`, 'mon:c9b_dish_soup', p, { lift: 1.3, shadow: false })), ['sfx', 'item'], W(500), ...hop(folk.map(([id]) => id), folk.map(([, , p]) => p), 2),
          ...N('地下の民が、みんな集まって、おわんを手に、にこにこしている！'),
          ...S('里の長老', 'ほっほっ。やわらかくて、あまくて、光っておる。\nこれぞ、本物の光るなべじゃ。'),
          ...uncast(folk), ...rm('sa', 'sb', 'sc', 'sd'), ['look'],
        ];
      }),
      ...S(KOTOKO, '組み合わせを考えるのが、料理なんだねえ。', 'これは、わたしが若いころから使ってきた、金のおたま。\nあなたが持っていておくれ。'),
      ...(pro ? S(pro.name, '料理は、食べる人の顔を思い浮かべて作るものなんだね。') : []),
      ['takeItem', 'jq_cook_recipe', 1], ['takeItem', 'jq_cook_kinoko', 1], ['takeItem', 'jq_cook_milk', 1],
      ...rewardSteps(QC),
      ['bgm', 'resume'],
    ];
  }
  if (st === 3) return S(KOTOKO, 'なべのにおいにつられて、大モグラが出てきたって！？', 'あいつは、人の元気まで、つまみ食いするんだよ。\n炎が、とてもよくきくはずさ！');
  if (st === 2) {
    return [
      ...S(KOTOKO, '材料が、そろったね！', '光るなべは、組み合わせが大事なんだよ。'),
      ...S(KOTOKO, '里の子どもたちは、からいのが苦手。\n長老さまは、歯が弱くて、かたい物が食べられない。\nそれに、なべが光らなきゃ、まつりにならないよ。'),
      ...(pro ? S(KOTOKO, `${pro.name}なら、きっと、おいしい光るなべが作れるよ！`) : need(QC)),
    ];
  }
  if (st === 1) {
    const left = leftOf(x, QC, ['広場の大なべ', '里の東の光るこけの原', '里の古い食料庫']);
    return S(KOTOKO, `まだ見ていない所は…${left.join('・')}だよ。`, '古い食料庫の戸は、里の南西の、船着き場の近くにあるよ。');
  }
  return [
    ...S(KOTOKO, 'こまったねえ…。', 'おや、地上の人かい？わたしは、この里の料理番、コトコ。'),
    ...S(KOTOKO, '明日は、里の「光るなべまつり」。\n光るなべを作って、里のみんなで食べる、大事なまつりなんだよ。'),
    ...S(KOTOKO, 'それなのに、食料庫の材料を、何者かに全部食べられちゃってね…。'),
    ...(pro ? S(KOTOKO, `…おや、${pro.name}からは、おいしそうなにおいがするねえ。\n${nowJob(pro, QC) ? '料理人' : '料理が得意'}だね？お願い、光るなべを作るのを、手伝っておくれ！`) : S(KOTOKO, 'だれか、料理の得意な人は、いないかねえ…。')),
    ...takeJob(x, QC, '光るなべ作りを、手伝う？', ['手伝う', 'またこんど'], [
        ...S(KOTOKO, 'ありがたいねえ！', 'まずは、広場の大なべを見ておくれ。\nそれから、里の東の光るこけの原と、古い食料庫だよ。'),
    ], S(KOTOKO, 'そうかい…。気が向いたら、またおいで。')),
  ];
};
const cookPot = (x) => {
  const st = stageOf(x, QC);
  if (st === 5 || st === 4) return N('光るなべだ。', '青い光の中で、キノコが、ぐつぐつ煮えている。');
  if (!x.flag(F(QC, 'on'))) return N('里の大なべだ。', 'からっぽだ…。');
  if (!x.flag(F(QC, 'c1'))) {
    return [
      ...N('里の大なべだ。空っぽで、ひんやりしている…。'),
      ...N('なべの底に、古い紙がはりついている。\n光るなべのレシピだ！'),
      ['item', 'jq_cook_recipe', 1],
      ...N('「光るなべの決まり」\n「一、なべを光らせること。光る材料を、2つ入れる」\n「二、にごった水を使うと、光が消える」'),
      ...clueGot(x, QC, 'c1'),
    ];
  }
  if (st === 1) return N('里の大なべだ。', '（材料を、集めよう）');
  if (st >= 3) return null;
  const pro = jqPro(x, QC);
  if (!pro) return [...N('里の大なべだ。材料は、そろっている。', '…でも、どう組み合わせればいいのか、分からない。'), ...need(QC)];
  const make = (picks) => {
    const why = cookCheck(...picks);
    const names = picks.map((p, i) => COOK_PARTS[i].opts[p]);
    const cooked = [
      ...later(() => {
        const c = at('jq_cook_pot');
        const arts = [['c9b_kinoko', 'fq_road_rock', 'fq_mushroom'][picks[0]], ['jq_splash', 'jq_splash', 'c9cd_bucket'][picks[1]], ['jq_ball_r', 'fq_white_rock', 'lab_glint'][picks[2]]];
        return [look(c), ...arts.flatMap((a, i) => [put(`m${i}`, `mon:${a}`, { x: c.x - 2, y: c.y + 0.6 }, { lift: 0.6, shadow: false }), go(`m${i}`, [{ x: c.x - 1, y: c.y + 0.3, lift: 2.6 }, { x: c.x, y: c.y + 0.1, lift: 0.9 }], { speed: 6 }), ...rm(`m${i}`), ['sfx', 'splash']]), ['sfx', 'fire'], put('sm', 'mon:jq_smoke', { x: c.x, y: c.y + 0.1 }, { lift: 1.4, shadow: false }), W(700), ...rm('sm')];
      }),
      ...N(`${pro.name}は、${names[0]}と、${names[1]}と、${names[2]}で、なべを作った！`, 'ぐつぐつ…。'),
    ];
    if (why) return [...cooked, ['sfx', 'cancel'], ...N(why), ...S(KOTOKO, '組み合わせを、もう一度考えてごらん。'), ...N('（もう一度、初めから作り直そう）')];
    return [
      ...cooked,
      ...later(() => { const c = at('jq_cook_pot'); return [...hide('jq_cook_pot'), put('pot', 'mon:jq_pot_lit', c), ['flash'], ['sfx', 'sparkle']]; }),
      ...N('なべが、青く、きらきらと光り出した！', 'やわらかくて、あまくて、いいにおい…！'),
      ...later(() => {
        const b = at('jq_cook_bossmon');
        return [['bgm', null], ['shake'], ...N('そのとき、地面が、ぼこっともり上がった！'), put('sm', 'mon:jq_smoke', { x: b.x + 1.6, y: b.y + 0.6 }, { shadow: false }), W(300), ...rm('pot', 'sm'), ...bossCome(QC, 'jq_b_mole', [{ x: b.x + 1.6, y: b.y + 0.6 }, { x: b.x + 0.8, y: b.y + 0.3, lift: 1.6 }], S(MOLE, 'くんくん…いいにおい！\nそのなべも、ぜーんぶ、いただきだモグ！'), { sfx: 'rumble' }), ...unhide('jq_cook_pot')];
      }),
      ...bossSteps(QC, cookBossTalk),
    ];
  };
  const pick = (i, picks) => {
    if (i >= COOK_PARTS.length) return make(picks);
    const p = COOK_PARTS[i];
    return [['choice', p.ask, [...p.opts, 'やめる'], [...p.opts.map((_, k) => pick(i + 1, [...picks, k])), []]]];
  };
  return [
    ...N('里の大なべだ。集めた材料が、ならんでいる。'),
    ...S(pro.name, 'みんなが、おいしく食べられるなべにしよう。\nコトコさんの話と、レシピを思い出して…。'),
    ...pick(0, []),
  ];
};
const cookBossTalk = {
  pre: [],
  win: [...later(() => {
    const b = at('jq_cook_bossmon');
    return [...koBoss(b, 'jq_b_mole', { flip: true, dx: 2 }), ...N('大モグラは、おなかを出して、ひっくり返った。', '「…もう、食べられないモグ…」'), ...S(KOTOKO, '食料庫の材料を食べたのは、あんただったんだね！'), ...koEnd(), ['look']];
  })],
  lose: [...N('大モグラは、なべぶたをかぶって、なべの周りをぐるぐる回っている…。'), ...S(KOTOKO, '（あいつは、炎に、とても弱いはずだよ！\n元気をつまみ食いされたら、すぐ回復するんだよ！）')],
};
const cookBoss = bossSpot(QC, { name: '大モグラ', again: ['くいしんぼうの大モグラが、大なべの周りを、くんくんかぎ回っている！'], ...cookBossTalk });
const cookMoles = (x) => {
  if (x.flag(F(QC, 'c2'))) return null;
  return [
    ...N('もぐら兵たちが、青く光るキノコをかかえて、道をふさいでいる！'),
    ['bgm', null], ['battle', 'jq_cook_road'], ['bgm', 'resume'],
    ...N('もぐら兵たちは、土の中へにげていった。', '青く光るキノコが、残っている。\nヒカリダケだ！とても、やわらかい。'),
    ['item', 'jq_cook_kinoko', 1],
    ...N('近くに、岩キノコと、とうがらしダケも生えている。\n岩キノコは光るけど、石みたいにかたい。とうがらしダケは、とてもからそうだ。'),
    ...clueGot(x, QC, 'c2'),
  ];
};
const cookStoreIn = entry('jq_cook_store_in', ['里の古い食料庫の戸だ。', '戸が、内側から、かじられている…。']);
const cookShelf = (x) => {
  if (!x.flag(F(QC, 'on'))) return N('食料庫の棚だ。');
  if (x.flag(F(QC, 'c3'))) return N('食べあらされた棚だ。', '大きな歯のあとが、残っている。');
  return [
    ...N('食料庫の棚だ。すっかり、食べあらされている…。', '大きな歯のあとと、土のついた足跡がある。'),
    ...N('棚のすみに、あまい木のみるくのびんが、1本だけのこっている！'),
    ['item', 'jq_cook_milk', 1],
    ...N('びんに、ふだがついている。\n「あまい木のみるく：かたい物も、やわらかくにこめる」'),
    ...N('かべには、ヒカリゴケの粉のつぼ。\n「ヒカリゴケの粉：なべの光を、強くする」'),
    ...clueGot(x, QC, 'c3'),
  ];
};
const cookKid = () => S('光るなべを食べる子ども', 'あまくて、やわらかくて、光ってる！', 'ぼく、こんなにおいしいなべ、初めて食べた！');

// ═════════════ プロ野球選手: かれ川の村の、川原の野球 ═════════════
const QB = JQ_BY_LINE.ball;
const GON = QB.who;
const FROG = '魔物チームの大ガエル';
// ピッチャーの くせ（3しゅるい。answer … 0 思い切り ふる・1 よく見て 当てる・2 見送る）。打席の たびに じゅんばんが かわる（ballOrder）
//   まちがえると ストライク 1つ（3つで さんしん → 打席に 立ち直す）。しっぽの 球を 思い切り ふると ホームラン
export const BALL_SWINGS = ['思い切りふる', 'よく見て、当てる', '見送る'];
export const BALL_KINDS = {
  hat: { look: '大ガエルが、帽子のつばを、ちょんとさわった…！', answer: 2, ok: 'ボール！球は、大きく外れた。',
    miss: ['…外れる球を、思い切りふってしまった！空振り！', '…外れる球に、当てにいって、ファウル！'] },
  neck: { look: '大ガエルが、首を、くいっとかしげた…！', answer: 1, ok: 'カッ！曲がる球を、うまく当てた。ファウルで、ねばる！',
    miss: ['…曲がる球を、思い切りふって、空振り！', '', '…曲がった球が、ストライクに入ってきた！見逃し…。'] },
  tail: { look: '大ガエルのしっぽが、ピンと立った…！', answer: 0, ok: '',
    miss: ['', '…速い球に、当てるだけでは、前に飛ばない！ファウル！', '…真っ直ぐの速い球が、ど真ん中に！見逃し…！'] },
};
// その 打席の 球の じゅん（しっぽは 3球目から。どこで 来るか 分からない）
export function ballOrder(rnd = Math.random) {
  const list = ['hat', 'neck', rnd() < 0.5 ? 'hat' : 'neck'];
  for (let i = list.length - 1; i > 0; i--) { const k = Math.floor(rnd() * (i + 1)); [list[i], list[k]] = [list[k], list[i]]; }
  list.splice(2 + Math.floor(rnd() * 2), 0, 'tail');
  return [...list, 'hat', 'tail', 'neck', 'tail', 'tail'];
}
const ballHost = (x) => {
  const pro = jqPro(x, QB);
  const st = stageOf(x, QB);
  if (st === 5) return S(GON, '川原の球場は、今日も子どもたちの声でいっぱいだ。', '魔物チームとも、毎週、試合をしているぞ。\nこの前は、負けちまったけどな！');
  if (st === 4) {
    return [
      ...S(GON, '大ガエルを、おとなしくさせたのか！'),
      ...later(() => {
        const p = at('jq_ball_plate'), b = at('jq_ball_bossmon');
        const mid = (p.x + b.x) / 2;
        const kids = [0, 1, 2].map((i) => [`k${i}`, i % 2 ? 'girl' : 'boy', { x: mid - 1.2, y: p.y - 1.6 + i * 0.8 }]);
        const frogs = [0, 1, 2].map((i) => [`f${i}`, i ? 'mon:c12c_frog' : 'mon:jq_b_frog', { x: mid + 1.2, y: p.y - 1.6 + i * 0.8 }]);
        const all = [...kids, ...frogs];
        return [
          ['bgm', 'festival'], look({ x: mid, y: p.y - 1 }), ...kids.map(([id, sp, q]) => put(id, sp, { x: q.x - 5, y: q.y })), ...frogs.map(([id, sp, q]) => put(id, sp, { x: q.x + 5, y: q.y })), ...all.map(([id, , q]) => fly(id, q, { speed: 3.6 })), W(1600), ...kids.map(([id]) => turn(id, 'right')), ...frogs.map(([id]) => turn(id, 'left')),
          ...N('子どもたちと魔物チームが、向かい合って、ならんだ。'), ...S('みんな', 'ありがとうございましたー！ゲコー！'), ...hop(all.map(([id]) => id), all.map(([, , q]) => q), 2), ...uncast(all), ['look'],
        ];
      }),
      ...S(FROG, 'ゲコ…。おまえたち、強いな。\nこれからは、ずるい魔球じゃなくて、正々堂々と勝負するゲコ。'),
      ...S(GON, 'これは、村のチームが作った、金のリストバンドだ。\n四番打者の、あんたにわたしてくれって。'),
      ...(pro ? S(pro.name, 'くせをよく見て、ここ一番で、思い切りふる。\n野球も、人生も、同じだね。') : []),
      ['takeItem', 'jq_ball_note', 1], ['takeItem', 'jq_ball_ball', 1],
      ...rewardSteps(QB),
      ['bgm', 'resume'],
    ];
  }
  if (st === 3) return S(GON, '大ガエルが、暴れ出した！', 'あいつが、大きくふりかぶったら、大魔球が来るぞ。\nその前に、大きな一撃を与えれば、止められるはずだ！');
  if (st === 2) {
    return [
      ...S(GON, 'ピッチャーのくせが、3つとも分かったな！', 'しっぽ・首・帽子…。\n球を見て、思い切りふるか、よく見て当てるか、見送るか。'),
      ...S(GON, 'それを決めるのは、打つ人だ。\n野球の分かる助っ人でないと、打席には立たせられん。'),
      ...(pro ? S(GON, `${pro.name}、川原のホームベースで、待ってるぞ！`) : need(QB)),
    ];
  }
  if (st === 1) {
    const left = leftOf(x, QB, ['村の南の、監督のノート', '村の外の道', '川原の古い土管の奥']);
    return S(GON, `まだ見ていない所は…${left.join('・')}だ。`, '古い土管は、川原の東のはしにあるぞ。');
  }
  return [
    ...S(GON, 'うーむ、こまった…。', 'おお、旅の人か。わしはゴン。村の子ども野球チームの監督だ。'),
    ...S(GON, '魔物の野球チームが、勝負をいどんできたんだ。\n負けたら、この川原の球場を、取られてしまう。'),
    ...S(GON, '相手のピッチャーは、大ガエル。\nくせのある球を投げてきて、子どもたちは、手も足も出ない…。'),
    ...(pro ? S(GON, `…むむっ！${pro.name}は、${nowJob(pro, QB) ? '野球選手' : '野球が、得意そう'}だな！？\nたのむ、助っ人として、打席に立ってくれ！`) : S(GON, 'だれか、野球の得意な助っ人は、いないかなあ…。')),
    ...takeJob(x, QB, '子ども野球チームの、助っ人になる？', ['助っ人になる', 'またこんど'], [
        ...S(GON, 'よし、決まりだ！', 'まずは、ピッチャーのくせを調べよう。\nわしの古いノートが、そこに置いてある。それから、村の外の道と、川原の古い土管だ。'),
    ], S(GON, 'そうか…。また来てくれよ。')),
  ];
};
const ballNote = (x) => {
  if (!x.flag(F(QB, 'on'))) return N('古いノートだ。', '野球のことが、びっしり書いてある。');
  if (x.flag(F(QB, 'c1'))) return N('監督の古いノートだ。', '「しっぽがピンと立ったら、真っ直ぐの速い球」');
  return [
    ...N('監督の古いノートだ。', '去年の、魔物チームとの試合のことが、書いてある。'),
    ['item', 'jq_ball_note', 1],
    ...N('「大ガエルのくせ…しっぽがピンと立ったら、真っ直ぐの速い球」', '「速い球は、思い切りふらないと、前に飛ばない」'),
    ...clueGot(x, QB, 'c1'),
  ];
};
const ballBirds = (x) => {
  if (x.flag(F(QB, 'c2'))) return null;
  return [
    ...N('かれ谷ハゲタカたちが、ボールをつかんで、道をふさいでいる！'),
    ['bgm', null], ['battle', 'jq_ball_road'], ['bgm', 'resume'],
    ...N('ハゲタカたちは、谷のほうへにげていった。', 'チームの大事なボールを、取り戻した！'),
    ['item', 'jq_ball_ball', 1],
    ...N('ボールのそばに、魔物チームの作戦メモが落ちている。\n「首をかしげたら、曲がる球。よく見て当てられると、困る」'),
    ...clueGot(x, QB, 'c2'),
  ];
};
const ballPipe = entry('jq_ball_pipe', ['川原の、古い大きな土管だ。', '奥から、カキーン、カキーン…と、バットの音がする。']);
const ballWatch = (x) => {
  if (!x.flag(F(QB, 'on'))) return N('魔物たちが、野球の練習をしている。');
  if (x.flag(F(QB, 'c3'))) return null;
  return [
    ...N('かくれて、魔物チームの練習を、そっとのぞいた…。'),
    ...later(() => { const b = at('jq_ball_watch'); return [put('ball', 'mon:jq_baseball', b, { lift: 1, shadow: false }), go('ball', { x: b.x - 6, y: b.y - 2, lift: 2.4 }, { speed: 8 }), ...rm('ball')]; }),
    ...N('大ガエルが、帽子のつばを、ちょんとさわって、投げた。', '…すっぽぬけて、大きく外れた！'),
    ...N('もう一度…帽子をさわる。…また、大きく外れた！'),
    ...S('魔物の捕手', 'ゲコ…。エース、帽子をさわる時は、いつもボールゲコ。\nふってくれたら、もうけものゲコ。'),
    ...N('（帽子をさわったら、外れる球。見送ればいい！）'),
    ...clueGot(x, QB, 'c3'),
  ];
};
const ballPlate = (x) => {
  const st = stageOf(x, QB);
  if (st >= 3) return N('川原の球場の、ホームベースだ。');
  if (st < 2) return N('川原の球場の、ホームベースだ。', x.flag(F(QB, 'on')) ? '（まずは、ピッチャーのくせを調べよう）' : '子どもたちが、砂をならしている。');
  const pro = jqPro(x, QB);
  if (!pro) return [...N('川原の球場の、ホームベースだ。', '魔物チームが、マウンドで待っている…。'), ...need(QB)];
  // 球が とんで くる（kind … 球の しゅるい・hit … 'home' ホームラン・'foul' ファウル・null そのまま）
  const throwBall = (kind, hit) => later(() => {
    const p = at('jq_ball_plate'), b = at('jq_ball_bossmon');
    const path = kind === 'tail' ? [{ x: p.x, y: p.y, lift: 0.6 }] : kind === 'neck' ? [{ x: (p.x + b.x) / 2, y: b.y - 1.1, lift: 0.9 }, { x: p.x, y: p.y, lift: 0.5 }] : [{ x: p.x + 1, y: p.y - 1.4, lift: 1.8 }, { x: p.x - 1.5, y: p.y - 1.6, lift: 1.8 }];
    return [
      put('ball', 'mon:jq_baseball', b, { lift: 1, shadow: false }), ['sfx', 'run'], go('ball', path, { speed: kind === 'tail' ? 13 : 7 }),
      ...(hit === 'home' ? [['flash'], ['sfx', 'blast'], ['shake'], look({ x: b.x, y: b.y - 1 }), go('ball', [{ x: b.x - 1, y: b.y - 3, lift: 4 }, { x: b.x + 5, y: b.y - 8, lift: 8 }], { speed: 9 })]
        : hit === 'foul' ? [['sfx', 'hammer'], go('ball', { x: p.x - 2, y: p.y - 4, lift: 4 }, { speed: 11 })] : [['sfx', 'step']]),
      ...rm('ball'),
    ];
  });
  // くせの 動き（帽子 … ひょいと とぶ・首 … 左右を 向く・しっぽ … ぴんと のび上がって 土けむり）
  const sign = (kind) => later(() => {
    const b = at('jq_ball_bossmon');
    if (kind === 'hat') return hop(['fr'], [b], 1);
    if (kind === 'neck') return ['right', 'left', 'right', 'left'].flatMap((d) => [turn('fr', d), W(170)]);
    return [put('sm', 'mon:jq_smoke', { x: b.x + 0.8, y: b.y }, { shadow: false }), go('fr', { ...b, lift: 0.5 }, { speed: 6, keepDir: true }), W(260), go('fr', { ...b, lift: 0 }, { speed: 6, keepDir: true }), ...rm('sm')];
  });
  const count = (st, ba) => `（さんしんまで、あと${3 - st}つ　ボール ${ba}）`; // ねばった ファウルは 数えない
  // i … 何球目か・st … ストライク・ba … ボール・order … この 打席の 球の じゅん
  const pitch = (order, i, st, ba) => later(() => {
    const kind = order[i], p = BALL_KINDS[kind];
    return [
      ...sign(kind),
      ...N(`${i + 1}球目。${count(st, ba)}\n${p.look}`),
      ['choice', 'どうする？', BALL_SWINGS, BALL_SWINGS.map((_, k) => {
        if (k === p.answer) {
          if (kind === 'tail') return homerun();
          return [...throwBall(kind, kind === 'neck' ? 'foul' : null), ...N(p.ok), ...pitch(order, i + 1, st, ba + (kind === 'hat' ? 1 : 0))];
        }
        const n = st + 1;
        return [...throwBall(kind, k === 1 ? 'foul' : null), ['sfx', 'cancel'], ...N(p.miss[k], `${['ワン', 'ツー', 'スリー'][n - 1]}ストライク！`),
          ...(n < 3 ? pitch(order, i + 1, n, ba) : [
            ...N('さんしん…！'), ...rm('fr', 'me2'), ...unhide('jq_ball_pitcher'),
            ...S(GON, 'どんまい、どんまい！\n大ガエルのくせと、投げる球。ノートとメモを、思い出すんだ！'), ...N('（もう一度、ホームベースを調べると、打席に立てる）'), ['look'], ['bgm', 'resume'],
          ])];
      })],
    ];
  });
  const homerun = () => [
    ...throwBall('tail', 'home'),
    ...N('カキーーン！！', `${pro.name}の打球は、青い空へ、ぐんぐんのびていく…！`),
    ...N('ホームランだ！サヨナラ勝ち！'),
    ...later(() => {
      const q = at('jq_ball_plate'), b = at('jq_ball_bossmon');
      const ks = [['c0', 'boy', { x: q.x - 1.2, y: q.y - 0.8 }], ['c1', 'girl', { x: q.x + 1.2, y: q.y - 0.8 }]];
      return [
        look({ x: q.x + 1, y: q.y - 1 }), ...ks.map(([id, sp, p]) => put(id, sp, { x: p.x - 6, y: p.y })), ...ks.map(([id, , p]) => fly(id, p, { speed: 6 })), W(1100), ...hop(['c0', 'c1'], ks.map(([, , p]) => p), 2), ...S('子どもたち', 'やったー！勝ったー！'), ...uncast(ks),
        ['bgm', null], ...rm('fr'), ...bossCome(QB, 'jq_b_frog', [b, { x: b.x - 0.6, y: b.y, lift: 2.4 }], S(FROG, 'ゲ、ゲコー！そんなの、認めないゲコ！\nこうなったら、力ずくで、球場をいただくゲコ！'), { sfx: 'rumble' }), ...unhide('jq_ball_pitcher'),
      ];
    }),
    ...bossSteps(QB, ballBossTalk),
    ['look'],
  ];
  return [
    ...S(GON, 'さあ、9回のうら。3対3。2アウト、ランナーなし。\nここで打てば、サヨナラだ！'),
    ['bgm', 'festival'],
    ...later(() => { const p = at('jq_ball_plate'), b = at('jq_ball_bossmon'); return [...hide('jq_ball_pitcher'), put('fr', 'mon:jq_b_frog', b, { dir: 'left' }), look({ x: (p.x + b.x) / 2, y: p.y - 1 })]; }),
    ...N(`${pro.name}は、バットを持って、打席に立った！`, 'マウンドの大ガエルが、にやりと笑った…。'),
    ...pitch(ballOrder(), 0, 0, 0),
  ];
};
const ballBossTalk = {
  pre: [],
  win: [...later(() => {
    const b = at('jq_ball_bossmon');
    return [...koBoss(b, 'jq_b_frog', { flip: true }), ...N('大ガエルは、目を回して、マウンドにひっくり返った。', '「…ゲコ。参ったゲコ…」'), ...S(GON, '勝負は、ついたな！'), ...koEnd(), ['look']];
  })],
  lose: [...N('大ガエルは、マウンドの上で、ゲコゲコと笑っている…。'), ...S(GON, '（大きくふりかぶったら、大魔球が来る！\nその前に、大きな一撃で、止めるんだ！）')],
};
const ballPitcher = () => S(FROG, 'ゲコゲコ。おれさまの魔球が、打てるゲコ？\nホームベースに立ってみるゲコ！');
const ballBoss = bossSpot(QB, { name: '大ガエル', again: ['魔物チームの大ガエルが、マウンドの上で、バットを振り回している！'], ...ballBossTalk });
const ballKids = () => S('子ども野球の選手', 'ぼくも、あんなホームランを打ちたい！', 'しっぽ・首・帽子！\nくせを見る練習、毎日してるんだ！');

// ═════════════ 鉄道員: ハーベスタの、実りのトロッコ ═════════════
const QR = JQ_BY_LINE.rail;
const POPPO = QR.who;
const RAT = 'トロッコ線の大ネズミ';
// 分かれ道（0 … 左・1 … 右。answer … 正しい 方。why … まちがえた 時）
export const RAIL_TURNS = ['左へ切り替える', '右へ切り替える'];
export const RAIL_JUNCTIONS = [
  { name: '分かれ道1', answer: 0, ok: 'トロッコは、川ぞいの線へ入った。ガタンゴトン…。',
    why: '…丘の上り坂で、重いトロッコが、止まってしまった。\nずる、ずる…と、下までもどってきた。' },
  { name: '分かれ道2', answer: 0, ok: 'トロッコは、古いトンネルへ入った。ゴーッ…。',
    why: '…川の橋は、工事中だ！\nあわてて、ブレーキ！キキーッ！' },
  { name: '分かれ道3', answer: 1, ok: 'トロッコは、西の線へ入った。…穴をよけて、トンネルを出た！',
    why: '…線路が切れている！非常ブレーキ！キキーーッ！\n…危なかった。' },
];
const railHost = (x) => {
  const pro = jqPro(x, QR);
  const st = stageOf(x, QR);
  if (st === 5) return S(POPPO, 'トロッコは、今日も時間どおりじゃ。', '線路の穴も、大ネズミが埋めてくれた。\nあいつ、今は、線路の見回り係じゃよ。');
  if (st === 4) {
    return [
      ...S(POPPO, '大ネズミを、おとなしくさせたんじゃな！'),
      ...later(() => {
        const c = at('jq_rail_lever', -2);
        const y = c.y + 0.1;
        const folk = [['a', 'woman', { x: c.x - 4, y: y - 1.6 }], ['b', 'boy', { x: c.x - 3, y: y - 1.4 }], ['c', 'farmer', { x: c.x - 2, y: y - 1.6 }]];
        return [
          ['bgm', 'festival'], look({ x: c.x - 3, y: y - 1 }), ...cast(folk), ['sfx', 'train'],
          ...[0, 1, 2].map((i) => put(`t${i}`, 'mon:jq_cart', { x: c.x - 11 - i * 1.8, y })), ...[0, 1, 2].map((i) => fly(`t${i}`, { x: c.x - i * 1.7, y }, { speed: 4.6 })), W(2600),
          ...N('ポッポー！\n麦とかぼちゃを山盛りにつんだトロッコが、次々と着いた！'), ...hop(['a', 'b', 'c'], folk.map(([, , p]) => p), 2), ...S('町の人たち', 'わーい！これで、おなかいっぱい食べられるぞ！'),
          ...uncast(folk), ...rm('t0', 't1', 't2'), ['look'],
        ];
      }),
      ...S(POPPO, '分かれ道を、一つもまちがえずに走るとは。\nあんたは、本物の運転士じゃ。'),
      ...(pro ? S(pro.name, '線路の図を見て、先の道を読む。\n安全に、時間どおりに。それが、鉄道の仕事なんだ。') : []),
      ['takeItem', 'jq_rail_map', 1], ['takeItem', 'jq_rail_grip', 1],
      ...S(POPPO, 'これは、わしが若いころから使ってきた、金の懐中時計じゃ。\n受け取っておくれ。'),
      ...rewardSteps(QR),
      ['bgm', 'resume'],
    ];
  }
  if (st === 3) return S(POPPO, '大ネズミが、線路の下から出てきたんじゃと！？', 'あいつは、地面にもぐるんじゃ。\n地面がふくらんだら、飛び出してくる。身を守るんじゃぞ！');
  if (st === 2) {
    return [
      ...S(POPPO, 'レバーの取っ手も、線路の図も、トンネルのことも、分かったな。'),
      ...S(POPPO, '切り替え台で、分かれ道を切り替えながら、トロッコを走らせるんじゃ。\n線路の図を、よく思い出すんじゃぞ。'),
      ...(pro ? S(POPPO, `${pro.name}なら、任せられる！`) : need(QR)),
    ];
  }
  if (st === 1) {
    const left = leftOf(x, QR, ['止まったトロッコ', '町の西の外の実りの道', 'トロッコ線の古いトンネル']);
    return S(POPPO, `まだ見ていない所は…${left.join('・')}じゃ。`, 'それと、川の橋は、こわれて工事中じゃ。\nトロッコは、通れんぞ。');
  }
  return [
    ...S(POPPO, 'ポッポー…。はあ…。', 'わしは、この町のトロッコ係、ポッポじいじゃ。'),
    ...S(POPPO, '畑から食料庫へ、実りを運ぶトロッコが、止まってしまったんじゃ。\n線路の下を、何かが穴だらけにしてな。'),
    ...S(POPPO, '分かれ道の切り替えも、めちゃくちゃ。\nおまけに、川の橋は、こわれて工事中じゃ…。'),
    ...(pro ? S(POPPO, `…おや、${pro.name}は、${nowJob(pro, QR) ? '鉄道員' : '鉄道に、詳しそう'}じゃな？\n目を見れば分かる。どうか、トロッコを走らせておくれ！`) : S(POPPO, '鉄道に詳しい者が、いてくれたら…。')),
    ...takeJob(x, QR, 'トロッコを走らせるのを、手伝う？', ['手伝う', 'またこんど'], [
        ...S(POPPO, 'ありがたい！', 'まずは、そこの止まったトロッコを見ておくれ。\nそれから、町の西の外の実りの道と、トロッコ線の古いトンネルじゃ。'),
    ], S(POPPO, 'そうか…。気が向いたら、また来ておくれ。')),
  ];
};
const railCart = (x) => {
  const st = stageOf(x, QR);
  if (st >= 4) return N('トロッコだ。', '麦とかぼちゃを、山盛りにつんでいる。');
  if (!x.flag(F(QR, 'on'))) return N('止まったトロッコだ。', '麦とかぼちゃを、山盛りにつんでいる。');
  if (x.flag(F(QR, 'c1'))) return N('止まったトロッコだ。', '運転台に、線路の図がはってある。');
  return [
    ...N('止まったトロッコだ。', '麦とかぼちゃを、山盛りにつんだまま、動かない…。'),
    ...N('運転台に、線路の図がはってある。'),
    ['item', 'jq_rail_map', 1], ['showMon', 'jq_track_0'],
    ...N('「はたけ駅 → 分かれ道1（左：川ぞいの線・右：丘の線）」\n「丘の線は、上り坂。重い荷物は、上れない」'),
    ...N('「川ぞいの線 → 分かれ道2（左：古いトンネル・右：川の橋）」\n「古いトンネル → 分かれ道3（左：東の線・右：西の線）→ 食料庫」'), ['showMon', null],
    ...clueGot(x, QR, 'c1'),
  ];
};
const railRats = (x) => {
  if (x.flag(F(QR, 'c2'))) return null;
  return [
    ...N('チーズネズミたちが、鉄の取っ手を、かじり合っている！'),
    ['bgm', null], ['battle', 'jq_rail_road'], ['bgm', 'resume'],
    ...N('ネズミたちは、畑の中へにげていった。', '切り替え台の、レバーの取っ手を取り戻した！'),
    ['item', 'jq_rail_grip', 1],
    ...clueGot(x, QR, 'c2'),
  ];
};
const railTunnelIn = entry('jq_rail_tunnel_in', ['トロッコ線の、古いトンネルの入り口だ。', '中から、ガリガリ…と、何かをかじる音がする。']);
const railHoles = (x) => {
  if (!x.flag(F(QR, 'on'))) return N('古い線路だ。');
  if (x.flag(F(QR, 'c3'))) return N('穴の開いた線路だ。', '東の線は、穴で切れている。西の線は、通れる。');
  return [
    ...N('トンネルの中で、線路が、東と西の2本に分かれている。'),
    ['shake'], ...later(() => { const h = at('jq_rail_holes'); return [put('r', 'mon:c13a_rat', { x: h.x + 2, y: h.y - 1 }), go('r', { x: h.x + 4, y: h.y + 1 }, { speed: 6 }), ...rm('r')]; }),
    ...N('東の線の下に、大きな穴が開いている！\n線路が、ぶつりと切れている…。'),
    ...N('西の線は…穴をよけて、なんとか通れそうだ。', '穴の周りに、大きなネズミの歯のあとがある…。'),
    ...clueGot(x, QR, 'c3'),
  ];
};
const railLever = (x) => {
  const st = stageOf(x, QR);
  if (st >= 3) return N('分かれ道の切り替え台だ。', 'レバーが、ぴかぴかにみがいてある。');
  if (st < 2) return N('分かれ道の切り替え台だ。', 'レバーの取っ手が、なくなっている…。');
  const pro = jqPro(x, QR);
  if (!pro) return [...N('分かれ道の切り替え台だ。取っ手は、はめた。', '…でも、どの分かれ道を、どう切り替えればいいのか、分からない。'), ...need(QR)];
  // トロッコの 道（切りかえ台の 前の 通りを、西の 畑の ほうから 東の 食料庫へ。3つの 分かれ道）
  const RX = () => { const l = at('jq_rail_lever'); return { y: l.y + 0.1, xs: [l.x - 14, l.x - 10, l.x - 6, l.x - 2], l }; };
  const roll = (i) => later(() => { const { y, xs } = RX(); return [look({ x: xs[i] + 1.5, y }), ['sfx', 'train'], go('tr', { x: xs[i], y }, { speed: 4 })]; });
  const crash = (why, i) => [
    ...later(() => { const { y, xs } = RX(); const p = { x: xs[i] + 1.4, y: y - 0.7 }; return [go('tr', p, { speed: 4 }), put('sm', 'mon:jq_smoke', p, { lift: 0.6, shadow: false })]; }),
    ['shake'], ['sfx', 'cancel'],
    ...N(why),
    ...S(pro.name, '線路の図を、もう一度思い出そう…。'),
    ...N('（トロッコを、はたけ駅にもどして、もう一度）'), ...rm('tr', 'sm'), ...unhide('jq_rail_cart'), ['look'],
  ];
  const run = (i) => {
    if (i >= RAIL_JUNCTIONS.length) {
      return [
        ...later(() => { const { y, xs } = RX(); return [look({ x: xs[3], y }), ['sfx', 'train'], go('tr', { x: xs[3] + 0.6, y }, { speed: 4 }), ['sfx', 'sparkle']]; }),
        ...N('ポッポー！', 'トロッコが、食料庫に着いた！\n町の人たちから、大きな拍手が湧き起こった！'),
        ...later(() => {
          const b = at('jq_rail_bossmon');
          return [['bgm', null], ['shake'], look(b), ...[0, 1, 2].flatMap((i) => [put('sm', 'mon:jq_smoke', { x: b.x + 3 - i * 1.4, y: b.y + 0.4 }, { shadow: false }), ['sfx', 'step'], W(320), ...rm('sm')]), ...N('線路の下の地面が、ぼこぼことふくらんで、近づいてくる！'), ...rm('tr'), ...unhide('jq_rail_cart'),
            ...bossCome(QR, 'jq_b_rat', [b, { x: b.x, y: b.y - 0.3, lift: 2.2 }], S(RAT, 'チューッ！せっかく穴をほって、トロッコを止めたのに！\n実りは、ぜーんぶ、おれさまの物だチュー！'), { sfx: 'rumble' })];
        }),
        ...bossSteps(QR, railBossTalk), ['look'],
      ];
    }
    const j = RAIL_JUNCTIONS[i];
    return [
      ...roll(i),
      ...N(`ガタンゴトン…${j.name}が、近づいてきた！`), ['showMon', `jq_track_${i + 1}`],
      ['choice', `${j.name}の切り替えは？`, RAIL_TURNS, RAIL_TURNS.map((_, k) => [['showMon', null], ...(k === j.answer ? [['sfx', 'click'], ...N(j.ok), ...run(i + 1)] : crash(j.why, i))])],
    ];
  };
  return [
    ...N('分かれ道の切り替え台だ。レバーに、取っ手をはめた。'),
    ...S(pro.name, '前方、ヨシ！\n出発進行！'),
    ...later(() => { const { y, xs } = RX(); return [...hide('jq_rail_cart'), look({ x: xs[0], y }), put('tr', 'mon:jq_cart', { x: xs[0] - 5, y })]; }),
    ['sfx', 'train'],
    ...N('ポッポー！はたけ駅から、トロッコが動き出した！'),
    ...run(0),
  ];
};
const railBossTalk = {
  pre: [],
  win: [...later(() => {
    const b = at('jq_rail_bossmon');
    return [put('b', 'mon:jq_b_rat', b), ...N('大ネズミは、目を回して、線路の上に伸びてしまった。', '「…チュ、チュー…。もう、穴はほらないチュー…」'),
      put('po', 'oldman', { x: b.x - 1.6, y: b.y - 4 }), ['sfx', 'run'], go('po', { x: b.x - 1.4, y: b.y + 0.2 }, { speed: 5 }), ...S(POPPO, 'はあ、はあ…。ようやった！\nこれで、トロッコが走れる！'), ...rm('b', 'po')];
  })],
  lose: [...N('大ネズミは、チューチューと笑いながら、線路の下にもぐっていった…。'), ...S(POPPO, '（地面がふくらんだら、身を守るんじゃ！\nとてもかたいから、守りを通す技がいいぞ！）')],
};
const railBoss = bossSpot(QR, { name: '大ネズミ', again: ['トロッコ線の大ネズミが、線路の上で、チューチューと笑っている！'], ...railBossTalk });
const railKid = () => S('トロッコに乗りたい子ども', '大きくなったら、トロッコの運転士になるんだ！', 'ポッポじいに、指さし確認を習ったよ。\n前方、ヨシ！');

// ═════════════ アイドル: ランプールの、光の歌 ═════════════
const QI = JQ_BY_LINE.idol;
const TOMORI = QI.who;
const SIREN = '光をぬすむかげの歌い手';
// ランプの 色と 音（0 赤・1 青・2 黄・3 緑）。IDOL_ROUNDS … 3回の 歌（だんだん 長く）
export const IDOL_COLORS = ['赤（ド）', '青（ミ）', '黄（ソ）', '緑（高いド）'];
const IDOL_LIGHT = [['赤', 'ド', 'fire', 'r'], ['青', 'ミ', 'splash', 'b'], ['黄', 'ソ', 'thunder', 'y'], ['緑', '高いド', 'wind', 'g']];
// 4つの ランプの 所（ステージの 上。0 赤・1 青・2 黄・3 緑）
const lampAt = (i) => at('jq_idol_stage', -2.4 + i * 1.6, -1.2);
export const IDOL_ROUNDS = [[0, 1, 2], [2, 2, 3, 0], [1, 0, 3, 2, 1]];
const idolHost = (x) => {
  const pro = jqPro(x, QI);
  const st = stageOf(x, QI);
  if (st === 5) return S(TOMORI, '大ランプは、毎晩、光の歌で灯るようになったわ。', '町の子どもたちも、光の歌を覚えたのよ。\nあなたは、ランプールのスターね！');
  if (st === 4) {
    return [
      ...S(TOMORI, '影の歌い手が、いなくなった…！'),
      ...later(() => {
        const s = at('jq_idol_stage'), l = at('jq_idol_lamp');
        const folk = [-2.6, -1.3, 0, 1.3, 2.6].map((dx, i) => [`p${i}`, ['girl', 'boy', 'woman', 'oldman', 'girl'][i], { x: s.x + dx, y: s.y + 2.4 + (i % 2) * 0.6 }]);
        const st = ['r', 'y', 'b', 'g', 'r', 'y'].map((c, i) => [`s${i}`, `mon:jq_light_${c}`, { x: l.x - 5 + i * 2, y: l.y - 0.5 }]);
        return [
          ['bgm', 'festival'], ['night', true], look({ x: s.x, y: s.y - 0.6 }), ...folk.map(([id, sp, p]) => put(id, sp, { x: p.x, y: p.y + 4 }, { dir: 'up' })), ...folk.map(([id, , p]) => fly(id, p, { speed: 4 })), W(1200),
          ...N('大ランプに、光がもどった！\n…そして、町じゅうのランプへ、光が届いていく！'),
          ...st.flatMap(([id, a, p]) => [['sfx', 'item'], put(id, a, l, { lift: 1.2, shadow: false }), fly(id, { ...p, lift: 2.2 }, { speed: 7 }), W(260)]), ...[0, 1, 2, 3].map((i) => put(`l${i}`, `mon:jq_light_${IDOL_LIGHT[i][3]}`, lampAt(i), { lift: 1.6, shadow: false })), ['flash'], ['night', false], ['sfx', 'sparkle'],
          ...S('町の人たち', '♪〜ラララ、光の歌〜♪'), ...hop(folk.map(([id]) => id), folk.map(([, , p]) => p), 3),
          ...N('広場じゅうが、一緒に、光の歌を歌っている！'), ...uncast(folk), ...uncast(st), ...rm('l0', 'l1', 'l2', 'l3'), ['look'],
        ];
      }),
      ...S(TOMORI, '歌は、みんなの心に灯りをともすのね。', 'これは、大ランプの台にしまってあった、金のマイク。\n光の歌を歌った人に、渡すことになっているの。'),
      ...(pro ? S(pro.name, 'ステージは、見てくれる人がいるから、かがやけるんだね。') : []),
      ['takeItem', 'jq_idol_page', 1], ['takeItem', 'jq_idol_light', 1],
      ...rewardSteps(QI),
      ['bgm', 'resume'],
    ];
  }
  if (st === 3) return S(TOMORI, '影の歌い手が、ステージに…！', 'マイクを構えたら、なぐっちゃだめ。歌い返されるわ！\n光が、とてもよくきくはずよ！');
  if (st === 2) {
    return [
      ...S(TOMORI, '楽譜も、ペンライトも、そろったわね！', '光の歌は、ランプが光った順番に、同じ音で歌うの。\nランプは、一度しか光らない。よく見て、覚えてね。'),
      ...S(TOMORI, '歌とおどりの得意な人でないと、大ランプは、応えてくれないの。'),
      ...(pro ? S(TOMORI, `${pro.name}、広場のステージに立って！`) : need(QI)),
    ];
  }
  if (st === 1) {
    const left = leftOf(x, QI, ['広場の大ランプ', '町の西の外の暗い道', '劇場の地下の衣装部屋']);
    return S(TOMORI, `まだ見ていない所は…${left.join('・')}よ。`, '劇場の地下への階段は、町の南西にあるわ。');
  }
  return [
    ...S(TOMORI, 'ああ、どうしましょう…。', 'あら、旅の人？わたしはトモリ。広場の大ランプの、灯り番よ。'),
    ...S(TOMORI, '大ランプは、「光の歌」で灯る、不思議なランプなの。\nでも、ある夜、黒い影が来て、歌の楽譜をうばっていったの。'),
    ...S(TOMORI, 'それから、大ランプは、真っ暗。\n町のランプも、一つずつ、消えていくの…。'),
    ...(pro ? S(TOMORI, `…あなた、${pro.name}！そのキラキラした感じ${nowJob(pro, QI) ? '、アイドルね？' : '…ステージが似合いそう！'}\nお願い、光の歌を歌ってくれない？`) : S(TOMORI, '歌とおどりの得意な人が、いてくれたら…。')),
    ...takeJob(x, QI, '光の歌を、手伝う？', ['手伝う', 'またこんど'], [
        ...S(TOMORI, 'ありがとう！', 'まずは、広場の大ランプを見て。\nそれから、町の西の外の暗い道と、劇場の地下の衣装部屋よ。'),
    ], S(TOMORI, 'そう…。気が向いたら、また来てね。')),
  ];
};
const idolLamp = (x) => {
  const st = stageOf(x, QI);
  if (st >= 4) return N('大ランプだ。', '七色の光が、ゆらゆらゆれている。');
  if (!x.flag(F(QI, 'on'))) return N('大きなランプだ。', 'ガラスの中は、真っ暗だ…。');
  if (x.flag(F(QI, 'c1'))) return N('消えた大ランプだ。', '（光の歌で、灯るらしい）');
  return [
    ...N('消えた大ランプだ。ガラスの中は、真っ暗…。'),
    ...N('ランプの足元に、破れた紙が落ちている。\n光の歌の楽譜の、切れ端だ！'),
    ['item', 'jq_idol_page', 1],
    ...N('「光の歌は、ランプの色の合図に合わせて歌う。\n赤は、ド。青は、ミ…」', '…続きは、破れていて読めない。'),
    ...clueGot(x, QI, 'c1'),
  ];
};
const idolBats = (x) => {
  if (x.flag(F(QI, 'c2'))) return null;
  return [
    ...N('よいやみコウモリたちが、楽譜のページを持って、道をふさいでいる！'),
    ['bgm', null], ['battle', 'jq_idol_road'], ['bgm', 'resume'],
    ...N('コウモリたちは、暗い森へにげていった。', '楽譜の、残りのページを取り戻した！'),
    ...N('「…黄色は、ソ。緑は、高いド」', '（これで、楽譜がそろった！）'),
    ...clueGot(x, QI, 'c2'),
  ];
};
const idolCellarIn = entry('jq_idol_cellar_in', ['劇場の地下への、階段だ。', '下から、古い布のにおいがする。']);
const idolTrunk = (x) => {
  if (!x.flag(F(QI, 'on'))) return N('古い衣装の箱だ。');
  if (x.flag(F(QI, 'c3'))) return N('古い衣装の箱だ。', 'キラキラの衣装が、たくさん入っている。');
  return [
    ...N('古い衣装の箱だ。', 'キラキラの衣装の下に、七色に光るペンライトがある！'),
    ['item', 'jq_idol_light', 1],
    ...N('箱のふたのうらに、メモがはってある。\n「ランプが光った順番を、そのまま歌えば、大ランプは灯る。\nランプは、一度しか光らない」'),
    ...clueGot(x, QI, 'c3'),
  ];
};
const idolStage = (x) => {
  const st = stageOf(x, QI);
  if (st >= 4) return N('広場のステージだ。', 'ペンライトの光で、いっぱいだ。');
  if (st === 3) return N('広場のステージだ。');
  if (st < 2) return N('広場のステージだ。', x.flag(F(QI, 'on')) ? '（まずは、楽譜を集めよう）' : 'だれもいない…。');
  const pro = jqPro(x, QI);
  if (!pro) return [...N('広場のステージだ。', '…でも、大ランプは、だれの歌にも、応えない。'), ...need(QI)];
  const miss = [
    ['sfx', 'cancel'],
    ...rm('l0', 'l1', 'l2', 'l3'), ...N('♪…音が外れた！', 'ランプの光が、ふっと消えてしまった…。'),
    ...S(TOMORI, 'ランプは、一度しか光らないの。\nよく見て、覚えてね。'),
    ...N('（ステージに立つと、最初の歌から、やり直せる）'), ['look'],
    ['bgm', 'resume'],
  ];
  // 1回の 歌（ランプが 光る → 同じ じゅんに 歌う）
  const round = (r) => {
    if (r >= IDOL_ROUNDS.length) {
      return [
        ...[0, 1, 2, 3].flatMap((i) => [put(`l${i}`, `mon:jq_light_${IDOL_LIGHT[i][3]}`, lampAt(i), { lift: 1.6, shadow: false }), ['sfx', IDOL_LIGHT[i][2]], W(160)]), ['flash'], ['sfx', 'sparkle'],
        ...N('♪〜ラララ、光の歌〜♪', '大ランプが、まぶしく光った！'),
        ...later(() => {
          const b = at('jq_idol_bossmon'), l = at('jq_idol_lamp');
          return [['bgm', null], ['night', true], look(b), ...[0, 1, 2, 3].map((i) => fly(`l${i}`, { ...b, lift: 1 }, { speed: 4 })), W(1200), ...rm('l0', 'l1', 'l2', 'l3'), ...N('…と思ったら、ランプの光が、黒い影に、吸い込まれていく！'),
            ...bossCome(QI, 'jq_b_siren', [{ x: l.x, y: l.y, lift: 3 }, { x: b.x - 1, y: b.y - 1, lift: 2 }], S(SIREN, 'その光は、わたしの物…。\nだれにも、渡さない…！'), { speed: 3 }), ['night', false]];
        }),
        ...bossSteps(QI, idolBossTalk), ['look'],
      ];
    }
    const seq = IDOL_ROUNDS[r];
    const sing = (k) => (k >= seq.length
      ? [['sfx', 'item'], ...N(r < IDOL_ROUNDS.length - 1 ? '大ランプが、少し明るくなった！' : '大ランプが、明るく光った！'), ...round(r + 1)]
      : [['choice', `${k + 1}つ目の音は？`, IDOL_COLORS, IDOL_COLORS.map((_, c) => (c === seq[k] ? [put(`l${c}`, `mon:jq_light_${IDOL_LIGHT[c][3]}`, lampAt(c), { lift: 1.6, shadow: false }), ['sfx', IDOL_LIGHT[c][2]], ...sing(k + 1)] : miss))]]);
    return [
      ...N(`${r + 1}曲目。ランプの合図を、よく見て！`),
      // 4つの ランプが、1つずつ 光る（文では 言わない。目と 耳で おぼえる）
      ...[0, 1, 2, 3].map((i) => put(`l${i}`, 'mon:jq_light_0', lampAt(i), { lift: 1.6, shadow: false })), W(500),
      ...seq.flatMap((c) => [put(`l${c}`, `mon:jq_light_${IDOL_LIGHT[c][3]}`, lampAt(c), { lift: 1.6, shadow: false, scale: 1.3 }), ['sfx', IDOL_LIGHT[c][2]], W(620), put(`l${c}`, 'mon:jq_light_0', lampAt(c), { lift: 1.6, shadow: false }), W(260)]),
      ...S(pro.name, `${seq.length}つ、光ったね。\n同じ順番で、歌うよ！`),
      ...sing(0),
    ];
  };
  return [
    ...S(TOMORI, 'さあ、ステージへ！'),
    ...later(() => { const s = at('jq_idol_stage'); return [['bgm', 'festival'], look({ x: s.x, y: s.y - 1.4 })]; }),
    ...N(`${pro.name}は、ペンライトを手に、ステージに立った！`, '町の人たちが、少しずつ集まってきた…。'),
    ...round(0),
  ];
};
const idolBossTalk = {
  pre: [],
  win: [...later(() => { const b = at('jq_idol_bossmon'), l = at('jq_idol_lamp'); return [put('b', 'mon:jq_b_siren', b), ...['r', 'b', 'y', 'g'].flatMap((c, i) => [put(`o${i}`, `mon:jq_light_${c}`, b, { lift: 1, shadow: false }), ['sfx', 'item'], fly(`o${i}`, { ...l, lift: 1.4 }, { speed: 4 }), W(320)]), W(900), ['flash'], ...rm('o0', 'o1', 'o2', 'o3')]; }), ...N('影の歌い手の体から、ぬすんだ光が、あふれ出した！', '光は、大ランプの中へ、帰っていく…。'), ...S(SIREN, '…暖かい…。\nわたしも、本当は、光の中で歌いたかった…。'), ...later(() => { const b = at('jq_idol_bossmon'); return [...rm('b'), put('g', 'mon:lab_glint', b, { lift: 0.5, shadow: false }), go('g', { ...b, lift: 5 }, { speed: 2.4 }), ...rm('g')]; }), ...N('影の歌い手は、小さな光のつぶになって、空へ消えていった。')],
  lose: [...N('影の歌い手は、ステージの上で、静かに歌っている…。'), ...S(TOMORI, '（マイクを構えたら、なぐっちゃだめ！\n光の技や、呪文で戦って！）')],
};
const idolBoss = bossSpot(QI, { name: '影の歌い手', again: ['光をぬすむかげの歌い手が、ステージの上で、黒い歌を歌っている！'], ...idolBossTalk });
const idolFans = () => S('ペンライトをふるファン', '光の歌、もう一回聞きたい！', 'わたしも、ペンライト、買っちゃった！');

// ───────────── だいほんの 一らん ─────────────
export const JQ2_SCRIPTS = {
  jq_pol_host: polHost, jq_pol_window: polWindow, jq_pol_birds: polBirds, jq_pol_well: polWell, jq_pol_den: polDen,
  jq_pol_fp0: polFork(0), jq_pol_fp1: polFork(1), jq_pol_fp2: polFork(2), jq_pol_fp3: polEnd, jq_pol_boss: polBoss,
  jq_pol_window2: () => N('宝石屋の、新しい窓だ。', '青い宝石が、きらりと光っている。'), jq_ball_pitcher: ballPitcher, jq_ball_friend: () => S('魔物チームのカエル', 'ゲコ！今日の試合も、負けないゲコ！'),
  jq_pol_jeweler: polJeweler, jq_pol_kid: polKid,
  jq_kid_host: kidHost, jq_kid_board: kidBoard, jq_kid_crows: kidCrows, jq_kid_base_in: kidBaseIn, jq_kid_base: kidBase,
  jq_kid_s1: kidSpot(0), jq_kid_s2: kidSpot(1), jq_kid_s3: kidSpot(2), jq_kid_boss: kidBoss, jq_kid_friend: kidFriend, jq_kid_kids: kidKids,
  jq_cook_host: cookHost, jq_cook_pot: cookPot, jq_cook_moles: cookMoles, jq_cook_store_in: cookStoreIn, jq_cook_shelf: cookShelf,
  jq_cook_boss: cookBoss, jq_cook_kid: cookKid,
  jq_ball_host: ballHost, jq_ball_note: ballNote, jq_ball_birds: ballBirds, jq_ball_pipe: ballPipe, jq_ball_watch: ballWatch,
  jq_ball_plate: ballPlate, jq_ball_boss: ballBoss, jq_ball_kids: ballKids,
  jq_rail_host: railHost, jq_rail_cart: railCart, jq_rail_rats: railRats, jq_rail_tunnel_in: railTunnelIn, jq_rail_holes: railHoles,
  jq_rail_lever: railLever, jq_rail_boss: railBoss, jq_rail_kid: railKid,
  jq_idol_host: idolHost, jq_idol_lamp: idolLamp, jq_idol_bats: idolBats, jq_idol_cellar_in: idolCellarIn, jq_idol_trunk: idolTrunk,
  jq_idol_stage: idolStage, jq_idol_boss: idolBoss, jq_idol_fans: idolFans,
};
// パーティーの みんなで 見る（戦い・小さな ダンジョンへ 入る・見せ場・ごほうびを もらう 所）
export const JQ2_STORY_SCRIPTS = [
  'jq_pol_host', 'jq_pol_birds', 'jq_pol_well', 'jq_pol_fp0', 'jq_pol_fp1', 'jq_pol_fp2', 'jq_pol_fp3', 'jq_pol_boss',
  'jq_kid_host', 'jq_kid_crows', 'jq_kid_base_in', 'jq_kid_s1', 'jq_kid_s2', 'jq_kid_s3', 'jq_kid_boss',
  'jq_cook_host', 'jq_cook_pot', 'jq_cook_moles', 'jq_cook_store_in', 'jq_cook_boss',
  'jq_ball_host', 'jq_ball_birds', 'jq_ball_pipe', 'jq_ball_plate', 'jq_ball_boss',
  'jq_rail_host', 'jq_rail_rats', 'jq_rail_tunnel_in', 'jq_rail_lever', 'jq_rail_boss',
  'jq_idol_host', 'jq_idol_bats', 'jq_idol_cellar_in', 'jq_idol_stage', 'jq_idol_boss',
];
