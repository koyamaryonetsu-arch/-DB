// より道 2.0「攻めの クエスト」の だいほん（data/sidequests.js で SCRIPTS に まぜる。表と きまりは data/quests-v2.js）
//
// ・出会いの 場面（meetSteps）は world/quests-v2.js が 町に 入った 時に 始める（ここは 場面の 中み だけ）
// ・待って いる 人・しらべる 所・手配書の 板・手配の 魔物との 戦いの だいほん
// ・すすみは リーダーの もの（run.owner。家族で 遊ぶ 時も 今の たのまれごとと 同じ）。ふつうの 品と お金は いっしょに いる みんなに
// ・卵・仲間・魔物を けす 所は 世界の しくみ（QV_HOOKS。world/quests-v2.js が 入れる）
// ・答え（作る 人むけ。家族への 報告には 書かない）: a1 配電盤 … 使う 物を 切ってから 1つずつ 上げる /
//   a2 雪の 竜 … つららの 角と 青い 氷の 目 / a3 お弁当 … ふわふわ 雲の パンケーキ / a4 合い言葉 … 「せーの！」で みんなで / a5 ブランコ … みんなで 順番を 決めて 交代で（第127回 A班）
import { S, N, proOf } from './fq-common.js';
import { ITEMS } from './items.js';
import { MONSTERS } from './monsters.js';
import { colorMon, VARIANT_KINDS } from './variants.js';
import { QV_VEHICLES } from './qv-items.js';
import {
  QV_MEET_BY_ID, QV_WANTED, QV_SNOOZE, QV_TAKEN, qvFlag, qvKey, qvStep, qvBits, setQv, bitCount, racesOf, needJobText, meetText, wantedOpen,
  QV_TIERS, QV_TIER_TOP, tierName, tierClearedOf, tierOpen, tierSkipped, tierLv, TIER_SKIP_LV, wantedEnc, wantedTierReward,
} from './quests-v2.js';

// 世界の しくみ（world/quests-v2.js が 入れる）: egg(run, egg) / wantedWin(run, w) / befriend(run, w) /
//   tierFriend(run, w, t) … 強さの 段の ごほうびの 色ちがいの 仲間（H 係）
export const QV_HOOKS = {};

const A = QV_MEET_BY_ID;
const owner = (run) => run.owner.char;
const stepTo = (q, n) => ['call', (run) => setQv(owner(run), qvKey(q.id), n)];
const bitOn = (q, k) => ['call', (run) => setQv(owner(run), qvKey(q.id, 'b'), qvBits(owner(run), q.id) | k)];
const dirty = ['call', (run) => run.world.markDirty()];

// 受ける（はじめて・やめた あとの つづき どちらも）
export const acceptSteps = (q) => [
  ['flag', qvFlag.met(q.id)], ['flag', qvFlag.on(q.id)],
  ['call', (run) => {
    const c = owner(run);
    if (qvStep(c, q.id) < QV_TAKEN) setQv(c, qvKey(q.id), QV_TAKEN);
    setQv(c, qvKey(q.id, 'z'), 0);
    run.world.markDirty();
  }],
  ['sync'],
];
// あとで（その 人は 町で「！」で 待つ。しばらく 自分からは 来ない）
export const laterSteps = (q) => [
  ['flag', qvFlag.met(q.id)],
  ['call', (run) => { setQv(owner(run), qvKey(q.id, 'z'), QV_SNOOZE); run.world.markDirty(); }],
  ['sync'],
];

// 乗り物を もらう（いっしょに いる みんな。もう 持って いたら そのまま）
function vehicleGift(id) {
  return ['call', (run) => {
    for (const m of run.everyone) {
      const c = m.char;
      if (!Array.isArray(c.vehicles)) c.vehicles = [];
      if (!c.vehicles.includes(id)) c.vehicles.push(id);
    }
    run.batch.push(['sfx', 'key']);
    run.say(`${run.who()}は${QV_VEHICLES[id].name}をもらった！\n（メニューの「乗り物」で、走る時に乗れる）`);
  }];
}
// ごほうび（お金・品・乗り物・卵・しょうごう）。q … QV_MEET か QV_WANTED の 1つ
export function rewardSteps(q) {
  const r = q.reward;
  return [
    ['flag', qvFlag.done(q.id)], ['unflag', qvFlag.on(q.id)],
    ...(r.gold ? [['gold', r.gold]] : []),
    ...(r.items || []).map(([id, n]) => ['item', id, n]),
    ...(r.vehicle ? [vehicleGift(r.vehicle)] : []),
    ...(r.egg ? [['call', (run) => QV_HOOKS.egg?.(run, r.egg)]] : []),
    ['sfx', 'sparkle'],
    ['call', (run) => {
      const c = owner(run);
      for (const k of ['', 'b', 'z']) setQv(c, qvKey(q.id, k), 0);
      run.say(`★ ${c.name}は、称号「${r.title}」を手に入れた！\n（メニューの「クエスト」で見られる）`);
      run.world.markDirty();
    }],
    ['sync'],
  ];
}
export const rewardText = (q) => {
  const r = q.reward;
  return [
    ...(r.items || []).map(([id, n]) => `${ITEMS[id]?.name || id}${n > 1 ? `×${n}` : ''}`),
    ...(r.vehicle ? [`乗り物「${QV_VEHICLES[r.vehicle].name}」`] : []),
    ...(r.egg ? ['めずらしい魔物の卵'] : []),
    `${r.gold}ゴールド`, `称号「${r.title}」`,
  ].join('・');
};

