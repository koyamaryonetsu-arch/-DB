// 職業クエスト 2.0: 第135回 F3 で 作り直した 5こ（魔法使い・武闘家・旅芸人・会社員・気象予報士）の だいほん
//   家族の 声「ただ 文字を 選択して 終わり」→ 見せ場も 手がかりも、歩く・調べる・動かす・運ぶ・さがす に した。5こ とも ちがう 遊び:
//     魔法使い … 鏡を 回して 光を とどける / 武闘家 … 大岩を 正けんで とばして 川に 道を 作る / 旅芸人 … 芸を 見せて お客さんの 動きから 人形を 見やぶる /
//     会社員 … 急ぎの 荷物を 受け取る 人へ とどける（段どり）/ 気象予報士 … 雨雲の 動きを 読んで 大凧の 台を 置く
//   しかけの ならびと 答えは data/jq-puzzles.js・人と 物は maps/job-quests.js（気象予報士は job-quests3.js）
//   ・答えを その 直前に 言わない。まちがえても、なくなる 物は ない（すぐ もう 一度 できる）
//   ・途中の フラグ（jq_mag_m1 など）は すんだ 時に けす（セーブを 大きく しない）。段の フラグ（_c1〜_c3・_skill・_boss）は 前の まま
import { S, N } from './fq-common.js';
import { JQ_BY_LINE, jqPro } from './job-quests.js';
import {
  F, stageOf, need, dirty, clueGot, rewardSteps, entry, bossSteps, bossSpot, at, put, go, fly, rm, look, turn, W, later, hide, unhide, stageOn, stageOff, cast, uncast, hop, takeJob, nowJob,
} from './jq-kit.js';
import {
  MAG_MIRRORS, MAG_SEAL, MAG_LAMP, magFlag, magBeam, MON_BOX, MON_CELLS, MON_STONES, monFlag, monStones, monSlide, MON_HOLES, monHoleFlag,
  PER_GUESTS, PER_MOUND_OK, PER_MOUNDS, perFlag, BIZ_PARCELS, BIZ_PEOPLE, BIZ_HANDS, BIZ_MELT, BIZ_CRATES, bizCarry, bizGiven, bizCrate,
  KISHOU_SPOTS, KISHOU_CLOUD, kishouTry, KISHOU_PERCH, kishouPerch,
} from './jq-puzzles.js';

const mid = (x, y, dx = 0, dy = 0) => ({ x: x + 0.5 + dx, y: y + 0.5 + dy });
const up = (p, lift) => ({ ...p, lift });
const ownerHas = (run) => (k) => !!run.owner.char.flags[k];
// まだ 見て いない 所（たのむ 人の ことば）
const leftOf = (x, q, names) => q.clues.map((c, i) => (!x.flag(F(q, c.k)) ? names[i] : null)).filter(Boolean).join('・');
const unflags = (list) => list.map((k) => ['unflag', k]);

// ═════════════ 魔法使い: 星読みの里の、とび出した魔導書 ═════════════
const QM = JQ_BY_LINE.mag;
const MADOKA = QM.who;
const MAG_TMP = ['jq_mag_pa', 'jq_mag_pb', 'jq_mag_lit', ...Object.keys(MAG_MIRRORS).map(magFlag)];
const magHost = (x) => {
  const pro = jqPro(x, QM);
  const st = stageOf(x, QM);
  if (st === 5) return S(MADOKA, '書庫は、すっかり元通り！', '魔導書の光が、里の空にうかぶようになったの。\n子どもたちが、毎日見に来てくれるわ。');
  if (st === 4) {
    const h = at('jq_mag_host');
    const kids = [['ka', 'boy', { x: h.x - 2, y: h.y + 6 }], ['kb', 'girl', { x: h.x, y: h.y + 6 }], ['kc', 'boy', { x: h.x + 2, y: h.y + 6 }]];
    const seats = kids.map(([, , p]) => ({ x: p.x, y: h.y + 2 }));
    const pages = [['p0', 'mon:jq_page_star', -1.4], ['p1', 'mon:jq_page_moon', 0], ['p2', 'mon:jq_page_sun', 1.4]];
    return [
      ...S(MADOKA, 'おばけが、本の中にもどった…？\n本当に！？'),
      look({ x: h.x, y: h.y + 1 }), ['bgm', 'festival'],
      ...cast(kids), ...kids.map(([id], i) => fly(id, seats[i], { speed: 4 })), W(1100), ...kids.map(([id]) => turn(id, 'up')),
      ...S('里の子ども', 'マドカおねえちゃん、魔導書、見せて！'),
      ...S(MADOKA, 'ええ。もう、こわくないわ。\nみんな、よく見ていてね。'),
      ['flash'], ['sfx', 'sparkle'],
      ...pages.map(([id, art, dx]) => put(id, art, { x: h.x + dx * 0.3, y: h.y + 0.6 }, { shadow: false })),
      ...pages.map(([id, , dx]) => fly(id, up({ x: h.x + dx * 1.6, y: h.y - 0.5 }, 2.6), { speed: 1.8, keepDir: true })), W(1700),
      ...N('魔導書から、星と月と太陽の光が、\nふわりと舞い上がった！'),
      ...hop(kids.map(([id]) => id), seats, 2),
      ...S('里の子ども', 'わあ…！きれい！'),
      ...(pro ? S(pro.name, '呪文は、こわい力じゃない。\n正しく使えば、みんなを照らす光になるんだ。') : []),
      ...uncast(pages), ...uncast(kids), ['look'],
      ...S(MADOKA, 'これは、魔導書にはさんであった、銀のしおり。\nあなたが持っているのが、一番いいと思うの。'),
      ...unflags(MAG_TMP),
      ...rewardSteps(QM),
      ['bgm', 'resume'],
    ];
  }
  if (st === 3) return S(MADOKA, '封印の台が、光ったの？', '…でも、本の中から何かが出てきたって！？\nお願い、書庫の地下で、そのおばけを鎮めて！');
  if (st === 2) {
    return [
      ...S(MADOKA, 'ページが3まい、そろったのね！', '昔の人は、星のランプの光を、鏡で曲げて、\n封印の台まで届けたんですって。'),
      ...S(MADOKA, 'その鏡、わたしがさわっても、動かないの。\n魔法の力がある人でないと、だめみたい…。'),
      ...(pro ? S(MADOKA, `${pro.name}なら、きっと動かせるわ！`) : need(QM)),
    ];
  }
  if (st === 1) return S(MADOKA, `まだ見ていない所は…${leftOf(x, QM, ['里の東の木の下の子ども', '書庫の地下のろうそく', '書庫の地下の封印の台'])}よ。`, '書庫の地下へは、番人のおじいさんに話してね。');
  return [
    ...S(MADOKA, 'たいへん、たいへん…！', 'あっ、旅の人！わたしは、この里の書庫番のマドカ。'),
    ...S(MADOKA, '書庫の地下にあった、古い魔導書の封印が、とけちゃったの。\nページが3まい、ばらばらに飛んでいって…。'),
    ...S(MADOKA, '本の中から、時々、あやしい火が見えるの。\nこのままじゃ、本の中の何かが、出てきちゃう！'),
    ...(!pro ? S(MADOKA, 'だれか、呪文に詳しい人はいないかしら…。') : nowJob(pro, QM) ? S(MADOKA, `…その杖！${pro.name}は、魔法を使う人ね？\nお願い、力をかして！`) : S(MADOKA, `…${pro.name}からは、魔法の力を感じるわ。\nお願い、力をかして！`)),
    ...takeJob(x, QM, '魔導書の封印を、手伝う？', ['手伝う', 'またこんど'], [
      ...S(MADOKA, 'ありがとう！', 'ページの1まいは、里の東の木に引っかかったみたい。\n1まいは、書庫の地下にいる、だれかが持っていったの。'),
      ...S(MADOKA, '書庫の地下の、封印の台も見てきて。\n地下へは、わたしのとなりの、番人のおじいさんに話してね。'),
    ], S(MADOKA, 'そう…。気が向いたら、また来てね。')),
  ];
};
const KID_M = '木の下の里の子ども';
// 木の 上の ページ → 風で とばす → 追いかけて つかまえる
const magP1 = (x) => {
  if (x.flag(F(QM, 'done'))) return S(KID_M, 'あの紙、魔導書のページだったんだね！');
  if (!x.flag(F(QM, 'on'))) return S(KID_M, 'この木、上ると、里じゅうが見えるんだよ。');
  if (x.flag(F(QM, 'c1'))) return S(KID_M, 'ページ、つかまえられてよかったね！');
  if (x.flag('jq_mag_pb')) return S(KID_M, '紙は、西のほうへ飛んでいったよ！');
  if (x.flag('jq_mag_pa')) return S(KID_M, '紙は、東の岸のほうへ飛んでいったよ！');
  const t = at('jq_mag_pt'), a = at('jq_mag_pa1');
  return [
    ...S(KID_M, 'あのね、光る紙が飛んできて、\nこの木の上に、引っかかっちゃったの。'),
    ...N('木をゆらしてみた。…ゆさゆさ。'),
    ['sfx', 'wind'], ...hide('jq_mag_pt'), put('page', 'mon:jq_page_star', t, { lift: 1.3, shadow: false }),
    go('page', [up({ x: t.x + 0.8, y: t.y }, 2.2), up({ x: t.x + 1.6, y: t.y + 1 }, 1.8)], { speed: 2.4, keepDir: true }),
    ...S(KID_M, 'あっ！飛んでった！'),
    look(a), go('page', [up({ x: a.x - 3, y: a.y - 2 }, 2), up(a, 0.1)], { speed: 5, keepDir: true }),
    ['flag', 'jq_mag_pa'], ['sync'], dirty, ...rm('page'), ...unhide('jq_mag_pt'),
    ...N('光る紙は、東の岸に落ちた。\n（追いかけて、つかまえよう！）'),
    ['look'],
  ];
};
const magPa = (x) => {
  if (!x.flag(F(QM, 'on')) || x.flag(F(QM, 'c1')) || x.flag('jq_mag_pb')) return null;
  const a = at('jq_mag_pa1'), b = at('jq_mag_pb1');
  return [
    ...hide('jq_mag_pa1'), put('page', 'mon:jq_page_star', a, { shadow: false }),
    ['sfx', 'wind'], go('page', [up({ x: a.x - 0.6, y: a.y }, 1.4)], { speed: 4, keepDir: true }),
    ...N('手を伸ばしたら、ひらり！\n…紙は、また風に乗って、飛んでいった！'),
    look(b), go('page', [up({ x: b.x + 4, y: b.y - 2 }, 2), up({ x: b.x - 1, y: b.y - 1 }, 1.2), up(b, 0.1)], { speed: 5, keepDir: true }),
    ['flag', 'jq_mag_pb'], ['sync'], dirty, ...rm('page'), ...unhide('jq_mag_pa1'),
    ...N('今度は、里の西の道に落ちた。\n（もう少しで、つかまえられる！）'),
    ['look'],
  ];
};
const magPb = (x) => {
  if (!x.flag(F(QM, 'on')) || x.flag(F(QM, 'c1'))) return null;
  const b = at('jq_mag_pb1');
  return [
    ...hide('jq_mag_pb1'), put('page', 'mon:jq_page_star', b, { shadow: false }), go('page', up(b, 0.8), { speed: 4 }),
    ...N('にげようとした紙を、ぱっとつかんだ！', '魔導書のページだ！星の絵がかいてある。'),
    ...rm('page'),
    ['item', 'jq_mag_page1', 1],
    ...N('「星の光は、真っ直ぐに進む。\n鏡に当たると、横へ曲がる」'),
    ...clueGot(x, QM, 'c1'),
    ...unhide('jq_mag_pb1'),
  ];
};
const magCandle = (x) => (x.flag(F(QM, 'on')) && !x.flag(F(QM, 'c2'))
  ? N('ろうそくだ。ただの、ろうそくみたいだ。', '…どこかで、くすくすと、笑う声がする。')
  : N('ろうそくが、静かに燃えている。'));
