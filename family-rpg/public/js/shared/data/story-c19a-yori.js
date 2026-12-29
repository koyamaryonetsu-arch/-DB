// 第6部 第2章 第1幕の 台本 5（物語の 係）: より道1 花壇の 札・より道2 雨の 楽器 ※ ネタバレ注意（docs/part6/serifu-c19a.txt）
//   より道1: f0（引き受けた）→ 4つの 包みを 4人に（f1〜f4。順番は 自由・家族で 分けて よい）→ ハコベに 話すと fend と 草かんむり。違う 人に 出しても、包みは なくならない
//   より道2: g0 → 器を ①〜④へ 1つずつ（並べ方は 覚えない）→ 三つの 雨（g1 屋根・g2 天幕・g3 寝台の 下）→ ツユに 話すと gend と 水明かりの ランタン。外れの 並べ方も ちゃんと 音に なる
import { TOYO19 as TY, TSUYU19 as TU, HAKOBE19 as HK, C19A_GIFT as G, C19A_ITEM as I } from '../maps/c19a-names.js';
import { P19 } from '../maps/c19a-looks.js';
import { hand18 } from './gift18.js';
import { ITEMS } from './items.js';
import { S, N, SP, NO, C, K, W, P, OK, mark, hush, sfx, mv, gone, call, no, pic, rustle, cloth, tap, crew, shot19, snd, thing19, hb, ty, tu, hideN } from './story-c19a-kit.js';

const [T2, A1] = [P[W.t2], P[W.a1]], mine = (x, f) => !!x.c?.flags?.[f], F = [K.f1, K.f2, K.f3, K.f4];
// ───── より道1 花壇の 札 ─────
const URA = ['葉が、厚い。とげがある。\n夜だけ、咲く。水は、きらい。', '日に当てると、弱る。\n暗い所で、花だけ、光る。', '麦の間に、勝手に生える。\n青い。抜いても、また出る。', '土が無くても、いい。\n鉄の上の、こけに、根を張る。'];
const TSUTSUMI = ['夜だけ、咲く花の種', '暗い所で、光る花の種', '抜いても、また出る青い花の種', '鉄の上に、根を張る花の種'];
const startFuda = () => crew(['no'], [
  ...S(HK, 'これ、ちがうけど。', 'だれかのでは、ある。'), rustle, hush(1100), ...S(NO, '……届け先は。'), ...S(HK, '知らない。花は、分かる。'),
  ['choice', '', ['引き受ける', '今は、やめておく'], [[...S(HK, '急がない。種だから。'), ...mark(K.f0), ...N('種の包みを、四つ、預かった。\n届け先は、札の裏を読んで、考える。')], []]],
]);
const yosefuda = (x) => (!x.flag(K.f0) ? [...N('「ちがう」の札が、四まい。\n花壇の外に、寄せてある。'), ...startFuda()] : F.every((k) => x.flag(k)) ? N('札が、四まい。\n包みは、もう、無い。') : [...N('札の裏に、書き付けがある。'), ...URA.flatMap((t, i) => (x.flag(F[i]) ? [] : N(t)))]);
export const kanmuri = () => hand18(G.kanmuri, I.kanmuri, S(HK, '抜いた物だから、いい。'), 'c19a_side');
export const kanmuriLeft = (x) => (x.flag(K.fend) && ITEMS[I.kanmuri] && !mine(x, G.kanmuri) ? [kanmuri()] : null);
const endFuda = () => crew(['no'], [...S(NO, '四つとも、当たりだ。'), ...S(HK, 'そう。'), hush(900), rustle, hush(900), ...N('札を四まい、出した。\n「ちがう」の下に、筆で、書き足す。'), rustle, hush(2600), ...S(HK, '残りは、三百と、少し。'), hush(1700), ...S(NO, '……今日は、帰る。'), kanmuri(), ...mark(K.fend)]);
export const hakobeYori = (x) => (!x.flag(C.tane) || x.flag(K.fend) ? null : !x.flag(K.f0) ? startFuda() : F.every((k) => x.flag(k)) ? endFuda() : null); // ハコベに 話した 時
// 四人: いつもの 話の 前に、包みを 出すか えらぶ（「今は、やめておく」で いつもの 話）
const ND = '村長ナディム', PM = 'キノコ畑のおじさんポムル', MG = '畑のおじさんムギオ', RB = '庭師のロボ';
const GET = [
  () => crew(['no'], [rustle, hush(900), ...S(ND, '夜番の花だ。', '水が無かった年に、みんな、\n食べてしまってな。'), ...S(NO, '……花をか。'), ...S(ND, '葉をな。まずかった。'), hush(2000), rustle, ...S(ND, '今度は、見るだけにしよう。')]),
  () => [rustle, hush(700), ...S(PM, 'これ、うちの畑の、目印だ。\nばあさんの代に、消えたんだよ。'), hush(1500), ...S(PM, 'それから、畑を二回、\n見失ってねえ。……お帰り。')],
  () => [rustle, hush(900), ...S(MG, 'こいつか。……こいつなあ。\n麦に、混ざるんだよ。'), rustle, hush(2000), ...S(MG, '子供の時分、毎日、抜いたんだ。\n一本ずつ、ちがう青でな。'), cloth, hush(700), ...S(MG, '……はしっこなら、いいか。')],
  () => [...S(RB, 'この種は、登録に、あります。\n名前だけ、ありました。', '実物は、初めてです。'), hush(1100), ...N('庭は、どこも、うまっている。'), hush(2600), rustle, ...N('……自分の頭の、こけに、植えた。'), hush(900), ...S(RB, '首を、動かせなく、\nなりました。')],
];
const WRONG = [S(ND, 'うちの砂では、二日も、もたん。'), S(PM, 'まぶしい花だねえ。\nここでは、咲かないよ。'), S(MG, '見た事ねえ葉だな。\nうちのじゃ、ない。'), S(RB, '登録に、ありません。\n……きれいです。')];
const offer = (n) => (x, old) => {
  if (!x.flag(K.f0) || x.flag(F[n])) return null; const left = [0, 1, 2, 3].filter((i) => !x.flag(F[i]));
  return [['choice', '種の包みを、出す？', [...left.map((i) => TSUTSUMI[i]), '今は、やめておく'], [...left.map((i) => (i === n ? [...GET[n](), ...mark(F[n]), call((run) => (F.every((k) => run.owner.char.flags[k]) ? N('四つとも、届いた。\nハコベに、知らせよう。') : []))] : WRONG[n])), old]]];
};
export const OFFER19 = { c4_nadim: offer(0), fq_kinoko_host: offer(1), fq_wfield_host: offer(2), c17d_x_robo: offer(3), c17b_x_robo: offer(3) }; // 庭師のロボは 2か所（甲板・船の 庭）。どちらに 話しても 渡せる（印は 同じ 1つ）

