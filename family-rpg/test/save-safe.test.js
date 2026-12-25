// セーブの 守り: こわれた セーブから 自動で もどる・1日 1この 控え・合言葉が かわらない・知らない 物を けさない
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { FileStorage, DAILY_KEEP } from '../server/storage.js';
import { openSave, openSaveLines, parseSave } from '../server/savefile.js';
import { openConfig, readConfig, BROKEN_FOLDER } from '../server/datadir.js';
import { GameWorld } from '../public/js/shared/world/world.js';
import { repairChar, SAVE_VERSION } from '../public/js/shared/world/save.js';
import { newCharacter } from '../public/js/shared/stats.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { makeOfflineStorage } from '../public/js/client/offline.js';
import { Bot, freePort } from './helpers.js';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dirs = [];
after(() => { for (const d of dirs) fs.rmSync(d, { recursive: true, force: true }); });
function tmp() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'kizuna-safe-'));
  dirs.push(d);
  fs.mkdirSync(path.join(d, 'backups'), { recursive: true });
  return d;
}
const saveOf = (level, more = {}) => ({ version: SAVE_VERSION, characters: { a: { ...newCharacter({ id: 'a', name: 'ソラ' }), level } }, board: [], createdAt: 1, ...more });
function put(dir, name, data, hoursAgo) {
  const f = path.join(dir, name);
  fs.writeFileSync(f, typeof data === 'string' || Buffer.isBuffer(data) ? data : JSON.stringify(data));
  const t = new Date(Date.now() - hoursAgo * 3600e3);
  fs.utimesSync(f, t, t);
}
const hush = (fn) => { const e = console.error; console.error = () => {}; try { return fn(); } finally { console.error = e; } };
const brokenIn = (dir) => (fs.existsSync(path.join(dir, BROKEN_FOLDER)) ? fs.readdirSync(path.join(dir, BROKEN_FOLDER)) : []);

const GOOD = JSON.stringify(saveOf(50));
const BAD = {
  '途中で 切れた': GOOD.slice(0, 300),
  '空の ファイル': '',
  'ゼロだらけ（電源が 切れた）': Buffer.alloc(4096),
  'JSON で ない': '<html>oops</html>',
  '{} だけ': '{}',
  'null': 'null',
  '[]': '[]',
  'キャラが いない（前の ふぐあいで できた 空の セーブ）': JSON.stringify({ version: SAVE_VERSION, characters: {}, board: [] }),
};
for (const [name, bad] of Object.entries(BAD)) {
  test(`こわれた セーブ: ${name} → いちばん 新しい 正しい 控えから もどり、こわれた 物も のこる`, () => {
    // ひとつ前（.bak）が 正しい
    const d1 = tmp();
    put(d1, 'save.json', bad, 0);
    put(d1, 'save.json.bak', saveOf(49), 0.01);
    put(d1, 'backups/save-2026-12-24-01-00.json', saveOf(40), 1);
    const st = new FileStorage(d1);
    assert.equal(hush(() => st.load()).characters.a.level, 49);
    assert.equal(st.opened.state, 'recovered');
    assert.equal(parseSave(fs.readFileSync(path.join(d1, 'save.json'), 'utf8')).characters.a.level, 49, 'save.json も もどす');
    const kept = brokenIn(d1);
    assert.equal(kept.length, 1);
    assert.deepEqual(fs.readFileSync(path.join(d1, BROKEN_FOLDER, kept[0])), Buffer.from(bad), 'こわれた 物は その まま');
    assert.ok(openSaveLines(st.opened).join('').includes('ソラ Lv49'));
    // もう一度 起動 → ふつう
    assert.equal(openSave(d1).state, 'ok');
    assert.equal(brokenIn(d1).length, 1);
    // .bak も だめ → 控えの 中の いちばん 新しい 正しい 物（こわれた 控えは とばす）
    const d2 = tmp();
    put(d2, 'save.json', bad, 0);
    put(d2, 'save.json.bak', '{"characters":{"a":', 0);
    put(d2, 'save-safe.json', '', 0);
    put(d2, 'backups/save-2026-12-24-03-00.json', GOOD.slice(0, 99), 1);
    put(d2, 'backups/save-before-sync-2026-12-24-02-30-00.json', saveOf(45), 1.5);
    put(d2, 'backups/save-2026-12-24-02-00.json', saveOf(44), 2);
    put(d2, 'backups/save-daily-2026-12-23.json', saveOf(30), 30);
    const r = hush(() => openSave(d2));
    assert.equal(r.state, 'recovered');
    assert.equal(r.data.characters.a.level, 45);
    assert.equal(brokenIn(d2).length, 2, '.bak も のこす');
  });
}

