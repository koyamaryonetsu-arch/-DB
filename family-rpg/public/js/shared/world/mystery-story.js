// 謎解きの扉の「名探偵」★1: くじでは なく、1本の 物語（文は data/mystery-story1.js・画面は client/mystery-story-ui.js・土台は mystery.js）
//   地図は 歩かない。部屋の 絵を 押して 調べる → 話を 聞く → 答え合わせ（章1・章2）→ ひらめき → 推理ショー → 真相 → ボス → 終わりの 話
//   G（ふつうの データだけ。続きの 記録 mystery-save.js に そのまま のる。形を かえたら storyFits も 見る）=
//     ph … 'scene' 話・'look' 調べる・'ask' 進んで よいか・'quiz' 答え合わせと 推理ショー・'bell' 全員で 解く ひらめき・'off' 画面を 閉じて いる（ボスから 後）
//     ch … 章 1〜3・4 推理ショー ／ box … { 箱: 文字 } 全員に 開いた 答え ／ all … 全員に 配った 札 ／ tab … 夜の 表が うまった ／ rep … 見直せる 場面
//     p … { 人: { room, seat, got 札, seen 調べた 所, box 自分の 答え, talk 聞いた 話題, shown 見せた 人 { 札: { 人: 章 } }, lies くずした うそ { 人: { 札: 章 } }, fl 解けた ひらめき, said, mood, stall, lv, glow, hint } }
//         saw その 人の 紙に のる 語りの 文 { 人: [文] }・done 終わりの ページまで 読んだ 札。hint … { lv 段, text, of 何の ヒントか, ask 自分で 押した }
//     scene { no, id, done } ／ ask { by, yes } ／ quiz { kind 'check'|'show', i, ans, tries, back } ／ t・late・left・why … 待つ 時計
//   自分が 見つけた 物は、その 人だけに 送る（M.send）。ほかの 人には「見つけた」と、今 いる 部屋の 名前まで
import { STORY1 } from '../data/mystery-story1.js';
import { MY_MODES } from './mystery.js';

const LATE = 120000; // まだの 人が、最後に さわってから これだけ たったら 先へ（だれかが 終わってから 数える）。ページを 送って いる 間は、いつまでも 待つ
const WARN = 60000; // さわらない 時間が これを こえたら、残りの 秒と、読んで いる 人への 知らせを 出す
export const HINT_AT = [60000, 120000, 180000, 240000]; // 進まない 時間 → 光る・1段目・2段目・3段目（ひらめきの 答えは、自分で 押した 時だけ）
const chapterOf = (T, ch) => T.chapters?.[ch] || { t: '推理ショー', goal: '' };
const REP = { intro: '昨日の夜', morning: '今朝', after1: '第1章の終わり', none: '第2章の終わり', 'flash:bell': '鐘のひらめきの後', show: '推理ショーの始まり', truth: '真相の再現', end: '終わりの話' }; // もう 一度 見る 時の 名前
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
  return (G.p[id] = { room: startRoom(T, chNow(G), seat), seat, got: [], seen: {}, box: {}, talk: {}, shown: {}, lies: {}, fl: {}, said: {}, saw: {}, done: {}, mood: {}, stall: 0, lv: 0, glow: 0, hint: null, fresh: [], skip: [], off: 0 });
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
function giveAll(M, cards) { const G = M.G; for (const P of Object.values(G.p)) for (const c of cards) P.done[c] = 1; for (const c of cards) if (!G.all.includes(c)) G.all.push(c); const r = {}; for (const id of Object.keys(G.p)) r[id] = give(G, id, cards); return r; }

