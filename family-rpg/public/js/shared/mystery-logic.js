// 謎解きの扉・名探偵 … くじ・手がかりの 分け方・推理の 計算（画面も 通信も しらない。サーバーと 道具と テストが 使う）
//
// くじの 形（makeCase が かえす ふつうの データ。ぜんぶ 秘密。だれにも 送らない）
//   c 犯人 ／ way 方法 ／ t 本当の 時こく（slots の 番号） ／ f 見せかけの 時こく ／ role 人ごとの 役 ／ at 人ごとの いた 時こく
//   clues … 手がかり [{ id, kind, spot | by, title, text, short, who?, S?, key }] ／ own … 手がかり id → 気づける 人（charId）
// 推理の 決まり（文の 決まりは data/mystery-cases.js の CASE_RULES）
//   疑いが 晴れるのは ①事件の 時こくに ほかの 所に いた 記録が ある ②犯人に できた 事が その人には できない ③決め手の 2つが ほかの 1人を さす
import { CASES, CASE_SHAPE } from './data/mystery-cases.js';

const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => (v[k] ?? m));
// {S}ごろ → 9時ごろと10時ごろ（「第1幕と第3幕の間」の ように 読みまちがえない 形に する）
const fillS = (s, key, labels, list) => s.replace(new RegExp(`\\{${key}\\}(ごろ|の間)?`, 'g'), (m, x = '') => list.map((i) => labels[i] + x).join('と'));

export const caseOf = (G) => CASES[G.star];
export const personOf = (G, id) => caseOf(G).people.find((p) => p.id === id);
export const clueOf = (G, id) => G.clues.find((c) => c.id === id);

// 文の 中の {t} などを うめる
export function caseWords(G) {
  const C = caseOf(G), L = C.slots, w = { t: L[G.t], f: L[G.f], n: G.f + 1, c: personOf(G, G.c).name };
  if (G.swap) w.d = personOf(G, G.swap).name;
  return w;
}

// ---- くじ ----
export function makeCase({ star, rng, ids = ['solo'], force = {} }) {
  for (let n = 0; n < 200; n++) {
    const G = draw(star, rng, force);
    if (!G) continue;
    writeClues(G, rng, ids.length);
    if (shareClues(G, ids, rng)) return G;
  }
  throw new Error('mystery-case: くじが作れない ★' + star);
}

