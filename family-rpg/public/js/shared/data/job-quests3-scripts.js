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
import { S, N } from './fq-common.js';
import { JQ_BY_LINE, jqPro } from './job-quests.js';
import {
  F, stageOf, need, dirty, clueGot, rewardSteps, entry, bossSteps, bossSpot,
  at, put, go, fly, rm, look, turn, W, later, hide, unhide, cast, uncast, hop, takeJob, nowJob, bossCome,
} from './jq-kit.js';

// まだ 見て いない 所（たのむ 人の ことば）
const leftOf = (x, q, names) => q.clues.map((c, i) => (!x.flag(F(q, c.k)) ? names[i] : null)).filter(Boolean);
// 受ける かを 聞く（たのむ 人の 最初の 話の おわり）
const askTake = (x, q, who, ask, yes, no) => takeJob(x, q, ask, ['手伝う', 'またこんど'], S(who, ...yes), S(who, no));

// ═════════════ 遊び人: カモメ港の、ジョーカーのいたずら ═════════════
const QJ = JQ_BY_LINE.jester;
const RULE = QJ.who;
const JOKER = 'いたずらジョーカー';
// ジョーカーの 動き（役者が 舞台で 動いて 見せる。文では 「右」「左」と 言わない）。ok … 鏡のように まねした 動き・opts … えらぶ 物（出す たびに じゅんばんが かわる）
//   see … 役者の 動き（dx・dy・lift の 道）。きまりは「右と 左だけ 反対・ジャンプは いっしょ」（ジョーカーが 勝負の 前に 言う）
export const JEST_MOVES = [
  { see: [[1.6, 0, 0], [0, 0, 0]], opts: ['右へ一歩', '左へ一歩', 'その場でジャンプ'], ok: 1, why: 'ブッブー！右と左は、反対だよ〜。' },
  { see: [[0, 0, 1.2], [0, 0, 0]], opts: ['その場でジャンプ', '右へ一歩', 'しゃがむ'], ok: 0, why: 'ブッブー！ジャンプは、一緒にジャンプだよ〜。' },
  { see: [[-1.6, 0, 0], [0, 0, 0], [0, 0, 1.2], [0, 0, 0]], opts: ['左へ一歩、それからジャンプ', '右へ一歩、それからジャンプ', 'ジャンプ、それから右へ一歩'], ok: 1, why: 'ブッブー！順番も、向きも、ちゃんと見てね〜。' },
  { see: [[1.6, 0, 0], [1.6, 0, 1.2], [1.6, 0, 0], [0, 0, 0]], opts: ['左へ行って、そこでジャンプ', '右へ行って、そこでジャンプ', 'ジャンプしながら左へ'], ok: 0, why: 'ブッブー！どこでジャンプしたかな〜？' },
  { see: [[-1.6, 0, 0], [0, 0, 0], [1.6, 0, 0], [0, 0, 0]], opts: ['左へ一歩、右へ一歩', '右へ二歩', '右へ一歩、左へ一歩'], ok: 2, why: 'ブッブー！左右とも、反対だよ〜。' },
];
const jestHost = (x) => {
  const pro = jqPro(x, QJ);
  const st = stageOf(x, QJ);
  if (st === 5) return S(RULE, 'ジョーカーとのショーは、毎晩、大入り満員よ！', 'あの子、本当は、みんなと遊びたかっただけなのね。\nまた、まねっこ勝負を見に来てね！');
  if (st === 4) {
    return [
      ...S(RULE, 'ジョーカーを、おとなしくさせたのね！'),
      ...later(() => {
        const h = at('jq_jester_host');
        const jk = { x: h.x + 2, y: h.y + 1.2 };
        const cards = [['c0', 'mon:jq_m_card', { x: jk.x - 1.2, y: jk.y + 0.2 }], ['c1', 'mon:jq_m_card', { x: jk.x + 1.2, y: jk.y + 0.2 }]];
        const folk = [['p0', 'girl', { x: h.x - 3, y: h.y + 1 }], ['p1', 'merchant', { x: h.x - 2, y: h.y + 1.7 }], ['p2', 'boy', { x: h.x - 1, y: h.y + 1.5 }]];
        return [
          ['bgm', 'festival'], look({ x: h.x + 0.6, y: h.y + 1.6 }), ...folk.map(([id, sp, p]) => put(id, sp, { x: p.x - 4, y: p.y + 2 })), ...folk.map(([id, , p]) => fly(id, p, { speed: 4 })), put('jk', 'mon:jq_b_joker', { x: jk.x, y: jk.y - 1 }, { lift: 4, shadow: false }), go('jk', { ...jk, lift: 0 }, { speed: 4 }), ['flash'], ...cast(cards), ['sfx', 'item'],
          ...S(JOKER, 'ヒッヒッ…。まねっこで負けたのは、初めてだよ。\nいたずらは、もうおしまい。これからは、みんなを笑わせるよ！'),
          ...S(JOKER, '見てて！港長さんの、ものまね〜！'), put('sm', 'mon:jq_smoke', jk, { shadow: false }), ['sfx', 'item'], ...rm('jk'), W(300), put('jk', 'harbor_master', jk), ...rm('sm'), ...['right', 'left', 'right', 'left'].flatMap((d) => [turn('jk', d), W(180)]), ...hop(['jk', 'c0', 'c1'], [jk, ...cards.map(([, , p]) => p)], 2), ...hop(folk.map(([id]) => id), folk.map(([, , p]) => p), 2),
          ...S('町の人たち', 'あはははは！そっくりだ！'), ...uncast(cards), ...uncast(folk), ...rm('jk'), ['look'],
        ];
      }),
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
    ...(pro ? S(RULE, `…あら？${pro.name}、あなた、${nowJob(pro, QJ) ? '遊びの名人' : '遊ぶのが、得意そう'}ね？\nその楽しそうな顔で分かるわ。ジョーカーと、勝負してくれない？`) : S(RULE, '遊びの得意な人が、いてくれたら…。')),
    ...askTake(x, QJ, RULE, 'ジョーカーさがしを、手伝う？',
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
  win: [...later(() => { const b = at('jq_jester_bossmon'); return [...hide('jq_jester_friend'), put('jk', 'mon:jq_b_joker', b), ...['right', 'left', 'right', 'left', 'right', 'left'].flatMap((d) => [turn('jk', d), W(110)]), ['shake'], ...rm('jk'), ...unhide('jq_jester_friend')]; }), ...N('ジョーカーは、くるくる回って、舞台にぺたんと座りこんだ。', 'トランプの兵たちも、カードの山にもどった。'), ...S(JOKER, 'ヒ、ヒッ…。まいった、まいった…。')],
  lose: [...N('ジョーカーは、トランプをシャッフルしながら、ヒッヒッと笑っている…。'), ...S(RULE, '（シャッフルを始めたら、大きな一撃で止めて！\n先に、トランプの兵を、まとめてたおすのもいいわ）')],
};
const jestStage = (x) => {
  const st = stageOf(x, QJ);
  if (st >= 3) return N('カジノの舞台だ。');
  if (st < 2) return N('カジノの舞台だ。', x.flag(F(QJ, 'on')) ? '（まずは、ジョーカーのことを調べよう）' : '今夜は、ショーはお休みらしい。');
  const pro = jqPro(x, QJ);
  if (!pro) return [...N('カジノの舞台だ。', 'ジョーカーが、だれかのまねをして、くるくるおどっている…。\n動きが速すぎて、だれもついていけない。'), ...need(QJ)];
  const jp = () => ({ ...at('jq_jester_stage', 0, 0.2), lift: 0.7 }); // 舞台の 上（舞台を 調べる 人の 頭の 上に 見える 高さ）
  const miss = (why) => [
    ['sfx', 'cancel'],
    ...S(JOKER, why),
    ...later(() => { const p = jp(); return [go('jk', [{ ...p, lift: 1.4 }, p, { ...p, lift: 1.4 }, p], { speed: 4, keepDir: true })]; }),
    ...S(JOKER, 'ヒッヒッ！まねっこ勝負は、ぼくの勝ち〜。\nもう一回、やってみる？'),
    ...rm('jk'), ['look'],
    ...N('（舞台を調べると、もう一度、勝負できる）'),
    ['bgm', 'resume'],
  ];
  // i … 何番目か・tries … まちがえた 数（2回までは 同じ 動きを もう一度 見せて くれる）
  const move = (i, tries) => later(() => {
    const p = jp();
    if (i >= JEST_MOVES.length) {
      return [
        ['flash'], ['sfx', 'sparkle'],
        ...N('全部、ぴったり、鏡のようにまねできた！', 'お客さんたちから、大きな拍手が起こった！'),
        ['bgm', null],
        ...S(JOKER, 'ぐぬぬ…！ぼくより、まねっこが上手だなんて！\nこうなったら…！'),
        ...rm('jk'), ...bossCome(QJ, 'jq_b_joker', [p, { x: p.x, y: p.y, lift: 3 }], S(JOKER, 'トランプの兵隊、出てこーい！')),
        ...later(() => { const b = at('jq_jester_bossmon'); const cs = [['c0', { x: b.x - 1.6, y: b.y + 0.8 }], ['c1', { x: b.x + 1.6, y: b.y + 0.8 }]]; return [...cs.map(([id]) => put(id, 'mon:jq_m_card', b, { lift: 3, shadow: false })), ...cs.map(([id, q]) => fly(id, { ...q, lift: 0 }, { speed: 5 })), ['sfx', 'run'], W(900), ...rm('c0', 'c1')]; }),
        ...bossSteps(QJ, jestBossTalk), ['look'],
      ];
    }
    const m = JEST_MOVES[i];
    // えらぶ 物は 出す たびに ならびを かえる（正しい 物が いつも 同じ 場所に ない ように）
    const order = m.opts.map((_, k) => k).sort(() => Math.random() - 0.5);
    return [
      ...N(`${i + 1}つ目。ジョーカーの動きを、よく見て！`),
      ...m.see.flatMap(([dx, dy, lift]) => [['sfx', 'step'], go('jk', { x: p.x + dx, y: p.y + dy, lift: p.lift + lift }, { speed: 4.4, keepDir: true }), W(120)]), W(250),
      ['choice', `${pro.name}は、どう動く？`, order.map((k) => m.opts[k]), order.map((k) => (k === m.ok ? [['sfx', 'item'], ...N('ぴったり！'), ...move(i + 1, tries)]
        : tries < 2 ? [['sfx', 'cancel'], ...S(JOKER, m.why, `おまけだよ〜。もう一回、見せてあげる。\n（あと${2 - tries}回まで）`), ...move(i, tries + 1)] : miss(m.why)))],
    ];
  });
  return [
    ...N('カジノの舞台に、ジョーカーが、ぴょんと飛び出してきた！'),
    ...later(() => { const p = jp(); return [['bgm', 'festival'], look({ x: p.x, y: p.y + 0.6 }), put('jk', 'mon:jq_b_joker', p, { lift: 4, shadow: false, scale: 1.35 }), go('jk', p, { speed: 5, keepDir: true }), ['shake']]; }),
    ...S(JOKER, 'ヒッヒッ！ぼくと、逆さま鏡の、まねっこ勝負だよ〜！', 'ぼくが右へ動いたら、きみは左。左なら、右。\nジャンプは、一緒にジャンプ！順番も、ちゃんとまねしてね〜。'),
    ...move(0, 0),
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
const lampText = (lamps) => `ランプ ${lamps.map((v, i) => `${i + 1}${v ? '●' : '○'}`).join('　')}`;
// からくりゲームの 上に ならぶ 4つの ランプ（●ついて いる・○きえて いる と 同じ）
const LAMP_IDS = [0, 1, 2, 3].map((i) => `lp${i}`);
const lampRow = (lamps) => lamps.map((v, i) => put(`lp${i}`, `mon:jq_lamp_${v}`, at('jq_gamer_machine', -1.5 + i, 0), { lift: 1.9, shadow: false }));
const gamerHost = (x) => {
  const pro = jqPro(x, QG);
  const st = stageOf(x, QG);
  if (st === 5) return S(PIKO, 'ゲームコーナーは、今日も大にぎわい！', '大魔王も、ゲームの中で、元気にしてるよ。\nたまに、画面から手をふってくれるんだ！');
  if (st === 4) {
    return [
      ...S(PIKO, '大魔王を、やっつけたの！？すごい！'),
      ...later(() => {
        const m = at('jq_gamer_machine');
        const folk = [['p0', 'boy', { x: m.x - 1.6, y: m.y + 1.2 }], ['p1', 'girl', { x: m.x, y: m.y + 1.6 }], ['p2', 'woman', { x: m.x + 1.6, y: m.y + 1.2 }]];
        return [
          ['bgm', 'festival'], look({ x: m.x, y: m.y + 0.4 }), ...lampRow([1, 1, 1, 1]), ...folk.map(([id, sp, p]) => put(id, sp, { x: p.x - 1, y: p.y + 4 }, { dir: 'up' })), ...folk.map(([id, , p]) => fly(id, p, { speed: 4 })), W(1200),
          ...N('からくりゲームのランプが、「ゲームクリア！」と、ぴかぴか光っている。'), ...hop(folk.map(([id]) => id), folk.map(([, , p]) => p), 2), ...S('湯上がりの人たち', '次は、わたしにやらせて！\nぼくも、ぼくも！'),
          put('ma', 'mon:jq_b_pico', { x: m.x, y: m.y - 0.2 }, { lift: 1, shadow: false }), ...hop(['ma'], [{ x: m.x, y: m.y - 0.2 }], 1), ...S(MAOU, 'ピコ…。また遊びに来てね、名人…。'), ...rm('ma', ...LAMP_IDS), ...uncast(folk), ['look'],
        ];
      }),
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
    ...(pro ? S(PIKO, `…あれ？${pro.name}、${nowJob(pro, QG) ? 'ゲームの名人' : 'ゲーム、得意'}でしょ！\n目を見れば分かるよ。お願い、クリアして！`) : S(PIKO, 'ゲームの得意な人が、いてくれたらなあ…。')),
    ...askTake(x, QG, PIKO, 'からくりゲームを直すのを、手伝う？',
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
  win: [...later(() => { const b = at('jq_gamer_bossmon'); return [put('b', 'mon:jq_b_pico', b), ['sfx', 'item'], go('b', { ...b, lift: 1.2 }, { speed: 2 }), put('s', 'mon:jq_smoke', b, { lift: 1.2, shadow: false }), ...rm('b'), W(300), ...rm('s')]; }), ...N('大魔王は、ピコピコ…と音を立てて、小さくなっていく。', '画面の中へ、すうっと吸い込まれていった！'), ...S(MAOU, 'ゲ、ゲームオーバー…。')],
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
    ['sfx', 'cancel'], ...lampRow(lamps),
    ...N(lampText(lamps), '…おせる回数が、なくなった。\n「ゲームオーバー」'),
    ...S(PIKO, 'おしい！攻略本には、\n「ボタンは、そのランプと、両どなりを変える」って書いてあったよ。'),
    ...N('（ゲーム機を調べると、ステージ1から、また遊べる）'),
    ...rm(...LAMP_IDS), ['look'], ['bgm', 'resume'],
  ];
  const clear = (s) => (s + 1 < GAMER_STAGES.length
    ? [['sfx', 'item'], ...N('ステージクリア！', `次は、ステージ${s + 2}！`), ...stage(s + 1)]
    : [
      ['flash'], ['sfx', 'sparkle'],
      ...N('ランプが、全部ついた！', '画面に「オールクリア！」の文字が、きらきら光った！'),
      ...later(() => {
        const m = at('jq_gamer_machine');
        return [['bgm', null], ...[0, 1, 2].flatMap(() => [...lampRow([0, 1, 0, 1]), W(160), ...lampRow([1, 0, 1, 0]), W(160)]), ...N('…と思ったら、画面が、ぐにゃりとゆがんだ！'), ...rm(...LAMP_IDS),
          ...bossCome(QG, 'jq_b_pico', [{ x: m.x, y: m.y - 0.2, lift: 0.8 }, { x: m.x + 0.4, y: m.y + 0.8, lift: 1.8 }], S(MAOU, 'ピコピコ！クリアされたら、もうゲームの中にいる意味はない！\n外の世界も、ぜーんぶ、ぼくのステージにしてやる！'), { sfx: 'rumble' })];
      }),
      ...bossSteps(QG, gamerBossTalk), ['look'],
    ]);
  // 1回 おす（lamps … 今の ランプ・left … のこりの 回数）
  const press = (s, lamps, left) => [
    ...lampRow(lamps), ['showMon', `jq_panel_${lamps.join('')}`], W(120),
    ['choice', `${lampText(lamps)}\nどのボタンをおす？（あと${left}回）`, [...GAMER_BUTTONS, 'やめる'], [...GAMER_BUTTONS.map((_, k) => [['sfx', 'click'], ['showMon', null], ...later(() => {
      const next = gamerPress(lamps, k);
      if (next.every((v) => v)) return [...lampRow(next), ['sfx', 'item'], ...N(`${lampText(next)}\n全部ついた！`), ...clear(s)];
      if (left <= 1) return over(next);
      return press(s, next, left - 1);
    })]), [['showMon', null], ...rm(...LAMP_IDS), ['look'], ['bgm', 'resume']]]],
  ];
  const stage = (s) => [
    ...N(`ステージ${s + 1}。おせるのは、${GAMER_STAGES[s].moves}回まで。`),
    ...press(s, GAMER_STAGES[s].start, GAMER_STAGES[s].moves),
  ];
  return [
    ...N('からくりゲーム「光のパネル」に、赤いボタンをはめた。', 'ピコーン！画面に、明かりがついた！'),
    ...later(() => { const m = at('jq_gamer_machine'); return [['bgm', 'festival'], look({ x: m.x, y: m.y + 1.6 }), ...lampRow(GAMER_STAGES[0].start)]; }),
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
      ...later(() => {
        const h = at('jq_okan_host');
        const pot = { x: h.x - 0.4, y: h.y + 3 }, from = (p) => ({ x: Math.min(h.x + 1.1, Math.max(h.x - 1.1, p.x)), y: p.y + 4 }); // 南の 通りから 来る（川の 水と 家を さける）
        const folk = [['p0', 'fisher', { x: pot.x - 1.8, y: pot.y }], ['p1', 'boy', { x: pot.x - 1, y: pot.y + 1.2 }], ['p2', 'elder', { x: pot.x + 1, y: pot.y + 1.2 }], ['p3', 'girl', { x: pot.x + 1.8, y: pot.y }]];
        return [
          ['bgm', 'festival'], look({ x: h.x, y: h.y + 2 }), put('pot', 'mon:jq_pot_lit', pot), ...folk.map(([id, sp, p]) => put(id, sp, from(p))), ...folk.map(([id, , p]) => fly(id, p, { speed: 4 })), W(1300), ['sfx', 'horn'],
          ...['c9b_dish_meat', 'c9b_dish_soup', 'c9b_dish_meat', 'c9b_dish_cake'].map((a, i) => put(`d${i}`, `mon:${a}`, folk[i][2], { lift: 1.4, shadow: false })), ...hop(folk.map(([id]) => id), folk.map(([, , p]) => p), 2),
          ...N('大なべのごちそうから、いいにおいが、港じゅうに広がっていく…。'), ...S('漁師のガンさん', 'うめえ！ウメばあちゃんのごちそうは、港一だ！'), ...S('港の子のナミ', 'ちびっこたち、ずっとにこにこしてたよ！'),
          ...uncast(folk), ...rm('pot', 'd0', 'd1', 'd2', 'd3'), ['look'],
        ];
      }),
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
    ...(pro ? S(SHIONE, `…おや、${pro.name}！あんた、${nowJob(pro, QO) ? 'おかん' : '世話上手'}だね？\nその顔を見れば分かるよ。港の段取りを、手伝っておくれ！`) : S(SHIONE, '段取り上手な、お母さんみたいな人が、いてくれたらねえ…。')),
    ...askTake(x, QO, SHIONE, '大漁まつりの準備を、手伝う？',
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
const OKAN_SEA = { x: 16.5, y: 22.3 }; // 川の 出口の 海（大イカが 上がる・しずむ 所。川に 水が ない 時も ある 時も 同じ）
const okanBossTalk = {
  pre: [],
  win: [...later(() => {
    const b = at('jq_okan_bossmon'), sea = OKAN_SEA;
    const pl = () => [put('s', 'mon:jq_splash', sea, { shadow: false }), ['sfx', 'splash'], W(450), ...rm('s')];
    return [put('b', 'mon:jq_b_squid', b), go('b', [{ x: b.x, y: b.y + 1.4, lift: 2.4 }, { ...sea, lift: 0 }], { speed: 5 }), ...rm('b'), ...pl(), ...N('大イカは、目を回して、海の中へ、ぶくぶくしずんでいった。'),
      ...pl(), put('b', 'mon:jq_b_squid', sea), ...hop(['b'], [sea], 1), ...N('…と思ったら、ぷかりとうかんで、ぺこりと頭を下げた。'),
      put('si', 'woman', { x: b.x + 1.2, y: b.y - 6 }), ['sfx', 'run'], go('si', { x: b.x + 1.2, y: b.y }, { speed: 5 }), ...S(SHIONE, 'こら！もう、いけすを荒らすんじゃないよ！'), ...rm('b', 'si')];
  })],
  lose: [...N('大イカは、さん橋の上で、足をくねくねさせている…。'), ...S(SHIONE, '（すみをためたら、大しぶきが来るよ！\n守りが下がったら、すぐ元にもどして！）')],
};
const okanChores = (x) => {
  const st = stageOf(x, QO);
  if (st >= 3) return N('港の当番の黒板だ。', '4人の名前が、仕事の横に、きちんと書いてある。');
  if (st < 2) return N('港の当番の黒板だ。', x.flag(F(QO, 'on')) ? '（まずは、港の様子を調べよう）' : 'まだ、何も書いていない。');
  const pro = jqPro(x, QO);
  if (!pro) return [...N('港の当番の黒板だ。', '手伝いの4人が、だれが何をするかで、もめている…。'), ...need(QO)];
  // 手伝いの 4人（黒板の 前に ならぶ。仕事を もらうと 持ち場へ 走る）
  const HP = () => { const b = at('jq_okan_chores'); return OKAN_HELPERS.map((_, i) => ({ x: b.x + (i % 2) * 1.4, y: b.y + 1.7 + (i >> 1) * 1.2 })); }; // 2人ずつ 2れつ（川の 東の 岸）
  const JOB_AT = () => { const b = at('jq_okan_chores'); return [{ x: b.x + 3.4, y: b.y - 4.2, lift: 1.5 }, /* 屋根の はし */ { x: b.x - 4.5, y: b.y + 0.4 }, { x: b.x + 2.8, y: b.y - 1.6 }, { x: b.x + 3.6, y: b.y + 1.4 }]; };
  const jobPath = (i) => { const j = JOB_AT()[i], b = at('jq_okan_chores'); return i === 1 ? [{ x: b.x, y: b.y - 1 }, { x: j.x, y: b.y - 1 }, j] : j; }; // 大なべは 川の 向こう … 橋を わたる
  const HSP = ['fisher', 'carpenter', 'elder', 'girl'];
  const helpersGone = OKAN_HELPERS.map((_, i) => `h${i}`);
  const miss = (why) => [
    ['sfx', 'cancel'], ...later(() => [...HP().map((p, i) => fly(`h${i}`, p, { speed: 5 })), ['shake']]),
    ...N(why),
    ...S(SHIONE, 'あらら…。\nみんなの得意と苦手を、よく思い出してごらん。'),
    ...N('（黒板を調べると、最初から配り直せる）'), ...rm(...helpersGone), ['look'],
    ['bgm', 'resume'],
  ];
  // 仕事 i を、まだ 配って いない 人に 配る（used … 配った 人の 番号）
  const give = (i, used) => {
    if (i >= OKAN_CHORES.length) {
      return [
        ...later(() => { const j = JOB_AT(); const b = at('jq_okan_chores'); return [look({ x: b.x, y: b.y - 1.6 }), ...[1, 2, 0, 3].flatMap((k, n) => [put(`w${n}`, `mon:${['c9cd_bucket', 'jq_pot', 'jq_wash_1', 'jq_ball_r'][n]}`, { x: j[n].x + 1, y: j[n].y }, { lift: j[n].lift || 0 }), ['sfx', 'item'], fly(`h${k}`, [0.4, 0, 0.4, 0].map((u) => ({ ...j[n], lift: (j[n].lift || 0) + u })), { speed: 2 }), W(250)]), ['sfx', 'sparkle']]; }),
        ...N('リクが屋根をふき、ウメばあちゃんが大なべをかきまぜ、\nガンさんが洗たく物を運び、ナミちゃんがちびっこと遊んでいる。', 'みんな、てきぱきと動いて、港が、みるみるぴかぴかになった！'),
        ...later(() => {
          const b = at('jq_okan_bossmon');
          return [['bgm', null], ['shake'], look(b), put('sp', 'mon:jq_splash', OKAN_SEA, { shadow: false }), ['sfx', 'splash'], ...N('そのとき、海から、大きな水しぶきが上がった！'),
            ...bossCome(QO, 'jq_b_squid', [{ ...OKAN_SEA, lift: 0 }, { x: b.x, y: b.y + 1.4, lift: 2.8 }], S(SQUID, 'ぷしゅー…。いいにおい…。\nその大なべ、ぜーんぶ、よこすイカー！'), { sfx: 'splash' }), ...rm('sp', ...helpersGone, 'w0', 'w1', 'w2', 'w3')];
        }),
        ...bossSteps(QO, okanBossTalk), ['look'],
      ];
    }
    const ch = OKAN_CHORES[i];
    const left = OKAN_HELPERS.map((_, k) => k).filter((k) => !used.includes(k));
    const send = (k) => [['sfx', 'step'], ...N(`${OKAN_HELPERS[k].name}「任せて！」`), ...later(() => [fly(`h${k}`, jobPath(i), { speed: 5 }), W(300)])];
    // さいごの 1人は 選ばせない（選たくしが 1つ だけの まどを 出さない）
    if (left.length === 1) return [...N(`「${ch.name}」は、残った${OKAN_HELPERS[left[0]].name}に、たのもう。`), ...send(left[0]), ...give(i + 1, [...used, left[0]])];
    return [['choice', `「${ch.name}」は、だれにたのむ？`, [...left.map((k) => OKAN_HELPERS[k].name), 'やめる'], [...left.map((k) => (k === ch.ok
      ? [...send(k), ...give(i + 1, [...used, k])]
      : miss(ch.why[k]))), [...rm(...helpersGone), ['look'], ['bgm', 'resume']]]]];
  };
  return [
    ...later(() => { const b = at('jq_okan_chores'), hp = HP(); return [look({ x: b.x, y: b.y + 1.2 }), ...hp.map((p, i) => put(`h${i}`, HSP[i], { x: p.x, y: p.y + 4 }, { dir: 'up' })), ...hp.map((p, i) => fly(`h${i}`, p, { speed: 4 })), W(1200)]; }),
    ...N('港の当番の黒板の前に、手伝いの4人が集まってきた。'),
    ...OKAN_HELPERS.flatMap((h, i) => [...later(() => [turn(`h${i}`, 'down'), ...hop([`h${i}`], [HP()[i]], 1)]), ...S(h.name, h.intro)]),
    ['bgm', 'festival'],
    ...S(pro.name, 'よーし、みんな、聞いておくれ！\n得意なことを、得意な人に。仕事を配るよ！'),
    ...give(0, []),
  ];
};
const okanBoss = bossSpot(QO, { name: '大イカ', again: ['すみはきの大イカが、さん橋の上で、大なべをねらっている！'], ...okanBossTalk });
const okanFeast = () => S('ごちそうを食べる漁師', 'こんなにうまい大漁まつりは、初めてだ！', '当番表どおりに動いたら、仕事が、あっという間に終わったんだよ。');
const okanKids = () => S('港のちびっこ', 'ナミおねえちゃんと、かくれんぼしたの！', 'リクおにいちゃんも、こわくなかったよ！');

// ───────────── だいほんの 一らん ─────────────
export const JQ3_SCRIPTS = {
  jq_jester_host: jestHost, jq_jester_box: jestBox, jq_jester_gulls: jestGulls, jq_jester_stairs: jestStairs, jq_jester_mirror: jestMirror,
  jq_jester_stage: jestStage, jq_jester_boss: jestBoss, jq_jester_friend: jestFriend, jq_jester_fans: jestFans,
  jq_gamer_host: gamerHost, jq_gamer_book: gamerBook, jq_gamer_bats: gamerBats, jq_gamer_cave_in: gamerCaveIn, jq_gamer_pipe: gamerPipe,
  jq_gamer_machine: gamerMachine, jq_gamer_boss: gamerBoss, jq_gamer_kids: gamerKids,
  jq_okan_host: okanHost, jq_okan_laundry: okanLaundry, jq_okan_merman: okanMerman, jq_okan_cave_in: okanCaveIn, jq_okan_pen: okanPen,
  jq_okan_laundry2: () => N('洗い立ての、きれいな洗たく物だ。', 'お日様の、いいにおいがする。'), jq_okan_pot2: () => N('まつりの大なべだ。', 'エビに、貝に、魚…。ごちそうが、ぐつぐつ煮えている。'),
  jq_okan_chores: okanChores, jq_okan_boss: okanBoss, jq_okan_feast: okanFeast, jq_okan_kids: okanKids,
};
// パーティーの みんなで 見る（戦い・小さな ダンジョンへ 入る・見せ場・ごほうびを もらう 所）
export const JQ3_STORY_SCRIPTS = [
  'jq_jester_host', 'jq_jester_gulls', 'jq_jester_stairs', 'jq_jester_stage', 'jq_jester_boss',
  'jq_gamer_host', 'jq_gamer_bats', 'jq_gamer_cave_in', 'jq_gamer_machine', 'jq_gamer_boss',
  'jq_okan_host', 'jq_okan_merman', 'jq_okan_cave_in', 'jq_okan_chores', 'jq_okan_boss',
];