const magImps = (x) => {
  if (!x.flag(F(QM, 'on')) || x.flag(F(QM, 'c2'))) return null;
  const p = at('jq_mag_imps');
  const imps = [['i0', 'mon:fire_imp', { x: p.x - 1, y: p.y + 0.6 }], ['i1', 'mon:fire_imp', { x: p.x, y: p.y }], ['i2', 'mon:fire_imp', { x: p.x + 1, y: p.y + 0.6 }]];
  return [
    ...N('ろうそくだ。…あれ？今、まばたきした？'),
    ['sfx', 'encounter'], ...hide('jq_mag_imps'), put('sm', 'mon:jq_smoke', p, { shadow: false }), W(260), ...cast(imps), ...rm('sm'),
    ...S('火こぞう', 'げっ！見つかった！\nうまく化けてたのに〜！'),
    ...S('火こぞう', 'このページは、渡さないぞ！\n燃やして、おやつにするんだ！'),
    ...uncast(imps),
    ['bgm', null], ['battle', 'jq_mag_road'], ['bgm', 'resume'],
    ...N('火こぞうたちは、本棚のすきまへ、にげていった。', 'ページは、少しこげているけど、無事だ。\n三日月の絵がかいてある。'),
    ['item', 'jq_mag_page2', 1],
    ...N('「黒い水晶は、光が大嫌い。\n光を当てると、目を覚ます」'),
    ...clueGot(x, QM, 'c2'),
    ...unhide('jq_mag_imps'),
  ];
};
const KEEPER_M = '書庫の地下の番人';
const magDoorIn = entry('jq_mag_door', ['番人のおじいさんが、古い木の戸を開けてくれた。', '戸のすきまから、冷たい風と、ろうのにおいがする…。']);
const magDoor = (x) => {
  if (!x.flag(F(QM, 'on'))) return S(KEEPER_M, 'この戸の下は、古い本をしまう、書庫の地下じゃ。', '…このごろ、下から、くすくすと笑い声がするのう。');
  if (x.flag(F(QM, 'done'))) return [...S(KEEPER_M, '魔導書は、すっかり静かになったよ。'), ...magDoorIn(x)];
  if (!x.flag(F(QM, 'c2'))) return [...S(KEEPER_M, 'マドカから聞いておるよ。気をつけてな。\n…はて、ろうそくは、6本しか立てておらんのじゃが。'), ...magDoorIn(x)];
  return [...S(KEEPER_M, '気をつけてな。'), ...magDoorIn(x)];
};
const magLamp = (x) => N('星のランプだ。', x.flag(F(QM, 'c3')) && !x.flag(F(QM, 'skill')) ? '光が、真っ直ぐに出ている。\nこの光を、封印の台まで届けたい…。' : '今は、ぼんやりと光っている。');
const magOrb = (x) => N('黒い水晶だ。', x.flag(F(QM, 'skill')) ? '中で、だれかが、すやすやねむっている。' : '中で、何かがねむっている…。起こさないほうが、よさそうだ。');
// 光の 鏡: 調べると 回る（1回で 向きが かわる）
const magMirror = (i) => (x) => {
  if (!x.flag(F(QM, 'c3')) || x.flag(F(QM, 'skill'))) return N('光の鏡だ。台の上で、くるりと回りそうだ。');
  if (x.flag('jq_mag_lit')) return N('光は、封印の台に届いている。\n（台を調べよう）');
  if (!jqPro(x, QM)) return [...N('光の鏡だ。おしても、びくともしない。\n魔法の力で、回るみたいだ。'), ...need(QM)];
  return [
    ['sfx', 'click'], [x.flag(magFlag(i)) ? 'unflag' : 'flag', magFlag(i)], ['sync'], dirty,
    ...later((run) => {
      const f = ownerHas(run);
      const b = magBeam((k) => f(magFlag(k)));
      if (b.hit === 'orb') return [W(200), ['sfx', 'dark'], ['shake'], ...S('黒い水晶', 'まぶしいじゃないか〜！\nねむれないよ〜！'), ...N('（ここに光を当てては、だめみたいだ…）')];
      if (b.hit !== 'seal') return [];
      const s = mid(MAG_SEAL.x, MAG_SEAL.y);
      return [
        look({ x: s.x, y: s.y + 2 }), ['flag', 'jq_mag_lit'], ['sync'], dirty, ['flash'], ['sfx', 'sparkle'],
        ...N('光が、封印の台に届いた！', '台の割れ目が、光の線で、すうっとつながっていく…！'),
        ['look'], ...N('（台に、ページをもどそう）'),
      ];
    }),
  ];
};
const magSeal = (x) => {
  const st = stageOf(x, QM);
  const s = mid(MAG_SEAL.x, MAG_SEAL.y);
  if (!x.flag(F(QM, 'on'))) return N('古い石の台だ。');
  if (st >= 3) return N('封印の台だ。', '3まいのページがそろった魔導書が、優しく光っている。');
  if (!x.flag(F(QM, 'c3'))) {
    const l = mid(MAG_LAMP.x, MAG_LAMP.y);
    return [
      ...N('古い石の台だ。上に、大きな魔導書がのっている。\n台は、ぱっくりと割れている…。'),
      ...N('台のうらに、ページが1まい、はさまっている！\n太陽の絵がかいてある。'),
      ['item', 'jq_mag_page3', 1],
      ...N('「割れた封印は、星の光でつながる。\n光を、下から台へ届けよ」'),
      ['sfx', 'sparkle'],
      ...clueGot(x, QM, 'c3'),
      look({ x: l.x + 3, y: l.y }), W(500),
      ...N('ページを手に取ったら、星のランプに、光がともった！'),
      ['look'],
    ];
  }
  if (!x.flag('jq_mag_lit')) return N('封印の台だ。', 'まだ、割れたままだ。\n星のランプの光を、ここまで届けよう。');
  if (st === 1) return N('封印の台だ。光が、届いている。', '（ページを全部集めてから、もどそう）');
  const pro = jqPro(x, QM);
  if (!pro) return [...N('封印の台だ。', '…ページを置いても、何も起きない。\n呪文を唱える人が、いるみたいだ。'), ...need(QM)];
  const boss = at('jq_mag_bossmon');
  const pages = [['p0', 'mon:jq_page_star', -1.2], ['p1', 'mon:jq_page_moon', 0], ['p2', 'mon:jq_page_sun', 1.2]];
  return [
    look({ x: s.x, y: s.y + 2 }),
    ...pages.map(([id, art, dx]) => put(id, art, { x: s.x + dx, y: s.y + 2 }, { shadow: false })),
    ...N(`${pro.name}は、ページをかかげて、呪文を唱えた！`),
    ...pages.map(([id, , dx]) => fly(id, [up({ x: s.x + dx, y: s.y + 1.2 }, 1.8)], { speed: 2.4, keepDir: true })), W(900),
    ...pages.flatMap(([id]) => [['sfx', 'item'], go(id, up({ x: s.x, y: s.y + 0.2 }, 0.6), { speed: 4, keepDir: true }), ...rm(id)]),
    ['flash'], ['sfx', 'sparkle'],
    ...N('3まいのページが、魔導書にもどった！'),
    ['shake'], put('fire', 'mon:jq_b_candle', { x: s.x, y: s.y + 0.4 }, { lift: 0.4 }), go('fire', [up({ x: s.x, y: s.y + 0.4 }, 1.6), up(boss, 0)], { speed: 3 }),
    ...S('魔導書の炎おばけ', '…よくも、封印をもどそうとしたなぁ…！'),
    ['flag', F(QM, 'skill')], ['sync'], dirty, ...rm('fire'),
    ['showMon', 'jq_b_candle'], ...N('ページにかくれていた、炎のおばけが飛び出した！'), ['showMon', null],
    ...bossSteps(QM, magBossTalk),
    ['look'],
  ];
};
const magBossTalk = {
  pre: [],
  win: [
    ...later(() => { const b = at('jq_mag_bossmon'), s = mid(MAG_SEAL.x, MAG_SEAL.y); return [put('fire', 'mon:fire_imp', b), ['sfx', 'fire'], go('fire', [up({ x: s.x, y: s.y + 1 }, 1.4), up(s, 0.4)], { speed: 3.4 }), ...rm('fire'), ['flash']]; }),
    ...N('炎おばけは、小さな火の玉になって、魔導書の中へ、吸い込まれていった。', '本が、ぱたんと閉じた…。'),
  ],
  lose: [...N('炎おばけは、ゆらゆらと笑って、封印の台の前にうかんでいる…。'), ...S(MADOKA, '（ろうの体は、剣がききにくいみたい！\n氷の呪文なら、きっと…！）')],
};
const magBoss = bossSpot(QM, { name: '炎おばけ', again: ['魔導書の炎おばけが、封印の台の前で、ゆらゆらゆれている！'], ...magBossTalk });
const magKid = () => S('本を読む子ども', 'ぼく、本を読むのが、好きになったんだ！', '見て、魔導書の光！\n星と、月と、太陽だよ。');
const magKid2 = () => S('呪文を練習する子ども', 'メラ！…あれ？出ない…。', 'わたしも、大きくなったら、魔法使いになるの！');

