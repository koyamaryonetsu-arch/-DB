// 第120回 R10: お気に入り 16＋16・お任せの 並び・戦いの 中の 並び替え（家族の 声 2026-12-08。docs/plan-r114-skills-kanji.md の「R10の 実装メモ」）
//   「お気に入りは、呪文、技それぞれで16個ずつにして」
//   「お気に入り入りの技は、並び順を、回復技、バフデバフ技、単体技、全体技。それぞれ消費MPの少ない順にして。並び替えはできるように。戦闘中にも並び替えできるように。」
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// ───── にせの DOM（test/battle-cursor-r119.test.js と 同じ 形）─────
const ctxStub = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k in t ? t[k] : ctxStub), set: (t, k, v) => { t[k] = v; return true; }, apply: () => ctxStub });
class FakeEl {
  constructor(tag) {
    this.tagName = String(tag).toUpperCase();
    this.children = [];
    this.style = { setProperty() {} };
    this.attrs = {};
    this.listeners = {};
    this.className = '';
    this.textContent = '';
    this.isConnected = true;
    this.scrollTop = 0;
    this.scrollLeft = 0;
    this.clientHeight = 100;
    this.clientWidth = 100;
    this.scrollHeight = 100;
    this.offsetHeight = 0;
    this.offsetWidth = 0;
    this.cls = new Set();
    const self = this;
    this.classList = { add: (...k) => k.forEach((x) => self.cls.add(x)), remove: (...k) => k.forEach((x) => self.cls.delete(x)), toggle: (k, on) => { if (on ?? !self.cls.has(k)) self.cls.add(k); else self.cls.delete(k); }, contains: (k) => self.cls.has(k) || String(self.className).split(/\s+/).includes(k) };
  }
  set innerHTML(v) { if (v === '') this.children = []; this.html = v; }
  get innerHTML() { return this.html || ''; }
  setAttribute(k, v) { this.attrs[k] = v; }
  getAttribute(k) { return this.attrs[k]; }
  addEventListener(k, f) { this.listeners[k] = f; }
  removeEventListener() {}
  append(...kids) { for (const k of kids) if (k !== null && k !== undefined) this.children.push(k); }
  prepend(...kids) { this.children.unshift(...kids); }
  insertBefore(k) { this.children.unshift(k); }
  remove() { this.isConnected = false; }
  focus() {}
  blur() {}
  scrollBy() {}
  scrollIntoView() {}
  querySelector() { return null; }
  querySelectorAll() { return []; }
  closest() { return null; }
  getBoundingClientRect() { return { top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 }; }
  get firstChild() { return this.children[0] || null; }
  get childNodes() { return this.children; }
  getContext() { return ctxStub; }
  toDataURL() { return 'data:,'; }
  get lastElementChild() { return this.children[this.children.length - 1]; }
  get parentElement() { return null; }
}
globalThis.Node = FakeEl;
Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => [] }, configurable: true, writable: true });
const uiRoot = new FakeEl('div');
globalThis.document = {
  createElement: (t) => new FakeEl(t),
  createTextNode: (t) => ({ text: t }),
  getElementById: (id) => (id === 'ui' ? uiRoot : null),
  head: new FakeEl('head'),
  body: new FakeEl('body'),
  addEventListener() {},
  createRange: () => ({ selectNodeContents() {}, getBoundingClientRect: () => ({ width: 0 }) }),
};
globalThis.requestAnimationFrame = (f) => setTimeout(f, 0);
globalThis.getComputedStyle = () => ({ getPropertyValue: () => '' });
globalThis.innerHeight = 800;
globalThis.innerWidth = 1280;
globalThis.ImageData = class { constructor(w, h) { this.width = w; this.height = h; this.data = new Uint8ClampedArray(w * h * 4); } };
const realInterval = setInterval;
globalThis.setInterval = (...a) => { const t = realInterval(...a); t.unref?.(); return t; };
const store = new Map();
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };

const src = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const texts = (e) => [e.textContent, ...(e.children || []).flatMap((k) => (k instanceof FakeEl ? texts(k) : []))].filter(Boolean);

