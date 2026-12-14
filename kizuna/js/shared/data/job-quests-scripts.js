// 職業クエスト 2.0（docs/plan-job-quests-v2.md の 1）の だいほん（data/sidequests-family.js で FAMILY_SCRIPTS に まぜる）
// 表と きまりは data/job-quests.js・人と 物と 小さな ダンジョンは maps/job-quests.js
//
// ・どの クエストも ① 出会い（たのむ 人）→ ② 調べる 3か所 → ③ 見せ場 → ④ ボス → ⑤ 結末（たのむ 人に 知らせる）
// ・すすみは リーダーの フラグ（run.owner。家族で 遊ぶ 時も 今の たのまれごとと 同じ）。ふつうの 品と お金は いっしょに いる みんなに
// ・ボスは 負けても よい 戦い（loseOk）。勝ち・負けは run.lastBattle（world/scripts.js の 'battle'）で 見る。負けたら「もう一度」
// ・答え（作る 人むけ。家族への 報告には 書かない）:
//   戦士 … 熱する → たたく → 冷やす → とぐ / 魔法使い … 星 → 月 → 太陽（小さく 見える 光から 大きく 見える 光へ）/
//   僧侶 … 白い 花を 持った ゆうれい / 武闘家 … ひびの 真ん中・とがった 岩の 根もと・丸い 岩の 下の すきま /
//   旅芸人 … やさしい あいさつ → にぎやかな ジャグリング → みんなで 歌って おどる /
//   会社員 … 山の 棚・砂の 棚・海の 棚 → 歯車 → 伝票 → スイッチ
import { S, N } from './fq-common.js?v=66e3657414f7';
import { medalSteps } from './story-lab.js?v=66e3657414f7';
import { JQ_BY_LINE, jqf, jqStage, jqPro, jqNeedText, jqCluesDone, JQ_CLUES } from './job-quests.js?v=66e3657414f7';
import { JQ_ENTRIES } from '../maps/job-quests.js?v=66e3657414f7';

const F = jqf;
const stageOf = (x, q) => jqStage((k) => x.flag(k), q);
const need = (q) => N(...jqNeedText(q));
const dirty = ['call', (run) => run.world.markDirty()];

// 調べた（手がかり n/3）
function clueGot(x, q, k) {
  const n = jqCluesDone((f) => x.flag(f), q) + (x.flag(F(q, k)) ? 0 : 1);
  return [
    ['flag', F(q, k)], ['sync'], dirty,
    ['sfx', 'sparkle'],
    ...N(n >= JQ_CLUES.length ? `（手掛かりが、全部そろった！\n${q.who}に、話してみよう）` : `（手掛かり ${n}/3）`),
  ];
}
// ごほうび（★5 アクセサリー・職業の種・お金・小さなメダル・称号）とおわった しるし
function rewardSteps(q) {
  const r = q.reward;
  return [
    ['item', r.item, 1],
    ...(r.goods || []).map(([id, n]) => ['item', id, n]),
    ['gold', r.gold],
    ...medalSteps(q.id, r.medals),
    ['flag', F(q, 'done')], ['sync'], dirty,
    ['sfx', 'sparkle'],
    ['call', (run) => run.say(`★ ${run.owner.char.name}は、称号「${r.title}」を手に入れた！\n（メニューの「クエスト」の、終わったたのまれごとで見られる）`)],
  ];
}
// 小さな ダンジョンの 入り口（入り口の 物に 話す → 中へ）
const entry = (id, look) => (x) => {
  const e = JQ_ENTRIES[id];
  if (!e) return N(...look);
  return [
    ...N(...look),
    ['choice', '中に入る？', ['入る', 'やめる'], [
      [['fade', 'out'], ['sfx', 'door'], ['teleport', e.room, e.x, e.y, 'up'], ['fade', 'in']],
      [],
    ]],
  ];
};
// ボスと 戦う（負けても その場で 立ち上がる。もう一度 話すと また 戦える）
function bossSteps(q, o) {
  return [
    ...o.pre,
    ['bgm', null],
    ['battle', `jq_${q.line}_boss`],
    ['call', async (run) => {
      if (run.lastBattle === 'win') {
        await run.runSteps([['flag', F(q, 'boss')], ['sync'], dirty, ['bgm', 'resume'], ['sfx', 'sparkle'], ...o.win, ...N(`（${q.who}に、知らせよう）`)]);
      } else {
        await run.runSteps([['bgm', 'resume'], ...o.lose, ...N('（負けても、大丈夫。HPとMPは、元にもどった。\n準備をして、もう一度話しかけると、また戦える）')]);
      }
    }],
  ];
}
const bossSpot = (q, o) => (x) => {
  if (x.flag(F(q, 'boss')) || !x.flag(F(q, 'skill'))) return null;
  return [...N(...o.again), ['choice', `${o.name}と戦う？`, ['戦う', 'まだ'], [bossSteps(q, { ...o, pre: [] }), []]]];
};
// 選たくしを じゅんに 選ぶ（list … 全部の 選たくし・answer … 正しい じゅん〈list の 番号〉）。まちがえたら wrong(えらんだ, 正しい) の あと おわり
function orderPick(ask, list, answer, picked, wrong, ok) {
  const i = picked.length;
  if (i >= answer.length) return ok;
  const left = list.map((_, k) => k).filter((k) => !picked.includes(k));
  return [['choice', `${ask}（${i + 1}番目）`, left.map((k) => list[k]), left.map((k) => (k === answer[i] ? orderPick(ask, list, answer, [...picked, k], wrong, ok) : wrong(k, answer[i])))]];
}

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

