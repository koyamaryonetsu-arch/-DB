// 第137回 F（o11）: 幻13・伝説9の いちばん 強い 技（Lv10）の えんしゅつの テスト
// ・どの グループにも いる テスト（予算・構えの 上限・敵1体/全体・敵→味方・味方に・音・時間が サーバーと おなじ・漢字なし）は groupReport('o11')（test/ax-check.js）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { groupReport, ONE, THREE } from './ax-check.js';
import { AX_TIME_O11, AX_SKILLS_O11 } from '../public/js/shared/data/ax-time-o11.js';
import { axPlan } from '../public/js/shared/ax-time.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { JOBS } from '../public/js/shared/data/jobs.js';
import { Effects } from '../public/js/client/render/battlefx.js';
import { AX_FINE } from '../public/js/client/render/axkit.js';
import { AX_BACK, drawAxBack } from '../public/js/client/render/axfx-back.js';
import { O11_ART, O11_SCENES } from '../public/js/client/render/axfx-o11-kit.js';
import { SFX_AX_O11 } from '../public/js/client/sfx-ax-o11.js';

const PH = { hyakki_taishou_sig: 'yako', kuni_saishou_sig: 'hall', tenka_kengou_sig: 'tengaku', ryujin_kenshi_sig: 'raien', hachiryu_hokage_sig: 'hinosato', touka_madoushi_sig: 'tobira', kuuchou_master_sig: 'kikai',
  yokai_bridge_sig: 'hashi', motoyan_keiji_sig: 'yorumachi', tenkaichi_king_sig: 'butai', otenki_shihan_sig: 'ooame', chaos_gunshi_sig: 'taikyoku', pta_kaichou_sig: 'gakkou' };
function firstParts(key, pts) {
  const fx = new Effects(), anim = AX_SKILLS_O11[key].anim || AX_SKILLS_O11[key];
  fx.play(anim, pts, null, { fromAlly: true, from: { x: 99, y: 122 }, ability: key, n: pts.length });
  const P = axPlan(anim, { key, n: pts.length });
  for (let t = 0; t <= P.charge + 16; t += 16) fx.update(16);
  return fx.parts;
}

test('第137回 o11: 表と え が そろう（共通の 調べ）', () => {
  const r = groupReport('o11');
  assert.deepEqual(r.problems, []);
  assert.equal(Object.keys(AX_TIME_O11).length, r.anims.length);
});

// とくに 弱かった 技 6つ（短い 版）
const SHORT = new Set(['msj_enzetsu', 'ot_inazuma', 'kg_futatachi', 'ky_kakuho', 'og_bakushou', 'hi_hwk_rocket']);
const SIGS = Object.keys(AX_SKILLS_O11).filter((k) => !SHORT.has(k));

test('第137回 o11: どれも その 職業の いちばん 強い 技（Lv10）で、長さは 1.6〜2.2びょう。幻は 伝説より 長い', () => {
  assert.equal(SIGS.length, 22);
  assert.equal(Object.keys(PH).length, 13);
  for (const key of SIGS) {
    const j = JOBS[ABILITIES[key].job];
    assert.ok(j.learn.some(([lv, id]) => lv === 10 && id === key), key);
    const T = axPlan(AX_SKILLS_O11[key].anim || AX_SKILLS_O11[key], { key });
    assert.ok(T.total >= 1600 && T.total <= 2200, `${key} ${T.total}`);
    if (PH[key]) assert.ok(T.total >= 2050, `${key} ${T.total}`); else assert.ok(T.total <= 2000, `${key} ${T.total}`);
  }
  // 短い 版は いちばん 強い 技より ずっと 短い（たたかいが 長く ならない）
  for (const key of SHORT) assert.ok(axPlan(AX_SKILLS_O11[key], { key }).total <= 1300, key);
});

test('第137回 o11: 背景が 変わり、つかう 絵が ぜんぶ ある', () => {
  for (const key of Object.keys(AX_SKILLS_O11)) for (const pts of [ONE, THREE]) {
    const ps = firstParts(key, pts), b = ps.filter((p) => p.kind === 'o11Back');
    assert.ok(b.length >= 1, `${key}: 背景`);
    if (PH[key]) assert.ok(b.some((p) => p.v === PH[key]), key);
    for (const p of b) assert.ok(O11_SCENES.has(p.v), p.v);
    const im = ps.filter((p) => p.img);
    assert.ok(ps.filter((p) => /^o11/.test(p.kind)).length >= (SHORT.has(key) ? 5 : 10), `${key}: 主役の 絵`);
    for (const p of im) assert.ok(O11_ART.has(p.img), `${key} ${p.img}`);
    for (const p of ps.filter((q) => q.pal && q.C)) for (const k of ['head', 'body', 'tail', 'leg']) assert.ok(O11_ART.has(`dr_${p.pal}_${k}`), `${p.pal} ${k}`);
    // 画面 ぜんたいの 光は 1つの 技で 2回まで
    assert.ok(ps.filter((p) => p.kind === 'flash').length <= 2, `${key}: 全面の 光`);
  }
});

test('第137回 o11: うしろの 絵は 敵より 先に かく（battle.js の 1行・ふつうの じゅんばんでは かかない）', () => {
  const src = readFileSync(new URL('../public/js/client/battle.js', import.meta.url), 'utf8');
  assert.ok(src.indexOf('drawAxBack(x, this.fx)') > 0 && src.indexOf('drawAxBack(x, this.fx)') < src.indexOf('for (const m of this.layout)'));
  for (const k of Object.keys(AX_BACK)) assert.equal(typeof AX_FINE[k], 'function', k);
  const calls = [];
  const x = new Proxy({}, { get: (t, k) => (k in t ? t[k] : (...a) => { calls.push(k); return a; }), set: (t, k, v) => { t[k] = v; return true; } });
  drawAxBack(x, { parts: [{ kind: 'o11Spr', age: 1, life: 9 }] });
  assert.equal(calls.length, 0, 'back で ない つぶは かかない');
});

test('第137回 o11: 幻の 13わざ だけ、虹と 金の ふち・紋章の わ・金の 星の 仕上げが つく（伝説より 上に 見える）', () => {
  for (const key of SIGS) {
    const ps = firstParts(key, THREE), n = (k) => ps.filter((p) => p.kind === k).length;
    assert.equal(n('o11Edge'), PH[key] ? 1 : 0, key);
    assert.equal(n('o11Ring'), PH[key] ? 1 : 0, key);
  }
});

test('第137回 o11: 音は ax_o11_〜・1つ 0.8びょう まで', () => {
  for (const [id, fn] of Object.entries(SFX_AX_O11)) {
    let end = 0;
    fn({ tone: () => {}, noise: (dur, o = {}) => { end = Math.max(end, (o.delay || 0) + dur); } }, (f, dur, o = {}) => { end = Math.max(end, (o.delay || 0) + dur); });
    assert.ok(end <= 0.8 + 1e-9, `${id} ${end.toFixed(2)}s`);
  }
});