await import('../public/js/client/ui/menu.js'); // 読みこむ じゅん（battle-cursor-r119 と 同じ）
const { BattleScene } = await import('../public/js/client/battle.js');
const { Battle, pub, allyFromCharacter } = await import('../public/js/shared/battle.js');
const { newCharacter, fullHeal, learnedAbilities } = await import('../public/js/shared/stats.js');
const { JOBS, jobBattlesForLevel } = await import('../public/js/shared/data/jobs.js');
const { ABILITIES } = await import('../public/js/shared/data/abilities.js');
const { makeRng } = await import('../public/js/shared/rng.js');
const F = await import('../public/js/shared/favorites.js');
const { favoriteOrder } = await import('../public/js/shared/world/services.js');
const { upgradeSave } = await import('../public/js/shared/world/save.js');
const { GameWorld } = await import('../public/js/shared/world/world.js');
const { FAV_AUTO_LABEL, FAV_AUTO_INFO, FAV_SORT_LABEL } = await import('../public/js/client/ui/r120-css.js');
const { checkText } = await import('../tools/kanji-check.mjs');
const { Bot } = await import('./helpers.js');

const lastMenu = (bot) => bot.msgs.filter((m) => m.t === 'menuRes').pop();
const ofGroup = (g) => Object.keys(ABILITIES).filter((id) => F.favGroup(id) === g);

// ─────────────────────────── 1. 呪文 16・技 16 ───────────────────────────
test('R10 16＋16: 呪文と 技 それぞれ 16こ（合わせて 32こ）・いっぱいの 知らせ・どちらでも ない 技は 技', () => {
  assert.equal(F.FAV_MAX, 16);
  assert.equal(F.FAV_TOTAL, 32);
  assert.deepEqual(F.FAV_GROUPS, [['spell', '呪文'], ['skill', '技']]);
  assert.equal(F.FAV_FULL_TEXTS.spell, '呪文のお気に入りは16個まで。「お気に入り」のタブで、使わない呪文を外してから入れよう。');
  assert.equal(F.FAV_FULL_TEXTS.skill, '技のお気に入りは16個まで。「お気に入り」のタブで、使わない技を外してから入れよう。');
  for (const t of Object.values(F.FAV_FULL_TEXTS)) assert.deepEqual(checkText(t).filter((p) => p.kind !== 'kana'), [], t);
  // 分け方は 戦いの 呪文／特技（呪文に 近い 技〈spellLike〉は 呪文・掛け合わせ技は 技・どちらでも ない 物〈なぞに答える〉は 技）
  assert.equal(F.favGroup('mera'), 'spell');
  assert.equal(F.favGroup('daichi'), 'skill');
  assert.equal(F.favGroup('kaen_senpu'), ABILITIES.kaen_senpu.spellLike ? 'spell' : 'skill');
  assert.equal(F.favGroup('senka'), 'skill');
  assert.equal(F.favGroup('m9_kotae'), 'skill');
  const sp = ofGroup('spell').slice(0, 16), sk = ofGroup('skill').slice(0, 16);
  // 呪文 16こ: 呪文は 入らない（呪文の 知らせ）・技は 入る
  let r = F.favApply(sp, ofGroup('spell')[20], 'add');
  assert.equal(r.ok, false);
  assert.equal(r.full, true);
  assert.equal(F.favFullText(ofGroup('spell')[20]), F.FAV_FULL_TEXTS.spell);
  r = F.favApply(sp, sk[0], 'add');
  assert.equal(r.ok, true);
  // 32こ まで 入る
  let list = [];
  for (const id of [...sp, ...sk]) list = F.favApply(list, id, 'add').list;
  assert.equal(list.length, 32);
  assert.equal(F.favFull(list, null, 'mera'), true);
  assert.equal(F.favFull(list), true);
  assert.equal(F.favApply(list, ofGroup('skill')[30], 'add').ok, false);
  // 並びの まとめ（op: order）も 呪文・技 それぞれ 16こ まで
  assert.ok(favoriteOrder(list, list.slice().reverse()));
  const over = [...ofGroup('spell').slice(0, 17)];
  assert.equal(favoriteOrder(over, over), null);
  // 戦いの 人（allyFromCharacter）も 呪文 16・技 16
  const a = allyFromCharacter({ name: 'x', job: 'mage', jobs: { mage: { lv: 1 } }, level: 1, hp: 10, mp: 10, equip: {}, favorites: [...ofGroup('spell').slice(0, 20), ...ofGroup('skill').slice(0, 20)] });
  assert.equal(a.favs.length, 32);
  assert.equal(F.favCount(a.favs, 'spell'), 16);
});

