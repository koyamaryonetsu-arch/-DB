// おいかけっこの洞窟（家族ダンジョンの 1つ目）の 場面（しくみは qv-scenes.js・冒険の もとは family-dungeon.js・にげる 動きは shared/fd-chase.js）
//   st.ph … 'play'（部屋の 遊び）→ 'done'（ひと息）→ 'chase'（主を 追う）→ 'fight' →（にげた）→ 'chase' → 'fight' → endFd（終わりの 部屋は qv-scenes-fd-hall.js）
//   時間切れの 失敗は ない（長く にげられると、相手が つかれて 遅く なる）。人が へっても、残った 人の 数で すぐ 数え直す
import { addScenes, arrowTo } from './qv-scenes.js';
import { FD_MAPS, FD_ROOMS, FD_WEAK, FD_BOSS, FD_BOSS_NAME, FD_MAME, fdEnc } from '../data/family-dungeon.js';
import { FD_ROOM } from '../maps/family-dungeon.js';
import { newRunner, stepRunner, ringOf } from '../fd-chase.js';
import { FD_GAMES } from '../data/story-fd.js';
import { fdRunOf, fdInside, putAt, seatOf, endFd } from './family-dungeon.js';
import { startFixedBattle } from './battles.js';
import { fullHeal } from '../stats.js';
import { setupFd } from '../battle-fd.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const at = (room, [x, y]) => ({ x: FD_ROOM[room].x + x, y: FD_ROOM[room].y + y });
const here = (g) => g.people.filter((s) => !s.away); // つながって いる 人
// 囲む 人数: 2〜3人 … 2人・4〜5人 … 3人。ずっと にげられて いると 1人ずつ へる
export const needOf = (n, tire = 0) => Math.max(1, Math.min(n, n >= 4 ? 3 : 2) - (tire > 0.6 && n >= 4 ? 1 : 0));

const newSt = () => ({ ph: 'play', room: 'catch', no: 0, list: ['catch'], score: [], t: 0, last: false, tries: 0, fresh: true });
FD_GAMES.chase = {
  start(world, run, list) { run.st = newSt(); for (const m of list) this.join(world, run, m); },
  join(world, run, s) { putAt(world, s, FD_MAPS[run.slot], FD_ROOM[run.st.room], seatOf(run, s)); },
};
function toRoom(g, k, room) {
  const st = g.st;
  st.room = room; st.t = 0;
  g.people.forEach((s, i) => putAt(k.world, s, s.map, FD_ROOM[room], i));
}
// 部屋の はじめ
function openRoom(g, k) {
  const st = g.st, n = Math.max(1, here(g).length);
  st.ph = 'play'; st.t = 0; st.hint = 6000;
  const spots = [[3.5, 2.5], [13.5, 2.5], [8.5, 4.5], [2.5, 8.5], [14.5, 8.5], [8.5, 11.5]];
  st.run = spots.slice(0, n + 1).map((p, i) => { const q = at('catch', p); return newRunner(`m${i}`, 'mame', q.x, q.y); });
  k.sfx('confirm');
}
// 部屋の 中だけ（とびらから 外へは にげない）
const free = (k, R) => (x, y) => x > R.x && y > R.y && x < R.x + R.w - 1 && y < R.y + R.h - 1 && k.free(x, y);
function chase(g, dt, k, r, need) {
  const w = here(g).filter((s) => !s.busy && !s.battleId);
  const who = stepRunner(r, dt, w, { need, alone: here(g).length < 2, free: free(k, FD_ROOM[g.st.room]), rng: () => k.rng.next() });
  if (r.ev === 'panic') { k.sfx('warn'); k.pop(r.x, r.y - 1.4, 'あわわ！', 1500); }
  if (r.ev === 'leap') { k.sfx('jump'); k.pop(r.x, r.y - 1.4, 'ぴょーん', 600); }
  return who;
}
const LONG = 110000;
const CATCH = {
  start: openRoom,
  tick(g, dt, k) {
    const st = g.st, n = here(g).length;
    for (const r of st.run) {
      if (r.got) continue;
      const who = chase(g, dt, k, r, Math.min(2, Math.max(1, n)));
      if (who) { r.got = true; k.sfx('chest'); k.pop(r.x, r.y - 1, 'つかまえた！', 1100); }
    }
    // 人が へった: のこりも へらす（人数＋1ひき）
    const left = st.run.filter((r) => !r.got);
    if (left.length > n + 1) left[left.length - 1].got = true;
    if (!left.length) endRoom(g, k, 1);
    // 長く なったら ここまで（失敗では ない。つかまえた 分だけ 主が よわみを 見せる）
    else if (st.t > LONG) { const got = st.run.length - left.length; for (const r of left) { r.got = true; k.pop(r.x, r.y - 1, 'バイバーイ！', 1200); } endRoom(g, k, Math.max(0.3, got / st.run.length)); }
  },
  hud(g, k, s) {
    const st = g.st, left = st.run.filter((r) => !r.got), q = s && left.slice().sort((a, b) => dist(a, s) - dist(b, s))[0];
    return { t: FD_ROOMS.catch.t, n: `あと${left.length}ひき`, s: left.some((r) => r.panic > 0 && s && dist(r, s) < 5) ? '今だ！　さわろう！' : st.t < st.hint || !q || dist(q, s) < 6 ? FD_ROOMS.catch.s : `${arrowTo(s, q)}　${FD_ROOMS.catch.s}` };
  },
  objs: (g) => g.st.run.filter((r) => !r.got).map((r) => runObj(r, FD_MAME)),
};
const GAMES = { catch: CATCH };
const runObj = (r, sp) => ({ id: r.id, s: `mon:${sp}${r.face && !(sp === FD_MAME && r.face !== 'panic') ? `~${r.face}` : ''}`, x: r.x, y: r.y, d: r.d, z: r.z, ...(sp === FD_BOSS ? { k: 1.25 } : {}) });
function endRoom(g, k, score) {
  const st = g.st;
  st.score.push(score); st.ph = 'done'; st.t = 0;
  k.sfx('sparkle'); k.say('やったね！', 2200);
}

