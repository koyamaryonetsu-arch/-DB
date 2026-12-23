// 第138回: 素早さの 差を ゆるやかに する（docs/plan-r138-speed.md）
//
// なおす 前: 素早さ・職業ボーナスの「行動ゲージのはやさ」・はじめの 運で、いちばん 速い 人と 遅い 人の ゲージの 速さが 約1.35倍 ちがい、
//   バフ なしでも 3巡に 1回は「ほかの人が 1回 動く 前に 2回」動いて いた。
// 今の きまり:
//   1. 戦い 全体の 速さは 今までと 同じ。戦いに いる みんな（ボスの 戦いでは 味方だけ）の へいきんの 速さ M を もとに、差だけを 縮める（squeeze）
//   2. 差には かぎりが ある: いちばん 速い 人と いちばん 遅い 人で およそ 1.17倍 まで（職業ボーナスも 入れて。バフ・作戦・すがた は べつに かかる）
//   3. 素早さの 順に 動く。戦いの はじめの ゲージは、速い 人から 順に 同じ はばで ならべる（startGauges）。
//      みんなが いっぺんに 動いて、そのあと 何回も 動く ボスだけの 時間が 続く ことが ない ように、番を 散らす
//      運は 速さの ほうに 少しだけ（luck。その 戦いの 間 ずっと 同じ）。だから、素早さが 近い 人の 順は 戦いごとに 入れかわるが、
//      1つの 戦いの 中で 順が とちゅうで 入れかわって「2回 つづけて」に なる ことは、始めの 3巡では ない
//   4. ボスと その 手下（ボスの 戦いの 敵）の 速さは 今までの まま（ボスごとに 2回行動・speed で 強さを 決めて あるため）。
//      宝の地図の 主だけは、同じ 時間に 動く 回数の まま、番を 味方と 同じくらいの 間に ならす（bossTurns）
//
// かんたんに: tempo ＝ M × e^{ cap × tanh( power × ln(自分/M) ÷ cap ) } × luck（へいきんが M に なる ように ならす）
export const TEMPO = { power: 0.6, cap: 0.08, luck: 0.012, head: 17.5, bossLuck: 6, spread: 70, bossSpread: 40, room: 92, bossMin: 0.97, bossActs: 0.935 };

// 差を 縮めた 倍率（x … 自分の 速さ ÷ へいきんの 速さ）
export function squeeze(x) {
  return Math.exp(TEMPO.cap * Math.tanh(TEMPO.power * Math.log(x) / TEMPO.cap));
}

// ボスの 戦いか（ボスが いる）
export const bossFight = (b) => !!b.boss || b.combatants.some((c) => c.side === 'enemy' && c.boss);

// 速さを ならす 仲間（もとの 速さが とても 遅い 物〈動かない しかけ など〉は 入れない）
function pool(b) {
  const boss = bossFight(b);
  return b.combatants.filter((c) => !c.fled && !(c.boss && c.side === 'enemy') && !(boss && c.side === 'enemy') && (c.speed || 1) > 0.3 && c.agi > 1);
}

// 戦いの みんなの tempo を 決める（battle.js の initAtb・advance。人や 素早さが かわった 時だけ 計算する）
//   base(c) … もとの 速さ（agiFactor(素早さ) ×（1＋職業ボーナス））
export function syncTempo(b, base) {
  let sig = b.combatants.length;
  for (const c of b.combatants) sig = (sig * 31 + (c.agi || 0) * 7 + (c.jb?.speed || 0) * 1000 + (c.fled ? 3 : 0) + (c.tluck || 0)) % 1e9;
  if (b._tempoSig === sig) return;
  b._tempoSig = sig;
  const list = pool(b);
  for (const c of b.combatants) c.tempo = 0; // 0 … もとの 速さの まま（ボスなど）
  if (!list.length) return;
  const bs = list.map(base);
  const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
  const M = mean(bs);
  const f = bs.map((v, i) => squeeze(v / M) * (1 + (list[i].tluck || 0)));
  const k = M / mean(f);
  list.forEach((c, i) => { c.tempo = f[i] * k; });
  b.tempoMean = M;
  for (const c of b.combatants) bossTurns(b, c, base);
}

