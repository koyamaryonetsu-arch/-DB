// 謎解きの扉の「名探偵」★1: くじでは なく、1本の 物語（文は data/mystery-story1.js・画面は client/mystery-story-ui.js・土台は mystery.js）
//   地図は 歩かない。部屋の 絵を 押して 調べる → 話を 聞く → 答え合わせ（章1・章2）→ ひらめき → 推理ショー → 真相 → ボス → 終わりの 話
//   G（ふつうの データだけ。保存 しない）=
//     ph … 'scene' 話・'look' 調べる・'ask' 進んで よいか・'quiz' 答え合わせと 推理ショー・'bell' 全員で 解く ひらめき・'off' 画面を 閉じて いる（ボスから 後）
//     ch … 章 1〜3・4 推理ショー ／ box … { 箱: 文字 } 全員に 開いた 答え ／ all … 全員に 配った 札 ／ tab … 夜の 表が うまった ／ rep … 見直せる 場面
//     p … { 人: { room, seat, got 札, seen 調べた 所, box 自分の 答え, talk 聞いた 話題, shown 見せた 人 { 札: { 人: 章 } }, lies くずした うそ { 人: { 札: 章 } }, fl 解けた ひらめき, said, mood, stall, lv, glow, hint } }
//     scene { no, id, done } ／ ask { by, yes } ／ quiz { kind 'check'|'show', i, ans, tries, back } ／ t・late・left・why … 待つ 時計
//   自分が 見つけた 物は、その 人だけに 送る（M.send）。ほかの 人には「見つけた」と、今 いる 部屋の 名前まで
import { STORY1 } from '../data/mystery-story1.js';
import { MY_MODES } from './mystery.js';

const LATE = 30000; // 最後の 1人が、これだけ さわって いなければ 先へ（ほかの 全員が 終わってから 数える）。ページを 送って いる 間は 待つ
const TOP = 180000; // …それでも、ほかの 全員が 終わって これだけ たったら 先へ
const SHOW = 10000; // さわらない 時間が これを こえたら、残りの 秒を 出す（さわった 知らせは 5秒に 1回まで なので、読んで いる 間に ちらつかない）
const STILL = 60000; // 2人 以上が まだの 時: だれかが 終わって いて、のこりの 全員が これだけ さわって いなければ 先へ
export const HINT_AT = [60000, 120000, 180000, 240000]; // 進まない 時間 → 光る・1段目・2段目・3段目
const chapterOf = (T, ch) => T.chapters?.[ch] || { t: '推理ショー', goal: '' };
const REP = { intro: '昨日の夜', morning: '今朝' };
const arr = (x) => (x === undefined || x === null ? [] : Array.isArray(x) ? x : [x]);
const has = (o, k) => Object.prototype.hasOwnProperty.call(o || {}, k); // 画面から 来た 名前で 表を 引く 時は、かならず これで 確かめる
const S = (G) => STORIES[G.story];
export const STORIES = {};

// ───── 文の データから 分かる 事（1回だけ 数える）─────
function indexOf(T) {
  const at = {}, spot = {}, put = (c, w) => { if (c) (at[c] ||= []).push(w); };
  for (const [room, R] of Object.entries(T.rooms)) for (const s of R.spots) { spot[`${room}/${s.id}`] = s; put(s.card, { room, spot: s.id }); for (const q of s.parts || []) put(q.card, { room, spot: s.id, part: q.id }); }
  for (const [who, K] of Object.entries(T.talk)) {
    for (const t of K.topics) for (const c of arr(t.give)) put(c, { who, topic: t.id });
    for (const [card, r] of Object.entries(K.show)) for (const c of arr(r.give)) put(c, { who, card });
  }
  return { at, spot };
}
export function addStory(star, T) { STORIES[T.id] = T; if (!T.ix) Object.defineProperty(T, 'ix', { value: indexOf(T), enumerable: false }); MY_MODES[`case${star}`] = modeFor(T); }

// ───── 人ごとの 状態 ─────
function me(G, id) {
  if (G.p[id]) return G.p[id];
  const T = S(G), seat = Object.keys(G.p).length;
  return (G.p[id] = { room: startRoom(T, chNow(G), seat), seat, got: [], seen: {}, box: {}, talk: {}, shown: {}, lies: {}, fl: {}, said: {}, mood: {}, stall: 0, lv: 0, glow: 0, hint: null, fresh: [] });
}
const startRoom = (T, ch, seat) => { const l = T.starts?.[ch] || T.starts?.[1] || [Object.keys(T.rooms)[0]]; return l[seat % l.length]; };
const chNow = (G) => Math.min(3, G.ch);
const roomOpen = (G, r) => has(S(G).rooms, r) && (S(G).rooms[r].open || 1) <= chNow(G);
function peopleIn(G, r) { const l = S(G).rooms[r].people || {}; for (let c = chNow(G); c > 0; c--) if (l[c]) return l[c]; return []; }
const roomOfMan = (G, who) => Object.keys(S(G).rooms).find((r) => roomOpen(G, r) && peopleIn(G, r).includes(who)) || '';
const owns = (G, id, c) => me(G, id).got.includes(c);
// 話 … 1章だけの 一式（ch1）が あれば それ。見せた 時の 返事 … same（ほかの 札と 同じ）・ch2／ch3（その 章だけの 返事）
const talkOf = (T, who, ch) => (ch === 1 && T.talk[who].ch1) || T.talk[who];
function replyOf(T, who, c, ch) { const l = talkOf(T, who, ch).show; let r = has(l, c) ? l[c] : null; if (r?.same) r = l[r.same]; return (ch > 1 && r?.[`ch${ch}`]) || r; }
// 見せた 事が あるか（n … { shown: [人, 札], from: その 章から } か { card }）
const showed = (G, id, who, c) => me(G, id).shown[c]?.[who] || 0;
const meets = (G, id, n) => !n || (n.shown ? showed(G, id, ...n.shown) >= (n.from || 1) : arr(n.card).every((x) => owns(G, id, x)));
const boxOf = (G, id, q) => G.box[q] ?? me(G, id).box[q];
// 「何が 言える？」に まだ 答えて いない 問い（箱が もう うまって いれば 聞かない）
function askOf(G, id, c) {
  if (!owns(G, id, c)) return null;
  return arr(S(G).cards[c].ask).find((a) => boxOf(G, id, a.q) === undefined && arr(a.need).every((x) => owns(G, id, x))) || null;
}
const broke = (G, id, who) => Object.keys(me(G, id).lies[who] || {}).length > 0;
function progress(P) { P.stall = 0; P.lv = 0; P.glow = 0; P.hint = null; }
function give(G, id, cards) {
  const P = me(G, id), l = cards.filter((c) => S(G).cards[c] && !P.got.includes(c));
  if (l.length) { P.got.push(...l); P.fresh = l; progress(P); }
  return l;
}
function giveAll(M, cards) { const G = M.G; for (const c of cards) if (!G.all.includes(c)) G.all.push(c); const r = {}; for (const id of Object.keys(G.p)) r[id] = give(G, id, cards); return r; }

