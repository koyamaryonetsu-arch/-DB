// 第135回: 家族で 場面を 見て いる 時に 戦いが 始まったら、見て いる 人の 残りの 場面は 必ず 終わる（client/ui/script.js の skipForBattle）
//   前は リーダーが 先に 戦いに 入ると、2人目の 画面に 会話の 窓と 全面の 板（.talk-catcher）が 残り、コマンドが 押せなかった
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// ───── 小さな 画面（DOM の まね。この テストに いる 所だけ）─────
class El {
  constructor(tag) { this.tag = tag; this.kids = []; this.parent = null; this.style = { setProperty() {} }; this.on = {}; this.txt = ''; this.cls = new Set(); this.width = 64; this.height = 64; this.dataset = {}; const c = this.cls; this.classList = { add: (...a) => a.forEach((x) => c.add(x)), remove: (...a) => a.forEach((x) => c.delete(x)), contains: (x) => c.has(x), toggle: (x, v = !c.has(x)) => { if (v) c.add(x); else c.delete(x); return v; } }; }
  get className() { return [...this.cls].join(' '); }
  set className(v) { this.cls.clear(); for (const x of String(v).split(/\s+/)) if (x) this.cls.add(x); }
  get textContent() { return this.txt + this.kids.map((k) => k.textContent).join(''); }
  set textContent(v) { this.txt = String(v); this.kids = []; }
  set innerHTML(v) { this.txt = String(v); this.kids = []; }
  get innerHTML() { return this.txt; }
  get children() { return this.kids; }
  get isConnected() { let e = this; while (e.parent) e = e.parent; return e === body; }
  append(...a) { for (const k of a) { if (!(k instanceof El)) continue; k.remove(); k.parent = this; this.kids.push(k); } }
  prepend(...a) { this.append(...a); }
  toDataURL() { return 'data:,'; }
  replaceChildren(...a) { this.kids = []; this.append(...a); }
  remove() { if (this.parent) this.parent.kids = this.parent.kids.filter((k) => k !== this); this.parent = null; }
  setAttribute() {} getAttribute() { return null; } addEventListener(k, f) { this.on[k] = f; } removeEventListener() {} scrollIntoView() {} focus() {} blur() {}
  getContext() { return new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'getImageData' || k === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(64 * 64 * 4) }) : () => ({ addColorStop() {} })), set: (t, k, v) => { t[k] = v; return true; } }); }
  all() { return this.kids.flatMap((k) => [k, ...k.all()]); }
  querySelectorAll(sel) { return sel.split(',').flatMap((s) => { const m = /\.([\w-]+)$/.exec(s.trim()); return m ? this.all().filter((k) => k.cls.has(m[1])) : []; }); }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
}
const body = new El('body');
const ids = Object.fromEntries(['ui', 'fx', 'curtain'].map((id) => { const e = new El('div'); body.append(e); return [id, e]; }));
globalThis.Node = El;
globalThis.document = { body, head: new El('head'), documentElement: new El('html'), createElement: (t) => new El(t), createTextNode: (t) => { const e = new El('#'); e.txt = t; return e; }, getElementById: (id) => ids[id] || null, querySelector: (s) => body.querySelector(s), querySelectorAll: (s) => body.querySelectorAll(s), addEventListener() {} };
globalThis.requestAnimationFrame = (f) => { const t = setTimeout(() => f(performance.now()), 16); t.unref?.(); return t; };
globalThis.cancelAnimationFrame = (t) => clearTimeout(t);
globalThis.Path2D ||= class { constructor() { return new Proxy(this, { get: () => () => {} }); } };
globalThis.getComputedStyle ||= () => ({ gridTemplateColumns: '1fr 1fr', getPropertyValue: () => '' });
Object.assign(globalThis, { devicePixelRatio: 1, innerWidth: 390, innerHeight: 664 });

