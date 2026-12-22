// 職業クエスト 2.0（docs/plan-job-quests-v2.md の 1）の だいほん（data/sidequests-family.js で FAMILY_SCRIPTS に まぜる）
// 表と きまりは data/job-quests.js・人と 物と 小さな ダンジョンは maps/job-quests.js
//
// ・どの クエストも ① 出会い（たのむ 人）→ ② 調べる 3か所 → ③ 見せ場 → ④ ボス → ⑤ 結末（たのむ 人に 知らせる）
// ・すすみは リーダーの フラグ（run.owner。家族で 遊ぶ 時も 今の たのまれごとと 同じ）。ふつうの 品と お金は いっしょに いる みんなに
// ・ボスは 負けても よい 戦い（loseOk）。勝ち・負けは run.lastBattle（world/scripts.js の 'battle'）で 見る。負けたら「もう一度」
// ・答え（作る 人むけ。家族への 報告には 書かない）:
//   戦士 … 熱する → たたく → 冷やす → とぐ / 僧侶 … 手紙と 話が 合う ゆうれい / 魔法使い・武闘家・旅芸人・会社員 … data/jq-puzzles.js
import { S, N } from './fq-common.js';
import { JQ_BY_LINE, jqPro } from './job-quests.js';
import { F, stageOf, need, dirty, clueGot, rewardSteps, entry, bossSteps, bossSpot, orderPick } from './jq-kit.js';
// 2回目の 6こ（J2）・3回目の 4こ（J3）
import { JQ2_SCRIPTS, JQ2_STORY_SCRIPTS } from './job-quests2-scripts.js';
import { JQ3_SCRIPTS, JQ3_STORY_SCRIPTS } from './job-quests3-scripts.js';
// 第135回 F3 で 作り直した 5こ
import { JQP_SCRIPTS, JQP_STORY_SCRIPTS } from './job-quests-play.js';