// ───── より道2 雨の 楽器 ─────
const NAME = ['たらい', '鉄の鍋', '茶わん', '細いびん'], TONE = ['tarai', 'nabe', 'wan', 'bin'], SLOT = ['一番先に、一つ、落ちる所。', '続けて、たくさん、落ちる所。', '間をあけて、二つずつ、落ちる所。', '最後に、ぽつんと、落ちる所。'];
const UTSU = [0, 1, 2, 3].map((i) => `c19a_utsuwa_${i}`), DROP = A1.utsuwa.map((p) => [p.x + 0.5, p.y + 0.9]), RHY = [[900], [230, 230, 230, 230, 230, 700], [260, 700, 260, 900], [1500]];
const TUNE = [[0, 2, 1, 3], [3, 1, 0, 2], [2, 3, 1, 0]], GK = [K.g1, K.g2, K.g3];
const beat = (k, i) => RHY[i].flatMap((ms) => [snd(TONE[k]), hush(ms)]), round = (l) => l.flatMap((k, i) => beat(k, i));
const [UX, UY] = [A1.utsuwa[0].x - 1.5, A1.utsuwa[0].y + 0.84], [YX, YY] = [A1.toyo.x + 0.5, A1.toyo.y + 0.84];
const after = [ // 三つの 雨
  () => [['hideNpc', 'c19a_tsuyu_a'], tu('_yoko', UX, UY, 'right'), hush(3000), ...S(TY, '……まだ、昼ですよ。'), ['hideNpc', 'c19a_toyo_a'], ty('_sityunomi', YX, YY, 'right'), hush(3000), ...S(NO, 'どっちも、寝たぞ。'), hush(900), ...gone('tsuyu', 'toyo'), ['hideNpc', 'c19a_tsuyu_a', false], ['hideNpc', 'c19a_toyo_a', false]],
  () => [...S(OK, 'あ。……店じまいの音だ。', '母が、これ聞くと、走るんです。\n売り物より、先に、わたしを\n天幕に入れて。'), hush(2000), ...S(OK, '……一回だけ、わたしが先に、\n売り物を入れた。怒られました。')],
  () => [hush(1500), ...S(NO, '……よく寝てたな、おれ。\nこんなの、聞いて。'), ...S(SP, '今も、寝られる？'), ...S(NO, '試すか。'), hush(1700), ...S(NO, '……だめだ。静かすぎて、\nおまえの足音がする。')],
];
const played = (l) => call((run) => {
  const f = run.owner.char.flags, n = TUNE.findIndex((t) => t.every((k, i) => k === l[i])), hit = n >= 0 && !f[GK[n]];
  return [hush(1100), ...round(l), hush(700), ...round(l), hush(900), ...(hit ? [...after[n](), ...mark(GK[n]), call((r) => (GK.every((k) => r.owner.char.flags[k]) ? N('三つの雨が、できた。\nツユに、話してみよう。') : []))] : n >= 0 ? N(['船の屋根の、本降りだ。', '市の天幕の、にわか雨だ。', '寝台の下の、雨もりだ。'][n]) : f[K.g3] ? N('どこかで、降っていそうな雨だ。') : [...N('どこかで、降っていそうな雨だ。'), ...S(NO, '……茶わんで受けてた。初めは。\n一番でかいのは、最後に来る。')])];
});
const put = (l) => (l.length === 4 ? [played(l)] : (() => { const i = l.length, left = [0, 1, 2, 3].filter((k) => !l.includes(k)), set = (k) => [thing19(`ut${i}`, P19.utsuwa[k], ...DROP[i]), tap, hush(500), ...beat(k, i).slice(0, 8), call(() => put([...l, k]))]; return i === 3 ? set(left[0]) : [['choice', SLOT[i], [...left.map((k) => NAME[k]), '今は、やめておく'], [...left.map(set), []]]]; })());
const narabe = () => crew(['no', 'sp'], [...hideN(UTSU), ...put([]), ...gone('ut0', 'ut1', 'ut2', 'ut3'), ...hideN(UTSU, true)]);
const startUta = () => crew(['no'], [...S(TU, '音が、しないの。', 'いやじゃないよ。\n……ちょっと、広い。'), hush(1500), ...S(TU, '本降りの、最初の所が、\n思い出せない。'), ['choice', '', ['手伝う', '今は、やめておく'], [[...mark(K.g0), ...N('しずくの落ちる所が、四つ。\n器を、一つずつ、置いてみよう。')], []]]]);
const utsuwa = (x) => (!x.flag(K.g0) ? startUta() : [['choice', '器が、四つある。', ['並べる', 'また今度'], [narabe(), []]]]);
export const akari = () => hand18(G.akari, I.akari, S(TY, '夜は、暗いですから。外は。'), 'c19a_side');
export const akariLeft = (x) => (x.flag(K.gend) && ITEMS[I.akari] && !mine(x, G.akari) ? [akari()] : null);
const endUta = () => [...S(TU, '四つ目、できた。'), ...hideN(UTSU), rustle, hush(1500), snd('shizuku'), hush(1300), snd('shizuku'), hush(260), snd('shizuku'), hush(2400), snd('shizuku'), hush(4000), ...S(TU, '今の、好き。'), hush(900), akari(), ...mark(K.gend), ...hideN(UTSU, true)];
export const tsuyuYori = (x) => (!x.flag(C.ame) || x.flag(K.gend) ? null : !x.flag(K.g0) ? startUta() : GK.every((k) => x.flag(k)) ? endUta() : null);
export const toyoHint = (x) => (x.flag(K.g0) && !x.flag(K.g1) ? S(TY, '初めに、どん、と来ます。\n細いのは、一番、最後。') : null), okumiHint = (x) => (x.flag(K.g0) && !x.flag(K.g2) ? S(OK, '高いのが、先に、ぴん。\nそれから、鍋を、たたいたみたい。') : null);

export const yoriScripts = (on) => ({ c19a_x_yosefuda: on(yosefuda), c19a_x_utsuwa: on(utsuwa) });
export const YORI_STORY = [];
void T2; void sfx; void mv; void no; void pic; void shot19; void hb;
