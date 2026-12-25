// 第5部 第3章「落ちてきた星」の 4つの ボスの 土台（battle-c9a.js・battle-c9b.js から 短い よびだしで よぶ。ほかの たたかいは かわらない）
// ※ ネタバレ注意。docs/plan-part5-ch3.md。1つの ボスに しかけは 1つ（中みは それぞれの ファイル）
//   'cleaner' ピカピカン（battle-c17a.js）・'counter' カゾエール（battle-c17b.js）・'claw' ツマミーア（battle-c17c.js）・'zero' ゼロバン（battle-c17d.js）
// ここに ある 物（4つで 同じ）:
//   ・warn.first（その あと warn.every）回 動くと 前ぶれ（KIT.warn）→ しかけの 番（KIT.next が 決める）→ うまく いくと rest 回 休み（rested 倍）
//   ・つぎの 技が 大きく なる しるし（st.big。1回の ダメージか 回復に big 倍。うけた 人の 行動の おわりに 消える）
//   ・たおさない: HP が 1 に なると、しかけが おわって 勝ち（KIT.down の 文）
//   ・がめんへ: c17Kind・big17・rest17・slip17・dizzy17・down17（slip17・dizzy17・down17・stage17・hush17 は 曲も 見る。名前を かえない）
import { MONSTERS } from './data/monsters.js';
import { base } from './battle-c14c.js';
import { PIKA_KIT } from './battle-c17a.js';
import { KAZO_KIT } from './battle-c17b.js';
import { CLAW_KIT } from './battle-c17c.js';
import { ZERO_KIT } from './battle-c17d.js';
import { bodyOf17, careCmd, conf17, healing, hide, live17, post, stateOf } from './battle-c17-kit.js';

const KITS = { cleaner: PIKA_KIT, counter: KAZO_KIT, claw: CLAW_KIT, zero: ZERO_KIT };
const FX = Object.assign({}, ...Object.values(KITS).map((k) => k.fx));
export const c17State = stateOf, body17 = bodyOf17;
const kitOf = (b) => KITS[b?.c17?.kind];

// ───────────── はじめ（battle-c9b.js の setupC9b から）─────────────
export function setupC17(b, lines) {
  const body = b.enemies.find((e) => MONSTERS[e.species]?.c17);
  if (!body) return false;
  b.c9songOn = true;
  b.mechBoss = true;
  b.tellAll = true; // 人が えらんで いる 間の 待ち方は 前の 幕と おなじ
  const cf = conf17(body.species, b), K = KITS[cf.kind];
  if (cf.hp !== 1) body.maxHp = body.hp = Math.max(1, Math.round(body.maxHp * cf.hp));
  if (cf.atk !== 1) body.dmgRate = cf.atk;
  hide(body, '_b17', b);
  b.c17 = { kind: cf.kind, won: false, body: body.id, acts: 0, next: cf.warn.first, rest: 0, big: {}, bigs: 0, warns: 0, wins: 0, ...K.init(b, cf) };
  for (const a of b.allies) a.abilities = [...K.cmds.filter((id) => !a.abilities.includes(id)), ...a.abilities];
  lines.push(...K.hello(b));
  b.tell = c17Tell(b);
  return true;
}
export function c17Tell(b) {
  if (!live17(b)) return null;
  const st = b.c17;
  return st.rest ? 'rest17' : kitOf(b).tell(b, st) || st.kind;
}

// ───────────── 行動の はじめ（battle-c9b.js の c9bTurnStart から。敵の 番だけ）─────────────
export function c17TurnStart(b, c, ev, stuck) {
  const st = b.c17;
  if (!st || c.side === 'ally' || st.won || c.telegraph || c.id !== st.body) return;
  const K = kitOf(b), cf = conf17(c.species, b);
  if (st.rest) { c.telegraph = K.rest; return; }
  const next = K.next(b, st, cf, ev);
  if (next) { c.telegraph = next; return; }
  if (stuck) return;
  if (st.acts >= st.next) { Object.assign(st, { acts: 0, next: cf.warn.every }); st.warns++; c.telegraph = K.warn(b, st, cf); return; }
  st.acts++;
}

// ───────────── 技の こうか（battle-c9b.js の c9bEffect から）─────────────
export function c17Effect(b, c, a, eff, ev) {
  const f = FX[eff.type];
  if (!f) return false;
  f(b, c, ev, b.c17, conf17(bodyOf17(b)?.species, b), a);
  return true;
}