// ═════════════ 戦士: 竜守りの村の、雪山の暴れ大将 ═════════════
const QW = JQ_BY_LINE.war;
const GAN = QW.who;
export const WAR_FORGE = ['砥石で、とぐ', '水に入れて、冷やす', '炉で、赤くなるまで熱する', 'ハンマーで、たたいてまっすぐにする'];
export const WAR_FORGE_ANSWER = [2, 3, 1, 0];
const WAR_WHY = {
  0: '…いや、折れた所をつなぐ前にといでも、刀は一本にもどらない。',
  1: '…いや、まだ熱くない刀を水に入れても、何も変わらない。',
  2: '…いや、もう一度熱すると、せっかく直した形がやわらかくなってしまう。',
  3: '…いや、冷たいままたたくと、刀がもっと割れてしまう！',
};
const warHost = (x) => {
  const pro = jqPro(x, QW);
  const st = stageOf(x, QW);
  if (st === 5) return S(GAN, 'あの夜から、雪山は静かなもんじゃ。', '子どもたちも、外で元気に遊べる。\nこの村の守り刀は、あんたの心の中にもあるんじゃよ。');
  if (st === 4) {
    return [
      ...S(GAN, 'なんと…あの暴れ大将を、追い払ったのか！'),
      ['fade', 'out'], ['bgm', 'festival'], ['wait', 600], ['fade', 'in'],
      ...N('村の人たちが、広場に集まってきた。', '直った柵の前で、子どもたちが、雪だるまを作っている…。'),
      ...S(GAN, 'この守り刀は、もう一度、村の門にかざろう。', 'じゃが、本当に村を守ってくれたのは、あんたたちじゃ。'),
      ...(pro ? S(pro.name, '剣は、振り回すためじゃなくて、だれかを守るためにあるんだ。') : []),
      ['takeItem', 'jq_war_blade', 1],
      ...S(GAN, 'これは、守り刀に昔から結んであったお守りじゃ。\nそれと、わしが若いころに見つけた、不思議な種もあげよう。'),
      ...rewardSteps(QW),
      ['bgm', 'resume'],
    ];
  }
  if (st === 3) return S(GAN, '鍛え直した守り刀…青く光っておる。', '暴れ大将は、雪のほら穴の奥のねどこに、もどってきておるはずじゃ。\n呪文はききにくいが、剣ならとどく！');
  if (st === 2) {
    return [
      ...S(GAN, '折れた剣の先と、守り刀のさや…それに、あの足跡。\nやはり、暴れ大将のしわざじゃな。'),
      ...S(GAN, '村の鍛冶場の炉で、守り刀を鍛え直してくれんか。\n剣のことが分かる者でないと、うまくいかん。'),
      ...(pro ? S(GAN, `${pro.name}なら、きっとできる！`) : need(QW)),
    ];
  }
  if (st === 1) {
    const left = [!x.flag(F(QW, 'c1')) && '村の南のこわれた柵', !x.flag(F(QW, 'c2')) && '村の西の雪原の道', !x.flag(F(QW, 'c3')) && '雪のほら穴の奥'].filter(Boolean);
    return S(GAN, `まだ見ていない所は…${left.join('・')}じゃ。`, '雪のほら穴は、村の西の、雪原の外れにある。');
  }
  return [
    ...S(GAN, 'おお、旅の人か…。わしはガンロク。昔は、この村の門番だった。'),
    ...S(GAN, 'このごろ、夜になると、雪山から大きな魔物が下りてきて、\n柵をこわしたり、まき置き場をあらしたりするんじゃ。'),
    ...S(GAN, 'わしは、村の守り刀でたちむかったが…\n刀は折れて、わしも、このざまじゃ。'),
    ...(pro ? S(GAN, `…ん？${pro.name}、あんた、剣の使い手じゃな？\nその手を見れば分かる。どうか、力をかしてくれんか。`) : S(GAN, 'だれか、剣に詳しい者がいてくれたら…。')),
    ['choice', '村を守るのを、手伝う？', ['手伝う', 'またこんど'], [
      [
        ['flag', F(QW, 'on')], ['sync'], dirty,
        ...S(GAN, 'ありがたい！', 'まずは、村の南のこわれた柵を見てくれ。\nそれから、村の西の雪原と、雪のほら穴じゃ。'),
        ...S(GAN, '折れた刀の先は、雪原のどこかに落ちたはずじゃ。'),
      ],
      S(GAN, 'そうか…。気が向いたら、また来ておくれ。'),
    ]],
  ];
};
const warFence = (x) => {
  if (!x.flag(F(QW, 'on'))) return N('村の南の柵だ。', '太い丸太が、何本もへし折られている…。');
  if (x.flag(F(QW, 'c1'))) return N('こわれた柵だ。', '大きな足跡が、雪原の西のほうへ続いている。');
  return [
    ...N('村の南の柵だ。太い丸太が、何本もへし折られている…。'),
    ['shake'],
    ...N('雪の上に、大きな足跡がある。\n…人の足の、三つぶんはありそうだ！', '柵のとげに、白くて長い毛が引っかかっている。'),
    ...N('足跡は、雪原の西のほうへ続いている。'),
    ...clueGot(x, QW, 'c1'),
  ];
};
const warWolves = (x) => {
  if (x.flag(F(QW, 'c2'))) return null;
  return [
    ...N('氷オオカミたちが、道をふさいでいる！', '足元の雪の中で、何かがきらりと光った。'),
    ['bgm', null], ['battle', 'jq_war_road'], ['bgm', 'resume'],
    ...N('氷オオカミたちは、雪山のほうへにげていった。'),
    ...N('雪の中に、折れた剣の先がうまっている！\n重くて、とてもいい鉄だ。'),
    ['item', 'jq_war_tip', 1],
    ...clueGot(x, QW, 'c2'),
  ];
};
const warCaveIn = entry('jq_war_cave_in', ['雪原の外れの、雪のほら穴だ。', '中から、ひゅうひゅうと冷たい風がふいてくる…。']);
const warNest = (x) => {
  if (!x.flag(F(QW, 'on'))) return N('枯れ草と雪でできた、大きなねどこだ。');
  if (x.flag(F(QW, 'c3'))) return N('大きなねどこだ。', x.flag(F(QW, 'boss')) ? 'もう、だれもいない。' : '白い毛が、たくさん落ちている。');
  return [
    ...N('枯れ草と雪でできた、大きなねどこだ。', '…今は、だれもいない。'),
    ...N('ねどこの中に、竜の模様がほってある、刀のさやがある。\n村の守り刀のさやだ！'),
    ['item', 'jq_war_sheath', 1],
    ...N('ほら穴のかべに、大きなつめのあとがある。\nここの主は、夜になるともどってくるらしい…。'),
    ...clueGot(x, QW, 'c3'),
  ];
};
const warForge = (x) => {
  const st = stageOf(x, QW);
  if (st >= 3) return N('村の鍛冶場の炉だ。', '火が、ぱちぱちと元気に燃えている。');
  if (st < 2) return N('村の鍛冶場の炉だ。', x.flag(F(QW, 'on')) ? '（まずは、手掛かりを集めよう）' : '火が、小さく燃えている。');
  const pro = jqPro(x, QW);
  const head = N('村の鍛冶場の炉だ。', '折れた剣の先と、ガンロクの守り刀を、並べておいた。');
  if (!pro) return [...head, ...N('…でも、どうやって刀を鍛え直せばいいのか、分からない。'), ...need(QW)];
  const wrong = (k) => [
    ...S(pro.name, WAR_WHY[k]),
    ['sfx', 'hammer'],
    ...N('（もう一度、初めからやり直そう）'),
  ];
  const ok = [
    ['fade', 'out'], ['sfx', 'hammer'], ['wait', 400], ['sfx', 'hammer'], ['wait', 400], ['sfx', 'hammer'], ['fade', 'in'],
    ...N('カン！カン！カン！', 'ジュウッ…！', 'シャッ、シャッ…。'),
    ['flash'], ['sfx', 'sparkle'],
    ...N('折れていた守り刀が、一本につながった！\n刃が、青く光っている…！'),
    ['takeItem', 'jq_war_tip', 1],
    ['item', 'jq_war_blade', 1],
    ['flag', F(QW, 'skill')], ['sync'], dirty,
    ...S(pro.name, 'これで、暴れ大将とも戦える。', '雪のほら穴の奥へ、もう一度行ってみよう。'),
  ];
  return [
    ...head,
    ...S(pro.name, '刀を鍛え直すには、順番が大事なんだ。\nよく考えて、一つずつやろう。'),
    ...orderPick('刀を鍛え直す', WAR_FORGE, WAR_FORGE_ANSWER, [], wrong, ok),
  ];
};
const warBoss = bossSpot(QW, {
  name: '暴れ大将', again: ['ねどこに、大きなイエティがもどってきている！\n雪山の暴れ大将だ！'],
  win: [...N('暴れ大将は、ほら穴の奥の、もっと奥へにげていった。', 'もう、村には下りてこないだろう…。')],
  lose: [...N('暴れ大将は、ゴオオ…とうなって、ねどこに座りこんだ。'), ...S(GAN, '（大きく息をすったら、岩なだれがくる…。\nその時は、守りを固めるんじゃ！）')],
});
const warKid = (x) => S('村の子ども', '見て！柵が、前よりがんじょうになったんだよ！', 'もう、夜もこわくないもん。');
const warYouth = () => S('見張りの若者', 'ぼくも、いつか、守り刀をにぎれるくらい、強くなります！', '毎日、ガンロクさんに、けいこをつけてもらってるんです。');

