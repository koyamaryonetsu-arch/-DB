// 第5部 第2章 第4幕の ボス「ヒエモエ」の しかけ「色のいれかわり」（battle-c9a.js・battle-c9b.js から 短い よびだしで よぶ。ほかの たたかいは かわらない）
// docs/plan-part5-ch2.md の 第4幕・docs/part5-c16d.md。数は data/monsters-c16d.js の c16d。相棒の 助けは battle-pal16.js
//
//   1. hue.first（その あと hue.every）回 動くと、体の 色が 出る（hue）: 赤（炎）か 青（氷の とげ）。はじめの 色は かわりばんこ
//   2. つぎの 番までに 落ち着かせる（held）。1つの 行動で 1つ:
//      ・赤い 時は 冷たい 物: 氷の 技か 命令「雪玉を投げる」／ 青い 時は 熱い 物: 炎・爆発の 技か 命令「焼き石を投げる」
//      ・ちがう 色の 物は 効き目が 小さいだけ（回復も、強く なる ことも ない）
//   3. need 回 そろうと、もう 1つの 色に かわる（step 1）。それも 落ち着くと「湯気」（rest 回 休み・rested 倍）
//      ひとりの 時は、2つめの 色を 相棒が すぐに 手伝う
//   4. 間に合わないと「色があふれる」（全員に 中くらい）。色も 落ち着かせた 分も、つぎに のこる ＝ 1人だけ・自動の 仲間だけでも 必ず できる
// ・たおさない: HP が 1 に なると、まるい 湯気に なって ねむる（勝ち）
import { MONSTERS } from './data/monsters.js';
import { ABILITIES } from './data/abilities.js';
import { HUE_RED, HUE_BLUE, BURST, STEAM, SNOW, STONE } from './data/abilities-c16d.js';
import { peopleOf10 } from './battle-c10a.js';
import { pickPeople } from './battle-c9a.js';
import { base } from './battle-c14c.js';
import { palName } from './battle-c16bc.js';
import { palDid, palOn } from './battle-pal16.js';

export { SNOW, STONE };
const post = (ev) => (ev.postLines = ev.postLines || []);
const partsOf = (e) => (e?.type === 'multi' ? (e.parts || []).flatMap(partsOf) : [e || {}]);
const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });
const byN = (l, n) => (l || [])[Math.max(1, Math.min(5, n)) - 1];
// 落ち着く 属性（赤い … 氷 ／ 青い … 炎・爆発）
export const CALM16 = { red: ['ice'], blue: ['fire', 'blast'] };
const OTHER = { red: 'blue', blue: 'red' }, RIGHT = { red: SNOW, blue: STONE };

// しかけの 数（人数で 合わせた もの）
export function c16dConf(species, b = null) {
  const c = MONSTERS[species]?.c16d || {}, pick = pickPeople(c, b, peopleOf10);
  const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
  const n = b ? fighters(b) : 4;
  return {
    kind: c.kind, hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons),
    hue: { ...(c.hue || {}), need: byN(c.hue?.needBy, n) || 2 },
  };
}
const fighters = (b) => (b.allies || []).filter((a) => a.kind !== 'guest').length;
export const c16dState = (b) => b?.c16d || null;
export const body16d = (b) => (b?.c16d ? b.get(b.c16d.body) : null);
const live = (b) => !!b?.c16d && !b.c16d.won && !!body16d(b)?.alive;
const freeAllies = (b) => b.aliveAllies().filter((a) => !a.status?.rift);
export const hueNow = (b) => (live(b) ? b.c16d.hue : ''); // いまの 色（'red'・'blue'・''）

// ───────────── はじめ（battle-c9b.js の setupC9b から）─────────────
export function setupC16d(b, lines) {
  const body = b.enemies.find((e) => MONSTERS[e.species]?.c16d);
  if (!body) return false;
  b.c9songOn = true;
  b.mechBoss = true;
  b.tellAll = true; // 人が えらんで いる 間の 待ち方は 前の 幕と おなじ
  const cf = c16dConf(body.species, b);
  if (cf.hp !== 1) body.maxHp = body.hp = Math.max(1, Math.round(body.maxHp * cf.hp));
  if (cf.atk !== 1) body.dmgRate = cf.atk;
  hide(body, '_b16d', b);
  b.c16d = {
    kind: cf.kind, won: false, body: body.id, acts: 0, next: cf.hue.first, rest: 0,
    hue: '', from: 'red', step: 0, held: 0, hues: 0, throws: 0, elems: 0, wrongs: 0, bursts: 0, steams: 0,
  };
  for (const a of b.allies) a.abilities = [...[SNOW, STONE].filter((id) => !a.abilities.includes(id)), ...a.abilities];
  lines.push('ごうっ…ぱきぱき…！熱いのに冷たい、青い炎の竜が、きょろきょろしている！', `${palName(b)}が、みんなのとなりに、どっしりと立った！いっしょに戦ってくれる！`, '（赤い時は、冷たく！青い時は、熱く！「雪玉」と「焼き石」で、落ち着かせよう！）');
  b.tell = c16dTell(b);
  return true;
}
export function c16dTell(b) {
  if (!live(b)) return null;
  const st = b.c16d;
  return st.hue ? `hue_${st.hue}` : st.rest ? 'steam16d' : st.kind;
}