// ═════════════ 魔法使い: 星読みの里の、とび出した魔導書 ═════════════
const QM = JQ_BY_LINE.mag;
const MADOKA = QM.who;
export const MAG_PAGES = ['太陽のページ', '星のページ', '月のページ'];
export const MAG_ANSWER = [1, 2, 0];
const magHost = (x) => {
  const pro = jqPro(x, QM);
  const st = stageOf(x, QM);
  if (st === 5) return S(MADOKA, '書庫は、すっかり元通り！', '今は、里の子どもたちが、毎日本を読みに来てくれるの。\n魔導書も、静かにねむっているわ。');
  if (st === 4) {
    return [
      ...S(MADOKA, 'おばけが、本の中にもどった…？\n本当に！？'),
      ['fade', 'out'], ['wait', 600], ['fade', 'in'],
      ...N('書庫の地下の封印の台が、優しく光っている。', '里の子どもたちが、こわごわ、でもうれしそうに、本をのぞきこんでいる…。'),
      ...S(MADOKA, '封印の言葉…わたしも、ちゃんと覚えておくね。', 'これは、魔導書にはさんであった、銀のしおり。\nあなたが持っているのが、一番いいと思うの。'),
      ...(pro ? S(pro.name, '呪文は、こわい力じゃない。\n正しく使えば、みんなを守る力になるんだ。') : []),
      ...rewardSteps(QM),
    ];
  }
  if (st === 3) return S(MADOKA, '封印の台が、光ったの？', '…でも、本の中から何かが出てきたって！？\nお願い、書庫の地下で、そのおばけを鎮めて！');
  if (st === 2) {
    return [
      ...S(MADOKA, 'ページが3まい、そろったのね！', '封印の台には「小さく見える光から、大きく見える光へ」と、ほってあったの？'),
      ...S(MADOKA, 'ページを正しい順番で台にもどせば、封印がもどるはず。\nでも、呪文の力がある人でないと…。'),
      ...(pro ? S(MADOKA, `${pro.name}なら、きっとできるわ！`) : need(QM)),
    ];
  }
  if (st === 1) {
    const left = [!x.flag(F(QM, 'c1')) && '里の東の木の下の子ども', !x.flag(F(QM, 'c2')) && '書庫の地下の本棚', !x.flag(F(QM, 'c3')) && '書庫の地下の封印の台'].filter(Boolean);
    return S(MADOKA, `まだ見ていない所は…${left.join('・')}よ。`, '書庫の地下へは、番人のおじいさんに話してね。');
  }
  return [
    ...S(MADOKA, 'たいへん、たいへん…！', 'あっ、旅の人！わたしは、この里の書庫番のマドカ。'),
    ...S(MADOKA, '書庫の地下にあった、古い魔導書の封印が、とけちゃったの。\nページが3まい、ばらばらに飛んでいって…。'),
    ...S(MADOKA, '本の中から、時々、あやしい火が見えるの。\nこのままじゃ、本の中の何かが、出てきちゃう！'),
    ...(pro ? S(MADOKA, `…その杖！${pro.name}は、魔法使いなのね？\nお願い、力をかして！`) : S(MADOKA, 'だれか、呪文に詳しい人はいないかしら…。')),
    ['choice', '魔導書の封印を、手伝う？', ['手伝う', 'またこんど'], [
      [
        ['flag', F(QM, 'on')], ['sync'], dirty,
        ...S(MADOKA, 'ありがとう！', 'ページの1まいは、里の東のほうへ、飛んでいったわ。\nもう1まいは、書庫の地下の、本棚の奥へ…。'),
        ...S(MADOKA, '書庫の地下の、封印の台も見てきて。\n地下へは、わたしのとなりの、番人のおじいさんに話してね。'),
      ],
      S(MADOKA, 'そう…。気が向いたら、また来てね。'),
    ]],
  ];
};
const KID_M = '木の下の里の子ども';
const magP1 = (x) => {
  if (x.flag(F(QM, 'done'))) return S(KID_M, 'あの紙、魔導書のページだったんだね！');
  if (!x.flag(F(QM, 'on'))) return S(KID_M, '木の上で、何かがひらひらしてるの…。');
  if (x.flag(F(QM, 'c1'))) return S(KID_M, 'ページ、取れてよかったね！');
  return [
    ...S(KID_M, 'あのね、空から、光る紙が飛んできて、\nこの木のてっぺんに、引っかかっちゃったの。'),
    ...N('見上げると、高い枝の先で、紙がひらひらゆれている…。'),
    ['fade', 'out'], ['sfx', 'wind'], ['wait', 500], ['fade', 'in'],
    ...N('木に登って、そっと紙を取った！', '魔導書のページだ！\n小さな星の絵が、かいてある。'),
    ['item', 'jq_mag_page1', 1],
    ...S(KID_M, 'すごーい！'),
    ...clueGot(x, QM, 'c1'),
  ];
};
const magImps = (x) => {
  if (x.flag(F(QM, 'c2'))) return null;
  return [
    ...N('火こぞうたちが、ページを持って、はしゃいでいる！\n「これ、燃やしちゃおうか〜？」'),
    ['bgm', null], ['battle', 'jq_mag_road'], ['bgm', 'resume'],
    ...N('火こぞうたちは、本棚のすきまへ、にげていった。', 'ページは、少しこげているけど、無事だ。\n三日月の絵がかいてある。'),
    ['item', 'jq_mag_page2', 1],
    ...clueGot(x, QM, 'c2'),
  ];
};
const KEEPER_M = '書庫の地下の番人';
const magDoorIn = entry('jq_mag_door', ['番人のおじいさんが、古い木の戸を開けてくれた。', '戸のすきまから、冷たい風と、ろうのにおいがする…。']);
const magDoor = (x) => {
  if (!x.flag(F(QM, 'on'))) return S(KEEPER_M, 'この戸の下は、古い本をしまう、書庫の地下じゃ。', '…このごろ、下から、ぱちぱちと火の音がするのう。');
  if (x.flag(F(QM, 'done'))) return [...S(KEEPER_M, '魔導書は、すっかり静かになったよ。'), ...magDoorIn(x)];
  return [...S(KEEPER_M, 'マドカから聞いておるよ。気をつけてな。'), ...magDoorIn(x)];
};
const magSeal = (x) => {
  const st = stageOf(x, QM);
  if (!x.flag(F(QM, 'on'))) return N('古い石の台だ。');
  if (st >= 3) return N('封印の台だ。', '3まいのページが、正しい順番でならんでいる。\n台が、優しく光っている。');
  if (!x.flag(F(QM, 'c3'))) {
    return [
      ...N('古い石の台だ。真ん中が、ぱっくりと割れている…。', '台の周りに、こげたあとがある。'),
      ...N('台に、文字がほってある。\n「封印の言葉……小さく見える光から、大きく見える光へ」'),
      ...N('台のうらに、ページが1まい、はさまっている！\n大きな太陽の絵がかいてある。'),
      ['item', 'jq_mag_page3', 1],
      ...clueGot(x, QM, 'c3'),
    ];
  }
  if (st === 1) return N('封印の台だ。', '「小さく見える光から、大きく見える光へ」\n（ページを全部そろえてから、もどそう）');
  const pro = jqPro(x, QM);
  if (!pro) return [...N('封印の台だ。ページを3まい、並べる所がある。', '…でも、ページを並べても、何も起きない。\n呪文の力が、いるみたいだ。'), ...need(QM)];
  const wrong = () => [
    ['shake'], ['sfx', 'wind'],
    ...N('ページが、ばらばらと舞い上がった！', '…台の光が、消えてしまった。'),
    ...S(pro.name, '順番が、ちがうみたいだ。\n「小さく見える光から、大きく見える光へ」…もう一度。'),
  ];
  const ok = [
    ['flash'], ['sfx', 'sparkle'],
    ...N(`${pro.name}は、ページを並べて、封印の呪文を唱えた！`, '台の割れ目が、光の線で、すうっとつながっていく…！'),
    ['flag', F(QM, 'skill')], ['sync'], dirty,
    ['shake'],
    ...N('そのとき、魔導書から、青白い火が、ぼうっと吹き出した！', '「…よくも、封印をもどそうとしたなぁ…！」'),
    ...bossSteps(QM, magBossTalk),
  ];
  return [
    ...N('封印の台だ。ページを3まい、並べる所がある。'),
    ...S(pro.name, '「小さく見える光から、大きく見える光へ」…。\nページの順番が、大事なんだな。'),
    ...orderPick('台にもどすページ', MAG_PAGES, MAG_ANSWER, [], wrong, ok),
  ];
};
const magBossTalk = {
  pre: [],
  win: [...N('炎おばけは、小さな火の玉になって、魔導書の中へ、吸い込まれていった。', '本が、ぱたんと閉じた…。')],
  lose: [...N('炎おばけは、ゆらゆらと笑って、封印の台の上にうかんでいる…。'), ...S(MADOKA, '（ろうの体は、剣がききにくいみたい！\n氷の呪文なら、きっと…！）')],
};
const magBoss = bossSpot(QM, { name: '炎おばけ', again: ['魔導書の炎おばけが、封印の台の上で、ゆらゆらゆれている！'], ...magBossTalk });
const magKid = () => S('本を読む子ども', 'ぼく、本を読むのが、好きになったんだ！', '星の本も、雲の本も、全部読むんだ！');
const magKid2 = () => S('呪文を練習する子ども', 'メラ！…あれ？出ない…。', 'わたしも、大きくなったら、魔法使いになるの！');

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

