// 家族サーバーを 新しい 版に する（GitHub から。起動の たびに しらべる）
//
// ・GitHub の ブランチの いちばん 新しい コミットを しらべて、version.json と くらべる
// ・新しければ tar.gz を ダウンロードして、family-rpg/ の 中みを アプリの フォルダに 上書きする
//   （セーブは ホームの kizuna-save に あるので そのまま。start.bat などの 起動用ファイルは 動いている さいちゅうなので かえない）
// ・上書き まえの アプリは kizuna-save/app-previous に とっておく（新しい 版が すぐ 止まったら もとに もどす）
// ・上書きの とちゅうで 電源が 切れたら、つぎの 起動で 入れなおす（kizuna-save/app-updating.json が しるし。healInterrupted）
// ・インターネットに つながらない・git で とってきた フォルダ・config.json の autoUpdate: false の ときは なにも しない
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { patient, writeSafe, stampOf, dropFile, dropTree, parseObject, pruneBackups } from './datadir.js';

export const SOURCE = {
  owner: 'koyamaryonetsu-arch',
  repo: '-DB',
  branch: 'claude/elegant-bell-al2f1w',
  dir: 'family-rpg',
};
const API = 'https://api.github.com';
const CODELOAD = 'https://codeload.github.com';
const KEEP = new Set(['start.bat', 'start.command', 'start.sh', 'version.json']);
const MARK = 'app-updating.json';
const LOCK = 'app-updating.lock';
const SKIP_TOP = new Set(['data', 'node_modules', '.git']);

export function readVersion(root) {
  try {
    return JSON.parse(fs.readFileSync(path.join(root, 'version.json'), 'utf8'));
  } catch {
    return null;
  }
}

// git で とってきた フォルダ（開発用）なら 自動では 更新しない
export function isGitCheckout(root) {
  let dir = path.resolve(root);
  for (let i = 0; i < 3; i++) {
    if (fs.existsSync(path.join(dir, '.git'))) return true;
    const up = path.dirname(dir);
    if (up === dir) break;
    dir = up;
  }
  return false;
}

// read … 返事の 中みを 読む（読みおわるまで 時間を はかる。前は つながった あとに とぎれると、ずっと 起動が 止まった）
async function fetchWithTimeout(fetchImpl, url, ms, headers, read) {
  const ctrl = new AbortController();
  let timer = null;
  let fail;
  const late = new Promise((_, reject) => { fail = reject; });
  late.catch(() => {});
  // alive(ms) … 少しでも とどいたら はかりなおす
  const alive = (wait = ms) => {
    clearTimeout(timer);
    timer = setTimeout(() => { fail(new Error('時間切れ')); ctrl.abort(); }, wait);
  };
  alive();
  try {
    return await Promise.race([late, (async () => {
      const r = await fetchImpl(url, { signal: ctrl.signal, headers: { 'User-Agent': 'kizuna-family-server', ...headers } });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return read(r, alive);
    })()]);
  } finally {
    clearTimeout(timer);
  }
}
// 少しずつ 読む（とどいて いる 間は 時間切れに しない。stallMs の 間 何も とどかなければ あきらめる。ぜんぶで maxMs まで）
async function readAll(r, alive, stallMs, maxMs = 15 * 60 * 1000) {
  alive(stallMs);
  if (!r.body?.getReader) return Buffer.from(await r.arrayBuffer());
  const until = Date.now() + maxMs;
  const reader = r.body.getReader();
  const parts = [];
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return Buffer.concat(parts);
    if (Date.now() > until) throw new Error('時間切れ');
    alive(stallMs);
    parts.push(Buffer.from(value));
  }
}

