// 第5部 第1章 第4幕「大あごの王」の 戦いの しかけ（battle-c9a.js・battle-c9b.js から 短い よびだしで よぶ。ほかの たたかいは かわらない）
// docs/plan-part5.md の 7・さいごの「実装メモ」。数は data/monsters-c15d.js の c15d
//
// ・中ボス「カゲバシリの長」（c15d.kind 'pack'）… 背中合わせ
//   1. call.first（その あと call.every）回 動くと、仲間を 呼ぶ（circle）。群れが まわりを 走る → つぎの 番に、背中が あいて いる 人 みんなへ 飛びかかる
//   2. 命令「背中を合わせる」: えらんだ 人と、となりの 人（まだの 人で HP の わりあいが いちばん 少ない 人）の 2人が 守られる（backs）。となりが いない 時は スピカ
//   3. みんなの 背中が うまると、その場で 群れが 目を 回す → 長だけに なる（rest 回 休み・rested 倍）
// ・ボス「大あごの王」（'king'）… 大あご
//   1. jaw.first（その あと jaw.every）回 動くと 大口（open）→ つぎの 番に がぶり（1人に 大きく・まわりに 少し）
//   2. 大口の 間だけ 命令「骨を立てる」。need 回 そろうと 口に 骨が 立つ（rest 回 休み・rested 倍・かみつかない）。たりない 分（held）は つぎの 大口に のこる ＝ 1人だけ・自動の 仲間だけでも 必ず できる
//   3. HP が half を 切ると 王が ほえる（みんなの ゲージが 0）→ すぐ つぎの 番に 相棒が 前に 出て ほえる（ゲージが もどる・回復・倒れた 人も 起きる）→ 王の 力が weak 倍・ときどき 巣の ほうを 見て 手を 止める（look 回に 1回）
//      相棒の 場面が すむまで HP は floor より 下がらない（場面が とばない）
// ・どちらも HP が 1 に なると、頭を 下げて 終わり（たおさない）
import { MONSTERS } from './data/monsters.js';
import { ABILITIES } from './data/abilities.js';
import { CALL, POUNCE, LOST, BACK, OPENJ, BITE, STUCK, RAISE, ROAR, BUDDY, LOOK } from './data/abilities-c15d.js';
import { peopleOf10 } from './battle-c10a.js';
import { pickPeople } from './battle-c9a.js';
import { base } from './battle-c14c.js';

export { BACK, RAISE };
const post = (ev) => (ev.postLines = ev.postLines || []);
const partsOf = (e) => (e?.type === 'multi' ? (e.parts || []).flatMap(partsOf) : [e || {}]);
const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });
const byN = (l, n) => (l || [])[Math.max(1, Math.min(5, n)) - 1];

// しかけの 数（人数で 合わせた もの）
export function c15dConf(species, b = null) {
  const c = MONSTERS[species]?.c15d || {}, pick = pickPeople(c, b, peopleOf10);
  const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
  const n = b ? (b.allies || []).filter((a) => a.kind !== 'guest').length : 4;
  return {
    kind: c.kind, hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons),
    call: { ...(c.call || {}) }, jaw: { ...(c.jaw || {}), need: byN(c.jaw?.needBy, n) || 3 }, half: { ...(c.half || {}) },
  };
}
export const c15dState = (b) => b?.c15d || null;
export const body15d = (b) => (b?.c15d ? b.get(b.c15d.body) : null);
const live = (b) => !!b?.c15d && !b.c15d.won && !!body15d(b)?.alive;
const freeAllies = (b) => b.aliveAllies().filter((a) => !a.status?.rift);
export const bareBacks = (b) => (live(b) && b.c15d.circle ? freeAllies(b).filter((a) => !b.c15d.backs.includes(a.id)) : []); // 背中が あいて いる 人
export const jawNow = (b) => live(b) && b.c15d.open;
// 相棒の 名前（その 世界で 家族が つけた 名前。world/battles.js の hooks.buddyName）。まだの 時は「この子」
export const buddyName = (b) => { const n = b?.hooks?.buddyName?.(); return typeof n === 'string' && n ? n : 'この子'; };