// ───────────── 出会いの 場面（world/quests-v2.js が 町に 入った 時に）─────────────
//   pos … { ax, ay（人が 出る 所）, tx, ty（自分の となり）, face（人の 向き）, me（自分の 向き） }
const MEET_TALK = {
  a1: {
    ask: ['あっ、旅の人！その道具…設備屋さんですよね！？', 'たいへんなんです！\n灯台島の灯台が、急に消えちゃって…。', 'じいちゃんは、灯台の下の機械が止まったんじゃないかって。\n夜の海は、灯台がないと船が帰ってこられないんです！'],
    q: '灯台の機械を、見に行ってくれる？',
    yes: ['ありがとう！\n灯台島は、港の北東の島です。', '発電機と配電盤は、灯台のすぐそばにあります。\nぼくは、ここで待っていますね！'],
    later: ['そうですか…。\nぼく、港の広場で待っていますね。', '（気が向いたら、「！」のミナトに話しかけよう）'],
  },
  a2: {
    ask: ['わあっ！竜だ！\n本物の、竜の仲間だ！', 'ねえねえ、旅の人！\nもうすぐ、里の雪まつりなんだ。', 'みんなで、雪で大きな竜を作るんだけど…\n本物の竜を見たことがなくて。お手本になってくれない？'],
    q: '雪の竜づくりを、手伝う？',
    yes: ['やったー！\nまずは、里の雪を3か所から集めてきて。', 'ふわふわの雪が、里のあちこちにつもってるよ！'],
    later: ['そっかあ…。\nぼく、里の広場で待ってるね！', '（気が向いたら、「！」のユキマルに話しかけよう）'],
  },
  a3: {
    ask: ['ねえ、あなたたち、地上から来た人？', 'あっ、その人、料理人さんでしょ！\nいいにおいがするもん。', '星の子はね、地上の「お弁当」っていうのを食べてみたいの。\n…作ってくれない？'],
    q: '星の子に、お弁当を作る？',
    yes: ['わーい！\n島には、不思議な材料があるんだよ。', '星の木の実と、雲のわたと、光る水。\n3つ集めたら、わたしのところに来てね！'],
    later: ['そっか…。\nまた来てね。わたし、ここにいるよ。', '（気が向いたら、「！」のキラに話しかけよう）'],
  },
  a4: {
    ask: ['こんにちは！\nもしかして、家族で旅をしているの？', '今日はね、都の広場で「家族自慢大会」があるの！', '家族みんなで、力を合わせる出し物をするんだよ。\n旅の家族さんも、出てみない？'],
    q: '家族自慢大会に、出る？',
    yes: ['やったあ！\n広場の司会のおじさんに、話しかけてね！', 'わたしも、おうえんしてるよ！'],
    later: ['そっかあ…。\n大会は、いつでもやってるから、また来てね！', '（気が向いたら、「！」のシズクに話しかけよう）'],
  },
  // 第127回 A班: 第4部 第2章 第4幕（ハーベスタ）
  a5: {
    ask: ['ねえねえ、旅の人！\nあっ、その人、小学生でしょ！', '王様たちが、話し合いをするんだって。\nだから、わたしたちも、子ども会議をするの！', 'でも、みんな、遊びに行っちゃって…。\n町の子を、集めるの、手伝ってくれない？'],
    q: '子ども会議を、手伝う？',
    yes: ['ありがとう！\n町のあちこちに、3人、遊びに行ってるの。', '集まったら、わたしのところに来てね！'],
    later: ['そっかあ…。\nわたし、ここで待ってるね。', '（気が向いたら、「！」のモモに話しかけよう）'],
  },
};
export function meetSteps(q, pos) {
  const T = MEET_TALK[q.id];
  return [
    ['actor', 'qv_meet', { sprite: q.sprite, x: pos.ax, y: pos.ay, dir: pos.face }],
    ['move', 'qv_meet', [[pos.tx, pos.ty]]],
    ['face', 'qv_meet', pos.face],
    ['face', 'me', pos.me],
    ...S(q.who, ...T.ask),
    ['choice', T.q, ['はい', 'あとで'], [
      [...acceptSteps(q), ...S(q.who, ...T.yes)],
      [...laterSteps(q), ...S(q.who, ...T.later)],
    ]],
    ['remove', 'qv_meet'],
    dirty,
  ];
}