// ───── 画面へ 送る 状態 ─────
// 札の 決まった 並び: 部屋の 順（書斎 → … → 裏口）→ 部屋に 無い 物。推理ショーで、見つけた 順から 答えが 分からない ように
const orderOf = (T, c) => { const l = [...Object.values(T.rooms).flatMap((R) => R.spots.flatMap(cardsAt)), ...Object.keys(T.cards)]; return l.indexOf(c); };
const cardView = (G, id, c) => {
  const P = me(G, id), C = S(G).cards[c], a = askOf(G, id, c);
  return {
    id: c, t: C.t, art: C.art || c, by: C.by || null, q: arr(C.q), pages: C.pages || [], chat: C.chat || '', new: P.fresh.includes(c) ? 1 : 0, no: orderOf(S(G), c),
    ...(C.act ? { act: arr(C.act) } : {}), ...(C.hold ? { hold: 1 } : {}),
    shown: Object.keys(P.shown[c] || {}).filter((who) => replyOf(S(G), who, c, P.shown[c][who]) === replyOf(S(G), who, c, chNow(G)) && !unready(G, id, who, c)), // 章が かわって 返事が 新しく なれば、また 見せて いない 事に
    ...(a ? { need: { text: a.text, ...(a.fit || C.fit ? { fit: 1 } : {}), opts: a.opts.map((o) => (o.s ? { t: o.t, s: o.s } : o.t)) } } : {}),
  };
};
const unready = (G, id, who, c) => { const n = replyOf(S(G), who, c, chNow(G))?.need; return n && !meets(G, id, n) ? n : null; };
const topicsOf = (G, who) => (talkOf(S(G), who, chNow(G)).topics || []).filter((t) => (t.from || 1) <= chNow(G));
const cardsAt = (s) => (s.parts ? s.parts.map((q) => q.card) : arr(s.card));
const spotDone = (G, id, room, s) => (cardsAt(s).length ? cardsAt(s).every((c) => owns(G, id, c)) : !!me(G, id).seen[`${room}/${s.id}`]);
const locked = (G, id, c) => { const n = S(G).cards[c].need; return n && !owns(G, id, c) && !meets(G, id, n) ? n : null; };
const leftIn = (G, id, room) => S(G).rooms[room].spots.reduce((n, s) => n + cardsAt(s).filter((c) => !owns(G, id, c) && !locked(G, id, c)).length, 0);
const liesOf = (G, id, who) => Object.entries(me(G, id).lies[who] || {}).map(([c, ch]) => replyOf(S(G), who, c, ch).breaks);
function boardOf(G, id) {
  const T = S(G), P = me(G, id), goal = goals(G);
  return {
    qs: T.qs.map((q) => { const a = boxOf(G, id, q.id), tmp = a === undefined && q.tmp && G.tmp; return { id: q.id, label: q.label, a: a ?? (tmp ? q.tmp : ''), tmp: tmp ? 1 : 0, on: a === undefined && goal.includes(`q:${q.id}`) ? 1 : 0 }; }),
    ties: Object.keys(T.talk).map((who) => {
      const p = T.people[who], b = liesOf(G, id, who); let t = P.talk[who]?.he || G.tab ? [p.tie || '', p.tieTone || 'none'] : ['', 'none'];
      if (G.tab && T.checkTies?.[who]) t = T.checkTies[who];
      for (const x of b) if (x.tie) t = [x.tie, x.tone || p.tieTone || 'none'];
      for (const f of Object.keys(P.fl)) if (T.flash[f].ties?.[who]) t = T.flash[f].ties[who];
      return { who, t: t[0], tone: t[1], lie: new Set(b.map((x) => x.word)).size };
    }),
    cols: T.cols,
    rows: Object.keys(T.rows).map((who) => {
      const lie = {}; for (const b of liesOf(G, id, who)) if (b.row) lie[b.row[0]] = b.row[1];
      return { who, cells: T.cols.map((_, i) => { const f = G.tab ? T.table?.[who]?.[i] : null; if (f && f[1] === 'ok') return { t: f[0], k: 'ok' }; if (has(lie, i)) return { t: lie[i], k: 'lie' }; if (f) return { t: f[0], k: f[0] ? f[1] : '' }; const t = P.talk[who]?.night ? T.rows[who][i] : ''; return { t: t || '', k: t ? 'say' : '' }; }) };
    }),
  };
}
const isBell = (G, f) => G.ph === 'bell' && f === G.bell;
const flashOn = (G, id, f) => { const F = S(G).flash[f]; return isBell(G, f) || !!me(G, id).fl[f] || (f !== bellOf(S(G)) && chNow(G) >= (F.ch || 3) && G.ch < 4 && F.pair.some((q) => q.some((c) => owns(G, id, c)))); };
const bellOf = (T) => Object.keys(T.flash).find((f) => T.flash[f].all) || ''; // 全員が その場で 解く ひらめき
function quizView(M, id) {
  const G = M.G, Q = G.quiz; if (G.ph !== 'quiz') return null;
  const T = S(G), show = Q.kind === 'show', l = show ? T.show : T.checks[G.ch], todo = show ? null : G.quiz.todo[id] || [], a = Q.ans[id], n = show ? 0 : Math.min(todo.length - 1, Object.keys(a || {}).length), i = show ? Q.i : todo[Math.max(0, n)] ?? l.length - 1, q = l[i], pick = q.pick || null;
  const end = quizDone(G, id), last = show ? a?.v : a?.[i];
  return {
    show: show ? 1 : 0, i, n: l.length, q: q.q || '', ...(q.id ? { id: q.id } : {}), ...(q.who ? { about: q.who } : {}), ...(q.quiet ? { quiet: 1 } : {}), text: q.text, pick, mine: last ?? null, done: end ? 1 : 0, tries: Q.tries, back: Q.back ? says(Q.back) : [],
    opts: pick === 'card' ? [] : q.opts.filter((o) => !pick || o.who).map((o) => (pick ? { id: o.who, t: T.people[o.who].name } : o.t)),
    names: crewOf(M, quizDone).map((x) => ({ n: M.name(x), ok: quizDone(G, x) ? 1 : 0 })), left: secs(G),
  };
}
const secs = (G) => (G.left === null || G.left === undefined ? null : Math.max(0, Math.ceil(G.left / 1000)));
function waitView(M, id) {
  const G = M.G, f = DONE[G.ph]; if (!f || G.ph === 'ask' || !f(G, id)) return null;
  const ids = crewOf(M, f); return { n: ids.filter((x) => f(G, x)).length, of: ids.length, left: secs(G) };
}
export function stateOf(M, id) {
  const G = M.G, T = S(G), P = me(G, id); if (G.ph === 'off') return null;
  const other = (r) => M.sess().filter((s) => !s.away && s.charId !== id && me(G, s.charId).room === r).map((s) => M.name(s.charId)), R = T.rooms[P.room];
  return {
    star: M.star, name: T.name, ch: G.ch, chn: chapterOf(T, G.ch).t, goal: chapterOf(T, G.ch).goal || '', room: P.room,
    who: Object.fromEntries(Object.entries(T.people).map(([k, p]) => [k, { name: p.name, job: p.job }])), victim: T.victim, // 名前（話の 場面・ボードで 使う）
    rooms: Object.keys(T.rooms).filter((r) => roomOpen(G, r)).map((r) => ({ id: r, name: T.rooms[r].name, left: leftIn(G, id, r), who: other(r) })),
    spots: R.spots.map((s) => ({ id: s.id, name: s.name, clue: cardsAt(s).length ? 1 : 0, seen: spotDone(G, id, P.room, s) ? 1 : 0, ...(s.parts ? { parts: s.parts.map((q) => ({ id: q.id, name: q.name, seen: owns(G, id, q.card) ? 1 : 0 })) } : {}) })),
    people: peopleIn(G, P.room).map((who) => { const p = T.people[who], l = topicsOf(G, who); return { id: who, name: p.name, job: p.job, mood: P.mood[who] || 'norm', left: l.filter((t) => !P.talk[who]?.[t.id]).length, hello: talkOf(T, who, chNow(G)).hello, topics: l.map((t) => ({ id: t.id, label: t.label, seen: P.talk[who]?.[t.id] ? 1 : 0 })) }; }),
    scene: G.ph === 'scene' ? { no: G.scene.no, id: G.scene.id, steps: stepsFor(G, id, G.scene.id, G.scene.solo), done: G.scene.done[id] ? 1 : 0 } : null,
    wait: waitView(M, id), ask: G.ph === 'ask' ? { by: M.name(G.ask.by), mine: G.ask.yes[id] ? 1 : 0, left: secs(G) } : null,
    board: boardOf(G, id), papers: Object.fromEntries(Object.entries(T.people).map(([who, p]) => [who, { line: p.line, said: P.said[who] || [] }])),
    cards: P.got.map((c) => cardView(G, id, c)),
    flash: Object.keys(T.flash).filter((f) => flashOn(G, id, f)).map((f) => { const F = T.flash[f], done = !!P.fl[f]; return { id: f, q: F.q, ready: F.pair.some((q) => q.every((c) => owns(G, id, c))) ? 1 : 0, done: done ? 1 : 0, lines: done ? F.lines : [], ...(done && F.t ? { t: F.t } : {}), ...(done && F.pic ? { pic: F.pic } : {}), ...(F.big ? { big: 1 } : {}), ...(isBell(G, f) ? { force: 1 } : {}) }; }),
    quiz: quizView(M, id), hint: P.hint, glow: P.glow && ['look', 'bell'].includes(G.ph) ? glowOf(G, id) : null,
    next: G.ph === 'look' ? { t: G.ch < 3 ? '答え合わせへ' : 'ベルを鳴らす', lack: lackOf(G, id) } : null,
    rep: G.rep.map((x) => ({ id: x, name: REP[x] })),
  };
}
const sent = (M) => { if (!M.st.sy) Object.defineProperty(M.st, 'sy', { value: new Map(), enumerable: false }); return M.st.sy; };
// 前と 同じなら 送らない
//   left（待つ 秒）は 画面が 自分で 数える。1秒ごとに 全部を 送らない
const still = (G, x) => x && { ...x, left: G.why }; // why … 1 さわって いない・2 上限。かわった 時は 送る
function push(M, id, force = false) { const s = stateOf(M, id), k = JSON.stringify(s && { ...s, wait: still(M.G, s.wait), ask: still(M.G, s.ask), quiz: still(M.G, s.quiz) }); if (!force && sent(M).get(id) === k) return; sent(M).set(id, k); M.send(id, { k: 'sy', s }); }
function pushAll(M) { for (const s of M.sess()) if (s.away) sent(M).delete(s.charId); else push(M, s.charId); } // 切れて いる 人には 届かない → もどった 時に かならず 送る
const ev = (M, id, e, o = {}) => M.send(id, { k: 'ev', e, ...o }); // 文字は tx（t は 送り物の 種類の 名前）
const news = (M, t, but = null) => { for (const s of M.sess()) if (s.charId !== but) ev(M, s.charId, 'news', { tx: t }); };
const says = (l) => (l || []).flatMap((x) => (typeof x === 'string' ? [x] : x[0] === 'say' ? [[x[1], x[2], ...(x[3] ? [x[3]] : [])]] : [])); // 段 → 文