// ───── 主 ─────
function openChase(g, k) {
  const st = g.st, q = at('boss', FD_ROOM.boss.foe);
  st.ph = 'chase'; st.t = 0; st.hint = 5000;
  st.boss = newRunner('boss', 'nushi', q.x, q.y);
  if (st.room !== 'boss') toRoom(g, k, 'boss');
  k.sfx('encounter');
}
const weakMs = (st) => FD_WEAK.base + FD_WEAK.room * st.score.reduce((a, b) => a + b, 0);
function openFight(g, k) {
  const st = g.st, w = k.world, list = here(g).filter((s) => !s.busy && !s.battleId);
  if (!list.length) return;
  st.ph = 'fight'; st.t = 0; st.gap = 0;
  const no = (st.fightNo = (st.fightNo || 0) + 1), last = st.last;
  startFixedBattle(w, list[0], list, fdEnc(fdRun(g)?.star || 1, last), { setup: (b) => setupFd(b, { weak: weakMs(st), flee: !last }) })
    .then((res) => { if (st.ph === 'fight' && st.fightNo === no) after(g, w, res); });
}
const fdRun = (g) => fdRunOf(g.k.world, g.os);
function after(g, world, res) {
  const st = g.st, k = g.k;
  st.t = 0;
  if (res === 'win' && !st.last) { st.last = true; st.ph = 'fled'; k.sfx('flee'); return; }
  if (res === 'win') { st.ph = 'won'; return; }
  st.tries++;
  for (const s of fdInside(world, fdRun(g) || { map: g.map, ids: new Set() })) { fullHeal(s.char); world.sendSelf(s); }
  st.ph = 'again';
}
const reading = (g) => here(g).some((s) => s.battleId || (s.reading && s.invuln > 0));
const BOSS = {
  fled(g, dt, k) { if (reading(g) && g.st.t < 9000) return; openChase(g, k); k.say('にげた！　もう一度、追いかけよう！', 3000); },
  again(g, dt, k) { if (reading(g) && g.st.t < 15000) return; toRoom(g, k, 'boss'); openChase(g, k); k.say('みんな元気になった！\nもう一度、やってみよう！', 3200); },
  won(g, dt, k) { if (reading(g) && g.st.t < 15000) return; const run = fdRun(g); if (run) endFd(k.world, run); },
  // 戦いが なくなった（みんな 切れた など）: もう一度 追う所から
  fight(g, dt, k) { const w = k.world, on = [...w.battles.values()].some((c) => c.map === g.map && g.people.some((s) => c.sids.includes(s.id))); g.st.gap = on ? 0 : g.st.gap + dt; if (g.st.gap > 2500) { openChase(g, k); } },
};

const D = {
  perHud: true,
  want: (c, os) => FD_MAPS.includes(os.map),
  init(g) { g.live = true; g.st = fdRun(g)?.st || newSt(); },
  tick(g, dt, k) {
    const st = g.st;
    if (st.fresh) { st.fresh = false; GAMES[st.room].start(g, k); }
    st.t += dt;
    if (st.ph === 'play') { GAMES[st.room].tick(g, dt, k); return; }
    if (st.ph === 'done') { if (st.t > 2200) { const next = st.list[++st.no]; if (next) { toRoom(g, k, next); GAMES[next].start(g, k); } else openChase(g, k); } return; }
    if (st.ph === 'chase') { const n = here(g).length; if (st.t > 900 && chase(g, dt, k, st.boss, needOf(n, st.boss.tire))) { k.sfx('dual'); openFight(g, k); } return; }
    if (BOSS[st.ph]) { BOSS[st.ph](g, dt, k); return; }
  },
  objs(g) {
    const st = g.st;
    if (st.ph === 'play') return GAMES[st.room].objs(g);
    if (st.ph === 'chase' && st.boss) return [runObj(st.boss, FD_BOSS)];
    if (st.ph === 'fight' && st.boss) return [{ ...runObj({ ...st.boss, z: 0 }, FD_BOSS), s: `mon:${FD_BOSS}~dizzy` }];
    return [];
  },
  hud(g, k, s) {
    const st = g.st;
    if (st.ph === 'play') return GAMES[st.room].hud(g, k, s);
    if (st.ph === 'chase') {
      const b = st.boss, n = here(g).length, need = needOf(n, b.tire), c = Math.min(need, ringOf(b, here(g)).n), T = `${FD_BOSS_NAME}をつかまえろ！`;
      if (b.panic > 0) return { t: T, n: '●'.repeat(need), s: '今だ！　さわろう！' };
      if (b.tire >= 0.99) return { t: T, n: '今だ！', s: 'へとへとだ！　さわろう！' };
      return { t: T, n: n > 1 ? '●'.repeat(c) + '○'.repeat(need - c) : '', s: `${s && dist(s, b) > 6 && st.t > st.hint ? `${arrowTo(s, b)}　` : ''}${n > 1 ? 'みんなで囲んで、さわろう！' : '追いかけて、つかれさせよう！'}` };
    }
    if (st.ph === 'fight') return { t: '戦っている！', s: '「戦いに入る」で、いっしょに戦おう' };
    return {};
  },
};
addScenes(Object.fromEntries(FD_MAPS.map((map) => [map, { ...D, map }])));