// 宝の地図の 主（tm_…。speed 0.7・2回行動）: 前は 味方が 2回 動く 間に 1回（2つ つづけて）しか 番が 来なかった（6わりの 番で）。
//   味方の へいきんの 速さ（× bossMin）まで 番を 早くして、その ぶん 1つの 番の 回数を へらす（2回・1回・2回…。c.actEach は へいきんの 回数）。
//   同じ 時間に 動く 回数は ほぼ 前と 同じ（bossActs … 勝率が かわらない ように はかった 倍率）。speed の 数は かえない
//   物語の ボスには 使わない: 前ぶれ・構え・見通しの目 などの しくみが 番の 数で できて いて、同じ 事を すると 勝率が 10〜20% さがった
const evenBoss = (c) => c.boss && c.side === 'enemy' && c.turns === 2 && String(c.species).startsWith('tm_');
function bossTurns(b, c, base) {
  if (!evenBoss(c)) return;
  const v = base(c), k = c.actK || Math.min(2, b.tempoMean * TEMPO.bossMin / (v * c.speed));
  if (k < 1.06) return;
  c.actK = k;
  c.actEach = 2 / k * TEMPO.bossActs;
  c.tempo = v * k;
}
// この 番に 動く 回数（battle-pace.js の foeActs）
export function turnActs(c) {
  if (!c.actEach) return c.turns || 1;
  c.actSum = (c.actSum ?? 0.5) + c.actEach;
  const n = Math.max(1, Math.floor(c.actSum + 1e-9));
  c.actSum -= n;
  return n;
}

// はじめの ゲージ: 速い 人が 前。はばは、3巡めまで「2回 つづけて」に ならない 広さまで
//   （速さの 差が r 倍の 2人は、ゲージの 差が 100 − 300 ×（r − 1）より 小さければ、3巡めまで ぬかれない）
//   bossSpread … ボスの 戦いの はば（広いほど 回復が 間に合って 勝ちやすい。勝率が 前と 同じに なる ように はかった）
//   mid … みんなの まん中の ゲージ。[人, ゲージ] の ならび
export function startGauges(b, mid) {
  const list = b.combatants.filter((c) => c.tempo > 0 && !c.actEach).sort((x, y) => y.tempo - x.tempo);
  const n = list.length;
  if (n < 2) return list.map((c) => [c, mid]);
  const wide = Math.max(0, Math.min(bossFight(b) ? TEMPO.bossSpread : TEMPO.spread, TEMPO.room - 300 * (list[0].tempo / list[n - 1].tempo - 1)));
  const low = Math.max(0, mid - wide / 2);
  return list.map((c, i) => [c, low + wide * (n - 1 - i) / (n - 1)]);
}

// この きざみで ゲージが いっぱいに なる 人が 2人 いじょう なら、本当に 早く いっぱいに なる 人から（rate … ゲージの 速さ）
//   ボスの 戦いの 敵は 前と 同じ: 同時なら 味方が 先（先に ならんだ ボスが、ならんで いる 味方を 倒して つづけて 動く ことが ない ように）
export function readyFirst(list, dt, rate) {
  let n = 0;
  for (const c of list) if (c.alive && !c.fled && !c.ready && !c.queued && c.atb + rate(c) * dt >= 100) n++;
  if (n < 2) return list;
  const left = new Map(list.map((c) => [c, (100 - c.atb) / Math.max(1e-9, rate(c))]));
  const foe = (c) => (c.side === 'enemy' && (c.actEach || !(c.tempo > 0)) ? 1 : 0);
  return [...list].sort((a, b) => foe(a) - foe(b) || left.get(a) - left.get(b));
}