// アプリを 入れかえるのは 1度に 1つの サーバーだけ
// （更新が おそい 時に start.bat を もう一度 開くと、2つが 同時に 上書きして、半分ずつの アプリに なって いた）
// ほかが 入れかえて いる 間は おわるまで まつ。もどりち: 手ばなす 関数（まっても だめなら null）
let holding = false;
async function takeTurn(dataDir, log, waitMs = 5 * 60 * 1000) {
  if (holding) return () => {};
  const file = path.join(dataDir, LOCK);
  const until = performance.now() + waitMs;
  // 相手が もう いない（電源が 切れた・画面を とじた）なら ふるい しるし
  const alive = () => {
    let o = null;
    try { o = parseObject(fs.readFileSync(file, 'utf8')); } catch { return false; }
    if (!o) return false;
    if (!(o.at > Date.now() - os.uptime() * 1000) || Math.abs(Date.now() - o.at) > 20 * 60 * 1000) return false;
    try { process.kill(o.pid, 0); } catch (e) { return e?.code === 'EPERM'; }
    return true;
  };
  for (let said = false; ;) {
    try {
      fs.writeFileSync(file, JSON.stringify({ pid: process.pid, at: Date.now() }), { flag: 'wx' });
      holding = true;
      return () => {
        holding = false;
        try { dropFile(file); } catch { /* つぎの 時に ふるい しるしと わかる */ }
      };
    } catch (e) {
      if (e?.code !== 'EEXIST') return () => {}; // しるしを 書けない: 前と 同じに そのまま すすむ
    }
    await new Promise((r) => { setTimeout(r, 300); }); // 書いて いる さいちゅうの しるしを 読まない ように
    if (!alive()) {
      try { dropFile(file); } catch { return () => {}; }
      continue;
    }
    if (performance.now() > until) return null;
    if (!said) log('  ほかの画面で、アプリを新しくしているところです。終わるまで待っています…');
    said = true;
    await new Promise((r) => { setTimeout(r, 700); });
  }
}

// ───── tar（GitHub の tar.gz を 読む。pax の 長い 名前にも たいおう） ─────
function cstr(buf, start, len) {
  const b = buf.subarray(start, start + len);
  const end = b.indexOf(0);
  return b.subarray(0, end < 0 ? b.length : end).toString('utf8');
}

// pax の 記録「<長さ> <キー>=<あたい>\n」（長さは 記録ぜんぶの バイト数）
function parsePax(body) {
  const out = {};
  let off = 0;
  while (off < body.length) {
    const sp = body.indexOf(0x20, off);
    if (sp < 0) break;
    const len = parseInt(body.subarray(off, sp).toString('ascii'), 10);
    if (!len || off + len > body.length) break;
    const rec = body.subarray(sp + 1, off + len).toString('utf8').replace(/\n$/, '');
    const eq = rec.indexOf('=');
    if (eq > 0) out[rec.slice(0, eq)] = rec.slice(eq + 1);
    off += len;
  }
  return out;
}

export function readTar(buf) {
  const files = [];
  let global = {};
  let nextPath = null;
  let off = 0;
  while (off + 512 <= buf.length) {
    const h = buf.subarray(off, off + 512);
    if (h.every((b) => b === 0)) break;
    const size = parseInt(cstr(h, 124, 12).trim() || '0', 8) || 0;
    const type = h[156] ? String.fromCharCode(h[156]) : '0';
    const name = cstr(h, 0, 100);
    const prefix = cstr(h, 345, 155);
    const body = buf.subarray(off + 512, off + 512 + size);
    off += 512 + Math.ceil(size / 512) * 512;
    if (type === 'g') {
      global = { ...global, ...parsePax(body) };
      continue;
    }
    if (type === 'x') {
      nextPath = parsePax(body).path || null;
      continue;
    }
    const full = nextPath || (prefix ? `${prefix}/${name}` : name);
    nextPath = null;
    if (type === '0' || type === '\0') files.push({ path: full, data: Buffer.from(body) });
  }
  return { files, global };
}

