// 第141回 B組: すごろくの 盤の 見た目（こまと マスが 札に かくれない・全部の マスに 絵が ある など）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SgBoardView } from '../public/js/client/render/sugoroku.js';
import { BOARDS, BOARDS_SRC, SQ_TYPES, WHEEL } from '../public/js/shared/data/sugoroku.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { MONARENA_RANK_IDS } from '../public/js/shared/data/monarena.js';
import { sugorokuAction, applySugorokuBattle } from '../public/js/shared/world/sugoroku.js';
import { makeRng } from '../public/js/shared/rng.js';
import { cardsOf } from '../public/js/client/ui/sugoroku-cards.js';
import { SQ_ART_KEYS } from '../public/js/client/render/sugoroku-icons.js';
import { ITEM_ART } from '../public/js/client/render/sugoroku-items.js';
import { placeProps, SCENE_KINDS } from '../public/js/client/render/sugoroku-scene.js';
import { CREST_RANKS } from '../public/js/client/render/mona-crest.js';

// すごろくの しょりだけ うごかす 小さい 部屋
function room(seed) {
  const c = { id: 'c1', name: 'ソラ', level: 50, job: 'warrior', gold: 900000, coins: 1000, items: [], equip: {}, jobs: {}, skills: [], flags: {} };
  const w = { rng: makeRng(seed), data: { characters: { c1: c } }, parties: new Map(), sessions: new Map(), now: () => 1, markDirty() {}, sendSelf() {}, send() {} };
  return { w, c, s: { char: c, charId: 'c1', map: 'sugoroku_hall', casino: 'sugoroku' } };
}
const act = (w, s, msg) => { let out = {}; sugorokuAction(w, s, msg, (ok, text, extra) => { out = { ok, text, ...extra }; }); return out; };

// 絵を かかずに カメラだけ しらべる
const viewOf = (board, w, h, mode = 'follow', run = { bonus: 0 }) => Object.assign(Object.create(SgBoardView.prototype), {
  board, size: { w, h }, mode, run, zoom: 1, under: board.sq.filter((s) => s.under), tok: { x: 0, y: 0, lift: 0 },
});
// スマホ 縦・縦（低い）・横・PC の 盤の 大きさ
const SIZES = [[356, 430], [356, 300], [458, 320], [560, 410], [720, 640]];

test('こまと 1だん目の マスは、いつも 札（残り○回）の 下に 出る', () => {
  for (const b of BOARDS) for (const [w, h] of SIZES) for (const bonus of [0, 1]) for (const mode of ['follow', 'all']) {
    const v = viewOf(b, w, h, mode, { bonus });
    const c = v.cell();
    for (const s of b.sq) {
      Object.assign(v.tok, { x: s.x, y: s.y });
      const [cx, cy] = v.camAt(c);
      const ox = w / 2 - cx * c, oy = h / 2 - cy * c;
      const where = `${b.id} ${w}x${h} ${mode} ${s.key}`;
      const head = oy + (s.y - 0.45) * c, foot = oy + (s.y + 1) * c;
      assert.ok(head >= v.hudH() - 1, `${where} 頭 ${head} / 札 ${v.hudH()}`);
      assert.ok(foot <= h + 0.5, `${where} 足もと`);
      assert.ok(ox + s.x * c >= -0.5 && ox + (s.x + 1) * c <= w + 0.5, `${where} 横`);
      if (mode === 'all') assert.ok(oy >= v.hudH() && oy + b.h * c <= h, `${where} ぜんたい`);
    }
  }
});