// ───── 画面へ 送る 状態 ─────
// 札の 決まった 並び: 部屋の 順（書斎 → … → 裏口）→ 部屋に 無い 物。推理ショーで、見つけた 順から 答えが 分からない ように
const orderOf = (T, c) => { const l = [...Object.values(T.rooms).flatMap((R) => R.spots.flatMap(cardsAt)), ...Object.keys(T.cards)]; return l.indexOf(c); };
const cardView = (G, id, c) => {
  const P = me(G, id), C = S(G).cards[c], a = askOf(G, id, c), read = !C.act || P.done[c]; // read … 取って みた・動かした 後（題と 小さな 絵が かわる）
  return {
    id: c, t: read ? C.t : C.t0 || C.t, done: read ? 1 : 0, art: C.art || c, by: C.by || null, q: arr(C.q), pages: C.pages || [], chat: C.chat || '', new: P.fresh.includes(c) ? 1 : 0, no: orderOf(S(G), c),
    ...(C.act ? { act: arr(C.act) } : {}), ...(C.hold ? { hold: 1 } : {}),
    shown: Object.keys(P.shown[c] || {}).filter((who) => replyOf(S(G), who, c, P.shown[c][who]) === replyOf(S(G), who, c, chNow(G)) && !unready(G, id, who, c)), // 章が かわって 返事が 新しく なれば、また 見せて いない 事に
    ...(a ? { need: { text: a.text, ...(a.fit || C.fit ? { fit: 1 } : {}), opts: a.opts.map((o) => (o.s ? { t: o.t, s: o.s } : o.t)) } } : {}),
  };
};
const unready = (G, id, who, c) => { const n = replyOf(S(G), who, c, chNow(G))?.need; return n && !meets(G, id, n) ? n : null; };
const topicsOf = (G, who) => (talkOf(S(G), who, chNow(G)).topics || []).filter((t) => (t.from || 1) <= chNow(G));
const cardsAt = (s) => (s.parts ? s.parts.map((q) => q.card) : arr(s.card));
// その 人に、まだ 聞いて いない 話が あるか。3章は、見せれば 新しい 話に なる 札を 持って いる 時も（どの 札かは 言わない）
const freshTalk = (G, id, who) => topicsOf(G, who).filter((t) => !me(G, id).talk[who]?.[t.id]).length;
function freshShow(G, id, who) {
  const T = S(G), P = me(G, id); if (chNow(G) < 3) return false; const old = liesOf(G, id, who).map((x) => x.word);
  return P.got.some((c) => { const r = replyOf(T, who, c, 3), was = P.shown[c]?.[who]; if (!r || T.cards[c].hold || unready(G, id, who, c) || was >= 3) return false; return arr(r.give).some((x) => !owns(G, id, x)) || (r.breaks && !old.includes(r.breaks.word)) || (!!was && r !== replyOf(T, who, c, was)); });
}
const talksIn = (G, id, r) => peopleIn(G, r).filter((who) => freshTalk(G, id, who) || freshShow(G, id, who)).length;
// 見たけれど、まだ 開けられない 物（条件が そろうと、また まだの 印に もどる）
const spotShut = (G, id, room, s) => !s.parts && !!me(G, id).seen[`${room}/${s.id}`] && cardsAt(s).some((c) => locked(G, id, c));
const spotDone = (G, id, room, s) => (cardsAt(s).length ? spotShut(G, id, room, s) || cardsAt(s).every((c) => owns(G, id, c)) : !!me(G, id).seen[`${room}/${s.id}`]);
const locked = (G, id, c) => { const n = S(G).cards[c].need; return n && !owns(G, id, c) && !meets(G, id, n) ? n : null; };
// 「あと3」… 絵の 上の、まだの 印の 数と 同じ ／ must … その うち、手掛かりに なる 物
const leftIn = (G, id, room) => S(G).rooms[room].spots.filter((s) => !spotDone(G, id, room, s)).length;
const mustIn = (G, id, room) => S(G).rooms[room].spots.reduce((n, s) => n + cardsAt(s).filter((c) => !owns(G, id, c) && !locked(G, id, c)).length, 0);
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
    cols: T.cols, ...(G.tab && T.tabNote ? { note: T.tabNote } : {}),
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
    names: crewOf(M).map((x) => ({ n: M.name(x), ok: quizDone(G, x) ? 1 : 0, ...(show || quizDone(G, x) ? {} : { at: thinkOf(G, x) }) })), ...(!show && !todo.length ? { pre: 1 } : {}), left: secs(G),
  };
}
// 今 考えて いる 問いの 短い 名前（待って いる 人に 見せる）
const thinkOf = (G, id) => { const T = S(G), Q = G.quiz, i = (Q.todo[id] || []).find((x) => !has(Q.ans[id], x)), q = T.checks[G.ch][i]; return !q ? '' : q.q ? T.qs.find((x) => x.id === q.q)?.label || '' : q.who ? `${T.people[q.who].name}の事` : ''; };
const secs = (G) => (G.left === null || G.left === undefined ? null : Math.max(0, Math.ceil(G.left / 1000)));
function waitView(M, id) {
  const G = M.G, f = DONE[G.ph]; if (!f || G.ph === 'ask' || !f(G, id)) return null;
  const ids = crewOf(M), rest = ids.filter((x) => !f(G, x)); return { n: ids.length - rest.length, of: ids.length, left: secs(G), who: rest.map((x) => M.name(x)) };
}
export function stateOf(M, id) {
  const G = M.G, T = S(G), P = me(G, id); if (G.ph === 'off') return null;
  const other = (r) => M.sess().filter((s) => !s.away && s.charId !== id && me(G, s.charId).room === r).map((s) => M.name(s.charId)), R = T.rooms[P.room];
  return {
    star: M.star, name: T.name, ch: G.ch, chn: chapterOf(T, G.ch).t, goal: chapterOf(T, G.ch).goal || '', room: P.room,
    who: Object.fromEntries(Object.entries(T.people).map(([k, p]) => [k, { name: p.name, job: p.job, ...(G.ph === 'look' && T.talk[k] && roomOfMan(G, k) ? { at: T.rooms[roomOfMan(G, k)].name } : {}) }])), solo: M.sess().length < 2 ? 1 : 0, victim: T.victim, // 名前（話の 場面・ボードで 使う）
    rooms: Object.keys(T.rooms).filter((r) => roomOpen(G, r)).map((r) => ({ id: r, name: T.rooms[r].name, left: leftIn(G, id, r), must: mustIn(G, id, r), talk: talksIn(G, id, r), who: other(r) })),
    spots: R.spots.map((s) => ({ id: s.id, name: s.name, clue: cardsAt(s).length ? 1 : 0, seen: spotDone(G, id, P.room, s) ? 1 : 0, ...(spotShut(G, id, P.room, s) ? { shut: 1 } : {}), ...(s.parts ? { parts: s.parts.map((q) => ({ id: q.id, name: q.name, seen: owns(G, id, q.card) ? 1 : 0 })) } : {}) })),
    people: peopleIn(G, P.room).map((who) => { const p = T.people[who], l = topicsOf(G, who); return { id: who, name: p.name, job: p.job, mood: P.mood[who] || 'norm', left: freshTalk(G, id, who), more: freshShow(G, id, who) ? 1 : 0, hello: talkOf(T, who, chNow(G)).hello, topics: l.map((t) => ({ id: t.id, label: t.label, seen: P.talk[who]?.[t.id] ? 1 : 0 })) }; }),
    scene: G.ph === 'scene' ? { no: G.scene.no, id: G.scene.id, steps: stepsFor(G, id, G.scene.id, G.scene.solo), done: G.scene.done[id] ? 1 : 0 } : null,
    wait: waitView(M, id), hurry: hurryOf(M, id), skip: P.skip.map((x) => ({ id: x, name: REP[x] || '話の続き' })), ask: G.ph === 'ask' ? { by: M.name(G.ask.by), mine: G.ask.yes[id] ? 1 : 0, left: secs(G) } : null,
    board: boardOf(G, id), papers: Object.fromEntries(Object.entries(T.people).map(([who, p]) => [who, { line: p.line, said: P.said[who] || [], saw: P.saw[who] || [] }])),
    cards: P.got.map((c) => cardView(G, id, c)),
    flash: Object.keys(T.flash).filter((f) => flashOn(G, id, f)).map((f) => { const F = T.flash[f], done = !!P.fl[f]; return { id: f, q: F.q, ready: F.pair.some((q) => q.every((c) => owns(G, id, c))) ? 1 : 0, done: done ? 1 : 0, lines: done ? F.lines : [], ...(done && F.t ? { t: F.t } : {}), ...(done && F.pic ? { pic: F.pic } : {}), ...(F.big ? { big: 1 } : {}), ...(isBell(G, f) ? { force: 1 } : {}) }; }),
    quiz: quizView(M, id), hint: P.hint, glow: P.glow && ['look', 'bell'].includes(G.ph) ? glowOf(G, id) : null,
    next: G.ph === 'look' || G.ph === 'ask' ? { t: G.ch < 3 ? '答え合わせへ' : 'ベルを鳴らす', lack: lackOf(G, id), hush: hushOf(G, id), talk: Object.keys(T.rooms).filter((r) => roomOpen(G, r)).reduce((n, r) => n + talksIn(G, id, r), 0) } : null,
    rep: G.rep.map((x) => ({ id: x, name: REP[x] })),
  };
}
const sent = (M) => { if (!M.st.sy) Object.defineProperty(M.st, 'sy', { value: new Map(), enumerable: false }); return M.st.sy; };
// 前と 同じなら 送らない
//   left（待つ 秒）は 画面が 自分で 数える。1秒ごとに 全部を 送らない
const still = (G, x) => x && { ...x, left: G.why }; // why … 1 さわって いない・2 上限。かわった 時は 送る
function push(M, id, force = false) { const s = stateOf(M, id), k = JSON.stringify(s && { ...s, wait: still(M.G, s.wait), hurry: still(M.G, s.hurry), ask: still(M.G, s.ask), quiz: still(M.G, s.quiz) }); if (!force && sent(M).get(id) === k) return; sent(M).set(id, k); M.send(id, { k: 'sy', s }); }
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
    give(G, s.charId, l2.map((q) => q.card).filter(Boolean)); for (const q of l2) if (q.who) note(P, q.who, [[null, q.text]]);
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
//   切れた 人は 数えない。1回 飛ばした 人は、つぎに さわるまで 数えない（off）。それまでは、みんなが その 人を 待つ
function crewOf(M) { return M.sess().filter((s) => { const P = me(M.G, s.charId); if (P.off && M.calm(s.charId) < LATE) P.off = 0; return !s.away && (!P.off || DONE[M.G.ph]?.(M.G, s.charId)); }).map((s) => s.charId); }
const idle = (M, id) => Math.min(M.calm(id), M.G.late); // だれかが 待ち始めてからの、さわって いない 時間
function settled(M, dt) {
  const G = M.G, f = DONE[G.ph], ids = crewOf(M), rest = ids.filter((id) => !f(G, id)); if (!ids.length) return false;
  G.left = null; G.why = 0;
  if (!rest.length) return true;
  if (rest.length === ids.length) { G.late = 0; return false; }
  G.late += dt; const t = Math.min(...rest.map((id) => idle(M, id))); // いちばん 近くに さわった 人で 数える
  if (t >= WARN) { G.left = LATE - t; G.why = 1; }
  return t >= LATE;
}
// 読んで いる 人へ: みんなが 待って いる（left … 全員が 止まって いる 時だけ、先へ 進むまでの 秒）
const hurryOf = (M, id) => { const G = M.G, f = DONE[G.ph]; return f && G.late > 0 && !f(G, id) && !me(G, id).off && idle(M, id) >= WARN ? { left: secs(G) } : null; };
function go(M) {
  const G = M.G, cut = M.sess().filter((s) => !s.away && !DONE[G.ph](G, s.charId)).map((s) => s.charId);
  for (const id of cut) { const P = me(G, id); P.off = 1; if (G.ph === 'scene' && !P.skip.includes(G.scene.id)) P.skip.push(G.scene.id); } // 飛んだ 話は、もどった 時に すぐ 読める
  if (G.ph === 'scene') { const q = G.scene; scenes(M, q.rest, q.then); } else if (G.ph === 'ask') begin(M); else if (G.ph === 'bell') endBell(M); else if (G.quiz.kind === 'check') openCheck(M); else decide(M);
  for (const id of cut) ev(M, id, 'news', { tx: 'みんなが待っていたので、先へ進んだ' });
  pushAll(M);
}