// ═════════════ 武闘家: カナトコの、ふさがれた坑道 ═════════════
const QO = JQ_BY_LINE.mon;
const IWA = QO.who;
// 3つの 大岩（どこを 打つか。answer … 正しい 番号）
export const MON_ROCKS = [
  { id: 'jq_mon_r1', look: 'ひびのある大岩だ。真ん中に、ななめのひびが走っている。', opts: ['上のかど', 'ひびの真ん中', '下の土'], answer: 1 },
  { id: 'jq_mon_r2', look: 'とがった大岩だ。先が、天井のほうへ、突き出している。', opts: ['とがった先', '横のでっぱり', 'とがった先の根元'], answer: 2 },
  { id: 'jq_mon_r3', look: '丸い大岩だ。下に、少しだけすきまがある。', opts: ['下のすきま', 'てっぺん', '真ん中'], answer: 0 },
];
const MON_HINT = '「ひびの岩は、ひびの真ん中。とがった岩は、とがった先の根元。\n丸い岩は、下のすきま。岩は、そこからくだける」';
const monHost = (x) => {
  const pro = jqPro(x, QO);
  const st = stageOf(x, QO);
  if (st === 5) return S(IWA, 'うちの人も、息子も、すっかり元気よ！', '今は、坑道に新しいつっかえ棒を、たくさん立てているの。\n岩くだきの名人さん、また来てね！');
  if (st === 4) {
    return [
      ...S(IWA, 'あんた…！後ろの二人は…！'),
      ['fade', 'out'], ['bgm', 'festival'], ['wait', 700], ['fade', 'in'],
      ...N('坑道から助け出された鉱夫のゴロと、息子のコロが、イワにかけよった！', '町じゅうの鉱夫たちが、つるはしを高くかかげて、喜んでいる！'),
      ...S(IWA, '本当に…本当に、ありがとう！', 'これは、カナトコの鉱夫たちが、岩くだきの名人に送る、金の帯。\nみんなで、お金を出しあって作ったのよ。'),
      ...(pro ? S(pro.name, '力は、真っ直ぐに、正しい所に使えば、どんな岩でもくだけるんだ。') : []),
      ...rewardSteps(QO),
      ['bgm', 'resume'],
    ];
  }
  if (st === 3) return S(IWA, '大岩を、こぶしで割ったって！？', '坑道の奥の、岩くい大ゴーレム…どうか、うちの人たちを助けて！');
  if (st === 2) {
    return [
      ...S(IWA, '古い地図に、岩の割り方が書いてあったの？', 'でも、つるはしでもびくともしない大岩よ。\n体を鍛え抜いた人の、正しい一撃でないと…。'),
      ...(pro ? S(IWA, `${pro.name}なら…お願い！`) : need(QO)),
    ];
  }
  if (st === 1) {
    const left = [!x.flag(F(QO, 'c1')) && '町の北のこわれたつっかえ棒', !x.flag(F(QO, 'c2')) && '町の西の岩場', !x.flag(F(QO, 'c3')) && '古い坑道の奥'].filter(Boolean);
    return S(IWA, `まだ見ていない所は…${left.join('・')}よ。`, '古い第二坑道の入り口は、町の北の、東のほうよ。');
  }
  return [
    ...S(IWA, 'お願い、だれか…！', '古い第二坑道がくずれて、うちの人と息子が、中に取り残されたの！'),
    ...S(IWA, '声は聞こえるのよ。でも、大きな岩がふさいでいて、\nつるはしでも、びくともしないの…。'),
    ...(pro ? S(IWA, `…その、鍛え抜いた手！${pro.name}は、武闘家ね？\nお願い、力をかして！`) : S(IWA, '力自慢の人は、いないかしら…。')),
    ['choice', '坑道の人を、助ける？', ['助ける', 'またこんど'], [
      [
        ['flag', F(QO, 'on')], ['sync'], dirty,
        ...S(IWA, 'ありがとう！', 'まずは、町の北の、こわれたつっかえ棒を見て。\nどうしてくずれたのか、分かるかもしれない。'),
        ...S(IWA, '昔の坑道の地図は、町の西の岩場の、岩もぐらが持っていっちゃったの。'),
      ],
      S(IWA, 'そう…。'),
    ]],
  ];
};
const monBeam = (x) => {
  if (!x.flag(F(QO, 'on'))) return N('坑道の、つっかえ棒だ。', '太い木が、ぼきっと折れている。');
  if (x.flag(F(QO, 'c1'))) return N('こわれたつっかえ棒だ。', '岩をかじったような、大きな歯のあとがある。');
  return [
    ...N('坑道の天井を支える、太いつっかえ棒だ。', 'ぼきっと、まっぷたつに折れている…。'),
    ...N('折れた所に、大きな歯のあとがある！\n周りの岩も、何かにかじられたみたいに、えぐれている。'),
    ...N('（岩を食べる魔物が、坑道の中にいるのかもしれない…）'),
    ...clueGot(x, QO, 'c1'),
  ];
};
const monMoles = (x) => {
  if (x.flag(F(QO, 'c2'))) return null;
  return [
    ...N('岩もぐらたちが、古い紙を引っ張りあっている！', '「これ、ぼくの〜！」「ちがうよ、ぼくの〜！」'),
    ['bgm', null], ['battle', 'jq_mon_road'], ['bgm', 'resume'],
    ...N('岩もぐらたちは、土の中へにげていった。', '古い紙は…坑道の地図だ！'),
    ['item', 'jq_mon_map', 1],
    ...N('地図のすみに、昔の鉱夫の字で、こう書いてある。'),
    ...N(MON_HINT),
    ...clueGot(x, QO, 'c2'),
  ];
};
const monShaft = entry('jq_mon_shaft', ['古い第二坑道の入り口だ。', '中は暗く、ぱらぱらと小石が落ちてくる…。']);
const monWall = (x) => {
  if (!x.flag(F(QO, 'on'))) return N('くずれた岩だ。');
  if (x.flag(F(QO, 'c3'))) return N('くずれた岩だ。', '奥から、鉱夫たちの声が聞こえる。');
  return [
    ...N('天井から、岩が崩れ落ちている。'),
    ...N('…「おーい！だれか、いるのかー！」', '奥から、鉱夫たちの声が聞こえる！'),
    ...S('坑道の奥の鉱夫', 'わしはゴロ！息子のコロも一緒だ！\n大きな岩が3つ、道をふさいでいて、出られんのだ！'),
    ...S('坑道の奥の鉱夫', 'それに…岩を食べる、大きな何かが、奥にいるんだ…！'),
    ...clueGot(x, QO, 'c3'),
  ];
};
const monRock = (i) => (x) => {
  const r = MON_ROCKS[i];
  const st = stageOf(x, QO);
  if (!x.flag(F(QO, 'on'))) return N(r.look);
  if (i > 0 && !x.flag(MON_ROCKS[i - 1].id)) return N(r.look);
  if (st < 2) return N(r.look, '（つるはしでも、びくともしない。\nまずは、手掛かりを集めよう）');
  const pro = jqPro(x, QO);
  if (!pro) return [...N(r.look, 'おしても、たたいても、びくともしない…。'), ...need(QO)];
  const last = i === MON_ROCKS.length - 1;
  const ok = [
    ['sfx', 'hammer'], ['shake'], ['flash'],
    ...N(`${pro.name}は、腰を落として、正けんづき！`, 'ドゴォン！！\n大岩が、こなごなにくだけた！'),
    ['flag', r.id],
    ...(last ? [
      ['flag', F(QO, 'skill')], ['sync'], dirty,
      ...S('鉱夫のゴロ', 'おお！道が開いた！'),
      ['shake'], ['sfx', 'rumble'],
      ...N('そのとき、坑道の奥で、ゴリゴリ…と、岩をかむ音がした！', '大きな岩の体が、むくりと起き上がる…！'),
      ...bossSteps(QO, monBossTalk),
    ] : [['sync'], dirty, ...N(`（大岩は、あと${MON_ROCKS.length - 1 - i}つ）`)]),
  ];
  return [
    ...N(r.look),
    ['choice', 'どこを打つ？', [...r.opts, 'やめる'], [
      ...r.opts.map((_, k) => (k === r.answer ? ok : [
        ['sfx', 'hammer'],
        ...N(`${pro.name}は、${r.opts[k]}を打った！`, 'ガツン！…岩は、びくともしない。手が、じんじんする…。'),
        ...S(pro.name, '…ここじゃない。地図の言葉を、思い出そう。'),
      ])),
      [],
    ]],
  ];
};
const monBossTalk = {
  pre: [],
  win: [...N('岩くい大ゴーレムは、ガラガラとくずれて、ただの岩の山になった。'), ...S('鉱夫のゴロ', '助かった…！さあ、町へ帰ろう！')],
  lose: [...N('大ゴーレムは、ゴリゴリと岩を食べながら、坑道の奥に座りこんだ…。'), ...S('鉱夫のゴロ', '（あいつは、体をかたくするんだ…！\n会心の一撃なら、かたさなんて関係ないはずだ！）')],
};
const monBoss = bossSpot(QO, { name: '大ゴーレム', again: ['岩くい大ゴーレムが、坑道の奥で、岩をかじっている！'], ...monBossTalk });
const monMiners = (x) => S('鉱夫のゴロ', x.flag(F(QO, 'skill')) ? 'あの大ゴーレムを、なんとかしてくれ…！' : '大岩の向こうに、だれかいるのか？\n助けてくれー！');
const monDad = () => S('鉱夫のゴロ', 'あの時は、もうだめかと思ったよ。', 'こぶしで大岩を割るなんて…。\nわしも、明日から、鍛え直そうかのう！');
const monSon = () => S('鉱夫の息子コロ', 'ぼく、大きくなったら、武闘家になる！', 'それで、どんな岩も、一発で割るんだ！');