// ═════════════ 僧侶: ルミナの町の、ねむれない地下墓地 ═════════════
const QP = JQ_BY_LINE.pri;
const TOM = QP.who;
const RILA = 'ゆうれいのリラ';
const priHost = (x) => {
  const pro = jqPro(x, QP);
  const st = stageOf(x, QP);
  if (st === 5) return S(TOM, '夜の泣き声は、もう聞こえんよ。', 'リラのお墓には、町の女の子が、毎日白い花を持ってきてくれる。\nありがたいことじゃ。');
  if (st === 4) {
    return [
      ...S(TOM, 'そうか…リラは、やっと、ねむれたんじゃな。'),
      ['fade', 'out'], ['wait', 700], ['fade', 'in'],
      ...N('町の西のお墓に、白い花が、たくさんそなえられた。', '夜の風が、優しく花をゆらしている…。'),
      ...S(TOM, '手紙を書いた人は、ずっと昔に、遠い町へひっこした、リラの友達でな。\n毎年、白い花を持ってくると、約束しておったそうじゃ。'),
      ...S(TOM, 'これからは、わしが、その約束を守っていこう。', 'これは、教会に古くから伝わるロザリオじゃ。\nあんたが持っていておくれ。'),
      ...(pro ? S(pro.name, '祈りは、生きている人の心も、暖かくするんだね。') : []),
      ['takeItem', 'jq_pri_letter', 1],
      ...rewardSteps(QP),
    ];
  }
  if (st === 3) return S(TOM, 'リラが、教えてくれたのか…。', '地下墓地の奥で、古いがいこつの王が目をさまして、\nみんなをねむらせないでいる…？聖なる光で、鎮めておくれ！');
  if (st === 2) {
    return [
      ...S(TOM, '地下墓地で、幽霊が3人も出てきたじゃと！？', 'その中に、本当のリラがいるはずじゃ。\n手紙をよく読んで、見抜いておくれ。'),
      ...S(TOM, '幽霊に祈りを届けるには、神の言葉を知る人でないと…。'),
      ...(pro ? S(TOM, `${pro.name}なら、きっと届く。`) : need(QP)),
    ];
  }
  if (st === 1) {
    const left = [!x.flag(F(QP, 'c1')) && '教会の中の古い木の箱', !x.flag(F(QP, 'c2')) && '町の西の古いお墓', !x.flag(F(QP, 'c3')) && '地下墓地の燭台'].filter(Boolean);
    return S(TOM, `まだ見ていない所は…${left.join('・')}じゃ。`, '地下墓地への入り口は、町の西の、古いお墓の北の、われめじゃよ。');
  }
  return [
    ...S(TOM, 'わしは、この町の墓守のトマス。', 'このごろ、夜になると、町の西の古いお墓から、\nしくしくと、泣き声が聞こえるんじゃ。'),
    ...S(TOM, '町の子どもたちは、こわがって、夜にねむれん。\nお墓の下の地下墓地で、何かが起きておるのかもしれん…。'),
    ...(pro ? S(TOM, `おや、${pro.name}は、神に仕える人じゃな？\nどうか、ねむれない魂を、優しく送ってやってくれんか。`) : S(TOM, 'だれか、祈りの言葉を知っておる人は、おらんかのう…。')),
    ['choice', '地下墓地のことを、調べる？', ['調べる', 'またこんど'], [
      [
        ['flag', F(QP, 'on')], ['sync'], dirty,
        ...S(TOM, 'ありがとう…！', 'まずは、教会の中の、古い木の箱を見ておくれ。\n昔、お墓に届いた手紙が、しまってあるはずじゃ。'),
        ...S(TOM, '町の西のお墓には、このごろ、魔物がうろついておる。気をつけてな。'),
      ],
      S(TOM, 'そうか…。また、来ておくれ。'),
    ]],
  ];
};
const priBox = (x) => {
  if (!x.flag(F(QP, 'on'))) return N('教会の、古い木の箱だ。', 'かぎがかかっている。');
  if (x.flag(F(QP, 'c1'))) return N('教会の、古い木の箱だ。', '昔の手紙が、たくさんしまってある。');
  return [
    ...N('教会の、古い木の箱だ。', '…かぎが、こわれて開いている。中に、古い手紙がたくさん入っている。'),
    ...N('一番上の手紙に、こう書いてある。'),
    ...N('「白い花の好きな、リラへ。\nきみのお墓に、毎年、白い花を持ってくるよ。約束だ」'),
    ['item', 'jq_pri_letter', 1],
    ...N('（リラは、白い花が好きだったんだ…）'),
    ...clueGot(x, QP, 'c1'),
  ];
};
const priSkel = (x) => {
  if (x.flag(F(QP, 'c2'))) return null;
  return [
    ...N('がいこつ剣士たちが、お墓の周りを、うろうろしている！', '「…ねむれない…ねむれない…」'),
    ['bgm', null], ['battle', 'jq_pri_road'], ['bgm', 'resume'],
    ...N('がいこつ剣士たちは、カタカタと音を立てて、土の中へもどっていった。'),
    ...N('近くのお墓の石が、まっぷたつに割れている…。\n「リラ、ここにねむる」と、ほってある。', '割れ目から、地下へ、冷たい風がふいている。'),
    ...clueGot(x, QP, 'c2'),
  ];
};
const priCrack = entry('jq_pri_crack', ['古いお墓の北の、地面の大きなわれめだ。', '石の階段が、地下へ続いている…。']);
const priAltar = (x) => {
  const st = stageOf(x, QP);
  if (!x.flag(F(QP, 'on'))) return N('古い燭台だ。');
  if (st >= 3) return N('燭台の火が、暖かく燃えている。');
  if (!x.flag(F(QP, 'c3'))) {
    return [
      ...N('地下墓地の、古い燭台だ。', '火が消えて、冷たくなっている…。'),
      ['sfx', 'wind'], ['shake'],
      ...N('…「しくしく…しくしく…」', 'どこからか、女の子の泣き声が聞こえる！'),
      ...N('ぼうっと、青白い光が3つ、浮かび上がった…！\n3人の幽霊だ！'),
      ...clueGot(x, QP, 'c3'),
    ];
  }
  return N('火の消えた燭台だ。', '3人の幽霊が、こちらを見ている…。\n（本当のリラは、だれだろう？）');
};
// 3人の ゆうれい（g3 … 白い 花の 子が リラ）
const ghost = (idx) => (x) => {
  const st = stageOf(x, QP);
  if (st < 2) return S('ゆうれい', 'わたしが、リラよ…。\n（手掛かりを、全部集めてから話そう）');
  const lines = [
    ['わたしが、リラよ。', '赤い花が、だいすきなの。\nねえ、赤い花を持ってきてくれたんでしょ？'],
    ['わたしが、リラよ。', '花なんて、きらい。\nそれより、遊びましょ？ひっひっひ。'],
    ['…わたしが、リラ。', 'この白い花…ずっと前に、友達がくれたの。\nでも、もう、だれも来てくれなくて…。'],
  ][idx];
  const pro = jqPro(x, QP);
  if (!pro) return [...S('ゆうれい', ...lines), ...N('幽霊の姿が、ゆらゆらゆれている。\n祈りの言葉が届けば…。'), ...need(QP)];
  const right = idx === 2;
  return [
    ...S('ゆうれい', ...lines),
    ['choice', 'この幽霊に、祈る？', ['祈る', 'やめる'], [
      right ? [
        ['fade', 'out'], ['sfx', 'heal'], ['wait', 600], ['fade', 'in'],
        ...N(`${pro.name}は、燭台に火をともして、優しく祈った…。`),
        ['flash'],
        ...N('ほかの2人の幽霊は、「ちぇっ、ばれたか〜」と言って、すうっと消えた。'),
        ['flag', F(QP, 'skill')], ['sync'], dirty,
        ...S(RILA, 'あったかい…。', 'ありがとう。わたしのこと、思い出してくれたのね。'),
        ...S(RILA, 'でも、ここでは、ねむれないの。\n地下墓地の奥で、古いがいこつの王様が目をさまして、\nみんなをねむらせてくれないの…。'),
        ...S(pro.name, 'わかった。わたしたちが、しずめてくる。'),
      ] : [
        ['sfx', 'cancel'],
        ...N(`${pro.name}は、祈りを唱えた…。`, '…幽霊は「ひっひっひ、ハズレ〜！」と言って、くるくる回った。'),
        ...S(pro.name, 'この幽霊は、リラじゃない…。\n手紙に、何て書いてあったっけ？'),
      ],
      [],
    ]],
  ];
};
const priRila = (x) => (x.flag(F(QP, 'boss'))
  ? S(RILA, 'がいこつの王様も、ねむったわ。', 'わたしも、やっと、ねむれそう…。\nトマスじいさんにも、ありがとうって伝えてね。')
  : S(RILA, '地下墓地の奥…がいこつの王様は、光がきらいなの。', '気をつけてね。'));
