// 第4部 第3章 第1幕「霧の向こう」の おみやげ集め（場面 1。第140回 A班）の だいほん（data/story-c14a.js が まぜる）
// ※ ネタバレ注意（docs/plan-part4.md の 16-1）
// ・今 ある 4つの 国。すきな じゅん・家族で 分かれて 同時に（fn.split … リーダーが そばに いなくても 進む。フラグは リーダー）・1人でも・酒場の 仲間でも
//   水 … みなもと湖の 水くみ番（岩の 管の げっぷ）/ パン … ハーベスタの パン屋（わすれた 焼き方・焼き上がりの 時を 見る）/
//   ランプ … ランプールの ねむれない 子（暗い 所に「何か」が いる）/ 風車 … ウィンデルの 屋根の つむじ（少し 強めの 魔物）と 風車えらび
// ・得意な 人（職業の 系統。マスターした 人も）が いると、その 人が 自分の やり方で その場で とく。
//   いない 時は 町を 回って 3つの 手がかりを 見つける（ちがう やり方で、同じ 所へ 着く）。どちらの 道も 1つは 自分で えらぶ
// ・お願いの とちゅうの しるし（C14A_ASK）は、もらった 時に ぜんぶ 消える
// ・ひとりの 子の 事は、ここでは だれも 知らない
// 答え（作る 人むけ）: 水 … いちばん 高い 所の 栓（空気は 高い 所に たまる）/ パン … こんがり きつね色で 出す / ランプ … ねこが 3びき いた と 話す / 風車 … 小さな 紙の 風車
import { C14A, C14A_GIFT, C14A_GIFT_KEYS, C14A_GIFTS, C14A_GIFT_BATTLE } from '../maps/c14a-flags.js';
import {
  C14A_PLACES, C14A_ASK, C14A_GIFT_NAME, C14A_GIFT_SHORT, C14A_SPRING_WOMAN, C14A_BAKER, C14A_LAMPMAN, C14A_LAMPKID, C14A_MILLER,
} from '../maps/c14a-names.js';
import { askAgain, S, N, lineMember } from './fq-common.js';

// もう一度 えらぶ（えらぶ文に もどる。まちがえても、何度でも）
const Q = C14A_ASK;
const IZ = C14A_SPRING_WOMAN;
const BK = C14A_BAKER;
const LM = C14A_LAMPMAN;
const HO = C14A_LAMPKID;
const ML = C14A_MILLER;

// ───── 得意な 人（職業の 系統の 元）─────
export const GIFT_ROOTS = {
  water: ['setsubiya'], // 設備屋・天才しせつ管理者 など
  bread: ['cook'], // 料理人・パティシエ・シェフ など
  lamp: ['elem_teacher', 'schoolkid', 'okan'], // 小学校の先生・小学生・おかん など
  wind: ['salaryman', 'parttimer'], // 会社員・部長・アルバイト・正社員 など
};
const proFor = (x, k) => lineMember(x.partyChars ? x.partyChars() : [x.c], GIFT_ROOTS[k]);

// ───── 目標（のこりの おみやげ。15とおり）─────
export const GIFT_OBJ_HEAD = '四つの国の、お土産を集めよう';
const leftText = (left) => `${GIFT_OBJ_HEAD}（残り：${left.map((k) => C14A_GIFT_SHORT[k]).join('・')}）`;
const LEFTS = [];
for (let b = 1; b < 16; b++) LEFTS.push(C14A_GIFT_KEYS.filter((_, i) => b & (1 << i)));
export const GIFT_OBJ_ALL = LEFTS.map(leftText);
export const giftsObjective = (has) => leftText(C14A_GIFT_KEYS.filter((k) => !has(C14A_GIFT[k])));
export const GIFT_PROGRESS = LEFTS.map((L) => [(c) => !!c.flags?.[C14A.start] && C14A_GIFT_KEYS.every((k) => L.includes(k) === !c.flags?.[C14A_GIFT[k]]), leftText(L)]);
const T4 = (self, bold, kind, kid) => ({ self, bold, kind, kid });
const TALK = T4('お土産は、どこからでもいい。手分けしても、いいな。', 'パンの国から行こうぜ！　…腹が、へったんだよ！',
  '得意な人がいると、早く終わりますよ。いなくても、大丈夫です。', 'おみやげ、なにが、すきかなあ。');
