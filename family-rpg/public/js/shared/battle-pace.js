// 第135回 F5: 戦いの 待ち時間を 短くする（docs/plan-r135-review.md の「F5 実装メモ」）
//
// なおす 前: だれかが 動く たびに 1.5〜4びょう 全員の ゲージが 止まり、4人 対 3びき（速さ「普通」）で 自分の 番から 次の 番まで 約19びょう だった。
// なおした 後（家族の 答え: ふつうの 攻撃の 後の 間を 短く。大技の えんしゅつ・敵と 味方の 強さの つり合いは かえない）:
//   1. 軽い 行動（ふつうの 攻撃・ミス・小さい 呪文・小さい 回復・強化 など。lightAct）の 後の 間を 短く（lightMs）。
//      ボスの 技・前ぶれ・何回も 当たる 技・合体技・ひらめき・味方が 倒れた・戦いの さいごの 行動は 今までの 長さの まま。
//      ほかの 大きい 技は、えんしゅつは そのまま、「れんけい2！」「弱点をついた！」などの みじかい 行の ぶんだけ 短く（trimmedMs）
//   2. だれも 選んで いない 間は、ゲージを PACE.flow 倍の 速さで すすめる（見て いるだけの 時間。同じ きざみを 多く 回す だけなので、動く じゅんばんは 1つも かわらない）
//   3. 人が 選んで いる 間（家族の 戦い・ウェイト OFF）は、ゲージの 進み方を 前と 同じに する。
//      短くした ぶんの 間（lag）を ゲージだけ 待つ。止めは しない（家族が 決めた こと）。選ぶ 間に 敵が 動く 回数が 前より ふえない ように
//
// 強さが かわらない わけ: 間（lock）の 間は 戦いの 時間（ゲージ・どく・れんけい・効き目）が もともと すすまない。
//   だから 間を 短くしても、2 で 早送りしても、動く じゅんばん・らんすうは 前と まったく 同じ（test/battle-pace-r135.test.js）。
//   かわりうるのは「人が 選ぶ 間に 進む 戦いの 時間」だけで、それを 3 で 前と 同じに する
import { ABILITIES } from './data/abilities.js';
import { AX_LOCK_BASE } from './ax-time.js';

// fx・first・more・echo・minor・min … ミリびょう（速さ・文字の 速さ 1 の とき。文は 文字の 速さで、ほかは 戦いの 速さで わる）
//   first … はじめの 2行（だれが 何を した・その けっか）、more … 3行目から、echo … 前の 行と 同じ 形（「〜に◯のダメージ！」が 2体目 いこう）、
//   minor … れんけい・弱点・会心（バナーや 数の ポップでも 出る みじかい 行）、long … （ ）の 文や 長い 文（今までと 同じ 1行 380）
export const PACE = { fx: 200, first: 225, more: 320, echo: 240, minor: 90, long: 380, min: 640, spellFx: 180, mp: 8, longLen: 26, flow: 2, lag: 1 };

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

// 短くした ぶんを おぼえる（人が 選んで いる 間だけ。ゲージが その ぶん 待つ）
export function addLag(b, cut) {
  if (cut > 0 && deciding(b)) b.lag = (b.lag || 0) + cut * PACE.lag;
}

// この ティックは ゲージを 待たせるか（battle.js の tick。stopped … ウェイトで 止まって いる）
export function lagHold(b, dtReal, stopped) {
  if (!(b.lag > 0)) return false;
  if (stopped || !deciding(b)) { b.lag = 0; return false; }
  b.lag -= dtReal;
  return true;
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
