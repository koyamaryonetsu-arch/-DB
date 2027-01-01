// 盾の 大きさと 見え方（render/hero-shield-fit.js の 表）: 体に あう 高さ・形ごとの ちがい・4つの 向きから 見える・絵の はしで 切れない
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paintHero } from '../public/js/client/render/hero.js';
import { MARGIN } from '../public/js/client/render/hero-motion.js';
import { shieldOf } from '../public/js/client/render/hero-gear.js';
import { POSES } from '../public/js/client/render/hero-poses.js';
import { CATS, MOVES, swingBody } from '../public/js/client/render/famact-swing.js';
import { ITEMS } from '../public/js/shared/data/items.js';

const K = 4, TORSO = 31.4 - 21.2; // 1マス = 4画素、体の 高さ（hero.js の pose: 肩〜こし）
const DIRS = ['down', 'left', 'right', 'up'];
const paint = (shield, dir, { look = { body: 0 }, job = 'fighter', motion = null, room = MARGIN, weapon = null } = {}) => paintHero(look, job, { shield, weapon }, dir, 0, 8, motion, motion ? null : room);
// 盾が ある 絵と ない 絵の ちがう 所 → 盾の わく（マス）と 画素の 数
// grown: ない 絵では すきとおって いた 所だけ（盾の うでの かまえの ちがいを 数えない）
function area(id, dir, op, grown = false) {
  const a = paint(id, dir, op), b = paint(null, dir, op), box = { x0: a.w, x1: -1, y0: a.h, y1: -1, n: 0 };
  for (let i = 0; i < a.w * a.h; i++) {
    if (grown ? !a.rgba[i * 4 + 3] || b.rgba[i * 4 + 3] : [0, 1, 2, 3].every((c) => a.rgba[i * 4 + c] === b.rgba[i * 4 + c])) continue;
    const x = i % a.w, y = (i / a.w) | 0;
    box.x0 = Math.min(box.x0, x); box.x1 = Math.max(box.x1, x); box.y0 = Math.min(box.y0, y); box.y1 = Math.max(box.y1, y); box.n++;
  }
  return { ...box, h: (box.y1 - box.y0 + 1) / K, top: box.y0 / K - MARGIN.t, bottom: (box.y1 + 1) / K - MARGIN.t };
}
// 形 → [品, 体の 高さの 何倍か（いちばん 小さい・大きい）]
const SIZE = {
  round: [['leather_shield', 'ironwood_shield'], 0.92, 1.15], shell: [['mermaid_shield'], 1, 1.2], light: [['light_shield'], 0.95, 1.2], moon: [['crescent_shield'], 0.95, 1.2],
  kite: [['scale_shield', 'flame_shield'], 1.2, 1.45], heater: [['iron_shield', 'silver_shield'], 1.2, 1.45], crest: [['star_shield'], 1.2, 1.45], dragon: [['dragon_shield'], 1.2, 1.45], mirror: [['aegis_shield'], 1.2, 1.45],
  tower: [['platinum_shield', 'guardian_shield'], 1.48, 1.7], plaque: [['gold_button'], 0.85, 1.05], case: [['briefcase'], 0.7, 0.9],
};

test('盾の 高さは 体に あい、形ごとに ちがう（大盾 > ヒーター・カイト > 丸い 盾）', () => {
  const mid = {};
  for (const [kind, [ids, lo, hi]] of Object.entries(SIZE)) {
    const r = ids.map((id) => {
      assert.equal(shieldOf(id).kind, kind, id);
      const a = area(id, 'down'), q = a.h / TORSO;
      assert.ok(q >= lo && q <= hi, `${id}（${kind}）: 体の ${q.toFixed(2)}倍（${lo}〜${hi}）`);
      assert.ok(a.top >= 19.5, `${id}: 顔に かからない（上 ${a.top}）`);
      assert.ok(a.bottom <= 37.5, `${id}: 足まで さがらない（下 ${a.bottom}）`);
      return q;
    });
    mid[kind] = [Math.min(...r), Math.max(...r)];
  }
  for (const k of ['kite', 'heater']) { assert.ok(mid.tower[0] > mid[k][1], `大盾 > ${k}`); assert.ok(mid[k][0] > mid.round[1], `${k} > 丸い 盾`); }
});