const { Game } = await import('../public/js/client/game.js'); // 先に 読む（店の 窓が たがいに 読み合う ので 順番が いる）
const { ScriptPlayer } = await import('../public/js/client/ui/script.js');
const fieldMod = await import('../public/js/client/field.js');
const Field = Object.values(fieldMod).find((c) => typeof c === 'function' && c.prototype?.moveActor);

function screen() {
  ids.ui.kids = []; ids.fx.kids = []; ids.curtain.className = '';
  const log = { ack: 0, sound: [], pos: [], objective: null };
  const field = Object.assign(Object.create(Field.prototype), { actors: new Map(), scriptHidden: new Set(), me: { x: 1, y: 1 }, riding: null, lookAt: null, nightOverride: null, weatherOverride: null, hideMe: false, hideGuests: false, areaBgm: () => 'town' });
  const stack = [];
  const g = {
    field, me: { name: 'ミナ' }, sid: 's2', party: { objective: '' }, busy: false, scriptEnded: false, ended: 0,
    input: { stack, push: (h) => stack.push(h), pop: (h) => { const i = stack.lastIndexOf(h); if (i >= 0) stack.splice(i, 1); } },
    audio: new Proxy({}, { get: (_, k) => (...a) => { log.sound.push([k, ...a]); } }),
    net: { send: (m) => { if (m.t === 'ack') log.ack++; } },
    fade: (out) => { ids.curtain.classList.toggle('on', out); return new Promise((r) => { setTimeout(r, 480); }); },
    flash: () => new Promise((r) => { setTimeout(r, 280); }),
    applyPos: (map, x, y) => { log.pos.push([map, x, y]); },
    refreshObjective() {}, setObjective() {}, endScript() { this.ended++; this.busy = false; },
  };
  const p = new ScriptPlayer(g);
  const clean = (what) => {
    assert.equal(p.running, false, `${what}: 場面が 終わる`);
    assert.ok(!body.querySelector('.talk-catcher') && !body.querySelector('.dialog') && !body.querySelector('.mon-pop') && !body.cls.has('talking'), `${what}: 窓も 板も ない`);
    assert.equal(ids.fx.kids.length, 0, `${what}: 上に かさねた 絵が ない`);
    assert.ok(!body.querySelector('.land-ui'), `${what}: 名前の 立て札が のこらない`);
    assert.ok(!ids.curtain.cls.has('on'), `${what}: 暗い まま に ならない`);
    assert.equal(stack.length, 0, `${what}: ボタンを 横取り しない`);
    assert.ok([...field.actors.values()].every((a) => !a.moving) && !field.riding, `${what}: 動きかけの 人が いない`);
  };
  return { g, p, field, log, clean };
}
const tick = (ms = 0) => new Promise((r) => { setTimeout(r, ms); });
const A = ['actor', 'a', { sprite: 'boy', x: 1, y: 1 }];
// だいほんの 命令 ぜんぶ（client/ui/script.js の step の case と 同じ。ふえたら ここに 足す）
const OPS = {
  say: ['say', '村人', 'こんにちは。とても 長い お話です。'], choice: ['choice', 'どうする？', ['はい', 'いいえ']], askText: ['askText', '名前', {}],
  fade: ['fade', 'out'], flash: ['flash'], shake: ['shake'], night: ['night', true], clock: ['clock', 5], bgm: ['bgm', null], sfx: ['sfx', 'item'], wait: ['wait', 1500],
  actor: A, move: ['move', 'a', [[5, 1], [5, 9, 2]]], face: ['face', 'a', 'up'], remove: ['remove', 'zz'], chapter: ['chapter', '第1章', '旅立ち'], roll: ['roll', { lines: [['t', 'あ']], end: '完' }],
  timeShift: ['timeShift', 'in', null, 'past'], teleport: ['teleport', 'overworld', 3, 4, 'up', [['s2', 3, 4, 1]]], objective: ['objective', 'つぎへ'], guestHide: ['guestHide', true], hideNpc: ['hideNpc', 'n1'],
  chestOpen: ['chestOpen'], showMon: ['showMon', 'jq_box'], monReady: ['monReady', 'pururin_tenshi', 1500], crest: ['crest'], dish: ['dish', 'new'], showEgg: ['showEgg', null], ui: ['ui', 'shop', {}], ride: ['ride', [[2, 2], [9, 9]]], hideMe: ['hideMe', true], stage: ['stage', 1, 1, 5, 5, 'jq_'], weather: ['weather', 'snow'],
  nameLand: ['nameLand', 'beach', { who: 'ユウ' }], landShown: ['landShown', 'beach', '始まりの海岸', 'ユウ'], // 第150回
  names17: ['names17'], together: ['together', { kind: 'shout', label: 'おかえり！' }], skyName: ['skyName', '始まりの大地', 'ユウ'], title17: ['title17', { part: '第5部', from: '名もない大地', to: '始まりの大地', by: 'ユウ', names: [] }], // 第159回
  pic18: ['pic18', 'dark', {}], voice18: ['voice18', '遠くの声'], hikkoshi18: ['hikkoshi18', 0], walk18: ['walk18', [['s2', 4, 4, 'up']]], // 第6部: 画面 いっぱいの 絵・遠くの 声
  c10Wide: ['c10Wide', false], look: ['look', 7, 8], followSeats: ['followSeats', [[4, 4, 'up'], [5, 4, 'up']]],
};
const msg = (steps, o = {}) => ({ runId: 'r1', steps, spectator: true, who: 'ユウ', ...o });

