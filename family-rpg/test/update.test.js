// 家族サーバーの 自動更新（GitHub の にせものを ローカルに たてて ためす）
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import zlib from 'node:zlib';
import { spawn, execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { readTar, checkAndUpdate, rollback, readVersion, markExecutables, healInterrupted, repairApp, SOURCE } from '../server/update.js';
import { freePort } from './helpers.js';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// ───── tar を つくる（テスト用） ─────
function header(name, size, type) {
  const h = Buffer.alloc(512);
  h.write(name.slice(0, 100), 0, 'utf8');
  h.write('0000644\0', 100);
  h.write('0000000\0', 108);
  h.write('0000000\0', 116);
  h.write(size.toString(8).padStart(11, '0') + '\0', 124);
  h.write('00000000000\0', 136);
  h.write('        ', 148);
  h.write(type, 156);
  h.write('ustar\0', 257);
  h.write('00', 263);
  let sum = 0;
  for (const b of h) sum += b;
  h.write(sum.toString(8).padStart(6, '0') + '\0 ', 148);
  return h;
}
const pad = (n) => Buffer.alloc((512 - (n % 512)) % 512);
function entry(name, data, type = '0') {
  return Buffer.concat([header(name, data.length, type), data, pad(data.length)]);
}
function paxBody(obj) {
  return Buffer.concat(Object.entries(obj).map(([k, v]) => {
    const rest = ` ${k}=${v}\n`;
    const n = Buffer.byteLength(rest);
    let len = n + String(n).length;
    if (String(len).length !== String(n).length) len = n + String(len).length;
    return Buffer.from(`${len}${rest}`);
  }));
}
function makeTarGz(sha, files, { longPath } = {}) {
  const top = `-DB-${sha}`;
  const parts = [entry('pax_global_header', paxBody({ comment: sha }), 'g')];
  for (const [rel, data] of Object.entries(files)) {
    const name = `${top}/${rel}`;
    const buf = Buffer.isBuffer(data) ? data : Buffer.from(data);
    if (longPath || Buffer.byteLength(name) > 99) parts.push(entry('pax', paxBody({ path: name }), 'x'));
    parts.push(entry(name.slice(0, 99), buf));
  }
  parts.push(Buffer.alloc(1024));
  return zlib.gzipSync(Buffer.concat(parts));
}

// にせの GitHub（api と codeload）
async function fakeGitHub(state) {
  const srv = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    if (u.pathname === `/repos/${SOURCE.owner}/${SOURCE.repo}/commits`) {
      if (state.down) { res.writeHead(503); res.end(); return; }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify([{ sha: state.sha, commit: { committer: { date: state.date || '2026-09-26T09:00:00Z' } } }]));
      return;
    }
    if (u.pathname === `/${SOURCE.owner}/${SOURCE.repo}/tar.gz/${state.sha}`) {
      state.downloads = (state.downloads || 0) + 1;
      res.writeHead(200, { 'Content-Type': 'application/gzip' });
      if (state.stall) { res.write(state.tar.subarray(0, state.tar.length >> 1)); return; } // 半分で とまる
      res.end(state.tar);
      return;
    }
    res.writeHead(404);
    res.end();
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  return { srv, base, close: () => new Promise((r) => srv.close(r)) };
}

// 第89回: 作った 一時の フォルダー（kizuna-up-*）は テストの あとで 消す（のこると ディスクが いっぱいに なる）
const tmpHomes = [];
after(() => {
  for (const home of tmpHomes) {
    try { fs.rmSync(home, { recursive: true, force: true, maxRetries: 3 }); } catch { /* 消せなくても テストは 落とさない */ }
  }
});

function tmpApp(files) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'kizuna-up-'));
  tmpHomes.push(home);
  const root = path.join(home, 'Downloads', '-DB-claude-elegant-bell-al2f1w', 'family-rpg');
  for (const [rel, data] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    fs.writeFileSync(path.join(root, rel), data);
  }
  const dataDir = path.join(home, 'kizuna-save');
  fs.mkdirSync(dataDir, { recursive: true });
  return { home, root, dataDir };
}

