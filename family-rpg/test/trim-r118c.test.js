// 第118回 R3（メニュー）: docs/plan-r118-trim.md の M1・M9・K8・K6（R3の 実装メモ）
//   M1 … メインメニュー 19こ → 9こ。第119回 R6（家族の 声「メニュー表記が、さっぱりしすぎ」）で 前の 19この 形に もどした。下の M1 の テストは もどした 形を 見る
//   M9 … 星の神殿の 転職の 一覧を 段ごとに たたむ（shared/job-tier-view.js）
//   K8 … 装備の「（ランク7）」を 画面から 消して ★だけ（client/ui/info.js の rankText）
//   K6 … 職業の 試練の「修行（技を 30回・60回 使う）」の 段を なくす（shared/data/job-trials.js）
// メニューは にせの DOM で うごかす（コントローラー・キーボードの 上下・A・B ＝ ListMenu の onNav、タッチ ＝ tap）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// 絵を かく 所は 何も しない（どの 名前でも 関数・その 関数も 自分を かえす）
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
    this.clientHeight = 100;
    this.scrollHeight = 100;
    this.offsetHeight = 0;
    this.cls = new Set();
    const self = this;
    this.classList = { add: (...k) => k.forEach((x) => self.cls.add(x)), remove: (...k) => k.forEach((x) => self.cls.delete(x)), toggle: (k, on) => { if (on ?? !self.cls.has(k)) self.cls.add(k); else self.cls.delete(k); }, contains: (k) => self.cls.has(k) };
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
};
globalThis.requestAnimationFrame = (f) => setTimeout(f, 0);
globalThis.getComputedStyle = () => ({ getPropertyValue: () => '' });
globalThis.innerHeight = 800;
globalThis.ImageData = class { constructor(w, h) { this.width = w; this.height = h; this.data = new Uint8ClampedArray(w * h * 4); } };
globalThis.innerWidth = 1280;
// 見えない 画面の 見回り（setInterval）で テストが 終わらなく ならない ように
const realInterval = setInterval;
globalThis.setInterval = (...a) => { const t = realInterval(...a); t.unref?.(); return t; };
const store = new Map();
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };

const texts = (e) => [e.textContent, ...(e.children || []).flatMap((k) => (k instanceof FakeEl ? texts(k) : []))].filter(Boolean);
const src = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

const { ListMenu } = await import('../public/js/client/ui/dom.js');
const { FieldMenu, MAIN, skillTopKeys } = await import('../public/js/client/ui/menu.js');
const { newCharacter } = await import('../public/js/shared/stats.js');
const { JOB_ORDER, ADVANCED_ORDER, SUPER_ORDER, LEGEND_ORDER, PHANTOM_LIVE, jobBattlesForLevel } = await import('../public/js/shared/data/jobs.js');
const { KIZUNA_IDS } = await import('../public/js/shared/data/kizuna.js');
const { JOB_TIERS, templeTiers, tierOpenByDefault, jobWorkOf } = await import('../public/js/shared/job-tier-view.js');
const { ITEMS } = await import('../public/js/shared/data/items.js');
const { rankText, itemDetail, gearSummary } = await import('../public/js/client/ui/info.js');
const JT = await import('../public/js/shared/data/job-trials.js');
const { trialRows } = await import('../public/js/client/ui/job-trials.js');
const { repairChar } = await import('../public/js/shared/world/save.js');
const { NEWS } = await import('../public/js/shared/data/news.js');
const { gameFiles, checkFile } = await import('../tools/kanji-check.mjs');

// 前の メインメニュー（第117回まで。19こ）
const OLD_MAIN = [
  ['話す', 'talk'], ['道具', 'items'], ['呪文・技', 'skills'], ['まんたん', 'fullheal'], ['装備', 'equip'], ['強さ', 'status'], ['仲間', 'party'], ['作戦', 'tactics'],
  ['乗り物', 'vehicle'], ['図鑑', 'zukan'], ['幻の書', 'phantom'], ['マップ', 'map'], ['クエスト', 'quest'], ['冒険のしおり', 'shiori'], ['家族ミッション', 'mission'],
  ['お知らせ', 'news'], ['掲示板', 'fboard'], ['設定', 'settings'], ['終わる', 'quit'],
];

