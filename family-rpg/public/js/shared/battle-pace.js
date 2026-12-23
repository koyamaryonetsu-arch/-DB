// 第135回 F5: 戦いの 待ち時間を 短くする（docs/plan-r135-review.md の「F5 実装メモ」）
//
// なおす 前: だれかが 動く たびに 1.5〜4びょう 全員の ゲージが 止まり、4人 対 3びき（速さ「普通」）で 自分の 番から 次の 番まで 約19びょう だった。
// なおした 後（家族の 答え: ふつうの 攻撃の 後の 間を 短く。大技の えんしゅつ・敵と 味方の 強さの つり合いは かえない）:
//   1. 軽い 行動（ふつうの 攻撃・ミス・小さい 呪文・小さい 回復・強化 など。lightAct）の 後の 間を 短く（lightMs）。
//      ボスの 技・前ぶれ・何回も 当たる 技・合体技・ひらめき・味方が 倒れた・戦いの さいごの 行動は 今までの 長さの まま。
//      ほかの 大きい 技は、えんしゅつは そのまま、「れんけい2！」「弱点をついた！」などの みじかい 行の ぶんだけ 短く（trimmedMs）
//   2. だれも 選んで いない 間は、ゲージを PACE.flow 倍の 速さで すすめる（見て いるだけの 時間。同じ きざみを 多く 回す だけなので、動く じゅんばんは 1つも かわらない）
//   3. 止まらない 戦い（家族の 戦い・ウェイト OFF。liveFight）で 選んで いる 人が 損を しない ように（家族が 決めた「止めない」は まもる）
//      a. 選んで いる 間も、その 人の「次の ゲージ」が たまる（keepGauge・takeKeep）。選んだ 行動が おわると、そこから 始まる
//      b. 番が 来た あとに ならんだ 敵の 行動より、選んだ 行動が 先に 出る（queueAt。オートなら そこに ならんで いた）
//      これが ないと、家族 4人が 2びょうずつ 選ぶ だけで 番の 回数が オートの 6割に なり、オートで 勝てる ボスに まず 勝てなかった
//      選ばずに 待っても、オートより 多く 動ける ことは ない（たまる 速さは ふだんの ゲージと 同じ・時間と 量に かぎりが ある）
//
// 強さが かわらない わけ: 間（lock）の 間は 戦いの 時間（ゲージ・どく・れんけい・効き目）が もともと すすまない。
//   だから 間を 短くしても、2 で 早送りしても、動く じゅんばん・らんすうは 前と まったく 同じ（test/battle-pace-r135.test.js）。
//   かわるのは「人が 選ぶ 間」だけ（3）。1人の 戦い（ウェイト ON。選ぶ 間は 止まる）は 3 も きかない
import { ABILITIES } from './data/abilities.js';
import { AX_LOCK_BASE } from './ax-time.js';
import { mergeHits, tidyLines, leadLines, maxHits, hitPopGap } from './battle-hits.js';
import { isTalkEvent } from './battle-talk.js';

// fx・first・more・echo・minor・min … ミリびょう（速さ・文字の 速さ 1 の とき。文は 文字の 速さで、ほかは 戦いの 速さで わる）
//   first … はじめの 2行（だれが 何を した・その けっか）、more … 3行目から、echo … 前の 行と 同じ 形（「〜に◯のダメージ！」が 2体目 いこう）、
//   keep … 選びはじめて から 次の ゲージが たまる 時間（技の えんしゅつの 間は 数えない）
//   minor … れんけい・弱点・会心（バナーや 数の ポップでも 出る みじかい 行）、long … （ ）の 文や 長い 文（今までと 同じ 1行 380）
export const PACE = { fx: 200, first: 225, more: 320, echo: 240, minor: 90, long: 380, min: 640, spellFx: 180, mp: 8, longLen: 26, flow: 2, keep: 4000 };

const MINOR = /^(れんけい\d+！|弱点をついた！|会心の一撃！|魔力が暴走した！|追撃！)$/;
const SUPPORT = new Set(['heal', 'cure', 'buff', 'debuff', 'status', 'cover', 'regen', 'mpHeal', 'drainMp']);
const DAMAGE = new Set(['phys', 'magic', 'drainHp']);