// ═════════════ 武闘家: カナトコの、ふさがれた坑道 ═════════════
const QO = JQ_BY_LINE.mon;
const IWA = QO.who;
const MOLE = '岩もぐら';
const MON_TMP = ['jq_mon_dive', 'jq_mon_r1', 'jq_mon_r2', 'jq_mon_r3', ...MON_HOLES.map((_, i) => monHoleFlag(i)), ...MON_CELLS.map(([x, y]) => monFlag(x, y))];
const monHost = (x) => {
  const pro = jqPro(x, QO);
  const st = stageOf(x, QO);
  if (st === 5) return S(IWA, 'うちの人も、コロも、今日も元気に坑道へ行ったよ。', '岩もぐらたちも、今は、一緒に働いてるの。\nあんたの正けんは、カナトコの語り草さ！');
  if (st === 4) {
    const h = at('jq_mon_host');
    const fam = [['dad', 'merchant', { x: h.x - 6, y: h.y - 0.4 }], ['son', 'boy', { x: h.x - 7, y: h.y + 0.6 }]];
    const crew = [['m1', 'carpenter', { x: h.x - 5.4, y: h.y + 2 }], ['m2', 'oldman', { x: h.x - 4, y: h.y + 2.3 }], ['m3', 'carpenter', { x: h.x - 2.6, y: h.y + 2 }]];
    return [
      ...S(IWA, 'あんた…！ぶじだったかい！\n…うちの人は！？コロは！？'),
      look({ x: h.x - 2, y: h.y }), ...cast(fam), fly('dad', { x: h.x - 1.2, y: h.y - 0.4 }, { speed: 4 }), go('son', { x: h.x - 1, y: h.y + 0.6 }, { speed: 4.4 }),
      ...S('鉱夫の息子コロ', 'かあちゃーん！'),
      ...S(IWA, 'コロ！あんた！\n…よかった…本当に、よかった…！'),
      ['bgm', 'festival'], ['sfx', 'sparkle'], ...cast(crew), ...crew.map(([id]) => turn(id, 'up')),
      ...S('鉱夫たち', 'ゴロが、帰ってきたぞー！\nわっしょい、わっしょい！'),
      ...hop(['m1', 'm2', 'm3', 'son'], [...crew.map(([, , p]) => p), { x: h.x - 1, y: h.y + 0.6 }], 2),
      ...S('鉱夫のゴロ', '岩を飛ばして、川に道を作ってくれたんだ。\nこぶし一つでな！'),
      ...S(IWA, 'これは、カナトコの鉱夫たちが、岩くだきの名人に送る、金の帯。\nみんなで、お金を出しあって作ったのよ。'),
      ...(pro ? S(pro.name, '力は、どこへ向けて打つかを、よく考えてから使うんだ。') : []),
      ...uncast(fam), ...uncast(crew), ['look'],
      ...unflags(MON_TMP),
      ...rewardSteps(QO),
      ['bgm', 'resume'],
    ];
  }
  if (st === 3) return S(IWA, '川を渡れるようになったの！？', '坑道の奥の、岩くい大ゴーレム…どうか、うちの人たちを助けて！');
  if (st === 2) {
    return [
      ...S(IWA, 'うちの人たちは、地下の川の向こうにいるのね…。', '橋は、くずれた岩で流されちゃったし、\n残っているのは、重たい大岩だけ…。'),
      ...(pro ? S(IWA, `…${pro.name}の正けんなら、その大岩、動かせない？`) : need(QO)),
    ];
  }
  if (st === 1) return S(IWA, `まだ見ていない所は…${leftOf(x, QO, ['町の北のこわれたつっかえ棒', '町の西の岩場', '古い坑道の中'])}よ。`, '古い第二坑道の入り口は、町の北の、東のほうよ。');
  return [
    ...S(IWA, 'お願い、だれか…！', '古い第二坑道がくずれて、うちの人と息子が、中に取り残されたの！'),
    ...S(IWA, '声は聞こえるのよ。でも、大きな岩がごろごろしていて、\nつるはしでも、びくともしないの…。'),
    ...(!pro ? S(IWA, '力自慢の人は、いないかしら…。') : nowJob(pro, QO) ? S(IWA, `…その、鍛え抜いた手！${pro.name}は、武闘家ね？\nお願い、力をかして！`) : S(IWA, `…${pro.name}、あんた、ただ者じゃないね？\nこぶしを見れば分かるよ。お願い、力をかして！`)),
    ...takeJob(x, QO, '坑道の人を、助ける？', ['助ける', 'またこんど'], [
      ...S(IWA, 'ありがとう！', 'まずは、町の北の、こわれたつっかえ棒を見て。\nどうしてくずれたのか、分かるかもしれない。'),
      ...S(IWA, '昔の坑道の地図は、町の西の岩場の、岩もぐらが持っていっちゃったの。\nすばしっこくて、だれもつかまえられないのよ。'),
    ], S(IWA, 'そう…。')),
  ];
};
const monBeam = (x) => {
  if (!x.flag(F(QO, 'on'))) return N('坑道の、つっかえ棒だ。', '太い木が、ぼきっと折れている。');
  if (x.flag(F(QO, 'c1'))) return N('こわれたつっかえ棒だ。', '岩をかじったような、大きな歯のあとがある。');
  const b = at('jq_mon_beam');
  return [
    ...N('坑道の天井を支える、太いつっかえ棒だ。', 'ぼきっと、まっぷたつに折れている…。'),
    ['shake'], put('r', 'mon:jq_boulder', { x: b.x + 1.2, y: b.y - 0.4 }, { lift: 4, shadow: false }), go('r', up({ x: b.x + 1.2, y: b.y + 0.4 }, 0), { speed: 7 }), ['sfx', 'rumble'], put('sm', 'mon:jq_smoke', { x: b.x + 1.2, y: b.y + 0.5 }, { shadow: false }), W(500), ...rm('sm'),
    ...N('ガラガラ…！上から、岩が落ちてきた！'),
    ...N('落ちてきた岩に、大きな歯のあとがある…。\n（岩を食べる魔物が、坑道の中にいるのかもしれない）'),
    ...rm('r'),
    ...clueGot(x, QO, 'c1'),
  ];
};
// もぐらの 穴: 「1つ とばし」で 3回 顔を 出す → つぎの 穴で まちぶせ
const holeAt = (i) => mid(...MON_HOLES[i]);
const moleShow = () => later(() => {
  const s = Math.floor(Math.random() * MON_HOLES.length), n = MON_HOLES.length;
  const seq = [s, (s + 2) % n, (s + 4) % n], next = (s + 6) % n;
  return [
    look(mid(94, 49)), W(200),
    ...seq.flatMap((i) => [put('mole', 'mon:rock_mole', holeAt(i), { lift: 0.1 }), ['sfx', 'step'], go('mole', up(holeAt(i), 0.5), { speed: 3 }), W(420), go('mole', up(holeAt(i), 0), { speed: 4 }), ...rm('mole'), W(160)]),
    ...unflags(MON_HOLES.map((_, i) => monHoleFlag(i))), ['flag', monHoleFlag(next)], ['sync'], dirty, ['look'],
  ];
});
const monMoles = (x) => {
  if (!x.flag(F(QO, 'on')) || x.flag(F(QO, 'c2')) || x.flag('jq_mon_dive')) return null;
  return [
    ...S(MOLE, 'この地図は、ぼくのだもんね〜！\nくやしかったら、つかまえてみな！'),
    ['sfx', 'step'], ['flag', 'jq_mon_dive'], ['sync'], dirty,
    ...N('もぐらは、穴にもぐって、あちこちから顔を出す！\n（どんな順番か、よく見よう）'),
    ...moleShow(),
    ...N('もぐらが、もぐった！\n（次に出てくる穴のそばで、待ち伏せしよう）'),
  ];
};
const monHole = (i) => (x) => {
  if (!x.flag(F(QO, 'on')) || x.flag(F(QO, 'c2'))) return null;
  if (!x.flag('jq_mon_dive')) return N('もぐらの穴だ。\n穴は、全部で5つ。輪のように並んでいる。');
  const p = holeAt(i);
  if (!x.flag(monHoleFlag(i))) {
    return [
      ...N('穴のそばで、そっと待った…。', '…しーん。'),
      ...later((run) => {
        const f = ownerHas(run);
        const k = MON_HOLES.findIndex((_, j) => f(monHoleFlag(j)));
        const q = holeAt(Math.max(0, k));
        return [look(q), put('mole', 'mon:rock_mole', q, { lift: 0.1 }), go('mole', up(q, 0.6), { speed: 4 }), ...S(MOLE, 'べろべろばー！こっちだよ〜！'), ...rm('mole')];
      }),
      ...N('（もう一度、順番をよく見よう）'),
      ...moleShow(),
    ];
  }
  const trio = [['t0', 'mon:rock_mole', { x: p.x - 1.1, y: p.y + 0.5 }], ['t1', 'mon:rock_mole', { x: p.x + 1.1, y: p.y + 0.5 }]];
  return [
    ...N('穴のそばで、そっと待った…。', '…もこっ！'),
    put('mole', 'mon:rock_mole', p, { lift: 0.1 }), go('mole', up(p, 0.9), { speed: 5 }), ['sfx', 'item'],
    ...N('出てきたもぐらを、がしっとつかまえた！'),
    ...S(MOLE, 'うわー！なんで分かったのー！？\nみんなー、助けてー！'),
    ['sfx', 'run'], ...cast(trio), W(500), ...uncast(trio), ...rm('mole'),
    ['bgm', null], ['battle', 'jq_mon_road'], ['bgm', 'resume'],
    put('mole', 'mon:rock_mole', { x: p.x + 0.9, y: p.y + 0.4 }),
    ...S(MOLE, 'まいったよう…。地図は、返すよ。\nおわびに、坑道の岩運び、手伝うね。'),
    ['item', 'jq_mon_map', 1],
    ...N('坑道の地図だ。すみに、昔の鉱夫の字が書いてある。'),
    ...N('「ここの大岩は、強く打つと、真っ直ぐ飛んでいく。\n何かに当たるまで、止まらない」', '「川の切れ目に、岩を落とせば、歩いてわたれる」'),
    ...unflags(MON_HOLES.map((_, k) => monHoleFlag(k))), ['unflag', 'jq_mon_dive'],
    ...clueGot(x, QO, 'c2'), ...rm('mole'),
  ];
};
const monShaft = entry('jq_mon_shaft', ['古い第二坑道の入り口だ。', '中から、ぱらぱらと、小石の落ちる音がする…。']);
const monWall = (x) => {
  if (!x.flag(F(QO, 'on'))) return N('くずれた岩だ。');
  if (x.flag(F(QO, 'c3'))) return N('くずれた岩だ。', x.flag('jq_mon_fill') ? '川に、足場ができている！' : '奥から、鉱夫たちの声が聞こえる。');
  const m = at('jq_mon_miners'), g = mid(MON_BOX.river, MON_BOX.goalRow);
  return [
    ...N('天井から、岩が崩れ落ちている。', '…「おーい！だれか、いるのかー！」'),
    look({ x: m.x - 1, y: m.y + 2 }),
    ...S('鉱夫のゴロ', 'わしはゴロ！息子のコロも一緒だ！\n橋が流されて、もどれんのだ！'),
    ...S('鉱夫の息子コロ', '奥で、ゴリゴリって、岩を食べる音がするの…。\nこわいよう！'),
    look(g),
    ...N('地下の川の柵に、一か所だけ、切れ目がある…。'),
    ['look'],
    ...clueGot(x, QO, 'c3'),
  ];
};
// 大岩を 打つ（立って いる 側と 反対の 方へ とぶ）
const monPunch = (cx, cy) => (x) => {
  if (!x.flag(F(QO, 'on')) || x.flag('jq_mon_fill') || x.flag(F(QO, 'skill'))) return N('重たい大岩だ。');
  if (stageOf(x, QO) < 2) return N('重たい大岩だ。', '（まずは、手掛かりを集めよう）');
  const pro = jqPro(x, QO);
  if (!pro) return [...N('重たい大岩だ。おしても、びくともしない…。'), ...need(QO)];
  return later((run) => {
    const f = ownerHas(run);
    const st = monStones(f);
    if (!st.some(([a, b]) => a === cx && b === cy)) return [];
    const p = mid(MON_BOX.x + cx, MON_BOX.y + cy);
    const dx0 = p.x - run.init.x, dy0 = p.y - run.init.y;
    const [dx, dy] = Math.abs(dx0) > Math.abs(dy0) ? [Math.sign(dx0), 0] : [0, Math.sign(dy0)];
    const to = monSlide(st, cx, cy, dx, dy);
    const start = MON_STONES.some(([a, b]) => a === cx && b === cy);
    if (!to.fall && to.x === cx && to.y === cy) return [['sfx', 'hammer'], ...N('ガツン！…向こうがふさがっていて、動かない。')];
    const id = `jq_mon_b${cx}${cy}`;
    const q = to.fall ? mid(MON_BOX.river, MON_BOX.goalRow) : mid(MON_BOX.x + to.x, MON_BOX.y + to.y);
    const toStart = MON_STONES.some(([a, b]) => a === to.x && b === to.y);
    const leave = [start ? 'flag' : 'unflag', monFlag(cx, cy)];
    if (!to.fall) {
      const nid = `jq_mon_b${to.x}${to.y}`;
      return [
        ...hide(id, nid), put('rock', 'mon:jq_boulder', p), ['sfx', 'hammer'], W(60), go('rock', q, { speed: 10 }), ['sfx', 'rumble'],
        leave, [toStart ? 'unflag' : 'flag', monFlag(to.x, to.y)], ['sync'], dirty, ...unhide(id, nid), ...rm('rock'),
      ];
    }
    const m = at('jq_mon_miners');
    return [
      ...hide(id), put('rock', 'mon:jq_boulder', p), ['sfx', 'hammer'], ['flash'], look(q), go('rock', q, { speed: 9 }), ...rm('rock'),
      put('sp', 'mon:jq_splash', q, { shadow: false }), ['sfx', 'splash'], ['shake'], ...rm('sp'),
      leave, ['flag', 'jq_mon_fill'], ['sync'], dirty, ...unhide(id), W(400),
      ...N('ザッパーン！\n大岩が、川の切れ目に、ぴたりとはまった！'),
      look({ x: m.x - 1, y: m.y + 2 }), ...S('鉱夫の息子コロ', 'わあ！岩で、道ができた！'),
      ['look'], ...N('（川を渡って、二人の所へ行こう！）'),
    ];
  });
};
const monHelper = (x) => {
  if (stageOf(x, QO) < 2) return S(MOLE, '岩運びなら、任せて！\n…でも、岩を飛ばすのは、ぼくたちには無理だよう。');
  if (x.flag('jq_mon_fill')) return S(MOLE, 'すごーい！川に、道ができた！');
  return [
    ...S(MOLE, '岩が、変な所で止まっちゃった？\nぼくたちが、元の場所にもどしてあげるよ！'),
    ['choice', 'どうする？', ['岩を元にもどす', 'こつを聞く', 'やめる'], [
      [['fade', 'out'], ['sfx', 'rumble'], ...unflags(MON_CELLS.map(([a, b]) => monFlag(a, b))), W(500), ['sync'], dirty, ['fade', 'in'], ...S(MOLE, 'はい、元通り！')],
      S(MOLE, '岩は、かべか、ほかの岩に当たるまで止まらないよ。', 'だから、止めたい所の先に、もう一つ岩があるといいんだ。\n一つ目の岩は、「止める岩」にするのさ！'),
      [],
    ]],
  ];
};
const monFix = () => [['flag', 'jq_mon_fill'], ['sync'], dirty];
const monMiners = (x) => {
  const st = stageOf(x, QO);
  if (st >= 3) return S('鉱夫のゴロ', 'あの大ゴーレムを、なんとかしてくれ…！');
  if (st < 2 || !x.flag('jq_mon_fill')) return S('鉱夫のゴロ', '川の向こうに、だれかいるのか？\n助けてくれー！');
  const pro = jqPro(x, QO);
  if (!pro) return [...S('鉱夫のゴロ', '道ができた！…だが、奥に、何かいるぞ。'), ...need(QO)];
  const b = at('jq_mon_bossmon'), m = at('jq_mon_miners');
  return [
    ...S('鉱夫のゴロ', '岩を飛ばして、道を作るとは…！\nさあ、コロ、帰ろう！'),
    ['bgm', null], ['shake'], ['sfx', 'rumble'],
    ...S('鉱夫の息子コロ', 'と、とうちゃん…！後ろ…！'),
    look({ x: b.x, y: b.y - 1 }),
    put('r0', 'mon:jq_boulder', { x: b.x - 1, y: b.y + 0.3 }), put('r1', 'mon:jq_boulder', { x: b.x + 1, y: b.y + 0.3 }), put('r2', 'mon:jq_boulder', { x: b.x, y: b.y + 1 }), W(400),
    ...['r0', 'r1', 'r2'].map((id) => fly(id, up({ x: b.x, y: b.y }, 0.8), { speed: 3 })), ['shake'], put('sm', 'mon:jq_smoke', b, { shadow: false, lift: 0.4 }), W(300), ...rm('r0', 'r1', 'r2'),
    ['flag', F(QO, 'skill')], ['sync'], dirty, ...rm('sm'), ['shake'],
    ...N('ただの岩だと思っていたら、むくりと起き上がった！'),
    ['showMon', 'jq_b_golem'], ...S('岩くい大ゴーレム', 'ゴリゴリ…。\nオレノ…オヤツノ…岩…！'), ['showMon', null],
    look({ x: m.x - 1, y: m.y + 2 }), ...S('鉱夫のゴロ', 'つっかえ棒をかじったのは、こいつか！'),
    ...bossSteps(QO, monBossTalk),
    ['look'],
  ];
};
const monBossTalk = {
  pre: [],
  win: [
    ...later(() => {
      const b = at('jq_mon_bossmon');
      const rs = [[-1.4, 0.8], [1.3, 0.6], [0.2, 1.4], [-0.6, -0.6]].map(([dx, dy], i) => [`r${i}`, 'mon:jq_boulder', { x: b.x, y: b.y }, [dx, dy]]);
      return [['shake'], ...rs.map(([id, a, p]) => put(id, a, p, { lift: 1 })), ...rs.map(([id, , p, d]) => fly(id, up({ x: p.x + d[0], y: p.y + d[1] }, 0), { speed: 5 })), W(600), ...N('岩くい大ゴーレムは、ガラガラとくずれて、ただの岩の山になった。'), ...uncast(rs)];
    }),
    ...later(() => {
      const m = at('jq_mon_miners');
      const road = [{ x: m.x - 2, y: m.y + 4.6 }, mid(MON_BOX.river, MON_BOX.goalRow), mid(9, MON_BOX.goalRow)];
      return [put('dad', 'oldman', m), put('son', 'boy', { x: m.x + 1, y: m.y }), ...S('鉱夫のゴロ', '助かった…！コロ、かあちゃんの所へ帰ろう！'), look(mid(16, 7)), ['sfx', 'run'], fly('son', road, { speed: 5 }), W(300), go('dad', road, { speed: 5 }), ...rm('dad', 'son'), ...N('ゴロとコロは、足場の岩を渡って、町へ走っていった。')];
    }),
  ],
  lose: [...N('大ゴーレムは、ゴリゴリと岩を食べながら、坑道の奥に座りこんだ…。'), ...S('鉱夫のゴロ', '（あいつは、体をかたくするんだ…！\n会心の一撃なら、かたさなんて関係ないはずだ！）')],
};
const monBoss = bossSpot(QO, { name: '大ゴーレム', again: ['岩くい大ゴーレムが、坑道の奥で、岩をかじっている！'], ...monBossTalk });
const monDad = () => S('鉱夫のゴロ', 'あの時は、もうだめかと思ったよ。', '岩を飛ばして、川に道を作るなんてなあ。\nわしも、明日から、鍛え直そうかのう！');
const monSon = () => S('鉱夫の息子コロ', 'ぼく、大きくなったら、武闘家になる！', 'それで、どんな岩も、どーんと飛ばすんだ！');

