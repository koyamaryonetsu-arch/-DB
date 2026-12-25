// テスト用: 1つの 場面を「返事待ちの 所 ぜんぶで 切る → もどって つづける」（使う所: test/cut-delivered*.test.js）
//   K = { upto, flags（始める 前の しるし）, scene(h)（切る 場面の 手）, again(h)（もどった 人の 手。しるしを 見て 自分で 進める）, want（さいごに 立つ しるし）, gone?（消える しるし）, guests?（始めの ゲスト）, done?(h)（しるしの ほかに、終わったと いえる 事）, fight?（戦いを やり直す ことが ある。大事な物と、ここに 書いた 品の 数だけ くらべる）, picks?（[文の 一部, 番号]）}
//   もどり方 … quick: すぐ / late: 3分より 長く たってから / boot: サーバーを 起動し直してから（セーブの 写しから 新しい 世界）
//   だれが … 1人・2人（先頭が 切れる／もう1人が 切れる）
import assert from 'node:assert/strict';
import { MAPS, canStand, condOk } from '../public/js/shared/maps/index.js';
import { addPlayer, fixedWorld, play, D4 } from './c9a-play.js';
import { Bot, tickN } from './helpers.js';
import { partyOf, syncParty } from '../public/js/shared/world/party.js';

class Cut extends Error {}
const clone = (o) => JSON.parse(JSON.stringify(o));
const bag = (c) => {
  const o = { gold: c.gold };
  for (const e of c.items || []) o[e.id] = (o[e.id] || 0) + (e.n || 1);
  for (const k of c.keyItems || []) o[`key:${k}`] = (o[`key:${k}`] || 0) + 1;
  for (const v of Object.values(c.equip || {})) if (v) o[v] = (o[v] || 0) + 1;
  return Object.entries(o).filter(([, n]) => n).sort(([a], [b]) => (a < b ? -1 : 1));
};

export class Hand {
  constructor(K, seed) { this.K = K; this.seed = seed; this.bots = []; this.ids = []; this.n = 0; this.cutAt = 0; this.texts = []; }
  boot(data) { this.world = fixedWorld(this.seed, { offline: false, ...(data ? { data: clone(data) } : {}), storage: { save: (d) => { this.saved = clone(d); } } }); this.bots = []; }
  async start(two) {
    this.boot();
    for (const n of two ? ['ソラ', 'ハナ'] : ['ソラ']) {
      const P = await addPlayer(this.world, n, this.K.upto, this.K.flags);
      this.hook(P.bot); this.bots.push(P.bot); this.ids.push(P.c.id);
      if (this.K.objective) P.c.objective = this.K.objective;
      if (this.K.guests) P.c.guests = [...this.K.guests];
    }
    this.group();
    if (this.K.guests) syncParty(this.world, partyOf(this.world, this.bot.s));
  }
  hook(b) {
    const on = b.onMsg.bind(b);
    b.onMsg = (m) => {
      const k = b.queue.length;
      if (m.t === 'script' && !m.spectator) {
        const last = m.steps.at(-1);
        for (const st of m.steps) if (st[0] === 'say') this.texts.push(st[2]);
        if (last?.[0] === 'choice') b.choice = (this.K.picks || []).find(([t]) => last[1].includes(t))?.[1] ?? 0;
      }
      on(m);
      if (m.t === 'script' && !m.spectator && !m.again && b.queue.length > k) {
        const f = b.queue[k];
        b.queue[k] = () => { if (this.cutAt && ++this.n === this.cutAt) throw new Cut(); f(); };
      }
    };
    b.flushQueue = () => { while (b.queue.length) { const f = b.queue.shift(); try { f(); } catch (e) { if (e instanceof Cut) b.queue.unshift(f); throw e; } } }; // まだ 送って いない 返事は のこす
  }
  async join(i) {
    const b = new Bot(this.world, `b${i}`);
    this.hook(b);
    await b.login();
    b.send({ t: 'play', id: this.ids[i] });
    b.s.repelUntil = 1e15;
    this.bots[i] = b;
  }
  group() {
    if (this.bots.length < 2) return;
    const [a, b] = this.bots;
    if (a.s.partyId && a.s.partyId === b.s.partyId && this.world.parties.get(a.s.partyId)?.leader === a.s.id) return;
    for (const q of this.bots) if (q.s.partyId) q.send({ t: 'party', action: 'leave' });
    a.send({ t: 'party', action: 'invite', sid: b.s.id });
    b.send({ t: 'party', action: 'accept' });
    assert.ok(a.s.partyId && a.s.partyId === b.s.partyId, '家族の パーティー');
  }
  get bot() { return this.bots[0]; }
  get c() { return this.world.data.characters[this.ids[0]]; }
  f = (k) => !!this.c.flags[k];
  quiet() { return play(this.bot, { bots: this.bots.slice(1) }); }
  async near(map, x, y) {
    const has = this.world.hasFlagFn(this.bot.s), M = MAPS[map];
    const l = D4.map(([a, b]) => [Math.floor(x) + a, Math.floor(y) + b]).filter(([a, b]) => canStand(M, a + 0.5, b + 0.5, has));
    assert.ok(l.length, `${map} ${x},${y} の となりに 立てる`);
    this.bots.forEach((b, i) => { const q = l[i % l.length]; this.world.placeSession(b.s, map, q[0] + 0.5, q[1] + 0.5, 'up', true); });
    await this.quiet();
  }
  async talk(id) {
    const has = this.world.hasFlagFn(this.bot.s), map = Object.keys(MAPS).find((k) => MAPS[k].npcById[id] && condOk(MAPS[k].npcById[id].show, has));
    if (!map) return false; // 今は いない（つんだ 花など）
    await this.near(map, MAPS[map].npcById[id].x, MAPS[map].npcById[id].y);
    this.bot.send({ t: 'interact', kind: 'npc', id });
    await this.quiet();
    return true;
  }
  async touch(map, p) { await this.near(map, p.x, p.y); this.bot.send({ t: 'interact', kind: 'tile', x: p.x, y: p.y }); await this.quiet(); }
  // 場面が 始まる マス（w・h の まん中）を ふむ。先に すこし 手前に 立つ
  async stepOn(map, r, from) {
    const x = r.x + Math.floor((r.w || 1) / 2), y = r.y + Math.floor((r.h || 1) / 2);
    this.bots.forEach((b) => this.world.placeSession(b.s, map, from.x + 0.5, from.y + 0.5, 'up', true));
    await this.quiet();
    this.bot.send({ t: 'move', x: x + 0.5, y: y + 0.5, dir: 'up', moving: true, seq: this.bot.s.posSeq });
    await tickN(this.world, 1);
    await this.quiet();
  }
  save() { this.world.dirty = true; this.world.saveNow(); return this.saved; }
  async back(mode, who) {
    this.cutAt = 0;
    const w = this.world, flush = () => { for (const [i, b] of this.bots.entries()) if (i !== who) b.flushQueue(); };
    if (mode === 'boot') {
      this.boot(this.save());
      for (let i = 0; i < this.ids.length; i++) await this.join(i);
    } else {
      this.bots[who].queue = [];
      w.disconnect(this.bots[who].s, this.bots[who].conn);
      for (let i = 0; i < (mode === 'late' ? w.awayMs / 1000 + 20 : 3); i++) { flush(); await tickN(w, 1, mode === 'late' ? 1000 : 50); }
      for (const [i, b] of this.bots.entries()) if (i !== who && mode === 'late') {
        if (b.s.busy && this.K.fight) await play(b); // 場面の 中の 戦いを つづけて いる
        assert.ok(!b.s.busy, 'もう1人は 動ける');
      }
      await this.join(who);
    }
    for (let i = 0; i < 5; i++) { for (const b of this.bots) b.flushQueue(); await tickN(this.world, 1); }
    await this.quiet();
    this.group();
    await this.quiet();
  }
  end() { return { flags: this.K.want.filter((k) => !this.f(k)), bags: this.ids.map((id) => bag(this.world.data.characters[id])), left: (this.K.gone || []).filter((k) => this.f(k)), guests: this.c.guests }; }
}
const noGold = (e) => ({ ...e, bags: e.bags.map((b) => b.filter(([k]) => k !== 'gold')) }); // もう1人が ぬけた 戦いは、人数で ゴールドが かわる
const over = (h) => h.K.want.every((k) => h.f(k)) && (!h.K.done || h.K.done(h));
async function until(h, tries = 3) { for (let i = 0; i < tries && !over(h); i++) { await h.K.again(h); await h.quiet(); } }

