// 第6部 第1章「帰らずの嵐」の ボスの 土台（battle-c9a.js・battle-c9b.js から 短い よびだしで よぶ。ほかの たたかいは かわらない）
// ※ ネタバレ注意。docs/plan-part6.md・docs/part6-c18a.md。1つの ボスに しかけは 1つ（中みは それぞれの ファイル）
//   'ikari' 錨鳴らし・'nomi' 船呑み（battle-c18a.js）・'tsuna' 綱切り・'koe' 声集め（battle-c18b.js）・'hikui' 灯食い・'hokorobi' ほころび（battle-c18c.js）・'karisu' 借り巣・'ikizumari' 息づまり・'ooiki' 大息づまり（battle-c18d.js）・第2章 'nekosogi' ねこそぎ・'nagaame' ながあめ（battle-c19a.js）・第2幕 'nariyamazu' 鳴りやまず・'kusuburi' くすぶり（battle-c19b.js）
// ここに ある 物（どの ボスも 同じ）:
//   ・数は monsters-c18a.js の c18。人数で 合わせる きまり（few・bare・solo・monK）は 前の 部と 同じ
//   ・たおさない: HP が 1 に なると 勝ち（KIT.down の 文。口の 中の 人などは KIT.clear で もどす）
//   ・与える・受ける ダメージの 倍（KIT.hit・KIT.taken）
//   ・オート・自動の 仲間・知って いる 人の 判断（KIT.plan）: いそぎの 回復が 先
//   ・がめんへ: c18Kind・open18（攻めどき）・down18 と KIT.pub の 物（曲・絵も 見る。名前を かえない）
import { MONSTERS } from './data/monsters.js';
import { peopleOf10 } from './battle-c10a.js';
import { pickPeople } from './battle-c9a.js';
import { fighters, hide } from './battle-c17-kit.js';
import { IKARI_KIT, NOMI_KIT } from './battle-c18a.js';
import { TSUNA_KIT, KOE_KIT } from './battle-c18b.js';
import { KITS18C, c18cHold, c18cNeedle } from './battle-c18c.js'; // 第3幕: 灯食い・ほころび
import { KITS18D } from './battle-c18d.js'; // 第4幕: 借り巣・息づまり・大息づまり
import { KITS19A } from './battle-c19a.js'; // 第2章 第1幕: ねこそぎ・ながあめ
import { FX19B, KITS19B } from './battle-c19b.js'; // 第2幕: 鳴りやまず・くすぶり

// 使う 時に 引く（ボスの ファイルと 読み合って いる ので、読む 順で 止まらない ように）
const KITS = { get ikari() { return IKARI_KIT; }, get nomi() { return NOMI_KIT; }, get tsuna() { return TSUNA_KIT; }, get koe() { return KOE_KIT; }, get hikui() { return KITS18C.hikui; }, get hokorobi() { return KITS18C.hokorobi; }, get karisu() { return KITS18D.karisu; }, get ikizumari() { return KITS18D.ikizumari; }, get ooiki() { return KITS18D.ooiki; }, get nekosogi() { return KITS19A.nekosogi; }, get nagaame() { return KITS19A.nagaame; }, get nariyamazu() { return KITS19B.nariyamazu; }, get kusuburi() { return KITS19B.kusuburi; } };
let fx = null; const fxOf = () => (fx ||= Object.assign({}, ...Object.values(KITS).map((k) => k.fx)));
export const c18State = (b) => b?.c18 || null;
export const body18 = (b) => (b?.c18 ? b.get(b.c18.body) : null);
export const live18 = (b) => !!b?.c18 && !b.c18.won && !!body18(b)?.alive;
const kitOf = (b) => KITS[b.c18.kind];

// しかけの 数（人数で 合わせた もの）
export function conf18(species, b = null) {
  const c = MONSTERS[species]?.c18 || {}, pick = pickPeople(c, b, peopleOf10);
  const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
  return { ...c, n: b ? fighters(b) : 4, hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons) };
}
const conf = (b) => conf18(body18(b)?.species, b);

// ───────────── はじめ（battle-c9b.js の setupC9b から）─────────────
export function setupC18(b, lines) {
  const body = b.enemies.find((e) => MONSTERS[e.species]?.c18);
  if (!body) return false;
  b.c9songOn = true;
  b.mechBoss = true;
  b.tellAll = true; // 人が えらんで いる 間の 待ち方は 前の 部と おなじ
  const cf = conf18(body.species, b), K = KITS[cf.kind];
  if (cf.hp !== 1) body.maxHp = body.hp = Math.max(1, Math.round(body.maxHp * cf.hp));
  if (cf.atk !== 1) body.dmgRate = cf.atk;
  if (cf.head > 0) body.head18 = cf.head; // 最初の 一手だけ おくらせる（一度も 命令を えらべない まま 倒れない ように。力・速さ・体力は かえない。battle.js の initAtb）
  hide(body, '_b18', b);
  b.c18 = { kind: cf.kind, won: false, body: body.id, acts: 0, rest: 0, ...K.init(b, cf) };
  K.setup?.(b, body, b.c18, cf);
  for (const a of b.allies) a.abilities = [...K.cmds.filter((id) => !a.abilities.includes(id)), ...a.abilities];
  lines.push(...K.hello(b));
  b.tell = c18Tell(b);
  return true;
}
export const c18Tell = (b) => (live18(b) ? kitOf(b).tell(b, b.c18) || b.c18.kind : null);

