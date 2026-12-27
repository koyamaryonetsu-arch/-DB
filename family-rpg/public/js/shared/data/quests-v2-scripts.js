// より道 2.0「攻めの クエスト」の だいほん（data/sidequests.js で SCRIPTS に まぜる。表と きまりは data/quests-v2.js）
//
// ・出会いの 場面（meetSteps）は world/quests-v2.js が 町に 入った 時に 始める（ここは 場面の 中み だけ）
// ・待って いる 人・しらべる 所・手配書の 板・手配の 魔物との 戦いの だいほん
// ・すすみは リーダーの もの（run.owner。家族で 遊ぶ 時も 今の たのまれごとと 同じ）。ふつうの 品と お金は いっしょに いる みんなに
// ・卵・仲間・魔物を けす 所は 世界の しくみ（QV_HOOKS。world/quests-v2.js が 入れる）
// ・答え（作る 人むけ。家族への 報告には 書かない）: a1 配電盤 … 使う 物を 切ってから 1つずつ 上げる /
//   a2 雪の 竜 … つららの 角と 青い 氷の 目 / a3 お弁当 … ふわふわ 雲の パンケーキ / a4 合い言葉 … 「せーの！」で みんなで / a5 ブランコ … みんなで 順番を 決めて 交代で（第127回 A班）/
//   a7 お弁当 … 一口ずつ 分ける / a8 幻灯機 … 筒を そうじして 熱い 空気を 外へ 出す（第140回 A班）
import { fightLevel } from '../level-cap.js'; // 家族と 一緒の 時の 今の 強さの レベル
import { askAgain, S, N, proOf } from './fq-common.js';
import { PART5_C15A_OPEN } from '../maps/c15a-flags.js';
import { PART5_C15B_OPEN } from '../maps/c15b-flags.js';
import { PART5_C15C_OPEN } from '../maps/c15c-flags.js';
import { PART5_C16B_OPEN } from '../maps/c16b-flags.js';
import { PART5_C16C_OPEN } from '../maps/c16c-flags.js';
import { TALK_C16B, TALK_C16C, C16_QV_STORY, c16QvScripts } from './quests-c16-scripts.js'; // 第158回: 第2章の より道
import { TALK_C17A, TALK_C17B, C17_QV_STORY, c17QvScripts } from './quests-c17-scripts.js'; // 第159回: 第3章の より道
import { PART5_C17A_OPEN } from '../maps/c17a-flags.js';
import { PART5_C17B_OPEN } from '../maps/c17b-flags.js';
import { TALK_C15C, C15C_QV_STORY, c15cQvScripts } from './quests-c15c-scripts.js'; // 第153回
import { TALK_C15B, C15B_QV_STORY, c15bQvScripts } from './quests-c15b-scripts.js'; // 第151回
import { TALK_C15A, C15A_QV_STORY, c15aQvScripts } from './quests-c15a-scripts.js';
import { ITEMS } from './items.js';
import { MONSTERS } from './monsters.js';
import { colorMon, VARIANT_KINDS } from './variants.js';
import { QV_VEHICLES } from './qv-items.js';
import { SIDE_VEHICLES } from './vehicles-side.js';
import {
  QV_MEET_BY_ID, QV_WANTED, QV_SNOOZE, QV_NEVER, QV_TAKEN, qvFlag, qvKey, qvStep, qvBits, setQv, bitCount, racesOf, needJobText, meetText, wantedOpen,
  QV_TIERS, QV_TIER_TOP, tierName, tierClearedOf, tierOpen, tierSkipped, tierLv, TIER_SKIP_LV, wantedEnc, wantedTierReward, QV_MEET_C14B,
} from './quests-v2.js';

// 第142回 Q: サブクエスト 12この せりふと だいほん
import { QB_TALK, QB_ASK } from './quests-b-talk.js';
import { qbScripts } from './quests-b-scripts.js';
// 第147回 A役: 第4部 第3章 第3幕の より道 2つ
import { QV_MEET_C14C, MEET_TALK_C14C, A11, a11Count, A11_TALK, A11_END, A12_TALK } from './quests-v2-c14c.js';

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