// ───────────── 待って いる 人（「！」）─────────────
// talk … { during(x, p, b) … 受けて いる 時 / thanks … おわった あと }
function hostScript(q, talk) {
  return (x) => {
    if (!x.flag(qvFlag.met(q.id))) return null;
    if (x.flag(qvFlag.done(q.id))) return S(q.who, ...talk.thanks);
    if (x.flag(qvFlag.on(q.id))) return talk.during(x, x.quest(qvKey(q.id)) || 0, x.quest(qvKey(q.id, 'b')) || 0);
    const T = MEET_TALK[q.id];
    if ((x.quest(qvKey(q.id)) || 0) >= QV_TAKEN) {
      return [
        ...S(q.who, 'あっ、また来てくれたんだ！', `この前の続き…「${meetText(q, { quests: { [qvKey(q.id)]: x.quest(qvKey(q.id)), [qvKey(q.id, 'b')]: x.quest(qvKey(q.id, 'b')) } })}」から、手伝ってくれる？`),
        ['choice', '続きを手伝う？', ['はい', 'あとで'], [[...acceptSteps(q), ...S(q.who, 'ありがとう！')], [...S(q.who, 'うん、また今度ね！')]]],
      ];
    }
    return [
      ...S(q.who, ...T.ask.slice(1)),
      ['choice', T.q, ['はい', 'あとで'], [[...acceptSteps(q), ...S(q.who, ...T.yes)], [...laterSteps(q), ...S(q.who, T.later[0])]]],
    ];
  };
}

// ───────────── A1. 灯台の明かりをともせ（カモメ港・灯台島）─────────────
const Q1 = A.a1;
const a1Host = hostScript(Q1, {
  thanks: ['灯台は、毎晩明るく光ってるよ！', '船の人たちも、みんな「ありがとう」って言ってた！'],
  during: (x, p) => {
    if (p < 5) return S(Q1.who, p <= 2 ? '灯台島は、港の北東の島です。\n発電機は、灯台のすぐそばにあります。' : p === 3 ? '発電機、こわれてたんですか…？\n設備屋さんなら、きっと直せます！' : 'あとは、配電盤ですね！\n灯台のそばの、灰色の箱です。');
    return [
      ...S(Q1.who, '見て！灯台が、光ってる！', 'これで、夜の船もちゃんと帰ってこられます！\n本当に、ありがとう！', 'これ、じいちゃんが作った、灯台の形の車なんです。\nもらってください！'),
      ...rewardSteps(Q1),
    ];
  },
});
const a1Gen = (x) => {
  if (!x.flag(qvFlag.on(Q1.id))) return N('灯台の、大きな発電機だ。');
  const p = x.quest(qvKey(Q1.id)) || 0;
  if (p <= 2) {
    return [
      ...N('灯台の下の、大きな発電機だ。\n…中から、ガリガリと音がする！'),
      ...N('歯車カブトが、発電機の歯車をかじっていた！'),
      ['battle', 'qv_a1_bug'],
      ...N('歯車カブトたちは、海の方へにげていった。'),
      stepTo(Q1, 3), dirty,
      ...N('発電機のベルトが、伸びてゆるんでいる。\nこれでは、モーターが回っても電気ができない。'),
    ];
  }
  if (p === 3) {
    const pro = proOf(x, Q1);
    if (!pro) return [...N('ベルトがゆるんで、空回りしている。'), ...N(needJobText(Q1))];
    return [
      ...N(`${pro.name}は、ベルトのはり具合を、指でおしてたしかめた。`),
      ...S(pro.name, '伸びたベルトは、新しいのに取り替えよう。', 'はり具合は、指でおして少しへこむくらい。\n…よし、これでいい！'),
      ['sfx', 'hammer'],
      ...N('発電機が、ブウンと回りはじめた！\n（あとは、配電盤だ）'),
      stepTo(Q1, 4), dirty,
    ];
  }
  return N('発電機は、ブウンと元気に回っている。');
};
const a1Panel = (x) => {
  if (!x.flag(qvFlag.on(Q1.id))) return N('灰色の配電盤だ。');
  const p = x.quest(qvKey(Q1.id)) || 0;
  if (p < 4) return N('灯台の配電盤だ。', '発電機が止まっていて、電気が来ていない。\n先に、発電機を調べよう。');
  if (p > 4) return N('配電盤のランプが、緑に光っている。');
  return [
    ...N('配電盤のブレーカーが、下がっている。'),
    ['choice', 'どうやって電気を入れる？', ['全部いっぺんに上げる', '使う物を切ってから、1つずつ上げる', 'たたいてみる'], [
      N('ブレーカーを全部いっぺんに上げると…バチン！', 'また、すぐに下がってしまった。\n（たくさんの物に、いっぺんに電気が流れたみたい）'),
      [
        ...N('灯台のランプのスイッチを切ってから、\nブレーカーを1つずつ上げた。', '最後に、ランプのスイッチを入れると…'),
        ['flash'], ['sfx', 'sparkle'],
        ...N('灯台のてっぺんに、明るい光がともった！'),
        stepTo(Q1, 5), dirty,
        ...N('（カモメ港のミナトに知らせよう）'),
      ],
      N('コンコン…。\n何も起きない。（たたいても、直らないみたい）'),
    ]],
  ];
};