// ─────────────────────────── 2. お任せの 並び ───────────────────────────
test('R10 お任せの 並び: 呪文・技 それぞれ 回復 → 強くする・弱くする → 攻撃1体 → 攻撃全体 → そのほか・同じ 種類は 消費MPの 少ない 順', () => {
  const ids = ['io', 'merazoma', 'daichi', 'mera', 'hoimi', 'rukani', 'sukuruto', 'behomara', 'zao', 'kabau', 'rura', 'gira', 'chikaratame', 'tamashii'];
  const auto = F.favAutoOrder(ids);
  // 呪文が 先・技が 後
  const g = auto.map((id) => F.favGroup(id));
  assert.deepEqual(g, [...g].sort((x, y) => (x === y ? 0 : x === 'spell' ? -1 : 1)));
  for (const grp of ['spell', 'skill']) {
    const sec = auto.filter((id) => F.favGroup(id) === grp);
    for (let i = 1; i < sec.length; i++) {
      const [p, q] = [sec[i - 1], sec[i]];
      const rp = F.favAutoRank(p), rq = F.favAutoRank(q);
      assert.ok(rp < rq || (rp === rq && (ABILITIES[p].mp || 0) <= (ABILITIES[q].mp || 0)), `${p} → ${q}`);
    }
  }
  // 回復（ホイミ・ザオ・ベホマラー）→ 弱くする・強くする（ルカニ・スクルト）→ 1体（メラ・メラゾーマ）→ 全体（ギラ・イオ）→ そのほか（ルーラ）
  assert.deepEqual(auto.filter((id) => F.favGroup(id) === 'spell').map((id) => F.favAutoRank(id)), [0, 0, 0, 1, 1, 2, 2, 3, 3, 4]);
  assert.ok(auto.indexOf('hoimi') < auto.indexOf('rukani') && auto.indexOf('rukani') < auto.indexOf('mera') && auto.indexOf('mera') < auto.indexOf('gira') && auto.indexOf('gira') < auto.indexOf('rura'));
  assert.ok(auto.indexOf('mera') < auto.indexOf('merazoma'), 'MP の 少ない 順');
  assert.equal(F.favIsAuto(auto), true);
  assert.equal(F.favIsAuto(ids), false);
  // 文（漢字の きまり）
  for (const t of [FAV_AUTO_LABEL, FAV_AUTO_INFO, FAV_SORT_LABEL]) assert.deepEqual(checkText(t).filter((p) => p.kind !== 'kana'), [], t);
  assert.equal(FAV_AUTO_LABEL, 'お任せの並びにもどす');
  assert.equal(FAV_SORT_LABEL, '並び替え');
});

// ─────────────────────────── 3. 新しく 入れた 技の 位置 ───────────────────────────
test('R10 新しく 入れた 技: お任せの ままなら お任せの 位置・並び替えた 後も いちばん 近い 位置（さいごに つけない）', () => {
  const all = ['hoimi', 'behoimi', 'zao', 'rukani', 'sukuruto', 'mera', 'hyado', 'merami', 'gira', 'io', 'iora', 'daichi', 'kabau'];
  // どんな じゅんで 入れても お任せの 並び
  let l = [];
  for (const id of [...all].reverse()) l = F.favApply(l, id, 'add').list;
  assert.deepEqual(l, F.favAutoOrder(all));
  l = [];
  for (const id of ['io', 'mera', 'daichi', 'hoimi', 'kabau', 'sukuruto']) l = F.favApply(l, id, 'add').list;
  assert.deepEqual(l, ['hoimi', 'sukuruto', 'mera', 'io', 'kabau', 'daichi']);
  // 並び替えた（イオを いちばん 上に）後: ルカニは ホイミと スクルトの 間（さいごでも 先頭でも ない）
  assert.deepEqual(F.favApply(['io', 'hoimi', 'sukuruto', 'mera'], 'rukani', 'add').list, ['io', 'hoimi', 'rukani', 'sukuruto', 'mera']);
  // メラミは メラの 後（全体の イオを 下に 動かした 並びでも）
  assert.deepEqual(F.favApply(['hoimi', 'sukuruto', 'mera', 'io'], 'merami', 'add').list, ['hoimi', 'sukuruto', 'mera', 'merami', 'io']);
  // 回復を 入れかえた 並び（イオ・ホイミ）: ベホイミは 同じ 回復の ホイミの となり
  assert.deepEqual(F.favApply(['io', 'hoimi'], 'behoimi', 'add').list, ['io', 'hoimi', 'behoimi']);
  // 技は 呪文の 中に まざらない（まとまりの 中だけ）
  assert.deepEqual(F.favApply(['mera', 'io'], 'daichi', 'add').list, ['mera', 'io', 'daichi']);
  assert.deepEqual(F.favApply(['daichi'], 'mera', 'add').list, ['mera', 'daichi']);
  // 上の 技を 覚えた（favLearned）: お任せの ままの セットは お任せの 並び・並び替えた セットは 同じ 場所
  const c = { job: 'mage', favorites: ['hoimi', 'mera', 'hyado'] };
  F.favLearned(c, ['merazoma']);
  assert.deepEqual(c.favorites, F.favAutoOrder(['hoimi', 'merazoma', 'hyado']));
  const d = { job: 'mage', favorites: ['hyado', 'hoimi', 'mera'] };
  F.favLearned(d, ['merazoma']);
  assert.deepEqual(d.favorites, ['hyado', 'hoimi', 'merazoma']);
  // 初めての 職業の おすすめ（転職）は お任せの 並び
  const e = { job: 'sage', favorites: ['mera'] };
  F.favSwitchJob(e, 'mage', 'sage', () => ['io', 'mera', 'hoimi', 'daichi']);
  assert.deepEqual(e.favorites, ['hoimi', 'mera', 'io', 'daichi']);
});