// ───────────── 色を 落ち着かせる ─────────────
function push(b, g, back) {
  Object.assign(g, { atb: Math.min(g.atb, -back), ready: false, queued: false, telegraph: null });
  b.queue = b.queue.filter((q) => q.id !== g.id);
}
// 1つ 落ち着いた。who … 人（相棒の 時は null）・how … 'throw'・'elem'・'pal'
function calm(b, who, ev, how) {
  const st = b.c16d, g = body16d(b), cf = c16dConf(g.species, b), was = st.hue, red = was === 'red', left = cf.hue.need - ++st.held;
  if (how === 'elem') st.elems++; else if (how === 'throw') st.throws++;
  ev.upd?.push(g);
  if (left > 0) {
    post(ev).push(`${red ? 'じゅわっ！赤い炎が、小さくなった！' : 'ぽかぽか！青いとげが、丸くなった！'}（あと${left}回！）`);
    ev.c16dCalm = { id: g.id, who: who?.id || null, left, was, how };
    return;
  }
  st.held = 0;
  if (!st.step) {
    Object.assign(st, { step: 1, hue: OTHER[was] });
    push(b, g, cf.hue.flip);
    post(ev).push(red ? '赤い炎が消えて…今度は、青いとげが、ぱきぱきと出てきた！（次は、熱く！「焼き石」か、炎の技！）' : '青いとげがとけて…今度は、赤い炎が、めらめらと出てきた！（次は、冷たく！「雪玉」か、氷の技！）');
    ev.c16dFlip = { id: g.id, who: who?.id || null, was, hue: st.hue, how };
    if (fighters(b) < 2 && how !== 'pal' && palOn(b)) palHue(b, ev); // ひとりの 時は 相棒が 反対の 色を 手伝う
    return;
  }
  Object.assign(st, { hue: '', step: 0, rest: cf.hue.rest, acts: 0, from: OTHER[st.from] });
  st.steams++;
  push(b, g, 0);
  post(ev).push('赤と青が、いっしょになって…ほわーん。やわらかい湯気になった！', `${g.name}は、ねむそうに、ふわふわしている！（今だ、攻撃しよう！）`);
  ev.c16dSteam = { id: g.id, who: who?.id || null, how };
}
// 相棒が 雪玉・焼き石を 運んで きて 落ち着かせる
export function palHue(b, ev) {
  if (!hueNow(b)) return null;
  const red = b.c16d.hue === 'red';
  post(ev).push(red ? `${palName(b)}が、大きな雪玉を運んできて、ぽーんと投げた！` : `${palName(b)}が、ほかほかの焼き石を運んできて、ぽーんと投げた！`);
  palDid(b, ev, red ? 'snow' : 'stone');
  calm(b, null, ev, 'pal');
  return true;
}

// ───────────── 行動の はじめ（battle-c9b.js の c9bTurnStart から。敵の 番だけ）─────────────
export function c16dTurnStart(b, c, ev, stuck) {
  const st = b.c16d;
  if (!st || c.side === 'ally' || st.won || c.telegraph || c.id !== st.body) return;
  void ev;
  if (st.rest) { c.telegraph = STEAM; return; }
  if (st.hue) { c.telegraph = BURST; return; }
  if (stuck) return;
  if (st.acts >= st.next) {
    st.acts = 0;
    st.next = c16dConf(c.species, b).hue.every;
    c.telegraph = (st.step ? OTHER[st.from] : st.from) === 'red' ? HUE_RED : HUE_BLUE;
    return;
  }
  st.acts++;
}

// ───────────── 技の こうか（battle-c9b.js の c9bEffect から）─────────────
const FX = { c16dHue: hueOut, c16dBurst: burst, c16dSteam: steam, c16dThrow: toss };
export function c16dEffect(b, c, a, eff, ev) {
  const f = FX[eff.type];
  if (!f) return false;
  f(b, c, ev, b.c16d, c16dConf(body16d(b)?.species, b), a);
  return true;
}
const selfFx = (c, ev, side = 'enemy', ts = [c]) => { ev.lines.length = 0; ev.fx = { type: 'ability', anim: 'charge', actor: c.id, targets: ts.map((t) => t.id), side }; };