// ═════════════ 旅芸人: ハミルの、キャラバンの人形劇 ═════════════
const QR = JQ_BY_LINE.per;
const POPO = QR.who;
const PIERO = '操り人形ピエロット';
const PUPPETS = PER_GUESTS.filter((g) => g.puppet !== undefined);
const PER_TMP = ['jq_per_show', ...PER_GUESTS.map((g) => perFlag(g.id))];
const gAt = (g) => at(`jq_per_g_${g.id}`);
const perHost = (x) => {
  const pro = jqPro(x, QR);
  const st = stageOf(x, QR);
  if (st === 5) return S(POPO, 'あの夜の人形劇は、キャラバンの歴史に残るよ！', '人形たちも、前より生き生きして見えるだろう？\nまた、一緒に舞台に立とう！');
  if (st === 4) {
    const s = at('jq_per_stage');
    const crowd = PER_GUESTS.map((g) => [`c${g.id}`, g.sprite, { x: s.x + g.at[0], y: s.y + g.at[1] }, { dir: 'up' }]);
    const dolls = [0, 1, 2].map((i) => [`d${i}`, 'mon:jq_puppet', { x: s.x - 1 + i, y: s.y + 0.1 }, { lift: 0.6, shadow: false }]);
    const pos = crowd.map(([, , p]) => p);
    return [
      ...S(POPO, 'ピエロットが、ただの人形にもどったのか！', 'よーし、今度こそ、本当の開演だ！'),
      ['fade', 'out'], ['bgm', 'festival'], ...hide('jq_per_dz0', 'jq_per_dz1', 'jq_per_dz2'), ...cast(crowd), ...cast(dolls), W(500), look({ x: s.x, y: s.y + 2 }), ['fade', 'in'],
      ...N('金のあや釣り糸で、人形たちが、おどりだした！'),
      ...[0.6, -0.6, 0.6, 0].flatMap((d) => [...dolls.map(([id, , p], i) => fly(id, up({ x: p.x + (i % 2 ? -d : d) * 0.6, y: p.y }, 0.6 + Math.abs(d)), { speed: 2.6, keepDir: true })), put(`n${d}`, d > 0 ? 'mon:jq_note_y' : 'mon:jq_note_k', { x: s.x + d * 4, y: s.y }, { lift: 1.6, shadow: false }), W(420), ...rm(`n${d}`)]),
      ...hop(crowd.map(([id]) => id), pos, 2), ['sfx', 'sparkle'],
      ...S('村の子どもたち', 'わあっ！すごい、すごーい！'),
      ...N('村の人たちも、手をたたいて、大笑いしている！'),
      ...(pro ? S(pro.name, '芸は、お客さんの顔を見ながら、一緒に作るものなんだね。') : []),
      ['fade', 'out'], ...uncast(crowd), ...uncast(dolls), ...unhide('jq_per_dz0', 'jq_per_dz1', 'jq_per_dz2'), ['look'], ['fade', 'in'],
      ...S(POPO, 'あんたは、本物の芸人だ。', 'これは、キャラバンの花形だけが持てる、金のお手玉さ。\n受け取っておくれ！'),
      ['takeItem', 'jq_per_doll', 1], ['takeItem', 'jq_per_string', 1],
      ...unflags(PER_TMP),
      ...rewardSteps(QR),
      ['bgm', 'resume'],
    ];
  }
  if (st === 3) return S(POPO, 'ピエロットが、まだ広場にいる！', 'あいつは、ねむらせたり、まどわせたりする芸に弱いはずだ。\nたのむ、人形たちを取り戻してくれ！');
  if (st === 2) {
    if (x.flag('jq_per_show')) {
      const n = PUPPETS.filter((g) => x.flag(perFlag(g.id))).length;
      return S(POPO, `お客さんの中に、人形がまぎれている！\n残りは、${PUPPETS.length - n}つだ。`, '舞台で芸を見せて、お客さんの動きを、よーく見るんだ。\n人形には、心がない。きっと、どこかおかしいはずさ。');
    }
    return [
      ...S(POPO, '金のあや釣り糸も、人形も、もどってきた！\n…いや、待てよ。あと3つ、足りないぞ？'),
      ...S(POPO, 'おかしいなあ…。とにかく、開演の時間だ。\nお客さんが、待っている！'),
      ...(pro ? S(POPO, `${pro.name}、舞台にたのむよ！`) : need(QR)),
    ];
  }
  if (st === 1) return S(POPO, `まだ見ていない所は…${leftOf(x, QR, ['広場の人形劇の舞台', '村の南の砂の道', '村の東の砂のほら穴'])}だ。`);
  return [
    ...S(POPO, 'こまった、こまった…。', 'やあ、旅の人。わたしは、キャラバンの人形劇の座長、ポポロ。'),
    ...S(POPO, '夕べ、8つの人形が、みんな消えてしまったんだ。\n今夜は、村の子どもたちに、人形劇を見せる約束なのに…。'),
    ...(!pro ? S(POPO, 'だれか、芸のできる人は、いないかなあ…。') : nowJob(pro, QR) ? S(POPO, `…おや、${pro.name}は、旅芸人だね？\n一緒に、今夜の舞台を作ってくれないか！`) : S(POPO, `…おや、${pro.name}は、舞台に立ったことがあるね？\n目を見れば分かる。一緒に、今夜の舞台を作ってくれないか！`)),
    ...takeJob(x, QR, '人形劇を、手伝う？', ['手伝う', 'またこんど'], [
      ...S(POPO, 'ありがとう！', 'まずは、広場の舞台を見てくれ。\nそれから、村の南の砂の道と、村の東の砂のほら穴だ。'),
    ], S(POPO, 'そうか…。気が向いたら、また来ておくれ。')),
  ];
};
// 芸を 見せる（お客さんを 役者に かえて 動かす）。k … 0 お手玉・1 笛・2 びっくり箱
const perTrick = (k, found) => {
  const s = at('jq_per_stage');
  const live = PER_GUESTS.filter((g) => !found.includes(g.id));
  const ids = live.map((g) => `jq_per_g_${g.id}`);
  const list = live.map((g) => [`c${g.id}`, g.sprite, gAt(g), { dir: g.sleepy ? 'down' : 'up' }]);
  const face = (g, dir) => turn(`c${g.id}`, dir);
  const odd = (g) => g.puppet === k;
  const opp = { left: 'right', right: 'left' };
  const show = [];
  if (k === 0) {
    // 球が 右 → 左 → 右 へ。人は 球を 目で 追う。人形は 反対を 向く。おじいさんは ねて いる
    //   第135回 F6: 球が 飛んで いる 間は みんな 舞台を 見て いて、球が 止まって から いっせいに 向く（前は 球が まだ 右に ある うちに 左を 向く ので、本物の 人まで 反対に 見えた）
    show.push(...[['ba', 'mon:jq_ball_r'], ['bb', 'mon:jq_ball_y'], ['bc', 'mon:jq_ball_b']].map(([id, a], i) => put(id, a, { x: s.x - 0.6 + i * 0.6, y: s.y + 1.4 }, { lift: 1.2, shadow: false })));
    const awake = live.filter((g) => !g.sleepy);
    for (const [dir, dx] of [['right', 3], ['left', -3], ['right', 3]]) {
      show.push(['sfx', 'step'], ...['ba', 'bb', 'bc'].map((id, i) => fly(id, [up({ x: s.x + dx * 0.3, y: s.y + 1.4 }, 2.8 - i * 0.3), up({ x: s.x + dx - Math.sign(dx) * i * 0.5, y: s.y + 1.4 }, 1.4)], { speed: 7, keepDir: true })), W(850),
        ...awake.map((g) => face(g, odd(g) ? opp[dir] : dir)), W(1500), ...awake.map((g) => face(g, 'up')), W(250));
    }
    show.push(...rm('ba', 'bb', 'bc'));
  } else if (k === 1) {
    // 笛: 人は 体を ゆらす。人形は ぴくりとも しない（おじいさんも ねて いて 動かない）
    for (let i = 0; i < 4; i++) {
      const d = i % 2 ? -0.28 : 0.28;
      show.push(['sfx', 'talk'], put('note', ['mon:jq_note_y', 'mon:jq_note_k', 'mon:jq_note_b', 'mon:jq_note_y'][i], { x: s.x - 0.8 + i * 0.6, y: s.y + 0.8 }, { lift: 1.4 + (i % 2) * 0.4, shadow: false }),
        ...live.filter((g) => !g.sleepy && !odd(g)).map((g) => fly(`c${g.id}`, { x: gAt(g).x + d, y: gAt(g).y }, { speed: 1.4, keepDir: true })), W(620));
    }
    show.push(...rm('note'), ...live.map((g) => fly(`c${g.id}`, gAt(g), { speed: 2, keepDir: true })), W(300));
  } else {
    // びっくり箱: 人は 後ろへ とびのく（おじいさんも 目を さます）。人形は 前へ 出て くる
    show.push(put('box', 'mon:jq_jack', { x: s.x, y: s.y + 1.4 }), W(700), ...rm('box'), put('box', 'mon:jq_jack_open', { x: s.x, y: s.y + 1.4 }), ['sfx', 'blast'], ['flash'],
      ...live.map((g) => fly(`c${g.id}`, [up({ x: gAt(g).x, y: gAt(g).y + (odd(g) ? -0.45 : 0.2) }, odd(g) ? 0 : 0.5), up({ x: gAt(g).x, y: gAt(g).y + (odd(g) ? -0.9 : 0.55) }, 0)], { speed: 3.6, keepDir: true })), W(1300),
      ...live.map((g) => fly(`c${g.id}`, gAt(g), { speed: 2, keepDir: true })), W(500), ...rm('box'));
  }
  // 夜でも お客さんが 見える ように、舞台の 明かりで 明るく する。ねて いる おじいさんの 上には「Z」（球を 追わない のが 人形だと まちがえない ように）
  const nap = k < 2 && live.find((g) => g.sleepy);
  const zz = nap ? [put('zz', 'mon:jq_zzz', gAt(nap), { lift: 1.45, shadow: false })] : [];
  return [['night', 'day'], look({ x: s.x, y: s.y + 2.4 }), ...hide(...ids), ...cast(list), ...zz, ...show, ...(nap ? rm('zz') : []), W(200), ...live.map((g) => face(g, g.sleepy ? 'down' : 'up')), ...uncast(list), ...unhide(...ids), ['look']];
};
// 客席（ついて 来る 仲間や 歩き回る 村の 人が 入ると、動かない 人 ＝ 人形に 見える・お客さんが かくれる）。芸の 間だけ かくす
const perSeats = () => stageOn(at('jq_per_stage'), 4.8, 2, 6.2, 'jq_per_g_');
const PER_TRICKS = ['お手玉（球を、右へ左へ）', '楽しい笛', 'びっくり箱'];
const perStage = (x) => {
  const st = stageOf(x, QR);
  if (st === 5) return N('人形劇の舞台だ。', '人形たちが、楽しそうにおどっている。');
  if (!x.flag(F(QR, 'on'))) return N('人形劇の舞台だ。', '人形が、一つもいない…。');
  if (!x.flag(F(QR, 'c1'))) {
    const s = at('jq_per_stage');
    return [
      ...N('人形劇の舞台だ。', '人形をつるす糸が、全部ぷつりと切られている…。'),
      put('d', 'mon:jq_puppet', { x: s.x + 3, y: s.y + 1 }), W(500), ['sfx', 'run'],
      ...N('あっ！今、小さな人形が、舞台のうらから顔を出した！'),
      go('d', [{ x: s.x + 3, y: s.y + 6 }], { speed: 6 }), ...rm('d'),
      ...N('人形は、村の南のほうへ、にげていった…。'),
      ...clueGot(x, QR, 'c1'),
    ];
  }
  if (st === 1) return N('人形劇の舞台だ。', '（人形と、あや釣り糸を、探そう）');
  if (st >= 3) return N('人形劇の舞台だ。');
  const pro = jqPro(x, QR);
  if (!pro) return [...N('人形劇の舞台だ。', 'お客さんが、待っている。\n…でも、舞台で芸を見せる人がいない。'), ...need(QR)];
  const found = PUPPETS.filter((g) => x.flag(perFlag(g.id))).map((g) => g.id);
  const tricks = (ids) => ['choice', `${pro.name}の芸は？`, [...PER_TRICKS, 'やめる'], [
    ...[0, 1, 2].map((k) => [perSeats(), ...N(`${pro.name}は、${['お手玉を投げはじめた', '楽しい笛をふきはじめた', 'びっくり箱を置いた…'][k]}！\n（お客さんの動きを、よく見よう）`), ...perTrick(k, ids), ...N('（動きのおかしいお客さんが、いなかったかな？\n見つけたら、その人のそばで話しかけよう）'), stageOff]), [],
  ]];
  if (x.flag('jq_per_show')) return [tricks(found)];
  const s = at('jq_per_stage');
  const come = PER_GUESTS.map((g) => [`e${g.id}`, g.sprite, { x: s.x + g.at[0], y: s.y + g.at[1] + 5 }, { dir: 'up' }]);
  return [
    ...S(POPO, 'さあ、開演だ！'), perSeats(),
    look({ x: s.x, y: s.y + 2.4 }), ['bgm', 'festival'], ...cast(come), ...come.map(([id, , p]) => fly(id, { x: p.x, y: p.y - 5 }, { speed: 3.4 })), W(1700),
    ['flag', 'jq_per_show'], ['sync'], dirty, ...uncast(come),
    ...N('お客さんが、7人集まった。'),
    ...S(POPO, 'おや…？おかしいぞ。\n今日、呼んだのは、4人だけなんだが…。'),
    ...S(pro.name, '…もしかして、にげた人形が、お客さんに化けている？'),
    ...S(POPO, 'なるほど！本物のお客さんなら、芸を見て、心が動く。\nでも、人形には、心がない！'),
    ...N('（芸を見せて、動きのおかしいお客さんを、3つ見つけよう）'),
    ['look'], stageOff,
    tricks([]),
  ];
};
const GUEST_LINES = {
  a: ['人形劇、早く始まらないかなあ。', 'お手玉、きれいだったね！\nわたし、ずっと見ちゃった。'],
  b: ['人形劇、楽しみだね。', '楽しみだね。うん、楽しみだね。'],
  c: ['楽しそうですね。', '…楽しそうですね。'],
  d: ['ぐう…。', 'ぐう…。むにゃ…ポポロさんの劇は、毎年…ぐう…。'],
  e: ['ラクダを休ませて、見に来たんだ。', 'あの笛、いい音だねえ。\nうちのラクダも、うれしそうだよ。'],
  f: ['村の見張りだ。異常なし。', '…異常なし。'],
  g: ['いい舞台だ。歌にしたくなるね。', 'びっくり箱には、心臓が止まるかと思ったよ！'],
};
const perGuest = (g) => (x) => {
  if (stageOf(x, QR) !== 2) return null;
  const lines = GUEST_LINES[g.id];
  const isP = g.puppet !== undefined;
  const say = S(g.name, lines[0], lines[1]);
  if (!jqPro(x, QR)) return say;
  const p = at(`jq_per_g_${g.id}`);
  const n = PUPPETS.filter((k) => x.flag(perFlag(k.id))).length + 1;
  return [
    ...say,
    ['choice', 'この人が、人形？', ['人形だ！糸をかける', 'やめる'], [
      !isP ? [
        ['sfx', 'cancel'],
        ...(g.sleepy ? [...N('金の糸を、そっとかけた…。'), ...S(g.name, 'ふがっ！？…な、なんじゃ？\nわしは、ただ、ねむいだけじゃよ…。')]
          : [...hide(`jq_per_g_${g.id}`), put('g', g.sprite, p), ...hop(['g'], [p], 1), ...S(g.name, 'わっ！？ちょっと、ちょっと！\nわたしは、本物のお客さんだよ！'), ...rm('g'), ...unhide(`jq_per_g_${g.id}`)]),
        ...N('（ちがった。もう一度、芸を見せて、よく見てみよう）'),
      ] : [
        ...hide(`jq_per_g_${g.id}`), put('sm', 'mon:jq_smoke', p, { shadow: false }), ['sfx', 'item'], W(300), ...rm('sm'), put('d', 'mon:jq_puppet', p),
        ...N('ぽんっ！…糸をかけたら、人形の姿にもどった！'),
        go('d', up(at('jq_per_stage', PUPPETS.indexOf(g) - 1, 0.2), 0.6), { speed: 5 }),
        ['flag', perFlag(g.id)], ['sync'], dirty, ...rm('d'), ...unhide(`jq_per_g_${g.id}`),
        ...(n < PUPPETS.length ? N(`（見つけた人形 ${n}/${PUPPETS.length}）`) : perPierrot()),
      ],
      [],
    ]],
  ];
};
// 3つ 見つけた → 舞台の うらから ピエロットが 下りて くる
const perPierrot = () => {
  const b = at('jq_per_bossmon'), s = at('jq_per_stage');
  return [
    ...N('人形が、3つともそろった！'),
    ['bgm', null], look({ x: s.x, y: s.y + 1.6 }), ['shake'], ['sfx', 'dark'],
    ...S('？？？', 'ケケケ…。せっかく、うまく化けさせたのに…。'),
    put('pi', 'mon:jq_b_doll', { x: s.x, y: s.y - 0.4 }, { lift: 4, shadow: false }), go('pi', up({ x: s.x, y: s.y + 1 }, 1), { speed: 2.4, keepDir: true }), go('pi', up(b, 0), { speed: 4 }),
    ['flag', F(QR, 'skill')], ['sync'], dirty, ...rm('pi'),
    ['showMon', 'jq_b_doll'], ...S(PIERO, '人形たちは、ぼくのものだ！\n拍手も、ぜーんぶ、ぼくのものだ！'), ['showMon', null],
    ...bossSteps(QR, perBossTalk),
    ['look'],
  ];
};
const perBossTalk = {
  pre: [],
  win: [
    ...later(() => { const b = at('jq_per_bossmon'); return [put('d', 'mon:lonely_doll', b, { lift: 0.8 }), go('d', up(b, 0), { speed: 2 }), ['sfx', 'step']]; }),
    ...N('ピエロットの糸が、ぷつんと切れた。', 'ピエロットは、ただの古い人形にもどって、ぱたりと倒れた。'),
    ...S(POPO, 'こいつ…。昔、舞台に上がれなかった人形だ。\nさみしかったんだな…。今度は、一緒に舞台に出してやろう。'), ...rm('d'),
  ],
  lose: [...N('ピエロットは、ケケケと笑いながら、舞台の前でくるくる回っている…。'), ...S(POPO, '（あいつは、ねむりや、まどわす芸に弱いはずだ！\n炎も、よくきくぞ！）')],
};
const perBoss = bossSpot(QR, { name: 'ピエロット', again: ['操り人形ピエロットが、舞台の前で、くるくる回っている！'], ...perBossTalk });
// 砂の 上の からまった 糸（人形の 手から のびる 糸を たどって、道具箱の うまった 砂山を 当てる）
const perDoll = (x) => {
  if (!x.flag(F(QR, 'on')) || x.flag(F(QR, 'c2'))) return null;
  return [
    ...N('砂の上に、人形が一つ、座りこんでいる。', '手に、金色の糸が結んである。\n糸の先は、砂の山にうまっているみたいだ。'),
    ...N('糸は、ほかの糸とからまって、砂の上をくねくね続いている…。\n（人形の糸を、たどってみよう）'),
  ];
};
const perMound = (i) => (x) => {
  if (!x.flag(F(QR, 'on')) || x.flag(F(QR, 'c2'))) return null;
  const p = at(`jq_per_mound${i}`);
  const [mx, my] = PER_MOUNDS[i];
  const side = mx > 6 ? -1 : 1;
  if (i !== PER_MOUND_OK) {
    return [
      ...N('砂の山をほってみた。…ザクザク。'),
      put('c', 'mon:sand_crab', p, { lift: 0.2 }), ['sfx', 'hit'], go('c', up({ x: p.x + side, y: p.y + (my > 6 ? -0.2 : 0.4) }, 0.4), { speed: 5 }),
      ...N('砂ガニが、飛び出してきた！…チョキン！いてて！'), go('c', { x: p.x + side * 5, y: p.y + 0.6 }, { speed: 7 }), ...rm('c'),
      ...N('（この糸は、人形の糸じゃなかったみたいだ）'),
    ];
  }
  const cr = [['c0', 'mon:sand_crab', { x: p.x - 1, y: p.y + 0.5 }], ['c1', 'mon:sand_crab', { x: p.x + 1, y: p.y + 0.5 }]];
  return [
    ...N('砂の山をほってみた。…ザクザク。', '木の箱が、見えてきた！人形劇の、道具箱だ！'),
    ['sfx', 'encounter'], ...cast(cr), W(400),
    ...N('道具箱をねどこにしていた、砂ガニたちが、おこって飛び出してきた！'), ...uncast(cr),
    ['bgm', null], ['battle', 'jq_per_road'], ['bgm', 'resume'],
    ...N('魔物たちは、砂の中へにげていった。', '道具箱には、お手玉・笛・びっくり箱が入っている！'),
    ...N('糸の先の人形も、ぴょんと立って、ついてきた。'),
    ['item', 'jq_per_doll', 1],
    ...clueGot(x, QR, 'c2'),
  ];
};
const perCaveIn = entry('jq_per_cave_in', ['村の東の、砂のほら穴だ。', '中から、カタカタ…と、小さな音が聞こえる。']);
const perPile = (x) => {
  if (!x.flag(F(QR, 'on'))) return N('古い人形が、山のように積まれている。');
  if (x.flag(F(QR, 'c3'))) return null;
  const p = at('jq_per_pile');
  const ds = [-2, -1, 0, 1, 2].map((d) => [`d${d + 2}`, 'mon:jq_puppet', { x: p.x + d * 0.4, y: p.y + 0.6 }]);
  const line = ds.map((_, i) => ({ x: p.x - 2 + i, y: p.y + 1.6 }));
  return [
    ...N('人形劇の人形たちが、山のように積まれている！', 'みんな、糸が切られて、ぐったりしている…。'),
    ...N('山の中に、金色の糸の束がある。\n人形を動かす、金のあや釣り糸だ！'),
    ['item', 'jq_per_string', 1],
    ...N('糸を、一つ一つ、結んであげた。'),
    ['fade', 'out'], ...hide('jq_per_pile'), ...cast(ds), W(300), ['fade', 'in'],
    ...ds.map(([id], i) => fly(id, line[i], { speed: 2.4 })), W(900), ...ds.map(([id]) => turn(id, 'down')), ['sfx', 'sparkle'], ...hop(ds.map(([id]) => id), line, 2),
    ...N('カタカタ、カタカタ！\n人形たちが、立ち上がって、おじぎをした！', '…あれ？人形は、全部で8つのはずなのに、5つしかいない。'),
    ...ds.map(([id], i) => fly(id, { x: line[i].x - 6, y: p.y + 4 }, { speed: 5 })), W(900), ...uncast(ds),
    ...clueGot(x, QR, 'c3'),
    ...unhide('jq_per_pile'),
  ];
};
const perFan = () => S('人形劇のお客さん', 'ねえねえ、また、人形劇やってくれる？', 'わたし、ピエロットのまね、できるよ！ケケケ！');

