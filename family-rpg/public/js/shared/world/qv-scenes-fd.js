// おいかけっこの森（家族ダンジョンの 1つ目）の 場面（しくみは qv-scenes.js・冒険の もとは family-dungeon.js・にげる 動きは shared/fd-chase.js）
//   st.ph … 'play'（部屋の 遊び）→ 'done'（ひと息）→ 'chase'（主を 追う）→ 'fight' →（にげた）→ 'chase' → 'fight' → endFd（終わりの 部屋は qv-scenes-fd-hall.js）
//   時間切れの 失敗は ない（長く にげられると、相手が つかれて 遅く なる）。人が へっても、残った 人の 数で すぐ 数え直す
import { addScenes, arrowTo } from './qv-scenes.js';
import { GAMES, fail, dist, at, here, mon, chase, dizTick, dizObjs } from './qv-scenes-fd-rooms.js';
import { FD_MAPS, FD_ROOMS, FD_WEAK, FD_BOSS, FD_BOSS2, FD_BOSS_NAME, fdEnc, pickRooms, roomKey } from '../data/family-dungeon.js';
import { FD_MAPS_NIGHT, FD_KURO, FD_LIFE } from '../data/fd-night.js'; // ★4
import { YORU, TOMARE, KURO } from './qv-scenes-fd-night.js';
import { FD_MAPS_STORM } from '../data/fd-storm.js'; // ★5
import { MICHI, KUZURE, FUTA } from './qv-scenes-fd-storm.js';
import { FD_ROOM } from '../maps/family-dungeon.js';
import { newRunner, ringOf } from '../fd-chase.js';
import { FD_GAMES } from '../data/story-fd.js';
import { fdRunOf, fdInside, putAt, seatOf, endFd, healAll, leaveFd, pracOver } from './family-dungeon.js';
import { startFixedBattle } from './battles.js';
import { setupFd } from '../battle-fd.js';

// 1人の 時（練習・ほかの 人が 切れて いる 時）の 文。2人より 多い 時の 文を、ここで 読みかえる（遊びの 中みは 同じ）
const SOLO = [['2人ではさんで、さわろう！', '追い詰めて、さわろう！'], ['1人1つ、光る印に乗ろう！', '光る印に乗ろう！'], ['みんなで、同じ絵に乗ろう！', '正しい絵に乗ろう！'], ['みんなで答えよう', '答えよう'], ['みんなで押せ！', '押せ！'], ['二手に分かれて、両方つかまえろ！', '続けて、両方つかまえろ！']];
const solo = (v) => (typeof v === 'string' ? SOLO.reduce((t, [a, b]) => t.replace(a, b), v) : v);

// 囲む 人数: 2〜3人 … 2人・4〜5人 … 3人。ずっと にげられて いると 1人ずつ へる
export const needOf = (n, tire = 0) => Math.max(1, Math.min(n, n >= 4 ? 3 : 2) - (tire > 0.6 && n >= 4 ? 1 : 0));