test('自動更新: .command・.sh は 実行できる ように する（ほかは そのまま）', { skip: process.platform === 'win32' }, () => {
  const { root } = tmpApp({ 'funnel-on.command': '#!/bin/sh\n', 'start.sh': '#!/bin/sh\n', 'funnel-on.bat': '@echo off\n', 'public/x.sh': 'x' });
  for (const f of ['funnel-on.command', 'start.sh', 'funnel-on.bat', 'public/x.sh']) fs.chmodSync(path.join(root, f), 0o644);
  markExecutables(root);
  const mode = (f) => fs.statSync(path.join(root, f)).mode & 0o777;
  assert.equal(mode('funnel-on.command'), 0o755);
  assert.equal(mode('start.sh'), 0o755);
  assert.equal(mode('funnel-on.bat'), 0o644);
  assert.equal(mode('public/x.sh'), 0o644, 'アプリの 一番上の フォルダだけ');
});

test('自動更新: GitHub の tar.gz を 読める（長い 名前も）', () => {
  const long = 'family-rpg/public/js/shared/data/とても長いなまえのファイル-'.padEnd(120, 'a') + '.js';
  const gz = makeTarGz('abc123', { 'family-rpg/server/index.js': 'x', [long]: 'long' }, { longPath: true });
  const tar = readTar(zlib.gunzipSync(gz));
  assert.equal(tar.global.comment, 'abc123');
  assert.ok(tar.files.some((f) => f.path.endsWith('.js') && f.data.toString() === 'long' && f.path.includes('とても長い')));
});

test('自動更新: 新しい 版を 入れる。セーブ・起動用ファイルは さわらない。2回めは なにも しない', async () => {
  const { root, dataDir } = tmpApp({
    'server/index.js': 'old-index', 'public/index.html': 'old-html', 'public/old-only.js': 'stays',
    'start.bat': 'OLD START', 'data/save.json': '{"characters":{}}',
  });
  fs.writeFileSync(path.join(dataDir, 'save.json'), 'SAVE');
  const state = { sha: 'sha-new-1', tar: makeTarGz('sha-new-1', {
    'family-rpg/server/index.js': 'new-index', 'family-rpg/public/index.html': 'new-html', 'family-rpg/public/js/new.js': 'new',
    'family-rpg/start.bat': 'NEW START', 'family-rpg/data/save.json': 'BAD', '.claude/x.md': 'other',
    'family-rpg/funnel-on.command': '#!/bin/sh\n',
  }) };
  const gh = await fakeGitHub(state);
  try {
    const logs = [];
    const r = await checkAndUpdate({ root, dataDir, api: gh.base, codeload: gh.base, log: (t) => logs.push(t) });
    assert.equal(r.status, 'updated');
    assert.equal(fs.readFileSync(path.join(root, 'server/index.js'), 'utf8'), 'new-index');
    assert.equal(fs.readFileSync(path.join(root, 'public/js/new.js'), 'utf8'), 'new');
    assert.equal(fs.readFileSync(path.join(root, 'public/old-only.js'), 'utf8'), 'stays');
    assert.equal(fs.readFileSync(path.join(root, 'start.bat'), 'utf8'), 'OLD START', '動いている start.bat は かえない');
    assert.equal(fs.readFileSync(path.join(root, 'data/save.json'), 'utf8'), '{"characters":{}}', 'data は さわらない');
    assert.equal(fs.readFileSync(path.join(dataDir, 'save.json'), 'utf8'), 'SAVE', 'セーブは そのまま');
    const bk = fs.readdirSync(path.join(dataDir, 'backups')).filter((f) => f.startsWith('save-before-update-'));
    assert.equal(bk.length, 1, '入れる 前の セーブを とっておく');
    assert.equal(fs.readFileSync(path.join(dataDir, 'backups', bk[0]), 'utf8'), 'SAVE');
    assert.ok(!fs.existsSync(path.join(dataDir, 'app-updating.json')) && !fs.existsSync(path.join(dataDir, 'app-staging')));
    assert.ok(!fs.existsSync(path.join(root, '.claude')), 'ゲーム いがいの ファイルは 入れない');
    assert.equal(readVersion(root).sha, 'sha-new-1');
    assert.equal(fs.readFileSync(path.join(dataDir, 'app-previous', 'server/index.js'), 'utf8'), 'old-index', '前の 版を とっておく');
    assert.ok(logs.some((t) => t.includes('新しい版にしました')));
    if (process.platform !== 'win32') assert.equal(fs.statSync(path.join(root, 'funnel-on.command')).mode & 0o111, 0o111, 'Mac で ダブルクリック できる');
    // 2回め
    const r2 = await checkAndUpdate({ root, dataDir, api: gh.base, codeload: gh.base });
    assert.equal(r2.status, 'latest');
    assert.equal(state.downloads, 1);
    // 前の 版に もどす
    assert.equal(rollback({ root, dataDir }), true);
    assert.equal(fs.readFileSync(path.join(root, 'server/index.js'), 'utf8'), 'old-index');
    assert.equal(readVersion(root), null);
  } finally {
    await gh.close();
  }
});

