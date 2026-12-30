// テニスの でたらめの 試し: 入る・やめる・回線が 切れる・もどる・全員 いなく なるを、えらぶ〜結果の どの 間にも おこす
//   いつでも 正しい こと: 試合（説明の 間も）の 部屋に いる 人は、みんな どちらかの 組に いる（コートの 外で 待つ 人が いない）・例外が 出ない
import test from 'node:test';
import assert from 'node:assert/strict';
import { markClear, fdOf, FD_LOBBY } from '../public/js/shared/data/family-dungeon.js';
import { TENNIS_MAPS } from '../public/js/shared/data/tennis.js';
import { startFdRun, joinFdRun, leaveFd } from '../public/js/shared/world/family-dungeon.js';
import { tickTennis, onTennis, READY_MS } from '../public/js/shared/world/tennis.js';
import { FD_IN } from '../public/js/shared/maps/family-dungeon.js';
import { crew } from './famdun-play.js';
import { Bot } from './helpers.js';
import { withClock, clock, mul } from './race-play.js';

const inn = (o) => o.bots.filter((b) => !b.gone && b.s.inWorld && TENNIS_MAPS.includes(b.s.map));
const ev = (o, b, ...e) => o.world.handle(b.s, { t: 'tn', no: o.run.st.no, e: [e] }, b.conn);
const step = (o, ms = 100) => { clock.step(ms); o.world.tick(ms); };
const cut = (o, i) => { const b = o.bots[i]; b.gone = true; o.world.offline = false; o.world.disconnect(b.s, b.s.conn); };
const back = async (o, i) => { const old = o.bots[i], b = new Bot(o.world, old.name); await b.login(); b.send({ t: 'play', id: old.s.charId || old.char.id }); await b.settle(); b.s.repelUntil = 1e15; o.bots[i] = b; return b; };
const come = (o, b) => { if (b.s.map !== FD_LOBBY) o.world.placeSession(b.s, FD_LOBBY, FD_IN.x, FD_IN.y - 1, 'up', true); joinFdRun(o.world, o.run, b.s); };
const open = async (seed, n) => { const { world, bots } = await crew(seed, n), o = { world, bots }; for (const b of bots) markClear(b.s.char, fdOf('chase'), 1); o.run = startFdRun(world, bots.map((b) => b.s), 'tennis', 1); return o; };
function check(o, why) {
  const st = o.run.st, G = st?.G; if (o.run.hall || !G || (st.ph !== 'race' && st.ph !== 'load')) return;
  for (const b of inn(o)) { const p = [...st.ps.values()].find((q) => q.id === b.s.charId); assert.ok(p && p.s === b.s, `${why}: 席`); assert.ok(G.teams.flat().includes(p.i), `${why}: ${st.ph}の 間、試合に 入って いない`); }
  const l = G.teams.flat(); assert.equal(new Set(l).size, l.length, `${why}: 2重`); for (const i of [...l, ...G.teams.flat()]) assert.ok(st.ps.has(i), `${why}: いない 人 ${i}`);
  for (const k of [0, 1]) for (const i of G.teams[k]) assert.equal(st.ps.get(i).team, k, `${why}: 組`); if (G.mode === 'vs') assert.ok(G.teams.every((q) => q.length && q.length < 4) && Math.abs(G.teams[0].length - G.teams[1].length) < 2, `${why}: ${JSON.stringify(G.teams)}`); else assert.equal(G.n, G.teams[0].length);
}
test('説明の 間に 扉から 来た 人・組分けの 間に 切れて 試合の 後に もどった 人も、すぐ 席に つく', () => withClock(async () => {
  for (const mode of ['vs', 'boss']) {
    const o = await open(3, 3), [A, B, C] = o.bots, st = o.run.st; leaveFd(o.world, C.s); step(o); ev(o, A, 'o', { mode, star: 1 }); ev(o, A, 'go'); for (const b of [A, B]) ev(o, b, 'ok'); step(o); assert.equal(st.ph, 'load'); come(o, C); assert.ok(inn(o).includes(C)); check(o, `${mode} 説明`);
    for (let i = 0; i < 300 && st.ph !== 'race'; i++) step(o); for (let i = 0; i < 60; i++) { step(o); check(o, mode); } assert.equal(st.G.teams.flat().length, mode === 'vs' ? 4 : 3);
    const q = await open(4, 3), s2 = q.run.st; step(q); ev(q, q.bots[0], 'o', { mode, star: 1 }); ev(q, q.bots[0], 'go'); cut(q, 2); step(q); for (const b of q.bots.slice(0, 2)) ev(q, b, 'ok'); for (let i = 0; i < 300 && s2.ph !== 'race'; i++) step(q); assert.equal(s2.ph, 'race');
    const b = await back(q, 2); if (!TENNIS_MAPS.includes(b.s.map)) come(q, b); ev(q, b, 'in'); check(q, `${mode} もどった`); for (let i = 0; i < 60; i++) { step(q); check(q, mode); } assert.ok(s2.G.teams.flat().includes([...s2.ps.values()].find((p) => p.id === b.s.charId).i));
  }
}));
test('組分けの 間に 全員 いなくなっても、だれも いない 試合は 始まらない。もどれば 続き・もどらなければ 片づく', () => withClock(async () => {
  for (const mode of ['vs', 'boss']) for (const how of ['cut', 'quit']) {
    const o = await open(6, 2), st = o.run.st; step(o); ev(o, o.bots[0], 'o', { mode, star: 1 }); ev(o, o.bots[0], 'go'); assert.equal(st.ph, 'ride'); for (const i of [0, 1]) how === 'cut' ? cut(o, i) : ev(o, o.bots[i], 'q');
    for (let i = 0; i < READY_MS / 200 + 20; i++) { step(o, 200); assert.equal(st.ph, 'ride'); } if (how === 'cut') { const b = await back(o, 1); if (!TENNIS_MAPS.includes(b.s.map)) come(o, b); step(o); ev(o, b, 'ok'); step(o); step(o); assert.equal(st.ph, 'load'); check(o, 'もどった'); } else { for (let i = 0; i < 1000; i++) step(o, 200); assert.ok(!o.world.fdRuns?.has(o.run.id)); }
  }
}));
test('でたらめ: 入る・やめる・切れる・もどる・全員 やめる … 試合に 入って いない 人と 例外が 0', () => withClock(async () => {
  const seen = new Set(); let raced = 0;
  for (let seed = 1; seed <= 24; seed++) {
    const r = mul(seed * 7919), n = 2 + (seed % 4), o = await open(seed, n), { world, bots } = o, log = []; const pick = (l) => l[Math.floor(r() * l.length)];
    for (let k = 0; k < 900; k++) {
      const st = o.run.st, why = () => `種 ${seed}・${k}・${log.slice(-6).join(' ')}`, here = inn(o); if (o.run.hall || !world.fdRuns?.has(o.run.id)) break;
      if (here.length) { const b = pick(here), u = r(); if (u < 0.1) ev(o, b, 'in'); else if (u < 0.3) ev(o, b, 'ok'); else if (u < 0.5) ev(o, b, 'L'); else if (u < 0.6) { ev(o, b, 'o', { mode: r() < 0.5 ? 'vs' : 'boss', star: 1 }); ev(o, b, 'go'); } else if (u < 0.63) ev(o, b, 'M'); else if (u < 0.65) ev(o, b, 't', Math.floor(r() * 5)); else if (u < 0.66) ev(o, b, 'back'); }
      if (r() < 0.06) { const i = Math.floor(r() * n), b = bots[i], u = r(); let w = ''; if (b.gone) { await back(o, i); w = 'もどる'; } else if (here.includes(b)) { if (u < 0.5) { cut(o, i); w = '切れる'; } else { ev(o, b, 'q'); w = 'やめる'; } } else { come(o, b); w = '入る'; } log.push(`${w}${i}@${st.ph}`); seen.add(`${w}@${st.ph}`); }
      if (r() < 0.004) { for (const b of inn(o)) ev(o, b, 'q'); log.push(`全員@${st.ph}`); seen.add(`全員@${st.ph}`); }
      if (st.ph === 'race' && r() < 0.01) { if (st.G.boss) st.G.boss.hearts = 1; else st.G.score = [6, 6]; }
      step(o, r() < 0.02 ? 4000 : 150); if (st.ph === 'race') raced++; check(o, why());
    }
  }
  assert.ok(raced > 1500, `${raced}`); for (const w of ['切れる', 'やめる', '入る', 'もどる', '全員']) for (const ph of w === '全員' ? ['ride', 'race'] : ['ride', 'load', 'race']) assert.ok(seen.has(`${w}@${ph}`), `${w}@${ph}`);
}));
