// 職業クエスト 2.0（docs/plan-job-quests-v2.md の 1）の 3回目の 4こ（J3）の だいほん（data/job-quests-scripts.js の JQ_SCRIPTS に まぜる）
// 表は data/job-quests.js・人と 物と 小さな ダンジョンは maps/job-quests3.js・どうぐは data/jq-kit.js
//
// ・どれも ① 出会い → ② 調べる 3か所 → ③ 見せ場 → ④ ボス → ⑤ 結末。見せ場の 遊び方は J1・J2 の 9つと ちがう:
//   遊び人 … ものまね（ジョーカーの 動きを 鏡のように まねる。右と 左が 反対）/
//   ゲーマー … 光のパネル（ボタンを おすと となりの ランプも かわる。決まった 回数で 全部 つける）/
//   おかん … 仕事を 配る（4人の 得意と 苦手を 聞いて、4つの 仕事を 1人ずつ 配る）/
//   気象予報士 … 数えて 読む（風車の 回る 数と 雨の しずくを 数えて、早見表で 天気を 決める → 凧あげの 時間）
// ・答え（作る 人むけ。家族への 報告には 書かない）:
//   遊び人 … 左手・右足・頭の上で たたく・左を 向く・右手で 左の 耳 / ゲーマー … ステージ1: 1と4・ステージ2: 1と2と3 /
//   おかん … 屋根 リク・料理 ウメ・洗たく ガン・子守り ナミ / 気象予報士 … 朝 雨・昼 嵐・夕方 強い風 → 夕方
import { S, N } from './fq-common.js?v=979fc85421d7';
import { JQ_BY_LINE, jqPro } from './job-quests.js?v=979fc85421d7';
import { F, stageOf, need, dirty, clueGot, rewardSteps, entry, bossSteps, bossSpot } from './jq-kit.js?v=979fc85421d7';

// まだ 見て いない 所（たのむ 人の ことば）
const leftOf = (x, q, names) => q.clues.map((c, i) => (!x.flag(F(q, c.k)) ? names[i] : null)).filter(Boolean);
// 受ける かを 聞く（たのむ 人の 最初の 話の おわり）
const askTake = (q, who, ask, yes, no) => [
  ['choice', ask, ['手伝う', 'またこんど'], [
    [['flag', F(q, 'on')], ['sync'], dirty, ...S(who, ...yes)],
    S(who, no),
  ]],
];
// その場で 次の 段を 作る（選んだ あとに 作る ので、えらぶ たびに 大きく ならない）
const later = (fn) => [['call', (run) => run.runSteps(fn())]];