// ───── 答え合わせ（章1・章2）─────
function begin(M) {
  const G = M.G, T = S(G); reset(G);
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
  const solo = ids.length < 2, old = l.map((q, i) => i).filter((i) => ids.every((id) => !Q.todo[id]?.includes(i))), rest = l.map((q, i) => i).filter((i) => !old.includes(i)); // もう 全員が 解いて いた 問いは、1まいに まとめる
  if (old.length) for (const [id] of mine) ev(M, id, 'sum', { l: old.map((i) => ({ q: T.qs.find((x) => x.id === l[i].q)?.label || l[i].text, tx: okText(l[i]) })), ...(!rest.length && got[id]?.length ? { cards: got[id].map((c) => cardView(G, id, c)) } : {}) });
  for (const [id, my] of mine) l.forEach((q, i) => rest.includes(i) && ev(M, id, 'reveal', { i, n: l.length, q: q.text, tx: okText(q), ok: hits[i].length ? 1 : 0, mine: my[i], hit: solo ? [] : hits[i].filter((x) => Q.todo[x]?.includes(i)).map((x) => M.name(x)), lines: says(q.lines), ...(i === rest[rest.length - 1] && got[id]?.length ? { cards: got[id].map((c) => cardView(G, id, c)) } : {}) }));
}
function endBell(M) {
  const G = M.G, F = S(G).flash[G.bell], late = M.sess().map((s) => s.charId).filter((id) => !me(G, id).fl[G.bell]);
  for (const id of Object.keys(G.p)) G.p[id].fl[G.bell] = 1;
  Object.assign(G.box, F.sets); scenes(M, [`flash:${G.bell}`], 'look3'); pushAll(M);
  for (const id of late) ev(M, id, 'flash', flashEv(F, G.bell, G.by?.every((c) => owns(G, id, c)) ? G.by : F.pair[0]));
}
const flashEv = (F, id, c) => ({ id, ok: 1, q: F.q, ...(c ? { c } : {}), lines: F.lines, ...(F.t ? { name: F.t } : {}), ...(F.pic ? { pic: F.pic } : {}), ...(F.big ? { big: 1 } : {}), ...(F.sets ? { sets: F.sets } : {}) });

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
  for (const s of M.sess()) ev(M, s.charId, 'reveal', { show: 1, ...(q.pick === 'both' ? { who: 1 } : {}), i, n: T.show.length, q: q.text, tx: showText(T, q), ok: r.ok ? 1 : 0, mine: hit.includes(s.charId) ? 1 : 0, hit: M.sess().length < 2 ? [] : hit.map((x) => M.name(x)), lines });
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
const lacks = (G, id) => goals(G).filter((g) => (chNow(G) < 3 ? g !== 'next' : g.startsWith('flash:')) && !met(G, id, g)), lackOf = (G, id) => lacks(G, id).length;
const hushOf = (G, id) => lacks(G, id).filter((g) => /^(lie|talk):/.test(g)).length; // その うち、人から まだ 聞き出して いない 話（くずれて いない うそも）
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
function hintText(G, id, lv, g = nowGoal(G, id)) {
  const T = S(G), h = g && T.hints.find((x) => x.need === g && (x.ch === chNow(G) || G.ph === 'bell')); if (h?.l?.[lv - 1]) return h.l[lv - 1];
  if (!g || g === 'next') return G.ch < 3 ? 'もう十分に分かった。「答え合わせへ」進もう。' : 'もう十分に分かった。ベルを鳴らして、皆を集めよう。';
  const w = wayTo(G, id, g); if (!w) return 'まだ見ていない所を、調べてみよう。';
  const R = w.room && T.rooms[w.room].name;
  if (w.need) return `札「${T.cards[w.need].t}」から、何が言えるだろう。`;
  if (w.flash) { const two = T.flash[w.flash].pair.find((q) => q.every((c) => owns(G, id, c))).map((c) => `「${T.cards[c].t}」`); return lv < 2 ? '2つの札が、つながりそうだ。' : lv < 3 ? `${two[0]}が、かぎになりそうだ。` : `${two.join('と')}をつなごう。`; } // 問いかけ → 片方 → 答え
  if (lv < 2) return `${R}に、まだ何かある。`;
  if (w.spot) return `${R}の「${T.ix.spot[`${w.room}/${w.spot}`].name}」を調べてみよう。`;
  return w.topic ? `${T.people[w.who].name}に「${topicsOf(G, w.who).find((t) => t.id === w.topic).label}」を聞いてみよう。` : lv < 3 ? `${T.people[w.who].name}に、見せたい札がある。` : `${T.people[w.who].name}に「${T.cards[w.card].t}」を見せよう。`;
}
function raise(M, id, lv, g = nowGoal(M.G, id) || 'next', ask = 0) { const G = M.G, P = me(G, id); P.lv = Math.min(3, lv); P.glow = 1; P.hint = { lv: P.lv, text: hintText(G, id, P.lv, g), of: g, ...(ask ? { ask: 1 } : {}) }; }

