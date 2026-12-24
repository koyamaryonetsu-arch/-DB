// 第158回: 第5部 第2章の より道（溶岩すべり大会・氷の中の昔話・発見帳のつづき）。閉じて いる 間は 何も かわらない・走りの 公平さ・遊びの 通し（c16side-play.mjs を べつの node で）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { MAPS } from '../public/js/shared/maps/index.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { QV_MEET } from '../public/js/shared/data/quests-v2.js';
import { PART5_C16B_OPEN } from '../public/js/shared/maps/c16b-flags.js';
import { PART5_C16C_OPEN } from '../public/js/shared/maps/c16c-flags.js';
import { FIND_KEYS, FIND2_KEYS, LAND } from '../public/js/shared/land-names.js';
import { RACE16, RACE_MS, COURSES16, course16, makeRun16, stepRun16, lane16, rank16 } from '../public/js/shared/c16side.js';
import { rival16, stepRival16 } from '../public/js/shared/world/qv-scenes-c16side.js';
import { SHADOW28 } from '../public/js/shared/data/quests-c16-scripts.js';

const closed = !PART5_C16B_OPEN && !PART5_C16C_OPEN;
test('閉じて いる 間は、地図・人・台本・クエストが ふえない', { skip: !closed }, () => {
  assert.ok(!MAPS.c16b_race); assert.ok(!QV_MEET.some((q) => /^a2[78]$/.test(q.id)));
  assert.ok(!Object.keys(SCRIPTS).some((k) => /^c16_f_|qv_a2[78]|c16side/.test(k)));
  assert.ok(!Object.values(MAPS).some((m) => m.npcs.some((n) => /^c16_f_/.test(n.id))));
});
test('発見帳: 第1章の 10は その まま・つづきも 10', () => {
  assert.equal(FIND_KEYS.length, 10); assert.equal(FIND2_KEYS.length, 10); assert.equal(new Set([...FIND_KEYS, ...FIND2_KEYS]).size, 20);
  for (const k of FIND2_KEYS) assert.ok(LAND[k].kind, k);
});
// fps の ちがう 機械で 同じ 動き（左右の 速さは 時間で 同じ）を する
function run(seed, frame, steer, wait = () => false) {
  const C = course16(seed), R = makeRun16(12.5); let last = 0;
  for (let t = 0; t < 60000; t += frame) { if (wait(t)) continue; const dt = t - last; last = t; stepRun16(R, C, t, R.x + steer(t) * RACE16.SIDE * Math.min(100, dt) / 1000, dt); if (R.fin) return { t, R }; }
  return { t: Infinity, R };
}
test('公平: コマの 数が ちがっても、止まっても、着く 時間は 同じ（岩に 当たった 分だけ）', () => {
  const zig = (t) => Math.sin(t / 700);
  for (let s = 0; s < COURSES16; s++) {
    for (const f of [8, 16, 33, 66, 100]) { const r = run(s, f, zig); assert.ok(Math.abs(r.t - RACE_MS - r.R.lost) <= f + 1, `${s} ${f}: ${r.t}`); }
    const cut = run(s, 16, zig, (t) => t > 8000 && t < 16000); assert.ok(cut.t <= RACE_MS + cut.R.lost + 20, '8秒 止まっても 追いつく');
  }
});
test('左右に 動かなくても 最後まで 行ける・動くと 水晶が ふえる', () => {
  for (let s = 0; s < COURSES16; s++) {
    const a = run(s, 16, () => 0); assert.ok(a.R.fin && a.t <= RACE_MS + RACE16.LOST + 20); assert.ok(a.R.got.size > 5);
    const C = course16(s); for (const e of [...C.gems, ...C.rocks]) { const [l, r] = lane16(e.d); assert.ok(e.x >= l - 0.6 && e.x <= r + 0.6 && e.d > 0 && e.d < RACE16.LEN); }
  }
  assert.deepEqual(rank16([{ name: 'a', human: true, n: 0, lost: 3600, hits: 0 }]).map((e) => e.place), [1]);
});
test('カメの 強さ: 左右に 動かない 小さい 子でも、どの コースでも ときどき 1番に なる（いつもでは ない）', () => {
  let v = 7; const rnd = () => (v = (v * 48271) % 2147483647) / 2147483647, all = [];
  for (let s = 0; s < COURSES16; s++) {
    const C = course16(s), me = run(s, 50, () => 0).R; let win = 0;
    for (let k = 0; k < 120; k++) {
      const riv = [[-2, 0.4], [2, 1.1], [-4, 0.7]].map(([x, w]) => { const q = rival16(rnd, C, 12.5 + x, w); for (let ms = 0; ms < 50000 && !q.R.fin; ms += 50) stepRival16(q, ms, 50); assert.ok(q.R.fin); return q.R; });
      win += rank16([me, ...riv].map((R) => ({ n: R.got.size, lost: R.lost })))[0].place === 1 ? 1 : 0;
    }
    all.push(win / 120); assert.ok(win > 6 && win < 72, `コース${s}: 120回の うち ${win}回`);
  }
  console.log('よけない 子が 1番', all.map((x) => `${Math.round(x * 100)}%`).join(' '));
});
test('昔話: 5つ・答えは 3つから 1つ・ヒントは まちがえられる 数だけ ある', () => {
  assert.equal(SHADOW28.length, 5); for (const q of SHADOW28) { assert.equal(new Set([q.a, ...q.no]).size, 3); assert.equal(q.hint.length, 2); assert.ok(!/死|ほね|骨|血|落ちた星|とびら|四角/.test(JSON.stringify(q))); }
});
test('通し: 1・2・5人の 大会、止まる 人・切れた 人、昔話 1・2人、発見帳', () => {
  const r = spawnSync(process.execPath, ['--import', './test/c16-open-hook.mjs', 'test/c16side-play.mjs'], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8', timeout: 240000 });
  assert.equal(r.status, 0, r.stderr.slice(-1500)); assert.ok(r.stdout.includes('@@'));
});