// ───── 話の 場面（1人 1人が 自分の 速さで）─────
const sceneOf = (T, id) => (id.startsWith('flash:') ? T.flash[id.slice(6)]?.scene : T.scenes[id]) || [];
function stepsFor(G, id, scene, solo) {
  const T = S(G), n = T.seats?.length || 0;
  return sceneOf(T, scene).map((x) => (x[0] === 'seat' ? ['seat', solo ? T.seats.map((q) => q.text) : n ? [T.seats[me(G, id).seat % n].text] : []] : x));
}
const reset = (G) => Object.assign(G, { t: 0, late: 0, left: null, why: 0 });
function scenes(M, l, then) {
  const G = M.G, T = S(G), id = l[0]; if (!id) { AFTER[then](M); return; }
  if (!sceneOf(T, id).length) { scenes(M, l.slice(1), then); return; }
  reset(G); G.ph = 'scene'; G.scene = { no: (G.no += 1), id, rest: l.slice(1), then, done: {}, solo: M.ids().length < 2 };
  if (REP[id] && !G.rep.includes(id)) G.rep.push(id);
  if (sceneOf(T, id).some((x) => x[0] === 'seat')) for (const s of M.sess()) { // 自分の 席から 見えた 物は、その 人の 紙にも 残る
    const P = me(G, s.charId), l2 = T.seats.filter((q, i) => G.scene.solo || i === P.seat % T.seats.length);
    give(G, s.charId, l2.map((q) => q.card).filter(Boolean)); for (const q of l2) if (q.who) note(P, q.who, [q.text]);
  }
}
function chapter(M, ch) {
  const G = M.G, T = S(G); G.ch = ch; G.ph = 'look'; reset(G);
  for (const P of Object.values(G.p)) { progress(P); P.fresh = []; if (ch > 1 && T.starts?.[ch]) P.room = startRoom(T, ch, P.seat); }
  pushAll(M); for (const s of M.sess()) ev(M, s.charId, 'ch', { ch, tx: chapterOf(T, ch).t, goal: chapterOf(T, ch).goal || '' });
}
const AFTER = {
  look1: (M) => chapter(M, 1), look2: (M) => chapter(M, 2), look3: (M) => chapter(M, 3),
  // 節目「だれも、いなくなった」の 後: 鐘の ひらめきを、全員が その場で
  bell(M) {
    const G = M.G, T = S(G), f = bellOf(T); if (!f) { chapter(M, 3); return; }
    giveAll(M, T.flash[f].pair[0]); reset(G); G.ph = 'bell'; G.bell = f; for (const P of Object.values(G.p)) progress(P);
  },
  show(M) { const G = M.G; reset(G); G.ph = 'quiz'; G.quiz = { kind: 'show', i: 0, ans: {}, no: 0, tries: 0, back: null }; },
  boss(M) { const G = M.G; G.ph = 'off'; pushAll(M); M.boss({ strong: !!G.strong }); },
  end(M) { const G = M.G, f = M.st.fin; G.ph = 'off'; pushAll(M); M.st.fin = null; f?.(); },
};