test('命令の 一らん: 画面が 知って いる 命令は 全部 しらべて いる', () => {
  const src = readFileSync(new URL('../public/js/client/ui/script.js', import.meta.url), 'utf8');
  const step = src.slice(src.indexOf('  async step(st, msg) {'), src.indexOf('  // ───── メッセージ ─────'));
  assert.deepEqual([...new Set([...step.matchAll(/^ {6}case '(\w+)'/gm)].map((m) => m[1]))].sort(), Object.keys(OPS).sort());
});

test('見て いる 人: どの 命令の とちゅうで 戦いが 始まっても、場面は すぐ 終わる', async () => {
  for (const [op, st] of Object.entries(OPS)) {
    const { g, p, field, log, clean } = screen();
    p.enqueue(msg([A, st, ['say', null, 'つづき'], ['move', 'a', [[8, 8]]], ['wait', 1500]]));
    p.enqueue(msg([['say', null, 'もっと つづき'], ['fade', 'out'], ['actor', 'b', { sprite: 'girl', x: 2, y: 2 }], ['bgm', 'boss']]));
    await tick(5);
    log.sound.length = 0;
    p.skipForBattle();
    g.input.stack.length = 0; // すぐ 後に closeFieldUI が 空に する（game.js の onBattleStart）
    await tick();
    clean(op);
    assert.equal(log.ack, 0, `${op}: 見て いる 人は 返事を しない`);
    assert.deepEqual([field.actors.get('a').x, field.actors.get('a').y], [8, 8], `${op}: 人は 道の 終わりに いる`);
    assert.ok(field.actors.has('b'), `${op}: 後の 場面で 出る 人も いる（戦いの 後の 台本が 片づける）`);
    assert.equal(g.scriptBgm, 'boss');
    assert.ok(!log.sound.some(([k]) => k === 'play' || k === 'stop'), `${op}: 戦いの 曲を 止めない`);
    await tick(op === 'flash' || op === 'fade' ? 520 : 30);
    clean(`${op}（少し 後）`);
  }
});