// ═════════════ 遊び人: カモメ港の、ジョーカーのいたずら ═════════════
const QJ = JQ_BY_LINE.jester;
const RULE = QJ.who;
const JOKER = 'いたずらジョーカー';
// ジョーカーの 動き（answer … 鏡のように まねした 動き。why … まちがえた 時の 一言）
export const JEST_MOVES = [
  { look: 'ジョーカーが、右手を高く上げた！', opts: ['右手を上げる', '左手を上げる', '両手を上げる'], answer: 1,
    why: 'ブッブー！鏡なら、右と左が反対だよ〜。' },
  { look: 'ジョーカーが、左足で、ぴょんととんだ！', opts: ['左足で飛ぶ', '右足で飛ぶ', '両足で飛ぶ'], answer: 1,
    why: 'ブッブー！左足でとんだら、鏡の中では右足だよ〜。' },
  { look: 'ジョーカーが、両手を頭の上で、ぱちんとたたいた！', opts: ['右手でおなかをたたく', '両手を頭の上でたたく', '左手で頭をかく'], answer: 1,
    why: 'ブッブー！両手でたたいたら、鏡の中でも両手だよ〜。' },
  { look: 'ジョーカーが、右を向いて、パチッとウインクした！', opts: ['右を向いてウインク', '上を向いてウインク', '左を向いてウインク'], answer: 2,
    why: 'ブッブー！右を向いたら、鏡の中では左を向くんだよ〜。' },
  { look: 'ジョーカーが、左手で、右の耳をつまんだ！', opts: ['左手で右の耳をつまむ', '右手で左の耳をつまむ', '右手で右の耳をつまむ'], answer: 1,
    why: 'ブッブー！手も耳も、両方とも反対だよ〜。' },
];
const jestHost = (x) => {
  const pro = jqPro(x, QJ);
  const st = stageOf(x, QJ);
  if (st === 5) return S(RULE, 'ジョーカーとのショーは、毎晩、大入り満員よ！', 'あの子、本当は、みんなと遊びたかっただけなのね。\nまた、まねっこ勝負を見に来てね！');
  if (st === 4) {
    return [
      ...S(RULE, 'ジョーカーを、おとなしくさせたのね！'),
      ['fade', 'out'], ['bgm', 'festival'], ['wait', 600], ['fade', 'in'],
      ...N('カジノの舞台に、明かりがついた。', 'ジョーカーとトランプの兵たちが、ぺこりとおじぎをした！'),
      ...S(JOKER, 'ヒッヒッ…。まねっこで負けたのは、初めてだよ。\nいたずらは、もうおしまい。これからは、舞台で、みんなを笑わせるよ！'),
      ...N('お客さんたちが、大笑いしながら、拍手している！'),
      ...(pro ? S(pro.name, '遊びは、みんなで笑ってこそ、遊びなんだよね。') : []),
      ['takeItem', 'jq_jester_case', 1], ['takeItem', 'jq_jester_deck', 1], ['takeItem', 'jq_jester_note', 1],
      ...S(RULE, 'これは、ジョーカーから。\n「まねっこ名人に」って、金のトランプよ。'),
      ...rewardSteps(QJ),
      ['bgm', 'resume'],
    ];
  }
  if (st === 3) return S(RULE, 'ジョーカーが、トランプの兵を連れて、舞台で暴れてる！', 'ジョーカーがトランプをシャッフルしたら、倒れた兵がよみがえるの。\nその前に、大きな一撃を当てて！');
  if (st === 2) {
    return [
      ...S(RULE, '手掛かりが、そろったわね！', 'ジョーカーは、まねっこの名人。\nまねっこ勝負で勝たないと、トランプにもどってくれないの。'),
      ...S(RULE, 'ジョーカーは、鏡の中から生まれたんですって。\n遊びの得意な人なら、きっと勝てるわ。'),
      ...(pro ? S(RULE, `${pro.name}、カジノの舞台へ行って！`) : need(QJ)),
    ];
  }
  if (st === 1) {
    const left = leftOf(x, QJ, ['カジノの中のトランプの箱', '港のさん橋の先', 'カジノの地下の楽屋']);
    return S(RULE, `まだ見ていない所は…${left.join('・')}ね。`, '楽屋への階段は、カジノの中の、右の奥よ。');
  }
  return [
    ...S(RULE, 'もう、こまっちゃう…。', 'あら、旅の人？わたしはルーレ。カジノのショー係よ。'),
    ...S(RULE, 'カジノの古いトランプから、ジョーカーが飛び出しちゃったの。\n町の人のものまねをして、いたずらばかりしているのよ。'),
    ...S(RULE, '港長さんのまねをして、船を出させたり、\nおかみさんのまねをして、宿のごはんを、全部注文したり…。'),
    ...(pro ? S(RULE, `…あら？${pro.name}、あなた、遊びの名人ね？\nその楽しそうな顔で分かるわ。ジョーカーと、勝負してくれない？`) : S(RULE, '遊びの得意な人が、いてくれたら…。')),
    ...askTake(QJ, RULE, 'ジョーカーさがしを、手伝う？',
      ['ありがとう！', 'まずは、カジノの中の、空っぽのトランプの箱を見て。\nそれから、港のさん橋の先と、カジノの地下の楽屋よ。'],
      'そう…。気が向いたら、また来てね。'),
  ];
};
const jestBox = (x) => {
  if (!x.flag(F(QJ, 'on'))) return N('古いトランプの箱だ。', 'ふたが、開いている…。');
  if (x.flag(F(QJ, 'c1'))) return N('空っぽのトランプの箱だ。', 'うらに「ジョーカー」と書いてある。');
  return [
    ...N('カードの台の上に、古いトランプの箱がある。', '…中は、空っぽだ！'),
    ['item', 'jq_jester_case', 1],
    ...S('ポーカー通のおばあさん', 'その箱は、このカジノで一番古いトランプさ。\nこの前、箱から、ジョーカーがぴょんと飛び出してね…。'),
    ...N('箱のうらに、小さな字が書いてある。\n「このジョーカーは、鏡の中から来た」'),
    ...clueGot(x, QJ, 'c1'),
  ];
};
const jestGulls = (x) => {
  if (x.flag(F(QJ, 'c2'))) return null;
  return [
    ...N('カモメの魔物たちが、トランプを持って、さん橋の先をふさいでいる！'),
    ['bgm', null], ['battle', 'jq_jester_road'], ['bgm', 'resume'],
    ...N('カモメの魔物たちは、海の向こうへ飛んでいった。', 'さん橋に、トランプが散らばっている。'),
    ['item', 'jq_jester_deck', 1],
    ...N('数えてみると、51まい。\nジョーカーのカードだけが、ない…。'),
    ...clueGot(x, QJ, 'c2'),
  ];
};
const jestStairs = entry('jq_jester_stairs', ['カジノの地下への、古い階段だ。', '下から、ヒッヒッ…と、笑い声が聞こえる。']);
const jestMirror = (x) => {
  if (!x.flag(F(QJ, 'on'))) return N('古い大きな鏡だ。', '真ん中から、ひびが入っている。');
  if (x.flag(F(QJ, 'c3'))) return N('割れた大鏡だ。', '鏡の中の自分が、こちらを見ている。');
  return [
    ...N('楽屋の奥に、大きな鏡がある。', '真ん中から、ぱりんと割れている…。'),
    ['shake'],
    ...N('鏡の前に、古いノートが落ちている。\n昔のカジノの、道化師のノートだ。'),
    ['item', 'jq_jester_note', 1],
    ...N('「ジョーカーは、鏡の中から生まれた、まねっこの名人」', '「鏡の中では、右と左が、反対になる。\nジョーカーの動きを、鏡のようにまねできた者には、かなわない」'),
    ...clueGot(x, QJ, 'c3'),
  ];
};
const jestBossTalk = {
  pre: [],
  win: [...N('ジョーカーは、くるくる回って、舞台にぺたんと座りこんだ。', 'トランプの兵たちも、カードの山にもどった。'), ...S(JOKER, 'ヒ、ヒッ…。まいった、まいった…。')],
  lose: [...N('ジョーカーは、トランプをシャッフルしながら、ヒッヒッと笑っている…。'), ...S(RULE, '（シャッフルを始めたら、大きな一撃で止めて！\n先に、トランプの兵を、まとめてたおすのもいいわ）')],
};
const jestStage = (x) => {
  const st = stageOf(x, QJ);
  if (st >= 3) return N('カジノの舞台だ。');
  if (st < 2) return N('カジノの舞台だ。', x.flag(F(QJ, 'on')) ? '（まずは、ジョーカーのことを調べよう）' : '今夜は、ショーはお休みらしい。');
  const pro = jqPro(x, QJ);
  if (!pro) return [...N('カジノの舞台だ。', 'ジョーカーが、だれかのまねをして、くるくるおどっている…。\n動きが速すぎて、だれもついていけない。'), ...need(QJ)];
  const miss = (why) => [
    ['sfx', 'cancel'],
    ...S(JOKER, why),
    ...S(JOKER, 'ヒッヒッ！まねっこ勝負は、ぼくの勝ち〜。\nもう一回、最初から、やってみる？'),
    ...N('（ジョーカーの動きを、鏡のようにまねしよう。もう一度、話しかけると、最初から）'),
    ['bgm', 'resume'],
  ];
  const move = (i) => {
    if (i >= JEST_MOVES.length) {
      return [
        ['flash'], ['sfx', 'sparkle'],
        ...N('全部、ぴったり、鏡のようにまねできた！', 'お客さんたちから、大きな拍手が起こった！'),
        ['flag', F(QJ, 'skill')], ['sync'], dirty,
        ['shake'], ['sfx', 'dark'],
        ...S(JOKER, 'ぐぬぬ…！ぼくより、まねっこが上手だなんて！\nこうなったら、トランプの兵隊、出てこーい！'),
        ...bossSteps(QJ, jestBossTalk),
      ];
    }
    const m = JEST_MOVES[i];
    return [
      ...N(`${i + 1}つ目。`, m.look),
      ['choice', `${pro.name}は、どうする？`, m.opts, m.opts.map((_, k) => (k === m.answer ? [['sfx', 'step'], ...N('ぴったり！'), ...move(i + 1)] : miss(m.why)))],
    ];
  };
  return [
    ...N('カジノの舞台に、ジョーカーが、ぴょんと飛び出してきた！'),
    ['fade', 'out'], ['bgm', 'festival'], ['wait', 500], ['fade', 'in'],
    ...S(JOKER, 'ヒッヒッ！ぼくと、まねっこ勝負だよ〜。\nぼくの動きを、鏡みたいに、そっくりまねしてごらん！'),
    ...S(pro.name, '鏡の中では、右と左が反対…。\nよし、やってみよう！'),
    ...move(0),
  ];
};
const jestBoss = bossSpot(QJ, { name: 'ジョーカー', again: ['いたずらジョーカーが、舞台の上で、トランプをくるくる回している！'], ...jestBossTalk });
const jestFriend = () => S('舞台のジョーカー', 'ヒッヒッ！今夜も、ものまねショーの始まりだよ〜！', '（ジョーカーは、港長さんのまねをして、お客さんを笑わせている）');
const jestFans = () => S('ショーを見に来たお客さん', 'ジョーカーのものまね、そっくりなの！', 'わたしも、鏡の前で、まねっこの練習をしてるのよ。');