// ─────────────────────────── 4. お任せの 並びに もどす ───────────────────────────
test('R10 お任せの並びにもどす: サーバーの op: order で 記録・メニューの 最後の ボタン（今が お任せの 時は うすい）', async () => {
  const world = new GameWorld({ offline: true, rng: makeRng(120), rateLimit: false });
  const bot = new Bot(world, 'ミオ');
  await bot.login();
  await bot.createAndPlay('mage');
  await bot.settle();
  const c = bot.s.char;
  c.favorites = ['io', 'mera', 'hoimi', 'daichi', 'kabau'];
  bot.send({ t: 'menu', action: 'favorite', who: 'self', op: 'order', ids: F.favAutoOrder(c.favorites) });
  assert.equal(lastMenu(bot).ok, true);
  assert.deepEqual(c.favorites, ['hoimi', 'mera', 'io', 'kabau', 'daichi']);
  // メニュー（client/ui/menu.js）
  const m = src('public/js/client/ui/menu.js');
  const fav = m.slice(m.indexOf("    if (mode === 'fav') {"), m.indexOf("    if (mode === 'dual') {"));
  assert.match(fav, /items\.push\(\{ label: FAV_AUTO_LABEL, value: '__auto', cls: 'fav-auto', disabled: favIsAuto\(favs\) \}\)/);
  assert.match(fav, /const ids = favAutoOrder\(c\.favorites \|\| \[\]\);[^]*?this\.sendFavOrder\(c, who, ids\);/);
  assert.match(fav, /` 呪文 \$\{favCount\(favs, 'spell'\)\}\/\$\{FAV_MAX\}個・技 \$\{favCount\(favs, 'skill'\)\}\/\$\{FAV_MAX\}個`/);
});

// ─────────────────────────── 5. 前の セーブ ───────────────────────────
test('R10 前の セーブ: 合わせて 16こ（呪文 14・技 2 など）は そのまま 入る（減らさない・並びも そのまま）。呪文が 17こ 以上なら 呪文 16こ', () => {
  const old = ['mera', 'hyado', 'gira', 'io', 'merami', 'hyadaruko', 'begirama', 'iora', 'merazoma', 'hoimi', 'bagi', 'behoimi', 'sukuruto', 'bagima', 'daichi', 'kabau'];
  const save = (favs, sets) => ({ version: 4, characters: { c1: { id: 'c1', name: 'ソラ', job: 'mage', jobSys: 2, level: 20, exp: 0, gold: 10, hp: 50, mp: 20, jobs: { mage: { lv: 10, b: 0 } }, favorites: favs, ...(sets ? { favSets: sets } : {}), equip: {}, items: [], flags: {}, pos: { map: 'village', x: 10.5, y: 10.5, dir: 'down' } } } });
  const c = upgradeSave(save(old, { priest: old })).data.characters.c1;
  assert.deepEqual(c.favorites, old);
  assert.deepEqual(c.favSets.priest, old);
  // 何回 読んでも 同じ
  assert.deepEqual(upgradeSave(JSON.parse(JSON.stringify({ version: 4, characters: { c1: c } }))).data.characters.c1.favorites, old);
  // 呪文 20こ ＋ 技 3こ → 呪文 16こ ＋ 技 3こ（前から）
  const sp = ofGroup('spell').filter((id) => !ABILITIES[id].hidden).slice(0, 20);
  const many = [...sp.slice(0, 10), 'daichi', ...sp.slice(10), 'kabau', 'tamashii'];
  const d = upgradeSave(save(many)).data.characters.c1;
  assert.deepEqual(d.favorites, [...sp.slice(0, 10), 'daichi', ...sp.slice(10, 16), 'kabau', 'tamashii']);
  // セーブの 形は かわらない（新しい 項目なし）
  assert.deepEqual(Object.keys(c).filter((k) => /^fav/.test(k)).sort(), ['favSets', 'favorites']);
});