test('第6部の 画面 いっぱいの 絵・遠くの 声: 戦いの 上に のこらない（どの 命令の とちゅうでも・まだ 見て いない 所に 絵が あっても・しまい 忘れても）', async () => {
  const P = ['pic18', 'dark', {}], W = ['wait', 900, true], V = ['voice18', '遠くの声'], S = ['say', '村人', '長い お話です。'];
  const gone = (what) => { assert.equal(ids.fx.kids.length, 0, `${what}: 絵も 声も ない`); assert.ok(!body.cls.has('pic18-on'), `${what}: ボタンが かくれた まま に ならない`); };
  const start = (g) => Game.prototype.onBattleStart.call(Object.assign(g, { staleAgain: () => false, menu: { close() {} }, waitNote() {}, script: g.p, closeFieldUI: () => { g.input.stack.length = 0; }, flash: () => new Promise(() => {}), audio: { sfx() {} } }), { id: 'b' });
  // 見て いる 人: 今の 所と、まだ 見て いない 所（絵を 出した まま・しまう・2まい 続く・声）
  for (const [what, now, rest] of [['絵の 間', [P, W, S], []], ['声の 後', [V, W, S], []], ['絵と 声', [P, V, W], []], ['あとで 浮かぶ 声', [['voice18', '夜の声', { name: 'ユウ', delay: 90 }], W], []], ['会話の 後に 絵', [S, P, W, ['pic18']], []], ['会話の 後に 絵を 出した まま', [S, P], []],
    ['次の 段に 絵', [S], [P, W, V, S]], ['次の 段で 絵が かわる', [P, W], [['pic18', 'white', {}], W, P, W, ['pic18']]], ['しまって いる とちゅう', [P, ['wait', 20], ['pic18'], S], []], ['絵が かわる とちゅう', [P, ['wait', 20], ['pic18', 'white', {}], S], []]]) {
    const { g, p, log, clean } = screen(); g.p = p;
    p.enqueue(msg(now)); if (rest.length) p.enqueue(msg(rest));
    await tick(60);
    start(g); await tick();
    clean(what); gone(what); assert.equal(log.ack, 0);
    await tick(60); gone(`${what}（少し 後）`);
    // 戦いの 後の 場面の 絵は、ふつうに 見える・しまえる
    p.enqueue(msg([P, ['wait', 5]])); await tick(40);
    assert.equal(ids.fx.kids.length, 1, `${what}: 戦いの 後の 絵`); g.scriptEnded = true; p.enqueue(msg([['wait', 1]])); await tick(20); gone(`${what}: 場面の 終わり`);
  }
  // 場面を 読み終えて 待って いる 人・進めて いる 人（絵を しまわずに 戦いに 入る 台本でも）
  for (const spectator of [true, false]) {
    const { g, p } = screen(); g.p = p;
    p.enqueue(msg([P, V], { spectator })); await tick(20);
    assert.equal(p.running, false); start(g); await tick(); gone(spectator ? '読み終えた 人' : '進めて いる 人');
  }
});

test('引っ越し屋の 盤（第6部）: 戦いの 上に のこらない（待って いる 家族の 札・動かして いる 人の 盤）', async () => {
  const start = (g) => Game.prototype.onBattleStart.call(Object.assign(g, { staleAgain: () => false, menu: { close() {} }, waitNote() {}, script: g.p, closeFieldUI: () => { g.input.stack.length = 0; }, flash: () => new Promise(() => {}), audio: { sfx() {} } }), { id: 'b' });
  const left = () => ids.ui.kids.filter((k) => k.cls.has('hk18') || k.cls.has('land-ui')).length;
  // 待って いる 家族: 札を 出した 所で 段が 終わって いる（動かす 人の 答えを 待つ 間）
  { const { g, p, log, clean } = screen(); g.p = p; p.enqueue(msg([['hikkoshi18', 0]])); await tick(10); assert.equal(p.running, false); assert.equal(left(), 1, '待って いる 札'); start(g); await tick(); assert.equal(left(), 0, '札が ない'); clean('待って いる 家族'); assert.equal(log.ack, 0); }
  // 動かして いる 人: 「やめる」と 同じ 答えを 返して 閉じる（サーバーが 待ちつづけない）。ボタンも 横取り しない
  { const { g, p, clean } = screen(); g.p = p; const sent = []; g.net.send = (m) => sent.push(m); p.enqueue(msg([['hikkoshi18', 0]], { spectator: false, n: 3 })); await tick(10); assert.equal(left(), 1, '盤'); assert.equal(g.input.stack.length, 1); start(g); await tick(5); assert.equal(left(), 0, '盤が ない'); clean('動かして いる 人'); assert.deepEqual(sent.map((m) => [m.t, m.n, m.choice]), [['ack', 3, '']]); }
  // 場面が 切れた 時も のこらない
  { const { p, clean } = screen(); p.enqueue(msg([['hikkoshi18', 1]], { spectator: false })); await tick(10); p.reset(); await tick(); assert.equal(left(), 0); clean('切れた 時'); }
});