// ═════════════ ゲーマー: ユノハの、ゲームコーナーの大魔王 ═════════════
const QG = JQ_BY_LINE.gamer;
const PIKO = QG.who;
const MAOU = 'ピコピコ大魔王';
// 光のパネル（ランプ 4つ。ボタン k は k と 両どなりの ランプを かえる。start … 始めの ランプ・moves … おせる 回数）
export const GAMER_LAMPS = 4;
export const GAMER_STAGES = [
  { start: [0, 0, 0, 0], moves: 2 },
  { start: [1, 0, 1, 0], moves: 3 },
];
export const GAMER_BUTTONS = ['1のボタン', '2のボタン', '3のボタン', '4のボタン'];
export function gamerPress(lamps, k) {
  return lamps.map((v, i) => (Math.abs(i - k) <= 1 ? 1 - v : v));
}
const lampText = (lamps) => `ランプ：${lamps.map((v) => (v ? '●' : '○')).join('')}`;
const gamerHost = (x) => {
  const pro = jqPro(x, QG);
  const st = stageOf(x, QG);
  if (st === 5) return S(PIKO, 'ゲームコーナーは、今日も大にぎわい！', '大魔王も、ゲームの中で、元気にしてるよ。\nたまに、画面から手をふってくれるんだ！');
  if (st === 4) {
    return [
      ...S(PIKO, '大魔王を、やっつけたの！？すごい！'),
      ['fade', 'out'], ['bgm', 'festival'], ['wait', 600], ['fade', 'in'],
      ...N('からくりゲームの画面に、「ゲームクリア！」の文字が光っている。', '湯上がりの人たちが、ゲームコーナーに集まってきた！'),
      ...S(MAOU, '（画面の中から）ピコ…。また遊びに来てね、名人…。'),
      ...S(PIKO, 'ゲームは、ルールを読んで、よく考えると、ちゃんとクリアできるんだね！'),
      ...(pro ? S(pro.name, 'あきらめずに、何回でも挑戦する。それが、ゲームの楽しさなんだ。') : []),
      ['takeItem', 'jq_gamer_guide', 1], ['takeItem', 'jq_gamer_button', 1],
      ...S(PIKO, 'これ、ゲームコーナーの一番の宝物。\n名人だけが持てる、金のゲームパッドだよ！'),
      ...rewardSteps(QG),
      ['bgm', 'resume'],
    ];
  }
  if (st === 3) return S(PIKO, '大魔王が、ゲームの中から出てきちゃった！', 'あいつは、ポーズボタンで、みんなの動きを止めるんだ。\nからくりだから、雷が、よくきくはずだよ！');
  if (st === 2) {
    return [
      ...S(PIKO, '攻略本も、赤いボタンも、湯気も、そろったね！', '「光のパネル」は、ランプを全部つけたら、クリア。\nでも、おせる回数が、決まってるんだ。'),
      ...S(PIKO, 'ぼくは、何回やっても、ゲームオーバー…。'),
      ...(pro ? S(PIKO, `${pro.name}なら、きっとクリアできる！`) : need(QG)),
    ];
  }
  if (st === 1) {
    const left = leftOf(x, QG, ['足湯のそばの攻略本', '里の南の雪の道', '源泉の洞窟']);
    return S(PIKO, `まだ見ていない所は…${left.join('・')}だよ。`, '源泉の洞窟は、里の南の門を出て、すぐ西だよ。');
  }
  return [
    ...S(PIKO, 'うわーん、こわれちゃった…。', 'あ、旅の人！ぼくはピコタ。宿のゲームコーナーの、ゲーム係なんだ。'),
    ...S(PIKO, 'ゲームコーナーの、からくりゲーム「光のパネル」が、こわれちゃったんだ。\n画面の中で、大魔王が、外に出たがってるんだよ！'),
    ...S(PIKO, 'ボタンもなくなったし、からくりを動かす湯気も、止まっちゃった…。'),
    ...(pro ? S(PIKO, `…あれ？${pro.name}、ゲームの名人でしょ！\nその、親指のたこで分かるよ。お願い、クリアして！`) : S(PIKO, 'ゲームの得意な人が、いてくれたらなあ…。')),
    ...askTake(QG, PIKO, 'からくりゲームを直すのを、手伝う？',
      ['やったー！', 'まずは、足湯のそばを探して。だれかが、攻略本を落としたんだ。\nそれから、里の南の雪の道と、源泉の洞窟だよ。'],
      'そっか…。また来てね。'),
  ];
};
const gamerBook = (x) => {
  if (!x.flag(F(QG, 'on'))) return N('足湯のそばの、ベンチだ。');
  if (x.flag(F(QG, 'c1'))) return N('足湯のそばの、ベンチだ。', '湯気が、ふわふわ上がっている。');
  return [
    ...N('足湯のそばのベンチの下に、うすい本が落ちている。', 'ゲームの攻略本だ！'),
    ['item', 'jq_gamer_guide', 1],
    ...N('「光のパネルの遊び方」\n「ボタンをおすと、そのランプと、両どなりのランプが、ついたり消えたりする」'),
    ...N('「同じボタンを2回おすと、元にもどる」\n「おせる回数のうちに、ランプを全部つけたら、ステージクリア！」'),
    ...clueGot(x, QG, 'c1'),
  ];
};
const gamerBats = (x) => {
  if (x.flag(F(QG, 'c2'))) return null;
  return [
    ...N('つららコウモリたちが、赤いボタンを持って、雪の道をふさいでいる！'),
    ['bgm', null], ['battle', 'jq_gamer_road'], ['bgm', 'resume'],
    ...N('つららコウモリたちは、雪山のほうへにげていった。', 'からくりゲームの、赤いボタンを取り戻した！'),
    ['item', 'jq_gamer_button', 1],
    ...clueGot(x, QG, 'c2'),
  ];
};
const gamerCaveIn = entry('jq_gamer_cave_in', ['源泉の洞窟の入り口だ。', '中から、湯気が、もくもく出ている。']);
const gamerPipe = (x) => {
  if (!x.flag(F(QG, 'on'))) return N('太い管だ。', '温泉の湯気が、里へ送られている。');
  if (x.flag(F(QG, 'c3'))) return N('湯気の管だ。', 'しゅうしゅうと、元気に湯気が流れている。');
  return [
    ...N('源泉から、里へ湯気を送る、太い管だ。', '…つなぎ目が、外れている！湯気が、もれている。'),
    ['shake'], ['sfx', 'hammer'],
    ...N('管のつなぎ目を、ぐっとはめ直した。', 'しゅうしゅう…。湯気が、里のほうへ流れ始めた！'),
    ...N('管のそばに、四角い小さな足跡がある。\n（ゲームの中から、だれかが出てきて、外したのかも…）'),
    ...clueGot(x, QG, 'c3'),
  ];
};
const gamerBossTalk = {
  pre: [],
  win: [...N('大魔王は、ピコピコ…と音を立てて、小さくなっていく。', '画面の中へ、すうっと吸い込まれていった！'), ...S(MAOU, 'ゲ、ゲームオーバー…。')],
  lose: [...N('大魔王は、ゲームコーナーの前で、ピコピコ笑っている…。'), ...S(PIKO, '（ポーズボタンで止められても、あわてないで！\nからくりの体は、雷に弱いはずだよ！）')],
};
const gamerMachine = (x) => {
  const st = stageOf(x, QG);
  if (st >= 4) return N('からくりゲーム「光のパネル」だ。', '画面に「ゲームクリア！」と出ている。');
  if (st === 3) return null;
  if (st < 2) return N('からくりゲーム「光のパネル」だ。', x.flag(F(QG, 'on')) ? '画面は真っ暗。ボタンも、1つ足りない…。' : '画面の中で、何かが動いている…。');
  const pro = jqPro(x, QG);
  if (!pro) return [...N('からくりゲーム「光のパネル」だ。', '…ランプが、ついたり消えたり。どうすれば全部つくのか、分からない。'), ...need(QG)];
  const over = (lamps) => [
    ['sfx', 'cancel'],
    ...N(lampText(lamps), '…おせる回数が、なくなった。\n「ゲームオーバー」'),
    ...S(pro.name, '攻略本を、もう一度思い出そう…。\nボタンは、そのランプと、両どなりのランプを変えるんだ。'),
    ...N('（もう一度、話しかけると、ステージ1から）'),
    ['bgm', 'resume'],
  ];
  const clear = (s) => (s + 1 < GAMER_STAGES.length
    ? [['sfx', 'item'], ...N('ステージクリア！', `次は、ステージ${s + 2}！`), ...stage(s + 1)]
    : [
      ['flash'], ['sfx', 'sparkle'],
      ...N('ランプが、全部ついた！', '画面に「オールクリア！」の文字が、きらきら光った！'),
      ['flag', F(QG, 'skill')], ['sync'], dirty,
      ['shake'], ['sfx', 'rumble'],
      ...N('…と思ったら、画面が、ぐにゃりとゆがんだ！', '大きなブリキの魔王が、画面の中から、ずるりとはい出してきた！'),
      ...S(MAOU, 'ピコピコ！クリアされたら、もうゲームの中にいる意味はない！\n外の世界も、ぜーんぶ、ぼくのステージにしてやる！'),
      ...bossSteps(QG, gamerBossTalk),
    ]);
  // 1回 おす（lamps … 今の ランプ・left … のこりの 回数）
  const press = (s, lamps, left) => [
    ...N(lampText(lamps), `（あと${left}回）`),
    ['choice', 'どのボタンをおす？', GAMER_BUTTONS, GAMER_BUTTONS.map((_, k) => [['sfx', 'click'], ...later(() => {
      const next = gamerPress(lamps, k);
      if (next.every((v) => v)) return [...N(lampText(next)), ...clear(s)];
      if (left <= 1) return over(next);
      return press(s, next, left - 1);
    })])],
  ];
  const stage = (s) => [
    ...N(`ステージ${s + 1}。おせるのは、${GAMER_STAGES[s].moves}回まで。`),
    ...press(s, GAMER_STAGES[s].start, GAMER_STAGES[s].moves),
  ];
  return [
    ...N('からくりゲーム「光のパネル」に、赤いボタンをはめた。', 'ピコーン！画面に、明かりがついた！'),
    ['fade', 'out'], ['bgm', 'festival'], ['wait', 400], ['fade', 'in'],
    ...S(pro.name, 'ランプは、左から1・2・3・4。\nボタンをおすと、そのランプと、両どなりが変わる…。よし！'),
    ...stage(0),
  ];
};
const gamerBoss = bossSpot(QG, { name: '大魔王', again: ['ピコピコ大魔王が、ゲームコーナーの前で、ポーズボタンをちらつかせている！'], ...gamerBossTalk });
const gamerKids = () => S('ゲームをする子ども', '光のパネル、ステージ5まで行けたよ！', '名人のまねをして、よく考えてから、ボタンをおすんだ。');