test('どの 盾も 4つの 向きから はっきり 見える（長い 髪の うしろ姿も）', () => {
  for (const [ids] of Object.values(SIZE)) for (const id of ids) {
    if (id === 'briefcase') continue; // かばんは 手に さげる 物（よこむきの おくの 手では 体に かくれる）
    for (const dir of DIRS) for (const weapon of ['iron_sword', null]) assert.ok(area(id, dir, { weapon }).n > 500, `${id} ${dir} ${weapon}`);
    for (const style of ['long', 'hime', 'wavy']) assert.ok(area(id, 'up', { look: { body: 1, style } }).n > 90, `${id} ${style}`);
  }
});

// 盾の 画素が 絵の はしに つかない（上は ぼうしの 場所なので 見ない）
function uncut(im, name) {
  const { w, h, rgba } = im, on = (x, y) => rgba[(y * w + x) * 4 + 3] > 200;
  for (let y = 0; y < h; y++) assert.ok(!on(0, y) && !on(w - 1, y), `${name}: よこで 切れた（y ${y}）`);
  for (let x = 0; x < w; x++) assert.ok(!on(x, h - 1), `${name}: 下で 切れた`);
}
test('うごく 絵の はしで 盾が 切れない（歩く・走る・立つ・ふる・攻撃の 構え）', () => {
  for (const id of ['guardian_shield', 'dragon_shield', 'c16cf_sori', 'crescent_shield']) {
    for (const act of ['walk', 'run', 'idle', 'swing']) for (const dir of DIRS) for (const t of [0, 0.25, 0.5, 0.75]) uncut(paint(id, dir, { look: { body: 1, style: 'long' }, motion: { act, t } }), `${id} ${act} ${dir} ${t}`);
    for (const k of ['stand', 'down', 'open', 'leap', 'pounce', 'skid', 'turnA', 'turnB']) uncut(paint(id, POSES[k].dir || 'right', { motion: { act: 'atk', t: 0, pose: POSES[k] } }), `${id} ${k}`);
  }
});
test('よはくの ない 絵（32×42）でも、正面の 盾は 切れない', () => {
  for (const id of Object.keys(ITEMS).filter((k) => ITEMS[k].type === 'shield' && !ITEMS[k].base)) {
    const a = area(id, 'down'), right = (a.x1 + 1) / K - MARGIN.l;
    assert.ok(right <= 31.75, `${id}: 右の はし ${right}`);
  }
});

test('歩く・走る 間、盾は となりの コマから とばない', () => {
  for (const act of ['walk', 'run', 'idle', 'swing']) for (const dir of DIRS) {
    let p = null;
    for (let i = 0; i <= 12; i++) {
      const a = area('silver_shield', dir, { motion: { act, t: (i % 12) / 12 } }), c = a.y1 / K;
      if (p !== null && !(act === 'swing' && i === 12)) assert.ok(Math.abs(c - p) <= 2.5, `${act} ${dir} ${i}: ${Math.abs(c - p)}`);
      p = c;
    }
  }
});

// 横から見る 冒険の 攻撃（武器 10種 × 5回）: おくの 手の 盾は ずっと 体の まえ
test('攻撃の 間 ずっと、盾は 体の まえに あり、となりの コマから とばない', () => {
  const memo = new Map(), mg = 24; // MARGIN_ATK.l
  const at = (k) => {
    if (!memo.has(k)) {
      const dir = POSES[k].dir || 'right', a = area('iron_shield', dir, { motion: { act: 'atk', t: 0, pose: POSES[k] } }, true);
      memo.set(k, { dir, x: (a.x0 + a.x1 + 1) / 2 / K - mg - 16, front: (a.x1 + 1) / K - mg - 16, y: a.y1 / K });
    }
    return memo.get(k);
  };
  for (const cat of CATS) for (let k = 1; k <= MOVES[cat].length; k++) {
    let p = at('stand');
    for (let i = 0; i <= 200; i++) {
      const b = swingBody(cat, k, i / 200), q = at(b.pose), name = `${cat} ${k}回目 ${b.pose}`;
      if (q.dir === 'up') { assert.ok(q.x > -12, `${name}: 体の よこへ 出すぎ（${q.x}）`); p = null; continue; } // 回転切りの うしろ姿
      assert.ok(q.x > 4, `${name}: 盾が 体の まえに ない（${q.x}）`);
      if (p && p.dir === q.dir) assert.ok(Math.abs(q.front - p.front) <= 3 && Math.abs(q.y - p.y) <= 5, `${name}: とんだ（よこ ${q.front - p.front}・たて ${q.y - p.y}）`); // 体の たおれ・しゃがみの 分だけ
      p = q;
    }
  }
  for (const k of Object.keys(POSES)) if (!POSES[k].dir) assert.ok(at(k).x > 4, k);
});