// ───── 待つ（だれか 1人が 放って おいても、止めない）─────
const quizDone = (G, id) => { const Q = G.quiz, a = Q.ans[id]; if (Q.kind === 'show') return !!a; const l = Q.todo[id]; return !!l && l.every((i) => has(a, i)); };
const DONE = { scene: (G, id) => !!G.scene.done[id], ask: (G, id) => !!G.ask.yes[id], quiz: quizDone, bell: (G, id) => !!me(G, id).fl[G.bell] };
//   抜けた 人・長く さわって いない 人は 数えない（M.ids）。もう 終わって、だまって 待って いる 人は、さわって いなくても 数える
function crewOf(M, f) { const l = M.ids(); for (const s of M.sess()) if (!s.away && !l.includes(s.charId) && f(M.G, s.charId)) l.push(s.charId); return l; }
function settled(M, dt) {
  const G = M.G, f = DONE[G.ph], ids = crewOf(M, f), rest = ids.filter((id) => !f(G, id)); if (!ids.length) return false;
  G.t += dt; G.left = null; G.why = 0;
  if (!rest.length) return true;
  if (rest.length === ids.length) { G.late = 0; return false; }
  if (rest.length === 1) {
    G.late += dt; const calm = Math.min(M.calm(rest[0]), G.late), top = TOP - G.late;
    if (calm >= SHOW && LATE - calm <= top) { G.left = LATE - calm; G.why = 1; } else if (top <= LATE) { G.left = top; G.why = 2; }
    return calm >= LATE || top <= 0;
  }
  G.late = 0; return rest.every((id) => Math.min(M.calm(id), G.t) >= STILL);
}
function go(M) {
  const G = M.G, cut = M.sess().filter((s) => !s.away && !DONE[G.ph](G, s.charId)).map((s) => s.charId);
  if (G.ph === 'scene') { const q = G.scene; scenes(M, q.rest, q.then); } else if (G.ph === 'ask') begin(M); else if (G.ph === 'bell') endBell(M); else if (G.quiz.kind === 'check') openCheck(M); else decide(M);
  for (const id of cut) ev(M, id, 'news', { tx: 'みんなが待っていたので、先へ進んだ' });
  pushAll(M);
}

