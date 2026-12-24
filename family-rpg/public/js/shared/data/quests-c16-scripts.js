// 第5部 第2章の 攻めの クエスト a27・a28 の だいほん（第158回。quests-v2-scripts.js が まぜる。遊びは world/qv-scenes-c16side.js）
// きまり: 落ちた 星・四角い 足跡・とびら・相棒の 卵の わけに ふれない。氷の 中に いるのは 生き物では なく「かげの 形」と「昔の 息」（こわい・かわいそうに しない）。何位でも わらって 終わる
import { S, N } from './fq-common.js';
import { QV_MEET_C16B, QV_MEET_C16C } from './quests-c16.js';
import { RACE16, RACE_MAP16, RACE_BACK16 } from '../c16side.js';
import { book2Steps } from './story-c16-finds.js';

const [Q27] = QV_MEET_C16B, [Q28] = QV_MEET_C16C;
export const TALK_C16B = {
  a27: {
    ask: ['「ぷしゅーっ」', '川のふちで、溶岩ガメが\n片足を上げて待っている。', 'こうらを、ぽんぽんとたたいた。\n…乗れ、と言っているらしい。', 'となりでは、別のカメたちが\n体操をしている。どうやら、大会だ。'],
    q: '溶岩すべり大会に出る？',
    yes: ['「ぷしゅっ！」\n（前へは勝手に進む。左右によけるだけ！）', '（赤い水晶を、たくさん集めよう。\n準備ができたら、もう一度話しかけよう）'],
    later: ['「ぷしゅう…」\nカメは、その場で昼寝を始めた。', '（気が向いたら、「！」の溶岩ガメに話しかけよう）'],
  },
};
export const TALK_C16C = {
  a28: {
    ask: ['しーっ。…こっちです。', '氷の中に、かげが見えるんです。\nでも、近づいても、だれもいません。', '昔、ここを通った生き物の形だけが、\n氷に残っているみたいなんです。', '名前を当てると、氷が\n透き通るんですよ。ほら、一まい目！'],
    q: '氷の中のかげを、当ててみる？',
    yes: ['ありがとうございます！\n東の氷に近づいて、さわってください。', '外れても、だいじょうぶ。\n見えやすくなるだけです！'],
    later: ['じゃあ、わたしは\nもう少し、にらめっこしてます。', '（気が向いたら、「！」のチズに話しかけよう）'],
  },
};
// ───── a27: 結果 ─────
// list … rank16 の 並び（name・human・hits を 足した 物）。1まどに 2人ずつ
const two = (l) => { const out = []; for (let i = 0; i < l.length; i += 2) out.push(l.slice(i, i + 2).join('\n')); return out; };
export function prizes27(list) { // 人 みんなに、1つずつ ほめる 賞（同じ 賞は 2人に 出ない）
  const P = list.filter((e) => e.human), used = new Set(), out = new Map(), give = (e, t) => { if (e && !out.has(e) && !used.has(t)) { out.set(e, t); used.add(t); } };
  const by = (f) => [...P].filter((e) => !out.has(e)).sort((a, b) => f(b) - f(a))[0];
  give(P.find((e) => e.place === 1), 'つるつる王');
  give(P.find((e) => e.hits === 0), '岩よけ名人');
  give(by((e) => e.n), '水晶ひろい名人');
  { const e = by((q) => q.hits); if (e?.hits >= 5) give(e, '岩と友達賞'); }
  give(by((e) => -e.lost), '風になった賞');
  for (const e of P) for (const t of ['ごきげん賞', 'いいながめ賞', 'ナイスポーズ賞']) give(e, t);
  return P.map((e) => [e.name, out.get(e) || 'ごきげん賞']);
}
export const result27 = (list) => {
  const L = [...list].sort((a, b) => a.place - b.place || (b.human ? 1 : 0) - (a.human ? 1 : 0));
  return [
    ['sfx', 'win'], ...N('ゴール！\nみんな、最後まですべり切った。'),
    ...N('着いた順に、水晶がもらえた！\n先の人から、10こ・6こ・3こだ。'),
    ...N(...two(L.map((e) => `${e.place}番　${e.name}　水晶${e.n}こ${e.bonus ? `＋${e.bonus}` : ''}`))),
    ...N(...two(prizes27(list).map(([n, t]) => `${n}に「${t}」！`))),
  ];
};
export const END_C16B = {
  a27: () => [
    ['sfx', 'sparkle'], ...N('カメたちがいっせいに\nこうらを、かちんと鳴らした。'),
    ...N('一番のカメも、最後のカメも\n同じ顔で、ぽわんと湯気を出している。'),
    ...S(Q27.who, '「ぷしゅっ、ぷしゅーっ！」\n（今日の川は、最高だった、と言っている）'),
  ],
};
export const home27 = () => [['fade', 'out'], ['teleport', RACE_BACK16.map, RACE_BACK16.x, RACE_BACK16.y, 'down'], ['wait', 300], ['fade', 'in']];
const go27 = () => [...N('カメの背中は、平らで\n思ったより、ずっとあったかい。'), ['fade', 'out'], ['teleport', RACE_MAP16, RACE16.MID, RACE16.Y0, 'up'], ['wait', 300], ['fade', 'in']];