export const GIFT_TALK = Object.fromEntries(GIFT_OBJ_ALL.map((t) => [t, TALK]));
// 行き先（もう もらった 国には 出さない）
const GIVER = { water: 'c14a_izumi', bread: 'c13a_baker', lamp: 'c14a_hota', wind: 'c13c_tfolk1' };
export const GIFT_GIVER = GIVER;
// お願いを 聞いた あとは、まだ 会って いない 3人（調べて いない 3か所）→ そろったら たのんだ 人（第145回）
const CLUE = { water: 'w', bread: 'b', lamp: 'l' };
const targetOf = (k) => [
  ...(CLUE[k] ? [1, 2, 3].map((i) => ({ npc: `c14a_${CLUE[k]}${i}`, need: C14A_ASK[k][0], unless: C14A_ASK[k][i] })) : []),
  { npc: GIVER[k], unless: C14A_GIFT[k], ...(CLUE[k] ? { away: { from: C14A_ASK[k][0], until: C14A_ASK[k].slice(1) } } : {}) },
];
export const GIFT_TARGETS = Object.fromEntries(LEFTS.map((L) => [leftText(L), L.flatMap((k) => targetOf(k))]));

// ───── もらう（4つ そろうと c14a_gifts。家族が 分かれて いても フラグは リーダー）─────
const giftSteps = (k, objStep) => ['call', async (run) => {
  const fl = run.owner.char.flags;
  if (fl[C14A_GIFT[k]]) return; // 家族が 同時に もらった
  await run.runSteps([['flag', C14A_GIFT[k]], ...Q[k].map((f) => ['unflag', f]), ['sfx', 'key'], ...N(`${C14A_GIFT_NAME[k]}を、もらった！`)]);
  const n = C14A_GIFTS.filter((f) => fl[f]).length;
  if (n >= 4) await run.runSteps([['flag', C14A.gifts], ['sync'], ...N('四つの国の、お土産が、そろった！'), objStep()]);
  else await run.runSteps([['sync'], ...N(`お土産、${['', '一', '二', '三'][n]}つ目！　あと、${['', '三', '二', '一'][n]}つ。`), objStep()]);
}];
const take = (f) => [['flag', f], ['sync']];
const found = (x, k) => Q[k].slice(1).filter((f) => x.flag(f)).length;

// ───── 水の国: みなもとの水（みなもと湖）─────
const waterEnd = (obj) => [
  ['sfx', 'wind'],
  ...N('プシューーーー…。\n長い、長い、げっぷが出た。'),
  ['wait', 500],
  ['sfx', 'splash'],
  ...N('そして、透き通った水が、\nどっと、あふれ出した！'),
];
const valveChoice = (x, who, end) => {
  return askAgain('空気を、どこからぬく？', ['一番、低い所の栓', '一番、高い所の栓', '岩を、思い切りたたく'], [
    { no: [['sfx', 'splash'], ...N('ぴゅーっ！\n…くつだけ、ぬれた。'), ...S(who, '下からじゃ、水が出ちまうね。\n空気は、軽いんだよ。')] },
    end,
    { no: [['sfx', 'hit'], ...N('ごぼぼっ！\n…仕返しの、げっぷが来た。')] },
  ]);
};
const izumi = (obj) => (x) => {
  if (x.flag(C14A_GIFT.water)) return S(IZ, 'ここの水はね、だれの物でもないのさ。\nだから、みんなでくめるんだよ。');
  const pro = proFor(x, 'water');
  const thanks = (name) => [...S(IZ, `たいしたもんだ！\n${name}、あんた、水のお医者さんだね。`), ...S(IZ, 'さあ、くんでいきな。\nこぼしても、いいよ。まだまだ、来るからね。'), giftSteps('water', obj)];
  const intro = x.flag(Q.water[0]) ? [] : [
    ...S(IZ, '王様から、聞いてるよ。\nみなもとの水だね。'),
    ...S(IZ, 'ところがねえ。くみ口が、げっぷばっかりで、\n水が出ないのさ。'),
    ['sfx', 'splash'],
    ...N('岩の管が、「ごぽっ」と、鳴った。\n…あわだけ、出た。'),
    ...take(Q.water[0]),
  ];
  if (pro) {
    return [
      ...intro,
      ...N(`${pro.name}は、岩の管に、耳を当てた。\n目を閉じて、じっと、聞いている。`),
      ...S(pro.name, '…水は、ちゃんと来てる。\n中に、空気がたまって、ふたをしてるんだ。'),
      valveChoice(x, IZ, [...N(`${pro.name}は、一番高い栓を、\nほんの少しだけ、ゆるめた。`), ...waterEnd(obj), ...thanks(pro.name)]),
    ];
  }
  const n = found(x, 'water');
  if (n < 3) {
    return [...intro, ...S(IZ, n ? `栓は、三つあるんだ。\nあと${3 - n}つ、音を聞いてきておくれ。` : '湖の岸に、岩の栓が、三つあるんだ。\n耳を当てて、音を聞いてきておくれ。')];
  }
  return [
    ...S(IZ, 'どうだった？'),
    ...N('西は、しーんとしていた。東では、あわが、\n上へ、上へと、上っていた。'),
    valveChoice(x, IZ, [...N('一番高い栓を、\nほんの少しだけ、ゆるめた。'), ...waterEnd(obj), ...thanks(x.name)]),
  ];
};
const spots = (k, list) => list.map((lines, i) => (x) => {
  const f = Q[k][i + 1];
  if (!x.flag(Q[k][0]) || x.flag(f) || x.flag(C14A_GIFT[k])) return [];
  return [...lines(x), ...take(f), ['sfx', 'item'], ...N(`（手掛かり　${found(x, k) + 1}／3）`)];
});
const waterSpots = spots('water', [
  () => N('西の栓に、耳を当てた。\n…しーん。何も、聞こえない。'),
  () => N('東の栓に、耳を当てた。ぽこ、ぽこ、ぽこ。\nあわが、上へ、上へと、上っていく。'),
  () => N('南の栓を、のぞきこんだ。\nかえると、目が合った。', '「ケロ」\n…おじゃま、しました。'),
]);

