// 第5部 第1章 第2幕「草の海」の 戦いの しかけ（battle-c9a.js・battle-c9b.js から 短い よびだしで よぶ。ほかの たたかいは かわらない）
// docs/plan-part5.md の 5・さいごの「実装メモ（第1章 第2幕 戦いと 品）」。数は data/monsters-c15b.js の c15b
//
// ・中ボス「風切りのオオツバサ」（c15b.kind 'wing'）
//   1. 本体が sky.first（その あと sky.every）回 動くと、空へ 舞い上がる（RISE）。影が 1人の 上に 出る（空に いる 間は ダメージ far 倍）
//   2. つぎの 本体の 番に 急降下（DIVE）。影の 人が 守って いれば（防御・守りの 技・声を出す）少しで すみ、くちばしが 地面に ささって stuck 回 休み（TIRED）。守らないと 大きな ダメージ
//   3. 命令「声を出す」（SHOUT。身も 守る）を voices 人が すると、その場で 落ちて くる（攻撃 なし・2回 休み）
//   4. HP が move を 切った あとは、影が 1度だけ（1回の 前ぶれに 1度）べつの 人の 上へ 動く
// ・ボス「草山のドスン」（c15b.kind 'dosun'）
//   1. 本体が ball.first（その あと ball.every）回 動くと 丸まる（BALL。ダメージ hard 倍）→ ぐらぐら（ROCK）→ 転がって くる（ROLL）
//   2. 丸まって いる 間に「横へ飛ぶ」（中みは「防御」。守りの 技が かかった 人も）と、当たらない。用意は 1度 すれば 転がるまで つづく
//   3. みんな よけると restAll 回・だれか 当たると rest 回 目を 回す（DIZZY_B。ダメージ open 倍）
//   4. HP が back を 切った あとは、大岩に 当たって 跳ね返り、もう 1回 来る（用意は し直し。目を 回すのは その あと）
// ・どちらも HP が 1 に なると 勝ち（たおさない）
// ・オート（完全オートの 人・自動の 仲間も。c15bPlan）: 影には たりない 声の 数だけ 声を 出す（のこりは ふつうに 戦う）・玉には みんな 1度だけ 用意する
import { MONSTERS } from './data/monsters.js';
import { ABILITIES } from './data/abilities.js';
import { WING_SHORT, DOSUN_SHORT } from './data/monsters-c15b.js';
import { RISE, DIVE, TIRED, SHOUT, BALL, ROCK, ROLL, DIZZY_B } from './data/abilities-c15b.js';
import { peopleOf10 } from './battle-c10a.js';
import { pickPeople } from './battle-c9a.js';

const post = (ev) => (ev.postLines = ev.postLines || []);
const partsOf = (e) => (e?.type === 'multi' ? (e.parts || []).flatMap(partsOf) : [e || {}]);
const prim = (a) => partsOf(a?.effect)[0] || {};
const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });
const FOES = new Set(['enemy', 'group', 'enemies']);

// しかけの 数（人数で 合わせた もの）
export function c15bConf(species, b = null) {
  const c = MONSTERS[species]?.c15b || {};
  const pick = pickPeople(c, b, peopleOf10);
  const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
  const sky = { first: 2, every: 3, wait: 280, far: 0.5, dive: 0.82, guardCut: 0.3, voices: 2, stuck: 1, scare: 2, open: 1.4, move: 0.5, ...(c.sky || {}) };
  return {
    kind: c.kind, hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons),
    sky, voices: b ? Math.min(sky.voices, Math.max(1, b.allies.filter((a) => !a.fled).length)) : sky.voices,
    ball: { first: 3, every: 3, wait: 130, rock: 130, hard: 0.3, roll: 0.62, guardCut: 0.35, rest: 1, restAll: 2, open: 1.7, back: 0.5, ...(c.ball || {}) },
  };
}
export const c15bState = (b) => b?.c15b || null;
export const body15b = (b) => (b?.c15b ? b.get(b.c15b.body) : null);
const live = (b) => !!b?.c15b && !b.c15b.won && !!body15b(b)?.alive;
// 影が 出て いるか（{ who, voices }）・玉の のこり（2 丸まった・1 来るぞ・0）・休みの のこり
export const shadowNow = (b) => (live(b) && b.c15b.kind === 'wing' && b.c15b.up ? { who: b.c15b.who, voices: b.c15b.voices } : null);
export const ballNow = (b) => (live(b) && b.c15b.kind === 'dosun' ? b.c15b.left : 0);
export const restNow = (b) => (live(b) ? b.c15b.rest : 0);
const freeAllies = (b) => b.aliveAllies().filter((a) => !a.status?.rift);
const ready = (b, a) => b.c15b.guard.includes(a.id);