test('自動更新: インターネットに つながらない・こわれた ファイル・git の フォルダでは なにも かえない', async () => {
  const { root, dataDir } = tmpApp({ 'server/index.js': 'old', 'public/index.html': 'old' });
  const state = { sha: 's2', down: true, tar: makeTarGz('s2', { 'family-rpg/public/index.html': 'x' }) };
  const gh = await fakeGitHub(state);
  try {
    assert.equal((await checkAndUpdate({ root, dataDir, api: gh.base, codeload: gh.base })).status, 'offline');
    state.down = false;
    const r = await checkAndUpdate({ root, dataDir, api: gh.base, codeload: gh.base });
    assert.equal(r.status, 'error', 'server/index.js が ない ファイルは つかわない');
    assert.equal(fs.readFileSync(path.join(root, 'server/index.js'), 'utf8'), 'old');
    // sha が ちがう（とちゅうで すりかわった）
    state.tar = makeTarGz('other', { 'family-rpg/server/index.js': 'x', 'family-rpg/public/index.html': 'x' });
    assert.equal((await checkAndUpdate({ root, dataDir, api: gh.base, codeload: gh.base })).status, 'error');
    assert.equal(fs.readFileSync(path.join(root, 'server/index.js'), 'utf8'), 'old');
    // config で とめる
    assert.equal((await checkAndUpdate({ root, dataDir, api: gh.base, codeload: gh.base, enabled: false })).status, 'skip');
  } finally {
    await gh.close();
  }
  // この リポジトリ（git）では 自動更新しない
  const git = await checkAndUpdate({ root: APP, dataDir: os.tmpdir(), api: 'http://127.0.0.1:9' });
  assert.equal(git.status, 'skip');
  assert.equal(git.reason, 'git');
});

test('自動更新: ダウンロードが 途中で 止まる・切れた 時は、待ちつづけずに 今の 版の まま', { timeout: 30000 }, async () => {
  const { root, dataDir } = tmpApp({ 'server/index.js': 'old', 'public/index.html': 'old' });
  const files = { 'family-rpg/server/index.js': 'new', 'family-rpg/public/index.html': 'new', 'family-rpg/public/big.bin': randomBytes(200000) };
  const state = { sha: 's3', tar: makeTarGz('s3', files), stall: true };
  const gh = await fakeGitHub(state);
  try {
    const t = Date.now();
    const r = await checkAndUpdate({ root, dataDir, api: gh.base, codeload: gh.base, stallMs: 400 });
    assert.equal(r.status, 'error');
    assert.ok(Date.now() - t < 10000, '何も とどかなければ あきらめる');
    state.stall = false;
    state.tar = makeTarGz('s3', files).subarray(0, 60000); // うしろが ない
    assert.equal((await checkAndUpdate({ root, dataDir, api: gh.base, codeload: gh.base })).status, 'error');
    assert.equal(fs.readFileSync(path.join(root, 'server/index.js'), 'utf8'), 'old');
    assert.equal(fs.readFileSync(path.join(root, 'public/index.html'), 'utf8'), 'old');
    assert.ok(!fs.existsSync(path.join(dataDir, 'app-updating.json')));
  } finally {
    gh.srv.closeAllConnections?.();
    await gh.close();
  }
});

