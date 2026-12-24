// 第5部 第1章 第3幕「ドンドコ村」の 戦いの しかけ（battle-c9a.js・battle-c9b.js から 短い よびだしで よぶ。ほかの たたかいは かわらない）
// docs/plan-part5.md の 6・さいごの「実装メモ」。数は data/monsters-c15c.js の c15c・船長の 文は data/c15c-crew.js の CREW_BATTLE
//
// ・中ボス「からくりおり」（c15c.kind 'cage'）
//   1. trap.first（その あと trap.every）回 動くと とびらを 開ける（open。ねらう 人 who）。開いて いる 間は open 倍 → つぎの 番に がしゃん（full ＝ 中の 人の id）
//   2. 中の 人は ふつうに 行動 できる（動けない 時間は ない）。おりは ゆらす（最大HP の 少し。たおれない）か、外へ 湯気を 出す だけ
//      たたいた 数: 外の 攻撃 1・合体技 出した 人数・中からの 攻撃と「中からたたく」2。needBy（人数ごと）で とびらが 開いて 出る → おりは rest 回 休み（rested 倍）
//      「歌う」… みんなを song だけ 回復・おりの つぎの 番は おどる だけ
//   3. おりが hold 回 動いたら、たたかなくても はき出す（1人だけ・自動の 仲間だけ でも 必ず 出られる）
// ・幕の ボス「船長と 大だる船」（c15c.kind 'captain'）
//   1. barrel.first（その あと barrel.every）回 動くと、たるが 1人に 1つ（barrels ＝ まだの 人の id）
//      その 人の つぎの 行動: 敵を ねらう … 打ち返す（ダメージ back 倍）／ 防御・守りの 技 … 受け流す ／ ほか … そのまま。つぎの 番に のこった 人へ ごつーん
//      ぜんぶ なくなって、半分より 多く 打ち返して いれば、その場で たるの 中（rest 回 休み）
//   2. HP が tick.at を 切ると、たると かわりばんこに「チクタク」（tick）→ つぎの 番は 失敗（flub: tangle からまる・spill ジュース・ride 自分の たる・order だれも いない）
// ・どちらも HP が 1 に なると 終わり（たおさない）
import { MONSTERS } from './data/monsters.js';
import { ABILITIES } from './data/abilities.js';
import { CAGE_NAME } from './data/monsters-c15c.js';
import { OPEN, CATCH, SHAKE, SPIT, HISS, REST, KNOCK, SING, ROLLB, BARREL, TICK, FLUB, TIED } from './data/abilities-c15c.js';
import { CREW_BATTLE as CB } from './data/c15c-crew.js';
import { peopleOf10 } from './battle-c10a.js';
import { pickPeople } from './battle-c9a.js';
import { base } from './battle-c14c.js';
import { aimsAtFoes } from './battle-ch4.js';

export { KNOCK, SING };
const post = (ev) => (ev.postLines = ev.postLines || []);
const partsOf = (e) => (e?.type === 'multi' ? (e.parts || []).flatMap(partsOf) : [e || {}]);
const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });
const FOES = new Set(['enemy', 'group', 'enemies']);
const say = (t, w) => t.replaceAll('{w}', w);
export const FLUBS = ['tangle', 'spill', 'ride', 'order'];

// しかけの 数（人数で 合わせた もの）
export function c15cConf(species, b = null) {
  const c = MONSTERS[species]?.c15c || {};
  const pick = pickPeople(c, b, peopleOf10);
  const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
  const n = b ? (b.allies || []).filter((a) => a.kind !== 'guest').length : 4;
  return {
    kind: c.kind, hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons),
    trap: { ...(c.trap || {}), need: (c.trap?.needBy || [])[Math.max(1, Math.min(5, n)) - 1] || 4 }, barrel: { ...(c.barrel || {}) }, tick: { ...(c.tick || {}) },
  };
}
export const c15cState = (b) => b?.c15c || null;
export const body15c = (b) => (b?.c15c ? b.get(b.c15c.body) : null);
const live = (b) => !!b?.c15c && !b.c15c.won && !!body15c(b)?.alive;
export const heldNow = (b) => (live(b) && b.c15c.full ? b.get(b.c15c.full) : null); // おりの 中の 人
export const barrelsNow = (b) => (live(b) && b.c15c.rolling ? b.c15c.barrels : []);
const freeAllies = (b) => b.aliveAllies().filter((a) => !a.status?.rift);