function draw(star, rng, force) {
  const C = CASES[star], shape = CASE_SHAPE[star], all = C.people.map((p) => p.id), N = C.slots.length;
  const c = force.c || rng.pick(all), P = C.people.find((p) => p.id === c);
  const way = force.way ?? rng.int(0, P.ways.length - 1);
  const t = rng.int(0, N - 1);
  const G = { star, c, way, t, f: t, trick: false, swap: null, trait: null, role: {}, at: {}, clues: [], own: {} };
  // 見せかけ（10回に 7回くらい）: 時こくが ずれて 見える ／ 仮面を 取りかえて いる
  G.trick = force.trick ?? rng.chance(0.7);
  const rest = rng.shuffle(all.filter((x) => x !== c));
  if (G.trick && C.swap) { G.swap = rng.pick(P.double); rest.splice(rest.indexOf(G.swap), 1); }
  else if (G.trick) {
    const gaps = C.fix.fake.text ? [-2, -1, 1, 2] : Object.keys(C.fix.fake).map(Number);
    const fs = gaps.map((g) => t + g).filter((x) => x >= 0 && x < N);
    if (!fs.length) return null;
    G.f = rng.pick(fs);
  }
  // 役
  G.role[c] = 'culprit';
  if (G.swap) G.role[G.swap] = 'double';
  if (shape.lone) {
    const ok = C.traits.filter((x) => !x.cant[c]);
    const T = rng.pick(ok);
    G.trait = T.id;
    const cand = rest.filter((x) => T.cant[x]);
    if (cand.length < shape.lone) return null;
    for (const x of cand.slice(0, shape.lone)) { G.role[x] = 'lone'; rest.splice(rest.indexOf(x), 1); }
  }
  for (let k = 0; k < shape.hide; k++) G.role[rest.pop()] = 'hide';
  for (const x of rest) G.role[x] = 'plain';
  if (!rest.length) return null;
  // いた 時こく: S … 言い分の 場所 ／ H … 「本当は」の 場所
  for (const id of all) {
    const r = G.role[id], S = [], H = [];
    for (let i = 0; i < N; i++) {
      if (i === t) { if (r === 'plain') S.push(i); else if (r === 'hide') H.push(i); continue; }
      if (r === 'culprit' && G.f !== t && i === G.f) { S.push(i); continue; }
      const v = rng.next();
      if (v < (r === 'plain' ? 0.45 : 0.5)) S.push(i);
      else if (r !== 'plain' && r !== 'double' && v < 0.75) H.push(i);
    }
    if (r === 'lone' && !H.length) { // 「本当は」の 所に いた 時こくは ある（事件の 時こくだけ 証人が いない）
      const i = rng.pick([...Array(N).keys()].filter((x) => x !== t));
      if (S.includes(i)) S.splice(S.indexOf(i), 1);
      H.push(i);
    }
    // 犯人の「本当は」は、まるごと うその 事も ある（いた 跡が 1つも ない）
    if (r === 'culprit') {
      if (rng.chance(0.3)) H.length = 0;
      else if (!H.length) { const i = rng.pick([...Array(N).keys()].filter((x) => x !== t && x !== G.f)); S.includes(i) && S.splice(S.indexOf(i), 1); H.push(i); }
    }
    G.at[id] = { S, H };
  }
  // 見せかけの 時こくを 信じると、犯人では ない だれかが あやしく 見える（まちがいの 道が ある）
  if (G.f !== t && !all.some((x) => x !== c && !G.at[x].S.includes(G.f) && !G.at[x].H.includes(G.f))) return null;
  // みんなの 記録が 同じ 時こくだけに ならない（記録を ならべた だけで 本当の 時こくが 分からない）
  if (all.filter((x) => G.role[x] === 'plain').every((x) => G.at[x].S.length === 1)) return null;
  return G;
}

// 人の 仮面が 見られた 時こく（取りかえた 時は、犯人の 仮面が 事件の 時こくにも 見られて いる）
export function seenS(G, id) {
  const S = G.at[id].S;
  return id === G.c && G.swap ? [...S, G.t].sort((a, b) => a - b) : S;
}
function slotText(G, o, S) {
  const L = caseOf(G).slots, N = L.map((_, i) => i).filter((i) => !S.includes(i));
  if (!S.length) return o.none;
  return fillS(o.yes, 'S', L, S) + (N.length && o.no ? fillS(o.no, 'N', L, N) : '');
}
const shortS = (G, who, place, S) => (S.length ? `${who}が${place}にいたのは、${S.map((i) => caseOf(G).slots[i]).join('と')}だけ` : `${who}は${place}に来ていない`);

