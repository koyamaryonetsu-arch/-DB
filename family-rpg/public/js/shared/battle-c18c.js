// 第6部 第1章 第3幕の 中ボス「灯食い」・ボス「ほころび」の しかけ（土台は battle-c18.js。数は data/monsters-c18c.js の c18・文は docs/part6/serifu-c18c.txt の「戦いの言葉」）※ ネタバレ注意
//
// ・灯食い（kind 'hikui'）… しかけ「灯で、誘う」
//   1. ふだんは 高い 所（mode 'high'）。攻撃は 届くが、効きにくい（cf.high）
//   2. 命令「灯をかかげる」… 灯食いが その 人の 前へ 下りる（mode 'low'。cf.low 倍）。次に 灯食いが 動く 時、ふだんの 攻撃の あとで かかげた 人が 一口 かじられる（bite.k。身を 守って いれば bite.guard）→ また 高い 所へ
//   3. かじられた すぐ あと（prev）に、別の 人が かかげると 迷う（mode 'lost'。cf.lost 倍・灯食いは 1回 休み）。同じ 人が 続けると 灯を 食われる（ate … eat 回の 間 かかげられない）
//      だれも 代われない 時（1人・ほかの 人は 食われて いる）は、屋根の ふちの 灯に 少し 迷う（cf.soft 倍。弱い 版）
//   4. 灯食いが 動く 間に だれも かかげなければ prev は 消える ＝ 同じ 人でも また はじめから かかげられる（「一回、待とう」）
// ・ほころび（kind 'hokorobi'）… しかけ「押さえ続ける」
//   1. ほころびが 動く たびに、トワが ぬう。だれも 押さえて いない 時は ハルカが 押さえて いて 1つ。命令「押さえる」の 人は、手を 放すまで 押さえ続け、1つ → 2つ → 3つ と 速く なる。風（wind）も 強く なる
//      押さえて いる 間も、いやしの 技・道具・防御は できる（攻撃は できない）。「代わる」と 進みは 1つに もどる
//   2. ぬい目が ふえる ほど 攻撃が 効く（1つ cf.seam ずつ）。need こで 口が ふさがる（shut。cf.shut 倍。ほころびの 次の 番に 別の 所が 裂けて はじめから）
//   3. 決まった 番ごとに「息をすう」（前ぶれ）→「引き裂く」… 全員に ダメージ。だれかが 押さえて いれば ほどけない。いなければ rip.loss こ ほどける
//   4. 体力が 半分で トワの 針が 折れる（data/c18c-battle.js の BATTLE18C.needle）。戦いは 止まり、家族 みんなの ボタン「針を、渡す」（一番 早い 人。だれも 押さなければ ノクト）。そのあと ぬい目は 6つで 足りる
import { ABILITIES } from './data/abilities.js';
import { BATTLE18C } from './data/c18c-battle.js';
import { RAISE, LOST, HOLD, LETGO, GASP, RIP, TEAR } from './data/abilities-c18c.js';
import { early } from './battle-c18a.js';
import { base } from './battle-c14c.js';
import { raw, waiting } from './battle-c18b.js';
import { byN, freeAllies, healing, partsOf, people17 as people, post, selfFx } from './battle-c17-kit.js';

export { RAISE, HOLD, LETGO };
const ratio = (a) => a.hp / a.maxHp;
const byHp = (l) => [...l].sort((p, q) => ratio(q) - ratio(p));
const ownAct = (c, ev, st) => c?.id === st.body && !!ev.ability && !ABILITIES[ev.ability]?.effect.type.startsWith('c18'); // ボスの ふだんの 攻撃

