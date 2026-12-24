// 第141回: 「番が 来た」を なくさない（戦いの 画面）
//
// 番の しるし（ready・queued・合体技の よやく）は とどいた すぐに、行動（act）は 前の えんしゅつが おわって から 見せる。
// だから、番が 来る 前に 作られた 行動の 中み（upd の ready: false）が、番が 来た あとに 見せられる ことが ある。
// 前は それで コマンドの まどが 消えて、サーバーは 選ぶのを 待ち、画面は ゲージを 待つ ＝ ずっと 止まった。
//   → 番の ようすは「とどいた じゅん」で おぼえる（v.turns）。見せる 時の upd では 変えない
//
// v.turns: 仲間の id → {
//   ready・queued … サーバーの 今の ようす / readyN … さいごに「番が 来た」のは 何番めの できごとか / shownN … 画面に 見せた 中みは 何番めか
//   sentAt … コマンドを 送って 返事を 待って いる（0 は 待って いない。この 間は まどを 出しなおさない ＝ 2回 選べない）/ ask … 合体技の 返事を 待って いる
// }
const STUCK = new Set(['sleep', 'paralyze', 'prison', 'rift', 'okashi', 'nobose', 'kinoko']);
const SENT_MAX = 8000; // 送った コマンドの 返事が これより 長く 来ない（ミリびょう）

export function turnOf(v, id) {
  const m = v.turns || (v.turns = new Map());
  let t = m.get(id);
  if (!t) {
    const c = v.c.get(id);
    m.set(id, (t = { ready: !!c?.ready, queued: !!c?.queued, readyN: 0, shownN: 0, sentAt: 0, ask: false }));
  }
  return t;
}
const step = (v) => (v.evN = (v.evN || 0) + 1);

// 番が 来た
export function turnCame(v, id) {
  Object.assign(turnOf(v, id), { ready: true, queued: false, readyN: step(v), sentAt: 0, ask: false });
}
// 番を 使った（queued … じゅんばんに ならんだ・held … 合体技の よやくなど）
export function turnUsed(v, id, queued = false) {
  step(v);
  Object.assign(turnOf(v, id), { ready: false, queued, sentAt: 0, ask: false });
}
// 合体技に さそって、返事を 待って いる（番は 自分の まま）
export function turnAsk(v, id, on) {
  Object.assign(turnOf(v, id), { ask: on, sentAt: 0 });
}
export function turnSent(v, id, at = performance.now()) {
  turnOf(v, id).sentAt = at;
}
// ことわられた。まだ 自分の 番なら true
export function turnRejected(v, id) {
  const t = turnOf(v, id);
  t.sentAt = 0;
  return t.ready;
}

// 行動・文が とどいた（見せるのは あと）。身を 守る・ねむる など、しるしの ない 番の おわりも ここで わかる
export function actCame(v, ev) {
  ev.evN = step(v);
  for (const u of ev.upd || []) {
    if (!u?.id || u.ready === undefined || !v.c.has(u.id) || v.c.get(u.id).side === 'enemy') continue;
    const t = turnOf(v, u.id);
    t.ready = !!u.ready;
    t.queued = !!u.queued;
    if (!t.ready) Object.assign(t, { sentAt: 0, ask: false });
  }
}
// 見せる 時: 中みは u の とおり、番の ようすだけ 今の もの
export function showUpd(v, c, u, ev) {
  if (c.side === 'enemy' || !v.turns) return Object.assign(c, u, { ready: u.ready });
  const t = turnOf(v, c.id);
  t.shownN = ev.evN || step(v);
  Object.assign(c, u, { ready: t.ready, queued: t.queued });
  if (t.ready) c.atb = 100;
  return c;
}

// ねむり などで 選べないか（番が 来た ほうが 新しければ、もう さめて いる）
export function stuckNow(v, a) {
  const t = v.turns?.get(a?.id);
  if (t?.ready && t.readyN > t.shownN) return false;
  return (a?.status || []).some((x) => STUCK.has(x));
}

// 自分の 番なのに まどの ならび（readyQ）に いない 人を もどす。もどしたら true
export function recallTurns(v) {
  if (v.ended || v.endPending || !v.turns) return false;
  let add = false;
  for (const id of v.mine) {
    const c = v.c.get(id), t = v.turns.get(id);
    if (!c || !t?.ready || t.sentAt || t.ask || !c.alive || c.auto || c.waitDual || c.dualHold || v.cur === id || v.readyQ.includes(id) || stuckNow(v, c)) continue;
    c.ready = true;
    v.readyQ.push(id);
    add = true;
  }
  if (add && !v.cur) v.nextCommand();
  return add;
}

// 1つの 行動を 見せた あと: 選んで いる とちゅうで 倒れた・ねむった 人の まどを とじ、選べる ように なった 人の まどを 出す
export function afterShow(v) {
  const cur = v.cur && v.c.get(v.cur);
  if (cur && (!cur.alive || !cur.ready || stuckNow(v, cur))) v.dropReady(cur.id);
  else if (!v.cur && v.menu && !v.targeting) v.renderCmdIdle();
  recallTurns(v);
}

// 見張り（game.js の watchBattle）: ゲージは いっぱいなのに、番も コマンドの まども ない 人が いるか
export function turnLost(v, now = performance.now()) {
  if (v.ended || v.endPending || v.showing || v.queue?.length || v.menu || v.invite) return false;
  return v.mine.some((id) => {
    const c = v.c.get(id);
    if (!c || !c.alive || c.auto || c.fled || c.waitDual || c.dualHold || !(c.atb >= 100)) return false;
    const t = turnOf(v, id);
    return !t.queued && !t.ask && !(t.sentAt && now - t.sentAt < SENT_MAX) && !stuckNow(v, c);
  });
}