const rideName = (id) => (QV_VEHICLES[id] || SIDE_VEHICLES[id]).name;
// 乗り物を もらう（いっしょに いる みんな。もう 持って いたら そのまま）
function vehicleGift(id, to) {
  return ['call', (run) => {
    for (const m of to === 'away' ? run.owed : run.everyone) {
      const c = m.char;
      if (!Array.isArray(c.vehicles)) c.vehicles = [];
      if (!c.vehicles.includes(id)) c.vehicles.push(id);
    }
    run.batch.push(['sfx', 'key']);
    run.say(`${run.who()}は${rideName(id)}をもらった！\n（メニューの「乗り物」で、走る時に乗れる）`);
  }];
}
// ごほうび（お金・品・乗り物・卵・しょうごう）。q … QV_MEET か QV_WANTED の 1つ・to 'away' … 遊びの 終わりに ちょうど 切れて いた 人にも（world/scripts.js の owed）
export function rewardSteps(q, to) {
  const r = q.reward;
  return [
    ['flag', qvFlag.done(q.id)], ['unflag', qvFlag.on(q.id)],
    ...(r.gold ? [['gold', r.gold, to]] : []),
    ...(r.items || []).map(([id, n]) => ['item', id, n, to]),
    ...(r.vehicle ? [vehicleGift(r.vehicle, to)] : []),
    ...(r.egg ? [['call', (run) => QV_HOOKS.egg?.(run, r.egg, to)]] : []),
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
    ...(r.vehicle ? [`乗り物「${rideName(r.vehicle)}」`] : []),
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
  // 第140回 A班: 第4部 第3章 第1幕
  a6: {
    ask: ['ニャニャ！　いい所に来たニャ！', '食卓の下で、名前入りのお皿を、\n三枚、見つけたニャ。', '五十年も、持ち主を、待ってたのニャ。\n…売ったりは、しないニャ。ほんとニャ。'],
    q: 'お皿の持ち主を、探す？',
    yes: ['青い波のお皿は「ナミ」。\nこれは、水の国の絵ニャ。', '麦の絵のお皿は「ムギ」。\nふちに、歯形が、ついてるニャ。', '最後の一枚は…名前が、二つあるニャ。\n「ヒカリ」と「フウ」。半分ずつニャ！', '急がなくて、いいニャ。\nお皿は、くさらないニャ。'],
    later: ['そうかニャ…。\nニャンジは、ここで、みがいてるニャ。', '（気が向いたら、「！」のニャンジに話しかけよう）'],
  },
  // 第146回 A班: 第4部 第3章 第2幕
  a9: {
    ask: ['おう。いい所に来た。\n…ちっこいのの、たなを、掃除しとったらな。', '忘れ物が、三つ、とってあった。\nくつが片方。麦わら帽子。水がめの、ふた。', '持ち主に、返してやりてえが、\nおらには、だれのか、分からねえ。'],
    q: '忘れ物の持ち主を、探す？',
    yes: ['五十年前の祭りへ行って、\n同じ物を持っている人を、見つけてくれ。', '見つけたら、今のその人に、届けてくれ。\n…急がなくて、いい。五十年、待ったんだ。'],
    later: ['そうか。\nなら、もう少し、磨いとく。', '（気が向いたら、「！」のガリガンに話しかけよう）'],
  },
  a10: {
    ask: ['た、助けてくださーい！\nおなべが、言うことを、聞かないんです！', '四つの国のお客さんのために、大なべを、\n三つ、いっぺんに、火にかけたら…', '…あっ！　あなた、料理人さんですね！\nだしの、においがします！'],
    q: '暴れなべを、静かにさせる？',
    yes: ['ありがとうございます！\nふきこぼれそうななべを、かき混ぜてください！', '準備ができたら、\nもう一度、わたしに声をかけてくださいね。'],
    later: ['うう…。\nわたし、一人で、走ってます…！', '（気が向いたら、「！」のトロミに話しかけよう）'],
  },
  a7: {
    ask: ['うわーん！\nお弁当が、飛んでいっちゃった！', '今日は、楽しみにしてた、遠足なのに。\nお昼の前に、風が、びゅーって。', 'あっ、そこの人、先生でしょ？\nえんぴつの、においがするもん！'],
    q: '飛んだお弁当を、探す？',
    yes: ['ありがとう、先生！\n木の上と、草の中に、飛んでいったよ。', 'もう一つは…\n黒い鳥が、持っていっちゃった！'],
    later: ['おなか、へったよう…。\nぼくたち、ここで待ってるね。', '（気が向いたら、「！」のハヤテに話しかけよう）'],
  },
  a8: {
    ask: ['ああ、また、消えた…！', '今夜は、幻灯会なんじゃ。白い布に、\n絵を、大きく、うつして見せる。', '古い絵が、箱いっぱい、見つかってな。\nじゃが、十分たつと、機械が消えるんじゃ。'],
    q: '幻灯機を、見てみる？',
    yes: ['おお、助かる！\n機械は、すぐ、そこじゃ。', '空気の筒の口と、\n劇場のうらのけむり出しも、見てくれ。'],
    later: ['そうか…。\nわしは、ここで、ふうふう、しとるよ。', '（気が向いたら、「！」のウツシに話しかけよう）'],
  },
};
Object.assign(MEET_TALK, QB_TALK, TALK_C15A, TALK_C15B, TALK_C15C, TALK_C16B, TALK_C16C, TALK_C17A, TALK_C17B);
// 今回は やめておく（自分からは もう 来ない。「！」で 待って いる 人に 話すと いつでも 受けられる）
export const neverSteps = (q) => [
  ['flag', qvFlag.met(q.id)],
  ['call', (run) => { setQv(owner(run), qvKey(q.id, 'z'), QV_NEVER); run.world.markDirty(); }],
  ['sync'],
];
// たずねる（12こは「やる・後で・今回はやめておく」。前の 物は「はい・あとで」）
export const askSteps = (q) => {
  const T = MEET_TALK[q.id];
  if (!T.never) return ['choice', T.q, ['はい', 'あとで'], [[...acceptSteps(q), ...S(q.who, ...T.yes)], [...laterSteps(q), ...S(q.who, ...T.later)]]];
  return ['choice', T.q, QB_ASK, [
    [...acceptSteps(q), ...S(q.who, ...T.yes)],
    [...laterSteps(q), ...S(q.who, ...T.later), ...N(`（気が向いたら、「！」の${q.who}に話しかけよう）`)],
    [...neverSteps(q), ...S(q.who, ...T.never)],
  ]];
};
export function meetSteps(q, pos) {
  const T = MEET_TALK[q.id];
  return [
    // もう 町に いる 人（wait）は、歩いて 来る 間だけ かくす（2人に 見えない ように）
    ...(q.wait ? [['hideNpc', q.npc]] : []),
    ['actor', 'qv_meet', { sprite: q.sprite, x: pos.ax, y: pos.ay, dir: pos.face }],
    ['move', 'qv_meet', [[pos.tx, pos.ty]]],
    ['face', 'qv_meet', pos.face],
    ['face', 'me', pos.me],
    ...S(q.who, ...T.ask),
    askSteps(q),
    ['remove', 'qv_meet'],
    ...(q.wait ? [['hideNpc', q.npc, false]] : []),
    dirty,
  ];
}

// ───────────── 待って いる 人（「！」）─────────────
// talk … { during(x, p, b) … 受けて いる 時 / thanks … おわった あと }
function hostScript(q, talk) {
  return (x) => {
    if (!x.flag(qvFlag.met(q.id)) && !(q.wait && x.flag(q.wait))) return null;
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

// ───────────── A6. お皿の持ち主探し（第140回 A班。第4部 第3章 第1幕）─────────────
//   しるし: 1 … ナミ・2 … ムギ・4 … フウ（3まいめ）・8 … ヒカリの 話を 聞いた。どの じゅんでも よい
const Q6 = A.a6;
const plateDone = (k, b) => [bitOn(Q6, k), dirty, ['sfx', 'item'], ...N(`お皿の持ち主に、会えた！（${bitCount(b | k)}/3）`)];
const a6Host = hostScript(Q6, {
  thanks: ['お皿は、元の席に、もどしたニャ。\nいつ来ても、いいようにニャ。', '…ちょっとだけ、いい事を、したニャ。\nひげが、むずむずするニャ。'],
  during: (x, p, b) => {
    if (bitCount(b) < 3) return S(Q6.who, `あと${3 - bitCount(b)}枚ニャ！`, 'お皿の絵が、目印ニャ。\n波は水の国、麦は食べ物の国ニャ。', ...(b & 8 ? ['フウは、ウィンデルの、\nパン屋の子だったのかニャ。'] : ['名前が二つのお皿は…ヒカリだから、\n明かりの国じゃないかニャ？']));
    return [
      ...S(Q6.who, '三人とも…四人とも、会えたのかニャ！', 'お皿は、返さなくて、いい？\n…元の席に、置いておいて？'),
      ...N('ニャンジは、お皿を三枚、元の席に置いた。\nそして、花を、一輪ずつ、そえた。'),
      ...S(Q6.who, '「また行くから」…。\nいい言葉ニャ。ニャンジも、使うニャ。', 'これは、お礼ニャ！\n大なべのふたで作った、そりニャ！\nぴっかぴかに、してあるニャ。'),
      ...rewardSteps(Q6),
    ];
  },
});
const a6Elder = (k, who, before, story, after) => (x) => {
  if (!x.flag(qvFlag.on(Q6.id))) return S(who, before);
  const b = x.quest(qvKey(Q6.id, 'b')) || 0;
  if (b & k) return S(who, after);
  return story(b);
};
const a6Nami = a6Elder(1, 'ナミばあさん', '編み物をしているのよ。', (b) => [
  ...N('青い波のお皿を、見せた。\n編み針が、ぴたりと、止まった。'),
  ...S('ナミばあさん', 'まあ…この波。\nわたしが、かいたのよ。六つの時に。', '一番はしの席で、となりの子と、\nスープをこぼして、笑ったわ。', '最後の年はね、おなべが、空っぽで。\nわたし、こわくて、走って帰ったの。', 'お皿は、席に、もどしておいて。\n…また行くから。今度は、走らないで。'),
  ...plateDone(1, b),
], '今、小さな席用の、\nざぶとんを、編んでいるの。');
const a6Mugi = a6Elder(2, 'ムギじいさん', 'ひなたは、ええのう。', (b) => [
  ...N('麦の絵のお皿を、見せた。'),
  ...S('ムギじいさん', '…この歯形！\nわしじゃ！　わしが、かじった！', '待ちきれんでのう。\nごちそうの前に、お皿を、な。わっはっは！', '毎年、うちの麦を、荷車いっぱい、\n持って行った。…あの年だけは、空の荷車じゃ。', 'それが、ずうっと、心残りでな。\n次があるなら、荷車、二台で行くぞ。'),
  ...plateDone(2, b),
], '荷車を、直しとるんじゃ。\n…二台な。');
const a6Hikari = (x) => {
  const who = 'ヒカリばあさん';
  if (!x.flag(qvFlag.on(Q6.id))) return S(who, '窓から、町を見るのが、好きなの。');
  const b = x.quest(qvKey(Q6.id, 'b')) || 0;
  if (b & 4) return S(who, 'さっき、上着を後ろ前に着た人が、\n走ってきたの。…ふふ、変わらないわね。');
  if (b & 8) return S(who, 'フウちゃん、わたしのこと、\n覚えているかしら…。');
  return [
    ...N('名前が二つの、お皿を見せた。'),
    ...S(who, 'まあ！　半分このお皿！', 'お皿は、二枚あるのにね。\nフウちゃんと、一枚を、半分ずつ使ったの。', '国どうしが、口をきかなくなって。\n…それきり、五十年。', 'ウィンデルの、パン屋の子だったわ。\n元気で、いるかしら。'),
    bitOn(Q6, 8), dirty, ...N('（フウは、ウィンデルにいるらしい）'),
  ];
};
const a6Fuu = a6Elder(4, 'フウじいさん', 'パンは、もう焼かんよ。\n…一枚余分に焼くくせが、直らんでな。', (b) => (b & 8 ? [
  ...N('名前が二つのお皿を見せて、\nヒカリの話をした。'),
  ...S('フウじいさん', '…ヒカリちゃんが？', 'おれはな、毎日、皿を、一枚、\n余分に出すんだ。変だろ。', '会いに行く。\nひざは痛いが、今から行く！'),
  ...N('フウじいさんは、上着を後ろ前に着て、\n走っていった。'),
  ...plateDone(4, b),
] : S('フウじいさん', 'その皿は…！\nいや。まず、ヒカリちゃんに、見せてくれ。', 'ランプールの、窓辺の家の子だ。\n…もう、おばあちゃんか。はは。')), '忘れ物を、取りにもどったんだ。\n…パンを、一つな。半分こする分だ。');
const a6Pair = () => [...S('ヒカリばあさん', 'お皿は一枚で、足りるのよ。\nわたしたち。'), ...S('フウじいさん', '話は、一枚じゃ、足りんけどな。\n五十年分、あるんだ。')];

// ───────────── A7. ウィンデルの、飛んだお弁当（第140回 A班。小学校の先生の 系統）─────────────
//   お弁当を 3つ 取りもどす（1つは カラスと 戦う）→ 子どもは 4人・お弁当は 3つ。先生が どう するか
const Q7 = A.a7;
const boxGot = (k, b) => [bitOn(Q7, k), dirty, ['sfx', 'item'], ...N(`お弁当を、取り返した！（${bitCount(b | k)}/3）`)];
const a7Host = hostScript(Q7, {
  thanks: ['今日のお弁当も、ふたで、分けっこ！\n先生、からあげと、いちご、こうかんしよ！'],
  during: (x, p, b) => {
    if (bitCount(b) < 3) return S(Q7.who, `お弁当、あと${3 - bitCount(b)}つ！\n木の上と、草の中と、黒い鳥だよ。`);
    const pro = proOf(x, Q7);
    if (!pro) return [...S(Q7.who, 'お弁当、もどってきた！\n…でも、数が、合わないんだ。先生なら、分かる？'), ...N(needJobText(Q7))];
    const ask = askAgain(`${pro.name}先生は、何と言う？`, ['「みんなで、一口ずつ、分けてあげよう」', '「じゃんけんで、負けた子は、がまん」', '「先生のお昼を、あげるよ」'], [
      [
        ...N('三人が、お弁当のふたに、一口ずつ、分けた。\nおにぎり。卵焼き。からあげ。いちご。'),
        ...S('ユウ', '…ぼくのお昼、一番、ごうかだ！'),
        ...S(Q7.who, 'ずるい！　ぼくも、ふたで食べる！'),
        ...N('結局、四人とも、ふたを出して、\nぐるぐる、分けっこが、始まった。'),
        ...S(pro.name, 'こぼさないようにね。\n…先生にも、一口？　ありがとう。'),
        ...S(Q7.who, 'ありがとう、先生！\nこれ、みんなで見つけた、不思議な種！'),
        ...rewardSteps(Q7),
      ],
      { no: [...S('ユウ', '…うん。ぼく、がまん、する。'), ...N('おなかが、ぐうう、と鳴った。\n三人の、はしが、止まった。')] },
      { no: [...S(Q7.who, '先生の、お昼は？'), ...N('四人が、心配そうに、こちらを見ている。\n…それでは、のどを、通らないらしい。')] },
    ]);
    return [
      ...N('木の下に、子どもが四人。\nお弁当は、三つ。'),
      ...S('ユウ', 'ぼくのは…カラスが、食べちゃった。\n…いいよ。おなか、すいてないから。'),
      ...N('ユウのおなかが、\nはっきりと、鳴った。'),
      ask,
    ];
  },
});
const a7Box = (k, before, steps) => (x) => {
  if (!x.flag(qvFlag.on(Q7.id))) return before ? N(before) : null;
  const b = x.quest(qvKey(Q7.id, 'b')) || 0;
  if (b & k) return N('もう、取り返した。\n…ごはんつぶが、一つ、落ちている。');
  return steps(b);
};
const a7Box1 = a7Box(1, '', (b) => [...N('木の枝に、お弁当の包み。\nゆさゆさ…ゆさゆさ…ぽとん。'), ...N('おにぎりが、六つ。\n一つだけ、三角じゃなくて、ねこの形だ。'), ...boxGot(1, b)]);
const a7Box2 = a7Box(2, '', (b) => [...N('草の中に、サンドイッチの箱。\n先に、ちょうが、お昼にしていた。'), ...S('ちょう', '……。'), ...N('ちょうは、だまって、\nゆずってくれた。'), ...boxGot(2, b)]);
const a7Box3 = a7Box(4, '', (b) => [
  ...N('カラスが、お弁当を、つかんでいる！\n「カー！（まだ、いちごしか、食べてない！）」'),
  ['battle', 'qv_a7_crow'],
  ['call', async (run) => {
    if (run.lastBattle !== 'win') return run.runSteps(N('カラスに、おでこを、つつかれた…。\n休んでから、もう一度！'));
    await run.runSteps([...N('カラスは、お弁当を置いて、\nきらきらの石を、一つ、残していった。'), ...N('…いちご代、らしい。'), ...boxGot(4, b)]);
  }],
]);

// ───────────── A9. 忘れ物は、五十年前（第146回 A班。第4部 第3章 第2幕）─────────────
//   しるし: 8・16・32 … 50年前の 祭りで 持ち主を 見つけた（ナミ・ムギ・水の国の子）/ 1・2・4 … 今の その 人に 届けた
//   行き来は 空の 台の 時の砂時計。50年前の 人と 今の 王の 台本を つつむ（a9Wrap … data/story.js の さいごで）
const Q9 = QV_MEET_C14B[0];
const A9 = [
  { found: 8, k: 1, what: '小さなくつ' }, { found: 16, k: 2, what: '麦わら帽子' }, { found: 32, k: 4, what: '水がめのふた' },
];
const a9Bits = (x) => (x.flag(qvFlag.on(Q9.id)) ? x.quest(qvKey(Q9.id, 'b')) || 0 : -1);
const a9Host = hostScript(Q9, {
  thanks: ['下に来たのは、五十年ぶりだ。\n…いすが、小せえな。', '帳面にな、続きを、書いてきた。\n「スープ、まだか」', '皿が空なのは、いやなもんだ。\n早く、山盛りに、してやってくれ。'],
  during: (x, p, b) => {
    const left = A9.filter((q) => !(b & q.k));
    if (left.length) return S(Q9.who, `残りは、${left.map((q) => q.what).join('と、')}だ。`, ...left.slice(0, 1).map((q) => (b & q.found ? '持ち主は、見つけたんだな。\n今は、どこに、いるかねえ。' : '五十年前の祭りで、同じ物を、\n身に付けた人を、探してくれ。')));
    return [
      ...S(Q9.who, 'そうか。\n三人とも、いたか。', '…忘れ物ってのはな。\nもどって来る、わけになる。', 'あいつ、分かっとって、\nとっといたのかもしれねえな。'),
      ...S(Q9.who, 'よし、礼だ。おらの、さじをやる。\n二本あるから、気にするな。'),
      ...N('大きな、大きな、おさじ。\n…座ったら、うかんだ。'),
      ...rewardSteps(Q9),
    ];
  },
});
const a9Found = (i, who, lines, note) => [...S(who, ...lines), ...N(note), bitOn(Q9, A9[i].found), dirty, ['sfx', 'item']];
const a9Give = (i, steps) => { const q = A9[i]; return (b) => [...steps, bitOn(Q9, q.k), dirty, ['sfx', 'item'], ...N(`${q.what}を、届けた！（${bitCount(b | q.k)}/3）`)]; };
const a9Old = (i, who, before, give, after) => (x) => {
  const b = a9Bits(x), q = A9[i];
  if (b < 0) return S(who, before);
  if (b & q.k) return S(who, after);
  if (!(b & q.found)) return S(who, before);
  return give(b);
};
const a9Nami = a9Old(0, 'ナミばあさん', '編み物をしているのよ。\n…小さな、靴下。だれのかしらね。', a9Give(0, [
  ...N('小さなくつを、見せた。'),
  ...S('ナミばあさん', '…まあ。'),
  ...N('ナミばあさんは、たなの上から、箱を下ろした。\n中に、小さなくつが、片方。'),
  ...N('二つを、並べる。\n五十年ぶりに、一足に、なった。'),
  ...S('ナミばあさん', 'あの日ね、片方だけ、はいて帰ったの。\n足は、平気だったのよ。', '平気じゃ、なかったのは…\nさよならを、言わなかったこと。'),
]), '今度行く時は、\nひもを、二回、結んでいくわ。');
const a9Mugi = a9Old(1, 'ムギじいさん', '荷車を、直しとるんじゃ。\n…父ちゃんの、荷車をな。', a9Give(1, [
  ...N('麦わら帽子を、見せた。'),
  ...S('ムギじいさん', '父ちゃんの、ぼうしじゃ！\nわしが、借りて…そのまんまじゃった。'),
  ...N('ムギじいさんは、ぼうしを、かぶった。\n…ぴったりだった。'),
  ...S('ムギじいさん', '大きい、大きい、ぼうしじゃと、\n思っとったがのう。', '…父ちゃんの年を、\nいつの間にか、追いこしとったわい。'),
]), '次の祭りには、これをかぶって、\n荷車を、引いていくぞ。');
const a9King = a9Give(2, [
  ...N('水がめの、ふたを、見せた。'),
  ...S('ミズハ王', 'む。それは…\n…それは、わしの、かんむりじゃ。'),
  ...N('ミズハ王は、金のかんむりを、そっと外した。\nそして、ふたを、頭に、乗せた。'),
  ...S('ミズハ王', 'うむ。…これじゃ、これじゃ。', 'あの日、水がめを、一緒に運んでくれた人がな。\n「はなさないで」と、言うたら、', '…本当に、最後まで、\nはなさなかったのじゃ。'),
  ['wait', 700],
  ...N('ミズハ王は、こちらを、じっと見た。\nそして、何も言わずに、にっこりした。'),
]);
// 50年前の 人・今の 王の 台本を つつむ（受けて いる 間だけ）
export function wrapA9(SCRIPTS) {
  const wrap = (id, f) => {
    const old = SCRIPTS[id];
    if (!old || old.a9) return;
    const g = (x) => { const b = a9Bits(x); return (b >= 0 && f(b, x)) || old(x); };
    Object.assign(g, old, { a9: true });
    SCRIPTS[id] = g;
  };
  const past = (i, who, lines, note) => (b) => (b & A9[i].found ? null : a9Found(i, who, lines, note));
  wrap('c14b_f_u2', past(0, 'ナミ', ['このくつ？　おばあちゃんが、\n編んでくれたの！', 'ひもがね、すぐ、ほどけるの。'], '片方だけのくつと、同じ編み目だ！\n（今のナミは、水の都にいるはずだ）'));
  wrap('c14b_f_o0', past(1, 'ムギ', ['このぼうし、父ちゃんの！\n大きいだろ。前が、見えない！'], '忘れ物のぼうしと、同じ、赤いリボンだ！\n（今のムギは、ハーベスタにいるはずだ）'));
  wrap('c14b_kid_water', (b, x) => (b & 32 ? null : [...S('水の国の子', 'む？　この水がめの、ふたか。\nこれは、わしの、かんむりなのじゃ！', 'おおきくなったら、もっと、\nぴかぴかのを、かぶるのじゃ。'), ...N('…忘れ物のふたと、同じ波の絵だ。\n（この子は、今…もしかして？）'), bitOn(Q9, 32), dirty, ['sfx', 'item']]));
  wrap('c12c_king', (b) => (b & 32 && !(b & 4) ? a9King(b) : null));
}

// ───────────── A10. ハーベスタの、暴れなべ（第146回 A班。料理人の 系統）─────────────
//   3つの 大なべが つぎつぎに ふきこぼれそうに なる。走って 行って かき混ぜる（遊びは world/qv-scenes-c14b.js の a10）
const Q10 = QV_MEET_C14B[1];
const a10Host = hostScript(Q10, {
  thanks: ['おなべ、すっかり、いい子になりました！', '「かき混ぜる時は、ほめながら」。\n教わったとおりです！'],
  during: (x) => {
    const pro = proOf(x, Q10);
    if (!pro) return [...S(Q10.who, 'ふ、ふきこぼれるー！\n…わたし一人じゃ、無理ですー！'), ...N(needJobText(Q10))];
    return [
      ...S(Q10.who, '準備は、いいですか？\nふたが、カタカタいったら、合図です！'),
      ['choice', 'おなべを、火にかける？', ['始める', 'まだ'], [[['call', (run) => QV_HOOKS.scene?.(run, 'a10', 'start')]], S(Q10.who, '火は、待ってくれませんよう…！')]],
    ];
  },
});
export const a10End = (pro) => [
  ['sfx', 'sparkle'],
  ...N('三つのおなべが、\nことこと、ことこと、おとなしくなった。'),
  ...S(Q10.who, 'す、すごい…！\nおなべが、歌ってるみたいです！'),
  ...S(pro || '通りがかりの料理人', '強い火で、急がせるから、おこるんだ。\n弱い火で、待ってあげればいい。'),
  ...S(Q10.who, '待って、あげる…。\n…わたし、ふたを開けて、見すぎでした。'),
  ...N('町じゅうの人が、おわんを持って、ならんだ。\n「おかわりは、順番ですよー！」'),
  ...S(Q10.who, 'ありがとうございました！\nこれ、お店のたなで、見つけた種です！'),
];

// ───────────── A11. 返しに来ました（第147回 A役。四つの 国・すきな じゅん・家族で 分かれて）─────────────
Object.assign(MEET_TALK, MEET_TALK_C14C);
const Q11 = QV_MEET_C14C[0];
const a11Bits = (x) => (x.flag(qvFlag.on(Q11.id)) ? x.quest(qvKey(Q11.id, 'b')) || 0 : -1);
const a11Say = (e, l) => l.map(([w, t]) => ['say', [null, e.short, e.who, 'スピカ'][w], t]);
const a11Host = hostScript(Q11, {
  thanks: A11_END.thanks,
  during: (x, p, b) => {
    const left = A11.filter((e) => !(b & e.k));
    if (left.length) return S(Q11.who, `まだ戸口にいるのは、\n${left.map((e) => e.town).join('、')}の人だよ。`);
    return [...S(Q11.who, ...A11_END.done), ...rewardSteps(Q11)];
  },
});
// 悪者に 話す: 戸口 → となりを 歩く（いっしょに 歩いて 行く）→ 返す
const a11Door = (e) => (x) => {
  const b = a11Bits(x), D = A11_TALK[e.k];
  if (b < 0) return [];
  if (b & e.k) return a11Say(e, [D.meet.findLast(([w]) => w === 1)]);
  const [ax, ay] = e.at, [tx, ty] = e.to, sp = 2.6, stop = tx + 1.7;
  return [
    ...a11Say(e, D.door),
    ['choice', D.walk, ['となりを歩く', 'また今度'], [[
      ['hideNpc', e.id],
      ['actor', 'a11', { sprite: e.art, x: ax + 0.5, y: ay + 0.5, dir: 'left' }],
      ['move', 'a11', [[ax - 1.2, ay + 0.5]], { speed: sp }],
      ...N('一歩。…止まった。'),
      ['call', async (run) => { const c = run.init, y = ay + 1.5; if (run.init.map === e.map) run.world.placeSession(c, e.map, ax - 0.7, y, 'left', true); }],
      ...N('となりに、立ってあげた。'),
      ['move', 'a11', [[stop, ty + 0.5]], { speed: sp, nowait: true }],
      ['ride', [[ax - 0.7, ay + 1.5], [stop + 0.4, ty + 1.5]], sp], ['sync'],
      ['call', async (run) => { if (run.init.map === e.map) run.world.placeSession(run.init, e.map, stop + 0.4, ty + 1.5, 'left', true); }],
      ...a11Say(e, D.meet),
      bitOn(Q11, e.k), dirty, ['sfx', 'item'], ['remove', 'a11'], ['hideNpc', e.id, false],
      ['call', async (run) => { const n = a11Count(qvBits(owner(run), Q11.id)); await run.runSteps(N(`${e.short}のとなりを歩いた！（${n}/4）`)); }],
    ], a11Say(e, [[1, '…だろうな。\nもう少し、ここで考える。']])]],
  ];
};
const a11To = (e) => (x) => { const b = a11Bits(x); return S(e.who, b > 0 && b & e.k ? A11_TALK[e.k].after : '…さっきから、だれか、そこにいるんだよ。\n何か、用なのかねえ。'); };

// ───────────── A12. ころころ、どんぐり大行進（第147回 A役。小学生の 系統）─────────────
const Q12 = QV_MEET_C14C[1];
const a12Host = hostScript(Q12, {
  thanks: A12_TALK.thanks,
  // 転がって いる 間に また 話しかけたら、短い 1まど だけ（「始める／まだ」を くり返さない）
  during: (x) => (proOf(x, Q12) ? [['call', (run) => run.runSteps(QV_HOOKS.playing?.(run, 'a12') ? S(Q12.who, '転がってきたら、走っていって、つかまえて！') : [
    ...S(Q12.who, ...A12_TALK.ready),
    ['choice', 'どんぐりを、受け止める？', ['始める', 'まだ'], [[['call', (r) => QV_HOOKS.scene?.(r, 'a12', 'start')]], S(Q12.who, ...A12_TALK.no)]],
  ])]] : [...S(Q12.who, ...A12_TALK.wait), ...N(needJobText(Q12))]),
});
export const a12End = (pro) => [
  ['sfx', 'sparkle'],
  ...S(Q12.who, ...A12_TALK.end),
  ...S(pro || '通りがかりの小学生', A12_TALK.kid),
  ...S(Q12.who, ...A12_TALK.bury, ...A12_TALK.gift),
];

// ───────────── A8. ランプールの、消える幻灯会（第140回 A班。設備屋の 系統）─────────────
//   幻灯機（熱い）・空気の 筒の 口（風が 出ない）・けむり出し（コウモリの 巣。戦い）→ 設備屋が 直す → 夜の 幻灯会
const Q8 = A.a8;
// 白い 布（うつす 人の うしろ。on … 絵が うつって いる）
const screen = (on) => ['actor', 'a8screen', { sprite: on ? 'c14ax_screen' : 'c14ax_screen0', x: Q8.spot[0] + 0.5, y: Q8.spot[1] - 0.6, dir: 'down', shadow: false }];
const spotGot = (k, b) => [bitOn(Q8, k), dirty, ['sfx', 'item'], ...N(`調べた！（${bitCount(b | k)}/3）`)];
const a8Host = hostScript(Q8, {
  thanks: ['あれから、一度も、消えんぞ。\n昨日は、三回も、アンコールじゃ！', '…あの村の絵、また見たいと、\n年寄りたちが、言うんじゃよ。'],
  during: (x, p, b) => {
    if (bitCount(b) < 3) return S(Q8.who, '幻灯機と、空気の筒の口と、\n劇場のうらのけむり出し。あちこち、すまんのう。');
    const pro = proOf(x, Q8);
    if (!pro) return [...S(Q8.who, '熱くて、風が出ておらん…？\nうーむ。機械に強い人が、いたらのう。'), ...N(needJobText(Q8))];
    const ask = askAgain(`${pro.name}は、どう直す？`, ['ランプの火を、うんと小さくする', '筒を掃除して、熱い空気を、外へ出す', '横で、うちわで、あおぎ続ける'], [
      { no: [...N('熱くない！\n…でも、絵が、ちっとも見えない。'), ...S(Q8.who, '真っ黒な、幻灯会じゃ…。')] },
      [
        ...N(`${pro.name}は、筒のほこりを、ごっそり出した。\nつぎ目を、しっかり、しめ直す。`),
        ...S(pro.name, '熱い空気の、出口がなかったんです。\n機械は、自分を守って、消えていたんだ。'),
        ...S(Q8.who, 'なんと。\nこわれていたんじゃ、なかったのか…。'),
        ...N('筒の口から、ぶわっと、風が出た。\n…成功だ！'),
        ['fade', 'out'], ['night', true], ['wait', 600], screen(0), ['fade', 'in'],
        ...N('その夜。広場に、町じゅうの人が集まった。\n白い布に、ぽっと、明かりがともる。'),
        ['sfx', 'sparkle'], screen(1),
        ...N('長い、長い食卓。四つの国の服の人たちが、\n口を大きく開けて、笑っている。'),
        ...S('町の人', '…あれ、うちの、ばあちゃんだ。'),
        ...S('町の人', 'となりのは、風の国の人じゃないか？\n肩なんか、組んで。'),
        ...N('絵は、毎年一枚ずつ。どの年も、同じ食卓。\nどの年も、みんな、同じスープを飲んでいる。'),
        screen(0),
        ...N('そして、最後の一枚は…\n何も、かかれていない、白い紙だった。'),
        ...S(Q8.who, 'この年の絵だけ、ないんじゃ。\n…かく人が、かきたく、なかったのかのう。'),
        ['wait', 600],
        ...N('それでも、町の人は、\n長いこと、手をたたいていた。'),
        ['fade', 'out'], ['night', false], ['remove', 'a8screen'], ['fade', 'in'],
        ...S(Q8.who, 'ありがとうよ。\nこれは、幻灯会からの、お礼じゃ！'),
        ...rewardSteps(Q8),
      ],
      { no: [...N('ぱたぱた。ぱたぱたぱた…。\n十分後。機械より先に、腕が、止まった。')] },
    ]);
    return [...S(Q8.who, 'どうじゃった？'), ...N('機械は、熱い。筒からは、風が出ない。\nけむり出しは、ふさがっていた。'), ask];
  },
});
const a8Spot = (k, steps) => (x) => {
  if (!x.flag(qvFlag.on(Q8.id))) return null;
  const b = x.quest(qvKey(Q8.id, 'b')) || 0;
  return b & k ? N('ここは、もう、調べた。') : steps(b);
};
const a8Spot1 = a8Spot(1, (b) => [...N('幻灯機に、手を近づけた。\n…あちっ！　目玉焼きが、焼けそうだ。'), ...N('中の、小さな部品が、\n熱くなると、火を消すらしい。'), ...spotGot(1, b)]);
const a8Spot2 = a8Spot(2, (b) => [...N('空気の筒の口に、手を、かざした。\n…風が、少しも、出ていない。'), ...spotGot(2, b)]);
const a8Spot3 = a8Spot(4, (b) => [
  ...N('けむり出しを、のぞきこんだ。\n…目が、六つ、こっちを見た！'),
  ['battle', 'qv_a8_bat'],
  ['call', async (run) => {
    if (run.lastBattle !== 'win') return run.runSteps(N('すすだらけに、なってしまった…。\n休んでから、もう一度！'));
    await run.runSteps([...N('コウモリたちは、あくびを一つ。\nまくらを持って、引っ越していった。'), ...N('巣のあとに、わらと、ほこりが、\nぎっしり、つまっている。'), ...spotGot(4, b)]);
  }],
]);

// ───────────── B. 手配書の 板（ルミナの町・しおさいの港）─────────────
// 強さの 段（H 係。docs/plan-job-quests-v2.md の 2）: 受ける 時に 段を えらぶ。まだ えらべない 段は 灰色（choice の 物 { label, right, off }）
//   えらぶ 物ごとの せつめい（右か 下の まど）に その 段の ごほうび
//   st … { cleared（クリアした 数）, skip（飛ばした 段の ビット）, lv（いっしょに 戦う 人の 平均Lv）}
const tierState = (w, x) => {
  const lvs = (x.partyChars?.() || []).filter((c) => c && !c.species && c.level > 0).map(fightLevel);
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
  // 第140回 A班
  qv_a6_host: a6Host, qv_a6_nami: a6Nami, qv_a6_mugi: a6Mugi, qv_a6_hikari: a6Hikari, qv_a6_fuu: a6Fuu, qv_a6_pair: a6Pair,
  qv_a7_host: a7Host, qv_a7_box1: a7Box1, qv_a7_box2: a7Box2, qv_a7_box3: a7Box3,
  qv_a9_host: a9Host, qv_a9_nami: a9Nami, qv_a9_mugi: a9Mugi, qv_a10_host: a10Host,
  // 第147回 A役
  qv_a11_host: a11Host, qv_a12_host: a12Host, ...Object.fromEntries(A11.flatMap((e) => [[e.id, a11Door(e)], [`${e.id}_to`, a11To(e)]])),
  qv_a8_host: a8Host, qv_a8_spot1: a8Spot1, qv_a8_spot2: a8Spot2, qv_a8_spot3: a8Spot3,
  ...(PART5_C16B_OPEN || PART5_C16C_OPEN ? c16QvScripts({ hostScript, hooks: QV_HOOKS, openB: PART5_C16B_OPEN, openC: PART5_C16C_OPEN }) : {}), // 第158回
  ...(PART5_C17A_OPEN || PART5_C17B_OPEN ? c17QvScripts({ hostScript, hooks: QV_HOOKS, openA: PART5_C17A_OPEN, openB: PART5_C17B_OPEN }) : {}), // 第159回
  ...(PART5_C15C_OPEN ? c15cQvScripts({ hostScript, hooks: QV_HOOKS }) : {}), // 第153回
  ...(PART5_C15B_OPEN ? c15bQvScripts({ hostScript, hooks: QV_HOOKS }) : {}), // 第151回 第2幕（quests-c15b-scripts.js）
  ...(PART5_C15A_OPEN ? c15aQvScripts({ hostScript, rewardSteps, bitOn, dirty }) : {}), // 第150回 第5部（quests-c15a-scripts.js）
  ...qbScripts({ QV_HOOKS, askSteps, acceptSteps, talk: MEET_TALK }),
  qv_board: (x) => qvBoard(x),
  // しおさいの港の 手配書の 係（大陸の 町は 人の 絵だけ）
  qv_board2: (x) => qvBoard(x, S('手配書の係ハリガミ', 'ここには、海の向こうの手配書も、こっちの大陸の手配書も集まるんだ。', 'どれ、見ていくかい？')),
  ...Object.fromEntries(QV_WANTED.map((w) => [`qv_fight_${w.id}`, wantedFight(w)])),
};
// パーティーの みんなで 見る（戦いが ある・家族の 出し物・ごほうびを もらう 所 … 品は いっしょに いる みんなに）
export const QV_STORY_SCRIPTS = [...(PART5_C16B_OPEN || PART5_C16C_OPEN ? C16_QV_STORY : []), ...(PART5_C17A_OPEN || PART5_C17B_OPEN ? C17_QV_STORY : []), 'qv_a1_host', 'qv_a1_gen', 'qv_a2_host', 'qv_a3_host', 'qv_a4_mc', 'qv_a5_host', 'qv_a6_host', 'qv_a7_host', 'qv_a7_box3', 'qv_a8_host', 'qv_a8_spot3', 'qv_a9_host', 'qv_a10_host', 'qv_a11_host', 'qv_a12_host', ...(PART5_C15A_OPEN ? C15A_QV_STORY : []), ...(PART5_C15B_OPEN ? C15B_QV_STORY : []), ...(PART5_C15C_OPEN ? C15C_QV_STORY : []), ...QV_WANTED.map((w) => `qv_fight_${w.id}`)];
export const QV_SPOTS = { snow: SNOW.map((s) => s[1]), star: STAR_ITEMS.map((s) => s[1]), pail: PAILS.map((s) => s[1]), kid: KIDS.map((s) => s[1]) };