// 短く しては いけない 行動か（大事な 知らせ・見せ場・数を ずらして 出す 技）
function heavyAct(b, c, ev) {
  if (!ev?.fx || ev.dual || ev.hirameki || ev.big || ev.goof || ev.talk === true) return true;
  if (ev.counter?.length || ev.counters?.length || ev.joined?.length || ev.swap || ev.chantBreak || ev.dualBreak) return true;
  const rs = ev.results || [];
  // 何回も 当たる 技（数を 0.2びょうずつ ずらして 出して、さいごに 合計。battle-hits.js）
  if (rs.length > 1 && new Set(rs.map((r) => r.id)).size < rs.length) return true;
  // 味方が 倒れた・つうこんの一撃・ボスを 倒した
  for (const r of rs) {
    const t = b.get(r.id);
    if (t?.side === 'ally' && (!t.alive || (r.crit && r.dmg > 0))) return true;
    if (t?.side === 'enemy' && t.boss && !t.alive) return true;
  }
  if ((ev.upd || []).some((u) => u && u.side === 'ally' && u.alive === false)) return true;
  // ボスの 技（ふつうの 攻撃と、ねむり・マヒで 動けない 時は べつ）
  return !!(c.side === 'enemy' && c.boss && ev.fx.type === 'ability');
}

// 軽い 行動か。b … Battle、c … 動いた 人、ev … できあがった 行動
export function lightAct(b, c, ev) {
  if (heavyAct(b, c, ev) || ev.extraLock > 0) return false;
  switch (ev.fx.type) {
    case 'attack': case 'item': case 'sleep': case 'paralyze': return true;
    case 'ability': {
      const a = ABILITIES[ev.ability];
      // fx.ax … 大技の えんしゅつが ある 技（shared/ax-time.js）
      if (!a || ev.fx.ax || a.kind === 'combo' || a.hirameki || (a.mp || 0) > PACE.mp) return false;
      const e = a.effect || {};
      if (!DAMAGE.has(e.type) && !SUPPORT.has(e.type)) return false;
      // 味方の おおぜいに 当たる 敵の 技は 軽く ない
      return !(c.side === 'enemy' && new Set((ev.results || []).filter((r) => b.get(r.id)?.side === 'ally').map((r) => r.id)).size > 1);
    }
    default: return false;
  }
}

// 行を 分ける: 'minor' … みじかい 知らせ、'long' … （ ）の 文・長い 文、'echo' … 前の 行と 同じ 形（名前と 数だけ ちがう）、'main' … ほか
export function lineKinds(lines, names = []) {
  const seen = new Set();
  return (lines || []).map((l) => {
    if (MINOR.test(l)) return 'minor';
    if (l.length > PACE.longLen || l[0] === '（') return 'long';
    let k = l;
    for (const n of names) if (n) k = k.split(n).join('@');
    k = k.replace(/\d+/g, '#');
    if (seen.has(k)) return 'echo';
    seen.add(k);
    return 'main';
  });
}

// 軽い 行動の 間（ミリびょう）。names … 戦いに いる 人の 名前（長い 順。同じ 形の 行か 見る ため）
export function lightMs(lines, { speed = 1, textSpeed = 1, names = [], spell = false } = {}) {
  let ms = 0, n = 0;
  for (const k of lineKinds(lines, names)) {
    if (k === 'main') ms += n < 2 ? PACE.first : PACE.more;
    else ms += PACE[k];
    if (k !== 'minor') n++;
  }
  return Math.round(Math.max(PACE.min / speed, (PACE.fx + (spell ? PACE.spellFx : 0)) / speed + ms / textSpeed));
}

// 軽く ない 行動でも、みじかい 知らせ（れんけい・弱点・会心）と 同じ 形の 行の ぶんだけ 短く（えんしゅつの 長さより 短くは しない）
function trimmedMs(ev, full, { speed, textSpeed, names }) {
  if (ev.extraLock > 0 && !ev.fx.ax) return full; // 場面の 長さ（ボスの しくみ など）
  let cut = 0;
  for (const k of lineKinds(ev.lines, names)) if (k === 'minor' || k === 'echo') cut += PACE.long - PACE[k];
  const show = (AX_LOCK_BASE + (ev.extraLock || 0) + 200) / speed;
  return Math.round(Math.max(Math.min(full, show), full - cut / textSpeed));
}