test('自動更新: 上書きの 途中で 電源が 切れても、次の 起動で 入れなおす（インターネットが なければ 前の 版）', async () => {
  const { root, dataDir } = tmpApp({ 'server/index.js': 'v2', 'server/b.js': '', 'public/index.html': 'v1' }); // 半分だけ 新しい
  const prev = path.join(dataDir, 'app-previous');
  const setPrev = () => {
    for (const [f, d] of Object.entries({ 'server/index.js': 'v1', 'server/b.js': 'v1', 'public/index.html': 'v1', 'version.json': '{"sha":"one"}' })) {
      fs.mkdirSync(path.dirname(path.join(prev, f)), { recursive: true });
      fs.writeFileSync(path.join(prev, f), d);
    }
  };
  setPrev();
  const mark = path.join(dataDir, 'app-updating.json');
  const state = { sha: 'two', tar: makeTarGz('two', { 'family-rpg/server/index.js': 'v2', 'family-rpg/server/b.js': 'v2', 'family-rpg/public/index.html': 'v2' }) };
  const gh = await fakeGitHub(state);
  const opts = { root, dataDir, api: gh.base, codeload: gh.base };
  const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
  try {
    assert.equal(await healInterrupted(opts), null, 'しるしが なければ 何も しない');
    fs.writeFileSync(mark, '{}');
    assert.equal(await healInterrupted(opts), 'updated');
    assert.deepEqual([read('server/index.js'), read('server/b.js'), read('public/index.html')], ['v2', 'v2', 'v2']);
    assert.equal(fs.readFileSync(path.join(prev, 'server/b.js'), 'utf8'), 'v1', 'まざった アプリを「前の 版」に しない');
    assert.ok(!fs.existsSync(mark));
    // 同じ 版でも、こわれた ファイルは なおる
    fs.writeFileSync(path.join(root, 'server/b.js'), Buffer.alloc(9));
    assert.equal(await repairApp(opts), 'updated');
    assert.equal(read('server/b.js'), 'v2');
    // インターネットが ない
    state.down = true;
    fs.writeFileSync(path.join(root, 'server/b.js'), '');
    fs.writeFileSync(path.join(prev, 'public/index.html'), Buffer.alloc(9)); // 控えの 1つが ゼロだらけ → それでは 上書きしない
    fs.writeFileSync(mark, '{}');
    assert.equal(await healInterrupted(opts), 'previous');
    assert.deepEqual([read('server/index.js'), read('server/b.js'), read('public/index.html')], ['v1', 'v1', 'v2']);
    assert.equal(readVersion(root).sha, 'one');
    assert.equal(await repairApp({ ...opts, enabled: false }), null, '自動更新を 止めて いる 人の アプリは さわらない');
  } finally {
    await gh.close();
  }
});

test('自動更新: 見はり役と 助け（rescue）は、ゲームの ファイルを 1つも 読まない（こわれて いても 動く ように）', () => {
  const seen = new Set();
  const walk = (f) => {
    if (seen.has(f)) return;
    seen.add(f);
    for (const m of fs.readFileSync(f, 'utf8').matchAll(/^import .*? from '(\.[^']+)'/gm)) walk(path.resolve(path.dirname(f), m[1]));
  };
  walk(path.join(APP, 'server/index.js'));
  walk(path.join(APP, 'server/rescue.js'));
  assert.ok(seen.size > 5);
  assert.deepEqual([...seen].filter((f) => !f.startsWith(path.join(APP, 'server') + path.sep)), []);
});