test('飛ばしても、あとに 残る ことは リーダーと 同じ（人の 場所・かくした 人・自分の 場所・目標）', async () => {
  const steps = [A, ['say', null, 'あ'], ['move', 'a', [[4, 4]], { nowait: true }], ['actor', 'c', { sprite: 'girl', x: 3, y: 3 }], ['remove', 'c'], ['hideNpc', 'n1'], ['hideNpc', 'n2'], ['hideNpc', 'n2', false], OPS.teleport, OPS.objective, OPS.look, ['look'], ['night', true], ['night', false], ['face', 'a', 'left']];
  const { g, p, field, log, clean } = screen();
  p.enqueue(msg(steps));
  await tick(3);
  p.skipForBattle();
  await tick();
  clean('まとめて');
  const a = field.actors.get('a');
  assert.deepEqual([a.x, a.y, a.dir], [4, 4, 'left']);
  assert.deepEqual([...field.actors.keys()], ['a']);
  assert.deepEqual([...field.scriptHidden], ['n1']);
  assert.deepEqual(log.pos, [['overworld', 3, 4]]);
  assert.equal(g.party.objective, 'つぎへ');
  assert.equal(field.lookAt, null);
  assert.equal(field.nightOverride, null);
  // 戦いの 後の 場面は ふつうに 見る
  p.enqueue(msg([['say', null, '勝った！'], ['remove', 'a']]));
  await tick(3);
  assert.ok(p.running && body.querySelector('.dialog'), '戦いの 後の 文は 読める');
  p.advance(); p.advance();
  await tick(3);
  clean('戦いの 後');
  assert.equal(field.actors.size, 0);
});

test('自分が 進めて いる 台本は 飛ばさない（答えを サーバーが 待って いる）・動きだけ 終わらせる', async () => {
  const { p, field, log } = screen();
  p.enqueue(msg([A, ['move', 'a', [[6, 6]]], ['say', null, '自分の 話']], { spectator: false }));
  await tick(3);
  p.skipForBattle();
  await tick(3);
  assert.deepEqual([field.actors.get('a').x, field.actors.get('a').y], [6, 6]);
  assert.ok(p.running && body.querySelector('.dialog') && log.ack === 0);
  p.advance(); p.advance();
  await tick(3);
  assert.equal(log.ack, 1);
  assert.ok(!p.running);
});

test('ゲームの 画面: 戦いの 始まりで 必ず 飛ばす・前の 戦いの けっかを 読む 間に 来た 場面も、次の 戦いが 始まったら 飛ばす', async () => {
  // 戦いの 始まり（窓を 消して から 画面が 光る）
  const calls = [];
  const g = Object.assign(Object.create(Game.prototype), { waiters: [], state: 'battle', menu: { close() {} }, battleClosing: true, script: { skipForBattle: () => calls.push('skip'), enqueue: (m) => calls.push(m), running: true }, closeFieldUI: () => calls.push('close'), audio: { sfx() {} }, flash: () => new Promise(() => {}) });
  const m1 = msg([['say', null, '次の ボスの 前']]);
  const p1 = g.onMessage({ t: 'script', ...m1 });
  g.onBattleStart({ id: 'b2' });
  assert.deepEqual(calls, ['skip', 'close']);
  const m2 = msg([['say', null, '次の ボスの 後']]);
  const p2 = g.onMessage({ t: 'script', ...m2 });
  g.battleClosing = false;
  g.state = 'field';
  for (const w of g.battleWaiters) w();
  await Promise.all([p1, p2]);
  assert.deepEqual(calls.slice(2).map((m) => !!m.skip), [true, false]);
});

