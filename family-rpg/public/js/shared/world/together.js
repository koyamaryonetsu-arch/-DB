// 第5部 第3章 第4幕（第159回 物語の 係）: いっしょに いる 家族 みんなが 答える 1歩 ['together', { kind, … }]（サーバーの 側。画面は client/ui/together.js）
//   shout … 大きな ボタン 1つ（「おかえり！」など）。おした 人の 声が 1つずつ 出る / land … みんなが 1つずつ 名前の 案を 出す / pick … 案から 1つ（はじめた 人が 決める。ほかの 人は「これがいい！」の 手を 上げる）
//   ・家族を 止めない: 先へ 進むのに かならず 要るのは、はじめた 人の 答え だけ。ほかの 人は LIMIT まで 待つ（切れた 人・画面を 閉じた 人は 待たない）
//   ・はじめた 人が 切れた 時は、ふつうの 台本と 同じ（もどったら その 続きから。world/scripts.js の letGo）
import { LAND, cleanLandName, landEntry } from '../land-names.js';
import { landOf, putLandName } from './land.js';

export const LIMIT = { shout: 6000, land: 180000, pick: 0, stand: 20000 }; // はじめた 人が 答えた あと、ほかの 人を 待つ 長さ
const here = (run) => run.everyone.filter((m) => m.runId === run.id && m.inWorld);
const tell = (run, msg) => { for (const m of here(run)) run.world.send(m, { t: 'together', runId: run.id, n: run.n, ...msg }); };

// もどり値 … [{ id, name, v }]（答えた じゅん）。台本が 止まったら null
export async function together(run, o) {
  const r0 = await run.flush();
  if (r0.aborted) { run.abort(); return null; }
  const g = run.gather = { kind: o.kind, got: new Map(), skip: new Set(), votes: new Map(), left: 0, o };
  run.batch.push(['together', o]);
  const r = await run.flush();
  run.gather = null;
  if (r.aborted) { run.abort(); return null; }
  return Object.assign([...g.got.values()], { votes: g.votes });
}
// まだ 待つ 人
const slow = (run, g) => here(run).filter((m) => m !== run.init && !g.got.has(m.id) && !g.skip.has(m.id) && !m.away && !m.hidden);
function done(run) {
  const w = run.waiting;
  if (!w) return;
  run.waiting = null;
  tell(run, { end: true });
  w.resolve({});
}
function check(run) {
  const g = run.gather;
  if (!g || !run.waiting || !g.got.has(run.init.id)) return;
  if (!LIMIT[g.kind] || !slow(run, g).length) { done(run); return; }
  g.left ||= LIMIT[g.kind];
}
export function tickTogether(run, dt) {
  const g = run.gather;
  if (g?.o?.auto && run.waiting && (g.all = (g.all || 0) + dt) >= g.o.auto) { done(run); return; } // auto … だれも 押さない 時は、この ms で 進む（第6部）
  if (!g?.got.has(run.init.id)) return;
  if (g.left && (g.left -= dt) <= 0) { done(run); return; }
  check(run);
}
// 答え（world/scripts.js の ack から）。vote … 手を 上げた だけ（まだ 終わらない）
export function takeTogether(run, s, msg) {
  const g = run.gather;
  if (s.runId !== run.id || !run.everyone.includes(s)) return;
  if (msg.n !== undefined && msg.n !== run.n) { if (msg.again) run.sendLast(s, true); return; }
  if (s === run.init) for (const m of run.rejoin()) { g.skip.add(m.id); run.sendStage(m); } // 先に 歩いて いた 家族は、もう 答えなくて よい
  if (msg.vote !== undefined) {
    const i = Number(msg.vote);
    if (g.kind !== 'pick' || !(i >= 0 && i < g.o.ideas.length)) return;
    g.votes.set(s.id, { i, name: s.char.name });
    tell(run, { votes: [...g.votes.values()] });
    return;
  }
  if (g.got.has(s.id) || (g.kind === 'pick' && s !== run.init)) return;
  g.got.set(s.id, { id: s.id, name: s.char.name, v: typeof msg.choice === 'string' ? msg.choice.slice(0, 64) : Number(msg.choice) || 0 });
  tell(run, { by: s.char.name, ...(g.o.label ? { text: g.o.label } : {}), count: g.got.size, of: here(run).filter((m) => !m.away).length });
  check(run);
}
// もう 答えた 人・待たなくて よい 人は、見て いる だけ
export const watchTogether = (run, m) => run.gather.got.has(m.id) || run.gather.skip.has(m.id);

// ───── みんなで 1つの 名前 ─────
// 案を 1つに まとめる: [{ n, by: [名前…] }]。おまかせ（''）は、まだ だれも 出して いない 案から
export function gatherIdeas(key, got) {
  const out = [], add = (n, by) => { const e = out.find((q) => q.n === n); if (e) e.by.push(by); else out.push({ n, by: [by] }); };
  const wrote = got.map((a) => ({ name: a.name, n: cleanLandName(a.v || '') }));
  for (const a of wrote) if (a.n) add(a.n, a.name);
  for (const a of wrote) if (!a.n) add(LAND[key].ideas.find((n) => !out.some((q) => q.n === n)) || LAND[key].ideas[0], a.name);
  return out;
}
// のこすのは 1つと「またの名」1つ（今 ある 名前の 形の まま）。みんなの 案は run.ideas に（題で 出す）。もう 名前が ある 時は 聞かない。もどり値 … false は 台本が 止まった
export async function nameTogether(run, key) {
  const w = run.world, now = () => landEntry(key, landOf(w));
  if (now()) return true;
  const got = await together(run, { kind: 'land', key });
  if (!got) return false;
  const ideas = gatherIdeas(key, got);
  let i = 0, votes = new Map();
  if (ideas.length > 1) {
    const r = await together(run, { kind: 'pick', key, ideas });
    if (!r) return false;
    i = Math.max(0, Math.min(ideas.length - 1, Number(r[0]?.v) || 0)); votes = r.votes;
  }
  const hands = (k) => [...votes.values()].filter((v) => v.i === k).length;
  const second = ideas.map((e, k) => ({ e, k })).filter((q) => q.k !== i).sort((a, b) => hands(b.k) - hands(a.k) || a.k - b.k)[0]?.e;
  run.ideas = ideas;
  putLandName(w, key, ideas[i].n, ideas[i].by[0]); // ほかの 家族が 先に つけて いたら、その 名前が のこり、こちらは「またの名」
  if (second) putLandName(w, key, second.n, second.by[0]);
  return true;
}
