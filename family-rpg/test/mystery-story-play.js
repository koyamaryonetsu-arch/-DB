// 名探偵の ★1（物語）を 本物の サーバーの 世界で 遊ぶ 家族の まね。画面に 届いた 物（s と ev）だけを 使う
import { tick } from './mystery-play.js';
export const sy = (b) => b.msgs.filter((m) => m.t === 'my' && m.k === 'sy').pop()?.s ?? null;
export const evs = (b, e) => b.msgs.filter((m) => m.t === 'my' && m.k === 'ev' && (!e || m.e === e));
export const act = (b, a, o = {}) => { const n = b.msgs.length; b.send({ t: 'my', k: 'sy', a, ...o }); return b.msgs.slice(n).filter((m) => m.t === 'my' && m.k === 'ev').pop() || null; };
export const readAll = async (world, bots) => { for (let i = 0; i < 12; i++) { let any = false; for (const b of bots) { const s = sy(b); if (s?.scene && !s.scene.done && !b.s.away) { act(b, 'read', { no: s.scene.no }); any = true; } } if (!any) return; await tick(world, bots, 1); } };
// 今 押せる 物（届いた 物だけから）
export function moves(s) {
  if (!s || s.scene || s.ask || s.quiz) return [];
  const l = [], bell = s.flash.find((f) => f.force && !f.done);
  const pairs = (f) => { for (let i = 0; i < s.cards.length; i++) for (let j = i + 1; j < s.cards.length; j++) l.push(['flash', { id: f.id, c: [s.cards[i].id, s.cards[j].id] }]); };
  if (s.flash.some((f) => f.force)) { if (bell) pairs(bell); return l; }
  for (const o of s.spots) if (!o.seen) { if (o.parts) for (const q of o.parts) { if (!q.seen) l.push(['look', { spot: o.id, part: q.id }]); } else l.push(['look', { spot: o.id }]); }
  for (const c of s.cards) if (c.need) c.need.opts.forEach((_, i) => l.push(['say', { card: c.id, i }]));
  for (const p of s.people) { for (const t of p.topics) if (!t.seen) l.push(['talk', { who: p.id, topic: t.id }]); for (const c of s.cards) if (!c.shown?.includes(p.id)) l.push(['show', { who: p.id, card: c.id }]); }
  for (const f of s.flash) if (!f.done && f.ready) pairs(f);
  for (const r of s.rooms) if (r.id !== s.room) l.push(['go', { room: r.id }]);
  return l;
}
// 光って いる 所だけを 追いかける 人（ヒントだけで、最後まで 行けるか）
export function follow(s) {
  const g = s?.glow; if (!g || s.scene || s.ask || s.quiz) return null;
  if (g.room && g.room !== s.room) return ['go', { room: g.room }];
  if (g.need) { const c = s.cards.find((x) => x.id === g.need); return c?.need ? ['tryall', { card: g.need, n: c.need.opts.length }] : null; }
  if (g.flash) return ['pairs', { id: g.flash }];
  if (g.spot) return ['look', { spot: g.spot, ...(g.part ? { part: g.part } : {}) }];
  if (g.topic) return ['talk', { who: g.who, topic: g.topic }];
  if (g.card) return ['show', { who: g.who, card: g.card }];
  return g.next ? ['next', {}] : null;
}
export function doIt(b, mv) {
  if (!mv) return null; const [a, o] = mv;
  if (a === 'tryall') { let r; for (let i = 0; i < o.n; i++) { r = act(b, 'say', { card: o.card, i }); if (r?.ok) return r; } return r; }
  if (a === 'pairs') { const c = sy(b).cards; for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) { const r = act(b, 'flash', { id: o.id, c: [c[i].id, c[j].id] }); if (r?.ok) return r; } return null; }
  return act(b, a, o);
}
// 今の 問いに 答える。right … (s, quiz) → 答え
export function answerNow(b, pick) { const s = sy(b), q = s?.quiz; if (!q || q.done) return false; act(b, 'ans', { v: pick(s, q) }); return true; }
export const anyAnswer = (rnd) => (s, q) => (q.pick === 'both' ? [q.opts[Math.floor(rnd() * q.opts.length)].id, s.cards[Math.floor(rnd() * s.cards.length)].id] : q.pick === 'card' ? s.cards[Math.floor(rnd() * s.cards.length)].id : Math.floor(rnd() * q.opts.length));
export const goodAnswer = (T) => (s, q) => { const l = q.show ? T.show : T.checks[s.ch], x = l[q.i]; return q.pick === 'both' ? [x.opts.find((o) => o.ok).who, x.ok[0]] : q.pick === 'card' ? x.ok[0] : x.opts.findIndex((o) => o.ok); };
export const badAnswer = (T) => (s, q) => { const l = q.show ? T.show : T.checks[s.ch], x = l[q.i]; return q.pick === 'both' ? [x.opts.find((o) => !o.ok).who, x.ok[0]] : q.pick === 'card' ? s.cards.find((c) => !x.ok.includes(c.id)).id : x.opts.findIndex((o) => !o.ok); };
