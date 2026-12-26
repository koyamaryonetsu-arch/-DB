// その場で 向きだけ かえる（家族ダンジョン ★5 の 案内役。帯の tn）: 歩かずに、押す たびに サーバーへ 向きを 送る（同じ 向きでも）
//   スティックも キーも controls.dir。まん中へ もどす・向きを かえる・はなして また 押す で 1回。連打は GAP まで まとめて、最後の 向きを 送る
const GAP = 300, ON = 0.4, OFF = 0.25;
// 今の 入れた 向き（ななめは 前の 向きを のこす）
export function dirOf(x, y, was = '') {
  const m = Math.hypot(x, y);
  if (m < (was ? OFF : ON)) return '';
  const k = was === 'left' || was === 'right' ? 1.25 : was ? 0.8 : 1; // 前の 向きの じくを すこし 強く
  return Math.abs(x) * k > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up';
}
export function turnOnly(f, controls, x, y) {
  if (!f.qs?.id || !f.qs.h?.tn) { f.turnSt = null; return false; }
  const st = (f.turnSt ||= { d: '', at: -1e9, want: false }), d = controls.canMove ? dirOf(x, y, st.d) : '';
  if (d && d !== st.d) { f.me.dir = d; st.want = true; }
  st.d = d;
  if (st.want && f.time - st.at >= GAP) {
    st.want = false; st.at = f.time;
    f.game.net.send({ t: 'move', x: +f.me.x.toFixed(3), y: +f.me.y.toFixed(3), dir: f.me.dir, moving: false, run: false, seq: f.game.posSeq, follow: !!f.game.follow, turn: 1 });
  }
  return true;
}