// ───── 答え合わせ（章1・章2）─────
function begin(M) {
  const G = M.G, T = S(G); M.wake?.(); reset(G);
  if (G.ch >= 3) {
    G.ch = 4; giveAll(M, T.bell?.give || []);
    scenes(M, ['show'], 'show'); return;
  }
  G.ph = 'quiz'; G.quiz = { kind: 'check', ans: {}, todo: {}, tries: 0, back: null };
  for (const id of Object.keys(G.p)) todoFor(G, id);
}
// 自分の ボードに もう 正しい 答えが 入って いる 問いは、聞かない
const todoFor = (G, id) => { G.quiz.ans[id] ||= {}; G.quiz.todo[id] ||= S(G).checks[G.ch].map((q, i) => (q.q && boxOf(G, id, q.q) !== undefined ? -1 : i)).filter((i) => i >= 0); };
const okText = (q) => q.a || (q.opts || []).find((x) => x.ok)?.t || '';
function openCheck(M) {
  const G = M.G, T = S(G), l = T.checks[G.ch], Q = G.quiz, ids = M.sess().map((s) => s.charId), right = (id, i) => (Q.todo[id] && !Q.todo[id].includes(i) ? 1 : l[i].opts[Q.ans[id]?.[i]]?.ok ? 1 : 0);
  const hits = l.map((_, i) => ids.filter((id) => right(id, i))), mine = ids.map((id) => [id, l.map((_, i) => right(id, i))]);
  l.forEach((q) => { if (q.q) G.box[q.q] = okText(q); });
  if (G.ch === 1) G.tmp = 1; else G.tab = 1;
  const got = giveAll(M, l.flatMap((q) => q.give || [])), was = G.ch;
  if (was === 1) scenes(M, ['after1'], 'look2'); else scenes(M, ['none'], 'bell');
  pushAll(M);
  for (const [id, my] of mine) l.forEach((q, i) => ev(M, id, 'reveal', { i, n: l.length, q: q.text, tx: okText(q), ok: hits[i].length ? 1 : 0, mine: my[i], hit: hits[i].map((x) => M.name(x)), lines: says(q.lines), ...(i === l.length - 1 && got[id]?.length ? { cards: got[id].map((c) => cardView(G, id, c)) } : {}) }));
}
function endBell(M) {
  const G = M.G, F = S(G).flash[G.bell], late = M.sess().map((s) => s.charId).filter((id) => !me(G, id).fl[G.bell]);
  for (const id of Object.keys(G.p)) G.p[id].fl[G.bell] = 1;
  Object.assign(G.box, F.sets); scenes(M, [`flash:${G.bell}`], 'look3'); pushAll(M);
  for (const id of late) ev(M, id, 'flash', flashEv(F, G.bell));
}
const flashEv = (F, id) => ({ id, ok: 1, q: F.q, lines: F.lines, ...(F.t ? { name: F.t } : {}), ...(F.pic ? { pic: F.pic } : {}), ...(F.big ? { big: 1 } : {}), ...(F.sets ? { sets: F.sets } : {}) });

// ───── 推理ショー（全員が 同時に 答えて、多い 答えに 決まる）─────
//   答え v → { k: 数える ための 印, ok, no: 外れた 時の 段, t: 答えの 文字 }
function judge(T, q, v) {
  if (q.pick === 'both') { const o = q.opts.find((x) => x.who === v[0]), good = !!o.ok && q.ok.includes(v[1]); return { k: `${v[0]}${o.ok ? (good ? '+' : '-') : ''}`, ok: good, no: good ? [] : o.ok ? q.bad || o.no || [] : o.no || [] }; }
  if (q.pick === 'card') { const good = q.ok.includes(v), o = q.opts.find((x) => x.card === v) || q.opts.find((x) => !x.card && !x.ok); return { k: good ? '+' : v, ok: good, no: good ? [] : o?.no || [] }; }
  return { k: String(v), ok: !!q.opts[v].ok, no: q.opts[v].no || [] };
}
const showText = (T, q) => q.t || (q.pick === 'both' ? T.people[q.opts.find((o) => o.ok).who].name : q.pick === 'card' ? T.cards[q.ok[0]].t : okText(q));
export function countVotes(l) { // l … [{ k, ok, no, at }]。多い 答え。同じ 数なら 正しい 方、無ければ 先に 出た 方
  const n = {}; for (const x of l) (n[x.k] ||= { n: 0, at: Infinity, x }).n++; for (const x of l) if (x.at < n[x.k].at) n[x.k].at = x.at;
  return Object.values(n).sort((a, b) => b.n - a.n || (b.x.ok ? 1 : 0) - (a.x.ok ? 1 : 0) || a.at - b.at)[0]?.x || null;
}
function decide(M) {
  const G = M.G, T = S(G), Q = G.quiz, q = T.show[Q.i], on = M.sess().filter((s) => !s.away).map((s) => s.charId), all = Object.keys(Q.ans), ids = all.filter((id) => on.includes(id)), l = (ids.length ? ids : all).map((id) => ({ id, at: Q.ans[id].no, ...judge(T, q, Q.ans[id].v) })), r = countVotes(l); if (!r) return;
  if (!r.ok && Q.tries < 1) { Object.assign(Q, { tries: Q.tries + 1, back: r.no, ans: {} }); reset(G); M.sfx('cancel'); return; }
  if (!r.ok && q.hard) G.strong = 1; // 問3「だれ」を 2回 外した
  if (q.sets) Object.assign(G.box, q.sets); else if (q.q && G.box[q.q] === undefined) G.box[q.q] = showText(T, q);
  const i = Q.i, hit = l.filter((x) => x.ok).map((x) => x.id), lines = says([...(r.ok ? [] : [...r.no, ...(T.showPass || [])]), ...(q.yes || [])]);
  if (i + 1 < T.show.length) { Object.assign(Q, { i: i + 1, ans: {}, tries: 0, back: null }); reset(G); } else scenes(M, ['truth'], 'boss');
  pushAll(M);
  for (const s of M.sess()) ev(M, s.charId, 'reveal', { show: 1, i, n: T.show.length, q: q.text, tx: showText(T, q), ok: r.ok ? 1 : 0, mine: hit.includes(s.charId) ? 1 : 0, hit: hit.map((x) => M.name(x)), lines });
}
const validAns = (G, id, q, v) => (q.pick === 'both' ? Array.isArray(v) && q.opts.some((o) => o.who === v[0]) && owns(G, id, v[1]) : q.pick === 'card' ? typeof v === 'string' && owns(G, id, v) : Number.isInteger(v) && !!q.opts[v]);
function answer(M, id, v) {
  const G = M.G, Q = G.quiz, T = S(G); if (quizDone(G, id)) return;
  if (Q.kind === 'show') { const q = T.show[Q.i]; if (!validAns(G, id, q, v)) return; Q.ans[id] = { v: Array.isArray(v) ? [v[0], v[1]] : v, no: (Q.no += 1) }; return; }
  todoFor(G, id); const i = Q.todo[id].find((x) => !has(Q.ans[id], x)); if (i === undefined || !validAns(G, id, T.checks[G.ch][i], v)) return;
  Q.ans[id][i] = v;
}