// ─────────────────────────── 6. 戦いの ★お気に入り ───────────────────────────
function char(id) {
  const c = newCharacter({ id, name: id, look: {}, job: 'mage' });
  c.level = 30;
  c.jobs.mage = { lv: 20, b: jobBattlesForLevel(20, JOBS.mage.tier) };
  c.jobs.warrior = { lv: 10, b: jobBattlesForLevel(10, JOBS.warrior.tier) };
  c.jobs.priest = { lv: 10, b: jobBattlesForLevel(10, JOBS.priest.tier) };
  fullHeal(c);
  return c;
}
function snapOf(chars) {
  const b = new Battle({ rng: makeRng(5), canFlee: true, allies: chars.map((c) => ({ char: c, controller: 's1', kind: 'player' })), enemies: ['pururin', 'pururin'] });
  b.flush?.();
  return { b, list: b.combatants.map(pub) };
}
const fakeInput = () => {
  const stack = [];
  return {
    stack, touch: false, pad: { on: false },
    push(h) { stack.push(h); return h; },
    pop(h) { const i = stack.lastIndexOf(h); if (i >= 0) stack.splice(i, 1); },
    emit(a, rep) { stack[stack.length - 1]?.onNav?.(a, rep); },
  };
};
function scene(list, me) {
  const sent = [];
  const game = { input: fakeInput(), audio: { sfx() {}, play() {} }, me, net: { send: (m) => sent.push(m) }, field: null };
  const s = Object.create(BattleScene.prototype);
  Object.assign(s, {
    game, sent, c: new Map(list.map((x) => [x.id, { ...x, flash: 0, dead: 0, lunge: 0 }])), mine: list.filter((x) => x.side === 'ally').map((x) => x.id),
    readyQ: [], cur: null, canFlee: true, noSpells: false, dualUsed: new Set(), tried: new Set(), wkLocal: new Map(), time: 0, ended: false,
    cmdEl: new FakeEl('div'), infoEl: new FakeEl('div'), root: new FakeEl('div'),
  });
  s.renderStatus = () => {};
  return s;
}
function moveTo(s, pred) {
  for (let i = 0; i < 80 && !pred(s.menu.current); i++) s.game.input.emit('down');
  assert.ok(pred(s.menu.current), 'カーソルが とどく');
}
const A = async (s) => {
  s.game.input.emit('a');
  await new Promise((r) => setTimeout(r, 160));
};
const tabBar = (s) => s.cmdEl.children.find((k) => String(k.className).includes('b-tabs'));
const rows = (s) => s.menu.items.filter((x) => !x.header).map((x) => x.value);
const FAVS = ['hoimi', 'behoimi', 'mera', 'io', 'kabau', 'tamashii', 'chikaratame'];

