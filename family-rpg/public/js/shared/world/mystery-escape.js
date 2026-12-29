// 謎解きの扉の「脱出ゲーム」: 謎を 選んで 館に 置く・調べる・答え合わせ・見えない 床・ふむ 板（土台は mystery.js・謎の 作り方は shared/mystery-puzzles.js・場所は data/mystery-place-e.js）
//   G（この 冒険の 秘密。ふつうの データだけ）
//     gates … { 扉の id: { type 謎, mark 印, layer 段, p 謎の 中み（答えも）, open, miss まちがえた 数, till つぎに 試せる 時こく } }
//     clues … [{ id, gate, i 何まい目, spot 置いた 所, own 気づく 人, any だれでも 気づける（own が 画面を 放って いる）, seen 見つけた 人 }]
//   ・気づく 人: 1つの 謎の 手掛かりは、2人 いじょう いれば かならず 2人 いじょうに 分かれる。抜けた 人の 分は すぐ 残った 人へ（seats）
import { TYPES, WINDOW_TYPES, makePuzzle, mix, AZ } from '../mystery-puzzles.js';
import { MARKS } from '../data/mystery.js';
import { MONSTERS } from '../data/monsters.js';
import { MY_MODES } from './mystery.js';

export const FOG = ['何か気になる。', 'でも、自分には分からない…'];
const WAIT = [4000, 7000, 10000, 15000, 20000]; // まちがえた あと 待つ 時間
const range = (n) => Array.from({ length: n }, (_, i) => i);
const layerOf = (P, id) => P.flow.findIndex((l) => l.includes(id));
// いま 入れる 部屋（開いた 扉の 先も）
export const openRooms = (P, G) => [...P.first, ...P.gates.filter((g) => g.to && G.gates[g.id].open).map((g) => g.to)];
const ready = (P, G, id) => P.flow.slice(0, layerOf(P, id)).every((l) => l.every((q) => G.gates[q].open)); // その 謎の 手掛かりが、もう 全部 手の とどく 所に ある

// ───── くじ ─────
export function makeEscape({ star, ids, rng, place: P, past = new Set() }) {
  const G = { star, gates: {}, clues: [], own: 0, memo: [], plate: {}, walk: {}, crack: null, shut: 0 }, marks = mix(rng, range(MARKS.length)), used = new Set(), taken = new Set();
  let rooms = [...P.first], fresh = [...P.first], front = [];
  P.flow.forEach((layer, L) => {
    const here = [];
    for (const id of layer) {
      const floor = P.path?.gate === id && rng() < 0.6 ? 'path' : P.plates?.gate === id && rng() < 0.5 ? 'plate' : '';
      const free = WINDOW_TYPES.filter((k) => !used.has(k)), type = floor || mix(rng, free.filter((k) => !past.has(k)).length ? free.filter((k) => !past.has(k)) : free)[0];
      used.add(type);
      const p = makePuzzle(type, rng, star, type === 'path' ? P.path : { n: P.plates?.at.length });
      G.gates[id] = { type, mark: marks[Object.keys(G.gates).length], layer: L, p, open: false, miss: 0, till: 0 };
      p.clues.forEach((_, i) => here.push({ gate: id, i }));
    }
    // 置く 所: 新しく 入れる 部屋から 先に
    const spots = P.spots.filter((q) => rooms.includes(q.room) && !taken.has(q.id)), a = mix(rng, spots.filter((q) => fresh.includes(q.room))), b = mix(rng, spots.filter((q) => !fresh.includes(q.room))), l = [...a, ...b];
    if (l.length < here.length) throw new Error(`置く所が足りない ${P.name} ${L}`);
    // すぐ 手前の どの 扉の 先にも、1つは 置く（扉を 1つ 解かずに 先へ 行けない ように）
    front.forEach((room, k) => { const j = l.findIndex((q, i) => i >= k && q.room === room); l.splice(k, 0, ...l.splice(j, 1)); });
    mix(rng, here).forEach((c, k) => { taken.add(l[k].id); G.clues.push({ id: `k${G.clues.length}`, ...c, spot: l[k].id, own: '', seen: [] }); });
    fresh = layer.map((id) => P.gates.find((g) => g.id === id).to).filter(Boolean); front = fresh; rooms = [...rooms, ...fresh];
  });
  G.memo = [...used];
  share(G, ids);
  return G;
}
// 気づく 人を 決める・付け直す。返す: [新しく 気づける 物が ふえた 人, 置いた 所]
export function share(G, ids) {
  if (!ids.length) return [];
  const got = [], open = G.clues.filter((c) => !G.gates[c.gate].open), load = (id) => open.filter((c) => c.own === id).length, give = (c, id) => { c.own = id; got.push([id, c.spot]); };
  for (const gate of Object.keys(G.gates)) {
    const l = open.filter((c) => c.gate === gate); if (!l.length) continue;
    const mine = (id) => l.filter((c) => c.own === id).length, least = (list) => list.reduce((a, b) => (mine(b) - mine(a) || load(b) - load(a)) < 0 ? b : a), turn = [...ids.slice(G.own % ids.length), ...ids.slice(0, G.own % ids.length)];
    for (const c of l) if (!ids.includes(c.own)) { give(c, least(turn)); G.own++; }
    // 入ったばかりの 人にも（まだ だれも 見つけて いない 分から）。1人だけが 全部 気づく 形に しない
    for (const id of ids) if (!mine(id)) { const from = l.filter((c) => mine(c.own) > 1).sort((a, b) => a.seen.length - b.seen.length || mine(b.own) - mine(a.own))[0]; if (from && (!from.seen.length || new Set(l.map((c) => c.own)).size < 2)) give(from, id); }
  }
  return got;
}