// ───── 食べ物の国: 焼きたての大きなパン（ハーベスタ）─────
// 焼き上がりの 時（まだ 白い → ふくらむ → きつね色 → まっ黒）
const bake = (pro, end) => {
  const again = (lines, start) => [...lines, ...S(BK, 'もう一回だ！\nパンは、にげない。'), start];
  const start = ['call', async (run) => {
    const n = (run.bakes = (run.bakes || 0) + 1);
    // 3回 しくじったら、おじさんが 横で 待って くれる（小さい 子でも 終わる）
    const help = n > 3 ? [...N(LOOK[0]), ...S(BK, 'よし、一緒に見よう。\n…まだ。まだ、だぞ。'), ...N(LOOK[1]), ...S(BK, 'ここで、がまん、だ！'), ['wait', 500], stage(2)] : [stage(0)];
    await run.runSteps([['sfx', 'fire'], ...N('かまどに、大きなパンを入れた。'), ...help]);
  }];
  const LOOK = [
    'パンは、まだ白い。\nむすっと、だまっている。',
    'むくむく、ふくらんできた。\nいいにおいが、し始めた。',
    'こんがり、きつね色。\nたたくと、コンコン、いい音がする。',
    '…けむりが、出てきた。',
  ];
  const OUT = [
    [...N('生だった。おじさんは、ひと口食べて、\n「これは、これで」と、言った。')],
    [...N('外は、いい感じ。中は、ねばねば。\nおじさんが、「おしい！」と、さけんだ。')],
    end,
    [...N('真っ黒だ。…炭に、なった。')],
  ];
  const stage = (i) => (i === 3 ? ['call', async (run) => { await run.runSteps(again([...N(LOOK[3]), ...OUT[3]], start)); }]
    : ['choice', LOOK[i], ['出す', 'もう少し、待つ'], [
      i === 2 ? end : [['call', async (run) => { await run.runSteps(again(OUT[i], start)); }]],
      [['wait', 500], ['call', async (run) => { await run.runSteps([...(pro && i === 1 ? S(pro.name, '…今。次に、色が変わった時だ。') : []), stage(i + 1)]); }]],
    ]]);
  return start;
};
const breadEnd = (obj) => [
  ['sfx', 'sparkle'],
  ...N('両手でかかえるほどの、\n大きなパンが、焼けた！'),
  ...S(BK, 'ばあちゃんのパンだ…。\n間違いない。'),
  ...S(BK, '一人で食うには、大きすぎるだろ？'),
  ...S(BK, '…そういうパンなんだよ、これは。'),
  giftSteps('bread', obj),
];
const baker = (open, old, obj) => (x) => {
  if (!open || !x.flag(C14A.start)) return old ? old(x) : [];
  if (x.flag(C14A_GIFT.bread)) return S(BK, 'あれから、毎朝、大きいのも焼いてるよ。\n…となりの人と、半分にするんだとさ。');
  const pro = proFor(x, 'bread');
  const intro = x.flag(Q.bread[0]) ? [] : [
    ...S(BK, '王様から、聞いたよ。\nでっかいパンだろ？'),
    ...S(BK, 'ばあちゃんのころは、焼いてたんだ。\nみんなで分けるための、大きなパン。'),
    ...S(BK, 'でも、焼き方の紙が…ほら。\nネズミに、かじられちまってね。'),
    ...N('「こむぎこを　…　…を　一つまみ\n　最後に　…」穴だらけだ。'),
    ...take(Q.bread[0]),
  ];
  if (pro) {
    return [
      ...intro,
      ...N(`${pro.name}は、紙についた粉を、\nちょん、と、なめてみた。`),
      ...S(pro.name, '…小麦粉は、二種類。塩を一つまみ。\n最後に、はちみつだ。'),
      ...S(BK, 'なめただけで、分かるのか！？\n…よし、焼こう！'),
      bake(pro, breadEnd(obj)),
    ];
  }
  const n = found(x, 'bread');
  if (n < 3) return [...intro, ...S(BK, n ? `あと${3 - n}人、覚えてる人が、いるはずだ。\n町を、回ってみてくれ。` : '町の年寄りなら、味を覚えてるかも。\n三人に、聞いてきてくれないか。')];
  return [...S(BK, '粉は二種類。塩を一つまみ。\n最後に、はちみつ…それだ！　焼こう！'), bake(null, breadEnd(obj))];
};
const breadSpots = spots('bread', [
  () => S('はちみつ好きのおばあさん', '大きなパン？　なつかしいねえ。\nはちみつの、いいにおいがしたよ。', 'ハチに追われながら、食べたもんさ。\nあれは、ねらわれるよ。'),
  () => S('粉ひきのおじいさん', '粉はのう、白いのと、茶色いの。\n半分ずつ、混ぜるんじゃ。', '「仲良く半分」と、\n歌いながら、混ぜとったわい。'),
  () => S('塩売りのおばさん', '塩を、一つまみ。\nおばあちゃんの、口癖があってね。', '「つまみ食いも、一つまみ」\n…わたし、三つまみ、したけどね。'),
]);
const BREAD_BEFORE = ['いい天気だねえ。\nハチも、ごきげんだよ。', '粉まみれの、いい人生じゃった。\n…まだ、続いとるがの。', '塩は、いらんかね。\nなめるだけなら、ただだよ。'];
const breadFolk = (i) => (x) => { const st = breadSpots[i](x); return st.length ? st : S(['はちみつ好きのおばあさん', '粉ひきのおじいさん', '塩売りのおばさん'][i], BREAD_BEFORE[i]); };