const fakeInput = () => {
  const stack = [];
  return {
    stack, touch: false, pad: { on: false },
    push(h) { stack.push(h); return h; },
    pop(h) { const i = stack.lastIndexOf(h); if (i >= 0) stack.splice(i, 1); },
    emit(a, rep) { stack[stack.length - 1]?.onNav?.(a, rep); },
  };
};
function fakeGame(me) {
  const input = fakeInput();
  const sent = [];
  const g = {
    me, input, party: null, sid: 's1', sent,
    waiters: new Set(),
    // 家族ミッションを 聞く 時は ひとりモードの 答え（ui/syncui.js の request）
    net: { mode: 'offline', local: null, send: (m) => { sent.push(m); if (m.t === 'mission') for (const w of [...g.waiters]) w({ t: 'mission', offline: true }); } },
    audio: { sfx() {} },
    field: new (class Field { static webgl2() { return false; } constructor() { this.map = { kind: 'field' }; this.mapId = 'overworld'; this.me = { x: 1, y: 1 }; } })(),
    quitToTitle() { g.quit = true; },
  };
  return g;
}
function hero() {
  const c = newCharacter({ id: 'h1', name: 'ソラ', job: 'warrior', look: { body: 0 } });
  c.newsRead = [];
  return c;
}
const items = (lm) => lm.items.filter((x) => !x.header);
const labels = (lm) => items(lm).map((x) => x.label);

// ───────────── M1（第119回 R6 で 前の 19この 形に もどした）─────────────
test('M1（R6で もどした）: メインメニューは 前の 19こ（同じ 名前・同じ ならび）。冒険・設定の 中の 一覧は ない', () => {
  assert.deepEqual(MAIN.map((x) => [x.label, x.value]), OLD_MAIN);
  const m = src('public/js/client/ui/menu.js');
  for (const gone of ['MENU_GROUPS', 'groupView(', 'groupSelect(', "value: 'adventure'", "value: 'system'", "['veh', '乗り物']", '__fullheal']) assert.ok(!m.includes(gone), gone);
  assert.ok(!m.includes("import './r118-css.js'"), 'メニューは r118-css.js を 読まない（神殿の 段の CSS は services.js）');
});

test('M1（R6で もどした）: docs の 表の M1 の 行に「家族の 声で もどした」・R6の 実装メモ', () => {
  const doc = src('docs/plan-r118-trim.md');
  assert.match(doc, /\| M1 [^\n]*家族の 声で もどした（2026-12-08）/);
  assert.ok(doc.includes('R6の 実装メモ（M1 を もどした・職業で見るを なくした）'));
});

test('M1（R6で もどした）: 図鑑を 選ぶ（上下・A）→ B で メインメニューに もどる（カーソルも 図鑑）', async () => {
  const me = hero();
  const g = fakeGame(me);
  const fm = new FieldMenu(g);
  g.menu = fm;
  fm.open();
  assert.deepEqual(labels(fm.menu), OLD_MAIN.map(([l]) => l));
  // 図鑑 へ（下へ 9つ・A）
  for (let i = 0; i < 9; i++) g.input.emit('down');
  assert.equal(fm.current, 'zukan');
  g.input.emit('a');
  assert.ok(!fm.menu.active, '図鑑の 画面');
  assert.equal(fm.titleText.textContent, '図鑑');
  g.input.emit('b');
  assert.ok(fm.menu.active);
  assert.equal(fm.menu.current.value, 'zukan');
  fm.close();
});

test('M1（R6で もどした）: お知らせの ●は メインメニューの「お知らせ」に（読むと 消える）・設定・終わる（はい で タイトルへ）。タッチでも 1回で 入る', async () => {
  const me = hero();
  const g = fakeGame(me);
  g.input.touch = true;
  const fm = new FieldMenu(g);
  g.menu = fm;
  fm.open();
  const row = (v) => fm.menu.items.find((x) => x.value === v);
  assert.ok(NEWS.length && /has-new/.test(row('news').cls || ''), 'お知らせに ●');
  assert.ok(!/has-new/.test(row('settings').cls || ''), '設定には ●を 出さない');
  fm.menu.tap(fm.menu.items.indexOf(row('news')));
  assert.ok(g.sent.some((m) => m.action === 'newsRead'));
  assert.ok(!/has-new/.test(row('news').cls || ''), 'お知らせの ● が 消える');
  assert.equal(fm.titleText.textContent, 'お知らせ');
  fm.titleBack();
  assert.ok(fm.menu.active);
  // 設定
  fm.menu.tap(fm.menu.items.indexOf(row('settings')));
  assert.ok(texts(fm.main).some((t) => /戦いの速さ|文字の速さ/.test(t)), '設定の 画面');
  fm.back();
  // 終わる → はい
  fm.menu.tap(fm.menu.items.indexOf(row('quit')));
  await new Promise((r) => setTimeout(r, 0));
  g.input.emit('a');
  await new Promise((r) => setTimeout(r, 0));
  assert.ok(g.quit, 'タイトルへ');
  assert.equal(fm.root, null, 'メニューは とじる');
});