const NAMED = 2; // 無実の 人の 名前つきの 品の 数
function writeClues(G, rng, n) {
  const C = caseOf(G), W = caseWords(G), T = C.traits.find((x) => x.id === G.trait), P = personOf(G, G.c), way = P.ways[G.way];
  const add = (c) => { G.clues.push(c); };
  // 物で 見つける か、だれかの 話で 聞く か（話す 人は 犯人では ない）
  const place = (id, kind, o, more, okBy = (x) => x !== G.c) => {
    const talk = o.by && okBy(o.by) && rng.chance(0.55);
    add({ id, kind, ...(talk ? { by: o.by } : { spot: o.spot }), title: o.title, text: fill(talk || !o.alt ? o.text : o.alt, W), short: o.short, ...more });
  };
  if (C.fix) {
    const F = C.fix, text = G.f === G.t ? F.same : F.fake.text || F.fake[G.f - G.t];
    add({ id: 'time', kind: 'time', spot: F.spot, title: F.title, text: fill(text, W), short: fill(F.short, W), key: 1 });
  }
  if (C.swap) {
    const X = C.swap, pair = G.swap ? rng.shuffle([G.c, G.swap]).map((x) => personOf(G, x)) : null;
    const w = pair ? { ...W, m1: pair[0].mask, m2: pair[1].mask, i1: pair[0].trace, i2: pair[1].trace } : W;
    add({ id: 'swap', kind: 'swap', spot: X.spot, title: X.title, text: fill(pair ? X.fake : X.same, w), short: fill(pair ? X.short.fake : X.short.same, w), key: 1 });
  }
  for (const p of C.people) {
    const r = G.role[p.id], S = seenS(G, p.id), H = G.at[p.id].H;
    const canTalk = p.w && G.role[p.w.by] === 'plain';
    const talk = canTalk && (n < 4 ? rng.chance(0.5) : false);
    const more = { who: p.id, S, key: r === 'culprit' ? 1 : 0 };
    const short = shortS(G, p.mask ? p.mask + 'の仮面' : p.name, p.o.place, S);
    if (!talk) add({ id: 'o:' + p.id, kind: 'o', spot: p.o.spot, title: p.o.title, text: p.o.pre + slotText(G, p.o, S), short, ...more });
    if (talk || (canTalk && n >= 4)) add({ id: 'w:' + p.id, kind: 'o', by: p.w.by, title: `${p.name}の事`, text: slotText(G, p.w, S), short, ...more });
    if (r !== 'plain' && r !== 'double') add({ id: 'p:' + p.id, kind: 'p', spot: p.p.spot, title: p.p.title, text: H.length ? fillS(p.p.yes, 'S', C.slots, H) : p.p.none, short: shortS(G, 'だれか', p.p.place, H).replace('だれかは', 'だれも'), who: p.id, S: H, key: r === 'culprit' ? 1 : 0 });
  }
  if (T) {
    add({ id: 'need', kind: 'need', spot: T.scene.spot, title: T.scene.title, text: T.scene.text, short: T.scene.short });
    for (const p of C.people) if (G.role[p.id] === 'lone') place('cant:' + p.id, 'cant', T.cant[p.id], { who: p.id });
  }
  add({ id: 'a', kind: 'a', spot: way.a.spot, title: way.a.title, text: way.a.text, short: way.a.short, key: 1 });
  place(`b:${G.c}`, 'b', way.b, { who: G.c, key: 1 });
  // 名前の 書いて ある 品は、犯人の ほかに 2人分（現場の 決め手 a とは 合わない）。同じ しゅるいの 事件の 物を 先に。その人の 疑いは、ほかの 手がかりで 必ず 晴れる
  const other = rng.shuffle(C.people.filter((p) => p.id !== G.c).flatMap((p) => p.ways.map((w) => [p, w]))).sort((x, y) => (y[1].w === way.w) - (x[1].w === way.w));
  for (const [p, w] of other) {
    if (G.clues.filter((c) => c.kind === 'b').length > NAMED) break;
    if (!G.clues.some((c) => c.title === w.b.title || (c.kind === 'b' && c.who === p.id))) place(`b:${p.id}`, 'b', w.b, { who: p.id });
  }
}