// ═════════════ 旅芸人: ハミルの、キャラバンの人形劇 ═════════════
const QR = JQ_BY_LINE.per;
const POPO = QR.who;
// お客さんを 見て 出し物を 選ぶ（3回。answer … 正しい 番号）
export const PER_ROUNDS = [
  { look: '子どもたちは、もじもじして、だまっている…。\n知らない人がこわいのかな？', opts: ['大きな火ふき芸', '人形と一緒に、優しくあいさつ', '長い昔話'], answer: 1,
    miss: ['…子どもたちが、びっくりして、泣き出してしまった！', '…子どもたちが、うとうと、ねむってしまった…。'] },
  { look: '子どもたちが、にこにこしてきた。\nでも、少しそわそわしている…。', opts: ['人形たちの、にぎやかなジャグリング', 'ゆっくりした子守歌', 'ずっとおじぎ'], answer: 0,
    miss: ['…子どもたちが、あくびをしている…。', '…子どもたちが、首をかしげている…。'] },
  { look: 'お客さんは、わくわくして、身を乗り出している！\nさあ、最後の出し物だ。', opts: ['一人で、難しい芸', 'だまって、帰る', '人形と、お客さんみんなで歌っておどる'], answer: 2,
    miss: ['…すごいけど、お客さんは、ぽかんと見ている…。', '…お客さんは、がっかりして帰ってしまった…。'] },
];
const perHost = (x) => {
  const pro = jqPro(x, QR);
  const st = stageOf(x, QR);
  if (st === 5) return S(POPO, 'あの夜の人形劇は、キャラバンの歴史に残るよ！', '人形たちも、前より生き生きして見えるだろう？\nまた、一緒に舞台に立とう！');
  if (st === 4) {
    return [
      ...S(POPO, 'ピエロットを、やっつけたのかい！？'),
      ['fade', 'out'], ['bgm', 'festival'], ['wait', 700], ['fade', 'in'],
      ...N('金のあや釣り糸で、人形たちが、ふたたびおどりだした！', '村の子どもたちも、大人たちも、手をたたいてわらっている！'),
      ...S(POPO, 'あんたは、本物の芸人だ。', 'これは、キャラバンの花形だけが持てる、金のお手玉さ。\n受け取っておくれ！'),
      ...(pro ? S(pro.name, '芸は、お客さんの顔を見ながら、一緒に作るものなんだね。') : []),
      ['takeItem', 'jq_per_doll', 1], ['takeItem', 'jq_per_string', 1],
      ...rewardSteps(QR),
      ['bgm', 'resume'],
    ];
  }
  if (st === 3) return S(POPO, 'ピエロットが、まだ広場にいる！', 'あいつは、ねむらせたり、まどわせたりする芸に弱いはずだ。\nたのむ、人形たちを取り戻してくれ！');
  if (st === 2) {
    return [
      ...S(POPO, '人形と、金のあや釣り糸がそろった！', 'さあ、今夜の舞台を始めよう。\nお客さんの顔をよく見て、出し物を選ぶのが、芸人の仕事さ。'),
      ...(pro ? S(POPO, `${pro.name}、舞台にたのむよ！`) : need(QR)),
    ];
  }
  if (st === 1) {
    const left = [!x.flag(F(QR, 'c1')) && '広場の人形劇の舞台', !x.flag(F(QR, 'c2')) && '村の南の砂の道', !x.flag(F(QR, 'c3')) && '村の東の砂のほら穴'].filter(Boolean);
    return S(POPO, `まだ見ていない所は…${left.join('・')}だ。`);
  }
  return [
    ...S(POPO, 'こまった、こまった…。', 'やあ、旅の人。わたしは、キャラバンの人形劇の座長、ポポロ。'),
    ...S(POPO, '夕べ、人形たちが、みんな消えてしまったんだ。\n今夜は、村の子どもたちに、人形劇を見せる約束なのに…。'),
    ...(pro ? S(POPO, `…おや、${pro.name}は、旅芸人だね？\n一緒に、今夜の舞台を作ってくれないか！`) : S(POPO, 'だれか、芸のできる人は、いないかなあ…。')),
    ['choice', '人形劇を、手伝う？', ['手伝う', 'またこんど'], [
      [
        ['flag', F(QR, 'on')], ['sync'], dirty,
        ...S(POPO, 'ありがとう！', 'まずは、広場の舞台を見てくれ。\nそれから、村の南の砂の道と、村の東の砂のほら穴だ。'),
      ],
      S(POPO, 'そうか…。気が向いたら、また来ておくれ。'),
    ]],
  ];
};
const perStage = (x) => {
  const st = stageOf(x, QR);
  if (st === 5) return N('人形劇の舞台だ。', '人形たちが、楽しそうにならんでいる。');
  if (!x.flag(F(QR, 'on'))) return N('人形劇の舞台だ。', '人形が、一つもいない…。');
  if (!x.flag(F(QR, 'c1'))) {
    return [
      ...N('人形劇の舞台だ。', '人形をつるす糸が、全部ぷつりと切られている…。'),
      ...N('舞台の上に、小さな砂の足跡が、たくさんある。\n人形の足跡だ…！村の南と東のほうへ、続いている。'),
      ...clueGot(x, QR, 'c1'),
    ];
  }
  if (st === 1) return N('人形劇の舞台だ。', '（人形と、あや釣り糸を、探そう）');
  if (st >= 3) return N('人形劇の舞台だ。');
  const pro = jqPro(x, QR);
  if (!pro) return [...N('人形劇の舞台だ。', '人形と、金のあや釣り糸がそろった。\n…でも、舞台で芸を見せる人がいない。'), ...need(QR)];
  const retry = (why) => [
    ...N(why),
    ...S(POPO, 'お客さんの顔を、もっとよく見て！\nもう一度、初めからやってみよう。'),
    ['bgm', 'resume'],
  ];
  const round = (i) => {
    if (i >= PER_ROUNDS.length) {
      return [
        ['sfx', 'sparkle'],
        ...N('「♪〜ラララ、砂の村の、人形劇〜♪」', 'お客さんも、人形も、みんなで歌っておどる！\n広場じゅうが、大きな拍手に包まれた！'),
        ['flag', F(QR, 'skill')], ['sync'], dirty,
        ['shake'], ['sfx', 'wind'],
        ...N('そのとき、人形たちの糸が、ぴんと引っ張られた！', '舞台の後ろから、大きなあやつり人形が、のっそりと現れた！'),
        ...S('操り人形ピエロット', 'ケケケ！人形たちは、ぼくのものだ！\n拍手も、ぜーんぶ、ぼくのものだ！'),
        ...bossSteps(QR, perBossTalk),
      ];
    }
    const r = PER_ROUNDS[i];
    return [
      ...N(r.look),
      ['choice', `${pro.name}の出し物は？`, r.opts, r.opts.map((o, k) => (k === r.answer
        ? [...N(`${pro.name}の「${o}」！`), ['sfx', 'item'], ...N('…お客さんが、ぱっと笑顔になった！'), ...round(i + 1)]
        : retry(`${pro.name}の「${o}」！\n${r.miss[k < r.answer ? k : k - 1]}`)))],
    ];
  };
  return [
    ...S(POPO, 'さあ、開演だ！'),
    ['fade', 'out'], ['bgm', 'festival'], ['wait', 600], ['fade', 'in'],
    ...N(`${pro.name}は、人形を手に、舞台に立った！`, '村の子どもたちが、少しずつ集まってきた…。'),
    ...round(0),
  ];
};
const perBossTalk = {
  pre: [],
  win: [...N('ピエロットの糸が、ぷつんと切れた。', 'ピエロットは、ただの古い人形にもどって、舞台にぱたりと倒れた。'), ...S(POPO, '人形たちが…もどってきた！')],
  lose: [...N('ピエロットは、ケケケと笑いながら、舞台の上でくるくる回っている…。'), ...S(POPO, '（あいつは、ねむりや、まどわす芸に弱いはずだ！\n炎も、よくきくぞ！）')],
};
const perBoss = bossSpot(QR, { name: 'ピエロット', again: ['操り人形ピエロットが、舞台の前で、くるくる回っている！'], ...perBossTalk });
const perCrabs = (x) => {
  if (x.flag(F(QR, 'c2'))) return null;
  return [
    ...N('砂ガニとサソリ兵が、人形をかかえて、砂の道をふさいでいる！'),
    ['bgm', null], ['battle', 'jq_per_road'], ['bgm', 'resume'],
    ...N('魔物たちは、砂の中へにげていった。', '人形劇の人形が、一つ、砂の上に落ちている。\n糸が、切れている…。'),
    ['item', 'jq_per_doll', 1],
    ...clueGot(x, QR, 'c2'),
  ];
};
const perCaveIn = entry('jq_per_cave_in', ['村の東の、砂のほら穴だ。', '中から、カタカタ…と、小さな音が聞こえる。']);
const perPile = (x) => {
  if (!x.flag(F(QR, 'on'))) return N('古い人形が、山のように積まれている。');
  if (x.flag(F(QR, 'c3'))) return null;
  return [
    ...N('人形劇の人形たちが、山のように積まれている！', 'みんな、糸が切られて、ぐったりしている…。'),
    ...N('人形の山の中に、金色の糸の束がある。\n人形を動かす、金のあや釣り糸だ！'),
    ['item', 'jq_per_string', 1],
    ...N('人形たちを、袋につめて、持って帰ることにした。'),
    ...clueGot(x, QR, 'c3'),
  ];
};
const perFan = () => S('人形劇のお客さん', 'ねえねえ、また、人形劇やってくれる？', 'わたし、ピエロットのまね、できるよ！ケケケ！');