function hueOut(b, c, ev, st, cf, a) {
  selfFx(c, ev);
  if (!st || st.won) { ev.lines.push(`${c.name}は、自分の手を、ふしぎそうに見ている。`); return; }
  const red = a?.name !== ABILITIES[HUE_BLUE].name;
  st.hue = red ? 'red' : 'blue';
  st.hues++;
  const n = Math.max(1, cf.hue.need - st.held);
  ev.lines.push(red ? `めら…めらめらっ！${c.name}の体が、赤い炎でいっぱいになった！` : `ぱき…ぱきぱきっ！${c.name}の体が、青い氷のとげでいっぱいになった！`,
    st.held ? `（落ち着いた分が、残っている！あと${n}回だ！）` : red ? '（赤い時は、冷たく！「雪玉」か、氷の技だ！）' : '（青い時は、熱く！「焼き石」か、炎の技だ！）');
  ev.c16dHue = { id: c.id, hue: st.hue, left: n };
  ev.warn = true;
  ev.atbAfter = -cf.hue.wait;
  ev.upd.push(c);
}
export const throwMin = (c) => Math.round(20 + Math.max(c.mag || 0, c.healPow || 0) * 0.12 + (c.atk || 0) * 0.08);
function toss(b, c, ev, st, cf, a) {
  void cf;
  const snow = a?.name === ABILITIES[SNOW].name, what = snow ? '雪玉' : '焼き石';
  if (!live(b) || !st.hue) { selfFx(c, ev, 'ally'); c.defending = true; ev.lines.push(snow ? `${c.name}は、雪玉をにぎって、身を守った。手が、冷たい！` : `${c.name}は、焼き石をだいて、身を守った。ぽかぽかだ。`); ev.upd.push(c); return; }
  const g = body16d(b);
  selfFx(c, ev, 'ally', [g]);
  ev.lines.push(`それっ！${c.name}は、${what}を、${g.name}に投げた！`);
  hide(ev, '_c16dThrow', true);
  // 大きな 物を 投げるので、かならず 当たる。力の 弱い 人でも、ちゃんと 数が 出る（「ミス！」と「落ち着いた」が いっしょに 出ない）
  const el = snow ? 'ice' : 'fire', r = b.calcPhys(c, g, { mult: 0.8, acc: 9 }, 1, el);
  b.damage(c, g, Math.max(r.miss ? 0 : r.dmg, throwMin(c)), ev, { crit: !r.miss && r.crit, element: el, phys: true });
  if (!ev._c16dOnce && !st.won && st.hue) react(b, c, ev, el);
  ev.upd.push(c);
}
function burst(b, c, ev, st, cf) {
  const ts = freeAllies(b), red = st?.hue !== 'blue';
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'smash', actor: c.id, targets: ts.map((t) => t.id), side: 'enemy' };
  if (st) { st.hue = ''; st.bursts++; }
  ev.lines.push(red ? '赤い炎が、もう、がまんできない！ごおおっと、あふれ出した！' : '青いとげが、もう、がまんできない！きらきらと、あふれ出した！');
  for (const t of ts) b.physHit(c, t, { mult: cf.hue.hit, acc: 9 }, ev, 'phys');
  post(ev).push(st?.held || st?.step ? '（もう少しだった！落ち着いた分は、次に残っているぞ！）' : red ? '（赤い時は、冷たく！「雪玉を投げる」だ！）' : '（青い時は、熱く！「焼き石を投げる」だ！）');
  ev.c16dBurst = { id: c.id, hue: red ? 'red' : 'blue' };
  ev.upd.push(c, ...ts);
}
const NAPS = ['ふにゃ…。', 'すう…。', 'ほわーん…。'];
function steam(b, c, ev, st, cf) {
  selfFx(c, ev);
  if (st) st.rest = Math.max(0, st.rest - 1);
  const on = st?.rest || 0;
  ev.lines.push(`${NAPS[on % NAPS.length]}${c.name}は、湯気の中で、うとうとしている。`, on ? '（まだ、すきだらけだ！今のうちだ！）' : 'はっ！…自分のいびきで、目がさめたようだ！');
  if (on) ev.atbAfter = -(cf.hue.restWait || 0);
  ev.c16dNap = { id: c.id, left: on };
  ev.upd.push(c);
}