// ───────────── 行動の はじめ（battle-c9b.js の c9bTurnStart から。敵の 番だけ）─────────────
export function c18TurnStart(b, c, ev, stuck) {
  const st = b.c18;
  if (!st || st.won || c.telegraph || c.id !== st.body) return;
  const next = kitOf(b).next(b, st, conf(b), stuck, c);
  if (next) c.telegraph = next;
}

// ───────────── 技の こうか（battle-c9b.js の c9bEffect から）─────────────
export function c18Effect(b, c, a, eff, ev) {
  if (FX19B[eff.type]) { FX19B[eff.type](b, c, ev, null, null, { ...a, effect: eff }); return true; } // どの 戦いでも つかう 技
  const f = fxOf()[eff.type];
  if (!f) return false;
  f(b, c, ev, b.c18, conf(b), a);
  return true;
}

// ───────────── ダメージ（battle-c9b.js の c9bDamage の 外）─────────────
export function c18Damage(b, c, t, dmg, info, ev) {
  const st = b.c18;
  if (!st || !(dmg > 0) || !c || !t || b.c18raw) return dmg;
  if (st.won) return t.id === st.body ? 0 : dmg;
  const K = kitOf(b);
  if (c.side === 'ally' && t.id === st.body) {
    const n = Math.max(1, Math.round(dmg * K.hit(b, st, conf(b), c)));
    K.dealt?.(b, st, conf(b), Math.min(n, t.hp), ev);
    if (n < t.hp) return n;
    down(b, t, ev);
    return Math.max(0, t.hp - 1);
  }
  if (c.id === st.body && t.side === 'ally') return Math.max(1, Math.round(dmg * (K.taken?.(b, st, conf(b), t, ev) ?? 1)));
  return dmg;
}
// 回復の 強さ（battle-c9a.js の c9aHealMul から。鳴りやまず: いやしの 音が 重なる）
export const c18HealMul = (b, c) => (c?.side === 'ally' && live18(b) ? kitOf(b).heal?.(b, b.c18, conf(b), c) ?? 1 : 1);
function down(b, body, ev) {
  const st = b.c18, K = kitOf(b);
  st.won = true;
  K.clear?.(b, st, ev);
  body.telegraph = null;
  b.killed.push(body.species);
  if (ev) {
    (ev.postLines = ev.postLines || []).push(...K.down(b));
    ev.c18Down = { id: body.id, kind: st.kind };
    ev.upd?.push(body);
  }
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}
// 1回 動いた あと（battle-c9a.js の c9aAfter から）
export function c18After(b, c, ev) {
  const st = b.c18;
  if (!st || st.won) return;
  const g = body18(b), K = kitOf(b);
  if (!b.over && !b.pendingEnd) K.after?.(b, c, ev, st, conf(b), g);
}

// ───────────── オート（battle-c9b.js の c9bPlan の はじめ）─────────────
// この 幕の 戦いで なければ undefined。ふつうの オートは null
export function c18Plan(b, c, decide) {
  const st = b.c18;
  if (!st) return undefined;
  if (c.side !== 'ally' || b.c9Inner || c.status?.rift || c.status?.prison || st.won) return null;
  return kitOf(b).plan(b, c, st, conf(b), decide);
}
// しくみの 用（シミュレーターの「知って いる 人」。合体技より 先）: この 人が いま えらぶ 命令（技の id か、命令そのもの）。ない 時 null
export const needs18 = (b, c, decide = null) => (live18(b) ? kitOf(b).needs(b, c, b.c18, conf(b), decide) : null);
// いまは 選べない 命令（battle.js の validate・battle-dual.js から）: わけの 文。選べる 時 null。cmd … 命令・c … えらぶ 人
export const c18Block = (b, cmd, c) => (live18(b) ? kitOf(b).block?.(b, b.c18, cmd, c) || null : null);
// だれかが しかけの 命令を えらんだ（battle.js の command の さいご から）: ボスの ようすを すぐ みんなの 画面へ（「今は、◯の番」）
export function c18Chosen(b, cmd, pub) {
  if (live18(b) && kitOf(b).chosen?.(b, b.c18, cmd)) b.emit({ t: 'msg', lines: [], talk: false, upd: [pub(body18(b))] });
}
// ほころびの 針の 場面（battle-c18c.js）: 戦いを 止める（tick の はじめ から）・家族の ボタン（command の はじめ から）
export const c18Hold = (b, dt, pub) => !!b.c18 && c18cHold(b, dt, pub, conf(b));
export const c18Needle = (b, c, controller) => c18cNeedle(b, c, controller);

// ───────────── がめんへ（battle-c9b.js の c9bPub から。敵）─────────────
export function c18Pub(c, b = c?._b18) {
  const st = b?.c18;
  if (!st || c.id !== st.body) return {};
  return { c18Kind: st.kind, down18: st.won ? 1 : 0, ...KITS[st.kind].pub(b, st, conf18(c.species, b), c) };
}