Object.assign(GAMES, { yoru: YORU, tomare: TOMARE, michi: MICHI, kuzure: KUZURE });
const LORD = { 4: [KURO, 'kuro', '印が付いた人が、ねらわれる！'], 5: [FUTA, 'futa', '2ひきいる！　二手に分かれろ！'] }; // ★ごとの 主 [しくみ, 部屋, はじめの 1行]
const mapsOf = (star) => (star > 4 ? FD_MAPS_STORM : star > 3 ? FD_MAPS_NIGHT : FD_MAPS);
const newSt = (star = 1, list = ['catch', 'quiz']) => ({ ph: 'play', star, room: list[0], no: 0, list, score: [], t: 0, last: false, tries: 0, fresh: true, ...(FD_LIFE[star] ? { life: FD_LIFE[star] } : {}) }); // life … 家族の ハート（★4から）
FD_GAMES.chase = {
  start(world, run, list) {
    // 部屋は 毎回 ちがう 組（前に 遊んだ 人の 組と 同じに しない。おぼえは 世界の 中だけ・保存 しない）
    const past = (world.fdPast ||= new Map()), l = pickRooms(run.star, new Set(list.map((m) => past.get(m.charId))), () => world.rng.next());
    for (const m of list) past.set(m.charId, roomKey(l));
    run.st = newSt(run.star, l); for (const m of list) this.join(world, run, m);
  },
  join(world, run, s) { putAt(world, s, mapsOf(run.star)[run.slot], FD_ROOM[run.st.room], seatOf(run, s)); },
  owed: (world, run) => (run.st.ph === 'won' ? { ms: world.now() - run.t0 } : null), // さいごの 戦いに 勝って、終わりの 部屋を 待って いる 間
};
function toRoom(g, k, room) {
  const st = g.st;
  st.room = room; st.t = 0; st.diz = null;
  g.people.forEach((s, i) => putAt(k.world, s, s.map, FD_ROOM[room], i));
}
const runObj = (r, sp) => mon(r, r.kind === 'fake' ? `${FD_BOSS}~fake` : sp, r.kind === 'fake' ? '' : r.face, 1.25);
function begin(g, k) { g.st.ph = 'play'; g.st.t = 0; GAMES[g.st.room].start(g, k); k.sfx('confirm'); }
function endRoom(g, k, score) {
  const st = g.st;
  st.score.push(score); st.ph = 'done'; st.t = 0;
  k.sfx('sparkle'); k.say('やったね！', 2200);
}