// ───── 明かりの国: 消えないランプ（ランプール）─────
const lampEnd = (obj) => [
  ...S(HO, 'このランプ、持っていって。'),
  ...S(HO, '…もっと、こわい子が、\nどこかにいたら、貸してあげて。'),
  giftSteps('lamp', obj),
];
const lampman = (open, old) => (x) => {
  if (!open || !x.flag(C14A.start)) return old ? old(x) : [];
  if (x.flag(C14A_GIFT.lamp)) return S(LM, 'あのランプはな、だれかを思って、\nともすと、消えんのじゃ。', '…油も、足すがの。');
  return S(LM, '消えないランプか。\n女王様から、聞いとるよ。', 'じゃが、今は、貸し出し中でな。\n町の南の、ホタという子が、使っとる。');
};
const hota = (obj) => (x) => {
  if (x.flag(C14A_GIFT.lamp)) return S(HO, '夜はね、星を数えるの。\n十まで数えると、ねちゃうんだ。');
  const pro = proFor(x, 'lamp');
  const intro = x.flag(Q.lamp[0]) ? [] : [
    ...N(`小さな子が、${x.night ? '道のすみで' : '昼間から'}、\nランプを、だきしめている。`),
    ...S(HO, 'このランプは、だめ。\nこれがないと、ねむれないの。'),
    ...S(HO, 'だって、暗い所に、いるんだもん。\n…「何か」が。'),
    ...take(Q.lamp[0]),
  ];
  if (pro) {
    return [
      ...intro,
      ...S(pro.name, '「何か」って、どんな形？\n一緒に、絵にかいてみよう。'),
      ...N(`${HO.slice(-2)}は、紙に、大きな丸をかいた。\n目は、三つ。口は、うんと大きく。`),
      ...S(pro.name, 'よくかけたね。\n…この子の、名前は？'),
      ...N(`${HO.slice(-2)}は、しばらく、考えた。`),
      ['choice', `名前を、一緒に考える？`, ['ポン太', 'モジャ子', 'こわくない太郎'], ['ポン太', 'モジャ子', 'こわくない太郎'].map((nm) => [
        ...S(HO, `…${nm}。`),
        ...N(`${HO.slice(-2)}は、もう一度、絵を見た。`),
        ...S(HO, `${nm}、ちょっと、かわいい。`),
        ...S(HO, '今日から、一緒に、ねる。'),
        ...lampEnd(obj),
      ])],
    ];
  }
  const n = found(x, 'lamp');
  if (n < 3) return [...intro, ...S(HO, n ? `暗い所、あと${3 - n}つ、ある。\n…見てきて、くれる？` : '井戸のうらと、劇場のうらと、灯台の下。\n…見てきて、くれる？')];
  const ask = askAgain(`${HO.slice(-2)}に、何て話す？`, ['「何もいなかったよ」', '「ねこが三びき、いたよ」'], [
    { no: S(HO, 'うそだ。いるもん。\n…ごそごそ、って、いったもん。') },
    [
      ...S(HO, 'ねこ…？'),
      ...S(HO, '子ねこ、ねむってた？\n…じゃあ、まぶしくしたら、だめだね。'),
      ...N(`${HO.slice(-2)}は、自分で、\nランプの明かりを、小さくした。`),
      ...lampEnd(obj),
    ],
  ]);
  return [...S(HO, '…どう、だった？'), ask];
};
const lampSpots = spots('lamp', [
  () => N('井戸のうら。\nごそごそ、ごそごそ…何か、いる！', '子ねこが、三びき。\n重なって、ねむっている。'),
  () => N('劇場のうら。\n大きな影が、こちらを見ている…！', '…ほうきに、ぼうしが、\nかぶせてあるだけだった。'),
  () => N('灯台の下。\nだれかの目が、光った！', '…鏡に、自分が、うつっていた。\nこわい顔を、していた。'),
]);

