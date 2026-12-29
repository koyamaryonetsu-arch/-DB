// 台本の ['teleport'] の あと、家族を その 場面の 所に 立たせる（client/field.js・client/ui/script.js）。DOM を 使わない（test/mate-seat.test.js）
//   サーバーは 台本を ひとまとめで 送るので、画面が まだ 前の 場面でも、サーバーの 上では もう 後の 場面の 所に いる。
//   とどいた いち（snap）を そのまま 使うと、場面の 間 ずっと 家族が 見えない（べつの 地図）・まだ 行って いない 所に いる（同じ 地図）。
//   ['teleport'] には 全員の 立つ 所が 入って いるので、台本の 間は それを 使う。台本が 終わったら、いつもの とどいた いちに もどる
export function seatMates(f, map, seats, dir, sid) {
  const l = (seats || []).filter((e) => e[0] !== sid);
  f.mateSeat = l.length ? { map, dir: dir || 'down', at: new Map(l.map((e) => [e[0], [e[1], e[2]]])) } : null;
  for (const e of l) f.others.delete(e[0]); // 前の 所から すべらせない
  if (f.mateSeat && f.lastSnap) f.noteOthers(matesNow(f, f.lastSnap));
}
// とどいた 人の ならび → 画面に 出す ならび
export function matesNow(f, msg) {
  const S = f.mateSeat, here = msg.map === f.mapId;
  if (S && (S.map !== f.mapId || (here && !f.game.busy))) f.mateSeat = null; // 台本が 終わった・ほかの 地図へ 出た
  if (!f.mateSeat) return here ? msg.players : null;
  const out = [];
  for (const p of msg.players) {
    const q = S.at.get(p.sid);
    if (q && q.length < 3) q.push(p.at); // 歩いた 時の 時計（自分で 歩くと かわる。台本で うつされても かわらない。mv は 歩きながら 台本に 入ると のこるので 見ない）
    const own = q && q[2] !== p.at; if (own) S.at.delete(p.sid); // もう 自分で 歩いて いる 人（先に 放された・入り直した）
    if (q && !own) out.push({ ...p, x: q[0], y: q[1], dir: q.dir || S.dir, mv: q.mv || 0, at: undefined, far: !here });
    else if (here) out.push(p);
  }
  return out;
}
// 自分を かくす 場面（昔の 話 など）: まだ サーバーが 先に いる 人も いっしょに かくす（前と 同じ 見え方）
export const mateHidden = (f, o) => !!(f.hideMe && o.far);

// 第6部: 台本の 間に、家族が 1人ずつ べつの 所へ 歩く（['walk18', [[sid, x, y, むき], …]]。world/stand18.js）。もどり値 … 歩き終わりの Promise
export function walkMates(f, list, sid) {
  f.walk18?.done(); const S = f.mateSeat, go = [];
  for (const [id, x, y, dir] of list || []) { if (id === sid) go.push({ me: true, x, y, dir }); else if (S?.at.has(id)) go.push({ q: S.at.get(id), x, y, dir }); }
  if (!go.length) return Promise.resolve();
  return new Promise((r) => { f.walk18 = { go, map: f.mapId, t: 0, done: () => { f.walk18 = null; r(); } }; });
}
const WALK = 2.1; // 1びょうに 何マス
export function stepWalk18(f, sec) { // field.update から
  const w = f.walk18; if (!w) return; if (w.map !== f.mapId || (w.t += sec) > 9) { w.done(); return; }
  let left = 0;
  for (const g of w.go) {
    const o = g.me ? { x: f.me.x, y: f.me.y } : { x: g.q[0], y: g.q[1] }, dx = g.x - o.x, dy = g.y - o.y, d = Math.hypot(dx, dy), k = Math.min(1, (WALK * sec) / (d || 1)), end = d < 0.02, dir = end ? g.dir || 'up' : Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
    if (!end) left += 1; const x = o.x + dx * k, y = o.y + dy * k;
    if (g.me) Object.assign(f.me, { x, y, dir, moving: !end }); else { g.q[0] = x; g.q[1] = y; g.q.dir = dir; g.q.mv = end ? 0 : 1; }
  }
  if (f.mateSeat && f.lastSnap) f.noteOthers(matesNow(f, f.lastSnap));
  if (!left) w.done();
}