// ───── 主 ─────
function openChase(g, k) {
  const st = g.st, q = at('boss', FD_ROOM.boss.foe);
  st.ph = 'chase'; st.t = 0; st.hint = 5000;
  if (LORD[st.star]) {
    const [L, room, tip] = LORD[st.star];
    if (st.room !== room) { healAll(k.world, fdInside(k.world, fdRun(g) || { map: g.map, ids: new Set() })); toRoom(g, k, room); }
    L.open(g, k); k.sfx('encounter'); if (!st.seen) { st.seen = true; k.say(tip, 3000); }
    return;
  }
  st.boss = newRunner('boss', 'nushi', q.x - (st.star > 2 ? 1.5 : 0), q.y);
  st.two = st.star > 2 ? newRunner('boss2', 'nushi', q.x + 1.5, q.y) : null; // ★3 … 弟分も いっしょ
  st.fake = []; st.fakeT = st.last ? 4000 : 7000;
  if (st.room !== 'boss') { healAll(k.world, fdInside(k.world, fdRun(g) || { map: g.map, ids: new Set() })); toRoom(g, k, 'boss'); } // 部屋で へった 分は 全快してから（倒れた 人も 起きる。主の 強さは かえない）
  k.sfx('encounter');
  if (!st.seen) { st.seen = true; k.say(`ここが、${FD_BOSS_NAME}の広場だ！`, 2600); }
}
// ポン！と 分かれる（葉っぱを のせて いるのが にせ物。さわると 消える）。★2は いつも・ほかの ★は 2回目の 追いかけだけ（1回目と 少し ちがう 遊びに）
const fakeN = (st) => (st.star === 2 ? (st.last ? 3 : 2) : st.last ? 1 : 0);
function fakes(g, dt, k) {
  const st = g.st, b = st.boss;
  st.fakeT -= dt;
  if (st.fake.length) {
    for (const f of st.fake) { f.cool = 1e9; chase(g, dt, k, f, 99); f.life -= dt; const p = here(g).find((s) => dist(s, f) < 1.05); if (p || f.life <= 0) { f.got = true; k.sfx(p ? 'miss' : 'click'); k.pop(f.x, f.y - 1.2, p ? 'ハズレ！' : 'ポン！', 1000); } }
    st.fake = st.fake.filter((f) => !f.got);
    if (!st.fake.length) st.fakeT = 9000;
  } else if (st.fakeT <= 0 && !b.leap && !(b.panic > 0) && b.tire < 0.8) {
    const l = [{ x: b.x, y: b.y }], R = FD_ROOM.boss;
    for (let i = 0; i < 40 && l.length < 1 + fakeN(st); i++) { const x = b.x + (k.rng.next() - 0.5) * 9, y = b.y + (k.rng.next() - 0.5) * 8; if (x > R.x + 1.5 && y > R.y + 1.5 && x < R.x + R.w - 1.5 && y < R.y + R.h - 2.5 && k.free(Math.floor(x), Math.floor(y)) && l.every((q) => Math.hypot(q.x - x, q.y - y) > 2.6)) l.push({ x, y }); }
    const me = l.splice(Math.floor(k.rng.next() * l.length), 1)[0];
    b.x = me.x; b.y = me.y; b.cool = 900;
    st.fake = l.map((q, i) => ({ ...newRunner(`f${Math.round(st.t)}_${i}`, 'fake', q.x, q.y), life: st.star === 2 ? 11000 : 6000 }));
    k.sfx('sparkle'); k.pop(b.x, b.y - 1.6, 'ポン！', 900); k.say('分身した！　葉っぱがあるのは、偽物！', 3000);
  }
}
const weakMs = (st) => FD_WEAK.base + FD_WEAK.room * st.score.reduce((a, b) => a + b, 0);
function openFight(g, k) {
  const st = g.st, w = k.world, list = here(g).filter((s) => !s.busy && !s.battleId);
  if (!list.length) return;
  st.ph = 'fight'; st.t = 0; st.gap = 0;
  let bt = null;
  const no = (st.fightNo = (st.fightNo || 0) + 1), last = st.last;
  startFixedBattle(w, list[0], list, fdEnc(fdRun(g)?.star || 1, last), { prac: !!fdRun(g)?.prac, setup: (b) => { bt = b; setupFd(b, { weak: weakMs(st), flee: !last, left: st.left }); } })
    .then((res) => { if (st.ph === 'fight' && st.fightNo === no) after(g, w, res, bt); });
}
const fdRun = (g) => fdRunOf(g.k.world, g.os);
function after(g, world, res, bt) {
  const st = g.st, k = g.k;
  st.t = 0;
  st.left = res !== 'win' && bt ? bt.enemies.map((e) => Math.max(0.05, e.hp / e.maxHp)) : null; // 負けたら、主は 減った 体力の まま（がんばった 分は なくならない。強さは かえない）
  if (res === 'win' && !st.last) { st.last = true; st.ph = 'fled'; k.sfx('flee'); return; }
  if (res === 'win') { st.ph = 'won'; return; }
  st.tries++;
  healAll(world, fdInside(world, fdRun(g) || { map: g.map, ids: new Set() }));
  st.ph = 'again';
  fail(g, k, '戦いに負けた…'); // ★4から: なくなったら 'over'
}
const reading = (g) => here(g).some((s) => s.battleId || (s.reading && s.invuln > 0));
const BOSS = {
  // ハートが なくなった（★4から）: みんな 広間へ
  over(g, dt, k) { if (g.st.t < 3000 || (reading(g) && g.st.t < 9000)) return; const run = fdRun(g); if (run?.prac) { pracOver(k.world, run, 'ハートがなくなった…'); g.dead = true; return; } for (const s of fdInside(k.world, fdRun(g) || { ids: new Set() })) leaveFd(k.world, s, 'ハートがなくなった…\n扉から、もう一度挑戦できる'); g.dead = true; },
  fled(g, dt, k) { if (reading(g) && g.st.t < 9000) return; openChase(g, k); k.say('にげた！　もう一度、追いかけよう！', 3000); },
  again(g, dt, k) { if (reading(g) && g.st.t < 15000) return; toRoom(g, k, LORD[g.st.star]?.[1] || 'boss'); openChase(g, k); k.say('みんな元気になった！\n続きから、もう一度！', 3200); },
  won(g, dt, k) { if (reading(g) && g.st.t < 15000) return; const run = fdRun(g); if (run) endFd(k.world, run); },
  // 戦いが なくなった（みんな 切れた など）: もう一度 追う所から
  fight(g, dt, k) { const w = k.world, on = [...w.battles.values()].some((c) => c.map === g.map && g.people.some((s) => c.sids.includes(s.id))); g.st.gap = on ? 0 : g.st.gap + dt; if (g.st.gap > 2500) { openChase(g, k); } },
};