// ───── ヒント（つまって いる 所を さがす）─────
//   goals … この 章で する 事の 印: 'q:箱'・'card:札'・'lie:人'・'talk:人:話題'・'flash:id'・'next'（答え合わせへ・ベル）
function goals(G) {
  const T = S(G), ch = chNow(G), bell = `flash:${bellOf(T)}`;
  return G.ph === 'bell' ? [`flash:${G.bell}`] : [...new Set([...T.hints.filter((h) => h.ch === ch && h.need !== bell).map((h) => h.need), ...(ch === 1 ? T.checks[1].filter((q) => q.q).map((q) => `q:${q.q}`) : ch === 3 ? (T.bell?.need || []).map((f) => `flash:${f}`) : [])])];
}
function met(G, id, g) {
  const [k, x, y] = g.split(':'), P = me(G, id);
  return k === 'q' ? boxOf(G, id, x) !== undefined : k === 'card' ? owns(G, id, x) : k === 'lie' ? broke(G, id, x) : k === 'talk' ? !!P.talk[x]?.[y] : k === 'flash' ? !!P.fl[x] : k !== 'next';
}
// 答え合わせ・ベルに まだ 足りない 物の 数（押す 事は いつでも 出来る）
const lackOf = (G, id) => goals(G).filter((g) => (chNow(G) < 3 ? g !== 'next' : g.startsWith('flash:')) && !met(G, id, g)).length;
// その 札を 手に 入れる 次の 一手
function way(G, id, c, deep = 0) {
  const T = S(G); if (deep > 8 || !T.cards[c]) return null;
  const n = locked(G, id, c); if (n) return n.shown ? wayShow(G, id, ...n.shown, deep + 1) : way(G, id, arr(n.card).find((x) => !owns(G, id, x)), deep + 1);
  for (const w of T.ix.at[c] || []) {
    if (w.room) { if (roomOpen(G, w.room)) return w; continue; }
    const r = roomOfMan(G, w.who); if (!r) continue;
    if (w.topic) { if (topicsOf(G, w.who).some((t) => t.id === w.topic)) return { room: r, who: w.who, topic: w.topic }; continue; }
    if (!arr(replyOf(T, w.who, w.card, chNow(G))?.give).includes(c)) continue; // この 章では、まだ 話して くれない
    const q = wayShow(G, id, w.who, w.card, deep + 1); if (q) return q;
  }
  return null;
}
function wayShow(G, id, who, c, deep = 0) { // その 人に、その 札を 見せる
  const r = roomOfMan(G, who); if (!r || deep > 8) return null; if (!owns(G, id, c)) return way(G, id, c, deep + 1);
  const n = unready(G, id, who, c); return n?.shown ? wayShow(G, id, ...n.shown, deep + 1) : { room: r, who, card: c };
}
const wayAll = (G, id, l) => { const x = l.find((c) => !owns(G, id, c)); return x ? way(G, id, x) : null; };
function wayTo(G, id, g) {
  const T = S(G), [k, x, y] = g.split(':');
  if (k === 'next') return { next: 1 };
  if (k === 'card') return way(G, id, x);
  if (k === 'talk') { const r = roomOfMan(G, x); return r && topicsOf(G, x).some((t) => t.id === y) ? { room: r, who: x, topic: y } : null; }
  if (k === 'q') { const l = Object.keys(T.cards).filter((c) => arr(T.cards[c].ask).some((a) => a.q === x)); for (const c of l) if (askOf(G, id, c)) return { need: c }; for (const c of l) { const a = arr(T.cards[c].ask).find((y) => y.q === x), w = wayAll(G, id, [...arr(a.need), c]); if (w) return w; } return null; }
  if (k === 'lie') { const l = Object.keys(T.talk[x].show).filter((c) => replyOf(T, x, c, chNow(G))?.breaks).sort((a, b) => owns(G, id, b) - owns(G, id, a)); for (const c of l) { const w = wayShow(G, id, x, c); if (w) return w; } return null; }
  if (k === 'flash') { const F = T.flash[x]; if (F.pair.some((q) => q.every((c) => owns(G, id, c)))) return { flash: x }; for (const q of F.pair) { const w = wayAll(G, id, q); if (w) return w; } }
  return null;
}
const nowGoal = (G, id) => goals(G).find((g) => !met(G, id, g) && wayTo(G, id, g));
export const glowOf = (G, id) => wayTo(G, id, nowGoal(G, id) || 'next');
function hintText(G, id, lv) {
  const T = S(G), g = nowGoal(G, id), h = g && T.hints.find((x) => x.need === g && (x.ch === chNow(G) || G.ph === 'bell')); if (h?.l?.[lv - 1]) return h.l[lv - 1];
  if (!g || g === 'next') return G.ch < 3 ? 'もう十分に分かった。「答え合わせへ」進もう。' : 'もう十分に分かった。ベルを鳴らして、皆を集めよう。';
  const w = wayTo(G, id, g), R = w.room && T.rooms[w.room].name;
  if (w.need) return `札「${T.cards[w.need].t}」から、何が言えるだろう。`;
  if (w.flash) return lv < 3 ? '2つの札が、つながりそうだ。' : `「${T.flash[w.flash].pair.find((q) => q.every((c) => owns(G, id, c))).map((c) => T.cards[c].t).join('」と「')}」をつなごう。`;
  if (lv < 2) return `${R}に、まだ何かある。`;
  if (w.spot) return `${R}の「${T.ix.spot[`${w.room}/${w.spot}`].name}」を調べてみよう。`;
  return w.topic ? `${T.people[w.who].name}に「${topicsOf(G, w.who).find((t) => t.id === w.topic).label}」を聞いてみよう。` : lv < 3 ? `${T.people[w.who].name}に、見せたい札がある。` : `${T.people[w.who].name}に「${T.cards[w.card].t}」を見せよう。`;
}
function raise(M, id, lv) { const G = M.G, P = me(G, id); P.lv = Math.min(3, lv); P.glow = 1; P.hint = { lv: P.lv, text: hintText(G, id, P.lv) }; }