// ───────────── はじめ（battle-c9b.js の setupC9b から）─────────────
export function setupC15d(b, lines) {
  const body = b.enemies.find((e) => MONSTERS[e.species]?.c15d);
  if (!body) return false;
  b.c9songOn = true;
  b.mechBoss = true;
  b.tellAll = true; // 人が えらんで いる 間の 待ち方は 前の 幕と おなじ
  const cf = c15dConf(body.species, b), pack = cf.kind === 'pack', cmd = pack ? BACK : RAISE;
  if (cf.hp !== 1) body.maxHp = body.hp = Math.max(1, Math.round(body.maxHp * cf.hp));
  if (cf.atk !== 1) body.dmgRate = cf.atk;
  hide(body, '_b15d', b);
  b.c15d = {
    kind: cf.kind, won: false, body: body.id, acts: 0, next: (pack ? cf.call : cf.jaw).first, rest: 0,
    circle: false, backs: [], open: false, held: 0, half: 0, quiet: 0, looks: 0,
    calls: 0, breaks: 0, bites: 0, opens: 0, bones: 0,
  };
  for (const a of b.allies) if (!a.abilities.includes(cmd)) a.abilities = [cmd, ...a.abilities];
  if (pack) lines.push('岩の影に、黄色い目が、いくつも光った…！', '（群れが走りだしたら「背中を合わせる」！1人が選べば、となりの人も守れるぞ！）');
  else lines.push('ずしーん…！大あごの王が、高い所から、こちらを見下ろした。', '（大口を開けたら「骨を立てる」！みんなで、口の中に立てよう！）');
  b.tell = c15dTell(b);
  return true;
}
export function c15dTell(b) {
  if (!live(b)) return null;
  const st = b.c15d;
  return st.circle ? 'circle' : st.open ? 'open' : st.half === 1 ? 'roar' : st.rest ? 'rest15d' : st.kind;
}

// 1回 動いた あと（battle-c9a.js の c9aAfter）… 倒れて 起きた 人が いても、背中の かずは そのつど 数える（bareBacks）
export function c15dAfter(b, c, ev) {
  const st = b.c15d;
  if (!st || st.won || b.over || b.pendingEnd || !st.circle || !st.backs.length) return;
  if (!bareBacks(b).length) scatter(b, ev);
}
// 休みに する（n回）
function stop(b, g, n) {
  b.c15d.rest = n;
  b.c15d.acts = 0;
  Object.assign(g, { atb: Math.min(g.atb, 0), ready: false, queued: false, telegraph: null });
  b.queue = b.queue.filter((q) => q.id !== g.id);
}
// みんなの 背中が うまった
function scatter(b, ev) {
  const st = b.c15d, g = body15d(b);
  Object.assign(st, { circle: false, backs: [] });
  st.breaks++;
  stop(b, g, c15dConf(g.species, b).call.rest);
  post(ev).push('どこから見ても、背中がない！群れは、ぐるぐる走りすぎて、目を回した！', `${g.name}だけになった！（今だ、攻撃しよう！）`);
  ev.c15dScatter = { id: g.id };
  ev.upd?.push(g);
}

// ───────────── 行動の はじめ（battle-c9b.js の c9bTurnStart から。敵の 番だけ）─────────────
export function c15dTurnStart(b, c, ev, stuck) {
  const st = b.c15d;
  if (!st || c.side === 'ally' || st.won || c.telegraph || c.id !== st.body) return;
  const cf = c15dConf(c.species, b);
  if (st.kind === 'king') {
    if (st.half === 1) { c.telegraph = BUDDY; return; }
    if (!st.half && c.hp <= c.maxHp * cf.half.at) { c.telegraph = ROAR; return; } // 骨が 立って いても、かみくだいて ほえる
  }
  if (st.rest) { c.telegraph = st.kind === 'pack' ? LOST : STUCK; return; }
  if (st.circle) { c.telegraph = POUNCE; return; }
  if (st.open) { c.telegraph = BITE; return; }
  if (stuck) return;
  if (st.acts >= st.next) {
    st.acts = 0;
    st.next = (st.kind === 'pack' ? cf.call : cf.jaw).every;
    c.telegraph = st.kind === 'pack' ? CALL : OPENJ;
    return;
  }
  st.acts++;
  if (st.half === 2 && ++st.quiet >= cf.half.look) { st.quiet = 0; c.telegraph = LOOK; }
}

// ───────────── 技の こうか（battle-c9b.js の c9bEffect から）─────────────
const FX = { c15dCall: call, c15dPounce: pounce, c15dLost: idle, c15dStuck: idle, c15dBack: back, c15dOpen: openJaw, c15dBite: bite, c15dRaise: raise, c15dRoar: roar, c15dBuddy: buddy, c15dLook: look };
export function c15dEffect(b, c, a, eff, ev) {
  const f = FX[eff.type];
  if (!f) return false;
  f(b, c, ev, b.c15d, c15dConf(body15d(b)?.species, b));
  return true;
}
const selfFx = (c, ev, side = 'enemy', ts = [c]) => { ev.lines.length = 0; ev.fx = { type: 'ability', anim: 'charge', actor: c.id, targets: ts.map((t) => t.id), side }; };
const hitFx = (c, ev, ts, anim = 'smash') => { ev.lines.length = 0; ev.fx = { type: 'ability', anim, actor: c.id, targets: ts.map((t) => t.id), side: 'enemy' }; };

