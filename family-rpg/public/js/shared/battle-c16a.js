// 第5部 第2章 第1幕の 中ボス「ノボセ」の しかけ「湯かげん」（battle-c9b.js から 短い よびだしで よぶ。ほかの たたかいは かわらない）
// docs/plan-part5-ch2.md の 第1幕。数は data/monsters-c16a.js の c16a
//
//   1. heat.first（その あと heat.every）回 動くと、体に 湯気を ためる（heat）。熱い（'hot'）→ 冷たい（'cold'）→ 熱い… の かわりばんこ
//   2. つぎの 番までに 湯かげんを もどす（held）。1つの 行動で 1つ:
//      ・熱い 時は 氷の 技、冷たい 時は 炎・爆発の 技（ダメージも ふつうに 入る）
//      ・命令「湯おけ」… だれでも。水か 湯かは 自動
//   3. need（人数で かわる）回 そろうと「いい湯かげん」（rest 回 休み・rested 倍）
//   4. 間に合わないと「湯気ぶわっ」（全員に 中くらい）。もどした 分は つぎに のこる ＝ 1人だけ・自動の 仲間だけでも 必ず できる
//   5. 色ちがいの 技は「もどらない」だけ（強く ならない・回復も しない）。この 幕は やさしい 練習（第4幕の ボスが その先）
// ・たおさない: HP が 1 に なると、すっきりして 浮かぶ（勝ち）
import { MONSTERS } from './data/monsters.js';
import { ABILITIES } from './data/abilities.js';
import { HOT, COLD, BURST, CALM, OKE, OKE_HOT } from './data/abilities-c16a.js';
import { peopleOf10 } from './battle-c10a.js';
import { pickPeople } from './battle-c9a.js';
import { base } from './battle-c14c.js';

export { OKE };
const post = (ev) => (ev.postLines = ev.postLines || []);
const partsOf = (e) => (e?.type === 'multi' ? (e.parts || []).flatMap(partsOf) : [e || {}]);
const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });
const byN = (l, n) => (l || [])[Math.max(1, Math.min(5, n)) - 1];
// 湯気を もどす 属性（熱い … 氷 ／ 冷たい … 炎・爆発）
export const COUNTER16 = { hot: ['ice'], cold: ['fire', 'blast'] };

// しかけの 数（人数で 合わせた もの）
export function c16aConf(species, b = null) {
  const c = MONSTERS[species]?.c16a || {}, pick = pickPeople(c, b, peopleOf10);
  const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
  const n = b ? (b.allies || []).filter((a) => a.kind !== 'guest').length : 4;
  return {
    kind: c.kind, hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons),
    heat: { ...(c.heat || {}), need: byN(c.heat?.needBy, n) || 3 },
  };
}
export const c16aState = (b) => b?.c16a || null;
export const body16a = (b) => (b?.c16a ? b.get(b.c16a.body) : null);
const live = (b) => !!b?.c16a && !b.c16a.won && !!body16a(b)?.alive;
const freeAllies = (b) => b.aliveAllies().filter((a) => !a.status?.rift);
export const heatNow = (b) => (live(b) ? b.c16a.heat : ''); // いまの 湯気（'hot'・'cold'・''）

// ───────────── はじめ（battle-c9b.js の setupC9b から）─────────────
export function setupC16a(b, lines) {
  const body = b.enemies.find((e) => MONSTERS[e.species]?.c16a);
  if (!body) return false;
  b.c9songOn = true;
  b.mechBoss = true;
  b.tellAll = true; // 人が えらんで いる 間の 待ち方は 前の 幕と おなじ
  const cf = c16aConf(body.species, b);
  if (cf.hp !== 1) body.maxHp = body.hp = Math.max(1, Math.round(body.maxHp * cf.hp));
  if (cf.atk !== 1) body.dmgRate = cf.atk;
  hide(body, '_b16a', b);
  b.c16a = {
    kind: cf.kind, won: false, body: body.id, acts: 0, next: cf.heat.first, rest: 0,
    heat: '', turn: 0, held: 0, heats: 0, okes: 0, elems: 0, bursts: 0, calms: 0,
  };
  for (const a of b.allies) if (!a.abilities.includes(OKE)) a.abilities = [OKE, ...a.abilities];
  lines.push('もわもわもわ…！湯気の中から、真っ赤な顔の竜が、ふらふらと出てきた！', '（湯気がたまったら「湯おけ」！みんなで、いい湯かげんにしてあげよう！）');
  b.tell = c16aTell(b);
  return true;
}
export function c16aTell(b) {
  if (!live(b)) return null;
  const st = b.c16a;
  return st.heat ? `heat_${st.heat}` : st.rest ? 'rest16a' : st.kind;
}