// ───────────── はじめ（battle-c9b.js の setupC9b から）─────────────
export function setupC15b(b, lines) {
  const body = b.enemies.find((e) => MONSTERS[e.species]?.c15b);
  if (!body) return false;
  b.c9songOn = true;
  b.mechBoss = true;
  b.tellAll = true; // 人が えらんで いる 間は 時間を 止める（前の 幕と おなじ）
  const cf = c15bConf(body.species, b);
  if (cf.hp !== 1) body.maxHp = body.hp = Math.max(1, Math.round(body.maxHp * cf.hp));
  if (cf.atk !== 1) body.dmgRate = cf.atk;
  hide(body, '_b15b', b);
  b.c15b = { kind: cf.kind, won: false, body: body.id, acts: 0, guard: [], rest: 0, rises: 0, scares: 0, dives: 0, rolls: 0, hits: 0, kept: 0, autoReady: 0 };
  if (cf.kind === 'wing') {
    Object.assign(b.c15b, { next: cf.sky.first, up: false, who: null, voices: [], moved: false });
    for (const a of b.allies) if (!a.abilities.includes(SHOUT)) a.abilities = [...a.abilities, SHOUT];
    lines.push('岩の上から、大きな影が、すうっと広がった！', `（${WING_SHORT}が空へ上がったら、影に気を付けよう！影の下の人が、ねらわれるぞ！）`);
  } else {
    Object.assign(b.c15b, { next: cf.ball.first, left: 0, again: false, bounced: false });
    lines.push('草の山が、むくりと起き上がった！「…ふぁああ。だれだ、おれの鼻を、ふんだのは」', `（${DOSUN_SHORT}が丸まったら、転がってくるぞ！「横へ飛ぶ」用意をしよう！）`);
  }
  b.tell = c15bTell(b);
  return true;
}
// 今 前ぶれ中か（battle-tell.js の b.tell）
export function c15bTell(b) {
  if (!live(b)) return null;
  const st = b.c15b;
  if (st.kind === 'wing') return st.up ? 'shadow' : 'wing';
  return st.left ? 'ball' : 'dosun';
}

// ───────────── 1回 動いた あと（battle-c9a.js の c9aAfter）─────────────
export function c15bAfter(b, c, ev, cmd = b.lastCmd) {
  const st = b.c15b;
  if (!st || st.won || !c || c.side !== 'ally' || b.pendingEnd || b.over) return;
  if (st.up || st.left) {
    // 守った 人（防御・声を出す・守りの 技が かかった 人）
    for (const t of guardOf(b, c, cmd)) if (!st.guard.includes(t.id)) st.guard.push(t.id);
    if (st.left && cmd?.type === 'defend') post(ev).push(`${c.name}は、横へ飛ぶ用意をした！`);
    if (st.left) ev.upd?.push(body15b(b));
  }
  if (st.up) moveShadow(b, ev);
}
function guardOf(b, c, cmd) {
  if (cmd?.type === 'defend') return [c];
  const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
  if (!a || FOES.has(a.target)) return [];
  if (cmd.id === SHOUT) return [c];
  if (!partsOf(a.effect).some((e) => e.type === 'cover' || (e.type === 'buff' && (e.stat === 'def' || e.stats?.includes('def'))))) return [];
  if (a.target === 'self' || partsOf(a.effect).some((e) => e.type === 'cover')) return [c];
  return a.target === 'ally' ? [b.get(cmd.target)].filter((t) => t?.alive) : b.aliveAllies();
}
// HP が 半分を 切った あと: 影が べつの 人の 上へ（1回の 前ぶれに 1度だけ）
function moveShadow(b, ev) {
  const st = b.c15b, g = body15b(b), cf = c15bConf(g.species, b).sky;
  if (st.moved || g.hp / g.maxHp > cf.move) return;
  const ts = freeAllies(b).filter((a) => a.id !== st.who);
  if (!ts.length) return;
  const t = b.rng.pick(ts);
  Object.assign(st, { moved: true, who: t.id });
  hurry(t);
  post(ev).push(`影が、すうっと動いて、${t.name}の上へ来た！`);
  ev.c15bMove = { who: t.id };
  ev.upd?.push(g, t);
}
// ねらわれた 人は 番が 早く 来る（防御が まにあう）
function hurry(t) { if (t && !t.ready) t.atb = Math.max(t.atb, 62); }