// ═════════════ 会社員: ドゥナの、すなかぜ便の大さわぎ ═════════════
const QB = JQ_BY_LINE.biz;
const KARUMU = QB.who;
const GOB = 'いたずらゴブリン';
const PARCEL = Object.fromEntries(BIZ_PARCELS.map((b) => [b.k, b]));
const BIZ_TMP = ['jq_biz_hide', BIZ_MELT, 'jq_biz_ok', ...BIZ_CRATES.map((_, i) => bizCrate(i)), ...BIZ_PARCELS.map((b) => bizCarry(b.k))];
const givenCount = (x) => BIZ_PARCELS.filter((b) => x.flag(bizGiven(b.k))).length;
const carrying = (x) => BIZ_PARCELS.filter((b) => x.flag(bizCarry(b.k)));
const bizHost = (x) => {
  const pro = jqPro(x, QB);
  const st = stageOf(x, QB);
  if (st === 5) return S(KARUMU, 'すなかぜ便は、今日も大忙し！', '仕分けからくりも、すっかりおとなしくなったよ。\nまた、うちの仕事を手伝っておくれ！');
  if (st === 4) {
    const m = at('jq_biz_machine');
    const folk = [['f0', 'fisher', { x: m.x - 3, y: m.y }], ['f1', 'boy', { x: m.x - 1.6, y: m.y }], ['f2', 'elder', { x: m.x + 1.6, y: m.y }], ['f3', 'carpenter', { x: m.x + 3, y: m.y }]];
    const pos = folk.map(([, , p]) => p);
    return [
      ...S(KARUMU, 'からくりが、ちょうどいい速さで動いている！', 'おまつりの荷物も、全部、間に合ったよ！'),
      look({ x: m.x, y: m.y - 1 }), ...[0, 1, 2].flatMap((i) => [put(`b${i}`, ['mon:jq_box', 'mon:jq_box_drum', 'mon:jq_box_soft'][i], { x: m.x + 0.8, y: m.y - 0.2 }), ['sfx', 'click'], fly(`b${i}`, { x: m.x + 7, y: m.y - 0.2 }, { speed: 3 }), W(700)]), ...rm('b0', 'b1', 'b2'),
      ['fade', 'out'], ['night', true], ['bgm', 'festival'], ...cast(folk), W(500), ['fade', 'in'],
      ...S('東の通りの職人', 'さあ、みんな、空を見てくれ！\nそーれっ！'),
      ...[['fw_r', -2.2, 3.6], ['fw_b', 2, 4.2], ['fw_y', 0, 5]].flatMap(([a, dx, l], i) => [put(`r${i}`, 'mon:jq_ball_y', { x: m.x + dx, y: m.y - 2 }, { shadow: false }), go(`r${i}`, up({ x: m.x + dx, y: m.y - 2 }, l), { speed: 7, keepDir: true }), ...rm(`r${i}`), ['sfx', 'blast'], put(`w${i}`, `mon:jq_${a}`, { x: m.x + dx, y: m.y - 2 }, { lift: l - 1, shadow: false }), W(500)]),
      ...hop(folk.map(([id]) => id), pos, 2),
      ...N('ドーン！ドドーン！\n港の夜空に、大きな花火が咲いた！'),
      ...S('まつりの子ども', 'ドンドン！太鼓も、負けないぞー！'),
      ...S(KARUMU, '荷物を待っている人の顔を思い浮かべて、順番を考える…。\n段取りって、優しさなんだなあ。'),
      ['fade', 'out'], ...rm('w0', 'w1', 'w2'), ...uncast(folk), ['night', false], ['look'], ['fade', 'in'],
      ...S(KARUMU, 'これは、すなかぜ便の、一番のやり手社員にだけわたす、金のネクタイピンだ！'),
      ...(pro ? S(pro.name, '先のことを考えて、一つずつ、丁寧に。\nそれが、仕事の一番の近道なんだ。') : []),
      ['takeItem', 'jq_biz_gear', 1], ['takeItem', 'jq_biz_slips', 1],
      ...unflags(BIZ_TMP), ...unflags([bizGiven('ice'), bizGiven('soft')]),
      ...rewardSteps(QB),
      ['bgm', 'resume'],
    ];
  }
  if (st === 3) return S(KARUMU, 'からくりが、暴れだした！', 'たのむ、止めてくれ！\nあいつは、難しい説明を聞くと、ねむくなるんだが…。');
  if (st === 2) {
    const n = givenCount(x);
    if (x.flag('jq_biz_ok') && n === BIZ_PARCELS.length) return S(KARUMU, '急ぎの荷物は、全部届いたね！', 'さあ、からくりのスイッチを入れてくれ！');
    if (!pro) return [...S(KARUMU, '歯車も、伝票も、そろったね！', 'でも、急ぎの荷物が4つ、からくりの前で止まっているんだ…。'), ...need(QB)];
    return [
      ...S(KARUMU, '歯車も、伝票も、そろったね！\n…でも、その前に、急ぎの荷物が4つあるんだ。'),
      ...S(KARUMU, '東のさん橋・広場・北の通り・東の通り…。\n四人とも、荷物を、首を長くして待っているはずだ。', '箱の様子と、待っている人の話から、\nだれの荷物か、見つけてくれないか。'),
      ...(n ? [] : S(KARUMU, '何から運ぶか、だれから回るか…。\n段取り八分、仕事二分だ！')),
      ...N(`（からくりの横の箱を調べて、運ぼう。一度に持てるのは${BIZ_HANDS}つまで。\n残りは${BIZ_PARCELS.length - n}つ）`),
      ['flag', 'jq_biz_ok'], ['sync'], dirty,
    ];
  }
  if (st === 1) return S(KARUMU, `まだ見ていない所は…${leftOf(x, QB, ['止まった仕分けからくり', '通りの西の荷物置き場', '倉庫の地下'])}だ。`, '倉庫の地下へは、通りの東のはしごから下りられるよ。');
  return [
    ...S(KARUMU, 'ああ、まいった、まいった！', 'わたしは、運び屋「すなかぜ便」の社長、カルムだ。'),
    ...S(KARUMU, '荷物を仕分けるからくりが、急に止まってしまってね。\nおまつりの荷物が、山のようにたまっているんだ。'),
    ...S(KARUMU, '社員たちは、あわてるばかりで、何から手をつけていいのか…。'),
    ...(!pro ? S(KARUMU, 'だれか、仕事の段取りが上手な人はいないかなあ…。') : nowJob(pro, QB) ? S(KARUMU, `…おや、${pro.name}！その、てきぱきした感じ…会社員だね？\nたのむ、段取りを手伝ってくれないか！`) : S(KARUMU, `…おや、${pro.name}は、仕事のできる人の顔をしている！\nたのむ、段取りを手伝ってくれないか！`)),
    ...takeJob(x, QB, 'すなかぜ便を、手伝う？', ['手伝う', 'またこんど'], [
      ...S(KARUMU, '助かる！', 'まずは、止まった仕分けからくりを見てくれ。\nそれから、通りの西の荷物置き場と、倉庫の地下だ。'),
    ], S(KARUMU, 'そうか…。また来てくれよ。')),
  ];
};
const bizMachine = (x) => {
  const st = stageOf(x, QB);
  const m = at('jq_biz_machine');
  if (st >= 4) return N('仕分けからくりだ。', 'カシャン、カシャン…と、気持ちよく動いている。');
  if (!x.flag(F(QB, 'on'))) return N('大きなからくりだ。', '今は、ぴくりとも動かない。');
  if (!x.flag(F(QB, 'c1'))) {
    return [
      ...N('荷物の仕分けからくりだ。', 'ぴくりとも動かない…。'),
      ...N('ふたを開けてみると…大きな歯車が、一つなくなっている！'),
      put('g', 'mon:goblin', { x: m.x - 4, y: m.y - 0.8 }), put('k', 'mon:zen_gear', { x: m.x - 4, y: m.y - 0.8 }, { lift: 1.1, shadow: false }),
      ...S('？？？', 'ギシシ！もらったー！'),
      ['sfx', 'run'], fly('k', up({ x: m.x - 11, y: m.y - 0.8 }, 1.1), { speed: 6 }), go('g', { x: m.x - 11, y: m.y - 0.8 }, { speed: 6 }), ...rm('g', 'k'),
      ...N('だれかが、歯車をかかえて、通りの西へにげていった！'),
      ...clueGot(x, QB, 'c1'),
    ];
  }
  if (st === 1) return N('止まった仕分けからくりだ。', '（歯車と、伝票を、探そう）');
  if (st >= 3) return null;
  const pro = jqPro(x, QB);
  if (!pro) return [...N('仕分けからくりだ。歯車も、伝票もそろった。', '…でも、急ぎの荷物が4つ、邪魔をしている。\nどこへ届ければいいのか、分からない。'), ...need(QB)];
  const left = BIZ_PARCELS.length - givenCount(x);
  if (left) return N('仕分けからくりだ。歯車は、もうはめた。', `前に、急ぎの荷物が置いてある。\n（先に、荷物を届けよう。残りは${left}つ）`);
  const boxes = [[-3, 3.4], [3, 3.2], [-1.6, 4], [1.8, 4.2]];
  return [
    ...N('急ぎの荷物は、全部届けた。\nさあ、からくりのスイッチを入れよう！'),
    look({ x: m.x, y: m.y - 1 }), ['sfx', 'click'], W(400), ['sfx', 'hammer'], put('b', 'mon:jq_box', { x: m.x + 0.8, y: m.y - 0.3 }), go('b', { x: m.x + 4, y: m.y - 0.3 }, { speed: 2.4 }), ...rm('b'),
    ...N('カシャン、カシャン…！', 'からくりが、動き出した！'),
    ['bgm', null], ['shake'], ['sfx', 'rumble'],
    ...boxes.map((_, i) => put(`b${i}`, 'mon:jq_box', { x: m.x, y: m.y - 0.2 }, { lift: 0.6, shadow: false})),
    ...boxes.map(([dx, s], i) => fly(`b${i}`, [up({ x: m.x + dx * 0.6, y: m.y - 1 }, 2.4), up({ x: m.x + dx * 1.4, y: m.y - 0.6 }, 0)], { speed: s * 1.6 })), W(900),
    ...N('…と思ったら、どんどん速くなっていく！\nガシャガシャガシャ！荷物を、あちこちに投げはじめた！'),
    ['flag', F(QB, 'skill')], ['sync'], dirty, ['shake'],
    ['showMon', 'jq_b_karakuri'], ...S(KARUMU, 'た、たいへんだ！長いこと止まっていたから、暴走しているんだ！'), ['showMon', null],
    ...rm('b0', 'b1', 'b2', 'b3'),
    ...bossSteps(QB, bizBossTalk),
    ['look'],
  ];
};
const bizBossTalk = {
  pre: [],
  win: [...N('からくりは、プシュー…と湯気をはいて、ゆっくりと止まった。', 'もう一度スイッチを入れると…カシャン、カシャン。\nちょうどいい速さで、動き出した！')],
  lose: [...N('からくりは、ガシャガシャと荷物を投げつづけている…！'), ...S(KARUMU, '（あいつは、難しい説明を聞くと、ねむくなるんだ！\n守りも、下がりやすいはずだ！）')],
};
const bizBoss = bossSpot(QB, { name: '仕分けからくり', again: ['暴走仕分けからくりが、ガシャガシャと荷物を投げている！'], ...bizBossTalk });
// ゴブリンの 箱あて: 箱に かくれて、箱を 入れかえる（目で 追う）
const crateAt = (i) => mid(...BIZ_CRATES[i]);
const crateShow = (moves, speed) => later(() => {
  const ids = BIZ_CRATES.map((_, i) => `jq_biz_crate${i}`);
  let where = [0, 1, 2]; // 箱 b が 今 いる 所
  const start = Math.floor(Math.random() * 3);
  const steps = [];
  for (let k = 0; k < moves; k++) {
    const pairs = [[0, 1], [1, 2], [0, 2]];
    const [p, q] = pairs[Math.floor(Math.random() * 3)];
    const a = where.indexOf(p), b = where.indexOf(q);
    const A = crateAt(p), B = crateAt(q);
    steps.push(['sfx', 'step'], fly(`x${a}`, [{ x: A.x, y: A.y - 0.7 }, { x: B.x, y: B.y - 0.7 }, B], { speed, keepDir: true }), go(`x${b}`, [{ x: B.x, y: B.y + 0.7 }, { x: A.x, y: A.y + 0.7 }, A], { speed, keepDir: true }), W(120));
    where = where.map((w) => (w === p ? q : w === q ? p : w));
  }
  const home = crateAt(start);
  return [
    look(crateAt(1)), ...hide(...ids), ...BIZ_CRATES.map((_, i) => put(`x${i}`, 'mon:jq_box', crateAt(i))),
    put('g', 'mon:goblin', { x: home.x, y: home.y + 1.2 }), W(300), go('g', up({ x: home.x, y: home.y + 0.1 }, 0.9), { speed: 4 }), ...rm('g'), ['sfx', 'step'], W(500),
    ...steps,
    ...unflags(BIZ_CRATES.map((_, i) => bizCrate(i))), ['flag', bizCrate(where[start])], ['sync'], dirty,
    ...BIZ_CRATES.flatMap((_, i) => rm(`x${i}`)), ...unhide(...ids), ['look'],
  ];
});
const bizGobs = (x) => {
  if (!x.flag(F(QB, 'on')) || x.flag(F(QB, 'c2')) || x.flag('jq_biz_hide')) return null;
  return [
    ...S(GOB, 'ギシシ！歯車がほしいのか？\nおいらを見つけたら、返してやるよ！'),
    ['flag', 'jq_biz_hide'], ['sync'], dirty,
    ...N('ゴブリンが、箱の中にかくれる！\n（どの箱に入ったか、目をはなさないで！）'),
    ...crateShow(4, 5),
    ...N('箱が、止まった。\n（ゴブリンのいる箱を、調べよう）'),
  ];
};
const bizCrateOpen = (i) => (x) => {
  if (!x.flag(F(QB, 'on')) || x.flag(F(QB, 'c2'))) return null;
  if (!x.flag('jq_biz_hide')) return N('すなかぜ便の箱だ。中は、空っぽ。');
  const p = crateAt(i);
  if (!x.flag(bizCrate(i))) {
    return [
      ...N('箱を開けた。…空っぽだ！'),
      ...S(GOB, 'ギシシ！外れ〜！\nもう一回、やってやろうか？'),
      ...crateShow(3, 4),
    ];
  }
  return [
    ['sfx', 'encounter'], put('g', 'mon:goblin', p, { lift: 0.4 }), go('g', [up({ x: p.x, y: p.y + 0.5 }, 1.2), { x: p.x, y: p.y + 1 }], { speed: 5 }),
    ...S(GOB, 'ギギッ！？なんで分かったんだ！\nくそー、歯車は、渡さないぞ！'), ...rm('g'),
    ['bgm', null], ['battle', 'jq_biz_road'], ['bgm', 'resume'],
    ...N('いたずらゴブリンたちは、船のかげへにげていった。', '仕分けからくりの、大きな歯車を取り戻した！'),
    ['item', 'jq_biz_gear', 1],
    ...unflags(['jq_biz_hide', ...BIZ_CRATES.map((_, k) => bizCrate(k))]),
    ...clueGot(x, QB, 'c2'),
  ];
};
const bizCellarIn = entry('jq_biz_cellar_in', ['すなかぜ便の倉庫の地下への、はしごだ。']);
const bizSlips = (x) => {
  if (!x.flag(F(QB, 'on'))) return N('伝票が、散らばっている。');
  if (x.flag(F(QB, 'c3'))) return null;
  const p = at('jq_biz_slips');
  const ns = [[-3, 0], [-1.4, 1.4], [1.4, 0.8], [2.4, -0.6]].map(([dx, dy], i) => [`n${i}`, 'mon:fq_note', { x: p.x + dx, y: p.y + dy }]);
  return [
    ...N('からくりが止まったときに、地下へ落ちた伝票が、散らばっている。'),
    ...cast(ns), ...N('あっちにも、こっちにも…。'),
    ...ns.flatMap(([id]) => [['sfx', 'step'], go(id, up({ x: p.x, y: p.y + 0.3 }, 0.4), { speed: 7 }), ...rm(id)]),
    ...N('伝票を、1まいずつ拾い集めた。', '…急ぎの荷物の4まいは、破れていて、名前が読めない。\n読めるのは「東のさん橋」「広場」「北の通り」「東の通り」だけ。', '（どの荷物が、どこの人の物かは、分からない…）'),
    ['item', 'jq_biz_slips', 1],
    ...clueGot(x, QB, 'c3'),
  ];
};
// 荷物: 調べる → 持つ（2つまで）
const bizParcel = (k) => (x) => {
  const b = PARCEL[k];
  if (stageOf(x, QB) !== 2) return N('すなかぜ便の荷物だ。');
  if (!jqPro(x, QB)) return [...N(b.look), ...need(QB)];
  const hands = carrying(x);
  if (hands.length >= BIZ_HANDS) return [...N(b.look), ...N(`（もう、両手がふさがっている。一度に持てるのは${BIZ_HANDS}つまで）`)];
  return [
    ...N(b.look),
    ['choice', `この荷物を、持っていく？（持っている荷物 ${hands.length}/${BIZ_HANDS}）`, ['持つ', 'やめる'], [
      [['sfx', 'item'], ['flag', bizCarry(k)], ['sync'], dirty, ...N(`${b.name}を、よいしょと持った！`)],
      [],
    ]],
  ];
};
// 受け取る 人（ならない 時の 話 → とどいた あと）
const BIZ_TALK = {
  fish: { want: ['この暑さで、とった魚が、ぐったりなんだ…。\n早くしないと、まつりの夕飯が台無しだよ。'], thanks: ['おおっ、氷だ！冷たーい！\nこれで、魚がぴちぴちのままだ！'], after: ['氷のおかげで、魚は、とれたてのままだ！\nまつりの夕飯、楽しみにしてな！'],
    wrong: { drum: 'ドン、だって？魚は、太鼓じゃ冷えないよ！', fire: '火薬！？やめてくれ、焼き魚どころか、丸こげだ！', soft: 'ふわふわ…？魚に着せたら、よけい暑いよ！' } },
  kid: { want: ['まつりで、ドンドンってやる係なのに…。\n手で、ひざをたたいて練習してるんだ。'], thanks: ['やったー！ぼくの太鼓だ！\nドン！ドドン！'], after: ['ドン！ドドン！どう？かっこいい？'],
    wrong: { ice: 'つめたっ！これ、たたいたら、手が凍っちゃうよ！', fire: 'わっ、火薬のにおい！\nたたいたら、大変なことになっちゃう！', soft: 'ぽふっ…。たたいても、音がしないよ？' } },
  night: { want: ['今夜の空を、ぱあっと明るくするのが、おれの仕事さ。\nだが、大事な物が、まだ届かなくてな。'], thanks: ['待ってました！\nこれで、港の空に、大きな花を咲かせてみせるぜ！'], after: ['つつの準備は、ばっちりだ。\nまつりの夜を、楽しみにしてな！'],
    wrong: { ice: 'ぬれたら、火がつかなくなっちまう！\nこれは、うちのじゃないな。', drum: 'いい音だが、空には上がらねえなあ。', soft: '軽いなあ。…これが飛んでも、光らないだろ？' } },
  gran: { want: ['この港は、夜になると冷えてねえ。\n年を取ると、足が冷たくて、ねむれないんだよ。'], thanks: ['まあ、ふわふわの毛布！\nこれで、今夜は、ぐっすりねむれるよ。'], after: ['毛布、あったかいよ。\nありがとうねえ。'],
    wrong: { ice: 'ひえっ、冷たい！\nこれ以上冷えたら、凍っちまうよ。', drum: 'おやまあ、ドンドン鳴ったら、ねむれないねえ。', fire: '火薬？あったまる前に、家が飛んじまうよ！' } },
};
const bizPerson = (m) => (x) => {
  const st = stageOf(x, QB);
  const t = BIZ_TALK[m.id];
  const mine = BIZ_PARCELS.find((b) => b.to === m.id);
  if (st >= 3 || x.flag(bizGiven(mine.k))) return S(m.name, ...t.after);
  const have = st === 2 ? carrying(x) : [];
  if (!have.length) return S(m.name, ...t.want);
  const p = at(`jq_biz_m_${m.id}`);
  const give = (b) => {
    if (b.to !== m.id) return [['sfx', 'cancel'], ...S(m.name, t.wrong[b.k]), ...N('（ちがったみたいだ。荷物は、持ったままだ）')];
    if (b.k === 'ice' && x.flag(BIZ_MELT)) {
      return [
        ...S(m.name, '…あれ？箱の中、水しか入ってないよ？'), ...N('しまった！寄り道しているうちに、氷が溶けてしまった！'),
        ...S(m.name, 'すなかぜ便の社長なら、氷をつめ直してくれるんじゃないか？\n今度は、真っ直ぐ持ってきておくれ！'),
        ['unflag', bizCarry('ice')], ['unflag', BIZ_MELT], ['sync'], dirty, ...N('（青い箱は、からくりの横にもどした。氷も、つめ直してもらった）'),
      ];
    }
    const melt = b.k !== 'ice' && !x.flag(bizGiven('ice')) && x.flag(bizCarry('ice'));
    return [
      put('b', `mon:jq_box_${b.k}`, { x: p.x, y: p.y + 0.9 }), ['sfx', 'item'], W(400), ...rm('b'),
      ['flag', bizGiven(b.k)], ['unflag', bizCarry(b.k)], ...(melt ? [['flag', BIZ_MELT]] : []), ['sync'], dirty,
      ...S(m.name, ...t.thanks),
      ...N(givenCount(x) + 1 >= BIZ_PARCELS.length ? '（急ぎの荷物を、全部届けた！\nからくりの所へもどって、スイッチを入れよう）' : `（届けた荷物 ${givenCount(x) + 1}/${BIZ_PARCELS.length}）`),
      ...(melt ? N('…ぽたぽた。持っている青い箱から、水がたれている！') : []),
    ];
  };
  return [
    ...S(m.name, ...t.want),
    ['choice', 'どの荷物を渡す？', [...have.map((b) => b.name), 'やめる'], [...have.map(give), []]],
  ];
};
const bizWorker = () => S('荷物を運ぶ社員', '社長が、「段取り八分！」って、毎朝言うようになったんだ。', '仕事の前に、順番を考えると、ずっと楽になるね！');
const bizWorker2 = () => S('荷物を受け取った人', 'おまつりの荷物、ちゃんと届いたわ！', 'すなかぜ便は、早くて、まちがいがないのね。');