// ───── 画面から ─────
const ACT = {
  go(M, id, m) { const G = M.G; if (typeof m.room === 'string' && roomOpen(G, m.room)) me(G, id).room = m.room; },
  look(M, id, m) {
    const G = M.G, T = S(G), P = me(G, id), key = `${P.room}/${m.spot}`, s = has(T.ix.spot, key) ? T.ix.spot[key] : null; if (!s) return;
    const q = s.parts ? s.parts.find((x) => x.id === m.part) : null, c = s.parts ? q?.card : s.card;
    if (s.parts && !q) return;
    if (!c) { P.seen[key] = 1; return () => ev(M, id, 'line', { name: s.name, tx: s.line }); }
    const n = locked(G, id, c); if (n) return () => ev(M, id, 'line', { name: s.name, tx: n.line || 'まだ、調べられない。' });
    const again = owns(G, id, c); if (give(G, id, [c]).length) news(M, `${M.name(id)}が、手掛かりを見つけた`, id);
    return () => ev(M, id, 'card', { card: cardView(G, id, c), ...(again ? { again: 1 } : {}) });
  },
  say(M, id, m) {
    const G = M.G, P = me(G, id), c = m.card, a = has(S(G).cards, c) ? askOf(G, id, c) : null, o = a && Number.isInteger(m.i) ? a.opts[m.i] : null; if (!o) return;
    if (o.ok) { P.box[a.q] = a.a || o.a || o.t; progress(P); }
    return () => ev(M, id, 'say', { card: c, ok: o.ok ? 1 : 0, tx: o.ok ? a.yes || '' : o.no || '' });
  },
  talk(M, id, m) {
    const G = M.G, P = me(G, id), who = m.who; if (!here(G, id, who)) return;
    const t = topicsOf(G, who).find((x) => x.id === m.topic); if (!t) return;
    const got = hear(M, id, who, t); return () => ev(M, id, 'talk', { who, topic: t.id, lines: t.lines, face: t.face || P.mood[who] || 'norm', ...(got ? { give: cardView(G, id, got) } : {}) });
  },
  show(M, id, m) {
    const G = M.G, T = S(G), P = me(G, id), who = m.who, c = m.card; if (!here(G, id, who) || !P.got.includes(c)) return;
    if (T.cards[c].hold) return () => ev(M, id, 'line', { name: T.cards[c].t, tx: T.cards[c].hold });
    const ch = chNow(G), r = replyOf(T, who, c, ch), wait = unready(G, id, who, c); if (!wait) (P.shown[c] ||= {})[who] = ch;
    if (!r || wait) { const l = arr(wait?.other || talkOf(T, who, ch).other); return () => ev(M, id, 'talk', { who, card: c, lines: l, face: P.mood[who] || 'norm' }); }
    const b = r.breaks, fresh = b && !P.lies[who]?.[c], first = fresh && !liesOf(G, id, who).some((x) => x.word === b.word); // 同じ 言葉が もう くずれて いれば、ふつうの 話として
    let pre = [];
    if (fresh) { // まだ 聞いて いない 話題の うそなら、先に 聞いた 事に する
      const t = topicsOf(G, who).find((x) => x.id === b.from); if (t && !P.talk[who]?.[t.id]) { hear(M, id, who, t); pre = t.lines; }
      (P.lies[who] ||= {})[c] = ch; progress(P); if (r.face) P.mood[who] = r.face; if (first) news(M, `${M.name(id)}が、何かに気づいた！`, id);
    }
    const lines = [...arr(r.lines), ...arr(b?.then)], got = give(G, id, arr(r.give))[0]; note(P, who, lines);
    if (got && !first) news(M, `${M.name(id)}が、手掛かりを見つけた`, id);
    return () => ev(M, id, first ? 'break' : 'talk', { who, card: c, ...(first ? { word: b.word, ...(pre.length ? { pre } : {}) } : {}), lines, face: r.face || P.mood[who] || 'norm', ...(got ? { give: cardView(G, id, got) } : {}) });
  },
  flash(M, id, m) {
    const G = M.G, T = S(G), P = me(G, id), f = m.id, F = has(T.flash, f) && flashOn(G, id, f) ? T.flash[f] : null; const [x, y] = arr(m.c); if (!F || P.fl[f] || x === y || !P.got.includes(x) || !P.got.includes(y)) return;
    if (!F.pair.some((q) => q.includes(x) && q.includes(y))) return () => ev(M, id, 'flash', { id: f, ok: 0, q: F.q, tx: T.flashMiss || '' });
    P.fl[f] = 1; progress(P); if (F.sets) Object.assign(P.box, F.sets); news(M, `${M.name(id)}が、何かに気づいた！`, id);
    const all = G.ph === 'look' && !P.ready && (T.bell?.need || []).every((x) => P.fl[x]); if (all) P.ready = 1; // ひらめきが そろった（ベルが 押せる）
    return () => { ev(M, id, 'flash', flashEv(F, f)); if (all && T.scenes.ready?.length) ev(M, id, 'scene', { id: 'ready', steps: T.scenes.ready }); };
  },
  chat(M, id, m) { const s = M.sess().find((x) => x.charId === id), c = me(M.G, id).got.includes(m.card) ? S(M.G).cards[m.card] : null; if (s && c?.chat) M.world.onChat(s, { text: c.chat }); },
  again(M, id, m) { const G = M.G; if (G.rep.includes(m.id)) return () => ev(M, id, 'scene', { id: m.id, steps: stepsFor(G, id, m.id, G.solo) }); },
  hint(M, id) { raise(M, id, me(M.G, id).lv + 1); },
  next(M, id) { const G = M.G; Object.assign(G, { ph: 'ask', ask: { by: id, yes: { [id]: 1 } } }); reset(G); },
};
const here = (G, id, who) => has(S(G).talk, who) && peopleIn(G, me(G, id).room).includes(who);
const note = (P, who, lines) => { const l = (P.said[who] ||= []); for (const x of lines) { const t = typeof x === 'string' ? x : x[0] === who || x[0] === null ? x[1] : null; if (t && !l.includes(t)) l.push(t); } };
function hear(M, id, who, t) {
  const G = M.G, P = me(G, id), first = !P.talk[who]?.[t.id]; (P.talk[who] ||= {})[t.id] = 1; if (first) progress(P); note(P, who, t.lines);
  const got = give(G, id, arr(t.give))[0]; if (got) news(M, `${M.name(id)}が、手掛かりを見つけた`, id); return got;
}
const WHEN = { again: ['look', 'bell'], hint: ['look', 'bell'], flash: ['look', 'bell'], chat: ['look', 'bell', 'quiz', 'ask', 'scene'] }; // ほかは 'look' の 間だけ
function msg(M, id, m) {
  const G = M.G; if (M.st.ph !== 'play' || G.ph === 'off') { push(M, id, true); return; }
  me(G, id); const a = String(m.a || ''); let say = null;
  if (a === 'read') { if (G.ph === 'scene' && m.no === G.scene.no) G.scene.done[id] = 1; }
  else if (a === 'yes') { if (G.ph === 'ask') G.ask.yes[id] = 1; }
  else if (a === 'no') { if (G.ph === 'ask' && !G.ask.yes[id]) { G.ph = 'look'; news(M, `${M.name(id)}は、もう少し調べたいようだ`); } else if (G.ph === 'ask' && G.ask.by === id) { G.ph = 'look'; news(M, `${M.name(id)}は、もう少し調べる事にした`, id); } }
  else if (a === 'ans') { if (G.ph === 'quiz') answer(M, id, m.v); }
  else if (has(ACT, a) && (WHEN[a] || ['look']).includes(G.ph)) say = ACT[a](M, id, m);
  for (let i = 0; i < 4 && DONE[G.ph] && settled(M, 0); i++) go(M); // 全部 うまって いる 時は、続けて 先へ
  pushAll(M); say?.();
}