// 本物の アプリを コピーして、起動 → 更新 → 新しい 版で 起動（こわれていたら 前の 版で 起動）
function copyApp(dest) {
  for (const d of ['server', 'public']) fs.cpSync(path.join(APP, d), path.join(dest, d), { recursive: true });
  fs.copyFileSync(path.join(APP, 'package.json'), path.join(dest, 'package.json'));
}
function appTar(sha, root, patch) {
  const files = {};
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else files[`family-rpg/${path.relative(root, p).split(path.sep).join('/')}`] = fs.readFileSync(p);
    }
  };
  walk(root);
  Object.assign(files, patch);
  return makeTarGz(sha, files);
}
async function launch(root, home, gh, port) {
  const env = { ...process.env, HOME: home, USERPROFILE: home, PORT: String(port), HOST: '127.0.0.1', KIZUNA_UPDATE_API: gh.base, KIZUNA_UPDATE_CODELOAD: gh.base };
  delete env.DATA_DIR;
  delete env.KIZUNA_NO_UPDATE;
  const proc = spawn(process.execPath, [path.join(root, 'server', 'index.js')], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '';
  proc.stdout.on('data', (d) => { out += String(d); });
  proc.stderr.on('data', (d) => { out += String(d); });
  // 機械が 混んで いる 時は 起動に 15びょう いじょう かかる（第139回）。起動したら すぐ 先へ 進む
  for (let i = 0; i < 600 && !out.includes('終わるときは'); i++) await new Promise((r) => setTimeout(r, 100));
  proc.kill('SIGINT');
  await new Promise((r) => proc.on('exit', r));
  return out;
}

test('自動更新: 起動すると 新しい 版に なって そのまま 動く。こわれた 版なら 前の 版に もどして 動く。ファイルが こわれたら 入れなおす', { timeout: 300000 }, async () => {
  const { home, root } = tmpApp({});
  copyApp(root);
  const state = { sha: 'good-1', tar: appTar('good-1', root, { 'family-rpg/public/NEW.txt': 'new version' }) };
  const gh = await fakeGitHub(state);
  try {
    const out = await launch(root, home, gh, await freePort());
    assert.ok(out.includes('新しい版にしました'), out);
    assert.ok(out.includes('終わるときは'), '新しい 版で 起動した');
    assert.ok(fs.existsSync(path.join(root, 'public/NEW.txt')));
    assert.ok(out.includes('アプリの版'), out);
    // こわれた 版（main.js が 動かない）
    state.sha = 'bad-2';
    state.tar = appTar('bad-2', root, { 'family-rpg/server/main.js': 'throw new Error("broken")' });
    const out2 = await launch(root, home, gh, await freePort());
    assert.ok(out2.includes('前の版にもどします'), out2);
    assert.ok(out2.includes('終わるときは'), '前の 版で 起動した');
    assert.ok(!fs.readFileSync(path.join(root, 'server/main.js'), 'utf8').includes('broken'));
    assert.equal(readVersion(root).sha, 'good-1');
    // アプリの ファイルが こわれた（同じ 版の まま ゼロだらけ）→ 自動で 入れなおして 動く
    state.sha = 'good-1';
    state.tar = appTar('good-1', root, {});
    const items = path.join(root, 'public/js/shared/data/items.js');
    fs.writeFileSync(items, Buffer.alloc(5000));
    const out3 = await launch(root, home, gh, await freePort());
    assert.ok(out3.includes('アプリを入れなおします'), out3);
    assert.ok(out3.includes('終わるときは'), out3);
    assert.ok(fs.readFileSync(items, 'utf8').includes('export'));
    // 見はり役の ファイルが こわれた → start.bat が よぶ rescue.js が 入れなおす
    fs.writeFileSync(path.join(root, 'server/index.js'), '');
    fs.writeFileSync(path.join(root, 'server/supervisor.js'), 'こわれた');
    fs.rmSync(path.join(home, 'kizuna-save', 'last-stop.json'), { force: true });
    const env = { ...process.env, HOME: home, USERPROFILE: home, KIZUNA_UPDATE_API: gh.base, KIZUNA_UPDATE_CODELOAD: gh.base };
    delete env.DATA_DIR;
    delete env.KIZUNA_NO_UPDATE;
    const rescued = spawn(process.execPath, [path.join(root, 'server', 'rescue.js')], { env, stdio: 'ignore' });
    assert.equal(await new Promise((r) => rescued.on('exit', r)), 0);
    assert.ok(fs.readFileSync(path.join(root, 'server/index.js'), 'utf8').includes('supervise('));
    assert.ok(!fs.readFileSync(path.join(root, 'server/supervisor.js'), 'utf8').includes('こわれた'));
  } finally {
    await gh.close();
  }
});

// ───── 古い 見はり役（2026-09-27〜10-05 の index.js）から 新しい 版へ ─────
// 家族の PC で 動いている のは 古い index.js。それが 新しい 版を 入れて、新しい index.js を 子どもと して 動かす
function procTable() {
  const out = execFileSync('ps', ['-eo', 'pid=,ppid=,args='], { encoding: 'utf8' });
  return out.split('\n').map((l) => l.trim().match(/^(\d+)\s+(\d+)\s+(.*)$/)).filter(Boolean).map((m) => ({ pid: Number(m[1]), ppid: Number(m[2]), args: m[3] }));
}
function descendants(pid) {
  const t = procTable();
  const out = [];
  const walk = (p) => {
    for (const r of t) {
      if (r.ppid !== p) continue;
      out.push(r);
      walk(r.pid);
    }
  };
  walk(pid);
  return out;
}
function startApp(root, home, gh, port) {
  const env = { ...process.env, HOME: home, USERPROFILE: home, PORT: String(port), HOST: '127.0.0.1', KIZUNA_UPDATE_API: gh.base, KIZUNA_UPDATE_CODELOAD: gh.base };
  delete env.DATA_DIR;
  delete env.KIZUNA_NO_UPDATE;
  delete env.KIZUNA_CHILD;
  const proc = spawn(process.execPath, [path.join(root, 'server', 'index.js')], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '';
  proc.stdout.on('data', (d) => { out += String(d); });
  proc.stderr.on('data', (d) => { out += String(d); });
  const exited = new Promise((r) => proc.on('exit', (code) => r(code)));
  // from 文字 いこうに text が 出るまで まつ
  const waitFor = async (text, from = 0, ms = 20000) => {
    for (let t = 0; t < ms && !out.includes(text, from); t += 100) await new Promise((r) => setTimeout(r, 100));
    assert.ok(out.includes(text, from), `「${text}」が 出ない:\n${out}`);
    return out.indexOf(text, from);
  };
  return { proc, exited, waitFor, out: () => out };
}

test('自動更新: 古い 見張り役からでも 新しい 版で 動き、本体が 止まっても 自動で もう一度 動く', { timeout: 60000, skip: process.platform === 'win32' }, async () => {
  const { home, root } = tmpApp({});
  copyApp(root);
  const newIndex = fs.readFileSync(path.join(root, 'server/index.js'));
  fs.copyFileSync(path.join(APP, 'test/fixtures/index-2026-09-27.js'), path.join(root, 'server/index.js'));
  const state = { sha: 'new-1', tar: appTar('new-1', root, { 'family-rpg/server/index.js': newIndex }) };
  const gh = await fakeGitHub(state);
  const port = await freePort();
  const run = startApp(root, home, gh, port);
  try {
    await run.waitFor('終わるときは');
    assert.ok(run.out().includes('新しい版にしました'), run.out());
    assert.equal(fs.readFileSync(path.join(root, 'server/index.js'), 'utf8'), String(newIndex));
    const main = descendants(run.proc.pid).find((r) => /server[\\/]main\.js/.test(r.args));
    assert.ok(main, 'main.js が 動いている');
    // 本体が 思いがけず 止まった → 見はり役（新しい index.js）が もう一度 動かす
    const at = run.out().length;
    process.kill(main.pid, 'SIGKILL');
    await run.waitFor('自動でもう一度動かします', at);
    await run.waitFor('終わるときは', at);
    const info = await (await fetch(`http://127.0.0.1:${port}/api/info`)).json();
    assert.equal(info.server, true);
    assert.ok(fs.readFileSync(path.join(home, 'kizuna-save', 'error-log.txt'), 'utf8').includes('もう一度動かします'));
  } finally {
    run.proc.kill('SIGINT');
    assert.equal(await run.exited, 0, 'Ctrl + C で 普通に 終わる');
    await gh.close();
  }
  assert.ok(!descendants(run.proc.pid).length);
});

test('自動更新: 古い 見張り役から 入れた 新しい 版が こわれていたら、前の 版に もどして 動く', { timeout: 60000, skip: process.platform === 'win32' }, async () => {
  const { home, root } = tmpApp({});
  copyApp(root);
  const newIndex = fs.readFileSync(path.join(root, 'server/index.js'));
  const oldIndex = fs.readFileSync(path.join(APP, 'test/fixtures/index-2026-09-27.js'), 'utf8');
  fs.writeFileSync(path.join(root, 'server/index.js'), oldIndex);
  const state = { sha: 'bad-1', tar: appTar('bad-1', root, { 'family-rpg/server/index.js': newIndex, 'family-rpg/server/main.js': 'throw new Error("broken")' }) };
  const gh = await fakeGitHub(state);
  const run = startApp(root, home, gh, await freePort());
  try {
    await run.waitFor('前の版にもどします');
    await run.waitFor('終わるときは');
    assert.equal(fs.readFileSync(path.join(root, 'server/index.js'), 'utf8'), oldIndex, '古い index.js に もどった');
    assert.ok(!fs.readFileSync(path.join(root, 'server/main.js'), 'utf8').includes('broken'));
  } finally {
    run.proc.kill('SIGINT');
    await run.exited;
    await gh.close();
  }
});

// ───── 見直し（別の 人の 目）で 見つけた こと ─────
const V = (v) => ({ 'server/index.js': v, 'server/b.js': v, 'public/index.html': v });
const tarOf = (sha) => makeTarGz(sha, Object.fromEntries(Object.entries(V(sha)).map(([f, d]) => [`family-rpg/${f}`, d])));
const leftIn = (dir) => fs.readdirSync(dir).filter((f) => /staging|previous-new|updating/.test(f));

test('自動更新: Windows で「前の 版」の フォルダの 名前を かえられない・消したのに のこる 時も、新しい 版に できる', async () => {
  const gh = await fakeGitHub({ sha: 'two', tar: tarOf('two') });
  const orig = { renameSync: fs.renameSync, rmSync: fs.rmSync };
  try {
    for (const how of ['rename', 'rm']) {
      const { root, dataDir } = tmpApp(V('one'));
      fs.mkdirSync(path.join(dataDir, 'app-previous', 'server'), { recursive: true });
      fs.writeFileSync(path.join(dataDir, 'app-previous', 'server', 'index.js'), 'zero');
      if (how === 'rename') fs.renameSync = (a, b) => { if (/app-previous-new$/.test(a)) throw Object.assign(new Error('EPERM'), { code: 'EPERM' }); return orig.renameSync(a, b); };
      else fs.rmSync = () => {};
      const r = await checkAndUpdate({ root, dataDir, api: gh.base, codeload: gh.base });
      Object.assign(fs, orig);
      assert.equal(r.status, 'updated', `${how}: ${r.reason}`);
      assert.equal(fs.readFileSync(path.join(root, 'server/b.js'), 'utf8'), 'two');
      assert.equal(fs.readFileSync(path.join(dataDir, 'app-previous/server/b.js'), 'utf8'), 'one');
      assert.equal(fs.readFileSync(path.join(dataDir, 'app-previous/server/index.js'), 'utf8'), 'one');
      assert.deepEqual(leftIn(dataDir), []);
    }
  } finally {
    Object.assign(fs, orig);
    await gh.close();
  }
});

test('自動更新: ディスクが いっぱいの 時は、とちゅうの 物を かたづけて 今の 版の まま（セーブの 空きを のこす）', async () => {
  const gh = await fakeGitHub({ sha: 'two', tar: tarOf('two') });
  const orig = { writeFileSync: fs.writeFileSync, copyFileSync: fs.copyFileSync };
  try {
    for (const re of [/app-staging.*index\.html$/, /app-previous-new.*index\.html$/]) {
      const { root, dataDir } = tmpApp(V('one'));
      for (const k of Object.keys(orig)) fs[k] = (...a) => { if (re.test(String(a[k === 'copyFileSync' ? 1 : 0]))) throw Object.assign(new Error('ENOSPC'), { code: 'ENOSPC' }); return orig[k](...a); };
      const r = await checkAndUpdate({ root, dataDir, api: gh.base, codeload: gh.base });
      Object.assign(fs, orig);
      assert.equal(r.status, 'error');
      assert.equal(fs.readFileSync(path.join(root, 'server/b.js'), 'utf8'), 'one');
      assert.deepEqual(leftIn(dataDir), []);
    }
  } finally {
    Object.assign(fs, orig);
    await gh.close();
  }
});

test('自動更新: start.bat を 2回 開いても、入れかえるのは 1つずつ（終わった 後の しるしが のこって いても すすむ）', { timeout: 60000 }, async () => {
  const { root, dataDir } = tmpApp(V('one'));
  const state = { sha: 'two', tar: tarOf('two') };
  const gh = await fakeGitHub(state);
  const lock = path.join(dataDir, 'app-updating.lock');
  const opts = { root, dataDir, api: gh.base, codeload: gh.base };
  const other = spawn(process.execPath, ['-e', 'setTimeout(()=>{},60000)'], { stdio: 'ignore' }); // ほかの 画面
  try {
    fs.writeFileSync(lock, JSON.stringify({ pid: other.pid, at: Date.now() }));
    fs.writeFileSync(path.join(dataDir, 'app-updating.json'), '{}');
    const lines = [];
    let ended = false;
    const run = healInterrupted({ ...opts, log: (t) => lines.push(t) }).then((r) => { ended = true; return r; });
    await new Promise((r) => setTimeout(r, 1500));
    assert.ok(!ended && lines.some((t) => t.includes('ほかの画面')), '入れかえが 終わるまで まつ');
    assert.ok(!state.downloads);
    // ほかの 画面が 入れおわった
    for (const [f, d] of Object.entries(V('two'))) fs.writeFileSync(path.join(root, f), d);
    fs.writeFileSync(path.join(root, 'version.json'), '{"sha":"two"}');
    fs.rmSync(path.join(dataDir, 'app-updating.json'));
    fs.rmSync(lock);
    assert.equal(await run, null);
    assert.equal((await checkAndUpdate(opts)).status, 'latest');
    // 電源が 切れて のこった しるし（相手は もう いない）
    other.kill('SIGKILL');
    await new Promise((r) => other.on('exit', r));
    for (const stale of [JSON.stringify({ pid: other.pid, at: Date.now() }), JSON.stringify({ pid: process.pid, at: Date.now() - 400 * 86400e3 }), '']) {
      fs.writeFileSync(lock, stale);
      fs.writeFileSync(path.join(root, 'version.json'), '{"sha":"one"}');
      assert.equal((await checkAndUpdate(opts)).status, 'updated');
      assert.ok(!fs.existsSync(lock));
    }
  } finally {
    other.kill('SIGKILL');
    await gh.close();
  }
});

test('自動更新: 前の 版の 自動更新が とちゅうで 切れて update.js だけ 古い・こわれて いる 時も、次の 起動で 新しい 版に そろう', { timeout: 60000 }, async () => {
  const { home, root, dataDir } = tmpApp({ 'public/index.html': 'x' });
  fs.cpSync(path.join(APP, 'server'), path.join(root, 'server'), { recursive: true });
  // いまの 家の PC の 版（2026-12-24）に あった 名前だけの update.js
  const OLD = `import fs from 'node:fs'; import path from 'node:path';
export async function checkAndUpdate({ root }) { fs.writeFileSync(path.join(root, 'fixed.txt'), 'x'); return { status: 'updated' }; }
export function rollback() { return false; } export function markExecutables() {} export function readVersion() { return null; }`;
  const env = { ...process.env, HOME: home, USERPROFILE: home };
  delete env.DATA_DIR;
  const run = async (file) => {
    const p = spawn(process.execPath, [path.join(root, 'server', file)], { env, stdio: 'ignore' });
    return new Promise((r) => p.on('exit', r));
  };
  fs.writeFileSync(path.join(root, 'server/main.js'), 'process.send({ t: "ready" }); setTimeout(() => process.exit(0), 50);');
  for (const file of ['index.js', 'rescue.js']) {
    fs.writeFileSync(path.join(root, 'server/update.js'), OLD);
    fs.rmSync(path.join(dataDir, 'last-stop.json'), { force: true });
    assert.equal(await run(file), 0, file);
    assert.ok(fs.existsSync(path.join(root, 'fixed.txt')), file);
    fs.rmSync(path.join(root, 'fixed.txt'));
  }
  // update.js が 半分だけ: とって おいた 前の アプリに もどす
  fs.mkdirSync(path.join(dataDir, 'app-previous', 'server'), { recursive: true });
  for (const f of ['index.js', 'update.js']) fs.writeFileSync(path.join(dataDir, 'app-previous', 'server', f), '// まえの版');
  fs.writeFileSync(path.join(root, 'server/update.js'), OLD.slice(0, 200));
  assert.notEqual(await run('index.js'), 0);
  assert.equal(await run('rescue.js'), 0);
  assert.equal(fs.readFileSync(path.join(root, 'server/update.js'), 'utf8'), '// まえの版');
});
