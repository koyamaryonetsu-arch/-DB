// 第159回 第5部 第3章 第3幕の 土地の 絵: 色の ない 大地（render/c17c-pale.js）… 前の 章・今 遊べる 章の 絵に さわらない・よぶと 輪で もどる
//   幕を 開けた 形の 確かめは c17c-pale-open.mjs（べつの node）
import test from 'node:test';
import { shutForm } from './shut-form.js';
import { PART5_C17B_OPEN } from '../public/js/shared/maps/c17b-flags.js';
import { PART5_C17C_OPEN } from '../public/js/shared/maps/c17c-flags.js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { MAPS } from '../public/js/shared/maps/index.js';
import { paleRGB, paleState, paleAt, paleSky, ringR, Pale3D, PAPER17, INK17 } from '../public/js/client/render/c17c-pale.js';
import { white17 } from '../public/js/shared/maps/c17b-names.js';

test('色を ぬく しき: 砂は 紙・黒い ふちは 線・海と 草は うすい 調子。色みは のこらず、紙より 明るく ならない', () => {
  assert.deepEqual(paleRGB(240, 220, 176), PAPER17); assert.deepEqual(paleRGB(0, 0, 0), INK17); assert.ok(PAPER17.every((v) => v <= 250));
  const sea = paleRGB(72, 184, 216), grass = paleRGB(124, 184, 76); for (const c of [sea, grass]) assert.ok(c[0] > 195 && c[0] < PAPER17[0] - 6, `${c}`);
  for (let i = 0; i < 400; i++) { const c = paleRGB((i * 37) % 256, (i * 91) % 256, (i * 53) % 256); assert.ok(c.every((v, k) => v >= INK17[k] - 0.01 && v <= PAPER17[k] + 0.01) && Math.max(...c) - Math.min(...c) <= 25); }
});
shutForm(import.meta.url, PART5_C17B_OPEN || PART5_C17C_OPEN, '旗が 閉じて いる 間は、どの 地図・どの 印でも 何も しない（材料に 1つも 足さない）', () => {
  const mats = [{ userData: {} }], p = new Pale3D({ Vector3: class { set() {} }, CanvasTexture: class {} });
  for (const m of Object.values(MAPS)) for (const has of [() => true, () => false, (k) => k === 'c17_act2']) { const f = { map: m, hasFlag: has, actors: new Map(), me: { x: 5, y: 5 }, skyFx: { quality: 1 } }; assert.equal(paleState(f), null, m.id); p.update(f, { static: { materials: mats } }); if (m.id !== 'c17a_iron') assert.equal(white17(m, has), false, m.id); }
  assert.deepEqual(mats, [{ userData: {} }]); assert.equal(paleAt(null, 3, 3), 0);
});
test('入口は どれも「色の ない 所が ある 時だけ」: 今の 絵の 出し方は その まま', () => {
  const s = (f) => readFileSync(new URL(`../public/js/client/${f}`, import.meta.url), 'utf8');
  assert.match(s('render/field3d.js'), /if \(f\.pale17s\) this\.scene\.fog\.color\.lerp/); assert.match(s('render/field3d.js'), /if \(m\.c15\) \(this\.pale3/); assert.match(s('field.js'), /if \(m\.c15\) paleGround2D/);
  assert.match(s('render/c15-scenery.js'), /const pal = f\.pale17s && !f\.pale17s\.done \? f\.pale17s : null/); assert.match(s('render/c15-light.js'), /if \(now && \(f\.map\.back17 \|\| white17\(/); assert.ok(!/SpriteMaterial|entities3d|heroes/.test(s('render/c17c-pale.js')), '人の 絵の 材料には さわらない');
});
test('輪: 0 から はじまり、もどらずに 広がる', () => { assert.equal(ringR(0), 0); for (let t = 0; t < 5; t += 0.1) assert.ok(ringR(t + 0.1) >= ringR(t)); assert.ok(ringR(4) >= 30); });
test('幕を 開けた 形で: 7つの 所・人の いる 所から 色が もどる・太鼓の村・前の 章の 人', () => {
  const r = spawnSync(process.execPath, ['--import', new URL('./c17c-open-hook.mjs', import.meta.url).href, new URL('./c17c-pale-open.mjs', import.meta.url).pathname], { encoding: 'utf8', timeout: 400000 }); assert.equal(r.status, 0, r.stderr.slice(-1500)); console.log(`# ${r.stdout.trim()}`);
  void paleSky;
});
