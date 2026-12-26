// 1つの 職業の 技を、いじわるな 所で 使って、最後まで 行けるかを 見る（絵も 毎コマ かく。famact-play.js の まねの キャンバス）
//   ① 道で 使って すぐ 場面が 変わる ② ボスの 前で 使って すぐ 回線が 切れる → もどる ③ 使って いる 間に 全員 たおれる → もう一度 ④ 使って いる 間に ボスを たおす → ゴール
import { playSide, cutLine, comeBack } from './famact-play.js';

export async function jobRun(job, { n = 2, seed = 3, draw = true } = {}) {
  let step = 0, at = 0, casts = 0, seenByMate = 0, over = 0; const why = [];
  const go = (p) => { for (const q of p.ps) { const s = q.g.st; if (s && s.stage !== s.L.stages.length - 1) { const z = s.L.starts.at(-1); q.g.warp(z.x + s.me, z.y, true); } } };
  // 使えるまで くり返す（true … この コマの 前に、使えた）
  let c0 = -1; const cast = (p) => { if (c0 >= 0 && casts > c0) { c0 = -1; return true; } if (c0 < 0) c0 = casts; const s = p.ps[0].g.st; if (!s || s.down || s.float || s.cling || s.sks.some((q) => q.own)) return false; s.gp = 100; s.broke = 0; p.ps[0].force = true; return false; };
  const saw = (e) => { if (e[0] === 'S') casts++; };
  const next = (k) => { step++; at = k; };
  const r = await playSide({ n, seed, star: 1, up: 40, down: 40, skill: 0.6, draw, jobs: [job, 'warrior', 'priest'], maxMin: 4, saw, on: async (k, p) => {
    const st = p.run.st, a = p.ps[0].g.st, m = p.ps[1].g.st; if (!st || p.run.hall) return true;
    if (m?.sks.some((q) => !q.own && q.K.job === job)) seenByMate++;
    if (st.over) over++;
    if (step === 0 && k > 60 && a?.b.ground && cast(p)) next(k);
    else if (step === 1 && k === at + 14) { go(p); next(k); }
    else if (step === 2 && st.ph === 'boss' && k > at + 330 && cast(p)) next(k); // 前の 技から 4秒は おく
    else if (step === 3 && k === at + 16) { cutLine(p, 0); next(k); }
    else if (step === 4 && k === at + 70) { await comeBack(p, 0, { up: 40, down: 40, draw, saw, skill: 0.6 }); p.ps[0].force = false; next(k); }
    else if (step === 5 && a?.boss && k > at + 200 && cast(p)) next(k);
    else if (step === 6 && k === at + 12) { for (const q of p.ps) { const s = q.g.st; if (s && !s.down) { s.wall = 0; st.wall = 0; st.todo.length = 0; for (const o of st.ps.values()) o.inv = 0; s.hp = 1; for (const o of st.ps.values()) o.hp = 1; s.float = null; q.g.hurt(performance.now(), -1); } } next(k); }
    else if (step === 7 && st.tries > 1 && a?.tries > 1 && k > at + 120) { go(p); next(k); }
    else if (step === 8 && st.ph === 'boss' && a?.boss && k > at + 330) { if (cast(p)) next(k); }
    else if (step === 9 && st.ph === 'boss' && k > at + 6) st.boss.hp = 1;
    if (k > at + 1500 && step < 9) { why.push(`${step}で 止まった ph=${st.ph} over=${!!st.over} tries=${st.tries} down=${a?.down} hp=${[...st.ps.values()].map((o) => o.hp)}`); return false; }
  } });
  return { ok: r.ok && step === 9 && casts >= 4 && seenByMate > 0 && over > 0, step, casts, seenByMate, over, sec: r.sec, why, marks: r.marks };
}