// ───── a28: かげと 昔話 ─────
//   mon … かげの 絵・a … 答え・no … ほかの 2つ・hint … まちがえる たびに 1つ ふえる・tale … 透き通った あとの 昔話（声は「氷の声」）
export const SHADOW28 = [
  { mon: 'c15a_twin', a: '大きなカニ', no: ['大きなカブトムシ', 'ひっくり返った机'], hint: ['横に歩きそうな足だ', '大きなはさみが見える'], tale: ['昔々、カニの兄弟が\nじゃんけんをした。ずっと、あいこだった。', '千回やって、二ひきは気がついた。\n「おれたち、チョキしか出せない」', 'それから兄弟は、ずっと仲良しだ。\nどっちも負けないからな。'] },
  { mon: 'c15b_kite', a: '大きなトンボ', no: ['空にあげるたこ', '物ほしざお'], hint: ['羽が何枚もある', '長いしっぽと、大きな目だ'], tale: ['昔々、羽が立派すぎて\nどこにもとまれないトンボがいた。', '草は曲がる。枝は折れる。\n困って、首長の鼻にとまった。', '首長は、くしゃみをがまんした。\n三日も、がまんしたそうだ。'] },
  { mon: 'c15a_hermit', a: 'ヤドカリ', no: ['カタツムリ', '山盛りのかき氷'], hint: ['背中に家がある', '下から、はさみが出ている'], tale: ['昔々、引っ越しの好きな\nヤドカリがいた。', 'ある日、いい貝がなかったので\n大きな氷をせおってみた。', '春になって、家が消えた。\n「すずしい家だった」と笑ったそうだ。'] },
  { mon: 'c15b_wing', a: '空を飛ぶ竜', no: ['大きなかさ', '風にゆれる洗たく物'], hint: ['広げると、とても長い', 'とがったくちばしがある'], tale: ['昔々、空の竜がいた。\n本当は、高い所が苦手だった。', 'ある日、小さな竜が言った。\n「ぼく、飛べないんだ」', '「ちょうどいい。歩こう」\n二ひきは、夕日まで歩いたそうだ。'] },
  { mon: 'c16c_wool', npc: true, a: '毛の長い竜', no: ['大きなモップ', '雪だるま'], hint: ['毛で、足が見えない', '暑がって、舌を出している'], tale: ['昔々、寒い夜に、毛の竜と\n火の竜が、ばったり会った。', '「となりにいても、いいか」\nどっちが言ったかは、残っていない。', '二ひきがねた所だけ、雪が\n丸くとけて、春みたいだったそうだ。'] },
];
export const tale28 = (i, first) => [
  ['sfx', 'sparkle'], ...N(`氷がすうっと透き通った。\n「${SHADOW28[i].a}」だ！`),
  ...(first ? N('氷に残っていた昔の息が\nとけて、小さな声になった。') : []),
  ...S('氷の声', ...SHADOW28[i].tale),
];
export const END_C16C = {
  a28: () => [
    ...N('五まいの氷が、ぜんぶ透き通った。\n洞くつが、少し明るくなった。'),
    ...S('チズ', '五つとも、聞けました！\n…昔の生き物も、けっこう、のんきですね。', '発見帳のすみに、かげの絵を\n描いておきます。はみ出しました！'),
    ...N('はーっと息をかけてみた。\n氷が、くすくす笑った気がした。'),
  ],
};

const during28 = (x, p, b) => S('チズ', b ? `あと${5 - [1, 2, 4, 8, 16].filter((k) => b & k).length}まいです。\nわたし、続きが気になります！` : '東の氷に近づいて、さわってください。\n外れても、だいじょうぶです！');
const book = () => ['choice', 'チズは発見帳を持っている。', ['発見帳のつづきを見る', 'やめる'], [[book2Steps()], []]];
export function c16QvScripts({ hostScript, hooks, openB, openC }) {
  const done = (x, q) => x.flag(`q${q.id}d`);
  const h27 = hostScript(Q27, { thanks: [], during: () => [...S(Q27.who, '「ぷしゅっ！」\n（いつでもいいぞ、と言っている）'), ['choice', '川をすべる？', ['すべる', 'あとで'], [go27(), []]]] });
  const h28 = hostScript(Q28, { thanks: [], during: during28 });
  return {
    ...(openB ? {
      c16side_cheer: () => N('「ぽっ、ぽっ！」\n小さな火で、応援してくれている。'),
      qv_a27_host: (x) => (done(x, Q27) ? [...S(Q27.who, '「ぷしゅーっ！」\n（もう一回すべるか、と言っている）'), ['choice', 'もう一度、すべる？', ['すべる', 'やめておく'], [[['call', (run) => hooks.again(run, 'a27r')], ...go27()], []]]] : h27(x)),
    } : {}),
    ...(openC ? {
      qv_a28_host: (x) => (done(x, Q28) ? [...S('チズ', '氷の声、また聞きたくなりますね。'), ['choice', 'どうする？', ['もう一度、かげを当てる', '発見帳のつづきを見る', 'やめる'], [[['call', (run) => hooks.again(run, 'a28')]], [book2Steps()], []]]] : x.flag('qa28s') ? [...h28(x), book()] : h28(x)),
    } : {}),
  };
}
export const C16_QV_STORY = ['qv_a27_host', 'qv_a28_host'];