// ───────────── 湯かげんを もどす ─────────────
function mix(b, c, ev, how) {
  const st = b.c16a, g = body16a(b), cf = c16aConf(g.species, b), was = st.heat, hot = was === 'hot', left = cf.heat.need - ++st.held;
  if (how === 'elem') st.elems++; else st.okes++;
  const out = how === 'elem' ? post(ev) : ev.lines;
  if (left > 0) {
    out.push(how === 'elem' ? `${hot ? 'じゅわっ！熱い湯気が、少し冷めた！' : 'ぽかっ！冷たい湯気が、少し温まった！'}（あと${left}回！）` : `（いい調子！あと${left}回で、いい湯かげんだ！）`);
    ev.c16aMix = { id: g.id, who: c.id, left, was, how };
  } else {
    Object.assign(st, { heat: '', held: 0, rest: cf.heat.rest, acts: 0 });
    st.calms++;
    Object.assign(g, { atb: Math.min(g.atb, 0), ready: false, queued: false, telegraph: null });
    b.queue = b.queue.filter((q) => q.id !== g.id);
    out.push(`湯気が、ふわっと${hot ? '冷めて' : '温まって'}…ちょうどいい湯かげんになった！`, `${g.name}は、うっとりしている！（今だ、攻撃しよう！）`);
    ev.c16aFit = { id: g.id, who: c.id, was, how };
  }
  ev.upd?.push(g);
}

// ───────────── 行動の はじめ（battle-c9b.js の c9bTurnStart から。敵の 番だけ）─────────────
export function c16aTurnStart(b, c, ev, stuck) {
  const st = b.c16a;
  if (!st || c.side === 'ally' || st.won || c.telegraph || c.id !== st.body) return;
  void ev;
  if (st.rest) { c.telegraph = CALM; return; }
  if (st.heat) { c.telegraph = BURST; return; }
  if (stuck) return;
  if (st.acts >= st.next) {
    st.acts = 0;
    st.next = c16aConf(c.species, b).heat.every;
    c.telegraph = st.turn % 2 ? COLD : HOT;
    return;
  }
  st.acts++;
}

// ───────────── 技の こうか（battle-c9b.js の c9bEffect から）─────────────
const FX = { c16aHeat: heat, c16aBurst: burst, c16aCalm: calm, c16aOke: oke };
export function c16aEffect(b, c, a, eff, ev) {
  const f = FX[eff.type];
  if (!f) return false;
  f(b, c, ev, b.c16a, c16aConf(body16a(b)?.species, b), a);
  return true;
}
const selfFx = (c, ev, side = 'enemy') => { ev.lines.length = 0; ev.fx = { type: 'ability', anim: 'charge', actor: c.id, targets: [c.id], side }; };

function heat(b, c, ev, st, cf, a) {
  selfFx(c, ev);
  if (!st || st.won) { ev.lines.push(`${c.name}は、もわもわしている。`); return; }
  const hot = a?.name !== ABILITIES[COLD].name;
  st.heat = hot ? 'hot' : 'cold';
  st.turn++;
  st.heats++;
  const n = Math.max(1, cf.heat.need - st.held);
  ev.lines.push(hot ? `かーーっ！${c.name}の体に、ほのおのような、熱い赤い湯気がたまった！` : `ひゅうう…！${c.name}の体に、雪のような、冷たい青い湯気がたまった！`,
    st.held ? `（前にかけた分が、残っている！あと${n}回だ！）` : hot ? '（「湯おけ」の水か、氷の技で、冷まそう！）' : '（「湯おけ」の湯か、炎の技で、温めよう！）');
  ev.c16aHeat = { id: c.id, heat: st.heat, left: n };
  ev.warn = true;
  ev.atbAfter = -cf.heat.wait;
  ev.upd.push(c);
}
function oke(b, c, ev, st) {
  selfFx(c, ev, 'ally');
  if (!live(b) || !st.heat) { c.defending = true; ev.lines.push(`${c.name}は、湯おけをかぶって、身を守った。かぽーん。`); ev.upd.push(c); return; }
  const g = body16a(b), cold = st.heat === 'cold';
  if (cold) ev.fxAs = OKE_HOT;
  ev.lines.push(`ざぶーん！${c.name}は、湯おけの${cold ? '温かい湯' : '冷たい水'}を、${g.name}にかけた！`);
  mix(b, c, ev, 'oke');
  ev.upd.push(c);
}
function burst(b, c, ev, st, cf) {
  const ts = freeAllies(b), hot = st?.heat !== 'cold';
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'smash', actor: c.id, targets: ts.map((t) => t.id), side: 'enemy' };
  if (st) { st.heat = ''; st.bursts++; }
  ev.lines.push(`もう、がまんできない！ぶわああっ！${hot ? '熱い' : '冷たい'}湯気が、あふれ出した！`);
  for (const t of ts) b.physHit(c, t, { mult: cf.heat.hit, acc: 9 }, ev, 'phys');
  post(ev).push(st?.held ? '（もう少しだった！かけた分は、次に残っているぞ！）' : `（湯気がたまったら「湯おけ」だ！みんなで、${hot ? '冷まそう' : '温めよう'}！）`);
  ev.c16aBurst = { id: c.id, heat: hot ? 'hot' : 'cold' };
  ev.upd.push(c, ...ts);
}
const CALMS = ['ふにゃあ…。', 'ぽわーん…。', 'ふう…。いい湯かげん…。'];
function calm(b, c, ev, st, cf) {
  selfFx(c, ev);
  if (st) st.rest = Math.max(0, st.rest - 1);
  const on = st?.rest || 0;
  ev.lines.push(`${CALMS[on % CALMS.length]}${c.name}は、うっとりして、ぷかぷかうかんでいる。`, on ? '（まだ、すきだらけだ！今のうちだ！）' : '…あれ？また、のぼせてきたようだ！');
  if (on) ev.atbAfter = -(cf.heat.restWait || 0);
  ev.c16aCalm = { id: c.id, left: on };
  ev.upd.push(c);
}