// ───────────── 行動の はじめ（battle-c9b.js の c9bTurnStart から。敵の 番だけ）─────────────
export function c15bTurnStart(b, c, ev, stuck) {
  const st = b.c15b;
  if (!st || c.side === 'ally' || st.won || c.telegraph || c.id !== st.body) return;
  void ev;
  const cf = c15bConf(c.species, b), wing = st.kind === 'wing';
  if (st.rest > 0) { c.telegraph = wing ? TIRED : DIZZY_B; return; }
  if (wing && st.up) { c.telegraph = DIVE; return; }
  if (!wing && st.left) { c.telegraph = st.left > 1 ? ROCK : ROLL; return; }
  if (stuck) return;
  if (st.acts >= st.next) {
    st.acts = 0;
    st.next = wing ? cf.sky.every : cf.ball.every;
    c.telegraph = wing ? RISE : BALL;
    return;
  }
  st.acts++;
}

// ───────────── 技の こうか（battle-c9b.js の c9bEffect から。声を出す … 味方も）─────────────
export function c15bEffect(b, c, a, eff, ev) {
  switch (eff.type) {
    case 'c15bRise': rise(b, c, ev); return true;
    case 'c15bDive': dive(b, c, ev); return true;
    case 'c15bTired': resting(b, c, ev, 'tired'); return true;
    case 'c15bShout': shout(b, c, ev); return true;
    case 'c15bBall': ball(b, c, ev); return true;
    case 'c15bRock': rock(b, c, ev); return true;
    case 'c15bRoll': roll(b, c, ev); return true;
    case 'c15bDizzy': resting(b, c, ev, 'dizzy'); return true;
    default: return false;
  }
}
const selfFx = (c, ev) => { ev.lines.length = 0; ev.fx = { type: 'ability', anim: 'charge', actor: c.id, targets: [c.id], side: 'enemy' }; };
// 最大HP の わりあいで 受ける ダメージ（防御の 半分は 足さない … cut に 入って いる）
function crash(b, c, t, k, ev) {
  const was = [c.dmgRate, c.dmgK];
  c.dmgRate = 0; c.dmgK = 0;
  try { b.damage(c, t, Math.max(1, Math.round(t.maxHp * k * b.rng.float(0.95, 1.05))), ev, { phys: true }); } finally { [c.dmgRate, c.dmgK] = was; }
}
function rise(b, c, ev) {
  const st = b.c15b;
  selfFx(c, ev);
  if (st?.kind !== 'wing' || st.won) { ev.lines.push(`${c.name}は、翼を広げた。`); return; }
  const cf = c15bConf(c.species, b), t = b.rng.pick(freeAllies(b));
  Object.assign(st, { up: true, who: t?.id || null, voices: [], guard: [], moved: false });
  st.rises++;
  ev.lines.push(
    `バサアッ！${WING_SHORT}が、空高く舞い上がった！\n大きな影が、${t?.name || 'みんな'}の上で、ぴたりと止まった！`,
    cf.voices > 1 ? `（${t?.name || '影の人'}が「防御」するか、${cf.voices}人で「声を出す」で、びっくりさせよう！）` : '（「声を出す」で、びっくりさせよう！「防御」でも、ふんばれるぞ！）',
  );
  hurry(t);
  ev.c15bRise = { id: c.id, who: st.who };
  ev.warn = true;
  ev.atbAfter = -cf.sky.wait;
  ev.upd.push(c, ...(t ? [t] : []));
}
function dive(b, c, ev) {
  const st = b.c15b, cf = c15bConf(c.species, b).sky, t = b.get(st?.who)?.alive ? b.get(st.who) : b.rng.pick(freeAllies(b));
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'gigabreak', actor: c.id, targets: t ? [t.id] : [], side: 'enemy' };
  if (!t) return;
  const kept = !!(t.defending || st?.guard.includes(t.id));
  ev.lines.push(`ヒューーッ…ドスッ！！${WING_SHORT}が、${t.name}めがけて、真っ直ぐ落ちてきた！`);
  crash(b, c, t, cf.dive * (c.dmgRate || 1) * (kept ? cf.guardCut : 1), ev);
  if (st) {
    st.dives++; st.hits++; if (kept) st.kept++;
    Object.assign(st, { up: false, who: null, voices: [], guard: [], rest: kept ? cf.stuck : 0 });
  }
  if (kept) post(ev).push(`${t.name}は、身を守って、ふんばった！\nくちばしが、地面に深くささって、ぬけない！（今だ、攻撃しよう！）`);
  ev.c15bDive = { id: c.id, who: t.id, kept };
  ev.upd.push(c);
}
// 命令「声を出す」: 身も 守る。voices 人 そろうと びっくりして 落ちて くる
function shout(b, c, ev) {
  const st = b.c15b, g = body15b(b);
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'charge', actor: c.id, targets: [c.id], side: 'ally' };
  c.defending = true;
  ev.lines.push(`${c.name}「わーーーーっ！！」`);
  if (!shadowNow(b)) { post(ev).push('わーーっ…わーっ…。こだまが、返ってきた。'); return; }
  if (!st.voices.includes(c.id)) st.voices.push(c.id);
  const need = c15bConf(g.species, b).voices, left = Math.max(0, need - st.voices.length);
  ev.upd?.push(g, c);
  if (left > 0) {
    post(ev).push(`${WING_SHORT}が、びくっとした！（あと${left}人の声で、落ちてくるぞ！）`);
    ev.c15bShout = { id: c.id, left };
    return;
  }
  const cf = c15bConf(g.species, b).sky;
  Object.assign(st, { up: false, who: null, voices: [], guard: [], rest: cf.scare });
  st.scares++;
  g.telegraph = null;
  // もう えらんで いた 急降下は やめる・少し たってから 動き出す
  b.queue = b.queue.filter((q) => q.id !== g.id);
  Object.assign(g, { ready: false, queued: false, atb: Math.min(g.atb, -40) });
  post(ev).push(`「グエッ！？」びっくりした${WING_SHORT}が、ばたばたと落ちてきた！`, '（息を切らしている！今だ、攻撃しよう！）');
  ev.c15bShout = { id: c.id, left: 0 };
  ev.c15bScare = { id: g.id };
}
// 休み（息切れ・目を 回す）
function resting(b, c, ev, kind) {
  const st = b.c15b;
  selfFx(c, ev);
  if (st) st.rest = Math.max(0, st.rest - 1);
  const on = !!st?.rest;
  if (kind === 'tired') ev.lines.push(`${WING_SHORT}は、はあはあと、息を切らしている…。`, on ? '（まだ、すきだらけだ！）' : `${WING_SHORT}は、翼をふるって、立ち直った。`);
  else ev.lines.push(`${DOSUN_SHORT}は、目を回して、ふらふらしている…。鳥の巣の鳥も、ふらふらしている。`, on ? '（まだ、すきだらけだ！）' : `${DOSUN_SHORT}は、頭をぶるんとふって、立ち直った。`);
  ev.c15bRest = { id: c.id, left: st?.rest || 0 };
  ev.upd.push(c);
}
function ball(b, c, ev) {
  const st = b.c15b;
  selfFx(c, ev);
  if (st?.kind !== 'dosun' || st.won) { ev.lines.push(`${c.name}は、背中をかいた。`); return; }
  Object.assign(st, { left: 2, again: false, bounced: false, guard: [] });
  ev.lines.push(`${DOSUN_SHORT}が、頭としっぽを引っ込めて…ころん！大きな草の玉になった！`, '（丸い間は、とてもかたい。もうすぐ転がってくるぞ！「横へ飛ぶ」用意をしよう！）');
  ev.c15bBall = { id: c.id, left: 2 };
  ev.warn = true;
  ev.atbAfter = -c15bConf(c.species, b).ball.wait;
  ev.upd.push(c);
}
function rock(b, c, ev) {
  const st = b.c15b;
  selfFx(c, ev);
  if (st?.kind !== 'dosun' || !st.left) { ev.lines.push(`${c.name}は、ゆらゆらゆれた。`); return; }
  st.left = 1;
  const yet = freeAllies(b).filter((a) => !ready(b, a));
  ev.lines.push('ぐらり…ぐらり…。草の玉が、前と後ろにゆれている！', yet.length ? '（来るぞ！まだの人は、「横へ飛ぶ」で、よける用意をしよう！）' : '（みんな、用意はできている！そのまま待とう！）');
  ev.c15bBall = { id: c.id, left: 1 };
  ev.warn = true;
  ev.atbAfter = -c15bConf(c.species, b).ball.rock;
  ev.upd.push(c);
}
function roll(b, c, ev) {
  const st = b.c15b, cf = c15bConf(c.species, b).ball, ts = freeAllies(b), hit = st ? ts.filter((t) => !ready(b, t)) : ts;
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'quake', actor: c.id, targets: ts.map((t) => t.id), side: 'enemy' };
  ev.lines.push('ゴロゴロゴロゴローーッ！！大きな草の玉が、転がってきた！');
  for (const t of hit) crash(b, c, t, cf.roll * (c.dmgRate || 1) * (t.defending ? cf.guardCut : 1), ev);
  const all = !hit.length, dodged = ts.filter((t) => !hit.includes(t));
  if (dodged.length) post(ev).push(`${all ? 'みんな' : dodged.map((t) => t.name).join('と')}は、ひらりと横へ飛んだ！`);
  ev.upd.push(c);
  if (!st) return;
  st.rolls++;
  st.hits += ts.length;
  st.kept += dodged.length;
  st.guard = [];
  // 跳ね返って もう 1回（用意は し直し）
  if (!st.bounced && c.hp / c.maxHp <= cf.back) {
    Object.assign(st, { left: 1, again: true, bounced: true });
    if (ts.length) {
      post(ev).push('ばいーん！草の玉は、大岩に当たって、跳ね返った！', '（もどってくるぞ！もう1回、「横へ飛ぶ」だ！）');
      ev.c15bBack = { id: c.id };
      ev.warn = true;
      ev.atbAfter = -cf.rock;
      return;
    }
  }
  Object.assign(st, { left: 0, again: false, bounced: false, rest: all ? cf.restAll : cf.rest });
  post(ev).push(`どっしーーん！${DOSUN_SHORT}は、大岩にぶつかって、目を回した！${all ? '（みんなよけた！大チャンスだ！）' : '（今だ、攻撃しよう！）'}`);
  if (hit.length) post(ev).push('（丸まったら、「横へ飛ぶ」か「防御」で、よけられるぞ！）');
  ev.c15bCrash = { id: c.id, all };
  ev.atbAfter = -200; // よける 用意で 番を 使った すぐ あと なので、みんなの 番が 回って くるまで 目を 回した まま（-40 だと、攻撃できない うちに 立ち直って いた）
}