function call(b, c, ev, st, cf) {
  selfFx(c, ev);
  if (st?.kind !== 'pack' || st.won) { ev.lines.push(`${c.name}は、あたりを見回した。`); return; }
  Object.assign(st, { circle: true, backs: [] });
  st.calls++;
  ev.lines.push(`クルルル…！${c.name}が、仲間を呼んだ！`, 'たたたたっ！群れが、みんなのまわりを、ぐるぐる走りだした！背中をねらっている！');
  ev.c15dCall = { id: c.id };
  ev.warn = true;
  ev.atbAfter = -cf.call.wait;
  ev.upd.push(c);
}
function back(b, c, ev, st) {
  if (!live(b) || !st.circle) { selfFx(c, ev, 'ally'); c.defending = true; ev.lines.push(`${c.name}は、背中に気をつけて、身を守った。`); return; }
  const rest = bareBacks(b).filter((a) => a !== c).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp), t = rest[0] || null, two = [c, ...(t ? [t] : [])];
  selfFx(c, ev, 'ally', two);
  st.backs = [...new Set([...st.backs, ...two.map((x) => x.id)])];
  const left = bareBacks(b).length;
  ev.lines.push(t ? `ぴたっ！${c.name}と${t.name}は、背中を合わせた！` : b.c9teruOn ? `ぴたっ！スピカが、${c.name}の背中にくっついた！` : `ぴたっ！${c.name}は、大きな岩に背中をつけた！`, ...(left ? [`（背中があいている人は、あと${left}人！）`] : []));
  ev.c15dBack = { who: c.id, with: t?.id || null, left };
  ev.upd.push(body15d(b), ...two);
}
function pounce(b, c, ev, st, cf) {
  const ts = bareBacks(b);
  hitFx(c, ev, ts, 'slash_heavy');
  if (st) Object.assign(st, { circle: false, backs: [] });
  if (!ts.length) { ev.lines.push('群れが、飛びかかろうとして…やめた！'); ev.fx.targets = [c.id]; } else ev.lines.push('ババババッ！背中があいている人に、群れが次々と飛びかかった！');
  for (const t of ts) { b.physHit(c, t, { mult: cf.call.hit, acc: 9 }, ev, 'phys'); if (st) st.bites++; }
  if (ts.length) post(ev).push('（群れが走りだしたら「背中を合わせる」！1人が選べば、2人守れるぞ！）');
  ev.c15dPounce = { id: c.id, n: ts.length };
  ev.upd.push(c, ...ts);
}
function idle(b, c, ev, st, cf) {
  selfFx(c, ev);
  if (st) st.rest = Math.max(0, st.rest - 1);
  const on = st?.rest;
  if (st?.kind === 'king') ev.lines.push('あが…あが…。大あごの王は、口が閉じられなくて、こまっている。', on ? '（まだ、かみつけない！今のうちだ！）' : 'ばきっ！王は、口の骨を、かみくだいた！');
  else ev.lines.push(`${c.name}は、仲間をさがして、きょろきょろしている…。`, on ? '（まだ、すきだらけだ！）' : '群れが、ふらふらと、もどってきた！');
  if (on) ev.atbAfter = -((st.kind === 'king' ? cf.jaw : cf.call).restWait || 0);
  ev.c15dRest = { id: c.id, left: on || 0 };
  ev.upd.push(c);
}