// ═════════════ おかん: しおさいの港の、てんてこまいの大漁まつり ═════════════
const QO = JQ_BY_LINE.okan;
const SHIONE = QO.who;
const SQUID = 'すみはきの大イカ';
// 手伝う 4人（得意と 苦手）と 4つの 仕事（ok … 正しい 人・why … その 人に 配ると どう なるか）
export const OKAN_HELPERS = [
  { name: '漁師のガンさん', intro: '力なら、だれにも負けねえ！\n…でも、背は低いし、料理をすると、つい味見が止まらなくてなあ。' },
  { name: 'ノッポのリク', intro: '背の高さなら、港で一番です。\n…でも、なぜか、ちびっこたちに、こわがられちゃうんです。' },
  { name: 'ウメばあちゃん', intro: '料理と、子どもの世話なら、任せておくれ。\n…でも、腰が痛くて、重い物と高い所は、だめなんだよ。' },
  { name: '港の子のナミ', intro: 'わたし、ちびっこと遊ぶの、大好き！\n…でも、火を使うのと、重い物は、まだだめって言われてるの。' },
];
export const OKAN_CHORES = [
  { name: '屋根のすみふき', ok: 1, why: ['ガンさんは、背が届かなくて、屋根の下で、ぴょんぴょんはねている…。', '', 'ウメばあちゃんは、はしごの1段目で、「腰が…」と止まってしまった。', 'ナミちゃんの手は、屋根に、全然届かない…。'] },
  { name: '大なべのごちそう作り', ok: 2, why: ['ガンさんが、味見を繰り返して、なべが空っぽになってしまった！', 'リクは、ちびっこが見に来るたびに、泣かれて、料理どころではない…。', '', 'ナミちゃんは、火がこわくて、なべに近づけない…。'] },
  { name: '重い洗たく物運び', ok: 0, why: ['', 'リクは、もう屋根の上だ。', 'ウメばあちゃんは、重いかごを、持ち上げられない…。', 'ナミちゃんには、かごが重すぎて、よろよろしている…。'] },
  { name: 'ちびっこの子守り', ok: 3, why: ['ガンさんは、ちびっこにつかまって、すっかりおもちゃにされている…。', 'リクがのぞきこんだら、ちびっこたちが、わーんと泣き出した！', 'ウメばあちゃんは、もう台所だ。', ''] },
];
const okanHost = (x) => {
  const pro = jqPro(x, QO);
  const st = stageOf(x, QO);
  if (st === 5) return S(SHIONE, '大漁まつりは、大成功だったよ！', 'みんな、あの日から、当番表を見て、てきぱき動くようになってね。\nあんたは、港のみんなの、おかんだよ。');
  if (st === 4) {
    return [
      ...S(SHIONE, '大イカを、追い払ってくれたんだね！'),
      ['fade', 'out'], ['bgm', 'festival'], ['wait', 700], ['fade', 'in'],
      ...N('ぴかぴかになった港に、大漁の船が、次々ともどってきた！', '大なべのごちそうから、いいにおいが、港じゅうに広がっていく…。'),
      ...S('漁師のガンさん', 'うめえ！ウメばあちゃんのごちそうは、港一だ！'),
      ...S('港の子のナミ', 'ちびっこたち、ずっとにこにこしてたよ！'),
      ...S(SHIONE, 'みんなの得意を見て、仕事を配る。\nそれが、段取りってもんなんだねえ。'),
      ...(pro ? S(pro.name, 'みんなが笑顔でごはんを食べられたら、それが一番のごほうびだよ。') : []),
      ['takeItem', 'jq_okan_list', 1], ['takeItem', 'jq_okan_pot', 1],
      ...S(SHIONE, 'これは、港のみんなから。\n金のエプロンだよ。受け取っておくれ。'),
      ...rewardSteps(QO),
      ['bgm', 'resume'],
    ];
  }
  if (st === 3) return S(SHIONE, '大イカが、さん橋に上がってきた！', 'あいつは、すみをためると、大しぶきで、みんなの守りを下げてくるよ。\n雷が、よくきくはずさ！');
  if (st === 2) {
    return [
      ...S(SHIONE, '当番表も、大なべも、そろったね！', 'でも、だれに、どの仕事をたのめばいいのか…。\nみんな、得意なことと、苦手なことが、ちがうんだよ。'),
      ...(pro ? S(SHIONE, `${pro.name}、広場の黒板の前で、仕事を配っておくれ！`) : need(QO)),
    ];
  }
  if (st === 1) {
    const left = leftOf(x, QO, ['港の物干し場', '港のさん橋', '港の下の洞窟']);
    return S(SHIONE, `まだ見ていない所は…${left.join('・')}だね。`, '港の下の洞窟は、南の岸の、岩のすき間から入れるよ。');
  }
  return [
    ...S(SHIONE, 'ああ、もう、てんてこまいだよ！', 'おや、旅の人かい？あたしはシオネ。港の食堂のおかみさ。'),
    ...S(SHIONE, '明日は、港の大漁まつり。\nなのに、大イカが来て、すみをはいて、港じゅうが真っ黒なんだよ。'),
    ...S(SHIONE, 'みんな、あわてて、あっちこっち走り回るばかりで、\nちっとも片付かない…。'),
    ...(pro ? S(SHIONE, `…おや、${pro.name}！あんた、おかんだね？\nそのエプロン姿で分かるよ。港の段取りを、手伝っておくれ！`) : S(SHIONE, '段取り上手な、お母さんみたいな人が、いてくれたらねえ…。')),
    ...askTake(QO, SHIONE, '大漁まつりの準備を、手伝う？',
      ['助かるよ！', 'まずは、物干し場の洗たく物を見ておくれ。\nそれから、港のさん橋と、港の下の洞窟だよ。'],
      'そうかい…。気が向いたら、また来ておくれ。'),
  ];
};
const okanLaundry = (x) => {
  if (!x.flag(F(QO, 'on'))) return N('物干し場だ。', '洗たく物が、潮風にゆれている。');
  if (x.flag(F(QO, 'c1'))) return N('すみだらけの洗たく物だ。', '（洗い直さないと…）');
  return [
    ...N('物干し場の洗たく物が、すみで真っ黒だ…。', '洗たく物には、大きな丸い吸盤のあとがついている。'),
    ...N('物干しのはしらに、紙がはってある。\n港の当番表だ！'),
    ['item', 'jq_okan_list', 1],
    ...N('「大漁まつりの前の仕事」\n「屋根のすみふき・大なべのごちそう作り・重い洗たく物運び・ちびっこの子守り」', '…だれがやるかは、まだ書いていない。'),
    ...clueGot(x, QO, 'c1'),
  ];
};
const okanMerman = (x) => {
  if (x.flag(F(QO, 'c2'))) return null;
  return [
    ...N('渦潮魚人とうずまきクラゲが、食堂の大なべを持って、さん橋をふさいでいる！'),
    ['bgm', null], ['battle', 'jq_okan_road'], ['bgm', 'resume'],
    ...N('魔物たちは、海の中へにげていった。', '食堂の大なべを、取り戻した！'),
    ['item', 'jq_okan_pot', 1],
    ...clueGot(x, QO, 'c2'),
  ];
};
const okanCaveIn = entry('jq_okan_cave_in', ['南の岸の、岩のすき間だ。', '奥から、波の音が聞こえる…。']);
const okanPen = (x) => {
  if (!x.flag(F(QO, 'on'))) return N('魚のいけすだ。');
  if (x.flag(F(QO, 'c3'))) return N('こわれたいけすだ。', '網が、ずたずたに破れている。');
  return [
    ...N('洞窟の中の、魚のいけすだ。', '網が、ずたずたに破れている…。'),
    ['shake'],
    ...N('いけすの周りの岩も、すみで真っ黒だ。', '大きな吸盤のあとが、海のほうへ続いている。'),
    ...N('（大イカは、いけすの魚をねらって、港に来たんだ。\nまつりのごちそうのにおいがしたら、また来るかもしれない…）'),
    ...clueGot(x, QO, 'c3'),
  ];
};
const okanBossTalk = {
  pre: [],
  win: [...N('大イカは、目を回して、海の中へ、ぶくぶくしずんでいった。', '…と思ったら、ぷかりとうかんで、ぺこりと頭を下げた。'), ...S(SHIONE, '（シオネが、かけつけてきた）\nもう、いけすを荒らすんじゃないよ！')],
  lose: [...N('大イカは、さん橋の上で、足をくねくねさせている…。'), ...S(SHIONE, '（すみをためたら、大しぶきが来るよ！\n守りが下がったら、すぐ元にもどして！）')],
};
const okanChores = (x) => {
  const st = stageOf(x, QO);
  if (st >= 3) return N('港の当番の黒板だ。', '4人の名前が、仕事の横に、きちんと書いてある。');
  if (st < 2) return N('港の当番の黒板だ。', x.flag(F(QO, 'on')) ? '（まずは、港の様子を調べよう）' : 'まだ、何も書いていない。');
  const pro = jqPro(x, QO);
  if (!pro) return [...N('港の当番の黒板だ。', '手伝いの4人が、だれが何をするかで、もめている…。'), ...need(QO)];
  const miss = (why) => [
    ['sfx', 'cancel'],
    ...N(why),
    ...S(SHIONE, 'あらら…。\nみんなの得意と苦手を、よく思い出してごらん。'),
    ...N('（もう一度、話しかけると、最初から配り直せる）'),
    ['bgm', 'resume'],
  ];
  // 仕事 i を、まだ 配って いない 人に 配る（used … 配った 人の 番号）
  const give = (i, used) => {
    if (i >= OKAN_CHORES.length) {
      return [
        ['fade', 'out'], ['sfx', 'sparkle'], ['wait', 600], ['fade', 'in'],
        ...N('リクが屋根をふき、ウメばあちゃんが大なべをかきまぜ、\nガンさんが洗たく物を運び、ナミちゃんがちびっこと遊んでいる。', 'みんな、てきぱきと動いて、港が、みるみるぴかぴかになった！'),
        ['flag', F(QO, 'skill')], ['sync'], dirty,
        ['shake'], ['sfx', 'splash'],
        ...N('そのとき、海から、大きな水しぶきが上がった！', 'ごちそうのにおいにつられて、大きなイカが、さん橋に上がってきた！'),
        ...S(SQUID, 'ぷしゅー…。いいにおい…。\nその大なべ、ぜーんぶ、よこすイカー！'),
        ...bossSteps(QO, okanBossTalk),
      ];
    }
    const ch = OKAN_CHORES[i];
    const left = OKAN_HELPERS.map((_, k) => k).filter((k) => !used.includes(k));
    return [['choice', `「${ch.name}」は、だれにたのむ？`, left.map((k) => OKAN_HELPERS[k].name), left.map((k) => (k === ch.ok
      ? [['sfx', 'step'], ...N(`${OKAN_HELPERS[k].name}「任せて！」`), ...give(i + 1, [...used, k])]
      : miss(ch.why[k])))]];
  };
  return [
    ...N('港の当番の黒板の前に、手伝いの4人が集まってきた。'),
    ...OKAN_HELPERS.flatMap((h) => S(h.name, h.intro)),
    ['fade', 'out'], ['bgm', 'festival'], ['wait', 400], ['fade', 'in'],
    ...S(pro.name, 'よーし、みんな、聞いておくれ！\n得意なことを、得意な人に。仕事を配るよ！'),
    ...give(0, []),
  ];
};
const okanBoss = bossSpot(QO, { name: '大イカ', again: ['すみはきの大イカが、さん橋の上で、大なべをねらっている！'], ...okanBossTalk });
const okanFeast = () => S('ごちそうを食べる漁師', 'こんなにうまい大漁まつりは、初めてだ！', '当番表どおりに動いたら、仕事が、あっという間に終わったんだよ。');
const okanKids = () => S('港のちびっこ', 'ナミおねえちゃんと、かくれんぼしたの！', 'リクおにいちゃんも、こわくなかったよ！');