// ═════════════ 灯食い ═════════════
const lamps = (b) => people(b).filter((a) => !b.c18.ate[a.id]); // 灯の ある 人
const others = (b, c) => lamps(b).filter((a) => a !== c && a.id !== c.id);
function raise(b, c, ev, st, cf) {
  selfFx(c, ev, 'ally');
  const g = st && b.get(st.body);
  if (!st || st.won || st.kind !== 'hikui' || st.ate[c.id] || st.mode !== 'high') { // えらんだ あとに、ほかの 人が かかげた
    ev.lines.push(`${c.name}は、灯に手をかけた。`, 'けれど、灯はもう、上がっている。');
    ev.atbAfter = 60;
    return;
  }
  ev.lines.push(`${c.name}は、灯を高くかかげた！`);
  st.raises++;
  const lost = (k, soft) => { Object.assign(st, { mode: 'lost', rest: 1, k, soft, lamp: null, prev: null }); g.atb = Math.min(g.atb, -cf.wait.lost); st[soft ? 'softs' : 'losts']++; ev.c18hLost = { id: g.id, by: c.id, soft }; };
  if (st.prev && st.prev !== c.id) {
    lost(cf.lost, 0);
    ev.lines.push('灯が、もう一つ。', '灯食いは、向きを失った！');
  } else if (st.prev && others(b, c).length) {
    Object.assign(st, { prev: null });
    st.ate[c.id] = cf.eat;
    st.eaten++;
    ev.lines.push(`${c.name}の灯が、食われた！`, '辺りが、少し暗くなった。');
    ev.c18hAte = { id: c.id };
  } else if (st.prev) {
    lost(cf.soft, 1);
    ev.lines.push('屋根のふちの灯が、ゆれた。', '灯食いは、少し迷った。');
  } else {
    Object.assign(st, { mode: 'low', lamp: c.id });
    g.atb = Math.min(g.atb, -cf.wait.low);
    ev.lines.push('灯食いが、灯へ下りて来た！');
    ev.c18hLow = { id: c.id };
  }
  ev.upd.push(c, g);
}
function lostTurn(b, c, ev, st) {
  selfFx(c, ev);
  ev.lines.push(`${c.name}が、迷っている。`);
  if (st) Object.assign(st, { rest: 0, mode: 'high', k: 1, soft: 0, prev: null });
  ev.upd.push(c);
}
export const HIKUI_KIT = {
  cmds: [RAISE],
  init: () => ({ mode: 'high', lamp: null, prev: null, ate: {}, rest: 0, k: 1, soft: 0, fast: 0, raises: 0, bites: 0, losts: 0, softs: 0, eaten: 0, acts18: 0 }),
  hello: () => ['灯食いが、高い所を回っている。'],
  tell: (b, st) => (st.mode === 'high' ? null : st.mode === 'low' ? 'low18' : 'lost18'),
  next: (b, st) => (st.rest ? LOST : null),
  block: (b, st, cmd, c) => (cmd.id !== RAISE ? null : st.ate[c?.id] ? '灯が、ない' : st.mode !== 'high' ? '灯はもう、上がっている' : null),
  fx: { c18hRaise: raise, c18hLost: lostTurn },
  hit: (b, st, cf) => (st.mode === 'high' ? cf.high : st.mode === 'low' ? cf.low : st.k),
  after: (b, c, ev, st, cf, g) => {
    const t = st.lamp && b.get(st.lamp);
    if (st.lamp && (!t?.alive || t.fled || t.status?.rift)) Object.assign(st, { lamp: null, mode: st.mode === 'low' ? 'high' : st.mode });
    if (!st.fast && ratio(g) <= 0.5) { st.fast = 1; post(ev).push('灯食いの羽に、町の灯が映る。', '回るのが、速くなった。'); ev.c18hFast = { id: g.id }; ev.upd?.push(g); }
    if (c?.id !== st.body) return;
    for (const id of Object.keys(st.ate)) if (--st.ate[id] <= 0) delete st.ate[id];
    if (!ownAct(c, ev, st)) return;
    st.acts18++;
    if (st.fast) ev.atbAfter = Math.max(ev.atbAfter || 0, cf.fast);
    if (st.mode === 'low' && st.lamp && t?.alive) {
      post(ev).push(t.defending ? `${t.name}は、灯を、腕で囲った！` : `灯食いは、${t.name}の灯をかじった！`);
      raw(b, g, t, byN(t.defending ? cf.bite.guard : cf.bite.k, cf.n), ev);
      ev.c18hBite = { id: t.id };
      ev.atbAfter = -cf.wait.bite; // 次の 人が かかげる 間
      st.bites++;
      Object.assign(st, { mode: 'high', lamp: null, prev: t.id });
      ev.upd?.push(t);
    } else st.prev = null;
    ev.upd?.push(g);
  },
  plan: (b, c, st, cf, decide) => {
    const cmd = early(b, c, decide, 0.55);
    // かかげると 灯食いが 止まる 間が できる → 代われる 時は すぐ。はじめの 1人は、だれかが 倒れそうなら いやしが 先
    if (st.mode === 'high') return HIKUI_KIT.needs(b, c, st, cf) && (st.prev || !(cmd && people(b).some((a) => ratio(a) < 0.3))) ? { type: 'ability', id: RAISE } : cmd;
    if (cmd) return cmd;
    return st.mode === 'low' && st.lamp === c.id && ratio(c) <= byN(cf.bite.k, cf.n) + 0.12 ? { type: 'defend' } : null;
  },
  needs: (b, c, st, cf) => {
    if (st.mode === 'low') return st.lamp === c.id && ratio(c) <= byN(cf.bite.k, cf.n) + 0.08 ? { type: 'defend' } : null;
    if (st.mode !== 'high' || waiting(b, RAISE) || st.ate[c.id]) return null;
    if (st.prev) return st.prev !== c.id || !others(b, c).length ? RAISE : null;
    return ratio(c) > byN(cf.bite.k, cf.n) + 0.15 ? RAISE : null;
  },
  clear: (b, st) => Object.assign(st, { lamp: null, prev: null, ate: {}, rest: 0, mode: 'high' }),
  down: () => ['羽の灯が、一つずつ、町へ、もどって行く……。'],
  // lamp18 いま かかげて いる 人・prev18 前に かじられた 人（続けると 食われる）・ate18 { id: のこりの 回 }・lost18 迷って いる（2 … 少しだけ）・dark18 だれも かかげて いない・open18 攻めどき
  pub: (b, st) => {
    const on = !st.won;
    return { lamp18: on ? st.lamp : null, prev18: on ? st.prev : null, ate18: on ? { ...st.ate } : {}, solo18: on && st.prev && !others(b, { id: st.prev }).length ? 1 : 0, lost18: on && st.mode === 'lost' ? 1 + st.soft : 0, fast18: st.fast, dark18: on && st.mode === 'high' ? 1 : 0, open18: on && st.mode === 'lost' ? 1 : 0 };
  },
};