const D = {
  perHud: true, low: true, // low … 横長の 画面では 帯を 下に（qv-scene-view.js）
  want: (c, os) => [FD_MAPS, FD_MAPS_NIGHT, FD_MAPS_STORM].some((l) => l.includes(os.map)),
  init(g) { g.live = true; g.st = fdRun(g)?.st || newSt(); },
  tick(g, dt, k) {
    const r = fdRun(g); if (r?.st && r.st !== g.st) g.st = r.st; // 新しい 冒険に 入り直した
    const st = g.st;
    if (st.fresh) { st.fresh = false; begin(g, k); }
    st.t += dt;
    { const R = FD_ROOM[st.room]; for (const s of g.people) if (!s.busy && !s.battleId && !s.away && (s.x < R.x || s.y < R.y || s.x > R.x + R.w || s.y > R.y + R.h)) putAt(k.world, s, s.map, R, Math.max(0, seatOf(fdRun(g) || { ids: new Set() }, s))); } // 長く 切れて いて、前の 部屋に もどって きた 人
    dizTick(g, dt);
    if (st.star > 4 && (st.th = (st.th ?? 5000) - dt) <= 0) { st.th = 9000 + k.rng.next() * 8000; st.fl = (st.fl || 1) + 1; k.sfx('thunder'); } // 雷
    if (st.ph === 'play') { const r = GAMES[st.room].tick(g, dt, k); if (r !== undefined) endRoom(g, k, r); return; }
    if (st.ph === 'done') { if (st.t > 2200) { const next = st.list[++st.no]; if (next) { toRoom(g, k, next); begin(g, k); } else openChase(g, k); } return; }
    if (st.ph === 'chase') {
      if (st.t < 900) return;
      if (st.ku) { if (LORD[st.star][0].tick(g, dt, k)) openFight(g, k); return; }
      const n = here(g).length;
      if (fakeN(st)) fakes(g, dt, k);
      const who = [st.boss, st.two].filter(Boolean).find((b) => chase(g, dt, k, b, needOf(n, b.tire)));
      if (who) { st.fake = []; k.sfx('dual'); if (st.two) k.say(who === st.boss ? '弟分も、あわてて転んだ！' : '主も、あわてて転んだ！', 2600); openFight(g, k); }
      return;
    }
    if (BOSS[st.ph]) { BOSS[st.ph](g, dt, k); return; }
  },
  objs(g, k, s) {
    const st = g.st;
    if (st.fresh) return []; // まだ 始まって いない（みんな 手が ふさがって いる）
    if (st.ph === 'play' || st.ph === 'done') return [...GAMES[st.room].objs(g, s), ...dizObjs(g)];
    if (st.ph === 'over') return [];
    if (st.ku) return st.ph === 'chase' ? [...LORD[st.star][0].objs(g), ...dizObjs(g)] : st.ph === 'fight' ? (st.star > 4 ? FUTA.objs(g) : [mon(st.ku, FD_KURO, 'dizzy', 1.1)]) : [];
    const two = [[st.boss, FD_BOSS], [st.two, FD_BOSS2]].filter(([b]) => b);
    if (st.ph === 'chase') return [...two.map(([b, sp]) => runObj(b, sp)), ...st.fake.map((f) => runObj(f, FD_BOSS))];
    if (st.ph === 'fight') return two.map(([b, sp]) => runObj({ ...b, z: 0, face: 'dizzy' }, sp));
    return [];
  },
  // 暗さ（★4。client/render/fd-dark.js）
  dark: (g, s) => { const st = g.st, q = st.fresh || st.ph === 'over' ? null : st.ku ? LORD[st.star][0].dark(g) : st.ph === 'play' || st.ph === 'done' ? GAMES[st.room]?.dark?.(g, s) || null : null; return st.star > 4 ? { ...(q || { a: 0.3, me: 5, ot: 3.5, l: [] }), rain: st.fl || 1 } : q; }, // rain … ★5は 雨（数が 変わると 雷が 光る）
  grid: (g, s) => { const st = g.st; return !st.fresh && !st.ku && (st.ph === 'play' || st.ph === 'done') ? GAMES[st.room].grid?.(g, s) || null : null; }, // 床の 板（人ごと。答えは 案内役だけ）
  look: (g, s) => { const st = g.st; if (st.room === 'yoru') return null; const own = !st.fresh && st.ph === 'play' && GAMES[st.room].look?.(g, s); if (own) return own; const R = FD_ROOM[g.st.room]; return { x: R.x + R.w / 2, y: R.y + R.h * (g.st.room === 'quiz' ? 0.2 : 0.4), w: g.st.room === 'quiz' && g.st.ph === 'play' }; }, // カメラは 部屋の まん中より（w … 横は まん中の まま。はしに 寄っても 3つの 答えが 見える）
  block: (g) => (!g.st.fresh && (g.st.ph === 'play' || g.st.ph === 'done') ? GAMES[g.st.room].block?.(g) || [] : []),
  hud(g, k, s) {
    const st = g.st;
    const hp = st.life === undefined ? {} : { hp: [st.life, FD_LIFE[st.star]] };
    const l = this.line(g, k, s);
    return { ...hp, ...l, ...(here(g).length < 2 ? { ...(l.t ? { t: solo(l.t) } : {}), ...(l.s ? { s: solo(l.s) } : {}) } : {}) };
  },
  line(g, k, s) {
    const st = g.st;
    if (st.fresh) return { t: FD_ROOMS[st.room].t, s: FD_ROOMS[st.room].s };
    if (st.ph === 'over') return { t: 'ハートがなくなった…', s: '広間へもどる' };
    if (st.ku && st.ph === 'chase') return { ...LORD[st.star][0].hud(g, k, s), ...(s && st.diz?.[s.id] > 0 ? { z: 1 } : {}) };
    if (st.ph === 'play') return { t: FD_ROOMS[st.room].t, ...GAMES[st.room].hud(g, k, s), ...(s && st.diz?.[s.id] > 0 ? { z: 1 } : {}) }; // z … 目を 回して いて 歩けない
    if (st.ph === 'chase') {
      const b = st.two && s && dist(st.two, s) < dist(st.boss, s) ? st.two : st.boss, n = here(g).length, need = needOf(n, b.tire), c = Math.min(need, ringOf(b, here(g)).n), T = st.two ? 'どちらか、つかまえろ！' : `${FD_BOSS_NAME}をつかまえろ！`;
      if (b.panic > 0) return { t: T, n: '●'.repeat(need), s: '今だ！　さわろう！' };
      if (b.tire >= 0.99) return { t: T, n: '今だ！', s: 'へとへとだ！　さわろう！' };
      return { t: T, n: n > 1 ? '●'.repeat(c) + '○'.repeat(need - c) : '', s: `${s && dist(s, b) > 6 && st.t > st.hint ? `${arrowTo(s, b)}　` : ''}${n > 1 ? 'みんなで囲んで、さわろう！' : '追いかけて、つかれさせよう！'}` };
    }
    if (st.ph === 'fight') return { t: '戦っている！', s: '「戦いに入る」で、いっしょに戦おう' };
    return {};
  },
};
addScenes(Object.fromEntries([...FD_MAPS, ...FD_MAPS_NIGHT, ...FD_MAPS_STORM].map((map) => [map, { ...D, map }])));