// ═════════════ 気象予報士: ウィンデルの、風まつりの天気予報 ═════════════
const QK = JQ_BY_LINE.kishou;
const SOYOKA = QK.who;
const CLOUD = '嵐雲の大入道';
// 天気の 早見表（風車が 4回 いじょう … 風が 強い・しずくが 1つ いじょう … 雨）
export const KISHOU_WEATHER = ['晴れ', '強い風', '雨', '嵐'];
export const kishouForecast = (spins, drops) => (spins >= 4 ? 1 : 0) + (drops >= 1 ? 2 : 0);
export const KISHOU_OBS = [
  { time: '朝', spins: 3, drops: 2 },
  { time: '昼', spins: 4, drops: 1 },
  { time: '夕方', spins: 6, drops: 0 },
];
export const KISHOU_TIMES = KISHOU_OBS.map((o) => o.time);
// 凧あげに いい 時（強い風で 雨が ない 時）
export const KISHOU_KITE = KISHOU_OBS.findIndex((o) => kishouForecast(o.spins, o.drops) === 1);
const CHART = [
  '「天気の早見表」\n「大風車が、3回まで回る…風は弱い。4回以上回る…風は強い」',
  '「雨量計に、しずくが1つでも落ちる…雨」\n「風が弱くて雨なし…晴れ。風が強くて雨なし…強い風」\n「風が弱くて雨…雨。風が強くて雨…嵐」',
];
const spinText = (n) => `大風車の羽が、${Array(n).fill('くるり').join('、')}と回った。`;
const dropText = (n) => (n ? `雨量計に、${Array(n).fill('ぽちゃん').join('、')}と、しずくが落ちた。` : '雨量計には、しずくが一つも落ちてこない。');
const kishouHost = (x) => {
  const pro = jqPro(x, QK);
  const st = stageOf(x, QK);
  if (st === 5) return S(SOYOKA, '風まつりの凧、とってもきれいだったでしょう？', 'これからは、毎朝、観測台で、風車と雨のしずくを数えることにしたの。\n天気は、ちゃんと読めるのね！');
  if (st === 4) {
    return [
      ...S(SOYOKA, '嵐雲が、消えた…！'),
      ['fade', 'out'], ['bgm', 'festival'], ['wait', 700], ['fade', 'in'],
      ...N('夕方の空に、強い風が、びゅうっとふいた。', '色とりどりの大凧が、ウィンデルの空いっぱいに、高く高く上がっていく！'),
      ...N('都の人たちが、凧の糸を引きながら、空を見上げて笑っている！'),
      ...S(SOYOKA, '予報が、ぴったり当たった！\n空を数えて、空を読む。天気予報って、すごいのね。'),
      ...(pro ? S(pro.name, '空は、毎日ちがう顔をしている。\nよく見て、よく数えれば、ちゃんと教えてくれるんだ。') : []),
      ['takeItem', 'jq_kishou_chart', 1], ['takeItem', 'jq_kishou_gauge', 1],
      ...S(SOYOKA, 'これは、風まつりで、天気を当てた人に送る、金の風見鶏よ。'),
      ...rewardSteps(QK),
      ['bgm', 'resume'],
    ];
  }
  if (st === 3) return S(SOYOKA, '空に、嵐雲の大入道が…！', 'あいつの大つむじ風は、強くした力を、吹き飛ばしてしまうの。\n雲だから、風で散らせるはずよ！');
  if (st === 2) {
    return [
      ...S(SOYOKA, '早見表も、雨量計も、大風車も、そろったわね！', '観測台で、朝・昼・夕方の天気を、予報してほしいの。\n凧には、強い風がいいの。でも、雨や嵐だと、凧が破れちゃう。'),
      ...(pro ? S(SOYOKA, `${pro.name}、観測台へ、お願い！`) : need(QK)),
    ];
  }
  if (st === 1) {
    const left = leftOf(x, QK, ['都の北西の早見表', '西の山道', '大風車の中']);
    return S(SOYOKA, `まだ見ていない所は…${left.join('・')}ね。`, '大風車の戸は、都の北西の、風車番のおじさんの近くよ。');
  }
  return [
    ...S(SOYOKA, 'ああ、どうしよう…。', 'あら、旅の人？わたしはソヨカ。風まつりの係よ。'),
    ...S(SOYOKA, '明日は、ウィンデルの風まつり。\n大きな凧を、空いっぱいに上げる、大事なおまつりなの。'),
    ...S(SOYOKA, 'でも、このごろ、晴れたと思ったら嵐、嵐かと思ったら、ぴたりと無風…。\nいつ凧を上げればいいのか、だれにも分からないの。'),
    ...(pro ? S(SOYOKA, `…あなた、${pro.name}！空を読むお仕事の人ね？\nいつも空を見上げているもの。お願い、天気を予報して！`) : S(SOYOKA, '空を読むのが得意な人が、いてくれたら…。')),
    ...askTake(QK, SOYOKA, '風まつりの天気予報を、手伝う？',
      ['ありがとう！', 'まずは、都の北西で、風に飛ばされた天気の早見表を探して。\nそれから、都の外の西の山道と、大風車の中よ。'],
      'そう…。気が向いたら、また来てね。'),
  ];
};
const kishouChart = (x) => {
  if (!x.flag(F(QK, 'on'))) return N('しげみに、紙がひっかかっている。');
  if (x.flag(F(QK, 'c1'))) return N('しげみだ。', '風で、葉っぱがさらさら鳴っている。');
  return [
    ...N('しげみに、紙がひっかかって、ぱたぱたゆれている。', '…天気の早見表だ！'),
    ['item', 'jq_kishou_chart', 1],
    ...N(...CHART),
    ...clueGot(x, QK, 'c1'),
  ];
};
const kishouCrows = (x) => {
  if (x.flag(F(QK, 'c2'))) return null;
  return [
    ...N('かざみガラスとつむじこぞうが、雨量計を持って、山道をふさいでいる！'),
    ['bgm', null], ['battle', 'jq_kishou_road'], ['bgm', 'resume'],
    ...N('魔物たちは、風に乗って、山のほうへにげていった。', '観測台の雨量計を、取り戻した！'),
    ['item', 'jq_kishou_gauge', 1],
    ...clueGot(x, QK, 'c2'),
  ];
};
const kishouDoor = entry('jq_kishou_door', ['大風車の戸だ。', '中から、ぎし、ぎし…と、きしむ音がする。']);
const kishouGear = (x) => {
  if (!x.flag(F(QK, 'on'))) return N('大風車の、大きな歯車だ。');
  if (x.flag(F(QK, 'c3'))) return N('大風車の歯車だ。', 'ごとん、ごとんと、元気に回っている。');
  return [
    ...N('大風車の、大きな歯車だ。', '…止まっている。すき間に、黒い雲が、ぎゅうぎゅうにつまっている！'),
    ['shake'], ['sfx', 'wind'],
    ...N('つまった雲を、ぐいっと引き抜いた。', 'ごとん、ごとん…。歯車が、また回り始めた！'),
    ...N('かべに、古い紙がはってある。\n「大風車の回る数を数えれば、風の強さが分かる。\n観測台から、よく見えるように作ってある」'),
    ...clueGot(x, QK, 'c3'),
  ];
};
const kishouBossTalk = {
  pre: [],
  win: [...N('嵐雲の大入道は、強い風にちぎられて、小さな雲になって流れていった。', '空が、すっきりと晴れ渡った！'), ...S(CLOUD, 'ぷしゅう…。もう、いたずらしないよう…。')],
  lose: [...N('嵐雲の大入道は、都の空で、ごろごろと笑っている…。'), ...S(SOYOKA, '（大つむじ風で、強くした力が飛ばされても、またかけ直して！\n雲だから、風の技が、よくきくはずよ！）')],
};
const kishouHill = (x) => {
  const st = stageOf(x, QK);
  if (st >= 4) return N('観測台だ。', '風見鶏が、くるくる回っている。');
  if (st === 3) return null;
  if (st < 2) return N('観測台だ。', x.flag(F(QK, 'on')) ? '（雨量計がないと、観測できない）' : '風見鶏が、ゆらゆらゆれている。');
  const pro = jqPro(x, QK);
  if (!pro) return [...N('観測台だ。', '大風車も、雨量計も見える。\n…でも、どう読めば天気が分かるのか、さっぱりだ。'), ...need(QK)];
  const miss = (i, why) => [
    ['sfx', 'cancel'],
    ...N(why),
    ...S(pro.name, `${KISHOU_OBS[i].time}は、大風車が${KISHOU_OBS[i].spins}回で、しずくが${KISHOU_OBS[i].drops}こ…。\n早見表を、もう一度よく見よう。`),
    ...N('（もう一度、話しかけると、朝の観測から）'),
    ['bgm', 'resume'],
  ];
  const kite = () => [
    ...S(SOYOKA, '朝・昼・夕方の予報が、全部そろったわね！\n大凧は、いつ上げればいい？'),
    ['choice', '大凧を上げるのは？', KISHOU_TIMES, KISHOU_TIMES.map((_, k) => (k === KISHOU_KITE ? [
      ['flash'], ['sfx', 'sparkle'],
      ...S(pro.name, `${KISHOU_TIMES[k]}は、強い風で、雨はふらない。\n凧あげには、ぴったりだ！`),
      ...S(SOYOKA, '決まりね！明日の風まつりは、夕方に大凧を上げるわ！'),
      ['flag', F(QK, 'skill')], ['sync'], dirty,
      ['shake'], ['sfx', 'thunder'],
      ...N('そのとき、空が、急に真っ暗になった！', '大きなあらし雲が、ほっぺたをふくらませて、都の上に、ずしんと居座った！'),
      ...S(CLOUD, 'ゴロゴロ…！天気を読まれたら、いたずらできないじゃないか！\n風まつりなんか、吹き飛ばしてやる！'),
      ...bossSteps(QK, kishouBossTalk),
    ] : [
      ['sfx', 'cancel'],
      ...S(SOYOKA, `${KISHOU_TIMES[k]}は、${KISHOU_WEATHER[kishouForecast(KISHOU_OBS[k].spins, KISHOU_OBS[k].drops)]}よね…。\n凧が、破れちゃうか、上がらないわ。`),
      ...N('（凧には、強い風。でも、雨と嵐はだめ。もう一度、話しかけると、朝の観測から）'),
      ['bgm', 'resume'],
    ]))],
  ];
  const obs = (i) => {
    if (i >= KISHOU_OBS.length) return kite();
    const o = KISHOU_OBS[i];
    const ans = kishouForecast(o.spins, o.drops);
    return [
      ['fade', 'out'], ['wait', 400], ['fade', 'in'],
      ...N(`${o.time}の観測。`),
      ['sfx', 'wind'], ...N(spinText(o.spins)),
      ['sfx', 'splash'], ...N(dropText(o.drops)),
      ['choice', `${o.time}の天気は？`, KISHOU_WEATHER, KISHOU_WEATHER.map((_, k) => (k === ans
        ? [['sfx', 'item'], ...S(pro.name, `${o.time}は、${KISHOU_WEATHER[k]}！`), ...obs(i + 1)]
        : miss(i, `…予報は、${KISHOU_WEATHER[k]}。でも、本当は、${KISHOU_WEATHER[ans]}だった！\n予報が外れた…。`)))],
    ];
  };
  return [
    ...N('観測台に、雨量計を取りつけた。', 'ここからなら、大風車が、よく見える。'),
    ...S(pro.name, '早見表を、もう一度読んでおこう。'),
    ...N(...CHART),
    ['bgm', 'festival'],
    ...S(pro.name, '大風車の回る数と、雨のしずくを、よく数えるんだ。'),
    ...obs(0),
  ];
};
const kishouBoss = bossSpot(QK, { name: '大入道', again: ['嵐雲の大入道が、観測台の上で、ごろごろと笑っている！'], ...kishouBossTalk });
const kishouKids = () => S('凧を持った子ども', 'ぼくの凧、空の一番上まで上がったよ！', '明日の天気、ぼくも数えてみるんだ。\n大風車が、くるり、くるり…。');

