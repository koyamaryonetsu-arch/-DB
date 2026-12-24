// 第143回: 雨の日に 始まる たのまれごと「雨の日の、かさの持ち主」（ルミナの町。1人でも 家族でも 5分ほど）
//
// ・雨・雷雨の 間だけ、かさ屋の 子ども コハルが 町に 出て くる（'@rain'）。受けた あとは 天気が かわっても つづく
// ・遊び: 雨やどりの 3人の 話を 聞いて、3本の かさの どれが その 人の 物か 当てる（ちがって いても 何度でも）
//     答え: ヨネじいさん … 青くて 大きい かさ / ナナ … 赤い 水玉の かさ / 絵かきの ルイ … 黄色い 小さな かさ
// ・天気の 職業の 人・カエルの 仲間が いると、ひとこと ヒント
// ・セーブは フラグだけ（wxq_on・wxq_a〜c・wxq_done）
import { isWeatherJob } from '../battle-sky.js';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
export const WXQ = { on: 'wxq_on', done: 'wxq_done', name: '雨の日の、かさの持ち主', who: 'かさ屋のコハル' };
export const WXQ_FOLKS = [
  { id: 'wxq_a', name: 'ヨネじいさん', right: 0, npc: 'wxq_yone', ask: ['おお、雨やどりじゃよ。\nかさを、店に直しに出しておってのう。', 'わしのかさはな、\n孫と二人で入っても、ぬれんのじゃ。'], hint: '二人で入れる、ということは…。', ok: ['おお、これじゃ、これじゃ！', 'これで、孫をむかえに行けるわい。\nありがとうよ！'] },
  { id: 'wxq_b', name: '女の子のナナ', right: 1, npc: 'wxq_nana', ask: ['くすん…。\nわたしのかさ、まだかなあ。', 'わたしのはね、\n雨粒みたいな丸が、いっぱいなの！'], hint: '雨粒みたいな、丸い模様…。', ok: ['わあ、わたしのかさ！', 'これでもう、雨の日も楽しいね。\nありがとう！'] },
  { id: 'wxq_c', name: '絵かきのルイ', right: 2, npc: 'wxq_rui', ask: ['やあ。雨の町を、かいていたんだ。\nぼくのかさを、知らないかい？', '開くとね、くもり空の下に、\nお日さまが出たみたいになるんだ。'], hint: 'お日さまみたいな色は…。', ok: ['そう、これだよ！', 'ほら、開くと、お日さまだろう？\n助かったよ、ありがとう！'] },
];
export const WXQ_UMBRELLAS = ['青くて大きいかさ', '赤い水玉のかさ', '黄色い小さなかさ'];
const left = (f) => WXQ_FOLKS.filter((p) => !f(p.id));

const helper = (x) => (x.partyChars?.() || []).find((c) => c && (c.species ? /frog/.test(c.species) : isWeatherJob(c.job)));
const folk = (p) => (x) => {
  if (x.flag(p.id)) return S(p.name, ...p.ok.slice(1));
  if (!x.flag(WXQ.on)) return S(p.name, p.ask[0]);
  const h = helper(x);
  return [
    ...S(p.name, ...p.ask),
    ...(h ? (h.species ? N(`${h.name}「ゲコッ！${p.hint}」`) : S(h.name, `雨の日なら、まかせて！\n${p.hint}`)) : []),
    ['choice', 'どのかさを渡す？', [...WXQ_UMBRELLAS, '後にする'], [
      ...WXQ_UMBRELLAS.map((u, i) => (i === p.right
        ? [['sfx', 'item'], ...S(p.name, ...p.ok), ['flag', p.id], ['sync'],
          ['if', (y) => !left(y.flag).length, N('かさは、全部渡し終わった！\nかさ屋のコハルに知らせよう。'), [
            ['call', (run) => run.say(`残りのかさは、あと${left((k) => !!run.owner.char.flags[k]).length}本だ。`)],
          ]]]
        : [['sfx', 'buzz'], ...S(p.name, `「${u}」？\nうーん、それは、ちがうよ。`), ...N('（話を、もう一度よく聞いてみよう）')])),
      [],
    ]],
  ];
};
const CHIKO = WXQ.who;
const host = (x) => {
  if (x.flag(WXQ.done)) return S(CHIKO, 'あの時は、ありがとう！', '雨が上がったら、空を見てね。\n虹が出ると、わたし、うれしくなるの。');
  if (!x.flag(WXQ.on)) return [
    ...S(CHIKO, 'わーん、どうしよう！', 'お店で直したかさを、届けに来たの。\nでも、名札が、雨でぬれて読めなくなっちゃった！', '町のどこかで、3人が雨やどりをして、\nかさを待っているはずなの。'),
    ['choice', '3本のかさの持ち主を、探す？', ['探す', 'あとで'], [
      [...S(CHIKO, 'ありがとう！\nかさは、この3本だよ。'), ...N(`「${WXQ_UMBRELLAS.join('」\n「')}」を預かった！`), ...S(CHIKO, '3人とも、町の中にいると思う。\n話を聞けば、どのかさか、きっと分かるよ！'), ['flag', WXQ.on], ['sync']],
      S(CHIKO, 'そっか…。\n雨がやむまでは、ここにいるね。'),
    ]],
  ];
  const n = left(x.flag).length;
  if (n) return S(CHIKO, `かさは、あと${n}本だね。`, `待っているのは、${left(x.flag).map((p) => p.name).join('と、')}だよ。`);
  return [
    ...S(CHIKO, '全部渡してくれたの！？\nすごい、名たんていだね！', 'お礼に、これをあげる。\nおばあちゃんが、大事にしていた種なの。'),
    ['gold', 800], ['item', 'seed_agi', 1], ['item', 'star_shard', 3],
    ...S(CHIKO, 'それからね、いいことを教えてあげる。\n雨が上がると、昼なら、虹が出るの。', '虹のふもとには、光る宝物が落ちてるんだって。\n一人に一つずつ、拾えるんだよ！'),
    ['flag', WXQ.done], ['unflag', WXQ.on], ['sfx', 'sparkle'], ['sync'],
  ];
};
export const WXQ_SCRIPTS = { wxq_chiko: host, ...Object.fromEntries(WXQ_FOLKS.map((p) => [p.npc, folk(p)])) };

// 受けている（クエストの 画面・地図の しるし。data/sidequests.js の labSubQuests に 足す）
export function wxSubQuests(c, f) {
  if (!f(WXQ.on) || f(WXQ.done)) return [];
  const rest = left(f);
  return [{ name: WXQ.name, who: 'wxq_chiko2', ...(rest.length ? { find: rest[0].npc } : {}), ready: !rest.length,
    text: rest.length ? `ルミナの町で、かさの持ち主を探そう ${3 - rest.length}/3` : 'かさ屋のコハルに知らせよう', hint: '雨やどりをしている人の話を聞けば、どのかさか分かるよ。' }];
}
// 困っている 人の 一らん（data/subquest-hints.js）
export const WXQ_HINT = { id: 'wxq', name: WXQ.name, open: ['c1_clear'], start: WXQ.on, done: WXQ.done, place: 'ルミナの町', who: WXQ.who, npc: 'wxq_chiko', hint: '雨の日に、届け先が分からなくなった物があるそうだ' };