// ───────────── はじめ（battle-c9b.js の setupC9b から）─────────────
export function setupC15c(b, lines) {
  const body = b.enemies.find((e) => MONSTERS[e.species]?.c15c);
  if (!body) return false;
  b.c9songOn = true;
  b.mechBoss = true;
  b.tellAll = true; // 人が えらんで いる 間の 待ち方は 前の 幕と おなじ
  const cf = c15cConf(body.species, b);
  if (cf.hp !== 1) body.maxHp = body.hp = Math.max(1, Math.round(body.maxHp * cf.hp));
  if (cf.atk !== 1) body.dmgRate = cf.atk;
  hide(body, '_b15c', b);
  b.c15c = {
    kind: cf.kind, won: false, body: body.id, acts: 0, next: (cf.kind === 'cage' ? cf.trap : cf.barrel).first, rest: 0,
    open: false, who: null, full: null, left: 0, holds: 0, dance: false, hitEv: null,
    rolling: false, barrels: [], thrown: 0, backed: 0, tick: false, ticked: false, flub: '', tied: '',
    traps: 0, bursts: 0, spits: 0, rolls: 0, backs: 0, parries: 0, bonks: 0, flubs: 0,
  };
  if (cf.kind === 'cage') {
    for (const a of b.allies) a.abilities = [...[KNOCK, SING].filter((id) => !a.abilities.includes(id)), ...a.abilities];
    lines.push('ういーん…がしゃん！からくりおりの、丸い目が光った！', '（とびらが開いたら、だれかが中に入れられるぞ！入れられても、中からたたけば、出られる！）');
  } else lines.push(...CB.start);
  b.tell = c15cTell(b);
  return true;
}
export function c15cTell(b) {
  if (!live(b)) return null;
  const st = b.c15c;
  return st.open ? 'open' : st.full ? 'full' : st.rolling ? 'barrel' : st.tick ? 'tick' : st.rest ? 'rest15c' : st.kind;
}

// ───────────── 1回 動いた あと（battle-c9a.js の c9aAfter）─────────────
const guards = (b, c, cmd) => {
  if (cmd?.type === 'defend') return true;
  const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
  return !!a && !FOES.has(a.target) && partsOf(a.effect).some((e) => e.type === 'cover' || (e.type === 'buff' && (e.stat === 'def' || e.stats?.includes('def'))));
};
export function c15cAfter(b, c, ev, cmd = b.lastCmd) {
  const st = b.c15c;
  if (!st || st.won || b.over || b.pendingEnd) return;
  const g = body15c(b);
  if (st.kind === 'cage') {
    // 中の 人が たおれた・にげた 時は、おりも 開ける
    if (st.full && !b.get(st.full)?.alive) Object.assign(st, { full: null, left: 0, holds: 0, dance: false });
    if (c?.side === 'ally' && st.full && st.hitEv === ev) knock(b, g, ev, c.id === st.full ? 2 : Math.max(1, ev.dual?.m?.length || 1));
    st.hitEv = null;
    return;
  }
  if (c?.side !== 'ally' || !st.rolling) return;
  const ids = [c.id, ...(ev?.dual?.m || [])].filter((id, i, l) => l.indexOf(id) === i && st.barrels.includes(id));
  if (!ids.length) return;
  const names = ids.map((id) => b.get(id)?.name).join('と');
  if (ev?.dual || (cmd && !cmd.confused && aimsAtFoes(cmd))) {
    st.barrels = st.barrels.filter((id) => !ids.includes(id));
    st.backed += ids.length;
    st.backs += ids.length;
    post(ev).push(say(CB.back, names));
    ev.c15cBack = { id: g.id, who: c.id, left: st.barrels.length };
  } else if (guards(b, c, cmd)) {
    st.barrels = st.barrels.filter((id) => !ids.includes(id));
    st.parries += ids.length;
    post(ev).push(say(CB.guard, names));
    ev.c15cParry = { who: c.id, left: st.barrels.length };
  } else return;
  if (!st.barrels.length && st.backed * 2 > st.thrown) {
    post(ev).push(CB.hit.all, '（今だ、攻撃しよう！）');
    stop(b, g, c15cConf(g.species, b).barrel.rest);
    Object.assign(st, { rolling: false, tied: 'all' });
    ev.c15cAll = { id: g.id };
  }
  ev.upd?.push(g);
}
// 休みに する（n回）
function stop(b, g, n) {
  b.c15c.rest = n;
  b.c15c.acts = 0;
  Object.assign(g, { atb: Math.min(g.atb, 0), ready: false, queued: false, telegraph: null });
  b.queue = b.queue.filter((q) => q.id !== g.id);
}
// おりを たたいた（n回分）
function knock(b, g, ev, n) {
  const st = b.c15c, w = b.get(st.full);
  st.left -= n;
  if (st.left > 0) {
    post(ev).push(`どんどん！とびらが、ゆるんできた！（あと${st.left}回！）`);
    ev.c15cKnock = { id: g.id, left: st.left };
    ev.upd?.push(g);
    return;
  }
  st.bursts++;
  Object.assign(st, { full: null, left: 0, holds: 0, dance: false });
  stop(b, g, c15cConf(g.species, b).trap.rest);
  post(ev).push(`ばーーん！とびらが開いて、${w.name}が、ころころっと出てきた！`, `${CAGE_NAME}は、びっくりして、ばねが飛び出した！（今だ、攻撃しよう！）`);
  ev.c15cFree = { id: g.id, who: w.id, burst: true };
  ev.upd?.push(g, w);
}