// ═════════════ ほころび ═════════════
const N = BATTLE18C.needle;
const holder = (b, st) => { const t = st.hold && b.get(st.hold); return t?.alive && !t.fled && !t.status?.rift ? t : null; };
function hold(b, c, ev, st) {
  selfFx(c, ev, 'ally');
  if (!st || st.won || st.kind !== 'hokorobi') { ev.lines.push(`${c.name}は、帆のふちに手をかけた。`); return; }
  const t = holder(b, st);
  if (t?.id === c.id) { ev.lines.push(`${c.name}は、放さない。`); return; }
  ev.lines.push(t ? `${c.name}が、${t.name}と代わった！` : `${c.name}は、帆のふちをつかんだ！`);
  Object.assign(st, { hold: c.id, streak: 0 });
  st.holds++; if (t) st.swaps++;
  ev.c18rHold = { id: c.id, from: t?.id || null };
  ev.upd.push(c, b.get(st.body));
}
function letgo(b, c, ev, st) {
  selfFx(c, ev, 'ally');
  if (st?.hold === c.id) Object.assign(st, { hold: null, streak: 0 });
  ev.lines.push(`${c.name}は、手を放した。`, 'ハルカ「……いい。持ってる。」');
  ev.talk = false; // 1人の 番の 短い 一言。戦いは 止めない
  ev.c18rLet = { id: c.id };
  ev.upd.push(c, st && b.get(st.body));
}
function gasp(b, c, ev, st, cf) {
  selfFx(c, ev);
  if (!st || st.won) { ev.lines.push('布の下で、風が鳴った。'); return; }
  st.gasp = 1;
  ev.lines.push('裂け目が、大きく息をすった。', '（次の番、引き裂きに来る！）');
  if (!holder(b, st)) ev.lines.push('（だれも押さえないと、倒れるほど重い！）');
  ev.c18rGasp = { id: c.id, hold: st.hold };
  ev.warn = true;
  ev.atbAfter = -cf.wait.gasp;
  ev.upd.push(c);
}
function rip(b, c, ev, st, cf) {
  selfFx(c, ev);
  if (!st || st.won) { ev.lines.push('布の下で、風が鳴った。'); return; }
  const t = holder(b, st), ts = freeAllies(b);
  st.gasp = 0; st.acts = 0; st.rips++;
  ev.fx = { ...ev.fx, targets: ts.map((x) => x.id) };
  ev.lines.push('裂け目が、帆を引き裂きに来た！');
  if (t) { ev.lines.push(`${t.name}が、押さえこんだ！`, 'ぬい目は、ほどけない。'); st.saved++; }
  for (const x of ts) raw(b, c, x, byN(x.defending ? cf.rip.guard : cf.rip.k, cf.n) * (t ? cf.rip.held : 1), ev);
  const n = t ? 0 : Math.min(st.seams, byN(cf.rip.loss, cf.n));
  if (n) { st.seams -= n; ev.lines.push(`ぬい目が、${n}つ、ほどけた！`, 'トワ「ぬい直します。」'); }
  ev.talk = false;
  ev.c18rRip = { id: c.id, hold: t?.id || null, n };
  ev.upd.push(c, ...ts);
}
function tear(b, c, ev, st) {
  selfFx(c, ev);
  if (st) Object.assign(st, { shut: 0, seams: 0 });
  ev.lines.push('別の所が、裂けた。');
  ev.c18rTear = { id: c.id };
  ev.upd.push(c);
}
// ぬい目が 足りたら 口が ふさがる
function shut(b, g, ev, st, cf) {
  if (st.shut || st.seams < st.need) return;
  Object.assign(st, { seams: st.need, shut: 1, gasp: 0, acts: 0 });
  st.shuts++;
  ev.atbAfter = -cf.wait.shut; // 大きな 技の 間
  g.atb = Math.min(g.atb, -cf.wait.shut);
  post(ev).push('ぬい目が、そろった！', '裂け目は、声も出せない。');
  ev.c18rShut = { id: g.id };
}
function sew(b, g, ev, st, cf) {
  const t = holder(b, st), n = t ? Math.min(3, ++st.streak) : 1;
  if (t) {
    if (st.streak === 1) post(ev).push(`すき間風が、${t.name}を打った！`);
    raw(b, g, t, cf.wind[n - 1] * (t.defending ? 0.5 : 1), ev);
    ev.upd?.push(t);
  }
  const live = holder(b, st); // 風で 倒れたら、ハルカが 持つ
  if (t && !live) Object.assign(st, { hold: null, streak: 0 });
  st.seams = Math.min(st.need, st.seams + n);
  st.sewn += n;
  if (n === 1) post(ev).push('トワが、一針ぬった。');
  else post(ev).push(...(live ? [n > 2 ? `${t.name}は、放さない。` : `${t.name}は、足をふんばった。`] : []), `トワの手が、速い。ぬい目が、${n}つ進んだ！`);
  ev.c18rSew = { id: g.id, n, seams: st.seams };
  shut(b, g, ev, st, cf);
}
const strike = (cmd) => cmd?.type === 'attack' || cmd?.type === 'dual' || cmd?.type === 'mahouken' || (cmd?.type === 'ability' && ABILITIES[cmd.id] && /^(enem|group|randomEnemy)/.test(ABILITIES[cmd.id].target));
// 押さえて いる 人の 番（オート）: いやし → 身を 守る。倒れそうなら 手を 放す
function heldTurn(b, c, st, cf, decide) {
  const was = c.tactics;
  c.tactics = 'heal';
  try { const cmd = base(b, c, decide); if (healing(cmd) && !strike(cmd)) return cmd; } finally { c.tactics = was; }
  return !st.gasp && (ratio(c) < 0.3 || cf.n < 2) ? { type: 'ability', id: LETGO } : { type: 'defend' };
}
const canCare = (c) => c.abilities.some((id) => ABILITIES[id] && partsOf(ABILITIES[id].effect).some((p) => p.type === 'heal'));
// 押さえる 人（オート）: 元気で、いやしの 技の ある 人から
function keeper(b, st, cf, all) {
  if (cf.n < 2 && !st.gasp) return null; // 1人の 時は、引き裂く 前だけ 押さえる
  const l = people(b).filter((a) => (all || a.auto || !a.controller) && a.id !== st.hold && (ratio(a) > 0.6 || cf.n < 2));
  return l.sort((p, q) => (canCare(q) ? 0.3 : 0) + ratio(q) - (canCare(p) ? 0.3 : 0) - ratio(p))[0] || null;
}
function role(b, c, st, cf, all = false) {
  if (st.shut || waiting(b, HOLD)) return null;
  const t = holder(b, st);
  if (t && ratio(t) >= 0.32) return null;
  return keeper(b, st, cf, all) === c ? { type: 'ability', id: HOLD } : null;
}
export const HOKOROBI_KIT = {
  cmds: [HOLD, LETGO],
  init: () => ({ hold: null, streak: 0, seams: 0, need: BATTLE18C.seams, shut: 0, gasp: 0, acts: 0, needle: 0, holds: 0, swaps: 0, sewn: 0, shuts: 0, rips: 0, saved: 0 }),
  hello: () => ['裂け目が、大きく息をした。', 'トワが、ぬい始める！'],
  tell: (b, st) => (st.shut ? 'shut18' : st.gasp ? 'gasp18' : null),
  next: (b, st, cf, stuck) => {
    if (st.shut) return TEAR;
    if (st.gasp) return RIP;
    if (stuck) return null;
    if (st.acts >= cf.rip.every) return GASP;
    st.acts++;
    return null;
  },
  block: (b, st, cmd, c) => {
    const mine = !!c && st.hold === c.id;
    if (cmd.id === HOLD) return mine ? 'もう、押さえている' : null;
    if (cmd.id === LETGO) return mine ? null : '今は、押さえていない';
    return mine && strike(cmd) ? '両手が、ふさがっている' : null;
  },
  fx: { c18rHold: hold, c18rLet: letgo, c18rGasp: gasp, c18rRip: rip, c18rTear: tear },
  hit: (b, st, cf) => (st.shut ? cf.shut : 1 + st.seams * cf.seam),
  after: (b, c, ev, st, cf, g) => {
    if (st.hold && !holder(b, st)) Object.assign(st, { hold: null, streak: 0 });
    if (c?.id === st.body) {
      if (ev.ability !== TEAR && st.needle !== 1) sew(b, g, ev, st, cf);
      ev.upd?.push(g);
    }
    if (!st.needle && ratio(g) <= N.at) { st.needle = 1; b.hold18 = { step: 'open', left: N.open.reduce((s, x) => s + x.ms, 0), by: null }; ev.upd?.push(g); }
  },
  plan: (b, c, st, cf, decide) => {
    if (st.hold === c.id) return heldTurn(b, c, st, cf, decide);
    const cmd = early(b, c, decide, 0.6);
    return cmd || role(b, c, st, cf);
  },
  needs: (b, c, st, cf, decide) => {
    if (st.hold === c.id) return decide ? heldTurn(b, c, st, cf, decide) : { type: 'defend' };
    return role(b, c, st, cf, true);
  },
  clear: (b, st) => { Object.assign(st, { hold: null, streak: 0, shut: 0, gasp: 0 }); b.hold18 = null; },
  down: () => ['長い息が、一つ。', '裂け目が、閉じた。'],
  // seam18 ぬい目・need18 足りる 数・hold18 押さえて いる 人・streak18 続けた 回・gasp18 次に 引き裂く・shut18 口が ふさがった・broke18 針が 折れて いる・needle18 場面 { step: open・ask・give, by }
  pub: (b, st) => {
    const on = !st.won;
    return { seam18: st.seams, need18: st.need, hold18: on ? st.hold : null, streak18: on ? st.streak : 0, gasp18: on ? st.gasp : 0, shut18: on ? st.shut : 0, open18: on ? st.shut : 0, broke18: on && st.needle === 1 ? 1 : 0, needle18: on && b.hold18 ? { step: b.hold18.step, by: b.hold18.by } : null };
  },
};