test('こわれた セーブ: 控えが 1つも なければ 空で 始まるが、こわれた ファイルは のこり、大きく 知らせる', () => {
  const d = tmp();
  put(d, 'save.json', GOOD.slice(0, 500), 0);
  const r = hush(() => openSave(d));
  assert.equal(r.state, 'lost');
  assert.equal(brokenIn(d).length, 1);
  assert.ok(openSaveLines(r)[0].includes('★'));
});

test('セーブ: はじめて・消えた・全員 消した・メモ帳で 保存した', () => {
  const d = tmp();
  assert.equal(openSave(d).state, 'new');
  assert.deepEqual(openSaveLines(openSave(d)), []);
  // はじめたばかり（だれも いない）: そのまま
  put(d, 'save.json', { version: SAVE_VERSION, characters: {}, board: [] }, 0);
  assert.equal(openSave(d).state, 'ok');
  // save.json だけ 消えた
  fs.rmSync(path.join(d, 'save.json'));
  put(d, 'backups/save-2026-12-24-02-00.json', saveOf(44), 2);
  const r = openSave(d);
  assert.equal(r.state, 'recovered');
  assert.equal(r.data.characters.a.level, 44);
  // ゲームの 中で 全員 消した（deleted の しるし）: もどさない
  put(d, 'save.json', { version: SAVE_VERSION, characters: {}, deleted: { a: 5 } }, 0);
  assert.equal(openSave(d).state, 'ok');
  // メモ帳の BOM
  put(d, 'save.json', `\uFEFF${GOOD}`, 0);
  assert.equal(openSave(d).data.characters.a.level, 50);
});

test('控え: 1時間ごと 24こ は そのまま・1日 1こ は 30日分・その日の はじめの 形', async () => {
  const d = tmp();
  for (let i = 1; i <= 40; i++) put(d, `backups/save-daily-2026-0${i <= 20 ? 1 : 2}-${String(((i - 1) % 20) + 1).padStart(2, '0')}.json`, saveOf(i), 24 * (60 - i));
  for (let i = 0; i < 30; i++) put(d, `backups/save-2026-03-01-${String(i).padStart(2, '0')}-00.json`, saveOf(1), 30 - i);
  put(d, 'backups/save-before-v4-2026-01-01-00-00.json', saveOf(1), 999);
  put(d, 'save.json', saveOf(70), 0);
  const st = new FileStorage(d);
  const data = st.load();
  data.characters.a.level = 71;
  st.save(data);
  st.save(data);
  const files = fs.readdirSync(path.join(d, 'backups')).sort();
  const daily = files.filter((f) => f.startsWith('save-daily-'));
  assert.equal(DAILY_KEEP, 30);
  assert.equal(daily.length, 30);
  assert.ok(!daily.includes('save-daily-2026-01-11.json') && daily.includes('save-daily-2026-01-12.json'), '古い 日から へらす');
  assert.equal(parseSave(fs.readFileSync(path.join(d, 'backups', daily.at(-1)), 'utf8')).characters.a.level, 70, '新しい 版が 書きかえる 前の 形');
  assert.equal(files.filter((f) => /^save-\d/.test(f)).length, 24);
  assert.ok(files.includes('save-before-v4-2026-01-01-00-00.json'));
  // 日が かわると つぎの 日の 分も
  st.daily(JSON.stringify(data), Date.now() + 86400e3);
  assert.equal(fs.readdirSync(path.join(d, 'backups')).filter((f) => f.startsWith('save-daily-')).length, 30);
  // うしろで 書く 控え
  for (let i = 0; i < 100 && !fs.existsSync(path.join(d, 'save-safe.json')); i++) await new Promise((r) => setTimeout(r, 20));
  assert.equal(parseSave(fs.readFileSync(path.join(d, 'save-safe.json'), 'utf8')).characters.a.level, 71);
  st.flush();
});