function openJaw(b, c, ev, st, cf) {
  selfFx(c, ev);
  if (st?.kind !== 'king' || st.won) { ev.lines.push(`${c.name}は、大きなあくびをした。`); return; }
  st.open = true;
  st.opens++;
  const n = Math.max(1, cf.jaw.need - st.held);
  ev.lines.push('ぐわあああっ！大あごの王が、大きな口を開けた！', st.held ? `（骨は、もう持ち上がりかけている！あと${n}回「骨を立てる」だ！）` : '（今だ！「骨を立てる」で、口を閉じられなくしよう！）');
  ev.c15dOpen = { id: c.id, left: n };
  ev.warn = true;
  ev.atbAfter = -cf.jaw.wait;
  ev.upd.push(c);
}
function raise(b, c, ev, st, cf) {
  selfFx(c, ev, 'ally');
  if (!live(b) || !st.open) { c.defending = true; ev.lines.push(`${c.name}は、骨の後ろにかくれて、身を守った。`); return; }
  const g = body15d(b), n = ++st.held, left = cf.jaw.need - n;
  if (left > 0) {
    ev.lines.push(`${c.name}は、大きな骨を持ち上げた！「せえの…！」`, `（あと${left}回！だれか、手を貸して！）`);
    ev.c15dRaise = { id: g.id, who: c.id, left, n };
  } else {
    Object.assign(st, { open: false, held: 0 });
    st.bones++;
    stop(b, g, cf.jaw.rest);
    ev.fxAs = 'm15k_prop';
    ev.lines.push(cf.jaw.need > 1 ? `${c.name}「せえの…！」みんなの力で、大きな骨が、すっくと立った！` : `${c.name}「せえの…！」大きな骨が、すっくと立った！`, 'ガキーーン！大あごの王は、口が閉じられない！（今だ、攻撃しよう！）');
    ev.c15dBone = { id: g.id, who: c.id };
  }
  ev.upd.push(g, c);
}
function bite(b, c, ev, st, cf) {
  const ts = freeAllies(b), t = ts.length ? b.rng.pick(ts) : null;
  hitFx(c, ev, t ? [t] : []);
  if (st) { st.open = false; st.bites++; }
  if (!t) return;
  ev.lines.push(`ばくんっ！！大あごが、${t.name}の目の前で閉じた！`);
  b.physHit(c, t, { mult: cf.jaw.hit, acc: 9 }, ev, 'phys');
  for (const o of ts) if (o !== t && o.alive) b.physHit(c, o, { mult: cf.jaw.near, acc: 9 }, ev, 'phys');
  post(ev).push(st?.held ? '（骨は、持ち上がりかけたままだ！次こそ、立てよう！）' : '（大口を開けている間に「骨を立てる」んだ！）');
  ev.c15dBite = { id: c.id, who: t.id };
  ev.upd.push(c, ...ts);
}
function roar(b, c, ev, st, cf) {
  const ts = freeAllies(b), had = st?.rest;
  hitFx(c, ev, ts, 'void');
  if (!st) return;
  Object.assign(st, { half: 1, open: false, rest: 0, acts: 0 });
  ev.lines.push(...(had ? ['ばきばきっ！王は、口の骨を、かみくだいた！'] : []), 'ウオオオオーーーン！！大あごの王の声が、谷じゅうにひびいた！', '体がすくんで、足が、動かない…！');
  for (const t of ts) { t.atb = Math.min(t.atb, 0); t.ready = false; t.queued = false; t.defending = false; }
  b.queue = b.queue.filter((q) => !ts.some((t) => t.id === q.id));
  ev.c15dRoar = { id: c.id };
  ev.atbAfter = cf.half.soon; // すぐ つぎの 番（相棒）
  ev.upd.push(c, ...ts);
}
function buddy(b, c, ev, st, cf) {
  const n = buddyName(b);
  selfFx(c, ev, 'ally');
  if (!st) return;
  Object.assign(st, { half: 2, acts: 0, next: cf.jaw.every, quiet: 0 });
  c.dmgRate = (c.dmgRate > 0 ? c.dmgRate : 1) * cf.half.weak;
  ev.results = ev.results || [];
  ev.lines.push(`その時…${n}が、みんなの前に、とことこと出ていった。`, `${n}は、足をふんばって、胸いっぱいに息をすった。`);
  for (const t of b.allies) {
    if (t.fled || t.status?.rift) continue;
    const up = !t.alive;
    if (up) { t.alive = true; t.hp = 0; t.status = {}; }
    const h = Math.max(0, Math.min(t.maxHp - t.hp, Math.round(t.maxHp * cf.half.heal)));
    t.hp += h;
    t.atb = Math.max(t.atb, 90);
    ev.results.push({ id: t.id, heal: h, ...(up ? { revive: true } : {}) });
    ev.upd.push(t);
  }
  post(ev).push(`「グオオオオーーーン！！」${n}の大きな声が、王の声を、おし返した！`, 'ノクト「…今のは、ほえたな。」', 'みんなの体に、力がもどってきた！大あごの王は、目を丸くして、一歩下がった。');
  ev.c15dBuddy = { id: c.id, name: n };
  ev.atbAfter = -cf.half.wait;
  ev.upd.push(c);
}
const LOOKS = [
  ['大あごの王は、ふと、動きを止めた。', '…空っぽの巣のほうを、じっと見ている。'],
  ['大あごの王ののどから、小さな、細い声がもれた。', '…だれかを、呼んでいるようだ。'],
  ['大あごの王は、巣の前に置いた魚を、ちらりと見た。', '…魚は、まだ、だれも食べていない。'],
];
function look(b, c, ev, st) {
  selfFx(c, ev);
  ev.lines.push(...LOOKS[(st?.looks || 0) % LOOKS.length]);
  if (st) st.looks++;
  ev.c15dLook = { id: c.id };
  ev.upd.push(c);
}