// ───── 窓 ─────
const devId = (id) => `dev:${id}`;
const gateDev = (P, g, G) => (G.gates[g.id].type === 'path' ? [P.path.board[0] + 0.5, P.path.board[1] + 0.9] : g.dev);
const doorName = (g, P) => (g.to ? `${P.rooms[g.to].name}の扉` : P.exitName);
function devCard(M, g, more = []) {
  const G = M.G, q = G.gates[g.id], T = TYPES[q.type], wait = Math.max(0, q.till - M.now());
  if (q.open) return { id: devId(g.id), title: T.name, mark: q.mark, art: [T.dev, { place: M.st.key, open: true }], lines: ['もう解けている。', `${doorName(g, M.place)}は、開いている。`] };
  const far = ready(M.place, G, g.id) ? [] : ['（手掛かりは、まだ開いていない部屋にもありそうだ）'];
  return { id: devId(g.id), title: T.name, mark: q.mark, art: [T.dev, { place: M.st.key }], lines: [...q.p.say, ...far], sub: `${doorName(g, M.place)}の仕掛け`, ui: { ...q.p.ui, ...(wait ? { wait } : {}), miss: q.miss }, ...(more.length ? { say: more } : {}), words: q.p.clues[0].words };
}
const clueCard = (G, c) => { const q = G.gates[c.gate], k = q.p.clues[c.i]; return { id: c.id, mark: q.mark, note: 1, lines: k.lines, ...(k.view ? { view: k.view } : {}), words: k.words, ...(q.open ? { done: 1 } : {}) }; };
const mine = (c, id) => c.own === id || !!c.any; // 気づける か

function open(M, g, by) {
  const G = M.G, q = G.gates[g.id], P = M.place, n = P.gates.filter((x) => G.gates[x.id].open).length + 1;
  q.open = true; M.solved(q.mark); M.step(); M.sfx('sparkle');
  for (const id of M.ids()) if (M.st.who.get(id)?.card?.id === devId(g.id)) M.card(id, null);
  if (g.to) { M.sfx('door'); M.say(`${doorName(g, P)}が開いた！`, 5000); return; }
  M.scene([...P.out.map((t) => [null, t]), [MONSTERS[`my_g${M.star}`]?.name || '番人', P.boss_say]], 'boss');
}