// ───────────── 行動の はじめ（battle-c9b.js の c9bTurnStart から。敵の 番だけ）─────────────
export function c15cTurnStart(b, c, ev, stuck) {
  const st = b.c15c;
  if (!st || c.side === 'ally' || st.won || c.telegraph || c.id !== st.body) return;
  const cf = c15cConf(c.species, b), cage = st.kind === 'cage';
  if (st.rest) { c.telegraph = cage ? REST : TIED; return; }
  if (cage) {
    if (st.open) { c.telegraph = CATCH; return; }
    if (st.full) {
      st.holds++;
      if (st.holds > cf.trap.hold) c.telegraph = SPIT;
      else c.telegraph = st.dance || st.holds % 2 ? SHAKE : HISS;
      return;
    }
  } else {
    if (st.rolling) { c.telegraph = BARREL; return; }
    if (st.tick) { c.telegraph = FLUB; return; }
  }
  if (stuck) return;
  if (st.acts >= st.next) {
    st.acts = 0;
    st.next = (cage ? cf.trap : cf.barrel).every;
    if (cage) c.telegraph = OPEN;
    else { st.ticked = c.hp < c.maxHp * cf.tick.at && !st.ticked; c.telegraph = st.ticked ? TICK : ROLLB; }
    return;
  }
  st.acts++;
}

// ───────────── 技の こうか（battle-c9b.js の c9bEffect から）─────────────
const FX = { c15cOpen: open, c15cCatch: grab, c15cShake: shake, c15cSpit: spit, c15cHiss: hiss, c15cRest: rest, c15cTied: rest, c15cKnock: knockCmd, c15cSing: sing, c15cRoll: roll, c15cBarrel: barrel, c15cTick: tick, c15cFlub: flub };
export function c15cEffect(b, c, a, eff, ev) {
  const f = FX[eff.type];
  if (!f) return false;
  f(b, c, ev, b.c15c);
  return true;
}
const selfFx = (c, ev, side = 'enemy') => { ev.lines.length = 0; ev.fx = { type: 'ability', anim: 'charge', actor: c.id, targets: [c.id], side }; };
const hitFx = (c, ev, ts, anim = 'smash') => { ev.lines.length = 0; ev.fx = { type: 'ability', anim, actor: c.id, targets: ts.map((t) => t.id), side: 'enemy' }; };