test('控え: だれも いない セーブは 1日 1この 控え・うしろの 控えに しない', () => {
  const d = tmp();
  const st = new FileStorage(d);
  st.save({ version: SAVE_VERSION, characters: {}, board: [] });
  assert.ok(!fs.readdirSync(path.join(d, 'backups')).some((f) => f.startsWith('save-daily-')));
  assert.ok(!st.lastSafe);
});

test('セーブを 書けなかった 時は、わすれずに もう一度 書く', () => {
  let fail = true, n = 0;
  const world = new GameWorld({ storage: { load: () => saveOf(5), save: () => { if (fail) throw new Error('ENOSPC'); n++; } } });
  world.markDirty();
  world.saveNow();
  assert.equal(n, 0);
  fail = false;
  world.tick(200);
  world.saveTimer = 3001;
  world.tick(50);
  assert.equal(n, 1);
});

test('合言葉: config.json が こわれても 前の 合言葉の まま。書きまちがいは その まま のこす', () => {
  const d = tmp();
  assert.equal(openConfig(d).state, 'new');
  const text = JSON.stringify({ password: 'ほしのこどもたち', port: 3000, autoUpdate: false });
  put(d, 'config.json', text, 0);
  assert.equal(openConfig(d).state, 'ok');
  assert.equal(fs.readFileSync(path.join(d, 'config.json.bak'), 'utf8'), text);
  // 書きまちがい
  put(d, 'config.json', '{"password": "あたらしい, "port": 3000}', 0);
  let r = openConfig(d);
  assert.equal(r.state, 'restored');
  assert.equal(r.config.password, 'ほしのこどもたち');
  assert.equal(readConfig(d).autoUpdate, false);
  assert.ok(fs.readFileSync(path.join(d, 'config.json'), 'utf8').includes('あたらしい'), '直せる ように その まま');
  // 電源が 切れて ゼロだらけ
  put(d, 'config.json', Buffer.alloc(200), 0);
  r = openConfig(d);
  assert.equal(r.config.password, 'ほしのこどもたち');
  assert.equal(fs.readFileSync(path.join(d, 'config.json'), 'utf8'), text);
  // メモ帳（BOM つき）
  put(d, 'config.json', `\uFEFF${JSON.stringify({ password: 'メモ帳で変えた合言葉' })}`, 0);
  assert.equal(openConfig(d).config.password, 'メモ帳で変えた合言葉');
});

test('前の 版に もどっても、知らない 品の 効果・レシピ・地図・卵・仲間 を けさない', () => {
  const c = newCharacter({ id: 'a', name: 'ソラ' });
  c.gearFx = { future_sword: [{ k: 'atk', v: 3 }] };
  c.alchemy = { known: ['future_recipe'], cap: { future_sword: 2 }, fill: 1 };
  c.treasureMaps = [{ id: 'x', seed: 77, lv: 3, map: 'future_land', x: 5, y: 5 }];
  c.eggs = [{ id: 'e1', theme: 'future_theme', rar: 'n', lv: 1, steps: 9, need: 100, at: 1 }];
  c.items.push({ id: 'future_sword', n: 1 });
  c.companions = [{ key: 'm1', kind: 'monster', species: 'future_mon', char: { id: 'a:m1', name: 'ミ', species: 'future_mon', level: 9, equip: {} } }];
  repairChar(c, 'a');
  assert.ok(!c.gearFx && !c.alchemy.known.length && !c.treasureMaps.length && !c.eggs && !c.companions.length, '前の 版では 使わない');
  const again = JSON.parse(JSON.stringify(c));
  repairChar(again, 'a');
  assert.deepEqual(again, c, '何回 読んでも 同じ');
  assert.deepEqual(c.stash.gearFx, { future_sword: [{ k: 'atk', v: 3 }] });
  assert.deepEqual([c.stash.recipes, c.stash.cap], [['future_recipe'], { future_sword: 2 }]);
  assert.equal(c.stash.maps[0].seed, 77);
  assert.equal(c.stash.eggs[0].id, 'e1');
  assert.equal(c.stash.companions[0].key, 'm1');
  // 新しい 版に なったら もどる
  ITEMS.future_sword = { ...ITEMS.bronze_sword, name: 'みらいの剣' };
  try {
    repairChar(c, 'a');
    assert.equal(c.alchemy.cap.future_sword, 2);
    assert.ok(!c.stash.cap && !c.stash.gearFx);
    assert.ok(c.items.some((e) => e.id === 'future_sword'));
  } finally {
    delete ITEMS.future_sword;
  }
});