// ═════════════ 気象予報士: ウィンデルの、風まつりの天気予報 ═════════════
const QK = JQ_BY_LINE.kishou;
const SOYOKA = QK.who;
const CLOUD = '嵐雲の大入道';
const KISHOU_TMP = ['jq_kishou_seen', 'jq_kishou_hold', ...KISHOU_PERCH.map((_, i) => kishouPerch(i))];
const spotAt = (s) => mid(s.at[0], s.at[1]);
const cloudAt = (i) => mid(...KISHOU_CLOUD[i]);
const kishouHost = (x) => {
  const pro = jqPro(x, QK);
  const st = stageOf(x, QK);
  if (st === 5) return S(SOYOKA, '見て、凧が、まだあんなに高く上がってる！', 'これからは、毎朝、観測台で、雲と風を見ることにしたの。\n空は、ちゃんと教えてくれるのね！');
  if (st === 4) {
    const c = mid(19, 17);
    const kites = [['kite_r', -4, 2.4], ['kite_b', 4, 2.8], ['kite_y', -2.4, 3.2], ['kite_g', 2.6, 3.4], ['kite_b', -3.4, 4.4], ['kite_y', 3.6, 4.6], ['kite_r', 1.6, 2], ['kite_g', -1.4, 2.2]].map(([a, dx, l], i) => [`k${i}`, `mon:jq_${a}`, { x: c.x + dx, y: c.y + 1.2 }, l]);
    const folk = [['f0', 'boy', { x: c.x - 3, y: c.y + 2.4 }], ['f1', 'girl', { x: c.x - 1.4, y: c.y + 2.8 }], ['f2', 'oldman', { x: c.x + 1.4, y: c.y + 2.8 }], ['f3', 'woman', { x: c.x + 3, y: c.y + 2.4 }]];
    return [
      ...S(SOYOKA, '嵐雲が、消えた…！', 'さあ、夕方よ。風まつりの、始まり！'),
      ['fade', 'out'], ['bgm', 'festival'], ...cast(folk), ...folk.map(([id]) => turn(id, 'up')), put('big', 'mon:jq_kite_big', { x: c.x, y: c.y - 0.6 }), ...kites.map(([id, a, p]) => put(id, a, p)), look({ x: c.x, y: c.y - 1 }), W(500), ['fade', 'in'],
      ...S(SOYOKA, '風が来たわ！\nみんな、糸を引いてー！'),
      ['sfx', 'wind'], fly('big', up({ x: c.x, y: c.y - 0.6 }, 4), { speed: 1.5, keepDir: true }), W(500), ...kites.map(([id, , p, l]) => fly(id, up({ x: p.x * 1, y: p.y - 1 }, l), { speed: 1.6, keepDir: true })), W(2300), ['sfx', 'sparkle'],
      ...N('大凧が、ぐんぐん上がっていく！\n赤、青、黄色、緑…空が、凧でいっぱいになった！'),
      ...hop(folk.map(([id]) => id), folk.map(([, , p]) => p), 2),
      ...S(SOYOKA, '予報が、ぴったり当たった！\n雲を見て、風を見て、空を読む。天気予報って、すごいのね。'),
      ...(pro ? S(pro.name, '空は、毎日ちがう顔をしている。\nよく見れば、次にどうなるか、教えてくれるんだ。') : []),
      ...unflags(KISHOU_TMP), ['takeItem', 'jq_kishou_chart', 1], ['takeItem', 'jq_kishou_gauge', 1],
      ['look'], ...S(SOYOKA, 'これは、風まつりで、天気を当てた人に送る、金の風見鶏よ。'),
      ...rewardSteps(QK),
      ...uncast(kites), ...uncast(folk), ...rm('big'),
      ['bgm', 'resume'],
    ];
  }
  if (st === 3) return S(SOYOKA, '空に、嵐雲の大入道が…！', 'あいつの大つむじ風は、強くした力を、吹き飛ばしてしまうの。\n雲だから、風で散らせるはずよ！');
  if (st === 2) {
    if (x.flag('jq_kishou_hold')) return S(SOYOKA, '大凧の台を、いい場所に置いてね！', '観測台からは、雲の動きを、何度でも見られるわ。\nかざぐるまも、回り方が、場所でちがうみたい。');
    return [
      ...S(SOYOKA, '早見表も、雨量計も、大風車も、そろったわね！', '大凧を上げるのは、明日の夕方。\nどこで上げればいいか、予報してほしいの。'),
      ...S(SOYOKA, '場所は、色とりどりのかざぐるまが立っている、\n4つの所のどれか。', '風がないと上がらないし、雨にぬれたら、破れちゃう。'),
      ...(pro ? S(SOYOKA, `${pro.name}、まずは、観測台で、雲を見て！\n大凧の台は、観測台のそばにあるわ。`) : need(QK)),
    ];
  }
  if (st === 1) return S(SOYOKA, `まだ見ていない所は…${leftOf(x, QK, ['都の北西の早見表', '西の山道のかざみガラス', '大風車の中'])}ね。`, '大風車の戸は、都の北西の、風車番のおじさんの近くよ。');
  return [
    ...S(SOYOKA, 'ああ、どうしよう…。', 'あら、旅の人？わたしはソヨカ。風まつりの係よ。'),
    ...S(SOYOKA, '明日は、ウィンデルの風まつり。\n大きな凧を、空高く上げる、大事なおまつりなの。'),
    ...S(SOYOKA, 'でも、このごろ、晴れたと思ったら雨、風がふいたと思ったら無風…。\nどこで凧を上げればいいのか、だれにも分からないの。'),
    ...(!pro ? S(SOYOKA, '空を読むのが得意な人が、いてくれたら…。') : nowJob(pro, QK) ? S(SOYOKA, `…あなた、${pro.name}！空を読むお仕事の人ね？\nいつも空を見上げているもの。お願い、天気を予報して！`) : S(SOYOKA, `…${pro.name}は、空を見るのが、得意そうね！\nお願い、天気を予報して！`)),
    ...takeJob(x, QK, '風まつりの天気予報を、手伝う？', ['手伝う', 'またこんど'], [
      ...S(SOYOKA, 'ありがとう！', 'まずは、都の北西で、風に飛ばされた天気の早見表を探して。\nそれから、都の外の西の山道と、大風車の中よ。'),
    ], S(SOYOKA, 'そう…。気が向いたら、また来てね。')),
  ];
};
const kishouChart = (x) => {
  if (!x.flag(F(QK, 'on'))) return N('しげみに、紙がひっかかっている。');
  if (x.flag(F(QK, 'c1'))) return N('しげみだ。', '風で、葉っぱがさらさら鳴っている。');
  return [
    ...N('しげみに、紙がひっかかって、ぱたぱたゆれている。', '…天気の早見表だ！'),
    ['item', 'jq_kishou_chart', 1],
    ...N('「かざぐるまが速く回る所は、風が強い。\n凧は、強い風がないと、上がらない」', '「雨雲は、一日じゅう、同じ向きへ、同じ速さで流れる」'),
    ...clueGot(x, QK, 'c1'),
  ];
};
// かざみガラス: 風下へ とんで いく。木の葉の 流れる 方を 見て、つぎの 所へ。風の ない 所まで 追うと つかまる
const leaves = (a, b) => {
  const dx = Math.sign(Math.round(b.x - a.x)), dy = Math.sign(Math.round(b.y - a.y));
  return [
    ['sfx', 'wind'],
    ...[0, 1, 2, 3].map((i) => put(`l${i}`, 'mon:jq_leaf', { x: a.x - dx * (2 + i * 0.7) + (dy ? i * 0.8 - 1.2 : 0), y: a.y - dy * (2 + i * 0.7) + (dx ? i * 0.7 - 1 : 0) }, { lift: 0.5 + (i % 2) * 0.4, shadow: false })),
    ...[0, 1, 2, 3].map((i) => fly(`l${i}`, up({ x: a.x + dx * 6 + (dy ? i * 0.8 - 1.2 : 0), y: a.y + dy * 6 + (dx ? i * 0.7 - 1 : 0) }, 0.8), { speed: 5 })),
    W(1500), ...rm('l0', 'l1', 'l2', 'l3'),
  ];
};
const kishouFlee = (i) => (x) => {
  if (!x.flag(F(QK, 'on')) || x.flag(F(QK, 'c2')) || x.flag(kishouPerch(i + 1))) return null;
  const a = mid(...KISHOU_PERCH[i]), b = mid(...KISHOU_PERCH[i + 1]);
  const id = i ? `jq_kishou_crow${i}` : 'jq_kishou_crows';
  return [
    ...S('かざみガラス', i ? 'カア！しつこいカア！' : 'カア！この雨量計は、おれのだカア！\nつかまるもんか！'),
    ...hide(id), put('c', 'mon:c13c_crow', a), ['sfx', 'run'], go('c', up(a, 6), { speed: 7, keepDir: true }), ...rm('c'),
    ...N(i ? 'また、風に乗って、にげてしまった！' : 'カラスは、空へ舞い上がって、見えなくなった！'),
    ...leaves(a, b),
    ['flag', kishouPerch(i + 1)], ['sync'], dirty, ...unhide(id),
    ...(i ? [] : N('（木の葉が、風に流されていく…。\nカラスも、風に乗って飛んだはずだ。風下を探そう）')),
  ];
};
const kishouCrows = (x) => {
  if (!x.flag(F(QK, 'on')) || x.flag(F(QK, 'c2')) || !x.flag(kishouPerch(KISHOU_PERCH.length - 1))) return null;
  return [
    ...S('かざみガラス', 'カア…！ここは、風がないカア！\nこれじゃ、飛べないカア！'),
    ...N('風のない所に、追い詰めた！'),
    ...S('かざみガラス', 'こうなったら、勝負だカア！\nつむじこぞう、手伝えカア！'),
    ['bgm', null], ['battle', 'jq_kishou_road'], ['bgm', 'resume'],
    ...N('魔物たちは、歩いて、山のほうへにげていった。', '観測台の雨量計を、取り戻した！'),
    ['item', 'jq_kishou_gauge', 1],
    ...unflags(KISHOU_PERCH.map((_, i) => kishouPerch(i))),
    ...clueGot(x, QK, 'c2'),
  ];
};
const kishouDoor = entry('jq_kishou_door', ['大風車の戸だ。', '中から、ぎし、ぎし…と、きしむ音がする。']);
const kishouGear = (x) => {
  if (!x.flag(F(QK, 'on'))) return N('大風車の、大きな歯車だ。');
  if (x.flag(F(QK, 'c3'))) return N('大風車の歯車だ。', 'ごとん、ごとんと、元気に回っている。');
  const g = at('jq_kishou_gear');
  return [
    ...N('大風車の、大きな歯車だ。', '…止まっている。すき間に、黒い雲が、ぎゅうぎゅうにつまっている！'),
    ['shake'], ['sfx', 'wind'], put('c', 'mon:fq_thunder_cloud', { x: g.x, y: g.y + 0.6 }, { lift: 0.3 }), go('c', up({ x: g.x + 1.4, y: g.y + 1.8 }, 1), { speed: 2.4 }),
    ...S('ちび雲', 'ゴロ！？見つかっちゃった！\nおやぶーん！'),
    go('c', up({ x: g.x + 7, y: g.y + 3 }, 3), { speed: 6 }), ...rm('c'),
    ...N('つまった雲が、ぴゅーっと飛んでいった。', 'ごとん、ごとん…。歯車が、また回り始めた！'),
    ...N('かべに、古い紙がはってある。\n「都の風は、場所によって、強さがちがう。\n大風車がこわれると、天気もくるう」'),
    ...clueGot(x, QK, 'c3'),
  ];
};
const kishouBossTalk = {
  pre: [],
  win: [
    ...later(() => { const b = at('jq_kishou_bossmon'); const cs = [0, 1, 2].map((i) => [`c${i}`, 'mon:fq_smile_cloud', { x: b.x - 1 + i, y: b.y }]); return [...cs.map(([id, a, p]) => put(id, a, p, { lift: 1, shadow: false })), ['sfx', 'wind'], ...cs.map(([id, , p], i) => fly(id, up({ x: p.x + (i - 1) * 5, y: p.y - 2 }, 5), { speed: 3 })), W(1500), ...uncast(cs)]; }),
    ...N('大入道は、強い風にちぎられて、小さな白い雲になって流れていった。', '空が、すっきりと晴れ渡った！'), ...S(CLOUD, 'ぷしゅう…。もう、いたずらしないよう…。'),
  ],
  lose: [...N('嵐雲の大入道は、都の空で、ごろごろと笑っている…。'), ...S(SOYOKA, '（大つむじ風で、強くした力が飛ばされても、またかけ直して！\n雲だから、風の技が、よくきくはずよ！）')],
};
// 観測台: 朝と 昼の 雲を 見る（場所と 動きを おぼえる）
const kishouHill = (x) => {
  const st = stageOf(x, QK);
  if (st >= 4) return N('観測台だ。', '都の空が、よく見える。');
  if (st === 3) return N('観測台だ。', '広場の上に、大きな雲が居座っている！');
  if (st < 2) return N('観測台だ。', x.flag(F(QK, 'on')) ? '（雨量計がないと、観測できない）' : '都の空が、よく見える。');
  const pro = jqPro(x, QK);
  if (!pro) return [...N('観測台だ。', '都の空が、よく見える。\n…でも、どう読めば天気が分かるのか、さっぱりだ。'), ...need(QK)];
  const [m, n] = [cloudAt(0), cloudAt(1)];
  return [
    ...N('観測台に上がって、空を見た。\n（雨雲がどこにいるか、よく覚えよう）'),
    look({ x: m.x, y: m.y + 1 }), put('cl', 'mon:jq_rain', m, { lift: 2.2 }), ['sfx', 'splash'], W(500),
    ...N('朝。雨雲は、ここにいる。'),
    look({ x: (m.x + n.x) / 2, y: m.y + 1 }), go('cl', up({ x: (m.x + n.x) / 2, y: (m.y + n.y) / 2 }, 2.2), { speed: 5, keepDir: true }), look({ x: n.x, y: n.y + 1 }), go('cl', up(n, 2.2), { speed: 5, keepDir: true }), W(300),
    ...N('昼。雨雲は、ここまで来た。'),
    ...rm('cl'), ['look'],
    ['flag', 'jq_kishou_seen'], ['sync'], dirty,
    ...S(pro.name, '夕方には、雨雲は、どこにいるだろう…？'),
    ...(x.flag('jq_kishou_hold') ? [] : N('（観測台のそばの、大凧の台を持って、\n凧を上げる場所へ運ぼう）')),
  ];
};
const kishouStand = (x) => {
  if (stageOf(x, QK) !== 2) return N('大凧の台だ。');
  if (x.flag('jq_kishou_hold')) return N('大凧の台が、置いてあった所だ。');
  if (!jqPro(x, QK)) return [...N('大凧の台だ。凧の糸を、ここに結ぶ。'), ...need(QK)];
  if (!x.flag('jq_kishou_seen')) return N('大凧の台だ。凧の糸を、ここに結ぶ。', '（まずは、観測台で、空を見よう）');
  return [...hide('jq_kishou_stand'), ['sfx', 'item'], ['flag', 'jq_kishou_hold'], ['sync'], dirty, ...unhide('jq_kishou_stand'), ...N('大凧の台を、よいしょと持ち上げた！', '（かざぐるまの立っている所を調べて、置く場所を決めよう）')];
};
const WIND_TEXT = ['かざぐるまは、止まったままだ。\n風が、ぴたりとやんでいる。', 'かざぐるまは、ゆっくり回っている。\nそよそよと、優しい風だ。', 'かざぐるまが、びゅんびゅん回っている！\nぼうしが、飛ばされそうだ。'];
const kishouSpot = (s) => (x) => {
  const st = stageOf(x, QK);
  const say = N(`${s.name}だ。`, WIND_TEXT[s.wind]);
  if (st !== 2 || !x.flag('jq_kishou_hold')) return say;
  const pro = jqPro(x, QK);
  if (!pro) return [...say, ...need(QK)];
  const p = spotAt(s), out = kishouTry(s.k);
  const b = at('jq_kishou_bossmon');
  const n = cloudAt(1), e = cloudAt(2);
  const stand = { x: p.x + 1.2, y: p.y + 0.8 };
  const evening = [
    ['sfx', 'step'], put('st', 'mon:jq_stand', stand), put('ki', 'mon:jq_kite_big', { x: stand.x, y: stand.y + 0.1 }, { shadow: false }), ...N('台を置いて、大凧をつないだ。\n…そして、夕方になった。'),
    // 昼の 所から 夕方の 所へ、雨雲が 流れる
    look({ x: (n.x + e.x) / 2, y: n.y + 1 }), put('cl', 'mon:jq_rain', n, { lift: 2.2 }), go('cl', up({ x: (n.x + e.x) / 2, y: (n.y + e.y) / 2 }, 2.2), { speed: 6, keepDir: true }), look({ x: e.x, y: e.y }), go('cl', up(e, 2.2), { speed: 6, keepDir: true }), W(300), look({ x: p.x, y: p.y - 0.5 }), W(300),
  ];
  const back = (lines) => [...lines, ...rm('st', 'ki', 'cl'), ['look'], ...N('（台は、また持った。ほかの場所も、考えてみよう）')];
  return [
    ...say,
    ['choice', 'ここに、大凧の台を置く？', ['置く', 'やめる'], [
      [
        ...evening,
        ...(out === 'rain' ? back([['sfx', 'splash'], ...hop(['ki'], [stand], 1), ...N('ザーッ！…雨雲が、ちょうど真上に来てしまった！\n大凧が、びしょぬれだ。'), ...S(SOYOKA, '昼にはいなかったのに、夕方には、ここまで来るのね…。')])
          : out === 'calm' ? back([go('ki', up(stand, 0.4), { speed: 1, keepDir: true }), go('ki', up(stand, 0), { speed: 2, keepDir: true }), ...N('…しーん。\n風がないので、大凧は、ぴくりとも上がらない。')])
            : out === 'weak' ? back([go('ki', up(stand, 1.4), { speed: 1.2, keepDir: true }), go('ki', up(stand, 0), { speed: 2, keepDir: true }), ...N('大凧は、ふわりとうかんで…すぐに、ぺたんと落ちた。\n風が、少し弱いみたいだ。')])
              : [
                ['sfx', 'wind'], go('ki', up({ x: stand.x, y: stand.y - 0.5 }, 3.6), { speed: 2.4, keepDir: true }), ['sfx', 'sparkle'], ['flash'],
                ...N('雨雲は、もう東へ流れていった。\n強い風に乗って、大凧が、ぐんぐん上がっていく！'),
                ...S(SOYOKA, 'すごい！予報が、当たったわ！'),
                ['bgm', null], ['shake'], ['sfx', 'thunder'], ['night', true], ...rm('cl'),
                ...N('そのとき、空が、急に真っ暗になった！'),
                put('bo', 'mon:jq_b_cloud', { x: b.x, y: b.y - 1 }, { lift: 7, shadow: false }), go('ki', up({ x: stand.x - 3, y: stand.y + 1 }, 0), { speed: 6, keepDir: true }), ...rm('ki'), go('bo', up(b, 0), { speed: 5, keepDir: true }), ['shake'],
                ['flag', F(QK, 'skill')], ['sync'], dirty, ...rm('bo'),
                ['showMon', 'jq_b_cloud'], ...S(CLOUD, 'ゴロゴロ…！天気を読まれたら、いたずらできないじゃないか！\n風まつりなんか、吹き飛ばしてやる！'), ['showMon', null],
                ...rm('st'), ['night', false],
                ...bossSteps(QK, kishouBossTalk),
                ['look'],
              ]),
      ],
      [],
    ]],
  ];
};
const kishouBoss = bossSpot(QK, { name: '大入道', again: ['嵐雲の大入道が、広場の上で、ごろごろと笑っている！'], ...kishouBossTalk });
const kishouKids = () => S('凧を持った子ども', 'ぼくの凧、空の一番上まで上がったよ！', '夕方の雲がどこへ行くか、ぼくも、当てられるようになったんだ！');

