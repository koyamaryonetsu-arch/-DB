// 第6部の 人に 書いた 設定が、地図の 人に ちゃんと のこって いるか（c18-npc-opts.test.js から: node --import ./test/npc-opts-hook.mjs [--import 幕を 開ける hook] test/c18-npc-opts.mjs [bad]）
//   npc() は 決まった 名前（dir・wander・show・pal・solid・big）だけを 写す。ほかの 物（deco・lift・noShadow・fuura18 など）は、書いた 所で 足さないと、だまって すてられる
const { MAPS } = await import('../public/js/shared/maps/index.js'), { npc } = await import('../public/js/shared/maps/npc.js');
const on = new Map(Object.values(MAPS).flatMap((m) => (m.npcs || []).map((n) => [n, m.id]))), same = (a, b) => (a || undefined) === (b || undefined) || JSON.stringify(a) === JSON.stringify(b);
if (process.argv[2] === 'bad') { const m = Object.values(MAPS)[0], n = npc('zz', 'x', [1, 1], 'x', 'x', { dir: 'up', nokoranai: true }); on.set(n, m.id); globalThis.NPC_OPTS.at(-1).from = 'c18z-people.js'; } // 見はりが 本当に 見つけるか
const mine = globalThis.NPC_OPTS.filter((q) => /^c18/.test(q.from) && on.has(q.made)), files = {}, extra = {}, bad = [];
for (const q of mine) {
  files[q.from] = (files[q.from] || 0) + 1;
  for (const [k, v] of Object.entries(q.opts)) {
    if (k === 'show') { if (v && !q.made.show) bad.push(`${q.from} ${q.id} show`); continue; } // 後から「出さない」印が ふえる 事は ある
    if (!(k in { dir: 1, wander: 1, pal: 1, solid: 1, big: 1 })) extra[k] = (extra[k] || 0) + 1;
    if (k === 'solid' ? q.made.solid !== (v !== false) : !same(v, q.made[k])) bad.push(`${q.from} ${on.get(q.made)} ${q.id}: ${k}=${JSON.stringify(v)} が すてられた`);
  }
}
console.log(JSON.stringify({ people: mine.length, files, extra, bad }));