// ───────────── ダメージ（battle-c9b.js の c9bDamage の いちばん 外）─────────────
export function c15dDamage(b, c, t, dmg, info, ev) {
  const st = b.c15d;
  if (!st || !(dmg > 0)) return dmg;
  void info;
  if (c?.side !== 'ally' || t?.id !== st.body) return dmg;
  if (st.won) return 0;
  const cf = c15dConf(t.species, b), pack = st.kind === 'pack';
  if (st.rest) dmg = Math.max(1, Math.round(dmg * (pack ? cf.call : cf.jaw).rested));
  if (!pack && st.half < 2) return Math.max(0, Math.min(dmg, t.hp - Math.ceil(t.maxHp * cf.half.floor))); // 相棒の 場面が すむまで
  if (dmg >= t.hp) { dmg = Math.max(0, t.hp - 1); down(b, t, ev); }
  return dmg;
}
function down(b, body, ev) {
  const st = b.c15d;
  Object.assign(st, { won: true, circle: false, backs: [], open: false, rest: 0 });
  body.telegraph = null;
  b.killed.push(body.species);
  if (ev) {
    if (st.kind === 'pack') post(ev).push(`${body.name}は、背中を守り合うみんなを、じっと見た。…そして、頭を下げた。`, '群れが、さっと左右に分かれた。奥への道が、あいた！');
    else post(ev).push('大あごの王は、ゆっくりと、口を閉じた。', '…そして、静かに頭を下げた。もう、おそってこない。');
    ev.c15dDown = { kind: st.kind, id: body.id };
    ev.upd.push(body);
  }
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}

// ───────────── オート（battle-c9b.js の c9bPlan の いちばん 先）─────────────
// この 幕の 戦いで なければ undefined。ふつうの オートは null
export function c15dPlan(b, c, decide) {
  const st = b.c15d;
  if (!st) return undefined;
  if (c.side !== 'ally' || b.c9Inner || c.status?.rift || c.status?.prison || !live(b)) return null;
  const need = needs15d(b, c);
  if (!need) return null;
  const cmd = base(b, c, decide);
  if (need === 'raise' && careCmd(b, cmd)) return cmd;
  return { type: 'ability', id: need === 'back' ? BACK : RAISE };
}
// しくみの 用（オート・シミュレーターの「知って いる 人」）: 'back' 背中が あいて いる・'raise' 大口・null
export function needs15d(b, c) {
  if (bareBacks(b).includes(c)) return 'back';
  return jawNow(b) ? 'raise' : null;
}
const CARE_NOW = new Set(['heal', 'revive', 'reviveAll']);
const careCmd = (b, cmd) => {
  const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null, e = partsOf(a?.effect)[0] || {};
  return ((a && CARE_NOW.has(e.type)) || cmd?.type === 'item') && b.allies.some((x) => (!x.alive && !x.fled) || (x.alive && !x.status?.rift && x.hp / x.maxHp <= 0.3));
};

// ───────────── がめんへ（battle-c9b.js の c9bPub から。敵）─────────────
// c15dKind15 'pack'・'king' ／ 長: circle15d・backs15d（背中が うまった 人の id）・bare15d（あと 何人）／ 王: open15d・held15d・need15d・roar15d（ほえた すぐ あと）・calm15d（相棒の あと）／ rest15d（休み）・down15d
export function c15dPub(c, b = c?._b15d) {
  const st = b?.c15d;
  if (!st || c.id !== st.body) return {};
  const on = !st.won, king = st.kind === 'king';
  return {
    c15dKind15: st.kind, circle15d: on && st.circle ? 1 : 0, backs15d: on && st.circle ? [...st.backs] : [], bare15d: on && st.circle ? bareBacks(b).length : 0,
    open15d: on && st.open ? 1 : 0, held15d: king && on ? st.held : 0, need15d: king ? c15dConf(c.species, b).jaw.need : 0, roar15d: on && st.half === 1 ? 1 : 0, calm15d: st.half === 2 ? 1 : 0, rest15d: on ? st.rest : 0, down15d: on ? 0 : 1,
  };
}