// ───── 風の国: よく回る風車（ウィンデル）─────
const PINS = ['金ぴかの、大きな風車', '羽が十二枚の風車', '小さな、紙の風車'];
const pinChoice = (end) => askAgain('どれを、もらっていく？', PINS, [
  { no: [['sfx', 'wind'], ...N('ふーっ、と、ふいてみた。…ぎぎ。\n半分だけ回って、止まった。立派すぎて、重い。')] },
  { no: [['sfx', 'wind'], ...N('ふーっ、と、ふいてみた。くるくる…ぴた。\n羽どうしが、けんかしている。')] },
  end,
]);
const miller = (open, old, obj) => (x) => {
  if (!open || !x.flag(C14A.start)) return old ? old(x) : [];
  if (x.flag(C14A_GIFT.wind)) return S(ML, 'つむじのやつらか？　風を分けてやったら、\n羽の回し番を、始めおったわい。');
  const pro = proFor(x, 'wind');
  const end = [
    ['sfx', 'wind'],
    ...N('そっと、息をしただけで、\nくるくる、くるくる。ずっと、回っている。'),
    ...S(ML, '見た目は、一番じみなんだがな。'),
    ...S(ML, '小さい風でも、ちゃんと気がつくんだ。\n…こいつは。'),
    giftSteps('wind', obj),
  ];
  const pick = [
    ...S(ML, 'いやあ、助かった！\nさあ、好きなのを選べ。'),
    ...(pro ? [
      ...S(pro.name, '選ぶ前に、比べてみましょう。\n同じ風で、十回ずつ。'),
      ...N(`${pro.name}は、紙に、数を書いた。\n「金ぴか：三周。十二枚：七周。紙：百周」`),
      ...S(ML, '…百！？\nわしも、知らんかったわ。'),
    ] : []),
    pinChoice(end),
  ];
  if (x.flag(Q.wind[1])) return pick;
  const fight = [
    ...N('屋根の上へ上がった。\nつむじたちが、風を丸めて、かかえこんでいる！'),
    ['battle', C14A_GIFT_BATTLE],
    ['call', async (run) => {
      if (run.lastBattle !== 'win') {
        await run.runSteps([...N('くるくると、目が回って、\n屋根から、滑り落ちてしまった…。'), ...S(ML, '休んで、また来い。\n風は、にげんよ。')]);
        return;
      }
      await run.runSteps([['sfx', 'wind'], ...N('つむじたちが、ぽんっと、風を吐き出した。\n町じゅうの風車が、一斉に、回り出す！'), ...take(Q.wind[1]), ...pick]);
    }],
  ];
  return [
    ...(x.flag(Q.wind[0]) ? S(ML, 'つむじのやつら、まだ屋根の上だ。\n…行ってくれるか？') : [
      ...S(ML, 'よく回る風車？　あるぞ、あるぞ！\n…と、言いたいが。'),
      ...N('ならんだ風車は、どれも、\nぴくりとも、しない。'),
      ...S(ML, '屋根の上に、つむじのいたずら者がいてな。\n風を、ひとりじめ、しとるんだ。'),
      ...take(Q.wind[0]),
    ]),
    ['choice', '屋根の上の、つむじと戦う？', ['行く', 'まだ準備する'], [fight, S(ML, 'おう。わしは、ここにおる。')]],
  ];
};

