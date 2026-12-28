// 第146回: 町と フィールドで、その 場所の 曲が 流れる（bgmAt の ない 第3部 第3章から 先の 25の 場所で、いつもの フィールドの 曲に なって いた）
import { test } from 'node:test';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chapterShut } from '../public/js/shared/screen-maps.js';
import assert from 'node:assert/strict';
import { Field } from '../public/js/client/field.js';
import { GameAudio, TRACK_IDS } from '../public/js/client/audio.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { C18A_MAP } from '../public/js/shared/maps/c18a-flags.js';
import { DP } from '../public/js/shared/maps/c18a-spots.js';

// 無音で 正しい 所は ここだけ（第6部 第1章 第1幕: 吹きだまりの浜の、ドアだけの 原。風も なく、足音だけ）
const [QX, QY, QW, QH] = DP.zones.doors, quiet = (m, x, y) => m.id === C18A_MAP.drift && x >= QX && y >= QY && x < QX + QW && y < QY + QH;

const bgmOf = (map, x = 1, y = 1) => Field.prototype.areaBgm.call({
  map, me: { x, y }, game: { sky: { isNight: () => false } }, hasFlag: () => false, areaName: () => map.areaName?.(x, y) || map.name,
});

test('曲: bgmAt の ない 町と フィールドは、その マップの 曲', () => {
  const list = Object.values(MAPS).filter((m) => m.kind !== 'dungeon' && !m.bgmAt);
  assert.ok(list.length >= 25, `${list.length}`);
  for (const m of list) {
    assert.ok(m.bgm, `${m.id}: 曲が 決まって いる`);
    assert.equal(bgmOf(m), m.bgm, m.id);
  }
});

test('曲: どの マップの どの マスでも、本当に ある 曲（ミドリナ地方の 草原は いつもの 曲）', () => {
  const ids = new Set(TRACK_IDS);
  // まだ 閉じて いる 章の 地図は 入れないので、曲も まだ 一覧に 無い（下の テストで、開けた 形を ためす）
  const list = Object.values(MAPS).filter((m) => !chapterShut(m.id));
  assert.ok(list.length > 300, `${list.length}`);
  for (const m of list) {
    for (let y = 1; y < m.h; y += 7) for (let x = 1; x < m.w; x += 7) { const id = bgmOf(m, x, y); assert.ok(quiet(m, x, y) ? id === null : ids.has(id), `${m.id} (${x},${y}) ${id}`); }
  }
  assert.equal(bgmOf(MAPS.overworld, 60, 100), 'field');
});

test('曲: 無音の 所は ドアだけの 原だけ（1マスずつ）・入ると 曲が 止まるだけ・出ると また 鳴る', { skip: chapterShut(C18A_MAP.drift) }, () => {
  const m = MAPS[C18A_MAP.drift]; let n = 0;
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const id = bgmOf(m, x, y); assert.equal(id, quiet(m, x, y) ? null : m.bgm, `(${x},${y})`); if (id === null) n++; }
  assert.equal(n, QW * QH);
  const log = [], au = new GameAudio(); au.markHeard = () => {};
  au.play(null); assert.equal(au.pending ?? null, null, 'まだ 音を 出せない 画面でも 止まらない');
  au.ctx = {}; au.engine = { start: (id) => log.push(id), stop: () => log.push('stop') };
  for (const [x, y] of [[QX - 1, QY], [QX, QY], [QX + 1, QY], [QX - 1, QY]]) au.play(bgmOf(m, x, y));
  assert.deepEqual(log, [m.bgm, 'stop', m.bgm]); assert.equal(au.music.id, m.bgm);
});

test('曲: 章を 全部 開けた 形でも、上の 2つが 正しい', { skip: !Object.values(MAPS).some((m) => chapterShut(m.id)) }, () => {
  const r = spawnSync(process.execPath, ['--import', './test/c17d-open-hook.mjs', 'test/area-bgm-r146.test.js'], { cwd: fileURLToPath(new URL('..', import.meta.url)), encoding: 'utf8', timeout: 170000, env: { ...process.env, NODE_TEST_CONTEXT: '' } });
  assert.equal(r.status, 0, r.stdout.slice(-1800) + r.stderr.slice(-600));
});