// みんなを 少し 回復（最大HP の わりあい）
function cheer(b, ev, k) {
  ev.results = ev.results || [];
  for (const t of freeAllies(b)) { const n = Math.max(0, Math.min(t.maxHp - t.hp, Math.round(t.maxHp * k))); t.hp += n; ev.results.push({ id: t.id, heal: n }); ev.upd.push(t); }
}
// 中の 人への ダメージ（最大HP の わりあい。たおれない）
// 中の 人への ダメージ（最大HP の わりあい × 人数の 倍率）。ダメージの 倍率（dmgK・dmgRate）は ここで 先に かけて、あとからは かけない ＝ 残りの HP を こえない（たおれない）
const bump = (b, c, t, k, ev) => {
  const was = [c.dmgRate, c.dmgK], rate = (was[0] > 0 ? was[0] : 1) * (was[1] > 0 ? was[1] : 1);
  c.dmgRate = 0; c.dmgK = 0;
  try { b.damage(c, t, Math.max(0, Math.min(t.hp - 1, Math.round(t.maxHp * k * rate * (t.defending ? 0.5 : 1)))), ev, {}); } finally { [c.dmgRate, c.dmgK] = was; }
};
function open(b, c, ev, st) {
  selfFx(c, ev);
  if (st?.kind !== 'cage' || st.won) { ev.lines.push(`${c.name}は、とびらを、ぱたぱたさせた。`); return; }
  const cf = c15cConf(c.species, b).trap, t = b.rng.pick(freeAllies(b));
  Object.assign(st, { open: true, who: t?.id || null });
  st.traps++;
  ev.lines.push(`ぱかーーん！${c.name}のとびらが、大きく開いた！丸い目が、${t?.name || 'だれか'}を見ている！`, '（中のばねが、丸見えだ！今のうちに、攻撃しよう！）');
  ev.c15cOpen = { id: c.id, who: st.who };
  ev.warn = true;
  ev.atbAfter = -cf.wait;
  ev.upd.push(c);
}
function grab(b, c, ev, st) {
  const cf = c15cConf(c.species, b).trap, w = b.get(st?.who), t = w?.alive && !w.status?.rift ? w : b.rng.pick(freeAllies(b));
  hitFx(c, ev, t ? [t] : []);
  if (!t) return;
  ev.lines.push(`がしゃーーん！${t.name}が、${c.name}の中に、すっぽり！`);
  if (st) Object.assign(st, { open: false, who: null, full: t.id, left: cf.need, holds: 0, dance: false });
  bump(b, c, t, cf.hit, ev);
  if (!t.ready && !t.queued) t.atb = Math.max(t.atb, 60);
  post(ev).push(`（あと${cf.need}回たたけば、とびらが開くぞ！中からも、外からも、たたこう！）`);
  ev.c15cCatch = { id: c.id, who: t.id, left: cf.need };
  ev.upd.push(c, t);
}
function shake(b, c, ev, st) {
  const t = heldNow(b);
  if (st?.dance) {
    selfFx(c, ev);
    st.dance = false;
    ev.fxAs = 'm15g_dance';
    ev.lines.push(`${c.name}は、歌に合わせて、がしゃん、がしゃんと、おどっている！`, '（攻撃するのを、忘れているようだ！）');
    ev.c15cDance = { id: c.id };
    ev.upd.push(c);
    return;
  }
  hitFx(c, ev, t ? [t] : []);
  if (!t) return;
  ev.lines.push(`ごとごとごと！${c.name}が、体をゆらした！中の${t.name}は、あっちへ、ころころ。こっちへ、ころころ。`);
  bump(b, c, t, c15cConf(c.species, b).trap.shake, ev);
  ev.atbAfter = -c15cConf(c.species, b).trap.slow;
  ev.c15cShake = { id: c.id, who: t.id };
  ev.upd.push(c, t);
}
// 外の 人へ 湯気（中の 人には 当たらない）
function hiss(b, c, ev, st) {
  const ts = freeAllies(b).filter((t) => t.id !== st?.full), cf = c15cConf(c.species, b).trap;
  hitFx(c, ev, ts.length ? ts : freeAllies(b), 'void');
  ev.lines.push(`しゅごーーっ！${c.name}の屋根から、熱い湯気が吹き出した！`, ...(ts.length ? [] : ['…でも、外には、だれもいない。']));
  for (const t of ts) b.physHit(c, t, { mult: cf.hiss, acc: 9 }, ev, 'fire');
  ev.atbAfter = -cf.slow;
  ev.upd.push(c, ...ts);
}
function spit(b, c, ev, st) {
  const t = heldNow(b);
  hitFx(c, ev, t ? [t] : []);
  if (!t) return;
  Object.assign(st, { full: null, left: 0, holds: 0, dance: false, acts: 0 });
  st.spits++;
  ev.lines.push(`${c.name}は、もぞもぞして…「げふっ！」\n${t.name}が、ぽーんと飛び出した！`);
  bump(b, c, t, c15cConf(c.species, b).trap.spit, ev);
  ev.c15cFree = { id: c.id, who: t.id, burst: false };
  ev.upd.push(c, t);
}
function knockCmd(b, c, ev, st) {
  selfFx(c, ev, 'ally');
  if (!heldNow(b) || st.full !== c.id) { c.defending = true; ev.lines.push(`${c.name}は、身を守った。`); return; }
  ev.lines.push(`${c.name}は、中から、どんどんどんっと、力いっぱいたたいた！`);
  knock(b, body15c(b), ev, 2);
  ev.upd.push(c);
}
function sing(b, c, ev, st) {
  const held = heldNow(b), ts = freeAllies(b), k = held && st.full === c.id ? c15cConf(body15c(b).species, b).trap.song : 0;
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'heal_dance', actor: c.id, targets: ts.map((t) => t.id), side: 'ally' };
  if (!k) { c.defending = true; ev.lines.push(`${c.name}は、小さな声で歌いながら、身を守った。`); return; }
  st.dance = true;
  cheer(b, ev, k);
  ev.lines.push(`${c.name}は、おりの中で、元気に歌いだした！「ドン、ドコ、ドン！」`, `みんなのHPが回復した！…${CAGE_NAME}の体が、ゆらゆらゆれている！`);
  ev.c15cSing = { who: c.id };
  ev.upd.push(body15c(b));
}
function rest(b, c, ev, st) {
  selfFx(c, ev);
  if (st) st.rest = Math.max(0, st.rest - 1);
  const on = st?.rest, cf = c15cConf(c.species, b);
  if (st?.kind === 'captain') { ev.lines.push(CB.tied.line, on ? CB.tied.more : CB.tied.end); if (!on) st.tied = ''; } else ev.lines.push(`${c.name}は、とびらがぶらぶらのまま、ぽかんとしている…。`, on ? '（まだ、すきだらけだ！）' : `${CAGE_NAME}は、とびらを、かちゃんとはめ直した！`);
  if (on) ev.atbAfter = -((st.kind === 'captain' ? cf.barrel : cf.trap).restWait || 0);
  ev.c15cRest = { id: c.id, left: on || 0 };
  ev.upd.push(c);
}