// ───────────── ダメージ・回復（battle-c9b.js の c9bDamage の 外・battle-c9a.js の c9aHealMul）─────────────
export function c17Damage(b, c, t, dmg, info, ev) {
  const st = b.c17;
  if (!st || !(dmg > 0)) return dmg;
  if (c?.side !== 'ally' || t?.id !== st.body) return dmg;
  if (st.won) return 0;
  const cf = conf17(t.species, b), K = kitOf(b);
  if (st.rest) dmg *= cf.rested;
  dmg = Math.max(1, Math.round(dmg * power(b, st, cf, c, ev)));
  if (K.damage) dmg = K.damage(b, c, t, dmg, info, ev, st, cf);
  if (dmg >= t.hp) { dmg = Math.max(0, t.hp - 1); down(b, t, ev); }
  return dmg;
}
// その 人の 技の 力（大きく なる・番号札 など）。ev が ある 時だけ「つかった」しるしを つける
function power(b, st, cf, c, ev) {
  let k = kitOf(b).power?.(b, st, cf, c, ev) || 1;
  if (st.big[c.id]) { k *= cf.big; if (ev) hide(ev, '_big17', true); }
  return k;
}
export function c17HealMul(b, c) {
  const st = b?.c17;
  if (!st || st.won || c?.side !== 'ally') return 1;
  const ev = {}, k = power(b, st, conf17(bodyOf17(b)?.species, b), c, ev);
  if (ev._big17) hide(st, '_healed', c.id);
  return k;
}
function down(b, body, ev) {
  const st = b.c17, K = kitOf(b);
  Object.assign(st, { won: true, rest: 0, big: {} });
  K.clear?.(b, st);
  body.telegraph = null;
  b.killed.push(body.species);
  if (ev) {
    post(ev).push(...K.down(b));
    ev.c17Down = { id: body.id, kind: st.kind };
    ev.upd.push(body);
  }
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}
// 1回 動いた あと（battle-c9a.js の c9aAfter から）
export function c17After(b, c, ev) {
  const st = b.c17;
  if (!st) return;
  if (c?.side === 'ally') {
    if ((ev._big17 || st._healed === c.id) && st.big[c.id]) { delete st.big[c.id]; st.bigs++; ev.c17Big = { id: c.id }; ev.upd?.push(bodyOf17(b)); }
    hide(st, '_healed', null);
    // 番の とちゅうで すべった 人は、この 行動の あとが おくれる
    if (c._slip17) { ev.atbAfter = Math.min(ev.atbAfter ?? 0, -c._slip17); hide(c, '_slip17', 0); }
  }
  if (!st.won && !b.over && !b.pendingEnd) kitOf(b).after?.(b, c, ev, st, conf17(bodyOf17(b)?.species, b));
}

// ───────────── オート（battle-c9b.js の c9bPlan の いちばん 先）─────────────
// この 幕の 戦いで なければ undefined。ふつうの オートは null
//   しくみの 用は、急いで 助ける 時（careCmd）の つぎ。「バッチリがんばれ」の オートは、ボスが 元気な 間、仲間の HP が CARE 以下なら 早めに 回復する
//   （大チャンスの 間は 攻める。ほかの 作戦の 人は、えらんだ 作戦の まま）
export const CARE = 0.65;
const early = (b, c, st) => c.auto && !st.rest && (c.tactics || 'balanced') === 'balanced' && b.allies.some((x) => x.alive && !x.status?.rift && x.hp / x.maxHp <= CARE);
export function c17Plan(b, c, decide) {
  const st = b.c17;
  if (!st) return undefined;
  if (c.side !== 'ally' || b.c9Inner || c.status?.rift || c.status?.prison || st.won) return null;
  const id = needs17(b, c), soon = early(b, c, st);
  if (!id && !soon) return null;
  let cmd = null;
  if (soon) {
    const was = c.tactics;
    c.tactics = 'heal';
    try { cmd = base(b, c, decide); } finally { c.tactics = was; }
    if (healing(cmd)) return cmd;
  }
  if (!id) return null;
  cmd = base(b, c, decide);
  return careCmd(b, cmd) ? cmd : { type: 'ability', id };
}
// しくみの 用（オート・シミュレーターの「知って いる 人」）: この 人が いま えらぶ 命令。ない 時 null
export const needs17 = (b, c) => (live17(b) ? kitOf(b).needs(b, c, b.c17) : null);

// ───────────── がめんへ（battle-c9b.js の c9bPub から。敵）─────────────
export function c17Pub(c, b = c?._b17) {
  const st = b?.c17;
  if (!st || c.id !== st.body) return {};
  const on = !st.won;
  return { c17Kind: st.kind, big17: on ? Object.keys(st.big) : [], rest17: on ? st.rest : 0, slip17: 0, dizzy17: on && st.rest ? 1 : 0, down17: on ? 0 : 1, ...KITS[st.kind].pub(b, st, conf17(c.species, b), on) };
}