// ───── 画面から ─────
const ACT = {
  go(M, id, m) { const G = M.G; if (typeof m.room === 'string' && roomOpen(G, m.room)) me(G, id).room = m.room; },
  look(M, id, m) {
    const G = M.G, T = S(G), P = me(G, id), key = `${P.room}/${m.spot}`, s = has(T.ix.spot, key) ? T.ix.spot[key] : null; if (!s) return;
    const q = s.parts ? s.parts.find((x) => x.id === m.part) : null, c = s.parts ? q?.card : s.card;
    if (s.parts && !q) return;
    if (!c) { P.seen[key] = 1; return () => ev(M, id, 'line', { name: s.name, tx: s.line }); }
    const n = locked(G, id, c); if (n) { P.seen[key] = 1; const t = M.sess().some((x) => x.charId !== id && owns(G, x.charId, c)) ? n.tip || (n.shown ? `${T.people[n.shown[0]].name}に「${T.cards[n.shown[1]].t}」を見せて、自分でも聞いてみよう。` : '') : ''; return () => ev(M, id, 'line', { name: s.name, tx: `${n.line || 'まだ、調べられない。'}${t}` }); } // t … 家族は もう 見た 時、どうすれば 開くか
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
    const t0 = topicsOf(G, who).find((x) => x.id === m.topic), t = t0?.after && broke(G, id, who) ? { ...t0, lines: t0.after } : t0; if (!t) return; // after … うそを 認めた 後の 言い方
    const got = hear(M, id, who, t); return () => ev(M, id, 'talk', { who, topic: t.id, lines: t.lines, face: t.face || P.mood[who] || 'norm', ...(got ? { give: cardView(G, id, got) } : {}) });
  },
  show(M, id, m) {
    const G = M.G, T = S(G), P = me(G, id), who = m.who, c = m.card; if (!has(T.talk, who) || !P.got.includes(c)) return;
    if (!here(G, id, who)) return () => ev(M, id, 'line', { name: T.people[who].name, tx: '今は、ここにいない。' }); // 押したのに 何も 出ない 事が 無い ように、どの 道でも かならず 返す
    if (T.cards[c].hold) return () => ev(M, id, 'line', { name: T.cards[c].t, tx: T.cards[c].hold });
    const ch = chNow(G), r = replyOf(T, who, c, ch), wait = unready(G, id, who, c); if (!wait) (P.shown[c] ||= {})[who] = ch;
    if (!r || wait) { let l = arr(wait?.other || talkOf(T, who, ch).other); if (!l.length) l = [[null, `（${T.people[who].name}は、だまって首を振った。）`]]; return () => ev(M, id, 'talk', { who, card: c, lines: l, face: P.mood[who] || 'norm' }); }
    const b = r.breaks, fresh = b && !P.lies[who]?.[c], first = fresh && !liesOf(G, id, who).some((x) => x.word === b.word); // 同じ 言葉が もう くずれて いれば、ふつうの 話として
    let pre = [];
    if (fresh) { // まだ 聞いて いない 話題の うそなら、先に 聞いた 事に する
      const t = topicsOf(G, who).find((x) => x.id === b.from); if (t && !P.talk[who]?.[t.id]) { hear(M, id, who, t); pre = t.lines; }
      (P.lies[who] ||= {})[c] = ch; progress(P); if (r.face) P.mood[who] = r.face; if (first) news(M, `${M.name(id)}が、何かに気づいた！`, id);
    }
    const lines = [...arr(r.lines), ...arr(b?.then)], some = lines.length ? lines : [[null, `（${T.people[who].name}は、だまって見ている。）`]], got = give(G, id, arr(r.give))[0]; note(P, who, lines);
    if (got && !first) news(M, `${M.name(id)}が、手掛かりを見つけた`, id);
    return () => ev(M, id, first ? 'break' : 'talk', { who, card: c, ...(first ? { word: b.word, ...(pre.length ? { pre } : {}) } : {}), lines: some, face: r.face || P.mood[who] || 'norm', ...(got ? { give: cardView(G, id, got) } : {}) });
  },
  flash(M, id, m) {
    const G = M.G, T = S(G), P = me(G, id), f = m.id, F = has(T.flash, f) && flashOn(G, id, f) ? T.flash[f] : null; const [x, y] = arr(m.c); if (!F || P.fl[f] || x === y || !P.got.includes(x) || !P.got.includes(y)) return;
    if (!F.pair.some((q) => q.includes(x) && q.includes(y))) { const n = new Set([x, y].filter((c) => F.pair.some((q) => q.includes(c)))).size, near = arr(T.flashNear); return () => ev(M, id, 'flash', { id: f, ok: 0, near: n, q: F.q, tx: (n ? near[n - 1] || near[0] : '') || (n ? '1枚は、合っていそうだ。' : T.flashMiss || '') }); }
    P.fl[f] = 1; progress(P); if (isBell(G, f)) G.by ||= [x, y]; if (F.sets) Object.assign(P.box, F.sets); news(M, `${M.name(id)}が、何かに気づいた！`, id);
    const all = G.ph === 'look' && !P.ready && (T.bell?.need || []).every((x) => P.fl[x]); if (all) P.ready = 1; // ひらめきが そろった（ベルが 押せる）
    return () => { ev(M, id, 'flash', flashEv(F, f, [x, y])); if (all && T.scenes.ready?.length) ev(M, id, 'scene', { id: 'ready', steps: T.scenes.ready }); };
  },
  chat(M, id, m) { const s = M.sess().find((x) => x.charId === id), c = me(M.G, id).got.includes(m.card) ? S(M.G).cards[m.card] : null; if (s && c?.chat) M.world.onChat(s, { text: c.chat }); },
  skipok(M, id) { me(M.G, id).skip = []; }, // 飛んだ 話を、今は 読まない
  again(M, id, m) { const G = M.G, P = me(G, id), k = P.skip.includes(m.id); if (k) P.skip = P.skip.filter((x) => x !== m.id); if (k || (G.rep.includes(m.id) && ['look', 'bell'].includes(G.ph))) return () => ev(M, id, 'scene', { id: m.id, steps: stepsFor(G, id, m.id, G.solo) }); },
  // 押すたびに、かならず 返事を 送る（段が 終わりでも）。flash … その ひらめきの ヒント
  hint(M, id, m) {
    const G = M.G, P = me(G, id), f = m.flash, g = has(S(G).flash, f) && flashOn(G, id, f) && !P.fl[f] ? `flash:${f}` : nowGoal(G, id) || 'next';
    raise(M, id, P.hint && P.hint.of !== g ? 1 : P.lv + 1, g, 1); return () => ev(M, id, 'hint', { lv: P.hint.lv, tx: P.hint.text });
  },
  read1(M, id, m) { const P = me(M.G, id); if (P.got.includes(m.card)) P.done[m.card] = 1; }, // 終わりの ページまで 読んだ
  next(M, id) { const G = M.G; Object.assign(G, { ph: 'ask', ask: { by: id, yes: { [id]: 1 } } }); reset(G); },
};
const here = (G, id, who) => has(S(G).talk, who) && peopleIn(G, me(G, id).room).includes(who);
const note = (P, who, lines) => { for (const x of lines) { const s = typeof x === 'string', t = s ? x : x[0] === who || x[0] === null ? x[1] : null, l = ((!s && x[0] === null ? P.saw : P.said)[who] ||= []); if (t && !l.includes(t)) l.push(t); } }; // 語りは saw（本人の 言葉では ない）
function hear(M, id, who, t) {
  const G = M.G, P = me(G, id), first = !P.talk[who]?.[t.id]; (P.talk[who] ||= {})[t.id] = 1; if (first) progress(P); note(P, who, t.lines);
  const got = give(G, id, arr(t.give))[0]; if (got) news(M, `${M.name(id)}が、手掛かりを見つけた`, id); return got;
}
const WHEN = { again: ['look', 'bell', 'quiz', 'ask', 'scene'], skipok: ['look', 'bell', 'quiz', 'ask', 'scene'], hint: ['look', 'bell'], flash: ['look', 'bell'], chat: ['look', 'bell', 'quiz', 'ask', 'scene'], read1: ['look', 'bell', 'quiz', 'ask', 'scene'] }; // ほかは 'look' の 間だけ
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