// ───── 手に入れた 物の カード ─────
test('文から さがした カードが、サーバーで ほんとうに 手に入った 物・ゴールド・コインと 合う（全部の 盤・全部の マス）', () => {
  const seen = new Set();
  for (const [bi, B] of BOARDS.entries()) for (const sq of B.sq) for (let k = 0; k < 24; k++) {
    const { w, s, c } = room(bi * 1000 + sq.i * 40 + k);
    // となりの マスから「数を選ぶさいころ」で 1（分かれ道の 先は えらぶ）
    const prev = B.sq.find((q) => q.next.includes(sq.i));
    c.sugoroku = { clears: {}, run: { board: B.id, pos: prev ? prev.i : sq.i, rolls: 9, trail: [], sw: 0, dice: { pick: 5 }, stars: [], bosses: [], gold: 0, coins: 0, got: {}, pending: null, bonus: k % 3 === 0 ? 1 : 0 } };
    if (!B.dice?.includes('pick')) c.sugoroku.run.dice = {};
    let r = act(w, s, B.dice?.includes('pick') ? { action: 'sgRoll', die: 'pick', n: 1 } : { action: 'sgRoll', die: 'normal' });
    let ops = r.ops || [];
    for (let g = 0; g < 4 && r.sg?.pending; g++) {
      const p = r.sg.pending;
      if (p.kind === 'battle') { applySugorokuBattle(w, s, c, 'win'); const live = c.sugoroku.run; ops = [...ops, ...((live ? live.after : c.sugoroku.last?.after) || []).map((text) => ({ op: 'say', text }))]; break; }
      const i = p.kind === 'branch' ? p.options.indexOf(p.options.find((o) => o === sq.i) ?? p.options[0]) : p.kind === 'shop' ? (g < 2 ? 0 : -1) : k % (p.options?.length || p.n || 1);
      r = act(w, s, { action: p.kind === 'shop' ? 'sgShop' : ['vault', 'hunt'].includes(p.kind) ? 'sgPick' : 'sgChoose', i });
      ops = [...ops, ...(r.ops || [])];
    }
    const over = c.sugoroku.run ? null : c.sugoroku.last;
    const got = over ? Object.fromEntries(over.got) : c.sugoroku.run.got, gold = over ? over.gold : c.sugoroku.run.gold, coins = over ? over.coins : c.sugoroku.run.coins;
    const sum = {};
    for (const o of ops) {
      if (o.op === 'move' || o.op === 'jump') continue;
      if (o.op === 'say') for (const card of cardsOf(o.text, B)) sum[card.id] = (sum[card.id] || 0) + card.n;
    }
    const where = `${B.id} ${sq.key} ${sq.t}: ${ops.filter((o) => o.op === 'say').map((o) => o.text).join(' / ')}`;
    assert.equal(sum.$gold || 0, gold, `ゴールド ${where}`);
    assert.equal(sum.$coin || 0, coins, `コイン ${where}`);
    assert.deepEqual(Object.fromEntries(Object.entries(sum).filter(([id]) => id[0] !== '$')), got, `物 ${where}`);
    for (const id of Object.keys(sum)) seen.add(id);
  }
  assert.ok(seen.has('$roll') && seen.has('$double') && seen.has('$gold') && seen.has('$coin') && seen.size > 40, `${seen.size}しゅるい`);
});

test('全部の マスと、すごろくで 手に入る 物 全部に、自分の 絵が ある', () => {
  for (const t of SQ_TYPES) assert.ok(SQ_ART_KEYS.includes(t), t);
  for (const w of WHEEL) assert.ok(w.k);
  const ids = new Set();
  for (const B of BOARDS_SRC) {
    for (const k of ['items', 'chest', 'gifts', 'sale', 'shop', 'vault']) for (const [id] of B[k] || []) ids.add(id);
    const g = B.goal;
    for (const [id] of [...g.pool, ...g.extra, ...g.firstBonus, ...(g.stars?.pool || [])]) ids.add(id);
    ids.add(g.first);
    if (g.stars) ids.add(g.stars.extra);
  }
  for (const id of ids) assert.ok(ITEM_ART[id], `${id} ${ITEMS[id]?.name} の 絵が ない`);
});

test('かざりは マスにも 地下の 道にも 重ならない', () => {
  for (const b of BOARDS) for (const ext of [{ l: 0.3, r: 0.3, t: 0.8, b: 0.6 }, { l: 3.5, r: 3.5, t: 0.8, b: 1.5 }]) {
    const list = placeProps(b, ext);
    assert.ok(list.length > 3, `${b.id} ${list.length}`);
    for (const p of list) {
      assert.ok(SCENE_KINDS.includes(p.kind), p.kind);
      for (const s of b.sq) assert.ok(p.x >= s.x + 1.1 || p.x + p.s <= s.x - 0.1 || p.y >= s.y + 1.1 || p.y + p.s <= s.y - 0.1, `${b.id} ${p.kind} と ${s.key}`);
    }
  }
});

test('闘技場の 部 全部に しるしが ある', () => {
  assert.deepEqual([...CREST_RANKS].sort(), [...MONARENA_RANK_IDS].sort());
});