// ───── 床の しかけ ─────
//   いつも どこか 1つの 床板の 上に いる（さかい目の 安全な 帯は ない）。となりへは EDGE だけ 深く 入った 時に うつる … ふちが ふらついても 落ちない。
//   さかい目の 上を まっすぐ 進んでも、もとの 列の 次の 段へ 入った ことに なる ので、ちがえば 落ちる。角を 少し 切った 時の ため、SLIP の 間だけ 待つ
const EDGE = 0.35, SLIP = 220, DEEP = 0.75;
// w … { e 今の 床板（-1 … 外）, ok さいごに いた 正しい 床板, t 正しくない 所に いる 時間 }。返す: 落ちるか
export function stepPath(A, ans, w, [x, y], dt) {
  const fx = Math.max(0, Math.min(A.w * 2 - 0.001, x - A.at[0])), fy = y - A.at[1], H = A.h * 2, was = w.e ?? -1, off = x < A.at[0] - 1 || x > A.at[0] + A.w * 2 + 1;
  if (off || (was < 0 ? fy < EDGE || fy > H - EDGE : fy < -EDGE || fy > H + EDGE)) { Object.assign(w, { e: -1, ok: -1, t: 0 }); return false; }
  const axis = (k, f, n) => (k >= 0 && f > k * 2 - EDGE && f < k * 2 + 2 + EDGE ? k : Math.max(0, Math.min(n - 1, Math.floor(f / 2)))), [ox, oy] = was < 0 ? [-1, -1] : [was % A.w, Math.floor(was / A.w)], cx = axis(ox, fx, A.w), cy = axis(oy, fy, A.h);
  const j = ans.indexOf(w.ok ?? -1), at = Math.floor(fx / 2) + Math.max(0, Math.min(A.h - 1, Math.floor(fy / 2))) * A.w;
  w.e = j >= 0 && at === ans[j + 1] ? at : cx + cy * A.w; const i = ans.indexOf(w.e); // 道の 次の 床板へは、ふちを こえたら すぐ
  if (i >= 0 && (j < 0 ? was < 0 : Math.abs(i - j) <= 2)) { w.ok = w.e; w.t = 0; return false; }
  w.t = (w.t || 0) + dt;
  const [gx, gy] = j < 0 ? [cx, cy] : [w.ok % A.w, Math.floor(w.ok / A.w)], deep = Math.max(gx * 2 - fx, fx - gx * 2 - 2, gy * 2 - fy, fy - gy * 2 - 2);
  return w.t >= SLIP || deep > DEEP;
}
export const cellName = (A, c) => `${AZ[c % A.w]}${Math.floor(c / A.w) + 1}`;
function tickPath(M, dt) {
  const G = M.G, A = M.place.path, q = A && G.gates[A.gate]; if (q?.type !== 'path' || q.open) return;
  for (const { charId: id, away } of M.sess()) {
    const p = M.at(id), w = (G.walk[id] ||= {}); if (away || !p || !stepPath(A, q.p.ans, w, p, dt)) continue;
    G.crack = { c: w.e, till: M.now() + 1600 }; delete G.walk[id]; G.shut = M.now() + 4000;
    M.sfx('break'); M.pop(p[0], p[1] - 1, 'バキッ！', 1000);
    M.put(id, A.at[0] + A.w, A.at[1] + A.h * 2 + 1.6);
  }
}
function tickPlates(M, dt) {
  const G = M.G, A = M.place.plates, q = A && G.gates[A.gate]; if (q?.type !== 'plate' || q.open || !ready(M.place, G, A.gate)) return;
  const now = M.now(), ids = M.ids(), hold = ids.length >= q.p.pub.need ? 2500 : 10000, ps = ids.map((id) => M.at(id)).filter(Boolean);
  A.at.forEach(([x, y], i) => {
    const b = (G.plate[i] ||= { on: 0, till: 0 }), at = ps.some((p) => Math.hypot(p[0] - x, p[1] - y) < 0.85);
    b.on = at ? b.on + dt : 0; // 通り過ぎた だけでは しずまない
    if (now < q.till) { b.till = 0; return; }
    if (b.on > 450) { if (b.till < now) M.sfx('switch'); b.till = now + hold; }
  });
  const down = A.at.map((_, i) => i).filter((i) => G.plate[i].till > now);
  if (down.length < q.p.pub.need) { G.bad = 0; return; }
  if (JSON.stringify(down) === JSON.stringify(q.p.ans)) { open(M, M.place.gates.find((g) => g.id === A.gate)); return; }
  G.bad = (G.bad || 0) + dt;
  if (G.bad > 700) { G.bad = 0; q.miss++; q.till = now + 5000; for (const b of Object.values(G.plate)) b.till = 0; M.sfx('miss'); M.say('板が、全部もどってしまった。違う組のようだ…', 3500); }
}

