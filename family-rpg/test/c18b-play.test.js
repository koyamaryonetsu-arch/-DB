// 第6部 第1章 第2幕の しかけ（つり合い・落ちる 荷・くずれる 坂・巻いた 布・夜の 山番）: 幕を 開けた 形で べつの node で（c18b-play-run.mjs）※ ネタバレ注意
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import * as R from '../public/js/shared/maps/c18b-rows.js';
import { LINKS18B, SHIPS_H18B, heightAt18b, linkFlag18b, linked18b, scaleFlag18, scaleMoved18b, scaleNow18b, withLoad, SCALES0 } from '../public/js/shared/c18b-scales.js';
import { playScripts18b } from '../public/js/shared/data/story-c18b-play.js';
import { SFX_C18A } from '../public/js/client/sfx-c18a.js';

const root = new URL('..', import.meta.url).pathname, states = [...Array(1024)].map((_, n) => [...Array(5)].map((__, i) => Math.floor(n / 4 ** i) % 4).join(''));
test('つり合い: 船の 高さ・板の しるしは、地図の 表と 同じ。板が 渡るのは 同じ 高さの 時だけ', () => {
  R.SHIPS18B.forEach((l, f) => { assert.equal(l.length, SHIPS_H18B[f].length); for (const st of states) l.forEach((s, i) => assert.equal(heightAt18b(f, i, st), Array.isArray(s.lv) ? s.lv[+st[s.pair - 1]] : s.lv, `${f} ${i} ${st}`)); });
  R.PLANKS18B.forEach((l, f) => { const flags = l.filter((q) => q.flag?.startsWith('@sc')).map((q) => q.flag.replace('|c18b_rope', '')); assert.deepEqual(flags.sort(), LINKS18B[f].map((k) => linkFlag18b(f, k)).sort()); });
  for (const st of states) for (const [f, l] of LINKS18B.entries()) for (const k of l) assert.equal(scaleFlag18(linkFlag18b(f, k), st, () => false), linked18b(f, k, st)); assert.equal(scaleFlag18('@sc1:1|c18b_rope', SCALES0, (x) => x === 'c18b_rope'), true); assert.equal(scaleFlag18('@night', SCALES0, () => false), undefined);
  for (const p of [1, 2, 3, 4, 5]) for (let n = 0; n < 4; n++) { const st = withLoad(SCALES0, p, n); for (const t of [scaleNow18b(p, st), scaleMoved18b(p, SCALES0, st)]) for (const x of t.split('\n')) assert.ok([...x].length <= 24, x); }
});
test('閉じて いる 間は 台本が 空。使う 音は ある', () => {
  const x = { flag: () => true, char: {}, c: {} }; for (const f of Object.values(playScripts18b(false))) assert.deepEqual(f(x), []);
  for (const id of ['c18a_creak', 'c18a_haul', 'c18a_anchor', 'c18a_cloth', 'c18a_reel']) assert.ok(SFX_C18A[id], id);
});
for (const [m, name] of [['scales', 'つり合い: すぐ 動く・同時・切れる・後から・ほかの 冒険'], ['scene', '場面 1-2・1-3・7-3・7-4'], ['load', '落ちる 荷: 合図 → 1回だけ 当たる・たおれない'], ['slide', '坂: 歩けば 安全・走ると 流れて 起きる・また 眠る'], ['cloth', '巻いた 布: 印は リーダー・走れる'], ['yama', '山番: 抜ける・分かれて 戦う・時間・品は 1人 1回'], ['lost', '山番: 負け・山を 出る・切れる → 必ず 終わる'], ['old', '前の 版の 画面の 人が いても 止まらない']]) {
  test(name, () => { const r = spawnSync(process.execPath, ['--import', './test/c18b-open-hook.mjs', 'test/c18b-play-run.mjs', m], { cwd: root, encoding: 'utf8', timeout: 240000 }); assert.equal(r.status, 0, `${r.stdout.slice(-400)}\n${r.stderr.slice(-1800)}`); assert.match(r.stdout, /"ok":true/); });
}