// tar の 中の <repo>-<sha>/family-rpg/… だけを とりだす
function appFiles(tar, dir) {
  const out = new Map();
  for (const f of tar.files) {
    const parts = f.path.split('/');
    if (parts.length < 3 || parts[1] !== dir) continue;
    const rel = parts.slice(2).join('/');
    if (!rel || rel.split('/').some((p) => p === '..' || p === '') || path.isAbsolute(rel)) continue;
    if (SKIP_TOP.has(rel.split('/')[0]) || KEEP.has(rel)) continue;
    out.set(rel, f.data);
  }
  return out;
}

const hasBytes = (buf) => buf.some((x) => x !== 0); // 0バイト・ゼロだらけ（書いた すぐあとに 電源が 切れた）で ない
// 1つの ファイルを うつす: 同じ 中みなら さわらない。べつの 名前で 書いて、ディスクに とどいてから 入れかえる
function copyFile(a, b, sync) {
  const data = fs.readFileSync(a);
  let old = null;
  try {
    old = fs.readFileSync(b);
  } catch { /* まだ ない */ }
  if (old && old.equals(data)) return;
  if (old && !hasBytes(data) && hasBytes(old)) return; // こわれた 控えで 上書きしない
  if (!sync) {
    fs.copyFileSync(a, b);
    return;
  }
  const tmp = `${b}.kznew`;
  try {
    const fd = fs.openSync(tmp, 'w');
    try {
      fs.writeFileSync(fd, data);
      fs.fsyncSync(fd);
    } finally {
      fs.closeSync(fd);
    }
    patient(() => fs.renameSync(tmp, b));
  } catch {
    // 入れかえられない（ほかの ソフトが つかんでいる など）: じかに 書く
    fs.copyFileSync(a, b);
    try { dropFile(tmp); } catch { /* のこっても じゃまに ならない */ }
  }
}

function copyTree(from, to, skipTop = SKIP_TOP, sync = false) {
  if (!fs.existsSync(from)) return;
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    if (skipTop.has(e.name) || e.name.startsWith('.update') || e.name.endsWith('.kznew')) continue;
    const a = path.join(from, e.name);
    const b = path.join(to, e.name);
    if (e.isDirectory()) {
      fs.mkdirSync(b, { recursive: true });
      copyTree(a, b, new Set(), sync);
    } else if (e.isFile()) {
      fs.mkdirSync(path.dirname(b), { recursive: true });
      copyFile(a, b, sync);
    }
  }
}

// Mac・Linux で ダブルクリックする ファイル（.command・.sh）を 実行できる ように する
// （tar の 中の 権限は 見ていないので、新しく 入った ファイルは そのままだと 実行できない）
export function markExecutables(root) {
  if (process.platform === 'win32') return;
  let names = [];
  try {
    names = fs.readdirSync(root);
  } catch {
    return;
  }
  for (const name of names) {
    if (!/\.(command|sh)$/.test(name)) continue;
    const p = path.join(root, name);
    try {
      const st = fs.statSync(p);
      if (st.isFile() && (st.mode & 0o111) !== 0o111) fs.chmodSync(p, (st.mode & 0o7777) | 0o755);
    } catch { /* */ }
  }
}

// いまの アプリを とっておく（べつの 名前で 全部 うつしてから 入れかえる。とちゅうで 止まっても 前の 控えは のこる）
function backupApp(root, dataDir) {
  const dest = path.join(dataDir, 'app-previous');
  const tmp = path.join(dataDir, 'app-previous-new');
  dropTree(tmp);
  fs.mkdirSync(tmp, { recursive: true });
  copyTree(root, tmp);
  const v = path.join(root, 'version.json');
  if (fs.existsSync(v)) fs.copyFileSync(v, path.join(tmp, 'version.json'));
  try {
    dropTree(dest);
    patient(() => fs.renameSync(tmp, dest), { tries: 10, ms: 60 });
  } catch {
    // Windows: 中の ファイルを ほかの ソフトが 見て いると、フォルダの 名前は かえられない → 1つずつ うつす
    fs.mkdirSync(dest, { recursive: true });
    copyTree(tmp, dest);
    try { dropTree(tmp); } catch { /* */ }
  }
  return dest;
}

