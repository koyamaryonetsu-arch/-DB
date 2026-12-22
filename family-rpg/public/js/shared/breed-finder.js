// 第70回: 作れる 魔物から 選ぶ（配合の さがし表。家族の ねがい「何が 生まれるか・その 配合が 何と 何かを 見て 選びたい」）
//   今 いる 親に なれる 魔物（仲間の 魔物 ＋ あずかり中。レベル10 いじょう）の 2ひきの 組を みんな ためして、
//   生まれる 子ごとに「どの 2ひきで 生まれるか」を まとめる。1つ 1つの 組は data/companions.js の breedCandidates と 同じ 計算
//   （ランクが 上がる 子・minLv・4体配合・素材配合〈ふくろの 品〉も 親の 本当の レベル・＋・血統で 見る）
//   サーバーの 酒場（world/breed.js の breedFinder・action 'breedFinder'）と テスト（test/breed-finder-r70.test.js）で 使う
import { BREED_MIN_LEVEL, RANKS, breedCandidates, breedCandMemo, breedPlus, bestiaryKnow, SPECIAL_KINDS } from './data/companions.js';
import { breedTrend, breedTrendMemo } from './breed-calc.js';
import { colorMon } from './data/variants.js';

// 配合の しゅるいの つよさ（小さいほど めずらしい。子の 一覧の しるしに 使う）
const KIND_ORDER = { four: 0, material: 1, special: 2, recipe: 3, same: 4, mix: 5, parent: 6, family: 7 };
const TREND_ORDER = { up: 0, same: 1, down: 2 };
// 親が いる ところ（パーティーに いる 親は 下に。旅立つと こまる ので）
const WHERE_ORDER = { storage: 0, tavern: 1, wagon: 2, party: 3 };

// 親の 一覧（world/breed.js の parentOf と 同じ 形 ＋ key・where）
//   c … キャラ（companions・storage・partyKeys・wagonKeys）。レベル10 いじょうの 魔物だけ
export function breedParents(c) {
  const party = new Set(c?.partyKeys || []), wagon = new Set(c?.wagonKeys || []);
  const out = [];
  const add = (e, where) => {
    if (!e || e.kind !== 'monster' || !e.species || !e.char) return;
    if ((e.char.level || 0) < BREED_MIN_LEVEL) return;
    out.push({ ...e.char, species: e.species, key: e.key, where });
  };
  for (const e of c?.companions || []) add(e, party.has(e.key) ? 'party' : wagon.has(e.key) ? 'wagon' : 'tavern');
  for (const e of c?.storage || []) add(e, 'storage');
  return out;
}

// よい 組が 先: ランクが 下がらない → 育てると 強く なる（↑→↓）→ ＋が 大きい → パーティーに いない 親 → 親の ならび
const busy = (P) => WHERE_ORDER[P.where] || 0;
//   第135回 F4班: 上の じゅんを 1つの 数に する（小さいほど 先。くらべるのが 速い。n … 親の 数・i と j … 親の ならび）
//   ＋は 0〜99（breedPlus）・いる ところは 0〜3 なので、けたは まざらない
function pairOrd(low, trend, plus, A, B, i, j, n) {
  const x = busy(A), y = busy(B);
  return ((((low ? 3 : 0) + TREND_ORDER[trend]) * 100 + (99 - plus)) * 32 + Math.max(x, y) * 8 + x + y) * n * n + i * n + j;
}

// さがし表（parents … breedParents の 形。MONSTERS … data/monsters.js。c … 図鑑と ふくろを もつ キャラ）
//   room … 配合して あける モード（あずかり中 どうしの 組は 仲間が あかないので 入れない）
//   かえす もの: { kids: Map(しゅぞく → { sp, rank, know, pairs: [{ a, b, kind, low, item, plus, trend }] }), pairs: 組の 数 }
//   pairs の a・b は 親の key（a が parents で 先の 方）。どちらを 1ぴきめに しても 同じ（breedCandidates）
//   trend（↑→↓）は shared/breed-calc.js の breedForecast と 同じ（breedTrend。親ごと・組ごとの 能力は 覚えて おく）
export function breedMatrix(parents, MONSTERS, c = null, opts = {}) {
  const g = matrixSteps(parents, MONSTERS, c, opts);
  let r = g.next();
  while (!r.done) r = g.next();
  return r.value;
}

// 第135回 F4班: 少しずつ 計算する 版（けっかは breedMatrix と まったく 同じ）
//   200ぴき 預けて いると 1万5千組 いじょう で 数秒 かかり、その 間 サーバーが 止まって いっしょに 遊ぶ 家族も 動けなかった。
//   slice ミリ秒 ごとに 手を 止めて（rest）、ほかの 人の 分を 先に 進める。live() が false に なったら やめる（null。店を 出た・親が かわった 時）
//   はじめの ひとくぎりで おわれば すぐ m が 入る（魔物が 少ない 時は 今までと 同じ ように その 場で 返事）。おわらなければ job（Promise）
export function breedMatrixJob(parents, MONSTERS, c = null, { slice = 8, rest = () => new Promise((ok) => setTimeout(ok, 0)), live = () => true, ...opts } = {}) {
  const g = matrixSteps(parents, MONSTERS, c, opts);
  const run = () => {
    const until = performance.now() + slice;
    let r;
    do r = g.next(); while (!r.done && performance.now() < until);
    return r.done ? r.value : null;
  };
  const m = run();
  if (m) return { m, job: null };
  const job = (async () => {
    for (;;) {
      await rest();
      if (!live()) return null;
      const v = run();
      if (v) return v;
    }
  })();
  return { m: null, job };
}