// ───────────── A2. 白雪の里の、雪の竜まつり（白雪の里）─────────────
const Q2 = A.a2;
const SNOW = [
  [1, 'qv_a2_snow1', '里の門のそばに、ふわふわの雪がつもっている。'],
  [2, 'qv_a2_snow2', '大きな木の下に、さらさらの雪がつもっている。'],
  [4, 'qv_a2_snow3', '井戸のうらに、きらきらの雪がつもっている。'],
];
const hasDragon = (x) => racesOf(x.partyChars ? x.partyChars() : []).has('dragon');
const a2Host = hostScript(Q2, {
  thanks: ['雪の竜、まつりで一番になったんだ！', '里のみんなが、竜の仲間にもお礼を言ってたよ！'],
  during: (x, p, b) => {
    if (bitCount(b) < 3) return S(Q2.who, `雪は、あと${3 - bitCount(b)}か所！\n門のそばと、大きな木の下と、井戸のうら！`);
    if (!hasDragon(x)) return S(Q2.who, '雪は集まったけど…\n竜の仲間がいないと、お手本が見られないよ〜。', '（竜の種族の魔物を、パーティーに連れてこよう）');
    return [
      ...S(Q2.who, '雪がそろった！\nさあ、竜の仲間をお手本に、作ろう！', 'ねえ、竜の角と目は、どうしたらいいと思う？\n里の竜の角は、氷みたいに光ってるんだって。'),
      ['choice', '雪の竜の角と目は？', ['つららの角と、青い氷の目', '木の枝の角と、赤い実の目', '角なしの、石の目'], [
        [
          ...N('つららの角をピンと立てて、青い氷の目をはめこんだ。', '竜の仲間が、うれしそうに鳴いた！'),
          ...S(Q2.who, 'できたー！\n本物みたいに、きらきら光ってる！', 'これなら、雪まつりで一番だよ！'),
          ['fade', 'out'], ['wait', 700], ['fade', 'in'],
          ...N('雪まつりで、雪の竜は一番になった！'),
          ...S(Q2.who, 'ありがとう、旅の人！\nこれ、里のほこらで見つけた、不思議な卵なんだ。', '竜の仲間がいる人に、あげたいなって思ってたの！'),
          ...rewardSteps(Q2),
        ],
        S(Q2.who, 'うーん…\nなんだか、竜っぽくないかも。', 'もう一度、考えてみよう！'),
        S(Q2.who, '角がないと、竜に見えないよ〜。', 'もう一度、考えてみよう！'),
      ]],
    ];
  },
});
const a2Snow = ([k, , text]) => (x) => {
  if (!x.flag(qvFlag.on(Q2.id))) return N('ふわふわの雪だ。');
  const b = x.quest(qvKey(Q2.id, 'b')) || 0;
  if (b & k) return N('ここの雪は、もう集めた。');
  return [...N(text), bitOn(Q2, k), dirty, ['sfx', 'item'], ...N(`雪を集めた！（${bitCount(b | k)}/3）`)];
};

// ───────────── A3. 星の子のお弁当（止まり木の島）─────────────
const Q3 = A.a3;
const STAR_ITEMS = [
  [1, 'qv_a3_item1', '星の木に、光る木の実がなっている。\n…あまい、いいにおいだ。', '星の木の実'],
  [2, 'qv_a3_item2', 'ふわふわの、雲のわたが引っかかっている。\nさわると、すぐにとけそうだ。', '雲のわた'],
  [4, 'qv_a3_item3', 'きらきら光る、きれいな水がわいている。', '光る水'],
];
const a3Host = hostScript(Q3, {
  thanks: ['お弁当、とってもおいしかった！', '星の子はね、ふわふわで、あまいのが大好きなんだ。'],
  during: (x, p, b) => {
    if (bitCount(b) < 3) return S(Q3.who, `材料は、あと${3 - bitCount(b)}つ！\n星の木の実と、雲のわたと、光る水だよ。`, 'わたし、ふわふわで、あまいのが大好き！');
    const pro = proOf(x, Q3);
    if (!pro) return [...S(Q3.who, '材料がそろったね！\n…でも、料理人さんは？'), ...N(needJobText(Q3))];
    return [
      ...S(Q3.who, '材料がそろったね！\nどんなお弁当になるのかな？'),
      ['choice', `${pro.name}は、何を作る？`, ['雲のわたのパンケーキと、星の実のジャム', 'からい火山カレー', '光る水だけの、冷たいスープ'], [
        [
          ...N(`${pro.name}は、雲のわたをまぜて、ふわふわのパンケーキをやいた。`, '星の木の実をにつめたジャムを、たっぷりのせて…', '光る水で、温かいお茶もいれた！'),
          ...S(Q3.who, 'ふわっふわ！あまーい！\nこれが、地上のお弁当なんだね！'),
          ...N('島の星の子たちが、次々に集まってきた！'),
          ...S(Q3.who, 'ありがとう、料理人さん！\nこれ、星の子の畑でとれた、不思議な種。みんなで分けてね！'),
          ...rewardSteps(Q3),
        ],
        S(Q3.who, 'か、からい〜！\n星の子は、からいのはにがてだよ〜。', 'もう一度、作ってくれる？'),
        S(Q3.who, 'つめたくて、さっぱり…\nでも、ふわふわじゃないね。', 'もう一度、作ってくれる？'),
      ]],
    ];
  },
});
const a3Item = ([k, , text, name]) => (x) => {
  if (!x.flag(qvFlag.on(Q3.id))) return N(text.split('\n')[0]);
  const b = x.quest(qvKey(Q3.id, 'b')) || 0;
  if (b & k) return N(`${name}は、もう集めた。`);
  return [...N(text), bitOn(Q3, k), dirty, ['sfx', 'item'], ...N(`${name}を手に入れた！（${bitCount(b | k)}/3）`)];
};