// ───── 土台へ わたす 形 ─────
function modeFor(T) {
  return {
    flat: true,
    make: () => ({ memo: [], story: T.id, ch: 1, ph: 'scene', begun: 0, p: {}, box: {}, all: arr(T.start).slice(), tab: 0, tmp: 0, rep: [], no: 0, scene: { no: 0, id: '', rest: [], then: '', done: {} }, ask: null, quiz: null, bell: '', strong: 0, solo: false, t: 0, late: 0, left: null, why: 0, clock: 0 }),
    seats(M, ids) { const G = M.G; for (const id of ids) { me(G, id); give(G, id, G.all); if (G.ph === 'quiz' && G.quiz.kind === 'check') todoFor(G, id); } if (G.begun) pushAll(M); },
    hello(M, id) { if (M.G?.begun) { me(M.G, id); push(M, id, true); } },
    msg,
    look: () => null, objs: () => [], block: () => [], spots: () => [], hud: () => ({ s: '' }),
    tick(M, dt) {
      const G = M.G;
      if (!G.begun) { G.begun = 1; G.solo = M.ids().length < 2; for (const s of M.sess()) { me(G, s.charId); give(G, s.charId, G.all); } scenes(M, ['intro', 'morning'], 'look1'); pushAll(M); return; }
      if (G.ph === 'off') return;
      if (DONE[G.ph] && settled(M, dt)) { go(M); return; }
      if (['look', 'bell'].includes(G.ph)) for (const s of M.sess()) {
        const P = me(G, s.charId); if (s.away) continue;
        const was = P.stall; P.stall += dt; HINT_AT.forEach((t, i) => { if (was < t && P.stall >= t) { if (!i) P.glow = 1; else if (P.lv < i) raise(M, s.charId, i); } });
      }
      G.clock += dt; if (G.clock >= 500) { G.clock = 0; pushAll(M); }
    },
    last(M, done) { M.st.fin = done; const G = M.G; G.ch = 4; scenes(M, ['end'], 'end'); if (G.ph !== 'off') pushAll(M); },
  };
}
addStory(1, STORY1);