test('M1（R6で もどした）: 困っている人の ●は「クエスト」・けいじ板の ●は「掲示板」。まんたんは メインメニュー（選ぶと 呪文で・道具で）。回復の タブに まんたんの 行は ない', async () => {
  const m = src('public/js/client/ui/menu.js');
  assert.match(m, /\(it\.value === 'quest' && hasNewAsk\(g\.me\)\)/);
  assert.match(m, /\(it\.value === 'fboard' && hasBoardUnread\(g\)\)/);
  assert.match(src('public/js/client/ui/family-board.js'), /if \(it\.value !== 'fboard'\) return;/, 'けいじ板の 知らせは メインメニューの「掲示板」の ●');
  const me = hero();
  const g = fakeGame(me);
  const fm = new FieldMenu(g);
  g.menu = fm;
  fm.open();
  fm.select('fullheal');
  await new Promise((r) => setTimeout(r, 0));
  // 小さな まど（呪文で・道具で・やめる）→ 呪文で
  g.input.emit('a');
  await new Promise((r) => setTimeout(r, 0));
  assert.ok(g.sent.some((x) => x.action === 'fullHeal' && x.mode === 'spell'), JSON.stringify(g.sent));
  assert.ok(fm.menu.active, 'メインメニューに もどる');
  // 呪文・技 → 回復の タブ（まんたんの 行は ない）
  fm.skillMode = 'heal';
  fm.select('skills');
  assert.ok(!items(fm.sub).some((x) => x.value === '__fullheal'));
  fm.close();
});

test('M1（R6で もどした）: 乗り物は メインメニューの「乗り物」（道具に 乗り物の タブは ない）', () => {
  const me = hero();
  me.items = [{ id: 'herb', n: 3 }];
  me.vehicles = ['kickboard'];
  const g = fakeGame(me);
  const fm = new FieldMenu(g);
  g.menu = fm;
  fm.open();
  fm.select('items');
  assert.equal(fm.itemTab, 'use');
  g.input.emit('left');
  assert.equal(fm.itemTab, 'use', '乗り物を 持って いても タブは 消耗品だけ');
  fm.back();
  fm.select('vehicle');
  assert.deepEqual(fm.sub.items.filter((x) => !x.header).map((x) => x.value), ['__none', 'kickboard'], '乗り物の 画面（乗らない・持って いる 乗り物）');
  g.input.emit('down');
  g.input.emit('a');
  assert.ok(g.sent.some((m) => m.action === 'vehicle' && m.id === 'kickboard'), JSON.stringify(g.sent.slice(-3)));
  fm.close();
});

test('M1（R6で もどした）: 「メニューの○○」の 文は 前の 入口に（冒険・設定・道具の 中を 通らない）', () => {
  const files = ['public/js/shared/world/phantom.js', 'public/js/shared/world/shiori.js', 'public/js/shared/world/missions.js', 'public/js/shared/world/prizes-r50.js',
    'public/js/shared/data/fq-common.js', 'public/js/shared/data/story-ch6d.js', 'public/js/shared/data/subquest-hints.js', 'public/js/client/ui/prizes.js',
    'public/js/client/ui/vehicles.js', 'public/js/client/ui/services.js', 'public/js/client/ui/subquest-hints.js', 'public/js/client/ui/family-board.js',
    'public/js/shared/world/family-board.js', 'public/js/client/ui/menu.js'];
  const all = files.map(src).join('\n');
  for (const gone of ['メニューの「冒険」', '「道具」→「乗り物」', '「設定」→「家族の掲示板」', '「困っている人」を選ぶと', '呪文と技']) assert.ok(!all.includes(gone), gone);
  for (const back of ['メニューの「幻の書」', 'メニューの「乗り物」', 'メニューの「家族ミッション」', 'メニューの「図鑑」', '（メニューの「クエスト」で見られます）', '「クエスト」を選ぶと、全部の人', 'メニューの「呪文・技」の「合体技」']) assert.ok(all.includes(back), back);
  assert.ok(skillTopKeys().length === 6);
});