// ───────────── ダメージ（battle-c9b.js の c9bDamage の 外）─────────────
// 色の ある 時に 熱い・冷たい 物が 当たった（1つの 行動で 1回だけ）
function react(b, c, ev, element) {
  const st = b.c16d;
  hide(ev, '_c16dOnce', true);
  if (CALM16[st.hue].includes(element)) { calm(b, c, ev, ev._c16dThrow ? 'throw' : 'elem'); return; }
  st.wrongs++;
  post(ev).push(st.hue === 'red' ? 'あれ？赤い炎は、熱い物が、へっちゃらだ！（赤い時は、冷たく！）' : 'あれ？青いとげは、冷たい物が、へっちゃらだ！（青い時は、熱く！）');
  ev.c16dWrong = { id: st.body, hue: st.hue };
}
const isHeat = (e) => e === 'ice' || CALM16.blue.includes(e);
export function c16dDamage(b, c, t, dmg, info, ev) {
  const st = b.c16d;
  if (!st || !(dmg > 0)) return dmg;
  if (c?.side !== 'ally' || t?.id !== st.body) return dmg;
  if (st.won) return 0;
  const h = c16dConf(t.species, b).hue, el = info?.element;
  if (st.rest) dmg = Math.max(1, Math.round(dmg * h.rested));
  else if (st.hue && isHeat(el)) dmg = Math.max(1, Math.round(dmg * (CALM16[st.hue].includes(el) ? h.good : h.bad)));
  if (dmg >= t.hp) { dmg = Math.max(0, t.hp - 1); down(b, t, ev); return dmg; }
  if (ev && st.hue && isHeat(el) && !ev._c16dOnce) react(b, c, ev, el);
  return dmg;
}
function down(b, body, ev) {
  const st = b.c16d;
  Object.assign(st, { won: true, hue: '', step: 0, rest: 0, held: 0 });
  body.telegraph = null;
  b.killed.push(body.species);
  if (ev) {
    post(ev).push(`${body.name}の体から、赤い光と青い光が、すうっと出てきて、ならんだ。`, 'ぽふん。炎が、まるい湯気になった。');
    ev.c16dDown = { id: body.id };
    ev.upd.push(body);
  }
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}

// ───────────── オート（battle-c9b.js の c9bPlan の いちばん 先）─────────────
// この 幕の 戦いで なければ undefined。ふつうの オートは null
export function c16dPlan(b, c, decide) {
  const st = b.c16d;
  if (!st) return undefined;
  if (c.side !== 'ally' || b.c9Inner || c.status?.rift || c.status?.prison || !needs16d(b)) return null;
  const cmd = base(b, c, decide);
  if (careCmd(b, cmd) || counters16d(b, cmd)) return cmd; // もともと 合う 色の 技を えらんで いたら、そのまま
  return { type: 'ability', id: RIGHT[st.hue] };
}
// しくみの 用（オート・シミュレーターの「知って いる 人」）: いま 投げる 物。ない 時 null
export const needs16d = (b) => RIGHT[hueNow(b)] || null;
export function counters16d(b, cmd) {
  const h = hueNow(b), a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
  return !!h && !!a && ['enemy', 'enemies', 'group'].includes(a.target) && partsOf(a.effect).some((e) => ['phys', 'magic'].includes(e.type) && CALM16[h].includes(e.element));
}
const CARE_NOW = new Set(['heal', 'revive', 'reviveAll']);
const careCmd = (b, cmd) => {
  const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null, e = partsOf(a?.effect)[0] || {};
  return ((a && CARE_NOW.has(e.type)) || cmd?.type === 'item') && b.allies.some((x) => (!x.alive && !x.fled) || (x.alive && !x.status?.rift && x.hp / x.maxHp <= 0.3));
};

// ───────────── がめんへ（battle-c9b.js の c9bPub から。敵）─────────────
// c16dKind 'hiemoe' ／ hue16d（'red'・'blue'・''）・step16d（1 … 2つめの 色）・held16d・need16d・left16d（あと 何回）・steam16d（休み ＝ 湯気）・down16d（終わり）
export function c16dPub(c, b = c?._b16d) {
  const st = b?.c16d;
  if (!st || c.id !== st.body) return {};
  const on = !st.won, need = c16dConf(c.species, b).hue.need;
  return { c16dKind: st.kind, hue16d: on ? st.hue : '', step16d: on ? st.step : 0, held16d: on ? st.held : 0, need16d: need, left16d: on && st.hue ? Math.max(1, need - st.held) : 0, steam16d: on ? st.rest : 0, down16d: on ? 0 : 1 };
}