// ───────────── 針の 場面（battle.js の tick の はじめ から。リアル時間。戦いは 止まる）─────────────
//   open（折れる 音・トワの 一言）→ ask（ボタン。N.wait まで）→ give（渡す）→ おわり
const manual = (b) => b.allies.some((a) => a.controller && !a.auto && !a.fled);
export function c18cHold(b, dt, pub, cf) {
  const h = b.hold18, st = b.c18;
  if (!h) return false;
  if (!st || st.won || b.pendingEnd) { b.hold18 = null; return false; }
  const g = b.get(st.body), show = (more = {}) => b.emit({ t: 'msg', lines: [], talk: false, upd: [pub(g)], c18rNeedle: { step: h.step, by: h.by }, ...more });
  if (!h.shown) { h.shown = 1; show(); }
  h.left -= dt;
  if (h.left > 0 && !(h.step === 'ask' && h.by)) return true;
  if (h.step === 'open') { st.seams = Math.max(0, st.seams - 1); Object.assign(h, { step: 'ask', left: manual(b) ? N.wait : 900 }); show(); return true; }
  if (h.step === 'ask') { Object.assign(h, { step: 'give', by: h.by || N.who, left: N.close.reduce((s, x) => s + x.ms, 0) }); show(); return true; }
  Object.assign(st, { needle: 2, need: N.need });
  st.seams = Math.min(st.seams, N.need);
  b.hold18 = null;
  const ev = { t: 'msg', lines: ['トワ「……続けます。」'], talk: false, upd: [], c18rNeedle: { step: 'end', by: h.by } };
  shut(b, g, ev, st, cf);
  delete ev.atbAfter;
  ev.lines.push(...(ev.postLines || []));
  delete ev.postLines;
  ev.upd = [pub(g)];
  b.emit(ev);
  return false;
}
// ボタンを 押した（battle.js の command の はじめ から。自分の 番で なくても・倒れて いても 押せる）
export function c18cNeedle(b, c, controller) {
  const h = b.hold18;
  if (!c || c.side !== 'ally' || !c.controller || c.controller !== controller) return { ok: false, reason: 'no' };
  if (h?.step === 'ask' && !h.by) h.by = c.name; // 少し おくれて 押した 人にも、ことわりの 知らせは 出さない
  return { ok: true };
}
export const KITS18C = { hikui: HIKUI_KIT, hokorobi: HOKOROBI_KIT };