// ---- 推理の 計算 ----
// know … 知って いる 手がかりの id（'says:人' は「本当は」を 聞いた しるし）。のこって いる（まだ 疑いの 晴れない）人を かえす
// belief: true … 時計などの 仕掛けを 知らない 時は、見せかけを そのまま 信じる（まちがいの 道の 確かめ用）
export function suspectsLeft(G, know, { belief = false } = {}) {
  const C = caseOf(G), K = new Set(know), all = C.people.map((p) => p.id), N = C.slots.length;
  const time = C.swap || K.has('time') ? [G.t] : belief ? [G.f] : [...Array(N).keys()];
  const out = new Set();
  if (K.has('a') && K.has(`b:${G.c}`)) return [G.c]; // 決め手の 2つが そろった
  const been = {}; // 人 → いた 時こく
  const push = (id, S) => { (been[id] = been[id] || new Set()); for (const i of S) been[id].add(i); };
  for (const id of all) {
    if (K.has('o:' + id) || K.has('w:' + id)) {
      const S = seenS(G, id);
      if (id === G.c && G.swap && K.has('swap')) { push(id, G.at[id].S); push(G.swap, [G.t]); } // 取りかえた 仮面の 中は 別の 人
      else push(id, S);
    }
    if (K.has('p:' + id) && K.has('says:' + id)) push(id, G.at[id].H);
    if (K.has('need') && K.has('cant:' + id)) out.add(id);
  }
  for (const id of all) if (been[id] && time.every((i) => been[id].has(i))) out.add(id);
  return all.filter((x) => !out.has(x));
}
// その 手がかりを つきつけると「本当は」を 話す 人
export function breaks(G, clueId) {
  const c = clueOf(G, clueId);
  if (!c) return [];
  if (c.kind === 'o') return ['hide', 'lone', 'culprit', 'double'].includes(G.role[c.who]) && !c.S.includes(G.t) ? [c.who] : [];
  if (c.kind === 'swap') return G.swap ? [G.c, G.swap] : [];
  return [];
}
// 手がかりだけから 自分で たどれる 全部（つきつけて 聞ける 話も ふくむ）
export function withSays(G, ids) {
  const K = new Set(ids);
  for (const id of ids) for (const who of breaks(G, id)) if (G.role[who] !== 'double') K.add('says:' + who);
  return K;
}
export const allClueIds = (G) => G.clues.map((c) => c.id);

// ---- 手がかりを 分ける ----
export function shareClues(G, ids, rng) {
  if (ids.length === 1) { for (const c of G.clues) G.own[c.id] = ids[0]; return true; }
  for (let n = 0; n < 60; n++) {
    const own = {}, load = Object.fromEntries(ids.map((x) => [x, 0]));
    const put = (c, id) => { own[c.id] = id; load[id]++; };
    // 決め手に なる 物は はじめに 1つずつ（だれでも 最後に「決め手」を 出せる）
    const order = rng.shuffle(ids);
    const keys = rng.shuffle(G.clues.filter((c) => c.key));
    keys.forEach((c, i) => put(c, order[i % order.length]));
    for (const c of rng.shuffle(G.clues.filter((c) => !c.key))) {
      const min = Math.min(...ids.map((x) => load[x]));
      put(c, rng.pick(ids.filter((x) => load[x] === min)));
    }
    if (shareOk(G, own, ids)) { G.own = own; return true; }
  }
  return false;
}
export function shareOk(G, own, ids) {
  if (own.a === own[`b:${G.c}`]) return false;
  for (const p of caseOf(G).people) {
    const o = own['o:' + p.id] ?? own['w:' + p.id], q = own['p:' + p.id];
    if (q && o === q) return false; // 言い分を くずす 人と、その先を 確かめる 人は べつ
  }
  return ids.every((id) => {
    const K = withSays(G, Object.keys(own).filter((k) => own[k] === id));
    return suspectsLeft(G, K).length >= 2 && suspectsLeft(G, K, { belief: true }).length >= 2;
  });
}
// 人が 抜けた 時: いない 人の 分を 残った 人へ（少ない 人から）。もどった 人には 新しく 渡さない
export function moveClues(G, ids) {
  if (!ids.length) return [];
  const load = Object.fromEntries(ids.map((x) => [x, 0]));
  for (const k in G.own) if (load[G.own[k]] !== undefined) load[G.own[k]]++;
  const moved = [];
  for (const c of G.clues) if (load[G.own[c.id]] === undefined) {
    const to = ids.reduce((a, b) => (load[b] < load[a] ? b : a));
    G.own[c.id] = to; load[to]++; moved.push([c.id, to]);
  }
  return moved;
}

