// 第5部 第2章の より道（第158回）の 画面の 側: 溶岩すべり大会（計算は shared/c16side.js・サーバーは world/qv-scenes-c16side.js）
//   ・前へ 進む 分は「スタート」からの 本当の 時間だけで 決める（コマの 数・回線の 速さで かわらない。止まった 画面は、次の コマで 追いつく）
//   ・操作は 左右だけ（前・後ろは 見ない）。岩・水晶は 自分の 画面で 決めて、数だけ 送る
import { RACE16, course16, makeRun16, stepRun16, yOf16, lane16 } from '../shared/c16side.js';

const { Y0, SIDE, LEN, V } = RACE16;
export const race16On = (f) => !!f.map?.race16 && !!f.qs?.rc && f.qs.rc[0] !== 'end' && !f.game.battle;
const clock = () => performance.now();
const NOTE = [523, 587, 659, 784, 880];

// field.js の update から。true … 自分は カメの 上（歩く・ついていく・すべる を しない）
export function stepRace16(f, dt, controls) {
  if (!race16On(f) || !f.me) { f.race16 = null; return false; }
  const [ph, ms0, seed, key, lost, n] = f.qs.rc, me = f.me, now = clock(); let r = f.race16;
  if (!r || r.key !== key) r = f.race16 = { key, C: course16(seed), R: makeRun16(me.x, lost), n0: n, t0: null, sent: '', at: 0, last: now, combo: 0 };
  const side = controls.canMove && !f.game.sky?.blocksMove?.() ? Math.max(-1, Math.min(1, controls.dir.x || 0)) : 0, x = me.x + side * SIDE * Math.min(100, dt) / 1000, frame = now - r.last; r.last = now;
  // 会話を 読み終わって 川が 見えたら 知らせる（サーバーは 全員の 知らせを 待って 数え始める）。始まっても 見て いる 会話が のこって いたら、のこりを 飛ばす
  const S = f.game.script;
  if (ph === 'ready') { if (!S?.running && !f.game.busy && now - r.at > 500) { r.at = now; f.game.net.send({ t: 'race16', k: key, r: 1 }); } } else if (S?.running) S.skipForBattle();
  me.moving = false; me.running = false; me.dir = 'up';
  if (ph !== 'go') { const [a, b] = lane16(0); if (Math.abs(me.y - Y0) < 2) me.x = Math.max(a, Math.min(b, x)); r.R.x = me.x; return true; }
  if (r.t0 === null) { r.t0 = now - ms0; r.R.x = me.x; if (ms0 > 1500) r.R.d = Math.max(0, Math.min(LEN, V * (ms0 - r.R.lost) / 1000)); } // つなぎ直した 人は、今の 所から
  const o = stepRun16(r.R, r.C, now - r.t0, x, frame), A = f.game.audio;
  me.x = r.R.x; me.y = yOf16(r.R.d);
  if (o.hit >= 0) { r.combo = 0; r.bump = now; A?.sfx?.('dig'); }
  for (let i = 0; i < Math.min(2, o.took.length); i++) A?.tone?.(NOTE[r.combo++ % 5], 0.16, { type: 'triangle', vol: 0.12, delay: i * 0.05 });
  if (r.R.fin && !r.done) { r.done = true; A?.sfx?.('sparkle'); }
  const msg = { n: r.n0 + r.R.got.size, l: r.R.lost, h: r.R.hits.size, f: r.R.fin }, s = JSON.stringify(msg);
  if ((s !== r.sent && (now - r.at > 180 || msg.f)) || (msg.f && now - r.at > 600)) { r.sent = s; r.at = now; f.game.net.send({ t: 'race16', k: key, ...msg }); }
  return true;
}
// 自分が 取った 水晶・こえた 岩は、自分の 画面から きえる
export function hid16(f, id) {
  const r = f.race16; if (!r || (id[0] !== 'g' && id[0] !== 'k')) return false; const i = Number(id.slice(1));
  return id[0] === 'g' ? r.R.got.has(i) : r.R.hits.has(i) && clock() - (r.bump || 0) > 260;
}
// カメラ: 前の 方を 見る
export const look16 = (f) => (race16On(f) ? { x: f.me.x * 0.55 + RACE16.MID * 0.45, y: f.me.y - 3.2 } : null);
export const zoom16 = (f) => (race16On(f) ? 1.35 : 1);