// ───────────── 大技（第138回）─────────────
// 前は「絵の 長さ ＋ 行の 数 × 0.48びょう」を 足して いたので、絵を 2びょうに した 大技の 後が 平均 1.4びょう のびた（5体に 何回も 当たる 技は 16びょう）。
// 今は 絵の 間に 文を すすめる: 数が 出る 時（hit）に けっかの 行を 出しはじめて、
//   間 ＝ 絵が 終わる まで ・ けっかの 行を 読む まで ・ 何回も 当たる 数と「合計」が 出おわる まで の いちばん 長い 物
// 文も 同じ 形の 行を 1行に（battle-hits.js の tidyLines）。敵が 全滅したら、倒した 知らせの 後の 行（回復・強化）は みじかく
// BIG … ミリびょう。tail … 絵の 後の 余韻、first … けっかの はじめの 行、more … つぎから、sum …「合計」を 読む、hit … 大技で ない 技の 当たる まで、cap … 文を 読む ために 待つ 上限
export const BIG = { tail: 200, first: 460, more: 320, minor: 90, sum: 760, hit: 500, cap: 2850 };

// 行動の 文を まとめて、今までの 長さ（full）を きめる（battle.js の executeNext。文は ここで きまる）。plan … 大技の 時間（axMarkEvent の へんじ）
export function fullLock(b, c, ev, plan = null) {
  const light = !plan && lightAct(b, c, ev);
  mergeHits(ev);
  const won = b.aliveEnemies().length === 0;
  if ((!light || won) && !isTalkEvent(ev, b)) ev.lines = tidyLines(ev.lines, b.combatants);
  const hits = maxHits(ev.results), extra = ev.extraLock || 0;
  const pops = hits > 1 ? (hits - 1) * hitPopGap(hits) + BIG.sum : 0;
  const scene = plan && !ev.dual && extra > plan.lockMs; // 場面の 長さ（ボスの しくみ など）が 大技より 長い
  if (!plan || scene) return Math.round(Math.max(b.pace(450, 380, ev.lines.length, 900) + extra / b.speed, pops ? (BIG.hit + pops) / b.speed : 0));
  const hitAt = plan.realMs - (plan.end - plan.hit) / plan.ts;
  let read = 0, n = 0, down = false;
  const fell = (ev.results || []).some((r) => { const t = b.get(r.id); return t?.side === 'ally' && !t.alive; }); // 味方が 倒れた 知らせは 読みきる
  const lead = leadLines(ev.lines, ev.dual?.name || ev.name);
  lineKinds(ev.lines).forEach((k, i) => {
    if (i < lead) return;
    if (k === 'minor' || (won && down)) read += BIG.minor;
    else read += n++ ? (k === 'long' ? PACE.long : BIG.more) : BIG.first;
    if (won && /倒した！$/.test(ev.lines[i])) down = true;
  });
  return Math.round(Math.max(
    (Math.max(plan.realMs, AX_LOCK_BASE + extra) + BIG.tail) / b.speed,
    Math.min(hitAt / b.speed + read / b.textSpeed, fell ? Infinity : BIG.cap / Math.min(b.speed, b.textSpeed + 0.05)),
    (hitAt + pops) / b.speed,
    PACE.min / b.speed + (PACE.first * (lead + n)) / b.textSpeed,
  ));
}

// 行動の 間を きめる（battle.js の executeNext）。full … 今までの 長さ
export function actLock(b, c, ev, full) {
  if (heavyAct(b, c, ev)) return full;
  const o = { speed: b.speed, textSpeed: b.textSpeed, names: b.combatants.map((x) => x.name).sort((x, y) => y.length - x.length) };
  if (!lightAct(b, c, ev)) return trimmedMs(ev, full, o);
  o.spell = ev.fx.type === 'ability' && ABILITIES[ev.ability]?.effect?.type === 'magic';
  return Math.min(full, lightMs(ev.lines, o));
}

// 画面から: だれかが 選んで いるか（list … 画面の combatants）
export function someoneChoosing(list) {
  for (const c of list || []) if (c.side === 'ally' && c.controller && !c.auto && c.alive && c.ready) return true;
  return false;
}

// 人が 今 選んで いる（自分の 番が 来て まだ えらんで いない・合体技の さそいの 返事を 待って いる）
export function deciding(b) {
  return b.invites.size > 0 || b.humans().some((h) => h.alive && h.ready);
}

// 早送りして よいか（だれも 選んで いない・何も おきて いない）
export function flowOk(b) {
  return !(b.over || b.pendingEnd || b.lock > 0 || b.queue.length || b.tell || deciding(b));
}

// この ティックで よぶんに すすめる きざみの 数（battle.js の tick。PACE.flow が 2 なら 1つ）
export function flowSteps(b) {
  if (!flowOk(b)) { b.flowAcc = 0; return 0; }
  b.flowAcc = (b.flowAcc || 0) + PACE.flow - 1;
  const n = Math.floor(b.flowAcc + 1e-9);
  b.flowAcc -= n;
  return n;
}