// ───────────── A4. 水の都の、家族自まん大会（水の都アクアリア）─────────────
const Q4 = A.a4;
const MC = '大会の司会ナガシマ';
const PAILS = [
  [1, 'qv_a4_pail1', '水おけを運ぶ船頭', '水路の水は、重くてなあ…。'],
  [2, 'qv_a4_pail2', '水おけを運ぶメイド', 'お城の水がめまで、まだ遠いのです…。'],
  [4, 'qv_a4_pail3', '水おけを運ぶ農家の人', '畑の水を、広場まで運ぶんだ。よいしょ…。'],
];
const a4Host = hostScript(Q4, {
  thanks: ['大会、すっごくかっこよかった！', 'わたしも大きくなったら、家族で出たいな！'],
  during: () => S(Q4.who, '広場の司会のおじさんに、話しかけてね！\nがんばって！'),
});
const a4Mc = (x) => {
  if (!x.flag(qvFlag.on(Q4.id))) return x.flag(qvFlag.done(Q4.id)) ? S(MC, '今年の家族自慢大会は、あなたたちが一番でした！') : S(MC, 'ここは、水の都の広場。\n家族自慢大会の、舞台です！');
  const p = x.quest(qvKey(Q4.id)) || 0, b = x.quest(qvKey(Q4.id, 'b')) || 0;
  if (p <= 2) {
    return [
      ...S(MC, 'さあ、家族自慢大会の始まりです！\n旅の家族さん、ようこそ！', 'まずは、自慢のしつもん！'),
      ['choice', 'あなたの家族の、自慢は？', ['みんな、なかよし', 'みんな、元気いっぱい', 'みんな、たよりになる'], [0, 1, 2].map(() => [
        ...S(MC, '素晴らしい！\n会場から、大きな拍手です！'),
      ])],
      ...S(MC, '次の出し物は、「水運び」！', '都のあちこちで、重い水おけを運んでいる人が3人います。\n家族で力を合わせて、広場の水がめまで運んであげてください！'),
      stepTo(Q4, 3), dirty, ['sync'],
    ];
  }
  if (p === 3 && bitCount(b) < 3) return S(MC, `水おけを運ぶ人が、あと${3 - bitCount(b)}人！\n水路のそば・宿屋の前・広場の北ですよ！`);
  if (p === 3) {
    return [...S(MC, '水運び、見事でした！\n水がめが、いっぱいです！', 'いよいよ、最後の出し物です！'), stepTo(Q4, 4), dirty, ...a4Final()];
  }
  return [...S(MC, '最後の出し物です！'), ...a4Final()];
};
function a4Final() {
  return [
    ...S(MC, '最後は、「家族の合い言葉」！\n家族みんなの声が、一つになるかな？'),
    ['choice', '家族の合い言葉は？', ['「せーの！」で、みんなで声を合わせる', '一人ずつ、ばらばらにさけぶ', 'はずかしいので、だまっている'], [
      [
        ...N('「せーの！」\n家族みんなの声が、広場いっぱいにひびいた！'),
        ...S(MC, '素晴らしい！！\n今年の家族自慢大会は、旅の家族さんが一番です！'),
        ['sfx', 'sparkle'],
        ...S(Q4.who, 'すごーい！一番だ！\nおめでとう！'),
        ...S(MC, 'ごほうびは、都の自転車屋が作った、三人乗りの自転車です！'),
        ...rewardSteps(Q4),
      ],
      S(MC, 'おっと、声がばらばら…！\nもう一度、挑戦してみましょう！'),
      S(MC, 'あれれ？\nはずかしがらずに、もう一度！'),
    ]],
  ];
}
const a4Pail = ([k, , who, text]) => (x) => {
  const p = x.quest(qvKey(Q4.id)) || 0;
  if (!x.flag(qvFlag.on(Q4.id)) || p !== 3) return S(who, text);
  const b = x.quest(qvKey(Q4.id, 'b')) || 0;
  if (b & k) return S(who, 'さっきは、ありがとう！\n大会、がんばってね！');
  return [...S(who, text), ...N('重い水おけを、家族で力を合わせて、広場の水がめに運んだ！'), bitOn(Q4, k), dirty, ['sfx', 'item'], ...N(`水を運んだ！（${bitCount(b | k)}/3）`)];
};