test('R10 戦いの ★お気に入り: 「呪文」「技」の 2つの まとまり（見出し つき）・特技から 開くと 技の 先頭・並び替えの 札', async () => {
  store.clear();
  const c = char('f1');
  c.favorites = FAVS.slice();
  const { list } = snapOf([c]);
  const me = list.find((x) => x.side === 'ally');
  const s = scene(list, { jobs: c.jobs, items: [] });
  s.cur = me.id;
  s.openCommand();
  moveTo(s, (it) => it?.value === 'skill');
  await A(s);
  const heads = s.menu.items.filter((x) => x.header).map((x) => x.label);
  assert.deepEqual(heads, ['呪文', '技'], '見出し');
  assert.deepEqual(rows(s), FAVS, '呪文 → 技');
  assert.equal(s.menu.current.value, 'kabau', '特技から 開くと 技の まとまりの 先頭');
  // 第131回 R131U: 札は R10 より 前と 同じ（［★お気に入り］［ほかの技 ▶］。「並び替え」の 札は 出さない）
  assert.ok(!texts(tabBar(s)).includes(FAV_SORT_LABEL), '並び替えの 札は ない');
  assert.ok(texts(tabBar(s)).includes('★お気に入り') && texts(tabBar(s)).includes('ほかの技 ▶'));
  // 呪文から 開くと 呪文の 先頭
  s.openCommand();
  moveTo(s, (it) => it?.value === 'spell');
  await A(s);
  assert.equal(s.menu.current.value, 'hoimi');
  assert.deepEqual(rows(s), FAVS, '同じ 一覧');
  // ほかの技の タブは その ページの 技 だけ（呪文の ページに 技は 出ない）
  s.abilityMenu(s.cmdPools.spell, 'spell', { tab: 'one' });
  assert.ok(!rows(s).includes('kabau'));
});

test('R10 戦いの 中の 並び替え: Y → 並び替え → 十字キー → 決定で 置く（サーバーに op: order）・B で もどる・カーソルの 記おく（R7）', async () => {
  store.clear();
  const c = char('f2');
  c.favorites = FAVS.slice();
  const { list } = snapOf([c]);
  const me = list.find((x) => x.side === 'ally');
  const s = scene(list, { jobs: c.jobs, items: [] });
  s.cur = me.id;
  s.openCommand();
  moveTo(s, (it) => it?.value === 'spell');
  await A(s);
  moveTo(s, (it) => it?.value === 'mera');
  // Y（長おしと 同じ）→ まど: いちばん 上は 前と 同じ「お気に入りからはずす」・2ばんめが「並び替え」（第131回 R131U）
  s.game.input.emit('y');
  assert.ok(s.favPop, '小さな まど');
  s.game.input.emit('down');
  s.game.input.emit('a');
  await new Promise((r) => setTimeout(r, 20));
  assert.ok(s.favGrab, '並び替えに 入った');
  assert.equal(s.favGrab.sec, 'spell');
  assert.match(s.menu.items.find((x) => x.value === 'mera').cls, /fav-grab/);
  assert.match(s.menu.items.find((x) => x.value === 'kabau').cls, /fav-dim/, '技の まとまりは うすい');
  // 第131回 R131U: 並び替えの ボタンは 説明の まどの 中（札は かわらない）
  assert.ok(texts(s.infoEl).includes('置く') && texts(s.infoEl).includes('やめる'), '説明の まどに 並び替えの ボタン');
  assert.ok(!texts(tabBar(s)).includes('置く') && texts(tabBar(s)).includes('ほかの技 ▶'), '札は そのまま');
  // L2・R2（使わない の 切りかえ）・O キーは 何も しない
  const before = s.sent.length;
  s.game.input.emit('r2');
  s.game.input.emit('toggle');
  assert.equal(s.sent.length, before, 'ぶつからない');
  assert.ok(s.favGrab);
  // 上へ（1れつ: メラ ↔ ベホイミ）
  s.game.input.emit('up');
  assert.deepEqual(rows(s).slice(0, 4), ['hoimi', 'mera', 'behoimi', 'io']);
  assert.equal(s.menu.current.value, 'mera');
  // 技の まとまりへは 出ない（下の はしで とまる）
  s.game.input.emit('down');
  s.game.input.emit('down');
  s.game.input.emit('down');
  assert.deepEqual(rows(s).slice(0, 4), ['hoimi', 'behoimi', 'io', 'mera']);
  s.game.input.emit('up');
  // 上・下・下・下・上 で もとの 位置: 決定で 置いても 並びが かわらない ので おくらない
  s.game.input.emit('a');
  assert.equal(s.favGrab, null);
  assert.equal(s.sent.length, before);
  // もう 1回: 下へ 1つ → 決定で 置く → サーバーへ（呪文の 中だけ かわる）
  s.game.input.emit('y');
  s.game.input.emit('down');
  s.game.input.emit('a');
  await new Promise((r) => setTimeout(r, 20));
  s.game.input.emit('down');
  s.game.input.emit('a');
  const msg2 = s.sent.filter((m) => m.t === 'menu' && m.action === 'favorite').pop();
  assert.deepEqual(msg2.ids, ['hoimi', 'behoimi', 'io', 'mera', 'kabau', 'tamashii', 'chikaratame']);
  assert.deepEqual(s.favsOf(s.c.get(me.id)), msg2.ids, '手もとにも すぐ');
  assert.deepEqual(rows(s), msg2.ids);
  assert.equal(s.menu.current.value, 'mera', '置いた 技に カーソル');
  // サーバー（services.js）でも 通る 並び
  assert.deepEqual(favoriteOrder(FAVS, msg2.ids), msg2.ids);
  // B で やめる: 元に もどる・おくらない
  const n = s.sent.length;
  s.game.input.emit('y');
  s.game.input.emit('down');
  s.game.input.emit('a');
  await new Promise((r) => setTimeout(r, 20));
  s.game.input.emit('up');
  s.game.input.emit('b');
  assert.equal(s.favGrab, null);
  assert.equal(s.sent.length, n);
  assert.deepEqual(rows(s), msg2.ids);
  // R7: 技を 使うと 次も その 技（並びが かわっても）
  moveTo(s, (it) => it?.value === 'mera');
  await A(s);
  s.openCommand();
  moveTo(s, (it) => it?.value === 'spell');
  await A(s);
  assert.equal(s.menu.current.value, 'mera');
});