test('前の 版に もどった 時に 仲間が 着ていた 新しい 品は、また 新しい 版に なったら 持ち主の ふくろへ（仲間の 中に かくれて 消えて 見えない）', () => {
  const mate = (key, equip, more = {}) => ({ key, kind: 'monster', species: 'pururin', char: { id: 'a:' + key, name: 'ミ', species: 'pururin', level: 9, equip, items: [], ...more } });
  const c = newCharacter({ id: 'a', name: 'ソラ' }), n0 = c.items.length;
  c.companions = [mate('m1', { weapon: 'future_sword' }), mate('m3', {}, { items: [{ id: 'bronze_sword', n: 1 }] })]; // m3 … 前から 仲間の 中に 入って いた 分
  c.storage = [mate('m2', { weapon: 'future_sword' })];
  repairChar(c, 'a');
  assert.deepEqual([c.companions[0].char.equip.weapon, c.companions[0].char.stash.items, c.items.find((e) => e.id === 'bronze_sword')?.n], [null, [{ id: 'future_sword', n: 1 }], 1]);
  ITEMS.future_sword = { ...ITEMS.bronze_sword, name: 'みらいの剣' };
  try {
    for (let k = 0; k < 2; k++) { // 何回 読んでも ふえない
      repairChar(c, 'a');
      assert.deepEqual([c.items.find((e) => e.id === 'future_sword')?.n, c.items.length, c.companions[0].char.items, c.companions[0].char.stash, c.storage[0].char.items], [2, n0 + 2, [], undefined, []]);
    }
  } finally {
    delete ITEMS.future_sword;
  }
});

test('今 いる 地図が ない・地図の 外・場所が こわれている 時も 遊べる', async () => {
  for (const pos of [{ map: 'c99_future', x: 5, y: 5 }, { map: 'town', x: 9999, y: 5 }, { map: 'town', x: null, y: null }, null, 'x', { map: 'constructor', x: 1, y: 1 }]) {
    const data = saveOf(30);
    Object.assign(data.characters.a, { pos, flags: { p_opening: true, p_start: true } });
    const world = new GameWorld({ offline: true, storage: { load: () => data, save() {} } });
    const bot = new Bot(world);
    await bot.login();
    bot.send({ t: 'play', id: 'a' });
    assert.ok(MAPS[bot.map], JSON.stringify(pos));
    assert.equal(bot.map, 'overworld');
    assert.equal(bot.char.level, 30);
    assert.ok(bot.path(Math.floor(bot.x), Math.floor(bot.y) + 3) || bot.path(Math.floor(bot.x) + 3, Math.floor(bot.y)), '歩ける');
  }
});

test('ブラウザの セーブ: 読めない 時も、上書きする 前に もとの 文字を のこす', () => {
  const m = new Map([['kizuna_offline_save_v1', '{"characters":']]);
  const st = makeOfflineStorage({ getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) });
  assert.deepEqual(st.load(), {});
  assert.equal(m.get('kizuna_offline_save_v1_broken'), '{"characters":');
});