// ───────────── A5. ハーベスタの、子ども会議（第127回 A班。第4部 第2章 第4幕）─────────────
//   町の 子ども 3人を 集める → 小学生の 系統の 人と いっしょに「1つの ブランコを どう 使うか」を 決める
const Q5 = A.a5;
const KIDS = [
  [1, 'qv_a5_kid1', 'かくれんぼの子', 'もういいかい？…あれ、会議？\nうん、行く行く！'],
  [2, 'qv_a5_kid2', 'おままごとの子', 'おままごと、おしまい！\n会議って、王様ごっこみたい！'],
  [4, 'qv_a5_kid3', '虫とりの子', '虫、にげちゃった…。\nいいよ、会議に、行くよ！'],
];
const a5Host = hostScript(Q5, {
  thanks: ['ブランコ、毎日、交代で、遊んでるよ！', '王様たちにも、教えてあげたいな！'],
  during: (x, p, b) => {
    if (bitCount(b) < 3) return S(Q5.who, `あと${3 - bitCount(b)}人、集めてきて！\n町のあちこちで、遊んでるはずなの。`);
    const pro = proOf(x, Q5);
    if (!pro) return [...S(Q5.who, 'みんな、集まった！\n…でも、小学生の、お兄さんかお姉さんは？'), ...N(needJobText(Q5))];
    return [
      ...S(Q5.who, 'みんな、そろったね！\nでは、子ども会議を、始めます！', '町の広場の、ブランコは、1つだけ。\nみんな、乗りたくて、けんかになるの。'),
      ['choice', `${pro.name}は、何と言う？`, ['順番を、みんなで決めて、交代で乗る', '一番、力の強い子が、ずっと乗る', 'ブランコを、なくしてしまう'], [
        [
          ...N(`${pro.name}は、みんなで、じゃんけんをして、\n乗る順番を、決めた。`, '10回こいだら、次の子に、交代！'),
          ...S(Q5.who, 'みんなで、順番こ！\nこれなら、けんかに、ならないね！'),
          ...N('子どもたちが、わあっと、拍手をした！'),
          ...S(Q5.who, 'ありがとう、旅の人！\nこれ、町の畑で、見つけた、不思議な種。分けてあげる！'),
          ...rewardSteps(Q5),
        ],
        S(Q5.who, 'えーっ、ずるいよう…。\nそれじゃ、小さい子が、乗れないよ。', 'もう一度、考えてみて！'),
        S(Q5.who, 'なくしたら、だれも、遊べないよ〜。', 'もう一度、考えてみて！'),
      ]],
    ];
  },
});
const a5Kid = ([k, , who, text]) => (x) => {
  if (!x.flag(qvFlag.on(Q5.id))) return S(who, 'いっぱい、遊ぶんだ！');
  const b = x.quest(qvKey(Q5.id, 'b')) || 0;
  if (b & k) return S(who, '会議、楽しみだな！');
  return [...S(who, text), bitOn(Q5, k), dirty, ['sfx', 'item'], ...N(`子どもが、会議に来てくれる！（${bitCount(b | k)}/3）`)];
};