test('R10 戦いの 中の 並び替え: タッチ（並び替えの 札・タップで 入れかえ・置く）・技の まとまり', async () => {
  store.clear();
  const c = char('f3');
  c.favorites = FAVS.slice();
  const { list } = snapOf([c]);
  const me = list.find((x) => x.side === 'ally');
  const s = scene(list, { jobs: c.jobs, items: [] });
  s.cur = me.id;
  s.openCommand();
  moveTo(s, (it) => it?.value === 'skill');
  await A(s);
  // 長おしの まどの「並び替え」 → カーソルの 技（かばう）を つかむ（第131回 R131U: 札は ない）
  s.menu.onLong(s.menu.current);
  assert.ok(s.favPop, '長おしの まど');
  s.game.input.emit('down');
  s.game.input.emit('a');
  assert.ok(s.favGrab, '札で 並び替え');
  assert.equal(s.favGrab.sec, 'skill');
  // 同じ まとまりの 技を タップ → 入れかわる・呪文は 入れかわらない
  const idx = (v) => s.menu.items.findIndex((x) => x.value === v);
  s.menu.tap(idx('chikaratame'));
  assert.deepEqual(rows(s).slice(4), ['chikaratame', 'tamashii', 'kabau']);
  s.menu.tap(idx('mera'));
  assert.deepEqual(rows(s).slice(0, 4), FAVS.slice(0, 4));
  // つかんで いる 技を タップ → 置く
  s.menu.tap(idx('kabau'));
  assert.equal(s.favGrab, null);
  const msg = s.sent.filter((m) => m.t === 'menu' && m.action === 'favorite').pop();
  assert.deepEqual(msg.ids, ['hoimi', 'behoimi', 'mera', 'io', 'chikaratame', 'tamashii', 'kabau']);
});

test('R10 画面の つなぎ（client/battle.js は 小さく・battle-fav.js・ウェイトは 今の まま）', () => {
  const b = src('public/js/client/battle.js');
  assert.match(b, /this\.cmdPools = \{ id: a\.id, spell: spells, skill: skills \};/);
  assert.match(b, /favBattleHooks\(this, \{ a, ids, page, cur \}\);/);
  assert.match(b, /value: 'toggle', cls: on \? '' : 'gold' \}, \.\.\.\(sort \? \[\{ label: FAV_SORT_LABEL, value: 'sort' \}\] : \[\]\)/);
  const f = src('public/js/client/battle-fav.js');
  assert.match(f, /m\.onWide = null;/);
  assert.match(f, /m\.onToggle = null;/);
  // 第131回 R131U: L・R は 並び替えの 間も となりの タブへ（並び替えは やめる）
  assert.doesNotMatch(f, /m\.onLR = null;/);
  // ウェイト（choosingPause）は さわって いない（家族の 戦いは 止まらない）
  assert.match(b, /if \(familyFight\(this\.c\.values\(\)\)\) return false;/);
  const doc = src('docs/plan-r114-skills-kanji.md');
  assert.ok(doc.includes('R10の 実装メモ（お気に入り 16＋16・ならび）'));
});