// ═════════════ 会社員: ドゥナの、すなかぜ便の大さわぎ ═════════════
const QB = JQ_BY_LINE.biz;
const KARUMU = QB.who;
export const BIZ_SHELVES = ['海の棚（カモメ港など）', '砂の棚（ハミル・サファラなど）', '山の棚（カナトコ・ユノハなど）'];
export const BIZ_SLIPS = [
  { text: 'あて先：鉱山の町カナトコ　鍛冶屋さん\n中身：鉄のハンマー', answer: 2 },
  { text: 'あて先：王都サファラ　劇場の支配人さん\n中身：舞台の衣装', answer: 1 },
  { text: 'あて先：カモメ港　漁師さん\n中身：大きなあみ', answer: 0 },
];
export const BIZ_STEPS = ['スイッチを入れる', '歯車をはめる', '伝票の箱を入れる'];
export const BIZ_STEP_ANSWER = [1, 2, 0];
const BIZ_WHY = {
  0: '…ガガガッ！歯車がないまま動かして、からくりが悲鳴を上げた！\nあわててスイッチを切った。',
  1: '…いや、歯車はもう、はめてある。',
  2: '…伝票の箱を入れても、歯車がないから、からくりが回らない。',
};
const bizHost = (x) => {
  const pro = jqPro(x, QB);
  const st = stageOf(x, QB);
  if (st === 5) return S(KARUMU, 'すなかぜ便は、今日も大忙し！', '仕分けからくりも、すっかりおとなしくなったよ。\nまた、うちの仕事を手伝っておくれ！');
  if (st === 4) {
    return [
      ...S(KARUMU, 'からくりが、止まった…！', 'いや、ちゃんと動いている！正しく、荷物を仕分けているぞ！'),
      ['fade', 'out'], ['bgm', 'festival'], ['wait', 700], ['fade', 'in'],
      ...N('荷物が、次々と船につみこまれていく。', '港の人たちが、待ちに待ったおまつりの荷物を受け取って、喜んでいる！'),
      ...S(KARUMU, '段取りって、大事なんだなあ。', 'これは、すなかぜ便の、一番のやり手社員にだけわたす、金のネクタイピンだ！'),
      ...(pro ? S(pro.name, '一つずつ、順番に、正しく。仕事は、それが一番の近道なんだ。') : []),
      ['takeItem', 'jq_biz_gear', 1], ['takeItem', 'jq_biz_slips', 1],
      ...rewardSteps(QB),
      ['bgm', 'resume'],
    ];
  }
  if (st === 3) return S(KARUMU, 'からくりが、暴れだした！', 'たのむ、止めてくれ！\nあいつは、難しい説明を聞くと、ねむくなるんだが…。');
  if (st === 2) {
    return [
      ...S(KARUMU, '歯車も、伝票も、そろったね！', 'あとは、伝票を棚ごとに仕分けて、からくりを正しい手順で動かすだけ。\n…でも、それが、うちの社員には難しくてね。'),
      ...(pro ? S(KARUMU, `${pro.name}は、仕事のできる人の顔をしている！たのむよ！`) : need(QB)),
    ];
  }
  if (st === 1) {
    const left = [!x.flag(F(QB, 'c1')) && '止まった仕分けからくり', !x.flag(F(QB, 'c2')) && '港の南の船着き場', !x.flag(F(QB, 'c3')) && '倉庫の地下'].filter(Boolean);
    return S(KARUMU, `まだ見ていない所は…${left.join('・')}だ。`, '倉庫の地下へは、通りの東のはしごから下りられるよ。');
  }
  return [
    ...S(KARUMU, 'ああ、まいった、まいった！', 'わたしは、運び屋「すなかぜ便」の社長、カルムだ。'),
    ...S(KARUMU, '荷物を仕分けるからくりが、急に止まってしまってね。\nおまつりの荷物が、山のようにたまっているんだ。'),
    ...S(KARUMU, '社員たちは、あわてるばかりで、何から手をつけていいのか…。'),
    ...(pro ? S(KARUMU, `…おや、${pro.name}！その、てきぱきした感じ…会社員だね？\nたのむ、段取りを手伝ってくれないか！`) : S(KARUMU, 'だれか、仕事の段取りが上手な人はいないかなあ…。')),
    ['choice', 'すなかぜ便を、手伝う？', ['手伝う', 'またこんど'], [
      [
        ['flag', F(QB, 'on')], ['sync'], dirty,
        ...S(KARUMU, '助かる！', 'まずは、止まった仕分けからくりを見てくれ。\nそれから、港の南の船着き場と、倉庫の地下だ。'),
      ],
      S(KARUMU, 'そうか…。また来てくれよ。'),
    ]],
  ];
};
const bizMachine = (x) => {
  const st = stageOf(x, QB);
  if (st === 5) return N('仕分けからくりだ。', 'カシャン、カシャン…と、気持ちよく動いている。');
  if (!x.flag(F(QB, 'on'))) return N('大きなからくりだ。', '今は、ぴくりとも動かない。');
  if (!x.flag(F(QB, 'c1'))) {
    return [
      ...N('荷物の仕分けからくりだ。', 'ぴくりとも動かない…。'),
      ...N('ふたを開けてみると…大きな歯車が、一つなくなっている！', '周りに、小さな足跡がある。港の南のほうへ、続いている。'),
      ...clueGot(x, QB, 'c1'),
    ];
  }
  if (st === 1) return N('止まった仕分けからくりだ。', '（歯車と、伝票を、探そう）');
  if (st >= 3) return null;
  const pro = jqPro(x, QB);
  if (!pro) return [...N('仕分けからくりだ。歯車も、伝票もそろった。', '…でも、どの伝票をどの棚に入れればいいのか、\nどの順番で動かせばいいのか、分からない。'), ...need(QB)];
  const slipWrong = (i) => [
    ['sfx', 'cancel'],
    ...S(pro.name, `…いや、ちがう。この荷物の行き先は、${BIZ_SHELVES[BIZ_SLIPS[i].answer].split('（')[0]}じゃない。`),
    ...N('（もう一度、初めからやり直そう）'),
  ];
  const stepWrong = (k) => [...S(pro.name, BIZ_WHY[k]), ...N('（もう一度、初めからやり直そう）')];
  const ok = [
    ['sfx', 'click'], ['wait', 300], ['sfx', 'hammer'],
    ...N('カシャン、カシャン…！', 'からくりが、動き出した！'),
    ['flag', F(QB, 'skill')], ['sync'], dirty,
    ['shake'], ['sfx', 'rumble'],
    ...N('…と思ったら、どんどん速くなっていく！', 'ガシャガシャガシャ！\n荷物を、あちこちに投げはじめた！'),
    ...S(KARUMU, 'た、たいへんだ！長いこと止まっていたから、暴走しているんだ！'),
    ...bossSteps(QB, bizBossTalk),
  ];
  const slips = (i) => {
    if (i >= BIZ_SLIPS.length) {
      return [
        ...S(pro.name, '伝票の仕分けは、ばっちり。\n次は、からくりを動かす手順だ。'),
        ...orderPick('からくりを動かす手順', BIZ_STEPS, BIZ_STEP_ANSWER, [], stepWrong, ok),
      ];
    }
    const s = BIZ_SLIPS[i];
    return [
      ...N(`伝票${i + 1}まいめ。\n${s.text}`),
      ['choice', 'どの棚に入れる？', BIZ_SHELVES, BIZ_SHELVES.map((_, k) => (k === s.answer ? [['sfx', 'item'], ...slips(i + 1)] : slipWrong(i)))],
    ];
  };
  return [
    ...N('仕分けからくりだ。歯車も、伝票もそろった。'),
    ...S(pro.name, 'まずは、伝票を、届け先の棚ごとに分けよう。\nそれから、正しい手順でからくりを動かすんだ。'),
    ...slips(0),
  ];
};
const bizBossTalk = {
  pre: [],
  win: [...N('からくりは、プシュー…と湯気をはいて、ゆっくりと止まった。', 'もう一度スイッチを入れると…カシャン、カシャン。\nちょうどいい速さで、動き出した！')],
  lose: [...N('からくりは、ガシャガシャと荷物を投げつづけている…！'), ...S(KARUMU, '（あいつは、難しい説明を聞くと、ねむくなるんだ！\n守りも、下がりやすいはずだ！）')],
};
const bizBoss = bossSpot(QB, { name: '仕分けからくり', again: ['暴走仕分けからくりが、ガシャガシャと荷物を投げている！'], ...bizBossTalk });
const bizGobs = (x) => {
  if (x.flag(F(QB, 'c2'))) return null;
  return [
    ...N('いたずらゴブリンが、大きな歯車を、ころころ転がして遊んでいる！', '歯車カブトも、一緒だ！'),
    ['bgm', null], ['battle', 'jq_biz_road'], ['bgm', 'resume'],
    ...N('いたずらゴブリンたちは、船のかげへにげていった。', '仕分けからくりの、大きな歯車を取り戻した！'),
    ['item', 'jq_biz_gear', 1],
    ...clueGot(x, QB, 'c2'),
  ];
};
const bizCellarIn = entry('jq_biz_cellar_in', ['すなかぜ便の倉庫の地下への、はしごだ。']);
const bizSlips = (x) => {
  if (!x.flag(F(QB, 'on'))) return N('伝票が、散らばっている。');
  if (x.flag(F(QB, 'c3'))) return null;
  return [
    ...N('からくりが止まったときに、地下へ落ちた伝票が、散らばっている。'),
    ['fade', 'out'], ['wait', 500], ['fade', 'in'],
    ...N('伝票を、1まいずつ拾い集めた。', '届け先が、ばらばらだ…。'),
    ['item', 'jq_biz_slips', 1],
    ...clueGot(x, QB, 'c3'),
  ];
};
const bizWorker = () => S('荷物を運ぶ社員', '社長が、「段取り八分！」って、毎朝言うようになったんだ。', '仕事の前に、順番を考えると、ずっと楽になるね！');
const bizWorker2 = () => S('荷物を受け取った人', 'おまつりの荷物、ちゃんと届いたわ！', 'すなかぜ便は、早くて、まちがいがないのね。');