// ───────────── B. 手配書の 板（ルミナの町・しおさいの港）─────────────
// 強さの 段（H 係。docs/plan-job-quests-v2.md の 2）: 受ける 時に 段を えらぶ。まだ えらべない 段は 灰色（choice の 物 { label, right, off }）
//   えらぶ 物ごとの せつめい（右か 下の まど）に その 段の ごほうび
//   st … { cleared（クリアした 数）, skip（飛ばした 段の ビット）, lv（いっしょに 戦う 人の 平均Lv）}
const tierState = (w, x) => {
  const lvs = (x.partyChars?.() || []).filter((c) => c && !c.species && c.level > 0).map((c) => c.level);
  return { cleared: tierClearedOf(x.quest(qvKey(w.id, 'c')), x.flag(qvFlag.done(w.id))), skip: x.quest(qvKey(w.id, 'x')) || 0, lv: lvs.length ? lvs.reduce((a, b) => a + b, 0) / lvs.length : 0 };
};
const beaten = (st, t) => t < st.cleared && !tierSkipped(st.skip, t);
const tierLabelOf = (w, t, st) => ({
  label: `${QV_TIERS[t]}${beaten(st, t) ? '（クリア）' : ''}`, right: `おすすめLv${tierLv(w, t)}`, ...(tierOpen(w, st.cleared, t, st.lv) ? {} : { off: true }),
});
export const tierRewardText = (w, t) => {
  if (!(t > 0)) return rewardText(w);
  const r = wantedTierReward(w, t);
  const color = r.friend ? VARIANT_KINDS[r.friend.color]?.prefix : '';
  return [
    ...(r.items || []).map(([id, n]) => `${ITEMS[id]?.name || id}${n > 1 ? `×${n}` : ''}`),
    ...(r.egg ? ['超レアの魔物の卵'] : []),
    ...(r.friend ? [`${color ? `${color}の` : ''}${MONSTERS[w.base]?.name || '魔物'}（仲間・＋${r.friend.plus}）`] : []),
    `${r.gold}ゴールド`, ...(r.title ? [`称号「${r.title}」`] : []),
  ].join('・');
};
const tierLock = (w, t) => `（「${QV_TIERS[t - 1]}」をクリアするか、平均Lvが${tierLv(w, t - 1) + TIER_SKIP_LV}以上なら、選べる）`;
const tierInfo = (w, t, st) => {
  const lock = tierOpen(w, st.cleared, t, st.lv) ? '' : `\n${tierLock(w, t)}`;
  const got = beaten(st, t) ? `\n（ごほうびは、もうもらった。素材は、倒すたびに落とすことがある）${t === QV_TIER_TOP ? '\n（2回目からは、経験値は「基本」と同じ）' : ''}` : '';
  return `${QV_TIERS[t]}の強さ（おすすめLv${tierLv(w, t)}）\nごほうび：${tierRewardText(w, t)}${got}${lock}`;
};
// 受ける（段を 書く。基本は 書かない）
const takeTier = (w, t) => [
  ['flag', qvFlag.on(w.id)],
  ['call', (run) => setQv(owner(run), qvKey(w.id, 'k'), t)],
  dirty, ['sync'],
  ...N(`手配書を受けた！（強さ：${QV_TIERS[t]}）\n（地図に、最後に見た所のしるしが出る）`),
];
const tierPick = (w, x, st, q) => [
  ['choice', q, [...QV_TIERS.map((_, t) => tierLabelOf(w, t, st)), 'やめておく'],
    [...QV_TIERS.map((_, t) => (tierOpen(w, st.cleared, t, st.lv) ? takeTier(w, t) : N(`「${QV_TIERS[t]}」は、まだ選べない。\n${tierLock(w, t)}`))), []],
    [...QV_TIERS.map((_, t) => tierInfo(w, t, st)), '']],
];
const wantedPaper = (w, x) => {
  const on = x.flag(qvFlag.on(w.id)), done = x.flag(qvFlag.done(w.id)), friend = x.flag(qvFlag.friend(w.id));
  const st = tierState(w, x), cleared = st.cleared;
  const head = N(`手配書「${w.name}」\n最後に見たのは、${w.where}。${w.night ? '\n夜にだけ、姿を見せるらしい。' : ''}`, `強さを選んで、受けられる。\n強いほど、ごほうびがよくなる。（強さをクリアすると、次の強さが選べる）`);
  // まだ わたせて いない 仲間（仲間も 預かり所も いっぱいだった 時）
  const pend = x.quest(qvKey(w.id, 'p')) || 0;
  const give = pend > 0 ? [...N('手配書の係から、預かっていた仲間を受け取れる。'), ['call', (run) => QV_HOOKS.tierFriend?.(run, w, pend)], dirty, ['sync']] : [];
  if (on) {
    const t = x.quest(qvKey(w.id, 'k')) || 0;
    return [...give, ...head, ...N(`今は「${tierName(t)}」の強さで受けている。`), ['choice', 'この手配を、やめる？', ['やめる', '続ける'], [[['unflag', qvFlag.on(w.id)], ['call', (run) => setQv(owner(run), qvKey(w.id, 'k'), 0)], dirty, ['sync'], ...N('手配書を、板にもどした。（また受けると、続きからさがせる）')], []]]];
  }
  if (done) {
    const top = cleared > QV_TIER_TOP;
    return [...give, ...head,
      ...N(top ? `${w.name}は、幻の強さまで、全部倒した！\nでも、また見かけたという、うわさがある。` : `${w.name}は、もうたおした。\n…でも、もっと強いのを見かけたという、うわさがある。${friend ? `\n（${MONSTERS[w.base]?.name || '魔物'}が、仲間になってくれた）` : ''}`),
      ...tierPick(w, x, st, 'どの強さで、探しに行く？')];
  }
  return [...give, ...head, ...tierPick(w, x, st, 'どの強さで、受ける？')];
};
const qvBoard = (x, intro = null) => {
  const flags = new Proxy({}, { get: (t, k) => x.flag(k) });
  const list = QV_WANTED.filter((w) => wantedOpen(flags, w));
  if (!list.length) return [...(intro || []), ...N('手配書の板だ。\n今は、何もはられていない。（お話が進むと、手配書がはられる）')];
  const label = (w) => {
    const cl = tierClearedOf(x.quest(qvKey(w.id, 'c')), x.flag(qvFlag.done(w.id)));
    return `${w.name}${x.flag(qvFlag.on(w.id)) ? '（受けている）' : cl > 0 ? `（${QV_TIERS[cl - 1]}までクリア）` : ''}`;
  };
  return [
    ...(intro || []),
    ...N(`手配書の板だ。\n強い魔物の手配書が、${list.length}まいはられている。`),
    ['choice', 'どの手配書を読む？', [...list.map(label), 'やめる'], [...list.map((w) => wantedPaper(w, x)), []]],
  ];
};