// ───── ほかの 王（どこへ 行けば いいか）─────
const kingHint = (open, old, k, who, line) => (x) => (open && x.flag(C14A.start) && !x.flag(C14A_GIFT[k]) ? S(who, line) : old ? old(x) : []);

export const GIFT_WRAPPED = ['c13a_baker', 'c13b_lampman', 'c13c_tfolk1', 'c13a_king', 'c13b_queen', 'c13c_king'];
export function giftScripts(open, OLD, objStep) {
  const out = {
    c14a_izumi: izumi(objStep),
    ...Object.fromEntries(waterSpots.map((f, i) => [`c14a_w${i + 1}`, f])),
    c13a_baker: baker(open, OLD.c13a_baker, objStep),
    ...Object.fromEntries([0, 1, 2].map((i) => [`c14a_b${i + 1}`, breadFolk(i)])),
    c13b_lampman: lampman(open, OLD.c13b_lampman),
    c14a_hota: hota(objStep),
    ...Object.fromEntries(lampSpots.map((f, i) => [`c14a_l${i + 1}`, f])),
    c13c_tfolk1: miller(open, OLD.c13c_tfolk1, objStep),
    c13a_king: kingHint(open, OLD.c13a_king, 'bread', 'ハーベスタ王', '大きなパンなら、町のパン屋じゃ！\nわしの分も…いや、何でもない。'),
    c13b_queen: kingHint(open, OLD.c13b_queen, 'lamp', 'ルミエラ女王', '消えないランプは、町のランプ屋に。\n…あら、だれかに、貸しているのだったかしら。'),
    c13c_king: kingHint(open, OLD.c13c_king, 'wind', 'ゼフィル王', '風車番に、会ってみよ。\n…今日は、町の風が、妙に静かじゃがのう。'),
  };
  // お願いの 人: まだ もらって いない 間だけ、いっしょに いる 家族 みんなで 見る（storyIf … world/scripts.js の runScript）。
  //   家族が 分かれて 同時に 進めて よい（split … リーダーが そばに いなくても。フラグは リーダー）。
  //   町の 手がかりは 1人ずつ（同じ 町で 手分けして 集められる。フラグは リーダー）
  for (const k of C14A_GIFT_KEYS) {
    const f = out[GIVER[k]];
    f.split = true;
    f.storyIf = (x) => open && x.flag(C14A.start) && !x.flag(C14A_GIFT[k]);
  }
  return out;
}
export const GIFT_MAPS = C14A_PLACES;