// ───── ヒント（1 どこを 見るか → 2 考え方 → 3 一部 → 4 答え）─────
function hint(M, id, lv) {
  const G = M.G, P = M.place, g = P.gates.filter((x) => !G.gates[x.id].open && ready(P, G, x.id)).sort((a, b) => layerOf(P, a.id) - layerOf(P, b.id))[0]; if (!g) return null;
  const q = G.gates[g.id], left = G.clues.find((c) => c.gate === g.id && mine(c, id) && !c.seen.includes(id)), spot = left && P.spots.find((s) => s.id === left.spot), t = `${MARKS[q.mark]}の印の仕掛け`;
  if (lv < 3 && spot) return { title: t, lines: lv < 2 ? [`${P.rooms[spot.room].name}に、自分だけが気づける物が、まだある。`] : [`${P.rooms[spot.room].name}の「${spot.name}」を調べてみよう。`] };
  if (lv < 2) return { title: t, lines: ['自分の手掛かりは、もう全部見つけた。', 'みんなの手掛かりを、チャットで集めよう。'] };
  return { title: t, lines: [q.p.hints[lv - 2]] };
}

// ───── 続きの 記録（mystery-save.js）─────
const isNums = (l) => Array.isArray(l) && l.every((x) => Number.isInteger(x));
// 今の 版の 館と 合うか
function check(G, P) {
  const ids = P.gates.map((g) => g.id), has = (o, k) => Object.hasOwn(o, k);
  return Object.keys(G.gates).length === ids.length && ids.every((id) => {
    const q = has(G.gates, id) && G.gates[id]; if (!q || !has(TYPES, q.type) || !MARKS[q.mark] || !q.p?.ui || !q.p.clues.length || q.p.hints.length < 3) return false;
    return (q.type !== 'path' || (P.path?.gate === id && isNums(q.p.ans) && q.p.ans.every((c) => c < P.path.w * P.path.h))) && (q.type !== 'plate' || (P.plates?.gate === id && q.p.ui.syms.length === P.plates.at.length));
  }) && ids.every((id) => G.gates[id].p.clues.every((_, i) => G.clues.filter((c) => c.gate === id && c.i === i).length === 1)) && G.clues.every((c) => P.spots.some((s) => s.id === c.spot) && has(G.gates, c.gate) && Array.isArray(c.seen));
}
// もどす 時: 時こくで 持って いる 物を 直す・立って いた 所は 忘れる
function back(G, d) {
  for (const q of Object.values(G.gates)) if (q.till) q.till += d;
  if (G.shut) G.shut += d; G.crack = null; G.walk = {}; G.plate = {}; G.bad = 0;
}

