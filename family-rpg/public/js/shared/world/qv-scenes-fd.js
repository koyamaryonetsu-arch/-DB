// 家族ダンジョンの 遊びの 場面（しくみは qv-scenes.js・冒険の もとは family-dungeon.js・にげる 動きは shared/fd-chase.js）
//   st.ph … 'play'（部屋の 遊び）→ 'done'（ひと息）→ 'chase'（主を 追う）→ 'fight' →（にげた）→ 'chase' → 'fight' → 'cheer'（ならんで 喜ぶ）→ 'chest'（宝箱）
//   時間切れの 失敗は ない（長く にげられると、相手が つかれて 遅く なる）。人が へっても、残った 人の 数で すぐ 数え直す
import { addScenes, arrowTo } from './qv-scenes.js';
import { FD_MAPS, FD_ROOMS, FD_WEAK, FD_BOSS, FD_BOSS_NAME, FD_MAME, tierOf, fdEnc } from '../data/family-dungeon.js';
import { FD_ROOM } from '../maps/family-dungeon.js';
import { newRunner, stepRunner, ringOf } from '../fd-chase.js';
import { fdRunOf, fdInside, putRoom, fdPrize, tickFd, tickFdOut } from './family-dungeon.js';
import { startFixedBattle } from './battles.js';
import { fullHeal } from '../stats.js';
import { setupFd } from '../battle-fd.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const at = (room, [x, y]) => ({ x: FD_ROOM[room].x + x, y: FD_ROOM[room].y + y });
const here = (g) => g.people.filter((s) => !s.away); // つながって いる 人
export const clock = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}分${String(s % 60).padStart(2, '0')}秒`; };
// 囲む 人数: 2〜3人 … 2人・4〜5人 … 3人。ずっと にげられて いると 1人ずつ へる
export const needOf = (n, tire = 0) => Math.max(1, Math.min(n, n >= 4 ? 3 : 2) - (tire > 0.6 && n >= 4 ? 1 : 0));

const newSt = (n) => ({ ph: 'play', room: 'catch', no: 0, list: ['catch'], score: [], t: 0, t0: 0, last: false, tries: 0, n });
function toRoom(g, k, room) {
  const st = g.st;
  st.room = room; st.t = 0;
  g.people.forEach((s, i) => putRoom(k.world, s, g.map, room, i));
}
// 部屋の はじめ
function openRoom(g, k) {
  const st = g.st, n = Math.max(1, here(g).length);
  st.ph = 'play'; st.t = 0; st.hint = 6000;
  const spots = [[3.5, 2.5], [13.5, 2.5], [8.5, 4.5], [2.5, 8.5], [14.5, 8.5], [8.5, 11.5]];
  st.run = spots.slice(0, n + 1).map((p, i) => { const q = at('catch', p); return newRunner(`m${i}`, 'mame', q.x, q.y); });
  k.sfx('confirm');
}
const free = (k) => (x, y) => k.free(x, y);
function chase(g, dt, k, r, need) {
  const w = here(g).filter((s) => !s.busy && !s.battleId);
  const who = stepRunner(r, dt, w, { need, alone: here(g).length < 2, free: free(k), rng: () => k.rng.next() });
  if (r.ev === 'panic') { k.sfx('warn'); k.pop(r.x, r.y - 1.4, 'あわわ！', 1500); }
  if (r.ev === 'leap') { k.sfx('jump'); k.pop(r.x, r.y - 1.4, 'ぴょーん', 600); }
  return who;
}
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
  },
  hud(g, k, s) {
    const st = g.st, left = st.run.filter((r) => !r.got), q = s && left.slice().sort((a, b) => dist(a, s) - dist(b, s))[0];
    return { t: FD_ROOMS.catch.t, n: `あと${left.length}ひき`, s: st.t < st.hint || !q || dist(q, s) < 6 ? FD_ROOMS.catch.s : `${arrowTo(s, q)}　${FD_ROOMS.catch.s}` };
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
  startFixedBattle(w, list[0], list, fdEnc(fdRun(g)?.tier || 1, last), { setup: (b) => setupFd(b, { weak: weakMs(st), flee: !last }) })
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
  won(g, dt, k) { if (reading(g) && g.st.t < 15000) return; openCheer(g, k); },
  // 戦いが なくなった（みんな 切れた など）: もう一度 追う所から
  fight(g, dt, k) { const w = k.world, on = [...w.battles.values()].some((c) => c.map === g.map && g.people.some((s) => c.sids.includes(s.id))); g.st.gap = on ? 0 : g.st.gap + dt; if (g.st.gap > 2500) { openChase(g, k); } },
};

// ───── 終わり ─────
function openCheer(g, k) {
  const st = g.st, R = FD_ROOM.prize, list = here(g), q = at('prize', R.row);
  st.ph = 'cheer'; st.t = 0; st.room = 'prize'; st.got = new Set(); st.time = k.world.now() - st.t0;
  g.people.forEach((s) => { const i = list.indexOf(s); if (i < 0) putRoom(k.world, s, g.map, 'prize', 0); else k.put(s, q.x + (i - (list.length - 1) / 2) * 1.1, q.y, 'down'); });
  st.names = list.map((s) => s.char.name);
  st.photo = list.map((s) => s.id);
  k.sfx('win');
}
const boxes = (g) => { const n = g.st.boxN ||= Math.max(1, new Set([...g.people.map((s) => s.charId), ...g.st.got]).size), q = at('prize', FD_ROOM.prize.chest); return Array.from({ length: n }, (_, i) => ({ i, x: q.x + (i - (n - 1) / 2) * 1.6, y: q.y })); };

const D = {
  perHud: true,
  want: (c, os) => FD_MAPS.includes(os.map),
  init(g) { const run = fdRun(g); g.live = true; g.st = run?.st || newSt(g.people.length); if (run) run.st = g.st; if (g.st.run || g.st.boss || g.st.got) return; g.st.fresh = true; },
  tick(g, dt, k) {
    const st = g.st;
    if (st.fresh) { st.fresh = false; GAMES[st.room].start(g, k); }
    st.t += dt;
    st.t0 ||= k.world.now();
    if (st.ph === 'play') { GAMES[st.room].tick(g, dt, k); return; }
    if (st.ph === 'done') { if (st.t > 2200) { const next = st.list[++st.no]; if (next) { toRoom(g, k, next); GAMES[next].start(g, k); } else openChase(g, k); } return; }
    if (st.ph === 'chase') { const n = here(g).length; if (st.t > 900 && chase(g, dt, k, st.boss, needOf(n, st.boss.tire))) { k.sfx('dual'); openFight(g, k); } return; }
    if (BOSS[st.ph]) { BOSS[st.ph](g, dt, k); return; }
    if (st.ph === 'cheer') { if (st.t % 700 < dt) for (const s of k.parts) k.pop(s.x, s.y - 1.1, ['やったー！', '♪', 'わーい！'][Math.floor(st.t / 700 + s.x) % 3], 500); if (st.t > 6000) { st.ph = 'chest'; st.t = 0; } }
  },
  use(g, s, p, k) {
    const st = g.st;
    if (st.ph !== 'chest') return false;
    const b = boxes(g).find((q) => dist(q, p) < 1.1 || dist(q, s) < 1.3);
    if (!b) return false;
    if (st.got.has(s.charId)) { k.world.send(s, { t: 'toast', text: '宝箱は、1人1つだよ' }); return true; }
    if ((st.open ||= {})[b.i]) return true;
    st.open[b.i] = true; st.got.add(s.charId);
    const r = fdPrize(k.world, s, fdRun(g)?.tier || 1);
    k.sfx('chest');
    k.world.send(s, { t: 'toast', text: `${r.text}${r.big ? '\n（今日の大きいごほうび！）' : ''}`, ms: 5000 });
    return true;
  },
  objs(g) {
    const st = g.st;
    if (st.ph === 'play') return GAMES[st.room].objs(g);
    if (st.ph === 'chase' && st.boss) return [runObj(st.boss, FD_BOSS)];
    if (st.ph === 'fight' && st.boss) return [{ ...runObj({ ...st.boss, z: 0 }, FD_BOSS), s: `mon:${FD_BOSS}~dizzy` }];
    if (st.ph === 'cheer' || st.ph === 'chest') { const q = at('prize', FD_ROOM.prize.row); return [...boxes(g).map((b) => ({ id: `b${b.i}`, s: st.open?.[b.i] ? 'fd_box_open' : 'fd_box', x: b.x, y: b.y })), { id: 'boss', s: `mon:${FD_BOSS}`, x: q.x + 5.2, y: q.y + 1, d: 'left', k: 1.25 }]; }
    return [];
  },
  block: (g) => (g.st.ph === 'cheer' || g.st.ph === 'chest' ? boxes(g).map((b) => [Math.floor(b.x), Math.floor(b.y)]) : []),
  look: (g) => (g.st.ph === 'cheer' ? at('prize', FD_ROOM.prize.row) : null),
  hud(g, k, s) {
    const st = g.st;
    if (st.ph === 'play') return GAMES[st.room].hud(g, k, s);
    if (st.ph === 'chase') {
      const b = st.boss, n = here(g).length, need = needOf(n, b.tire), c = Math.min(need, ringOf(b, here(g)).n), T = `${FD_BOSS_NAME}をつかまえろ！`;
      if (b.tire >= 0.99) return { t: T, n: '今だ！', s: 'へとへとだ！　さわろう！' };
      return { t: T, n: n > 1 ? '●'.repeat(c) + '○'.repeat(need - c) : '', s: `${s && dist(s, b) > 6 && st.t > st.hint ? `${arrowTo(s, b)}　` : ''}${n > 1 ? 'みんなで囲んで、さわろう！' : '追いかけて、つかれさせよう！'}` };
    }
    if (st.ph === 'fight') return { t: '戦っている！', s: '「戦いに入る」で、いっしょに戦おう' };
    if (st.ph === 'cheer') return { t: 'クリア！', n: clock(st.time), s: `${tierOf(fdRun(g)?.tier).name}・${st.names.length}人` };
    if (st.ph === 'chest') return { t: 'クリア！', n: clock(st.time), s: s && st.got.has(s.charId) ? '下のとびらから、帰れるよ' : '宝箱を、1人1つ開けよう！' };
    return {};
  },
  photo: (g) => (g.st.ph === 'cheer' || (g.st.ph === 'chest' && g.st.t < 400) ? { ids: g.st.photo, sec: Math.round(g.st.time / 1000), tier: tierOf(fdRun(g)?.tier).name } : null),
};
addScenes(Object.fromEntries(FD_MAPS.map((map) => [map, { ...D, map }])));
export function tickFamilyDungeon(world, dt) { tickFd(world, dt); tickFdOut(world); }