// 計算の 中身（yield … ここで 手を 止めて よい。ひとくぎりは 1ミリ秒 ほど）
function* matrixSteps(parents, MONSTERS, c, { room = false } = {}) {
  const know = bestiaryKnow(c);
  const kids = new Map();
  const memo = breedTrendMemo(), cmemo = breedCandMemo();
  const n = parents.length;
  let pairs = 0;
  for (let i = 0; i < parents.length; i++) {
    for (let j = i + 1; j < parents.length; j++) {
      const A = parents[i], B = parents[j];
      if (room && A.where === 'storage' && B.where === 'storage') continue;
      pairs++;
      if (pairs % 8 === 0) yield;
      const cand = breedCandidates(A, B, MONSTERS, c, cmemo);
      for (const it of cand.items) {
        let k = kids.get(it.sp);
        if (!k) kids.set(it.sp, (k = { sp: it.sp, rank: it.rank, know: know(it.sp), pairs: [], ord: [] }));
        const plus = breedPlus(A, B, it.kind === 'same');
        const low = it.rank < cand.hi;
        const trend = breedTrend(A, B, it.sp, plus, memo, low);
        k.ord.push(pairOrd(low, trend, plus, A, B, i, j, n));
        k.pairs.push({ a: A.key, b: B.key, kind: it.kind, low, item: it.item || null, plus, trend });
      }
    }
  }
  for (const k of kids.values()) {
    yield;
    const at = k.ord.map((_, x) => x).sort((x, y) => k.ord[x] - k.ord[y]);
    kids.set(k.sp, { sp: k.sp, rank: k.rank, know: k.know, pairs: at.map((x) => k.pairs[x]) });
  }
  return { kids, pairs };
}

// 子の 一覧の 1行（showLow … ランクが 下がる 組も 数える）
//   kind・item … いちばん めずらしい 配合（4体・素材・特定配合 など）。best … いちばん よい 組（＋・↑→↓）
export function kidSummary(k, MONSTERS, showLow = false) {
  const up = k.pairs.filter((p) => !p.low);
  const use = up.length && !showLow ? up : k.pairs;
  let rare = use[0];
  for (const p of use) if (KIND_ORDER[p.kind] < KIND_ORDER[rare.kind]) rare = p;
  return {
    sp: k.sp, name: MONSTERS[k.sp]?.name || k.sp, rank: RANKS[k.rank], ri: k.rank, know: k.know, unseen: k.know === 0,
    kind: rare.kind, special: SPECIAL_KINDS.includes(rare.kind), item: rare.item || null,
    count: use.length, lowCount: k.pairs.length - up.length, lowOnly: !up.length,
    best: { plus: use[0].plus, trend: use[0].trend },
  };
}

// 子の 一覧（ならび: ランクの 高い じゅん → 図鑑に ない 子が 先 → 名前）。showLow で ないと ランクが 下がる 組だけの 子は のぞく
export function kidList(kids, MONSTERS, showLow = false) {
  const out = [];
  for (const k of kids.values()) {
    const s = kidSummary(k, MONSTERS, showLow);
    if (s.lowOnly && !showLow) continue;
    out.push(s);
  }
  return out.sort((x, y) => (y.ri - x.ri) || ((x.know === 0 ? 0 : 1) - (y.know === 0 ? 0 : 1))
    || x.name.localeCompare(y.name, 'ja') || (x.sp < y.sp ? -1 : x.sp > y.sp ? 1 : 0));
}

// その 子が 生まれる 組（よい じゅん）。showLow で ないと、ランクが 下がらない 組が ある ときは 下がる 組を のぞく
export function kidPairs(k, showLow = false) {
  if (!k) return [];
  const up = k.pairs.filter((p) => !p.low);
  return up.length && !showLow ? up : k.pairs;
}

// 第71回: さがし表の 絵（家族の ねがい「名前だけじゃなく、イラストも 見せて」。client/ui/services.js）
//   子 … { mon, hidden }。図鑑で まだ 見た ことが ない 子は かげ（名前も ？？？。いつもの きまり）
//   親 … { mon }（色ちがいの 色も）。しゅぞくが わからない 時は null
export const kidArt = (k) => (k?.sp ? { mon: k.sp, hidden: !!k.unseen } : null);
export const parentArt = (p) => (p?.species ? { mon: colorMon(p.species, p.color), hidden: false } : null);