// ───────────── ダメージ（battle-c9b.js の c9bDamage の いちばん 外。味方 → 敵）─────────────
export function c15bDamage(b, c, t, dmg, info, ev) {
  if (!(dmg > 0) || c?.side !== 'ally' || t?.side !== 'enemy') return dmg;
  const st = b.c15b;
  if (!st || st.won || t.id !== st.body) return dmg;
  void info;
  const cf = c15bConf(t.species, b), wing = st.kind === 'wing', k = st.rest > 0 ? (wing ? cf.sky.open : cf.ball.open) : wing && st.up ? cf.sky.far : st.left ? cf.ball.hard : 1;
  if (k !== 1) dmg = Math.max(1, Math.round(dmg * k));
  if (st.left && ev && !ev.c15bHard) { ev.c15bHard = { id: t.id }; post(ev).push('ぼよん！かたい草の玉に、はじかれた！'); }
  if (dmg >= t.hp) {
    dmg = Math.max(0, t.hp - 1);
    down(b, t, ev);
  }
  return dmg;
}
function down(b, body, ev) {
  const st = b.c15b, wing = st.kind === 'wing';
  Object.assign(st, { won: true, up: false, left: 0, again: false, rest: 0, who: null, guard: [], voices: [] });
  body.telegraph = null;
  b.killed.push(body.species);
  if (ev) {
    delete ev.c15bHard;
    post(ev).push(...(wing
      ? [`${WING_SHORT}は、つかれきって、岩の上に下りてきた。`, `${WING_SHORT}は、こちらを、じっと見つめて…「クルル」と、小さく鳴いた。`]
      : [`${DOSUN_SHORT}「…ふぁああ。もう、いい…。ねむい…」`, `${DOSUN_SHORT}は、また丸くなって、すうすうとねむってしまった…。`]));
    ev.c15bDown = { kind: st.kind, id: body.id };
    ev.upd.push(body);
  }
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}