// ───── 第135回 F6: リーダーを 待って いる 間は「止まった」と まちがえない ─────
test('見て いる 人が リーダーを 長く 待っても、場面は おわらない（カメラ・夜の 色が もどらない）。止まった 時の「動けない時はここ」は 出る', async () => {
  const mk = () => {
    const field = { lookAt: { x: 3, y: 3 }, nightOverride: true, riding: null, hideMe: false };
    return Object.assign(Object.create(Game.prototype), {
      sid: 's2', party: { leader: 's1', members: [{ sid: 's1', name: 'ソラ' }, { sid: 's2', name: 'ママ' }] }, // リーダーに ついて 行って いる 人
      waiters: [], state: 'field', busy: true, menuOpen: false, battleClosing: false, field, sky: { scriptEnd() {} }, sent: [], ended: 0, rescued: 0,
      input: { busy: false, dir: { x: 0, y: 0 }, stack: [] }, script: { running: false, rolling: false, enqueue() {} }, net: { send() {} }, showRescue() { this.rescued++; },
      endScript() { this.ended++; Game.prototype.endScript.call(this); },
    });
  };
  const real = performance.now.bind(performance);
  let now = real();
  performance.now = () => now;
  try {
    const run = (g, ms, step = 500) => { for (let t = 0; t < ms; t += step) { now += step; g.watchStuck(step, !g.busy); } };
    // 台本の はじめの ところを 見おわって、つぎを 待って いる（12秒）
    const g = mk();
    await g.onMessage({ t: 'script', ...msg([['look', 1, 1]]) });
    run(g, 12000);
    assert.equal(g.ended, 0);
    assert.ok(g.busy && g.field.lookAt && g.field.nightOverride === true, 'カメラと 夜の 色は そのまま');
    assert.equal(g.rescued, 0, 'まだ ボタンは 出さない');
    assert.ok(g.waitEl && /リーダーが読み終わるのを/.test(g.waitEl.textContent), 'なぜ 動けないかの 小さな 知らせ');
    // 自分が リーダーの 時（家族 みんなで 答える 所で、先に 答えた あと）は、リーダーでは なく「みんなを」
    const lead = mk(); lead.sid = 's1';
    await lead.onMessage({ t: 'script', ...msg([['look', 1, 1]]) });
    run(lead, 4000);
    assert.ok(lead.waitEl && /みんなを待っています/.test(lead.waitEl.textContent), 'リーダーの 画面の 知らせ'); lead.waitNote(false);
    // 動こうと した 時は 4びょうで 助けの ボタン（今までと 同じ）
    g.input.dir = { x: 1, y: 0 };
    run(g, 5000);
    assert.ok(g.rescued > 0);
    // 何も しなくても、とても 長い 時は 出る
    const g2 = mk();
    await g2.onMessage({ t: 'script', ...msg([['look', 1, 1]]) });
    run(g2, 32000);
    assert.ok(g2.rescued > 0 && g2.ended === 0);
    // リーダーの 台本が おわれば、ふつうに おわる
    await g2.onMessage({ t: 'scriptEnd', runId: 'r1' });
    assert.ok(!g2.busy && g2.field.lookAt === null && !g2.watchRun && !g2.waitEl, '知らせも 消える');
    // 本当に 止まった 時（おわった 台本の「台本中」だけ のこった・自分の 台本）は 今までどおり 3びょうで なおす
    const err = console.error, warn = console.warn; console.error = console.warn = () => {};
    try {
      const g3 = mk();
      run(g3, 4000);
      assert.equal(g3.ended, 1);
      const g4 = mk();
      await g4.onMessage({ t: 'script', ...msg([['look', 1, 1]], { spectator: false }) });
      run(g4, 4000);
      assert.equal(g4.ended, 1, '自分の 台本（見て いる だけでは ない）');
    } finally { console.error = err; console.warn = warn; }
  } finally { performance.now = real; }
});