// ───────────── だいほんの 一らん ─────────────
export const JQP_SCRIPTS = {
  jq_mag_host: magHost, jq_mag_p1: magP1, jq_mag_pa: magPa, jq_mag_pb: magPb, jq_mag_candle: magCandle, jq_mag_imps: magImps, jq_mag_door: magDoor,
  jq_mag_lamp: magLamp, jq_mag_orb: magOrb, ...Object.fromEntries(Object.keys(MAG_MIRRORS).map((i) => [`jq_mag_mir${i}`, magMirror(Number(i))])),
  jq_mag_seal: magSeal, jq_mag_boss: magBoss, jq_mag_kid: magKid, jq_mag_kid2: magKid2,
  jq_mon_host: monHost, jq_mon_beam: monBeam, jq_mon_moles: monMoles, ...Object.fromEntries(MON_HOLES.map((_, i) => [`jq_mon_hole${i}`, monHole(i)])),
  jq_mon_shaft: monShaft, jq_mon_wall: monWall, ...Object.fromEntries(MON_CELLS.map(([a, b]) => [`jq_mon_b${a}${b}`, monPunch(a, b)])),
  jq_mon_helper: monHelper, jq_mon_fix: monFix, jq_mon_miners: monMiners, jq_mon_boss: monBoss, jq_mon_dad: monDad, jq_mon_son: monSon,
  jq_per_host: perHost, jq_per_stage: perStage, jq_per_crabs: perDoll, ...Object.fromEntries(PER_MOUNDS.map((_, i) => [`jq_per_mound${i}`, perMound(i)])),
  jq_per_cave_in: perCaveIn, jq_per_pile: perPile, jq_per_boss: perBoss, jq_per_fan: perFan, ...Object.fromEntries(PER_GUESTS.map((g) => [`jq_per_g_${g.id}`, perGuest(g)])),
  jq_biz_host: bizHost, jq_biz_machine: bizMachine, jq_biz_gobs: bizGobs, ...Object.fromEntries(BIZ_CRATES.map((_, i) => [`jq_biz_crate${i}`, bizCrateOpen(i)])),
  jq_biz_cellar_in: bizCellarIn, jq_biz_slips: bizSlips, jq_biz_boss: bizBoss, jq_biz_worker: bizWorker, jq_biz_worker2: bizWorker2,
  ...Object.fromEntries(BIZ_PARCELS.map((b) => [`jq_biz_p_${b.k}`, bizParcel(b.k)])), ...Object.fromEntries(BIZ_PEOPLE.map((m) => [`jq_biz_m_${m.id}`, bizPerson(m)])),
  jq_kishou_host: kishouHost, jq_kishou_chart: kishouChart, ...Object.fromEntries(KISHOU_PERCH.slice(1).map((_, i) => [`jq_kishou_crow${i}`, kishouFlee(i)])), jq_kishou_crows: kishouCrows,
  jq_kishou_door: kishouDoor, jq_kishou_gear: kishouGear, jq_kishou_hill: kishouHill, jq_kishou_stand: kishouStand,
  ...Object.fromEntries(KISHOU_SPOTS.map((s) => [`jq_kishou_s_${s.k}`, kishouSpot(s)])), jq_kishou_boss: kishouBoss, jq_kishou_kids: kishouKids,
};
// パーティーの みんなで 見る（戦い・小さな ダンジョンへ 入る・大きな 場面・ごほうび）
export const JQP_STORY_SCRIPTS = [
  'jq_mag_host', 'jq_mag_imps', 'jq_mag_door', 'jq_mag_seal', 'jq_mag_boss',
  'jq_mon_host', 'jq_mon_moles', ...MON_HOLES.map((_, i) => `jq_mon_hole${i}`), 'jq_mon_shaft', 'jq_mon_miners', 'jq_mon_boss',
  'jq_per_host', 'jq_per_stage', ...PER_MOUNDS.map((_, i) => `jq_per_mound${i}`), 'jq_per_cave_in', ...PER_GUESTS.map((g) => `jq_per_g_${g.id}`), 'jq_per_boss',
  'jq_biz_host', 'jq_biz_machine', 'jq_biz_gobs', ...BIZ_CRATES.map((_, i) => `jq_biz_crate${i}`), 'jq_biz_cellar_in', 'jq_biz_boss',
  'jq_kishou_host', 'jq_kishou_crows', 'jq_kishou_door', ...KISHOU_SPOTS.map((s) => `jq_kishou_s_${s.k}`), 'jq_kishou_boss',
];