// K を ぜんぶの 所で 切る。half(h) … 「しるしが とちゅう」の 所（1つ以上 ある はず）。かえす … { cuts, halves }
export async function cutAll(K, { modes = ['quick', 'late', 'boot'], two = false, who = 0, seed = 17100 } = {}) {
  const g = new Hand(K, seed);
  await g.start(two);
  await K.scene(g);
  await until(g);
  const want = g.end();
  assert.deepEqual([want.flags, want.left], [[], []], '切らない 時');
  assert.ok(over(g), '切らない 時の 終わり');
  const wantObj = g.c.objective;
  let cuts = 0, halves = 0;
  for (const mode of modes) for (let cut = 1; cut < 80; cut++) {
    const h = new Hand(K, seed);
    await h.start(two);
    h.cutAt = cut;
    let was = false;
    try { await K.scene(h); } catch (e) { if (!(e instanceof Cut)) throw e; was = true; }
    if (!was) break;
    cuts++;
    if (K.half(h)) halves++;
    await h.back(mode, who);
    await until(h);
    if (!K.freeObjective) assert.equal(h.c.objective, wantObj, `目標の 文 ${two ? '2人' : '1人'} ${mode}: ${cut}回め`);
    const cmp = K.fight ? (e) => ({ ...e, bags: e.bags.slice(0, who ? 1 : 2).map((b) => b.filter(([k]) => k.startsWith('key:') || K.fight.includes(k))) }) : who ? noGold : (e) => e;
    assert.deepEqual(cmp(h.end()), cmp(want), `${two ? `2人（${who ? 'もう1人' : '先頭'}が 切れる）` : '1人'} ${mode}: ${cut}回めの 返事待ちで 切れた`);
  }
  assert.ok(cuts >= modes.length && halves >= 1, `切った 所 ${cuts}・とちゅうの しるし ${halves}`);
  return { cuts, halves, want, texts: g.texts };
}