test('メニュー「クエスト」: 「ほかに◯つ ▶」を おすと 全部 読める（受けて いるのが 2つの 時は 大きい 文字だけ 出る）', async () => {
  const { questNow } = await import('../public/js/client/ui/menu.js');
  const q = (n) => ({ name: `クエスト${n}`, text: `次の こと${n}`, who: 'だれか' });
  let opened = 0;
  const box = questNow([1, 2, 3, 4, 5, 6].map(q), null, 2, () => { opened++; });
  const chip = box.querySelector('.qn-more');
  assert.ok(chip && /ほかに4つ/.test(chip.textContent) && /ほかに5つ/.test(chip.textContent));
  assert.equal(box.querySelectorAll('.qn').length, 2);
  (chip.on.click || chip.onclick)({ stopPropagation() {} });
  assert.equal(opened, 1);
  assert.equal(questNow([1, 2, 3, 4, 5, 6].map(q)).querySelectorAll('.qn').length, 6, '全部の 画面');
  assert.ok(!questNow([1, 2, 3].map(q)).querySelector('.qn-more'));
  assert.ok(questNow([1, 2].map(q), null, 2, () => {}).querySelector('.big-only'));
  assert.ok(!questNow([q(1)], null, 2, () => {}).querySelector('.qn-more'));
});

test('とちゅうで 切れた 台本: かくした 仲間・人・出したままの 役者が のこらない（切れた 時・つなぎなおした 時・助けの ボタン・戦いの 始まり）', async () => {
  const mk = () => Object.assign(Object.create(Game.prototype), { waiters: [], state: 'field', battleClosing: false, watchRun: 'r1', script: { running: false }, sky: { scriptEnd() {} }, field: { stageView: { box: [0, 0, 9, 9], by: 's1' }, actors: new Map([['a', {}]]), scriptHidden: new Set(['n1']) } });
  const g = mk();
  await g.onMessage({ t: 'scriptEnd', runId: 'r1', cut: true });
  assert.deepEqual([g.field.stageView, g.field.actors.size, g.field.scriptHidden.size], [null, 0, 0]);
  // さいごまで すんだ 台本は、場面が のこした 物に さわらない（今までと 同じ）
  const g2 = mk();
  await g2.onMessage({ t: 'scriptEnd', runId: 'r1' });
  assert.deepEqual([g2.field.stageView, g2.field.actors.size, g2.field.scriptHidden.size], [null, 1, 1]);
  const src = readFileSync(new URL('../public/js/client/game.js', import.meta.url), 'utf8');
  assert.match(src, /if \(!m\.inScript \|\| m\.freed\) this\.dropScene\(\);/);
  assert.match(src, /dropScene\(\) \{\n    this\.clearScene\(\);/); // 第152回: カメラ・幕・題も いっしょに かたづける
  assert.match(src, /async onBattleStart\(m\) \{[\s\S]{0,260}stageView = null/);
  // 見て いる 人が 飛ばした 時も、さいごの ['stage'] で もどる
  const { p, field } = screen();
  p.enqueue(msg([['stage', 1, 1, 5, 5, 'jq_'], ['wait', 5000], ['stage']]));
  await tick(5);
  assert.ok(field.stageView);
  p.skipForBattle();
  await tick(5);
  assert.equal(field.stageView, null);
});

test('読み終わった 文の「▼」は、場面が 動いて いる 間は 出さない（おしても 進まない ため）', async () => {
  const { p } = screen();
  p.enqueue(msg([['say', null, 'お手玉'], ['wait', 400], ['say', null, '次']], { spectator: false }));
  await tick(3);
  p.advance();
  assert.equal(p.dlgMore.hidden, false);
  p.advance();
  assert.equal(p.dlgMore.hidden, true);
  p.reset();
});