// ───────────── オート（battle-c9b.js の c9bPlan の いちばん 先）─────────────
// この 幕の 戦いで なければ undefined。ふつうの オートは null
export function c15bPlan(b, c, decide) {
  const st = b.c15b;
  if (!st) return undefined;
  if (c.side !== 'ally' || b.c9Inner || c.status?.rift || c.status?.prison || st.won) return null;
  if (!needs15b(b, c)) {
    if (!st.left) return null;
    // 用意が できた 人: 守りは もう いらない（回復・強くする 技・攻撃）
    const cmd = base(b, c, decide);
    return cmd?.type === 'defend' ? { type: 'attack', target: st.body } : cmd;
  }
  const cmd = base(b, c, decide);
  if (careCmd(b, cmd) && !(st.left === 1 || (st.up && st.who === c.id))) return cmd;
  st.autoReady++;
  return st.up && c.abilities.includes(SHOUT) ? { type: 'ability', id: SHOUT } : { type: 'defend' };
}
// しくみの 用が あるか（影 … 声が たりない 間・自分の 上で まだ 守って いない／ 玉 … まだ 用意して いない）
export function needs15b(b, c) {
  const st = b.c15b;
  if (!live(b)) return false;
  if (st.left) return !ready(b, c);
  if (!st.up || st.voices.includes(c.id)) return false;
  const soon = b.queue.filter((q) => q.id !== c.id && q.cmd?.id === SHOUT && !st.voices.includes(q.id)).length;
  return st.voices.length + soon < c15bConf(body15b(b).species, b).voices;
}
const CARE_NOW = new Set(['heal', 'revive', 'reviveAll']);
const careCmd = (b, cmd) => {
  const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
  return ((a && CARE_NOW.has(prim(a).type)) || cmd?.type === 'item') && (b.allies.some((x) => !x.alive && !x.fled) || b.allies.some((x) => x.alive && !x.status?.rift && x.hp / x.maxHp <= 0.25));
};
function base(b, c, decide) {
  b.c9Inner = true;
  try { return decide(b, c); } finally { b.c9Inner = false; }
}

// ───────────── がめんへ（battle-c9b.js の c9bPub から。敵）─────────────
// c15bKind（wing・dosun）・rest15b（休みの のこり）・down15b ／ オオツバサ: up15b（影が 出て いる）・who15b（影の 下の 人の id）・voice15b（声の 数）・need15b（いる 数）
// ドスン: ball15b（2 丸まった・1 来るぞ・0）・again15b（跳ね返って もどって くる）・guard15b（用意が できた 人の id）
export function c15bPub(c, b = c?._b15b) {
  const st = b?.c15b;
  if (!st || c.id !== st.body) return {};
  const o = { c15bKind: st.kind, rest15b: st.won ? 0 : st.rest, down15b: st.won ? 1 : 0 };
  if (st.kind === 'wing') return Object.assign(o, { up15b: st.up && !st.won ? 1 : 0, who15b: st.up && !st.won ? st.who || '' : '', voice15b: st.up ? st.voices.length : 0, need15b: c15bConf(c.species, b).voices });
  return Object.assign(o, { ball15b: st.won ? 0 : st.left, again15b: st.again && !st.won ? 1 : 0, guard15b: st.left ? [...st.guard] : [] });
}