function roll(b, c, ev, st) {
  selfFx(c, ev);
  if (st?.kind !== 'captain' || st.won) { ev.lines.push(`${c.name}は、せきばらいをした。`); return; }
  const ts = freeAllies(b);
  Object.assign(st, { rolling: true, barrels: ts.map((t) => t.id), thrown: ts.length, backed: 0 });
  st.rolls++;
  ev.lines.push(...CB.roll.lines);
  ev.c15cRoll = { id: c.id, n: ts.length };
  ev.warn = true;
  ev.atbAfter = -c15cConf(c.species, b).barrel.wait;
  ev.upd.push(c);
}
function barrel(b, c, ev, st) {
  const ts = freeAllies(b).filter((t) => st?.barrels.includes(t.id)), hit = ts.filter((t) => !t.defending);
  hitFx(c, ev, hit, 'quake');
  if (st) Object.assign(st, { rolling: false, barrels: [], backed: 0 });
  if (!hit.length) { ev.lines.push(CB.hit.none); ev.fx.targets = [c.id]; } else ev.lines.push(CB.hit.line);
  const k = c15cConf(c.species, b).barrel.hit;
  for (const t of hit) { b.physHit(c, t, { mult: k, acc: 9 }, ev, 'phys'); if (st) st.bonks++; }
  if (hit.length) post(ev).push('（たるが来たら、「攻撃」で打ち返すか、「防御」で受け流そう！）');
  ev.c15cBarrel = { id: c.id, n: hit.length };
  ev.upd.push(c, ...hit);
}
function tick(b, c, ev, st) {
  selfFx(c, ev);
  if (st) st.tick = true;
  ev.lines.push(...CB.tick.lines);
  ev.c15cTick = { id: c.id };
  ev.atbAfter = -(c15cConf(c.species, b).tick.wait || 0);
  ev.upd.push(c);
}
function flub(b, c, ev, st) {
  const cf = c15cConf(c.species, b).tick, k = b.rng.pick(FLUBS.filter((x) => x !== st?.flub));
  selfFx(c, ev);
  if (!st) return;
  Object.assign(st, { tick: false, flub: k });
  st.flubs++;
  ev.fxAs = `${FLUB}_${k}`;
  ev.lines.push(...CB.flub[k]);
  if (k === 'spill') cheer(b, ev, cf.juice);
  if (k === 'ride') c.hp = Math.max(1, c.hp - Math.round(c.maxHp * cf.ride));
  const n = { tangle: cf.rest, ride: 1, order: 1 }[k] || 0;
  if (n) { st.rest = n; st.acts = 0; st.tied = k; ev.atbAfter = -(c15cConf(c.species, b).barrel.restWait || 0); }
  ev.c15cFlub = { id: c.id, kind: k };
  ev.upd.push(c);
}