// ───────────── ダメージ（battle-c9b.js の c9bDamage の いちばん 外）─────────────
export function c16aDamage(b, c, t, dmg, info, ev) {
  const st = b.c16a;
  if (!st || !(dmg > 0)) return dmg;
  if (c?.side !== 'ally' || t?.id !== st.body) return dmg;
  if (st.won) return 0;
  if (st.rest) dmg = Math.max(1, Math.round(dmg * c16aConf(t.species, b).heat.rested));
  if (dmg >= t.hp) { dmg = Math.max(0, t.hp - 1); down(b, t, ev); return dmg; }
  // 反対の 技: 1つの 行動で 1回だけ
  if (ev && st.heat && info?.element && COUNTER16[st.heat].includes(info.element) && !ev._c16aOnce) { hide(ev, '_c16aOnce', true); mix(b, c, ev, 'elem'); }
  return dmg;
}
function down(b, body, ev) {
  const st = b.c16a;
  Object.assign(st, { won: true, heat: '', rest: 0, held: 0 });
  body.telegraph = null;
  b.killed.push(body.species);
  if (ev) {
    post(ev).push(`もわあああん…。${body.name}の体から、よぶんな湯気が、すっかりぬけた。`, `「ふう…。」${body.name}は、すっきりした顔で、ぷかりとうかんだ。`);
    ev.c16aDown = { id: body.id };
    ev.upd.push(body);
  }
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}

// ───────────── オート（battle-c9b.js の c9bPlan の いちばん 先）─────────────
// この 幕の 戦いで なければ undefined。ふつうの オートは null
export function c16aPlan(b, c, decide) {
  const st = b.c16a;
  if (!st) return undefined;
  if (c.side !== 'ally' || b.c9Inner || c.status?.rift || c.status?.prison || !needs16a(b)) return null;
  const cmd = base(b, c, decide);
  if (careCmd(b, cmd) || counters(b, cmd)) return cmd; // もともと 反対の 技を えらんで いたら、そのまま
  return { type: 'ability', id: OKE };
}
// しくみの 用（オート・シミュレーターの「知って いる 人」）
export const needs16a = (b) => !!heatNow(b);
export function counters(b, cmd) {
  const h = heatNow(b), a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
  return !!h && !!a && ['enemy', 'enemies', 'group'].includes(a.target) && partsOf(a.effect).some((e) => ['phys', 'magic'].includes(e.type) && COUNTER16[h].includes(e.element));
}
const CARE_NOW = new Set(['heal', 'revive', 'reviveAll']);
const careCmd = (b, cmd) => {
  const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null, e = partsOf(a?.effect)[0] || {};
  return ((a && CARE_NOW.has(e.type)) || cmd?.type === 'item') && b.allies.some((x) => (!x.alive && !x.fled) || (x.alive && !x.status?.rift && x.hp / x.maxHp <= 0.3));
};

// ───────────── がめんへ（battle-c9b.js の c9bPub から。敵）─────────────
// c16aKind 'nobose' ／ heat16a（'hot'・'cold'・''）・held16a・need16a・left16a（あと 何回）・rest16a（休み ＝ いい湯かげん）・down16a（終わり）
export function c16aPub(c, b = c?._b16a) {
  const st = b?.c16a;
  if (!st || c.id !== st.body) return {};
  const on = !st.won, need = c16aConf(c.species, b).heat.need;
  return { c16aKind: st.kind, heat16a: on ? st.heat : '', held16a: on ? st.held : 0, need16a: need, left16a: on && st.heat ? Math.max(1, need - st.held) : 0, rest16a: on ? st.rest : 0, down16a: on ? 0 : 1 };
}
