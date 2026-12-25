// 装備・見た目の 画面の つり合い（ui/gear-stage.js・gear-css.js・gear-screen.js）
//   人の 高さ（全体 150〜165css・選ぶ 画面 115〜130css）・札の 大きさ・人と 札が 重ならない・ドットの 角を ならす・名前と 文が 切れない
//   （画面での 見え方は ブラウザで 測る。ここは おなじ 数〈CSS の 数・人の 絵〉から 計算で 確かめる）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stageSize, monLimit, MAX_N } from '../public/js/client/ui/gear-stage.js';
import { gearCompare } from '../public/js/shared/gear-base.js';
import { equipCompareHtml } from '../public/js/client/ui/equip-compare.js';
import { gearDetailHtml } from '../public/js/client/ui/info.js';
import { paintFrame } from '../public/js/client/render/hero-frame.js';
import { MARGIN } from '../public/js/client/render/hero-motion.js';
import { shrink, triple, fitTo, monBox, paintMon } from '../public/js/client/render/mon-fine.js';
import { MonCache } from '../public/js/client/render/mon-fine-cache.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { MONSTER_FRIENDS } from '../public/js/shared/data/companions.js';

const src = (f) => readFileSync(new URL(`../public/js/client/${f}`, import.meta.url), 'utf8');
const css = src('ui/gear-css.js');
const num = (re) => { const m = css.match(re); assert.ok(m, `CSS: ${re}`); return m.slice(1).map(Number); };
const LOOK = { body: 0, hair: 1, hairColor: 2, skin: 0, color: 3 };
// スマホ たて: 画面の わく（6px）・ふち（3px）・すきま（8px。ひくい 画面は 6px）を ひいた 舞台の はば
const [SLOT_W] = num(/\.gs-slot \{ align-self: center; justify-self: center; width: (\d+)px/), [TILE_W] = num(/--tw, (\d+)px/);
const [SH0, SHV, SH1] = num(/\.gs-main \{ --sh: clamp\((\d+)px, (\d+)vh, (\d+)px\)/);
const PHONES = [[360, 640, 3], [375, 667, 2], [390, 844, 3], [412, 915, 2.625], [430, 932, 2], [390, 844, 1.5], [390, 844, 1]];
const stageOf = (w, h) => ({ w: w - 12 - 6 - (h <= 720 ? 12 : 16), h: Math.max(SH0, Math.min(SH1, (h * SHV) / 100)) });
const bodyOf = (f) => { // 絵の 中の 人の 広さ（ドット）
  let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) if (f.rgba[(y * f.w + x) * 4 + 3] > 40) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return { w: (x1 - x0 + 1) / f.res, h: (y1 - y0 + 1) / f.res, l: f.ax - x0 / f.res, r: (x1 + 1) / f.res - f.ax };
};
const FOOT = (MARGIN.t + 42) / 2 - 3, DH = (42 + MARGIN.t + MARGIN.b) / 2, DW = (32 + MARGIN.l * 2) / 2;

test('人の 高さ: スマホ たての 全体で 150〜165css・選ぶ 画面で 115〜130css（どの 画素比でも）', () => {
  const [ph0, phv, ph1] = num(/\.gs-pick \{[^}]*grid-template-rows: auto clamp\((\d+)px, (\d+)vh, (\d+)px\)/), [pgy, pgx] = num(/\.gs-pick \.gs-stage \{ [^}]*--gy: (\d+)%; --gx: (\d+)%/);
  const [gy] = num(/\.gs-stage \{ --gl: [^;]+; --gy: (\d+)%/), [pickU] = num(/\.gs-pick \.gs-stage \{ [^}]*--u: ([\d.]+)/);
  const f = paintFrame({ look: LOOK, job: 'warrior', ek: 'iron_sword,iron_armor,iron_shield,iron_helm', dir: 'down', act: 'idle', i: 0, res: 8 }), b = bodyOf(f);
  for (const [w, h, dpr] of PHONES) {
    const s = stageOf(w, h), room = Math.min((s.h * gy) / 100 / FOOT, (s.h * (100 - gy)) / 100 / (DH - FOOT), (s.w - 2 * SLOT_W) / DW);
    const a = stageSize(1, room, dpr), ph = Math.max(ph0, Math.min(ph1, (h * phv) / 100)), pw = ((s.w - 6) * 0.92) / 1.92;
    const p = stageSize(pickU, Math.min((ph * pgy) / 100 / FOOT, (ph * (100 - pgy)) / 100 / (DH - FOOT), (2 * pw * pgx) / 100 / DW), dpr);
    assert.ok(b.h * a.dot >= 150 && b.h * a.dot <= 165, `全体 ${w}×${h}@${dpr}: ${(b.h * a.dot).toFixed(1)}`);
    assert.ok(b.h * p.dot >= 115 && b.h * p.dot <= 130, `選ぶ ${w}×${h}@${dpr}: ${(b.h * p.dot).toFixed(1)}`);
    for (const x of [a, p]) assert.ok(Number.isInteger(x.n) && x.n <= MAX_N && Math.abs(x.dot * dpr - x.n) < 1e-9, '1ドットが 画素に ちょうど');
    // 長い 武器・大きな 羽の わくごと、左右の 札の 間に 入る
    assert.ok(DW * a.dot <= s.w - 2 * SLOT_W + 1e-9, `${w}: 札に かからない`);
    assert.ok(FOOT * a.dot <= (s.h * gy) / 100, `${w}: 上が 切れない`);
  }
});

test('札: 全体の 画面は はば 約62css・名前 こみの 高さ 80css くらい・押せる 広さは 44css 以上・3つ 入る', () => {
  assert.ok(TILE_W >= 58 && TILE_W <= 66 && SLOT_W >= TILE_W);
  const [max] = num(/var\(--slh, (\d+)px\)/);
  for (const [w, h] of PHONES) {
    const row = (stageOf(w, h).h - 12) / 3, high = Math.min(row, max);
    assert.ok(high >= 76 && high <= 90, `${w}×${h}: ${high}`);
  }
  assert.match(css, /\.gt-out > \.gt \{[^}]*width: var\(--tw, 62px\)/);
});

test('名前: 11css より 小さく しない・部位の 札の 名前は 2行に 入る（15文字 以上の 数個だけ 3行）', () => {
  const [min] = num(/\.gt-nm \{[^}]*font-size: clamp\((\d+)px/);
  assert.ok(min >= 11);
  assert.doesNotMatch(css, /\.gt-nm(\.long)? \{ font-size: 0\./, '長い 名前も 小さく しない');
  const names = new Set(Object.values(ITEMS).filter((x) => ['weapon', 'armor', 'shield', 'head', 'acc'].includes(x.type) && !x.base && !x.plus && !x.lb).map((x) => x.name));
  const per = Math.floor((SLOT_W + 0.5) / min), long = [...names].filter((n) => n.length > per * 2);
  assert.ok(per >= 7 && long.length <= 6, long.join('・'));
});

test('ドットの 角を ならす: 新しい 色を 作らない・ななめの 階段が へる・まっすぐな 線は その まま・ちょうどの 大きさに なる', () => {
  const O = 0, K = 0xff201020, W = 0xffffffff;
  const im = (rows) => new Uint8ClampedArray(new Uint32Array(rows.flat()).buffer);
  const t = triple(im([[K, W, W], [W, K, W], [W, W, K]]), 3, 3), px = new Uint32Array(t.rgba.buffer);
  assert.deepEqual([t.w, t.h], [9, 9]);
  assert.ok([...px].every((c) => c === K || c === W));
  assert.ok([...px].filter((c) => c === K).length > 27, 'ななめの 線の かどが うまる');
  const line = triple(im([[O, K, O], [O, K, O], [O, K, O]]), 3, 3), lp = new Uint32Array(line.rgba.buffer);
  for (let y = 0; y < 9; y++) assert.deepEqual([...lp.slice(y * 9, y * 9 + 9)], [O, O, O, K, K, K, O, O, O]);
  const f = paintFrame({ look: LOOK, job: 'warrior', ek: 'iron_sword,iron_armor,,', dir: 'down', act: 'idle', i: 0, res: 8 });
  for (const n of [6, 8, 9, 12, 16, 18, 24]) {
    const g = paintFrame({ look: LOOK, job: 'warrior', ek: 'iron_sword,iron_armor,,', dir: 'down', act: 'idle', i: 0, res: 8, px: n });
    assert.equal(g.res, n);
    assert.ok(Number.isInteger(g.w) && g.w % n === 0 && g.h % n === 0 && g.rgba.length === g.w * g.h * 4, `${n}: ドットの ますめで 切る`);
    assert.ok(Math.abs(bodyOf(g).h - bodyOf(f).h) < 0.5, `${n}`);
  }
  assert.equal(fitTo(f.rgba, f.w, f.h, f.w, f.h).rgba, f.rgba, 'おなじ 大きさなら そのまま');
});

test('長い 武器・大きな 羽・逆立つ 髪: 絵が わく（よはくごと 21×25 ドット）の 中に ある', () => {
  const look = { body: 0, hair: 1, hairColor: 2, skin: 0, color: 3 }, W = (32 + MARGIN.l * 2) * 4, H = (42 + MARGIN.t + MARGIN.b) * 4, foot = ((MARGIN.t + 42) / 2 - 3) * 8;
  for (const [job, ek] of [['warrior', 'p6r_drake_axe,cs_storm_mantle,,cs_gale_helm'], ['pirate_king', ',,,'], ['ss3', ',,,'], ['facility_ai', 'mop,,,']]) {
    for (const dir of ['down', 'left', 'up', 'right']) {
      const f = paintFrame({ look, job, ek, dir, act: 'idle', i: 0, res: 8 }), x = W / 2 - f.ax * 8, y = foot - f.ay * 8;
      assert.ok(Number.isInteger(x) && Number.isInteger(y), 'わくの ますめに のる');
      assert.ok(x >= 0 && y >= 0 && x + f.w <= W && y + f.h <= H, `${job} ${dir}: ${[x, y, f.w, f.h]}`);
    }
  }
});

test('ちぢめ方: 2画素ずつの 平均・すけた 所の 色は まざらない・大きくする 時は ますめの まま', () => {
  const px = (...l) => new Uint8ClampedArray(l.flat());
  const R = [200, 0, 0, 255], O = [0, 0, 0, 0], G = [0, 100, 0, 255];
  assert.deepEqual([...shrink(px(R, R, R, R), 2, 2, 1, 1).rgba], R);
  const half = [...shrink(px(R, O, R, O), 2, 2, 1, 1).rgba];
  assert.ok(half[0] >= 199 && half[1] === 0 && Math.abs(half[3] - 128) <= 1);
  assert.deepEqual([...shrink(px(R, G), 2, 1, 4, 1).rgba], [...R, ...R, ...G, ...G]);
});

test('魔物: 小さい 魔物は 人の むね〜頭くらい・大きい 魔物は 人より 大きく・もとより 大きい 絵も 画素 ちょうどで', () => {
  const M = new MonCache(), jobs = [];
  M.heroes = { extra: [], later: [], tick() {}, fineAllowed: () => true, mode: 'auto', res: 8 };
  M.want = (k, mon) => jobs.push(mon);
  const tall = (sp) => { const [w, h] = M.natural(sp), n = Math.max(w, h); return [(w * monLimit(n)) / n, (h * monLimit(n)) / n]; };
  assert.ok(tall('pururin')[1] > 11 && tall('pururin')[1] < 20, `ぷるりん ${tall('pururin')}`);
  let last = 0;
  for (const n of [16, 24, 30, 40, 60, 90, 150]) { assert.ok(monLimit(n) >= last && monLimit(n) <= 25); last = monLimit(n); }
  for (const sp of Object.keys(MONSTER_FRIENDS)) if (M.natural(sp)) assert.ok(Math.max(...tall(sp)) >= 12 && Math.max(...tall(sp)) <= 25, sp);
  for (const n of [8, 16, 24]) M.stage('pururin', 18, n, () => {});
  assert.equal(jobs.length, 3);
  jobs.forEach((j, i) => assert.ok(Math.abs(j.res - [8, 16, 24][i]) < 0.1 && j.up, `${j.res}`));
  const B = monBox(jobs[2].art), big = paintMon({ ...jobs[2] });
  assert.ok(jobs[2].W > B.w);
  assert.deepEqual([big.w, big.h], [jobs[2].W, jobs[2].H]);
  assert.equal(paintMon({ ...jobs[2], up: false }).w, B.w, 'ほかの 画面では 今までどおり もとの 絵まで');
});

test('比べる 文: 1つの 強さを 1行で「20 → 24 ↑4」・もとの 強さは 鍛えて いて ちがう 時だけ', () => {
  const c = { job: 'warrior', jobs: { warrior: { lv: 5, b: 0 } }, level: 20, seeds: {}, equip: { weapon: 'iron_sword' } };
  const text = (h) => h.replace(/<\/div>/g, '\n').replace(/<[^>]*>/g, '');
  const a = equipCompareHtml(c, 'weapon', 'iron_sword', 'silver_sword', 'line'), r = gearCompare(c, 'weapon', 'iron_sword', 'silver_sword').rows[0];
  assert.match(text(a), new RegExp(`${r.n}${r.curNow}→${r.candNow}↑${r.dNow}`));
  assert.ok(a.includes('eqc-d up') && !a.includes('もと') && !a.includes('<table'));
  const b = equipCompareHtml(c, 'weapon', 'silver_sword', 'silver_sword+3', 'line'), q = gearCompare(c, 'weapon', 'silver_sword', 'silver_sword+3').rows[0];
  assert.match(text(b), new RegExp(`${q.curNow}→${q.candNow}↑${q.dNow}もと ${q.curBase}→${q.candBase}`));
  const off = equipCompareHtml(c, 'weapon', 'iron_sword', null, 'line');
  assert.ok(off.includes('eqc-d down') && /→0↓/.test(text(off)));
});

test('説明: 強さ → 効果 → だれが 使えるか の じゅん（装備の 画面だけ）・つづきが ある 時は ▼', () => {
  const c = { job: 'warrior', jobs: { warrior: { lv: 5, b: 0 } }, level: 20, seeds: {}, equip: {} };
  const at = (h) => ['gd-stats', 'gd-fx', 'gd-meta', 'gd-more'].map((k) => h.indexOf(k));
  const a = at(gearDetailHtml('p6r_drake_axe', { char: c, fxFirst: true })), b = at(gearDetailHtml('p6r_drake_axe', { char: c }));
  assert.ok(a[0] >= 0 && a[0] < a[1] && a[1] < a[2] && a[2] < a[3], a.join());
  assert.ok(b[2] < b[1], '道具の まどは 今までどおり');
  const g = src('ui/gear-screen.js');
  assert.equal((g.match(/fxFirst: true/g) || []).length, 2);
  assert.match(g, /moreMark\(note\)/);
  assert.match(g, /moreMark\(info\)/);
  assert.match(css, /\.gs-main \{[^}]*grid-template-rows: auto repeat\(3, calc\(\(var\(--sh\) - 12px\) \/ 3\)\) auto minmax\(0, 1fr\) auto auto;/, '空いた 所は ぜんぶ 文字に');
});