MY_MODES.escape = {
  make: makeEscape, check, back, then: { boss: (M) => M.boss() },
  where: (M) => `開いた扉${M.place.gates.filter((g) => M.G.gates[g.id].open).length}／${M.place.gates.length}`,
  seats(M, ids) { const got = share(M.G, ids); if (M.G.told) for (const id of new Set(got.map((q) => q[0]))) M.gain(id, got.filter((q) => q[0] === id).map((q) => q[1])); M.G.told = 1; },
  // 画面を 放って ある 人の 分を、残った 人も 気づける ように（その 人の 分も そのまま）
  idle(M, who) { const l = M.G.clues.filter((c) => c.own === who && !c.any && !M.G.gates[c.gate].open); for (const c of l) c.any = 1; for (const id of M.ids()) if (id !== who) M.gain(id, l.filter((c) => !c.seen.includes(id)).map((c) => c.spot)); },
  spots(M) {
    const G = M.G, P = M.place, l = [];
    for (const g of P.gates) {
      const q = G.gates[g.id], T = TYPES[q.type];
      l.push({ id: `door:${g.id}`, at: g.at, w: g.w, wall: 1, name: g.to ? '扉' : P.exitName });
      if (q.type === 'path') { l.push({ id: devId(g.id), at: gateDev(P, g, G), name: '床の案内板' }, { id: `lever:${g.id}`, at: [P.path.lever[0] + 0.5, P.path.lever[1] + 0.9], name: 'レバー' }); } else l.push({ id: devId(g.id), at: q.type === 'plate' ? g.dev : g.dev, w: 1.4, name: T.name });
    }
    return l;
  },
  look(M, id, s) {
    const G = M.G, P = M.place, [k, gid] = s.id.split(':'), g = gid && P.gates.find((x) => x.id === gid);
    if (g) {
      const q = G.gates[gid];
      if (k === 'dev') return devCard(M, g);
      if (k === 'lever') { if (!q.open) open(M, g, id); return null; }
      return { id: s.id, title: doorName(g, P), mark: q.mark, art: ['door', { place: M.st.key, open: q.open }], lines: q.open ? ['開いている。'] : ['固く閉まっている。', `${MARKS[q.mark]}の印がある。同じ印の仕掛けを解けば、開きそうだ。`] };
    }
    const c = G.clues.find((x) => x.spot === s.id);
    if (!c) return { lines: [s.line] };
    if (!mine(c, id) && !c.seen.includes(id)) return G.gates[c.gate].open ? { lines: ['もう、気になる所はない。'] } : { lines: FOG, fog: 1 };
    const fresh = !c.seen.includes(id); if (fresh) c.seen.push(id);
    return { ...clueCard(G, c), ...(fresh ? { fresh: 1 } : {}) };
  },
  act(M, id, a, v, cid) {
    const g = cid.startsWith('dev:') && M.place.gates.find((x) => devId(x.id) === cid), q = g && M.G.gates[g.id];
    if (!q || a !== 'try' || q.open) return null;
    if (M.now() < q.till) return devCard(M, g, ['まだ動かない。少し待とう。']);
    if (JSON.stringify(v ?? null).length > 400 || !TYPES[q.type].check(q.p, v)) { q.till = M.now() + WAIT[Math.min(q.miss, WAIT.length - 1)]; q.miss++; return devCard(M, g, ['違うようだ…']); }
    open(M, g, id);
    return null;
  },
  objs(M) {
    const G = M.G, P = M.place, l = [], now = M.now();
    for (const g of P.gates) {
      const q = G.gates[g.id], T = TYPES[q.type], done = q.open ? '~done' : '', [x, y] = gateDev(P, g, G);
      l.push({ id: `g_${g.id}`, s: `${g.to ? 'mys_door' : 'mys_exit'}${q.open ? '~open' : ''}`, x: g.at[0], y: g.at[1] });
      if (!q.open) l.push({ id: `m_${g.id}`, s: `mys_mark~${q.mark}`, x: g.at[0], y: g.at[1] + 0.02, z: 2.1 });
      l.push({ id: `d_${g.id}`, s: `mys_${q.type === 'path' ? 'board' : T.dev}${q.type === 'path' ? '' : done}`, x, y }, { id: `n_${g.id}`, s: `mys_mark~${q.mark}`, x, y: y + 0.02, z: 1.7 });
      if (q.type === 'path') {
        const A = P.path;
        l.push({ id: 'pl', s: `mys_dev_lever${done}`, x: A.lever[0] + 0.5, y: A.lever[1] + 0.9 });
        for (let c = 0; c < A.w * A.h; c++) l.push({ id: `f${c}`, s: `mys_l_${!q.open && G.crack?.c === c && G.crack.till > now ? 'pit' : q.open ? 'panel~on' : 'panel'}`, x: A.at[0] + (c % A.w) * 2 + 1, y: A.at[1] + Math.floor(c / A.w) * 2 + 1 });
      }
      if (q.type === 'plate') P.plates.at.forEach(([px, py], i) => l.push({ id: `t${i}`, s: `mys_l_plate~${q.p.ui.syms[i]}${q.open || G.plate[i]?.till > now ? 'on' : ''}`, x: px, y: py }));
    }
    return l;
  },
  block(M) {
    const G = M.G, P = M.place, l = P.gates.filter((g) => !G.gates[g.id].open).flatMap((g) => g.cells), A = P.path;
    if (A && G.gates[A.gate].type === 'path' && !G.gates[A.gate].open && G.shut > M.now()) for (let x = 0; x < A.w * 2; x++) l.push([A.at[0] + x, A.at[1] + A.h * 2 - 1]); // ぬけた 後は、床板が もどるまで 少し 待つ
    return l;
  },
  hud(M, id) {
    const G = M.G, P = M.place, n = P.gates.filter((g) => G.gates[g.id].open).length, A = P.path, t = A && !G.gates[A.gate].open ? G.walk[id]?.e ?? -1 : -1;
    return { s: t >= 0 ? `今、${cellName(A, t)}の床板の上` : `開いた扉　${n}／${P.gates.length}` };
  },
  hint,
  tick(M, dt) {
    if (!M.G.intro) { M.G.intro = 1; M.scene([...M.place.intro, '調べた事は、自分の手帳にだけ残る。\nほかの人が何を見つけたかは、分からない。', 'チャットで伝え合って、答えを出そう！'].map((t) => [null, t]), 'none'); return; }
    tickPath(M, dt); tickPlates(M, dt);
  },
};