// ───────────── M9 ─────────────
test('M9: 神殿の 段は 6つ（基本・上級・超級・伝説・幻・きずな）。きずなの職業は 幻の職業と 分ける。どの 職業も 1つの 段だけ', () => {
  assert.deepEqual(JOB_TIERS.map((t) => t.name), ['基本職', '上級職', '超級職', '伝説の職業', '幻の職業', 'きずなの職業']);
  const all = JOB_TIERS.flatMap((t) => t.ids);
  assert.equal(new Set(all).size, all.length, 'かさならない');
  assert.deepEqual([...all].sort(), [...JOB_ORDER, ...ADVANCED_ORDER, ...SUPER_ORDER, ...LEGEND_ORDER, ...PHANTOM_LIVE].sort());
  assert.ok(JOB_TIERS[5].ids.length >= 1 && JOB_TIERS[5].ids.every((id) => KIZUNA_IDS.includes(id)));
  assert.ok(JOB_TIERS[4].ids.every((id) => !KIZUNA_IDS.includes(id)));
  // 作品の 職業の まとまり（犬夜叉・YAIBA など。works.js の 作品）
  assert.equal(jobWorkOf('hanyo_boy'), 'inuyasha');
  assert.equal(jobWorkOf('yaiba'), 'yaiba');
  assert.equal(jobWorkOf('warrior'), '');
});

test('M9: はじめから ひらく 段 … 今の 職業の 段と、まだ なった ことの ない「なれる」職業が ある 上の 段。段の 中は なれる 職業が 上', () => {
  const c = hero();
  let ts = templeTiers(c);
  const open = (t) => ts.filter(tierOpenByDefault).map((x) => x.key);
  assert.deepEqual(open(ts), ['base'], 'はじめは 基本職だけ');
  const base = ts.find((t) => t.key === 'base');
  assert.ok(base.cur && base.open === base.total, '基本職は ぜんぶ なれる');
  // 戦士と 武闘家を マスター → バトルマスター（上級職）に なれる
  c.jobs.warrior = { lv: 10, b: jobBattlesForLevel(10, 0) };
  c.jobs.monk = { lv: 10, b: jobBattlesForLevel(10, 0) };
  ts = templeTiers(c);
  const adv = ts.find((t) => t.key === 'adv');
  assert.ok(adv.fresh >= 1, 'まだ なった ことの ない なれる 職業');
  assert.deepEqual(open(ts), ['base', 'adv']);
  // 段の 中: なれる 職業が 上・🔒 が 下
  const jobs = adv.sections[0].jobs;
  const firstLocked = jobs.findIndex((x) => !x.ok);
  assert.ok(firstLocked > 0 && jobs.slice(firstLocked).every((x) => !x.ok));
  assert.equal(jobs[0].id, 'battlemaster');
  // 上級職に 転職 → 基本職は とじる（今の 職業の 段では ない・基本職は「新しく なれる」で ひらかない）
  c.job = 'battlemaster';
  c.jobs.battlemaster = { lv: 1, b: 0 };
  ts = templeTiers(c);
  assert.deepEqual(open(ts), ['adv']);
  // 超級職は ヒントが 出るまで ひみつの 数
  assert.ok(ts.find((t) => t.key === 'super').secret > 0);
});