// ───────────── だいほんの 一らん ─────────────
export const JQ_SCRIPTS = {
  jq_war_host: warHost, jq_war_fence: warFence, jq_war_wolves: warWolves, jq_war_cave_in: warCaveIn, jq_war_nest: warNest,
  jq_war_forge: warForge, jq_war_boss: warBoss, jq_war_kid: warKid, jq_war_youth: warYouth,
  jq_mag_host: magHost, jq_mag_p1: magP1, jq_mag_imps: magImps, jq_mag_door: magDoor, jq_mag_seal: magSeal, jq_mag_boss: magBoss,
  jq_mag_kid: magKid, jq_mag_kid2: magKid2,
  jq_pri_host: priHost, jq_pri_box: priBox, jq_pri_skel: priSkel, jq_pri_crack: priCrack, jq_pri_altar: priAltar,
  jq_pri_g1: ghost(0), jq_pri_g2: ghost(1), jq_pri_g3: ghost(2), jq_pri_rila: priRila, jq_pri_boss: priBoss, jq_pri_girl: priGirl,
  jq_mon_host: monHost, jq_mon_beam: monBeam, jq_mon_moles: monMoles, jq_mon_shaft: monShaft, jq_mon_wall: monWall,
  jq_mon_rock1: monRock(0), jq_mon_rock2: monRock(1), jq_mon_rock3: monRock(2), jq_mon_boss: monBoss, jq_mon_miners: monMiners,
  jq_mon_dad: monDad, jq_mon_son: monSon,
  jq_per_host: perHost, jq_per_stage: perStage, jq_per_crabs: perCrabs, jq_per_cave_in: perCaveIn, jq_per_pile: perPile,
  jq_per_boss: perBoss, jq_per_fan: perFan,
  jq_biz_host: bizHost, jq_biz_machine: bizMachine, jq_biz_gobs: bizGobs, jq_biz_cellar_in: bizCellarIn, jq_biz_slips: bizSlips,
  jq_biz_boss: bizBoss, jq_biz_worker: bizWorker, jq_biz_worker2: bizWorker2,
};
// パーティーの みんなで 見る（戦い・小さな ダンジョンへ 入る・ごほうびを もらう 所 … 品は いっしょに いる みんなに）
export const JQ_STORY_SCRIPTS = [
  'jq_war_host', 'jq_war_wolves', 'jq_war_cave_in', 'jq_war_boss',
  'jq_mag_host', 'jq_mag_imps', 'jq_mag_door', 'jq_mag_seal', 'jq_mag_boss',
  'jq_pri_host', 'jq_pri_skel', 'jq_pri_crack', 'jq_pri_boss',
  'jq_mon_host', 'jq_mon_moles', 'jq_mon_shaft', 'jq_mon_rock3', 'jq_mon_boss',
  'jq_per_host', 'jq_per_stage', 'jq_per_crabs', 'jq_per_cave_in', 'jq_per_boss',
  'jq_biz_host', 'jq_biz_machine', 'jq_biz_gobs', 'jq_biz_cellar_in', 'jq_biz_boss',
];