const priBoss = bossSpot(QP, {
  name: 'がいこつ王', again: ['地下墓地の奥で、大きながいこつが、玉座に座っている！\nねむれぬ墓のがいこつ王だ！'],
  win: [...N('がいこつ王は、「…ああ…やっと、ねむれる…」とつぶやいて、\n静かに、くずれていった。'), ...S(RILA, 'しずかになった…。ありがとう。')],
  lose: [...N('がいこつ王は、カタカタと笑って、玉座に座りなおした。'), ...S(RILA, '（毒や、目がくらむ呪い…気をつけて！\nがいこつの王様は、光がとても苦手なの）')],
});
const priGirl = () => S('白い花を持った女の子', 'トマスおじいちゃんに、白い花の話を聞いたの。', 'だから、毎日、リラさんのお墓に、お花を持っていくんだ！');

// ───────────── だいほんの 一らん ─────────────
export const JQ_SCRIPTS = {
  jq_war_host: warHost, jq_war_fence: warFence, jq_war_wolves: warWolves, jq_war_cave_in: warCaveIn, jq_war_nest: warNest,
  jq_war_forge: warForge, jq_war_boss: warBoss, jq_war_kid: warKid, jq_war_youth: warYouth,
  jq_pri_host: priHost, jq_pri_box: priBox, jq_pri_skel: priSkel, jq_pri_crack: priCrack, jq_pri_altar: priAltar,
  jq_pri_g1: ghost(0), jq_pri_g2: ghost(1), jq_pri_g3: ghost(2), jq_pri_rila: priRila, jq_pri_boss: priBoss, jq_pri_girl: priGirl,
  // 第135回 F3: 作り直した 5こ（魔法使い・武闘家・旅芸人・会社員・気象予報士）
  ...JQP_SCRIPTS,
  ...JQ2_SCRIPTS,
  ...JQ3_SCRIPTS,
};
// パーティーの みんなで 見る（戦い・小さな ダンジョンへ 入る・ごほうびを もらう 所 … 品は いっしょに いる みんなに）
export const JQ_STORY_SCRIPTS = [
  'jq_war_host', 'jq_war_wolves', 'jq_war_cave_in', 'jq_war_boss',
  'jq_pri_host', 'jq_pri_skel', 'jq_pri_crack', 'jq_pri_boss',
  ...JQP_STORY_SCRIPTS,
  ...JQ2_STORY_SCRIPTS,
  ...JQ3_STORY_SCRIPTS,
];