// ───── 続きの 記録（mystery-save.js）─────
// 今の 版の 物語と 合うか（札・部屋・話・問いの 名前が 1つでも 無ければ 開かない）
function storyFits(T, G) {
  const all = (o, f) => Object.keys(o || {}).every(f), cards = (l) => Array.isArray(l) && l.every((c) => has(T.cards, c)), men = (x) => has(T.talk, x), sc = (x) => sceneOf(T, x).length > 0;
  if (G.story !== T.id || !(G.ch >= 1 && G.ch <= 4) || !cards(G.all) || !G.rep.every((x) => REP[x] && sc(x))) return false;
  if (!all(G.box, (q) => T.qs.some((x) => x.id === q)) || (G.bell && !has(T.flash, G.bell))) return false;
  if (!Object.values(G.p).every((P) => has(T.rooms, P.room) && cards(P.got) && cards(P.fresh) && cards(Object.keys(P.done)) && P.skip.every(sc) && all(P.fl, (f) => has(T.flash, f)) && all(P.box, (q) => T.qs.some((x) => x.id === q))
    && all(P.seen, (k) => has(T.ix.spot, k)) && all(P.talk, men) && all(P.shown, (c) => has(T.cards, c) && all(P.shown[c], men)) && all(P.lies, (who) => men(who) && all(P.lies[who], (c) => !!replyOf(T, who, c, P.lies[who][c])?.breaks)))) return false;
  if (G.ph === 'scene') return !G.begun || (sc(G.scene.id) && G.scene.rest.every(sc) && has(AFTER, G.scene.then));
  if (G.ph === 'bell') return has(T.flash, G.bell);
  if (G.ph !== 'quiz') return ['look', 'ask', 'off'].includes(G.ph);
  const Q = G.quiz, ok = (q, id, v) => !!q && !!G.p[id] && validAns(G, id, q, v);
  if (Q.kind === 'show') return !!T.show[Q.i] && all(Q.ans, (id) => ok(T.show[Q.i], id, Q.ans[id].v));
  return !!T.checks[G.ch] && Object.values(Q.todo).every((l) => l.every((i) => T.checks[G.ch][i])) && all(Q.ans, (id) => all(Q.ans[id], (i) => ok(T.checks[G.ch][i], id, Q.ans[id][i])));
}
// もどす 時: 話は 始めから・「進んで よいか」の 返事を 待って いた 時は、調べる 所から
function storyBack(G) {
  Object.assign(G, { late: 0, left: null, why: 0 }); for (const P of Object.values(G.p)) P.off = 0;
  if (G.ph === 'scene') G.scene.done = {}; if (G.ph === 'ask') Object.assign(G, { ph: 'look', ask: null });
}

// ───── 土台へ わたす 形 ─────
function modeFor(T) {
  return {
    flat: true, check: (G) => storyFits(T, G), back: storyBack, where: (M) => (M.G.ch > 3 ? '推理ショー' : `第${M.G.ch}章「${chapterOf(T, M.G.ch).t}」`),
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
        const was = P.stall; P.stall += dt; HINT_AT.forEach((t, i) => { if (was < t && P.stall >= t) { if (!i) P.glow = 1; else { const n = (nowGoal(G, s.charId) || '').startsWith('flash:') ? Math.min(2, i) : i; if (P.lv < n) raise(M, s.charId, n); } } });
      }
      G.clock += dt; if (G.clock >= 500) { G.clock = 0; pushAll(M); }
    },
    last(M, done) { M.st.fin = done; const G = M.G; G.ch = 4; scenes(M, ['end'], 'end'); if (G.ph !== 'off') pushAll(M); },
  };
}
addStory(1, STORY1);