test('M9: 神殿の 画面: 見出しを 選ぶと ひらく／とじる（A・左右・タップ 1回）。はじめの カーソルは 今の 職業', () => {
  const s = src('public/js/client/ui/services.js');
  assert.match(s, /templeTiers\(c\)/);
  assert.match(s, /value: `__tier:\$\{t\.key\}`/);
  assert.match(s, /side: true,\n\s+tap1: true,/);
  assert.match(s, /if \(tierKey\(it\.value\)\) return toggleTier\(tierKey\(it\.value\)\);/);
  assert.match(s, /if \(k\) return toggleTier\(k, d > 0\);/);
  assert.match(s, /firstItems\.findIndex\(\(x\) => x\.value === target\(\)\?\.job\)/);
  assert.match(s, /out\.push\(\{ header: true, label: `\$\{sec\.name\}の職業`, cls: 'job-work-h' \}\)/);
  // tap1 の 行は 一覧の まどでも 1回で 決まる（dom.js）
  let chosen = null;
  const input = fakeInput();
  const lm = new ListMenu(input, { items: [{ label: 'a', value: 'a' }, { label: '▶ 上級職', value: '__tier:adv', tap1: true }], list: true, onSelect: (it) => { chosen = it.value; } });
  lm.focus();
  lm.tap(1);
  assert.equal(chosen, '__tier:adv', '見出しは 1回で');
  chosen = null;
  lm.tap(0);
  assert.equal(chosen, null, 'ふつうの 行は 1回めは カーソルだけ');
  lm.blur();
});

// ───────────── K8 ─────────────
test('K8: 装備の 強さは ★だけ（「（ランク7）」は 出さない）。中の rank は そのまま', () => {
  let n = 0;
  for (const [id, it] of Object.entries(ITEMS)) {
    if (!it?.rank) continue;
    const t = rankText(id);
    assert.ok(!t.includes('ランク'), `${id}: ${t}`);
    if (t) assert.match(t, /^強さ ★+$/);
    n++;
  }
  assert.ok(n > 100);
  assert.equal(ITEMS.kusanagi.rank, 8, '中の ランクは そのまま');
  assert.ok(!itemDetail('kusanagi').includes('ランク'));
  assert.ok(!gearSummary('kusanagi').rank.includes('ランク'));
  // 鍛冶屋・店の せつめい
  for (const f of ['public/js/client/ui/forge.js', 'public/js/shared/world/forge.js', 'public/js/shared/data/story-ch4-temple.js']) {
    const t = src(f);
    for (const bad of ['装備のランク', 'ランクが高い装備', 'ランク7の']) assert.ok(!t.includes(bad), `${f}: ${bad}`);
  }
});

// ───────────── K6 ─────────────
test('K6: 職業の 試練は 師匠のまぼろしと 戦う だけ。修行の 数を 数える しくみ・文は ない。とちゅうの 人は すぐ 戦える', () => {
  for (const k of ['acceptTrial', 'addTrialUses', 'trialUseCount', 'trialSkills']) assert.equal(JT[k], undefined, k);
  assert.ok(JT.TRIALS.every((T) => T.uses === undefined));
  // とちゅうの 人（前の セーブ: tq・tn）→ すぐ 戦える
  const c = newCharacter({ id: 'h1', name: 'ソラ', job: 'warrior', look: { body: 0 } });
  c.job = 'hero';
  c.jobs.hero = { lv: 10, b: jobBattlesForLevel(10, 2), tq: 1, tn: 12 };
  repairChar(c, 'h1');
  assert.deepEqual(c.jobs.hero, { lv: 10, b: jobBattlesForLevel(10, 2) });
  assert.ok(JT.trialState(c).canTake);
  assert.equal(trialRows(c)[0].text, `${JT.PHANTOM_NAME}と戦える！（星の神殿の試練の番人へ）`);
  assert.equal(JT.clearTrial(c, 'hero').cap, 15);
  // しょうごうの ごほうびは 残る
  c.jobs.hero.lv = 15;
  assert.equal(JT.jobTitle(c), '熟練の勇者');
  // 文に 修行の 回数は ない（番人・戦いの あと・メニュー）
  for (const f of ['public/js/shared/world/job-trials.js', 'public/js/client/ui/job-trials.js', 'public/js/shared/world/battles.js', 'public/js/shared/world/shiori.js']) {
    const t = src(f).split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
    assert.ok(!/修行の途中|修行をやりとげた|修行 \$\{|まずは修行じゃ|一つ目は、修行/.test(t), f);
  }
});

test('文字: 新しい ファイルも 使える 漢字だけ（kanji-check）', () => {
  const files = gameFiles();
  for (const f of ['shared/job-tier-view.js', 'client/ui/r118-css.js', 'client/ui/menu.js', 'client/ui/services.js', 'shared/data/job-trials.js', 'shared/world/job-trials.js']) {
    const full = files.find((x) => x.endsWith(`/public/js/${f}`));
    assert.ok(full, `${f} は 漢字の チェックの 一覧に ある`);
    assert.deepEqual(checkFile(full), [], f);
  }
});
