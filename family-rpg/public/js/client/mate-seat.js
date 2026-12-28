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
    if (q && !own) out.push({ ...p, x: q[0], y: q[1], dir: S.dir, mv: 0, at: undefined, far: !here });
    else if (here) out.push(p);
  }
  return out;
}
// 自分を かくす 場面（昔の 話 など）: まだ サーバーが 先に いる 人も いっしょに かくす（前と 同じ 見え方）
export const mateHidden = (f, o) => !!(f.hideMe && o.far);