// 本物の サーバーで: 切れた セーブ・空の config・近くに 昔の フォルダ
test('家族サーバー: 切れた セーブで 起動しても、控えから もどる（昔の フォルダの 古い セーブに ならない・合言葉も 同じ）', { timeout: 90000 }, async () => {
  const home = tmp();
  const dir = path.join(home, 'kizuna-save');
  fs.mkdirSync(path.join(dir, 'backups'), { recursive: true });
  const cfg = JSON.stringify({ password: 'ほしのこどもたち', port: 3000, familyName: 'わが家' });
  put(dir, 'config.json', '', 0);
  put(dir, 'config.json.bak', cfg, 5);
  put(dir, 'save.json', GOOD.slice(0, 200), 0);
  put(dir, 'save.json.bak', Buffer.alloc(300), 0);
  const now = saveOf(120);
  now.characters.a.lastPlayed = 9e12;
  put(dir, 'backups/save-2026-12-24-02-00.json', now, 1);
  // 昔の 版の フォルダ（Lv9）
  const old = path.join(home, 'Downloads', 'old', 'family-rpg');
  for (const f of ['server/index.js', 'public/index.html']) { fs.mkdirSync(path.dirname(path.join(old, f)), { recursive: true }); fs.writeFileSync(path.join(old, f), 'x'); }
  fs.mkdirSync(path.join(old, 'data'));
  const was = saveOf(9);
  was.characters.a.lastPlayed = 1000;
  put(path.join(old, 'data'), 'save.json', was, 9999);

  const env = { ...process.env, HOME: home, USERPROFILE: home, PORT: String(await freePort()), HOST: '127.0.0.1' };
  delete env.DATA_DIR;
  const proc = spawn(process.execPath, [path.join(APP, 'server/main.js')], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '';
  proc.stdout.on('data', (x) => { out += x; });
  proc.stderr.on('data', (x) => { out += x; });
  const gone = new Promise((r) => proc.on('exit', r));
  try {
    for (let i = 0; i < 600 && !out.includes('終わるときは'); i++) await new Promise((r) => setTimeout(r, 100));
    assert.ok(out.includes('控えからもどしました'), out);
    assert.ok(out.includes('ほしのこどもたち'), '合言葉は 同じ');
  } finally {
    proc.kill('SIGINT');
    await gone;
  }
  const last = parseSave(fs.readFileSync(path.join(dir, 'save.json'), 'utf8'));
  assert.equal(last.characters.a.level, 120);
  assert.equal(fs.readFileSync(path.join(dir, 'config.json'), 'utf8'), cfg);
  assert.ok(fs.readFileSync(path.join(dir, 'error-log.txt'), 'utf8').includes('控えからもどしました'));
  assert.equal(brokenIn(dir).length, 3, 'config・save・bak');
});

// ───── 見直し（別の 人の 目）で 見つけた こと ─────
// fs の 関数を つつんで、Windows の「ほかの ソフトが つかんで いる」を まねる
function heldFor(ms, re, fn) {
  const until = Date.now() + ms;
  const names = ['readFileSync', 'renameSync', 'copyFileSync', 'openSync'];
  const orig = Object.fromEntries(names.map((k) => [k, fs[k]]));
  for (const k of names) {
    fs[k] = (...a) => {
      if (Date.now() < until && a.slice(0, 2).some((x) => typeof x === 'string' && re.test(x))) throw Object.assign(new Error('EBUSY: resource busy or locked'), { code: 'EBUSY' });
      return orig[k](...a);
    };
  }
  const log = console.log;
  console.log = () => {};
  try { return fn(); } finally { Object.assign(fs, orig); console.log = log; }
}

test('控えから もどす: PC の 時計が くるって いた 日の 控えより、ひとつ前の セーブが 先', () => {
  for (const [name, backupAge, bakAge] of [['先の 日づけの 控え', -24 * 1500, 0], ['昔の 日づけで 遊んで いた', 24 * 5, 24 * 4000]]) {
    const d = tmp();
    put(d, 'backups/save-2030-01-01-10-00.json', saveOf(5), backupAge);
    put(d, 'backups/save-2026-01-01-10-00.json', saveOf(3), 24 * 300);
    put(d, 'save.json.bak', saveOf(50), bakAge);
    put(d, 'save.json', '{"ver', 0);
    assert.equal(hush(() => openSave(d)).data.characters.a.level, 50, name);
  }
  // 時計が 先の 控えも、それしか なければ 使う。ふつうの 控えが あれば そちら
  const d = tmp();
  put(d, 'backups/save-2030-01-01-10-00.json', saveOf(5), -24 * 1500);
  put(d, 'backups/save-2026-01-01-10-00.json', saveOf(30), 24);
  put(d, 'save.json', '', 0);
  assert.equal(openSave(d).data.characters.a.level, 30);
});

test('控え: PC の 時計が もどっても、30秒ごと・1時間ごとの 控えが 止まらず、今の 控えが 消えない', async () => {
  const d = tmp();
  const real = Date.now;
  const safeLv = () => { try { return parseSave(fs.readFileSync(path.join(d, 'save-safe.json'), 'utf8')).characters.a.level; } catch { return 0; } };
  const wait = async (lv) => { for (let i = 0; i < 200 && safeLv() !== lv; i++) await new Promise((r) => setTimeout(r, 20)); return safeLv(); };
  for (let i = 10; i < 34; i++) put(d, `backups/save-2030-01-${i}-10-00.json`, saveOf(1), 0);
  put(d, 'backups/save-before-v4-2030-01-01.json', saveOf(1), 0);
  const st = new FileStorage(d);
  try {
    Date.now = () => real() + 4 * 365 * 86400e3;
    st.save(saveOf(61));
    assert.equal(await wait(61), 61);
    Date.now = real;
    st.save(saveOf(62));
    assert.equal(await wait(62), 62);
  } finally {
    Date.now = real;
  }
  const files = fs.readdirSync(path.join(d, 'backups'));
  const hourly = files.filter((f) => /^save-\d/.test(f));
  assert.equal(hourly.length, 24);
  assert.ok(hourly.some((f) => f.startsWith(`save-${new Date().toISOString().slice(0, 7)}`)), '今 つくった 控えが のこる');
  assert.ok(files.includes('save-before-v4-2030-01-01.json'));
});

test('セーブ: ほかの ソフトが つかんで いる だけなら、読めるまで まつ。だめでも 古い 控えで 上書きしない', () => {
  const d = tmp();
  put(d, 'save.json', saveOf(50), 0);
  put(d, 'save.json.bak', saveOf(49), 0);
  put(d, 'backups/save-daily-2026-01-01.json', saveOf(5), 24 * 4);
  let r = heldFor(1500, /save\.json(\.bak)?$/, () => openSave(d));
  assert.equal(r.state, 'ok');
  assert.equal(r.data.characters.a.level, 50);
  r = heldFor(9e5, /save\.json(\.bak)?$/, () => openSave(d, { waitMs: 100 }));
  assert.equal(r.state, 'locked');
  assert.ok(openSaveLines(r)[0].includes('消えていません'));
  assert.equal(parseSave(fs.readFileSync(path.join(d, 'save.json'), 'utf8')).characters.a.level, 50);
  assert.deepEqual(brokenIn(d), []);
});

test('合言葉: config.json が つかまれて いる だけなら、かえた ばかりの 合言葉を 前の 物で 上書きしない', () => {
  const d = tmp();
  put(d, 'config.json', '{"password":"あたらしい合言葉"}', 0);
  put(d, 'config.json.bak', '{"password":"まえの合言葉"}', 1);
  assert.equal(heldFor(900, /config\.json$/, () => openConfig(d)).config.password, 'あたらしい合言葉');
  put(d, 'config.json.bak', '{"password":"まえの合言葉"}', 1); // （読めた 時に 新しい 物に かわって いる）
  assert.equal(heldFor(9e5, /config\.json$/, () => openConfig(d, { waitMs: 100 })).config.password, 'まえの合言葉');
  assert.ok(fs.readFileSync(path.join(d, 'config.json'), 'utf8').includes('あたらしい合言葉'));
  fs.rmSync(path.join(d, 'config.json.bak'));
  assert.equal(heldFor(9e5, /config\.json$/, () => openConfig(d, { waitMs: 100 })).state, 'locked');
});

test('家族サーバー: ポートを 使えない 時は コード 3（アプリの 入れなおし・前の 版への もどしを しない）', { timeout: 60000 }, async () => {
  const d = tmp();
  put(d, 'config.json', '{"password":"ほしのこども","port":"まちがい"}', 0);
  const env = { ...process.env, DATA_DIR: d, HOST: '203.0.113.7' }; // この PC に ない アドレス → listen が しっぱい
  delete env.PORT;
  const proc = spawn(process.execPath, [path.join(APP, 'server/main.js')], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '';
  proc.stderr.on('data', (x) => { out += x; });
  proc.stdout.resume();
  assert.equal(await new Promise((r) => proc.on('exit', r)), 3, out);
  assert.ok(out.includes('3000 で動かします') && out.includes('ポート3000を使えませんでした'), out);
});