// 手配の 魔物に ふれた（world/quests-v2.js の qvTouch。パーティーの みんなで 戦う）。受けた 段の 戦い
const wantedFight = (w) => (x) => {
  if (!x.flag(qvFlag.on(w.id))) return null;
  const t = x.quest(qvKey(w.id, 'k')) || 0;
  return [
    ...N(t > 0 ? `${w.name}だ！\n${QV_TIERS[t]}の強さの、すさまじい気配がする…！` : `${w.name}だ！\nこちらに気づいて、向かってくる！`),
    ['battle', wantedEnc(w, t)],
    ['call', (run) => QV_HOOKS.wantedWin?.(run, w)],
  ];
};
// たおした あとの ごほうび（その 段を はじめて クリアした 時だけ。t … 段）
export function wantedRewardSteps(w, first, t = 0) {
  const nm = t > 0 ? `${w.name}（${QV_TIERS[t]}）` : w.name;
  if (!first) return [['unflag', qvFlag.on(w.id)], ...N(`${nm}を、もう一度倒した！`), ['sync']];
  if (!(t > 0)) return [...N(`${w.name}を、倒した！\n手配書のごほうびをもらった！`), ...rewardSteps(w), ...N(`次は「${QV_TIERS[1]}」の強さに、挑戦できる！`)];
  return [...N(`${nm}を、倒した！\n「${QV_TIERS[t]}」のごほうびをもらった！`), ...tierRewardSteps(w, t)];
}
// 強さの 段の ごほうび（上級〜幻。品・お金は いっしょに いる みんな・卵は みんなに 1こ・仲間と しょうごうは リーダー）
export function tierRewardSteps(w, t) {
  const r = wantedTierReward(w, t);
  return [
    ['flag', qvFlag.done(w.id)], ['unflag', qvFlag.on(w.id)],
    ...(r.gold ? [['gold', r.gold]] : []),
    ...(r.items || []).map(([id, n]) => ['item', id, n]),
    ...(r.egg ? [['call', (run) => QV_HOOKS.egg?.(run, r.egg)]] : []),
    ...(r.friend ? [['call', (run) => QV_HOOKS.tierFriend?.(run, w, t)]] : []),
    ['sfx', 'sparkle'],
    ...(r.title ? [['call', (run) => run.say(`★ ${owner(run).name}は、称号「${r.title}」を手に入れた！\n（メニューの「クエスト」で見られる）`)]] : []),
    ...(t < QV_TIER_TOP ? N(`次は「${QV_TIERS[t + 1]}」の強さに、挑戦できる！`) : []),
    dirty, ['sync'],
  ];
}
// 仲間に なりたがる（もとの 魔物の めずらしい 色。world/quests-v2.js が かくりつを 引いてから）
export function befriendSteps(w) {
  const name = MONSTERS[w.base]?.name || '魔物';
  return [
    ['showMon', colorMon(w.base, w.color)],
    ['sfx', 'sparkle'],
    ['say', null, `なんと、めずらしい色の${name}が起き上がり\n仲間になりたそうにこちらを見ている！`],
    ['choice', `${name}を仲間にしてあげますか？`, ['はい', 'いいえ'], [
      [['call', (run) => QV_HOOKS.befriend?.(run, w)]],
      [['say', null, `${name}はさびしそうに去っていった…\n（手配書から、また会えるかもしれない）`]],
    ]],
    ['showMon', null],
  ];
}

// ───────────── だいほんの 表 ─────────────
export const QV_SCRIPTS = {
  qv_a1_host: a1Host, qv_a1_gen: a1Gen, qv_a1_panel: a1Panel,
  qv_a2_host: a2Host, ...Object.fromEntries(SNOW.map((s) => [s[1], a2Snow(s)])),
  qv_a3_host: a3Host, ...Object.fromEntries(STAR_ITEMS.map((s) => [s[1], a3Item(s)])),
  qv_a4_host: a4Host, qv_a4_mc: a4Mc, ...Object.fromEntries(PAILS.map((s) => [s[1], a4Pail(s)])),
  qv_a5_host: a5Host, ...Object.fromEntries(KIDS.map((s) => [s[1], a5Kid(s)])),
  qv_board: (x) => qvBoard(x),
  // しおさいの港の 手配書の 係（大陸の 町は 人の 絵だけ）
  qv_board2: (x) => qvBoard(x, S('手配書の係ハリガミ', 'ここには、海の向こうの手配書も、こっちの大陸の手配書も集まるんだ。', 'どれ、見ていくかい？')),
  ...Object.fromEntries(QV_WANTED.map((w) => [`qv_fight_${w.id}`, wantedFight(w)])),
};
// パーティーの みんなで 見る（戦いが ある・家族の 出し物・ごほうびを もらう 所 … 品は いっしょに いる みんなに）
export const QV_STORY_SCRIPTS = ['qv_a1_host', 'qv_a1_gen', 'qv_a2_host', 'qv_a3_host', 'qv_a4_mc', 'qv_a5_host', ...QV_WANTED.map((w) => `qv_fight_${w.id}`)];
export const QV_SPOTS = { snow: SNOW.map((s) => s[1]), star: STAR_ITEMS.map((s) => s[1]), pail: PAILS.map((s) => s[1]), kid: KIDS.map((s) => s[1]) };