// 更新の まえの セーブを とっておく（backups/save-before-update-…json。新しい 10こ）
function backupSave(dataDir, now) {
  try {
    const src = path.join(dataDir, 'save.json');
    if (!fs.existsSync(src)) return;
    const dir = path.join(dataDir, 'backups');
    fs.mkdirSync(dir, { recursive: true });
    fs.copyFileSync(src, path.join(dir, `save-before-update-${stampOf(now)}.json`));
    pruneBackups(dir, /^save-before-update-/, 10, now);
  } catch { /* 更新は つづける */ }
}

// しるしを 消す（消せなくても、入れかえは できて いる。つぎの 起動で もう一度 入れなおす だけ）
function clearMark(mark) {
  try { dropFile(mark); } catch { /* */ }
}

// 前の 版に もどす（新しい 版が すぐ 止まった とき）
export function rollback({ root, dataDir }) {
  const src = path.join(dataDir, 'app-previous');
  if (!fs.existsSync(path.join(src, 'server', 'index.js'))) return false;
  const mark = path.join(dataDir, MARK);
  try { writeSafe(mark, JSON.stringify({ to: 'previous', at: new Date().toISOString() })); } catch { /* */ }
  copyTree(src, root, new Set(['data', 'node_modules', '.git']), true);
  markExecutables(root);
  const v = path.join(src, 'version.json');
  if (fs.existsSync(v)) fs.copyFileSync(v, path.join(root, 'version.json'));
  else dropFile(path.join(root, 'version.json'));
  clearMark(mark);
  return true;
}

// アプリが こわれている 時: 新しい 版を ダウンロードして 入れなおす。できなければ（インターネットが ない など）前の 版に もどす
// もどりち: 'updated' … 入れなおした / 'previous' … 前の 版に もどした / null … できなかった
export async function repairApp(opts) {
  if (isGitCheckout(opts.root) && !process.env.KIZUNA_UPDATE_API) return null;
  if (opts.enabled === false || process.env.KIZUNA_NO_UPDATE) return null;
  const up = await checkAndUpdate({ ...opts, repair: true });
  if (up.status === 'updated') return 'updated';
  try {
    if (rollback(opts)) {
      opts.log?.('  前の版にもどしました。');
      return 'previous';
    }
  } catch { /* */ }
  return null;
}

// 前の 更新が、上書きの とちゅうで 止まって いた（電源が 切れた など）なら 直す
export async function healInterrupted(opts) {
  const mark = path.join(opts.dataDir, MARK);
  if (!fs.existsSync(mark)) return null;
  const done = await takeTurn(opts.dataDir, opts.log || (() => {}));
  if (!done) return null;
  try {
    return fs.existsSync(mark) ? await healNow(opts, mark) : null; // まって いる 間に ほかの 画面が 入れおわった
  } finally {
    done();
  }
}
async function healNow(opts, mark) {
  opts.log?.('  前の更新が途中で止まっていたので、アプリを入れなおします…（セーブはそのままです）');
  const how = await repairApp(opts);
  if (how) clearMark(mark);
  return how;
}