// ───────────── ダメージ（battle-c9b.js の c9bDamage の いちばん 外）─────────────
export function c15cDamage(b, c, t, dmg, info, ev) {
  const st = b.c15c;
  if (!st || !(dmg > 0)) return dmg;
  void info;
  if (c?.side !== 'ally' || t?.id !== st.body) return dmg;
  if (st.won) return 0;
  const cf = c15cConf(t.species, b);
  st.hitEv = ev;
  let k = 1;
  if (st.rest) k = st.kind === 'cage' ? cf.trap.rested : cf.tick.rested;
  else if (st.open) k = cf.trap.open;
  else if (st.rolling && st.barrels.includes(c.id)) k = cf.barrel.back;
  dmg = Math.max(1, Math.round(dmg * k));
  if (dmg >= t.hp) { dmg = Math.max(0, t.hp - 1); down(b, t, ev); }
  return dmg;
}
function down(b, body, ev) {
  const st = b.c15c, w = st.full && b.get(st.full);
  Object.assign(st, { won: true, open: false, full: null, rolling: false, barrels: [], tick: false, rest: 0, who: null });
  body.telegraph = null;
  b.killed.push(body.species);
  if (ev) {
    if (st.kind === 'cage') post(ev).push(...(w ? [`とびらが開いて、${w.name}が、ころころっと出てきた！`] : []), `ぷしゅーーっ…。${CAGE_NAME}は、目を回して、その場に、ぺたんと座りこんだ。`);
    else post(ev).push(...CB.down);
    ev.c15cDown = { kind: st.kind, id: body.id };
    ev.upd.push(body);
  }
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}

// ───────────── オート（battle-c9b.js の c9bPlan の いちばん 先）─────────────
// この 幕の 戦いで なければ undefined。ふつうの オートは null
export function c15cPlan(b, c, decide, bestHit) {
  const st = b.c15c;
  if (!st) return undefined;
  if (c.side !== 'ally' || b.c9Inner || c.status?.rift || c.status?.prison || !live(b)) return null;
  const g = body15c(b), need = needs15c(b, c);
  if (!need) return null;
  const cmd = base(b, c, decide), hit = () => (aimsAtFoes(cmd || {}) ? cmd : bestHit?.(b, c, g) || { type: 'attack', target: g.id });
  if (careCmd(b, cmd)) return cmd;
  if (need === 'in') return avgHp(b) < 0.6 && !st.dance ? { type: 'ability', id: SING } : { type: 'ability', id: KNOCK };
  if (need === 'barrel' && c.hp / c.maxHp < 0.25) return { type: 'defend' };
  return hit();
}
const avgHp = (b) => { const l = freeAllies(b); return l.reduce((s, a) => s + a.hp / a.maxHp, 0) / Math.max(1, l.length); };
// しくみの 用（オート・シミュレーターの「知って いる 人」）: 'in' 中の 人・'out' 外から たたく・'barrel' 自分の たる・null
export function needs15c(b, c) {
  if (heldNow(b)) return b.c15c.full === c.id ? 'in' : 'out';
  return barrelsNow(b).includes(c.id) ? 'barrel' : null;
}
const CARE_NOW = new Set(['heal', 'revive', 'reviveAll']);
const careCmd = (b, cmd) => {
  const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null, e = partsOf(a?.effect)[0] || {};
  return ((a && CARE_NOW.has(e.type)) || cmd?.type === 'item') && b.allies.some((x) => (!x.alive && !x.fled) || (x.alive && !x.status?.rift && x.hp / x.maxHp <= 0.3));
};

// ───────────── がめんへ（battle-c9b.js の c9bPub から。敵）─────────────
// c15cKind15 'cage'・'captain'（c15cKind は 第3幕 c14c の 名前と 近いので 長く）
//   おり: open15c・who15c（ねらわれた 人の id）・full15c（中の 人の id）・left15c（あと 何回）／ 船長: barrel15c（たるが 来て いる 人の id の 列）・tick15c ／ rest15c（休み）・tied15c（休みの わけ）・down15c
export function c15cPub(c, b = c?._b15c) {
  const st = b?.c15c;
  if (!st || c.id !== st.body) return {};
  const on = !st.won;
  return {
    c15cKind15: st.kind, open15c: on && st.open ? 1 : 0, who15c: on && st.open ? st.who || '' : '', full15c: on && st.full ? st.full : '', left15c: on && st.full ? st.left : 0,
    barrel15c: on && st.rolling ? [...st.barrels] : [], tick15c: on && st.tick ? 1 : 0, rest15c: on ? st.rest : 0, tied15c: on && st.rest ? st.tied : '', down15c: on ? 0 : 1,
  };
}