// ---- 証拠を つきつける ----
// said … その 人が もう「本当は」を 話したか。かえすのは { k, text }（k: conf 本当の話 ／ swap ／ relief ／ stuck ／ ok ／ shrug ／ dunno）
export function present(G, clueId, who, said = false) {
  const c = clueOf(G, clueId), p = personOf(G, who), r = G.role[who], W = caseWords(G);
  if (!c || !p) return null;
  if (breaks(G, clueId).includes(who)) return r === 'double' ? { k: 'swap', text: fill(p.swap, W) } : { k: 'conf', text: p.conf };
  if (c.who !== who) return { k: 'dunno', text: p.dunno };
  if (c.kind === 'o') return c.S.length === caseOf(G).slots.length ? { k: 'ok', text: '' } : { k: 'shrug', text: p.shrug };
  if (c.kind === 'p') return !said ? { k: 'conf', text: p.conf } : r === 'hide' ? { k: 'relief', text: p.relief } : { k: 'stuck', text: p.stuck };
  if (c.kind === 'cant') return { k: 'ok', text: '' };
  return { k: 'dunno', text: p.dunno };
}

// ---- みんなの 答え ----
// votes … { 人: { who, clue } }。いちばん 多い 人。同じ 数なら 決め手の 証拠が 合う 人の 多い方、それも 同じなら 先に 名前の 出た 方
export function fits(G, clueId, who) {
  const c = clueOf(G, clueId);
  if (!c) return false;
  if (c.kind === 'a') return who === G.c;
  if (c.kind === 'b') return who === G.c && c.who === who; // 無実の 人の 品では 決め手に ならない
  if (c.kind === 'swap') return !!G.swap && (who === G.c || who === G.swap);
  if (c.kind === 'o' && G.swap && c.who === G.c) return who === G.c; // 仮面だけが そこに いた
  if (c.kind === 'o' || c.kind === 'p') return c.who === who && !c.S.includes(G.t);
  return c.kind === 'time' && who === G.c && G.f !== G.t;
}
export function verdict(G, votes) {
  const list = Object.values(votes).filter((v) => v && v.who), n = {}, m = {};
  for (const v of list) { n[v.who] = (n[v.who] || 0) + 1; if (fits(G, v.clue, v.who)) m[v.who] = (m[v.who] || 0) + 1; }
  const who = Object.keys(n).sort((a, b) => n[b] - n[a] || (m[b] || 0) - (m[a] || 0))[0] || null;
  return { who, right: who === G.c, count: n };
}

// ---- 話 ----
export function openingLines(G) {
  const C = caseOf(G), way = personOf(G, G.c).ways[G.way], W = caseWords(G);
  return [...C.intro, C.cause[way.w], fill(C.seem, W)];
}
// 真相の 場面: [名前 | null, 文] の 並び
export function truthLines(G) {
  const C = caseOf(G), P = personOf(G, G.c), way = P.ways[G.way], W = caseWords(G), H = G.at[G.c].H;
  const say = (s) => (s[0] === '@' ? [P.name, s.slice(1)] : [null, s]);
  const lie = `${P.name}は、ずっと${P.o.place}にいたと話した。だが、${W.t}の記録に、その姿はなかった。`;
  const lie2 = H.length ? `「本当は${P.p.place}にいた」という話も、${W.t}の分だけは、うそだった。` : `「本当は${P.p.place}にいた」という話も、まるごとうそだった。`;
  return [
    [null, `犯人は、${P.job}の${P.name}。`],
    ...way.truth.map(say),
    [null, fill(G.trick ? C.timeTruth.fake : C.timeTruth.same, W)],
    [null, (G.swap ? '' : lie) + lie2],
    ...P.why.map(say),
    ...C.rise.map((s) => [null, fill(s, W)]),
  ];
}
export const endLines = (G) => caseOf(G).end.map((s) => [null, fill(s, caseWords(G))]);