// ───────────── 選んで いる 人が 損を しない ように（3） ─────────────
// c.keep … たまった 次の ゲージ（0〜KEEP_MAX）、c.keepMs … この 番で 選んで いる 時間（本当の ミリびょう）、c.readyAt … 番が 来た 戦いの 時間
export const KEEP_MAX = 99;
export const liveFight = (b) => !b.wait || b.family();

// 選んで いる 人の 次の ゲージ（battle.js の advance。dt … すすんだ 戦いの 時間、ms … 本当の 時間、rate … ふだんの ゲージの 速さ）
//   ・PACE.keep まで（席を はなれて いる 人の 分が いくらでも たまる ことは ない。1回 ぶんより 多くも たまらない）
export function keepGauge(b, c, dt, ms, rate) {
  if (!c.controller || c.auto || c.status?.sleep || c.status?.paralyze || (c.keepMs || 0) >= PACE.keep) return;
  c.keepMs = (c.keepMs || 0) + ms;
  c.keep = Math.min(KEEP_MAX, (c.keep || 0) + rate * dt);
}
// 新しい 番が 来た
export function startTurn(b, c) {
  c.keep = c.keepMs = 0;
  c.readyAt = b.time;
}
// 行動が おわった: base（ふだんは 0。すぐ 動ける 技などは 60・80、反動の ある 技は −40 など）から たまった 分だけ すすめて 始める
export function takeKeep(c, base = 0) {
  const k = c.keep || 0;
  c.keep = c.keepMs = 0;
  return k > 0 ? Math.max(base, Math.min(KEEP_MAX, base + k)) : base;
}
// 選んだ 行動を ならびの どこに 入れるか: 番が 来た あとに ならんだ 行動の 前
export function queueAt(b, c) {
  const i = liveFight(b) && c.readyAt >= 0 ? b.queue.findIndex((q) => q.at > c.readyAt) : -1;
  return i < 0 ? b.queue.length : i;
}

// ───────────── 4. 敵だけが つづけて 動きすぎない（第135回 F6。職業クエストの ボス）─────────────
// 前は、速い ボス（2回行動）の 番が、味方の だれの 番も 来ない うちに 2回・3回と 来て、4〜6回 つづけて 動く ことが あった。
// 敵の がわが つづけて 動いた 数（番が 来た 時に 数える）が foeMax を こえそうな 時は、つぎの 味方の 番が 来るまで ゲージが いっぱいの まま 待つ。
//   ・ゲージの 速さは かえない。味方の ゲージが たまる までの 少しの 間 だけ（選ぶ のを 待つ のでは ない: 番が 来たら 数は 0 に もどる）
//   ・味方が みんな 選んで いる 途中（これから 番が 来る 人が いない）なら 待たない ＝ 選ばずに いても 敵は 動く（選ぶ 間 止まらない きまりは そのまま）
//   ・c.rest を もつ 敵だけ（data/jq-monsters.js の jqBattleMod）
const FOE_MAX = 4;
export function foeMax(b) {
  const n = b.enemies.reduce((a, e) => a + (e.alive && !e.fled ? e.turns || 1 : 0), 0);
  return Math.max(2, Math.min(FOE_MAX, n));
}
// 戦いの はじめ: さいしょの 味方の 番が 来るまで、敵は みんなで 1回だけ（2回行動の ボスも。前は 番が 来る 前に 2回 動かれて、仲間が 倒れて いる ことが あった）
const opening = (b, c) => c.side === 'enemy' && !!c.rest && !b.allyCame;
export const foeActs = (b, c) => (opening(b, c) ? 1 : c.turns || 1);
export function foeRest(b, c) {
  if (c.side !== 'enemy' || !c.rest) return false;
  if (opening(b, c) ? !b.foeCame : !(b.foeRun > 0) || b.foeRun + (c.turns || 1) <= foeMax(b)) return false;
  return b.allies.some((a) => a.alive && !a.fled && !a.ready && !a.queued && !a.waitDual && !a.dualHold);
}
// 番が 来た（battle.js の onReady）
export function foeTurn(b, c) {
  b.foeRun = c.side === 'enemy' ? (b.foeRun || 0) + foeActs(b, c) : 0;
  if (c.side === 'enemy') b.foeCame = true; else b.allyCame = true;
}
