// 家族ダンジョンの 2つ目「横から見る 冒険」: 地図の つじつま・動きの 計算・遅れの ある 通信で 2人が 通せる・切れて もどる・持ち物や 戦いに さわらない
import test from 'node:test';
import assert from 'node:assert/strict';
import { levelOf, SIDE_MAPS, SIDE_H, ARMS, FOES, BOSS } from '../public/js/shared/data/famact.js';
import { newBody, stepBody, foePos, cellAt, bossAt, bossDur, JUMP_H } from '../public/js/shared/famact-phys.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { FD_LIST } from '../public/js/shared/data/family-dungeon.js';
import { playSide } from './famact-play.js';

test('地図: 敵・旗・ふむ 所の 足もとに 地面が ある・段の 高さは とべる', () => {
  for (const star of [1, 2, 3]) {
    const L = levelOf(star), floor = (x, y) => cellAt(L, Math.floor(x), Math.floor(y + 0.1)) === 1;
    assert.equal(L.starts.length, L.stages.length); assert.equal(L.doors.length, L.stages.length - 1);
    for (const f of L.foes) if (FOES[f.kind].move === 'walk') assert.ok(floor(f.x, f.y), `敵 ${f.id}`);
    for (const q of [...L.starts, ...L.flags, ...L.doors]) assert.ok(floor(q.x, q.y));
    for (const l of L.lifts) { assert.ok(l.low - l.top > JUMP_H, '床に 乗らないと 上がれない'); assert.equal(cellAt(L, l.x1, Math.floor(l.top + 0.1)), 1); }
    for (const v of L.vines) { assert.ok(v.base - v.by > JUMP_H && v.base - v.by < JUMP_H + 1.4, '1人では とどかず、肩からは とどく'); assert.ok(v.base - v.y < JUMP_H && v.y - v.by < JUMP_H); }
  }
  for (const id of SIDE_MAPS) assert.ok(MAPS[id].famOnly);
  assert.equal(FD_LIST.find((d) => d.id === 'side').ready, false, 'まだ 一覧に 出さない');
});
test('動き: とぶ 高さ・敵は 時こくだけで 居場所が きまる・武器の 強さは だいたい 同じ', () => {
  const L = levelOf(1), b = newBody(3.5, 11); let top = 11;
  stepBody(b, { dx: 0, jump: true, held: true }, 1 / 60, L);
  for (let i = 0; i < 80; i++) { stepBody(b, { dx: 0, held: true }, 1 / 60, L); top = Math.min(top, b.y); }
  assert.ok(11 - top > 3 && 11 - top < 3.5); assert.equal(b.y, 11);
  const w = newBody(73, 11), lift = { id: 'l0', x0: 74, x1: 77, y: 10.72, dx: 0, dy: 0, step: 0.34 };
  for (let i = 0; i < 25; i++) stepBody(w, { dx: 1 }, 1 / 60, L, [lift]);
  assert.equal(w.on, 'l0', '乗る 床へは 歩いて そのまま 乗れる'); assert.equal(w.y, 10.72);
  const s = { t: 0, x: 10, y: 11, d: 1, a: 8, b: 14, k: 0 };
  for (let t = 0; t < 30000; t += 370) { const p = foePos('donguri', s, t); assert.ok(p.x >= 8 && p.x <= 14); assert.deepEqual(p, foePos('donguri', s, t)); }
  const dps = Object.values(ARMS).map((a) => a.dmg / a.cd); assert.ok(Math.max(...dps) / Math.min(...dps) < 1.6);
});
test('ボス: 前ぶれは 0.8秒より 長く、前ぶれの 間は 当たらない・ひと休みの 間も 当たらない', () => {
  for (const m of ['stomp', 'fire', 'breath', 'rocks', 'rest']) {
    const s = { m, t: 0, x: 10, to: 14, y: 11, d: 1, a: 0, b: 23, pts: [3, 9, 15, 20], dur: bossDur(m, false, 4) }, w = m === 'rest' ? s.dur : BOSS[m].wind;
    assert.ok(w >= 800);
    for (let t = 0; t < w; t += 40) assert.equal(bossAt(s, t).hurt.length, 0, m);
    if (m !== 'rest') assert.ok(Array.from({ length: 100 }, (_, i) => bossAt(s, (s.dur * i) / 100).hurt.length).some(Boolean), m);
  }
  assert.equal(SIDE_H, 14);
});
test('往復 0.3秒の 通信で 2人が 最後まで。送る 量は 1秒 15回まで・持ち物と 体力に さわらない', async () => {
  let before = null;
  const r = await playSide({ n: 2, up: 150, down: 150, jit: 60, seed: 2, on: (k, p) => { if (!before) before = p.bots.map((b) => JSON.stringify([b.s.char.items, b.s.char.gold, b.s.char.exp, b.s.char.equip])); } });
  assert.ok(r.ok, JSON.stringify(r.marks));
  for (const p of r.ps) { assert.ok(p.sent / r.sec <= 15, `${p.sent / r.sec}`); assert.equal(p.raised, 0, '自分の 画面で たおした 敵は、サーバーでも たおれて いる'); }
  assert.deepEqual(r.bots.map((b) => JSON.stringify([b.s.char.items, b.s.char.gold, b.s.char.exp, b.s.char.equip])), before);
  assert.ok(r.bots.every((b) => !b.s.battleId));
});
test('1人が 切れても 続き、もどると 先頭の 近くに 出る', async () => {
  let back = 0, gap = null;
  const r = await playSide({ n: 2, up: 40, down: 40, seed: 5, on: (k, p) => {
    if (k === 600) p.ps[1].off = true; // 切れた（何も とどかない）
    if (k === 1500) { p.ps[1].off = false; p.ps[1].inn.length = p.ps[1].out.length = 0; p.ps[1].g.st = null; back = k; }
    if (back && k === back + 120) gap = Math.abs(p.ps[0].g.st.b.x - p.ps[1].g.st.b.x);
  } });
  assert.ok(r.ok, JSON.stringify(r.marks)); assert.ok(gap !== null && gap < 12, `はなれ ${gap}`);
});
