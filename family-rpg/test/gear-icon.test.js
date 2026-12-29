// 第144回: そうびの 札の 絵（gear-icon-paint.js・gear-icon-acc.js・hero-fine-marks.js・gear-icon.js）
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS } from '../public/js/shared/data/items.js';
import { paintGear, ICON } from '../public/js/client/render/gear-icon-paint.js';
import { ACC } from '../public/js/client/render/gear-icon-acc-list.js';
import { FORMS } from '../public/js/client/render/gear-icon-acc.js';
import { MARKS, markOf } from '../public/js/client/render/hero-fine-marks.js';
import { SHAPES } from '../public/js/client/render/hero-fine-regal-kit.js';
import { readLook } from '../public/js/client/render/hero-fine-gear-list.js';
import { GearIcons, ghostOf, gearIcon } from '../public/js/client/render/gear-icon.js';

const TYPES = ['weapon', 'armor', 'shield', 'head', 'acc'];
const base = (t) => Object.keys(ITEMS).filter((i) => ITEMS[i].type === t && !ITEMS[i].base);
const sum = (im) => { let h = 7; const u = new Uint32Array(im.rgba.buffer); for (let i = 0; i < u.length; i++) h = (Math.imul(h, 31) + u[i]) | 0; return h; };

test('全部の もとの 品に 絵が あり、おなじ 絵は 1組も ない', () => {
  const seen = new Map(), same = [];
  for (const t of TYPES) for (const id of base(t)) {
    const im = paintGear(id);
    assert.ok(im && im.w === ICON && im.h === ICON, id);
    let n = 0, edge = 0;
    for (let i = 0; i < ICON * ICON; i++) if (im.rgba[i * 4 + 3]) { n++; const x = i % ICON, y = (i / ICON) | 0; if (!x || !y || x === ICON - 1 || y === ICON - 1) edge++; }
    assert.ok(n > 1500, `${id}: 小さすぎる ${n}`);
    assert.equal(edge, 0, `${id}: はしで 切れて いる`);
    const k = sum(im);
    if (seen.has(k)) same.push([seen.get(k), id]);
    seen.set(k, id);
  }
  assert.deepEqual(same, []);
});

test('アクセサリーは 全部 手で 形を きめて ある・書きまちがいが ない', () => {
  assert.deepEqual(base('acc').filter((i) => !ACC.has(i)), []);
  for (const [id, r] of ACC) {
    const S = readLook(r);
    assert.ok(ITEMS[id] || /^c19a/.test(id) && !ITEMS.c19af_akari, id); // 第6部 第2章 第1幕の 品は 絵だけ 先に 入った（品の データが 入ったら ほかの 品と おなじ たしかめに なる）
    assert.ok(FORMS[S.type], `${id}: ${S.type}`);
    if (S.e) assert.ok(SHAPES[S.e], `${id}: ${S.e}`);
  }
  for (const id of MARKS.keys()) {
    const M = markOf(id);
    assert.ok(ITEMS[id] || /^c19a/.test(id) && !ITEMS.c19af_akari, id);
    if (M.obj) { assert.ok(FORMS[M.obj.type], id); if (M.obj.e) assert.ok(SHAPES[M.obj.e], id); } else { assert.match(M.c, /^#[0-9a-f]{6}$/, id); if (M.e) assert.ok(SHAPES[M.e], `${id}: ${M.e}`); }
  }
});

test('鍛えた 物は もとの 品の 絵・知らない id や 道具は null', () => {
  const up = Object.keys(ITEMS).find((i) => ITEMS[i].base === 'iron_sword');
  assert.equal(sum(paintGear(up)), sum(paintGear('iron_sword')));
  assert.equal(paintGear('zzz'), null);
  assert.equal(paintGear(null), null);
  assert.equal(paintGear('herb'), null);
  assert.equal(gearIcon('iron_sword'), null); // 画面の ない 所では なにも しない
  for (const id of ['iron_sword', 'zzz', undefined]) assert.match(ghostOf(id), /^data:image\/svg/);
});

test('GearIcons: 見えた 分だけ・あとの 物が 先・上限を こえたら 画面に ない 物から すてる', async () => {
  const live = [], jobs = [], freed = [];
  const el = () => ({ style: {}, dataset: {}, src: '', decode: async () => {} });
  globalThis.document = { createElement: el, querySelectorAll: () => live };
  try {
    const w = { postMessage: (j) => jobs.push(j.id), terminate() {} };
    const G = new GearIcons({ cap: 250, makeWorker: () => w, url: (b) => `blob:${b.id}`, free: (u) => freed.push(u) });
    const ids = base('weapon').slice(0, 5), els = ids.map((i) => G.icon(i));
    assert.ok(els.every((e) => e.src.startsWith('data:')));
    G.drop(els[4]); // もう 見えない
    G.tick(); w.onmessage({ data: { ready: true } });
    assert.deepEqual(jobs, [ids[3], ids[2]]); // 1度に 2まい・あとから 見えた 物が 先
    const send = async (id) => { w.onmessage({ data: { id, f: { blob: { id, size: 100 } } } }); await new Promise((r) => setTimeout(r, 5)); };
    live.push(els[3]);
    await send(ids[3]); await send(ids[2]); await send(ids[1]);
    assert.equal(els[3].src, `blob:${ids[3]}`);
    assert.deepEqual(freed, [`blob:${ids[2]}`]); // 3 は 画面に いるので のこる
    assert.ok(!jobs.includes(ids[4]));
    assert.equal(G.icon(ids[3]).src, `blob:${ids[3]}`); // 2度目は すぐ
    await send(ids[0]);
    clearTimeout(G.rest); clearTimeout(G.timer);
  } finally { delete globalThis.document; }
});