// ───────────── だいほんの 一らん ─────────────
export const JQ3_SCRIPTS = {
  jq_jester_host: jestHost, jq_jester_box: jestBox, jq_jester_gulls: jestGulls, jq_jester_stairs: jestStairs, jq_jester_mirror: jestMirror,
  jq_jester_stage: jestStage, jq_jester_boss: jestBoss, jq_jester_friend: jestFriend, jq_jester_fans: jestFans,
  jq_gamer_host: gamerHost, jq_gamer_book: gamerBook, jq_gamer_bats: gamerBats, jq_gamer_cave_in: gamerCaveIn, jq_gamer_pipe: gamerPipe,
  jq_gamer_machine: gamerMachine, jq_gamer_boss: gamerBoss, jq_gamer_kids: gamerKids,
  jq_okan_host: okanHost, jq_okan_laundry: okanLaundry, jq_okan_merman: okanMerman, jq_okan_cave_in: okanCaveIn, jq_okan_pen: okanPen,
  jq_okan_chores: okanChores, jq_okan_boss: okanBoss, jq_okan_feast: okanFeast, jq_okan_kids: okanKids,
  jq_kishou_host: kishouHost, jq_kishou_chart: kishouChart, jq_kishou_crows: kishouCrows, jq_kishou_door: kishouDoor, jq_kishou_gear: kishouGear,
  jq_kishou_hill: kishouHill, jq_kishou_boss: kishouBoss, jq_kishou_kids: kishouKids,
};
// パーティーの みんなで 見る（戦い・小さな ダンジョンへ 入る・見せ場・ごほうびを もらう 所）
export const JQ3_STORY_SCRIPTS = [
  'jq_jester_host', 'jq_jester_gulls', 'jq_jester_stairs', 'jq_jester_stage', 'jq_jester_boss',
  'jq_gamer_host', 'jq_gamer_bats', 'jq_gamer_cave_in', 'jq_gamer_machine', 'jq_gamer_boss',
  'jq_okan_host', 'jq_okan_merman', 'jq_okan_cave_in', 'jq_okan_chores', 'jq_okan_boss',
  'jq_kishou_host', 'jq_kishou_crows', 'jq_kishou_door', 'jq_kishou_hill', 'jq_kishou_boss',
];