// もどりち: { status: 'updated' | 'latest' | 'skip' | 'offline' | 'error', sha, date, reason }
export async function checkAndUpdate({
  root, dataDir, log = () => {}, fetchImpl = globalThis.fetch, source = SOURCE,
  api = process.env.KIZUNA_UPDATE_API || API, codeload = process.env.KIZUNA_UPDATE_CODELOAD || CODELOAD,
  enabled = true, now = Date.now(), stallMs = 30000,
  // repair … アプリが こわれている: 同じ 版でも 入れなおす・今の（こわれた）アプリは「前の 版」に しない
  repair = false,
} = {}) {
  if (!enabled || process.env.KIZUNA_NO_UPDATE) return { status: 'skip', reason: 'off' };
  if (!fetchImpl) return { status: 'skip', reason: 'no fetch' };
  if (isGitCheckout(root) && !process.env.KIZUNA_UPDATE_API) {
    log('  （git でとってきたフォルダなので、自動では新しくしません。git pull で新しくしてね）');
    return { status: 'skip', reason: 'git' };
  }
  let latest;
  try {
    const q = `${api}/repos/${source.owner}/${source.repo}/commits?sha=${encodeURIComponent(source.branch)}&per_page=1`;
    const list = await fetchWithTimeout(fetchImpl, q, 6000, { Accept: 'application/vnd.github+json' }, (r) => r.json());
    latest = Array.isArray(list) ? list[0] : null;
    if (!latest?.sha) throw new Error('no commit');
  } catch {
    log('  （新しい版を調べられませんでした。今の版で動かします）');
    return { status: 'offline' };
  }
  const date = latest.commit?.committer?.date || latest.commit?.author?.date || '';
  const isLatest = () => readVersion(root)?.sha === latest.sha && !repair;
  if (isLatest()) return { status: 'latest', sha: latest.sha, date };
  const done = await takeTurn(dataDir, log);
  if (!done) return { status: 'skip', reason: 'busy' };
  const staging = path.join(dataDir, 'app-staging');
  try {
    // まって いる 間に ほかの 画面が 入れた
    if (isLatest()) return { status: 'latest', sha: latest.sha, date };
    const cur = readVersion(root);
    log(repair ? '  ★ アプリをダウンロードして入れなおしています…' : `  ★ 新しい版があります（${date.slice(0, 10) || '日付不明'}）。新しくしています…`);
    const gz = await fetchWithTimeout(fetchImpl, `${codeload}/${source.owner}/${source.repo}/tar.gz/${latest.sha}`, 120000, {}, (r, alive) => readAll(r, alive, stallMs));
    const tar = readTar(zlib.gunzipSync(gz));
    if (tar.global.comment && tar.global.comment !== latest.sha) throw new Error('sha mismatch');
    const files = appFiles(tar, source.dir);
    if (!files.has('server/index.js') || !files.has('public/index.html')) throw new Error('bad archive');
    // いったん べつの 場所に 書いてから、まとめて 上書き
    dropTree(staging);
    for (const [rel, data] of files) {
      const p = path.join(staging, rel);
      fs.mkdirSync(path.dirname(p), { recursive: true });
      fs.writeFileSync(p, data);
    }
    if (!repair) backupApp(root, dataDir);
    backupSave(dataDir, now);
    const mark = path.join(dataDir, MARK);
    writeSafe(mark, JSON.stringify({ to: latest.sha, at: new Date(now).toISOString() }));
    try {
      copyTree(staging, root, new Set(), true);
      markExecutables(root);
    } catch (e) {
      // とちゅうで しっぱいしたら 前の 版に もどす
      rollback({ root, dataDir });
      throw e;
    }
    writeSafe(path.join(root, 'version.json'), JSON.stringify({ sha: latest.sha, date, branch: source.branch, updatedAt: new Date(now).toISOString() }, null, 2));
    clearMark(mark);
    try { dropTree(staging); } catch { /* */ }
    log('  ★ 新しい版にしました！（セーブはそのままです）');
    return { status: 'updated', sha: latest.sha, date, prev: cur?.sha || null };
  } catch (e) {
    log(`  （新しくできませんでした: ${e.message}。今の版で動かします）`);
    // ディスクが いっぱいの 時: とちゅうまで 書いた 物を かたづける（のこすと、セーブを 書く 空きも なくなる）
    for (const d of [staging, path.join(dataDir, 'app-previous-new')]) {
      try { dropTree(d); } catch { /* */ }
    }
    return { status: 'error', reason: e.message };
  } finally {
    done();
  }
}
