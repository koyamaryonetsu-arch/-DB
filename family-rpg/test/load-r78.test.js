// 第78回: はじめの 読みこみを 速く する
// ・家族サーバー: 圧縮（gzip・brotli）・ETag／304・版つきの 読みこみ（?v=）と 1年の キャッシュ
// ・版が ちがう 要求には 今の 中みを 返すが とっておかせない
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import net from 'node:net';
import zlib from 'node:zlib';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { stampImports, stampHtml, stampable } from '../server/stamp.js';
import { createStatic, pickEncoding, fingerprint, IMMUTABLE, buildPack, listPackFiles, slimSource, readNeed, PART_MAX, PART_SENDING } from '../server/static.js';
import { contentHash } from '../server/stamp.js';
import { kizunaBoot } from '../server/boot-loader.js';
import vm from 'node:vm';
import { webcrypto } from 'node:crypto';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function freePort() {
  return new Promise((ok) => {
    const s = net.createServer();
    s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); });
  });
}

// 家族サーバーを 立てる（自動更新は 切る）
async function startServer() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kizuna-r78-'));
  const port = await freePort();
  const proc = spawn(process.execPath, ['server/index.js'], {
    cwd: ROOT,
    env: { ...process.env, DATA_DIR: dir, PORT: String(port), FAMILY_PASSWORD: 'ほしのきずな12', HOST: '127.0.0.1', KIZUNA_NO_UPDATE: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let out = '';
  proc.stdout.on('data', (d) => { out += String(d); });
  proc.stderr.on('data', (d) => { out += String(d); });
  for (let i = 0; i < 150 && !out.includes('動きました'); i++) await new Promise((r) => setTimeout(r, 100));
  assert.ok(out.includes('動きました'), out);
  const stop = () => new Promise((ok) => { proc.once('exit', ok); proc.kill('SIGTERM'); setTimeout(ok, 3000); });
  return { base: `http://127.0.0.1:${port}`, stop, dir };
}

// 生の へんじ（fetch は ちぢめた 中みを 自動で もどすので、http で 見る）
import http from 'node:http';
function raw(url, headers = {}) {
  return new Promise((ok, ng) => {
    http.get(url, { headers }, (res) => {
      const bufs = [];
      res.on('data', (d) => bufs.push(d));
      res.on('end', () => ok({ status: res.statusCode, headers: res.headers, body: Buffer.concat(bufs) }));
    }).on('error', ng);
  });
}
const unzip = (r) => {
  const enc = r.headers['content-encoding'];
  if (enc === 'br') return zlib.brotliDecompressSync(r.body).toString('utf8');
  if (enc === 'gzip') return zlib.gunzipSync(r.body).toString('utf8');
  return r.body.toString('utf8');
};

test('stampImports: from・import()・import \'…\' の 相対パスに ?v= を つける（ほかは さわらない）', () => {
  const src = [
    "import { a } from './a.js';",
    'import b from "../b/c.js";',
    "import './side.js';",
    "const m = await import('./lazy.js');",
    "const n = await import( '../x/y.js' );",
    "import t from '../../vendor/three.min.js';",
    "import z from 'zlib';",
    "const s = 'not ./a.js';",
    "import q from './q.js?v=old';",
  ].join('\n');
  const out = stampImports(src, 'V1');
  assert.match(out, /from '\.\/a\.js\?v=V1'/);
  assert.match(out, /from "\.\.\/b\/c\.js\?v=V1"/);
  assert.match(out, /import '\.\/side\.js\?v=V1'/);
  assert.match(out, /import\('\.\/lazy\.js\?v=V1'\)/);
  assert.match(out, /import\( '\.\.\/x\/y\.js\?v=V1' \)/);
  assert.match(out, /three\.min\.js\?v=V1/);
  assert.match(out, /from 'zlib'/);
  assert.match(out, /'not \.\/a\.js'/);
  assert.match(out, /'\.\/q\.js\?v=old'/, 'もう ついている ものは そのまま');
  // ?v= を とれば もとに もどる（中みは かえない）
  assert.equal(out.replaceAll('?v=V1', ''), src);
  assert.equal(stampable('js/main.js'), true);
  assert.equal(stampable('vendor/three.min.js'), false);
  assert.equal(stampable('sw.js'), false);
  assert.equal(stampable('css/style.css'), false);
  const html = stampHtml(fs.readFileSync(path.join(ROOT, 'public', 'index.html'), 'utf8'), 'V1', '2026-01-01');
  assert.match(html, /'js\/main\.js\?v=' \+ c\.v/);
  assert.match(html, /"v":"V1"/);
  assert.doesNotMatch(html, /<script type="module" src="js\/main\.js">/);
  assert.match(html, /css\/style\.css\?v=V1/);
  assert.match(html, /css\/fonts\.css\?v=V1/);
});

test('client の 中に、文書からの 相対パスで JS を 読む 所が ない（?v= が つかない 読み込みが ない）', () => {
  const files = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (p.endsWith('.js')) files.push(p);
    }
  };
  walk(path.join(ROOT, 'public', 'js'));
  for (const f of files) {
    const src = fs.readFileSync(f, 'utf8');
    // import() は './' か '../' で はじまる 文字だけ（変数・文書からの パスは だめ）
    for (const m of src.matchAll(/\bimport\s*\(\s*([^)]*)\)/g)) {
      assert.match(m[1], /^['"]\.{1,2}\//, `${path.relative(ROOT, f)}: import(${m[1]})`);
    }
    assert.doesNotMatch(src, /fetch\(\s*['"`]js\//, path.relative(ROOT, f));
    // Worker は 自分の ファイルと 同じ 版（?v=）を つけて 読む 時だけ（第136回: 人の 絵を うらで かく hero-worker.js）
    for (const m of src.matchAll(/new (?:Shared)?Worker\((.*)$/gm)) {
      const w = /^new URL\(`(\.{1,2}\/[\w/-]+\.js)\$\{here\.search\}`, here\)/.exec(m[1]);
      assert.ok(w, `${path.relative(ROOT, f)}: ${m[0]}`);
      assert.match(src, /const here = new URL\(import\.meta\.url\);/);
      assert.ok(fs.existsSync(path.join(path.dirname(f), w[1])), w[1]);
    }
  }
});

test('pickEncoding: br → gzip → なし（q=0 は 使わない）', () => {
  assert.equal(pickEncoding('gzip, deflate, br'), 'br');
  assert.equal(pickEncoding('gzip'), 'gzip');
  assert.equal(pickEncoding('br;q=0, gzip'), 'gzip');
  assert.equal(pickEncoding(''), '');
  assert.equal(pickEncoding(undefined), '');
  assert.equal(pickEncoding('identity'), '');
});

test('版: version.json の sha。開発中や ファイルが 変わった 時は ファイルの 様子から 作る（変われば 版も 変わる）', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kizuna-r78v-'));
  fs.mkdirSync(path.join(dir, 'js'));
  fs.writeFileSync(path.join(dir, 'index.html'), '<script type="module" src="js/main.js"></script>');
  fs.writeFileSync(path.join(dir, 'js', 'main.js'), "import './a.js';\n");
  fs.writeFileSync(path.join(dir, 'js', 'a.js'), 'export const a = 1;\n');
  const withSha = createStatic({ root: dir, sha: 'abcdef1234567890abcd' });
  assert.equal(withSha.version(true), 'abcdef123456');
  const dev = createStatic({ root: dir });
  const v1 = dev.version(true);
  assert.match(v1, /^d[0-9a-f]{8}$/);
  assert.equal(fingerprint(dir), fingerprint(dir));
  // ファイルが かわる → 版が かわる（sha が あっても）
  const t = new Date(Date.now() + 5000);
  fs.writeFileSync(path.join(dir, 'js', 'a.js'), 'export const a = 22;\n');
  fs.utimesSync(path.join(dir, 'js', 'a.js'), t, t);
  const v2 = dev.version(true);
  assert.notEqual(v2, v1);
  const s2 = withSha.version(true);
  assert.notEqual(s2, 'abcdef123456');
  assert.ok(s2.startsWith('abcdef'), s2);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('家族サーバー: 圧縮・ETag／304・版つきの キャッシュ・版が ちがう 時', { timeout: 60000 }, async () => {
  const srv = await startServer();
  try {
    const br = { 'Accept-Encoding': 'gzip, deflate, br' };
    // index.html: 毎回 たしかめる・版つきの 読みこみ・ちぢめる
    const idx = await raw(`${srv.base}/`, br);
    assert.equal(idx.status, 200);
    assert.equal(idx.headers['cache-control'], 'no-cache');
    assert.equal(idx.headers['content-encoding'], 'br');
    assert.match(idx.headers.vary, /Accept-Encoding/);
    const html = unzip(idx);
    const v = html.match(/KIZUNA_VERSION = \{"v":"([A-Za-z0-9]+)"/)?.[1];
    assert.ok(v, html);
    assert.match(html, new RegExp(`css/style\\.css\\?v=${v}`));
    // ETag → 304
    const again = await raw(`${srv.base}/`, { ...br, 'If-None-Match': idx.headers.etag });
    assert.equal(again.status, 304);
    assert.equal(again.body.length, 0);
    // ?v= が 今の 版: 1年 とっておける・import にも ?v=
    const main = await raw(`${srv.base}/js/main.js?v=${v}`, { 'Accept-Encoding': 'gzip' });
    assert.equal(main.headers['cache-control'], IMMUTABLE);
    assert.equal(main.headers['content-encoding'], 'gzip');
    const mainSrc = unzip(main);
    assert.match(mainSrc, new RegExp(`from '\\./client/net\\.js\\?v=${v}'`));
    // 中みは もとの ファイル（コメントだけの 行と 字下げを 取った もの。第135回 server/slim.js）に ?v= を つけた だけ
    assert.equal(mainSrc.replaceAll(`?v=${v}`, ''), readPub('js/main.js'));
    // ?v= が ちがう 版（更新の 直後の 古い ページ）: 今の 中みを 返すが とっておかせない
    const old = await raw(`${srv.base}/js/main.js?v=oldversion1`, br);
    assert.equal(old.status, 200);
    assert.equal(old.headers['cache-control'], 'no-cache');
    assert.equal(unzip(old), mainSrc);
    // ?v= なし: 毎回 たしかめる
    const plain = await raw(`${srv.base}/js/main.js`);
    assert.equal(plain.headers['cache-control'], 'no-cache');
    assert.equal(plain.headers['content-encoding'], undefined, 'Accept-Encoding が なければ ちぢめない');
    assert.equal(plain.body.toString('utf8'), mainSrc);
    // CSS も ?v= で 1年
    const css = await raw(`${srv.base}/css/style.css?v=${v}`, br);
    assert.equal(css.headers['cache-control'], IMMUTABLE);
    assert.equal(css.headers['content-encoding'], 'br');
    const css304 = await raw(`${srv.base}/css/style.css?v=${v}`, { ...br, 'If-None-Match': css.headers.etag });
    assert.equal(css304.status, 304);
    // vendor の 中は ?v= を つけない（外の ライブラリ）
    const three = unzip(await raw(`${srv.base}/vendor/three.min.js?v=${v}`, br));
    assert.equal(three, fs.readFileSync(path.join(ROOT, 'public', 'vendor', 'three.min.js'), 'utf8'));
    // 字（woff2）・画像は ちぢめない。字は 30日
    const font = await raw(`${srv.base}/fonts/round/r5-0.woff2`, br);
    assert.equal(font.status, 200);
    assert.equal(font.headers['content-encoding'], undefined);
    assert.match(font.headers['cache-control'], /max-age=2592000/);
    assert.ok(font.headers.etag);
    assert.equal((await raw(`${srv.base}/fonts/round/r5-0.woff2`, { 'If-None-Match': font.headers.etag })).status, 304);
    const png = await raw(`${srv.base}/icons/icon-192.png`, br);
    assert.equal(png.headers['content-encoding'], undefined);
    assert.equal(png.headers['content-type'], 'image/png');
    // 見つからない・こわれた アドレスは 今までどおり
    assert.equal((await raw(`${srv.base}/nai.js`)).status, 404);
    assert.equal((await raw(`${srv.base}/api/info`)).status, 200);
    // パック: 目録と 1本に まとめた もの（ちぢめて 送る・今の 版なら 1年）
    const man = await raw(`${srv.base}/pack-manifest.json?v=${v}`, br);
    assert.equal(man.status, 200);
    assert.equal(man.headers['cache-control'], IMMUTABLE);
    assert.equal(man.headers['content-encoding'], 'br');
    const m = JSON.parse(unzip(man));
    assert.equal(m.v, v);
    assert.equal(m.files['js/main.js'], contentHash(readPub('js/main.js')));
    const pk = await raw(`${srv.base}/pack.json?v=${v}`, br);
    assert.equal(pk.status, 200);
    assert.match(pk.headers['content-encoding'], /^(br|gzip)$/, 'br が まだ なら gzip');
    // 見はり: gzip の 時の 大きさ（br なら もっと 小さい）。第99回（第3部 第2章 第4幕）で 6.03MB に なったので 6MB → 7MB に 上げた（もとの 22.7MB）
    // 第126回 A班: 第4部 第2章 第3幕（風の国）で gzip の 時 7.01MB に なったので 7MB → 8MB に 上げた（br の 時は もっと 小さい）
    // 第155回の あと: 第5部 第1章で gzip の 時 8.02MB に なったので 8MB → 9MB に 上げた。
    //   更新の たびに 全部を 読みなおさない ように、変わった 分だけ 送る（pack-part.json。下の テスト）
    // 家族ダンジョンの テニスで gzip の 時 9.08MB に なったので 9MB → 10MB に 上げた（更新の 時は 変わった 分だけ）
    // 第6部 第1章 第3幕で gzip の 時 10.08MB に なったので 10MB → 11MB に 上げた（同じく、更新の 時は 変わった 分だけ）
    assert.ok(pk.body.length < 11e6, `縮んだ パック ${pk.body.length}`);
    const p = JSON.parse(unzip(pk));
    assert.equal(p.v, v);
    assert.deepEqual(Object.keys(p.files), Object.keys(m.files));
    assert.equal(p.files['js/main.js'][1], readPub('js/main.js'));
    assert.equal((await raw(`${srv.base}/pack.json?v=${v}`, { ...br, 'If-None-Match': pk.headers.etag })).status, 304);
    // 本物の 家族サーバーでも、要る 物だけ もらえる（印が こわれて いれば ことわる）
    const rels = Object.keys(m.files);
    const want = [rels[0], rels[700], rels.at(-1)];
    const mark = loadSw({ fetchImpl: () => null }).t.needMark(rels, want);
    assert.ok(mark.length < 1500, `印の 長さ ${mark.length}`);
    const part = await raw(`${srv.base}/pack-part.json?v=${v}&need=${mark}`, br);
    assert.equal(part.status, 200);
    assert.deepEqual(JSON.parse(unzip(part)).files, Object.fromEntries(want.map((r) => [r, p.files[r]])));
    assert.equal((await raw(`${srv.base}/pack-part.json?v=${v}&need=${mark}A`, br)).status, 400);
    // ちがう 版を たのむ → 今の 版の 目録（とっておかせない）。SW は v が ちがうので 使わない
    const manOld = await raw(`${srv.base}/pack-manifest.json?v=old1`, br);
    assert.equal(manOld.headers['cache-control'], 'no-cache');
    assert.equal(JSON.parse(unzip(manOld)).v, v);
    // ちぢめない 時も 読める
    assert.equal(JSON.parse((await raw(`${srv.base}/pack.json?v=${v}`)).body.toString('utf8')).v, v);
  } finally {
    await srv.stop();
  }
});

// ───────────── 3だんめ: パック ＋ Service Worker の 加速 ─────────────

// にせの Cache Storage
function fakeCaches() {
  const stores = new Map();
  const key = (k) => String(k?.url || k);
  const open = async (name) => {
    if (!stores.has(name)) {
      const m = new Map();
      stores.set(name, {
        m,
        match: async (k) => (m.has(key(k)) ? new Response(m.get(key(k)).body, { headers: m.get(key(k)).headers }) : undefined),
        put: async (k, r) => { m.set(key(k), { body: await r.text(), headers: Object.fromEntries(r.headers) }); },
        keys: async () => [...m.keys()].map((url) => ({ url })),
        delete: async (k) => m.delete(key(k)),
      });
    }
    return stores.get(name);
  };
  return { open, stores };
}

// sw.js を にせの サービスワーカーの 中で 動かす
function loadSw({ origin = 'https://kizuna.example.ts.net', fetchImpl, query = '', caches = fakeCaches(), file = 'public/sw.js', fast = false } = {}) {
  const handlers = {};
  const sandbox = {
    self: {
      location: new URL(`${origin}/sw.js${query}`),
      addEventListener: (ev, fn) => { handlers[ev] = fn; },
      skipWaiting() {},
      clients: { claim: () => Promise.resolve() },
    },
    caches,
    crypto: webcrypto,
    fetch: (r, o) => fetchImpl(r, o),
    AbortController,
    // メモリの 中みを すてる タイマーで テストが 終わらなく ならない ように
    setTimeout: (f, ms) => { const t = setTimeout(f, fast ? ms / 100 : ms); if (!fast) t.unref?.(); return t; },
    clearTimeout, Response, URL, TextEncoder, TextDecoder,
  };
  vm.runInNewContext(`${fs.readFileSync(path.join(ROOT, file), 'utf8')}
;self.__t = { stampImports, sha, packTarget, unstamp, keepVersions, fromPack, prepare, pack, loadBundle, needMark: typeof needMark === 'function' ? needMark : null };`, sandbox);
  return { handlers, caches, t: sandbox.self.__t };
}

// にせの サーバー（public/ から パック・ファイルを 返す。?v= つきの JS は ?v= を つけて 返す）
function fakeServer(root, v, { files = null } = {}) {
  const calls = [];
  const { manifest, pack } = buildPack(root, v);
  for (const [rel, text] of Object.entries(files || {})) {
    manifest.files[rel] = contentHash(Buffer.from(text));
    pack.files[rel] = [manifest.files[rel], text];
  }
  const fetchImpl = async (req) => {
    const url = new URL(req.url || req);
    calls.push(url.pathname + url.search);
    const rel = url.pathname.slice(1);
    if (rel === 'pack-manifest.json') return new Response(JSON.stringify(manifest));
    if (rel === 'pack.json') return new Response(JSON.stringify(pack));
    const text = files?.[rel] ?? slimSource(root, rel);
    return new Response(stampable(rel) ? stampImports(text, url.searchParams.get('v')) : text);
  };
  return { fetchImpl, calls, manifest, pack };
}
const PUB = path.join(ROOT, 'public');
const at = (rel, v) => ({ url: `https://kizuna.example.ts.net/${rel}?v=${v}`, method: 'GET', mode: 'cors' });
const readPub = (rel) => slimSource(PUB, rel); // 送る 中み（第135回。server/slim.js）

test('sw.js の 中の stampImports・ハッシュは 家族サーバー（server/stamp.js）と 同じ', async () => {
  const { t } = loadSw({ fetchImpl: () => Promise.reject(new Error('no')) });
  const files = listPackFiles(PUB).filter((r) => r.endsWith('.js'));
  assert.ok(files.length > 500, String(files.length));
  for (const rel of files) {
    const src = readPub(rel);
    assert.equal(t.stampImports(src, 'abc123'), stampImports(src, 'abc123'), rel);
    assert.equal(t.unstamp(stampImports(src, 'abc123'), 'abc123'), src, rel);
  }
  for (const rel of files.slice(0, 20)) {
    const buf = fs.readFileSync(path.join(PUB, rel));
    assert.equal(await t.sha(buf.toString('utf8')), contentHash(buf), rel);
  }
  assert.ok(!files.includes('sw.js'), 'sw.js は パックに 入れない');
  assert.ok(listPackFiles(PUB).includes('css/style.css'));
  assert.ok(listPackFiles(PUB).includes('css/fonts.css'));
});

test('パック: 目録の ハッシュと 中みが 合う・全部の JS と CSS が 入る', () => {
  const { manifest, pack } = buildPack(PUB, 'v1');
  assert.equal(manifest.v, 'v1');
  assert.equal(pack.v, 'v1');
  const rels = Object.keys(manifest.files);
  assert.deepEqual(rels, listPackFiles(PUB));
  let size = 0;
  for (const rel of rels) {
    const buf = Buffer.from(readPub(rel));
    size += buf.length;
    assert.equal(manifest.files[rel], contentHash(buf), rel);
    assert.equal(pack.files[rel][0], manifest.files[rel]);
    assert.equal(pack.files[rel][1], buf.toString('utf8'), 'パックの 中みは ?v= を つける 前');
  }
  assert.equal(manifest.size, size);
});

test('sw.js: 版つきの 同じ オリジンの JS・CSS だけ あつかう（ナビゲーション・ほかは さわらない）', () => {
  const { t } = loadSw({ fetchImpl: () => Promise.reject(new Error('no')) });
  const req = (url, method = 'GET') => ({ url, method, mode: 'cors' });
  assert.equal(t.packTarget(req('https://kizuna.example.ts.net/js/main.js?v=abc')), 'js/main.js');
  assert.equal(t.packTarget(req('https://kizuna.example.ts.net/css/style.css?v=abc')), 'css/style.css');
  assert.equal(t.packTarget(req('https://kizuna.example.ts.net/js/main.js')), '', '?v= なし');
  assert.equal(t.packTarget(req('https://other.example.com/js/main.js?v=abc')), '', 'ほかの オリジン');
  assert.equal(t.packTarget(req('https://kizuna.example.ts.net/index.html?v=abc')), '');
  assert.equal(t.packTarget(req('https://kizuna.example.ts.net/api/info?v=abc')), '');
  assert.equal(t.packTarget(req('https://kizuna.example.ts.net/sw.js?v=abc')), '');
  assert.equal(t.packTarget(req('https://kizuna.example.ts.net/js/main.js?v=abc', 'POST')), '');
  // ひとりで遊ぶサイト（/-DB/kizuna/ の 下）でも、スコープからの パスで
  const site = loadSw({ origin: 'https://example.github.io', fetchImpl: () => Promise.reject(new Error('no')) });
  void site;
  const kv = (l, v) => JSON.stringify(t.keepVersions(l, v));
  assert.equal(kv([], 'b'), '["b"]');
  assert.equal(kv(['a', 'b'], 'c'), '["b","c"]');
  assert.equal(kv(['a', 'b'], 'b'), '["a","b"]');
});

test('sw.js: 初めは パック 1本 → 2回目は 通信なし → 更新の あとは 変わった ファイルだけ 1つずつ → 古い ものを 掃除', async () => {
  const s1 = fakeServer(PUB, 'v1');
  let cur = s1;
  const fetchImpl = (r) => cur.fetchImpl(r);
  const sw = loadSw({ fetchImpl });
  const prog = [];
  const after = await sw.t.prepare('v1', (d, n) => prog.push([d, n]));
  assert.deepEqual(s1.calls, ['/pack-manifest.json?v=v1', '/pack.json?v=v1']);
  assert.ok(prog.length >= 1 && prog.at(-1)[0] === prog.at(-1)[1], JSON.stringify(prog.slice(-2)));
  // 返事の 前から メモリで 返せる
  const r0 = await sw.t.fromPack(at('js/main.js', 'v1'), 'js/main.js');
  assert.equal(r0.headers.get('X-Kizuna-Pack'), '1');
  await after();
  const filesStore = await sw.caches.open('kizuna-files-v1');
  const metaStore = await sw.caches.open('kizuna-meta-v1');
  const keysOf = async (c) => (await c.keys()).map((k) => k.url.replace(/^.*__kizuna\//, ''));
  assert.deepEqual(await keysOf(filesStore), ['b/v1']);
  assert.ok((await keysOf(metaStore)).includes('m/v1'));
  // しまった 中みから 返す（?v= を つけて）。サーバーが 送る ものと 同じ
  const r = await sw.t.fromPack(at('js/main.js', 'v1'), 'js/main.js');
  assert.equal(await r.text(), stampImports(readPub('js/main.js'), 'v1'));
  assert.match(r.headers.get('Content-Type'), /javascript/);
  const css = await sw.t.fromPack(at('css/style.css', 'v1'), 'css/style.css');
  assert.match(css.headers.get('Content-Type'), /css/);
  assert.equal(await css.text(), readPub('css/style.css'));
  // 2回目（SW が 一度 止まって 動きなおした）: 通信なし・まとめを 1回 読むだけ
  s1.calls.length = 0;
  const sw2 = loadSw({ fetchImpl, caches: sw.caches });
  assert.equal(await sw2.t.prepare('v1', () => {}), null);
  assert.deepEqual(s1.calls, []);
  assert.equal(await (await sw2.t.fromPack(at('js/main.js', 'v1'), 'js/main.js')).text(), stampImports(readPub('js/main.js'), 'v1'));
  // 2回目で prepare を 待たずに 読まれても（返事が おくれた）しまった 中みから
  const sw2b = loadSw({ fetchImpl, caches: sw.caches });
  assert.equal((await sw2b.t.fromPack(at('js/client/net.js', 'v1'), 'js/client/net.js')).headers.get('X-Kizuna-Pack'), '1');
  assert.deepEqual(s1.calls, []);
  // 更新の あと（SW は 動きなおし）: 3つの ファイルだけ かわった
  const changed = {
    'js/main.js': `${readPub('js/main.js')}\n// new\n`,
    'js/client/net.js': `${readPub('js/client/net.js')}\n// new\n`,
    'css/style.css': `${readPub('css/style.css')}\n/* new */\n`,
  };
  cur = fakeServer(PUB, 'v2', { files: changed });
  const sw3 = loadSw({ fetchImpl, caches: sw.caches });
  await (await sw3.t.prepare('v2', () => {}))();
  assert.deepEqual(cur.calls.sort(), ['/css/style.css?v=v2', '/js/client/net.js?v=v2', '/js/main.js?v=v2', '/pack-manifest.json?v=v2'].sort());
  const r2 = await sw3.t.fromPack(at('js/main.js', 'v2'), 'js/main.js');
  assert.equal(await r2.text(), stampImports(changed['js/main.js'], 'v2'));
  // 直前の 版（v1）は のこる
  assert.deepEqual((await keysOf(filesStore)).sort(), ['b/v1', 'b/v2']);
  // さらに 更新（v3）→ v1 は 消える
  cur = fakeServer(PUB, 'v3', { files: { ...changed, 'js/main.js': `${changed['js/main.js']}// v3\n` } });
  await (await sw3.t.prepare('v3', () => {}))();
  assert.deepEqual((await keysOf(filesStore)).sort(), ['b/v2', 'b/v3']);
  assert.ok(!(await keysOf(metaStore)).includes('m/v1'));
  assert.deepEqual(cur.calls.filter((c) => !c.startsWith('/pack-manifest')), ['/js/main.js?v=v3']);
  // 知らない 版は ネットへ
  cur.calls.length = 0;
  await sw3.t.fromPack(at('js/main.js', 'zzz'), 'js/main.js');
  assert.deepEqual(cur.calls, ['/js/main.js?v=zzz']);
});

test('sw.js: ハッシュが 合わない 中みが 1つでも あれば パックを 使わない（全部 ネットから 読む）・版の ちがう 目録は 使わない', async () => {
  const s = fakeServer(PUB, 'v1');
  s.pack.files['js/main.js'][1] += '// こわれた\n';
  const sw = loadSw({ fetchImpl: s.fetchImpl });
  await assert.rejects(sw.t.prepare('v1', () => {}), /pack incomplete/);
  s.calls.length = 0;
  for (const rel of ['js/main.js', 'js/client/net.js']) assert.equal((await sw.t.fromPack(at(rel, 'v1'), rel)).headers.get('X-Kizuna-Pack'), null);
  assert.deepEqual(s.calls, ['/js/main.js?v=v1', '/js/client/net.js?v=v1'], '全部 ネットから（新旧が まざらない）');
  assert.ok(!(await (await sw.caches.open('kizuna-meta-v1')).keys()).some((k) => /\/m\/v1$/.test(k.url)), 'しまわない');
  // サーバーが もう 新しい 版（目録の v が ちがう）→ しっぱい（ページは ふつうに 読む）
  const s2 = fakeServer(PUB, 'v9');
  const sw2 = loadSw({ fetchImpl: s2.fetchImpl });
  await assert.rejects(sw2.t.prepare('v8', () => {}), /manifest version/);
  await assert.rejects(sw2.t.prepare('../x', () => {}), /bad version/);
});

test('sw.js: メッセージ（kz-prepare → ack・progress・done ／ kz-off で 止める ／ しっぱい）', async () => {
  const s = fakeServer(PUB, 'v1');
  const sw = loadSw({ fetchImpl: s.fetchImpl });
  const got = [];
  let waited;
  sw.handlers.message({ data: { t: 'kz-prepare', v: 'v1' }, ports: [{ postMessage: (m) => got.push(m) }], waitUntil: (p) => { waited = p; } });
  await waited;
  assert.equal(got[0].t, 'kz-ack');
  assert.ok(got.some((m) => m.t === 'kz-progress'));
  assert.equal(JSON.stringify(got.at(-1)), '{"t":"kz-done","ok":true}');
  // fetch: 版つきの JS は しまった 中みから
  let resp = null;
  sw.handlers.fetch({ request: at('js/main.js', 'v1'), respondWith: (p) => { resp = p; } });
  assert.equal((await resp).headers.get('X-Kizuna-Pack'), '1');
  // ?nopack: 止める
  const got2 = [];
  sw.handlers.message({ data: { t: 'kz-off' }, ports: [{ postMessage: (m) => got2.push(m) }] });
  assert.deepEqual(got2.map((m) => m.t), ['kz-ack', 'kz-done']);
  resp = null;
  sw.handlers.fetch({ request: at('js/main.js', 'v1'), respondWith: (p) => { resp = p; } });
  assert.equal(resp, null, '止めた あとは さわらない');
  // しっぱい → ok: false（ページは ふつうに 読む）
  const bad = loadSw({ fetchImpl: () => Promise.reject(new TypeError('Load failed')) });
  const got3 = [];
  bad.handlers.message({ data: { t: 'kz-prepare', v: 'v1' }, ports: [{ postMessage: (m) => got3.push(m) }], waitUntil: (p) => { waited = p; } });
  await waited;
  assert.equal(got3.at(-1).t, 'kz-done');
  assert.equal(got3.at(-1).ok, false);
  // ほかの メッセージは むし
  sw.handlers.message({ data: { t: 'other' }, ports: [] });
});

test('sw.js: しまう 場所が たりない（古い iPhone など）→ 次からは パックを 使わない', async () => {
  const s = fakeServer(PUB, 'v1');
  const caches = fakeCaches();
  const files = await caches.open('kizuna-files-v1');
  files.put = async () => { throw new Error('QuotaExceededError'); };
  const sw = loadSw({ fetchImpl: s.fetchImpl, caches });
  const after = await sw.t.prepare('v1', () => {});
  // この 回は メモリから 返せる
  assert.equal((await sw.t.fromPack(at('js/main.js', 'v1'), 'js/main.js')).headers.get('X-Kizuna-Pack'), '1');
  await assert.rejects(after(), /Quota/);
  const sw2 = loadSw({ fetchImpl: s.fetchImpl, caches });
  s.calls.length = 0;
  await assert.rejects(sw2.t.prepare('v1', () => {}), /storage full/);
  assert.deepEqual(s.calls, [], 'パックを 取りに 行かない');
});

test('sw.js: 一人で遊ぶサイト（sw.js?nav=off）では ナビゲーションに さわらない', () => {
  const sw = loadSw({ origin: 'https://example.github.io', query: '?nav=off', fetchImpl: () => Promise.reject(new Error('no')) });
  let resp = null;
  sw.handlers.fetch({ request: { url: 'https://example.github.io/-DB/kizuna/', method: 'GET', mode: 'navigate' }, respondWith: (p) => { resp = p; } });
  assert.equal(resp, null);
});

// 起動の しくみ（index.html に うめこむ）を にせの ページで 動かす
function runBoot({ secure = true, controller = null, search = '', nopackLS = false, cfg = {}, register } = {}) {
  const appended = [];
  const listeners = {};
  const channels = [];
  const box = { textContent: '読み込み中…' };
  const win = {
    isSecureContext: secure,
    MessageChannel: class { constructor() { this.port1 = {}; this.port2 = {}; channels.push(this); } },
    caches: {},
  };
  const sw = {
    controller,
    addEventListener: (ev, fn) => { listeners[ev] = fn; },
    register: register || (() => new Promise(() => {})),
  };
  const sandbox = {
    window: win,
    document: {
      getElementById: (id) => (id === 'boot' ? box : null),
      createElement: () => ({}),
      body: { appendChild: (s) => appended.push(s) },
    },
    navigator: { serviceWorker: secure ? sw : undefined },
    location: { search },
    localStorage: { getItem: (k) => (k === 'kizuna_nopack' && nopackLS ? '1' : null) },
    performance: { now: () => 0 },
    setTimeout, clearTimeout,
  };
  vm.runInNewContext(`(${kizunaBoot})(${JSON.stringify({ v: 'V1', sw: 'sw.js', pack: true, ack: 30, idle: 60, claim: 60, ...cfg })})`, sandbox);
  const reply = (m) => channels.at(-1).port1.onmessage({ data: m });
  return { appended, box, listeners, sw, win, reply, mark: win.__kzBoot };
}
const tick = (ms) => new Promise((r) => setTimeout(r, ms));

test('起動の しくみ: http・SW なし → すぐ 普通に 読む。返事が ない → すぐ あきらめる', async () => {
  const a = runBoot({ secure: false });
  assert.equal(a.appended.length, 1);
  assert.equal(a.appended[0].src, 'js/main.js?v=V1');
  assert.equal(a.appended[0].type, 'module');
  // 古い SW（返事しない）
  const posted = [];
  const b = runBoot({ controller: { postMessage: (m) => posted.push(m) } });
  assert.equal(b.appended.length, 0);
  assert.equal(posted[0].t, 'kz-prepare');
  assert.equal(posted[0].v, 'V1');
  await tick(80);
  assert.equal(b.appended.length, 1, 'ack が 来ないので 普通に 読んだ');
  // パックを 使わない 設定
  assert.equal(runBoot({ cfg: { pack: false }, controller: { postMessage() {} } }).appended.length, 1);
});

test('起動の しくみ: 進みぐあいを 出し、できたら 1回だけ 読む・途中で 止まったら あきらめる', async () => {
  const c = runBoot({ controller: { postMessage() {} } });
  c.reply({ t: 'kz-ack' });
  await tick(45);
  assert.equal(c.appended.length, 0, 'ack の あとは 長めに まつ');
  c.reply({ t: 'kz-progress', done: 42, total: 100 });
  assert.equal(c.box.textContent, '読み込み中（42%）');
  c.reply({ t: 'kz-done', ok: true });
  assert.equal(c.appended.length, 1);
  assert.equal(c.mark.how, 'pack');
  c.reply({ t: 'kz-done', ok: true });
  await tick(100);
  assert.equal(c.appended.length, 1, '2回 読まない');
  // とちゅうで 返事が 止まった
  const d = runBoot({ controller: { postMessage() {} } });
  d.reply({ t: 'kz-ack' });
  d.reply({ t: 'kz-progress', done: 1, total: 100 });
  await tick(120);
  assert.equal(d.appended.length, 1);
  // しっぱいの 返事 → すぐ ふつうに
  const e = runBoot({ controller: { postMessage() {} } });
  e.reply({ t: 'kz-done', ok: false });
  assert.equal(e.appended.length, 1);
  assert.equal(e.mark.how, 'fail');
});

test('起動の しくみ: ?nopack・localStorage.kizuna_nopack で 止める。初めての 訪問は 登録して まつ', async () => {
  for (const opt of [{ search: '?nopack' }, { search: '?a=1&nopack' }, { nopackLS: true }]) {
    const posted = [];
    const n = runBoot({ ...opt, controller: { postMessage: (m) => posted.push(m) } });
    assert.equal(posted[0].t, 'kz-off', JSON.stringify(opt));
    n.reply({ t: 'kz-done', ok: true });
    assert.equal(n.appended.length, 1);
  }
  // SW なしで ?nopack → 登録も しないで すぐ
  let reg = 0;
  const q = runBoot({ search: '?nopack', register: () => { reg++; return new Promise(() => {}); } });
  assert.equal(q.appended.length, 1);
  assert.equal(reg, 0);
  // はじめての 訪問: 登録 → 動きだしたら たのむ
  const posted = [];
  const f = runBoot({ register: (url) => { assert.equal(url, 'sw.js'); return new Promise(() => {}); } });
  assert.equal(f.appended.length, 0);
  f.sw.controller = { postMessage: (m) => posted.push(m) };
  f.listeners.controllerchange();
  assert.equal(posted[0].t, 'kz-prepare');
  f.reply({ t: 'kz-done', ok: true });
  assert.equal(f.appended.length, 1);
  // 登録が うまく いかない → すぐ ふつうに
  const g = runBoot({ register: () => Promise.reject(new Error('no')) });
  await tick(5);
  assert.equal(g.appended.length, 1);
  // SW が 動かない まま → 少し まって ふつうに
  const h = runBoot({});
  await tick(100);
  assert.equal(h.appended.length, 1);
  // もう 動いているのに この ページを 見ていない（強い 読みこみ直し）→ すぐ
  const k = runBoot({ register: () => Promise.resolve({ active: {}, installing: null, waiting: null }) });
  await tick(5);
  assert.equal(k.appended.length, 1);
});

// ───────────── 変わった ファイルだけを 1本で（pack-part.json） ─────────────
// 小さな アプリ（120ファイル）を 2つの 版で 作り、本物の server/static.js と sw.js を つなぐ
function partApp(changedCount) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kizuna-part-'));
  const make = (name, mark) => {
    const root = path.join(dir, name);
    fs.mkdirSync(path.join(root, 'js'), { recursive: true });
    fs.writeFileSync(path.join(root, 'index.html'), 'x');
    for (let i = 0; i < 120; i++) fs.writeFileSync(path.join(root, 'js', `f${i}.js`), `import './f${(i + 1) % 120}.js';\nexport const a${i} = '${i < changedCount ? mark : '同じ'}${'あ'.repeat(200)}${i}';\n`);
    return root;
  };
  return { dir, a: make('a', '前'), b: make('b', '後') };
}
// 本物の static.js に つなぐ fetch（tap で こわす。part: false なら 前の 版の サーバー〈pack-part.json を 知らない〉）
async function realServer(root, sha, { part = true, tap = null } = {}) {
  const st = createStatic({ root, sha });
  const calls = [];
  const srv = http.createServer((req, res) => {
    const [p, q = ''] = req.url.split('?');
    if (p === '/pack-part.json' && part) return st.servePart(req, res, q);
    if (p === '/pack.json' || p === '/pack-manifest.json') return st.servePack(req, res, p.slice(1), q);
    const file = path.join(root, p);
    return fs.stat(file, (e, s) => { if (e || !s.isFile()) { res.writeHead(404); res.end(); } else st.serve(req, res, file, s, q); });
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const base = `http://127.0.0.1:${srv.address().port}`;
  const fetchImpl = async (req, opts) => {
    const u = new URL(req.url || req);
    calls.push(u.pathname);
    const go = () => fetch(base + u.pathname + u.search, opts);
    return (tap && await tap(u, go, opts)) || go();
  };
  return { st, base, calls, fetchImpl, v: st.version(), close: () => { srv.closeAllConnections?.(); return new Promise((ok) => srv.close(ok)); } };
}
const relsOf = (root) => listPackFiles(root);
async function allFrom(sw, root, v) {
  for (const rel of relsOf(root)) {
    const r = await sw.t.fromPack(at(rel, v), rel);
    assert.equal(r.headers.get('X-Kizuna-Pack'), '1', rel);
    assert.equal(await r.text(), stampImports(slimSource(root, rel), v), rel);
  }
}

test('変わった 分だけ: 41こ いじょう 変わっても 全部は 読みなおさない・中みは 新しい 版で そろう・その分 小さい', async () => {
  const app = partApp(50);
  const s1 = await realServer(app.a, 'aaaaaaaaaaaa');
  const s2 = await realServer(app.b, 'bbbbbbbbbbbb');
  try {
    let cur = s1;
    const caches = fakeCaches();
    const net = (r, o) => cur.fetchImpl(r, o);
    await (await loadSw({ fetchImpl: net, caches }).t.prepare(s1.v, () => {}))();
    assert.deepEqual(s1.calls, ['/pack-manifest.json', '/pack.json'], 'はじめては 全部');
    cur = s2;
    const sw = loadSw({ fetchImpl: net, caches });
    const prog = [];
    await (await sw.t.prepare(s2.v, (d, n) => prog.push(d / n)))();
    assert.deepEqual(s2.calls, ['/pack-manifest.json', '/pack-part.json']);
    assert.ok(prog.every((x) => x >= 0 && x <= 1) && prog.at(-1) === 1);
    await allFrom(sw, app.b, s2.v);
    // 印と 大きさ
    const all = relsOf(app.b);
    const need = all.filter((r) => slimSource(app.b, r) !== slimSource(app.a, r));
    assert.equal(need.length, 50);
    const mark = sw.t.needMark(all, need);
    assert.deepEqual(readNeed(mark, all), need);
    const got = await raw(`${s2.base}/pack-part.json?v=${s2.v}&need=${mark}`, { 'Accept-Encoding': 'gzip' });
    const p = JSON.parse(unzip(got));
    assert.deepEqual(Object.keys(p.files), need, '変わった 物だけ');
    assert.equal(got.headers['cache-control'], 'no-store');
    assert.equal(Number(got.headers['x-kizuna-size']), Buffer.byteLength(unzip(got)));
    const full = await raw(`${s2.base}/pack.json?v=${s2.v}`, { 'Accept-Encoding': 'gzip' });
    assert.ok(got.body.length < full.body.length * 0.6, `${got.body.length} / ${full.body.length}`);
    // 開きなおし（SW は 動きなおし）: 通信なし
    s2.calls.length = 0;
    const again = loadSw({ fetchImpl: net, caches });
    assert.equal(await again.t.prepare(s2.v, () => {}), null);
    await allFrom(again, app.b, s2.v);
    assert.deepEqual(s2.calls, []);
  } finally {
    await s1.close();
    await s2.close();
    fs.rmSync(app.dir, { recursive: true, force: true });
  }
});

test('変わった 分だけ: 新しい sw.js と 古い サーバー・古い sw.js と 新しい サーバー、どちらでも そろう', async () => {
  const app = partApp(50);
  const s1 = await realServer(app.a, 'aaaaaaaaaaaa');
  const old = await realServer(app.b, 'bbbbbbbbbbbb', { part: false }); // 前の 版に もどった 家族サーバー
  const now = await realServer(app.b, 'bbbbbbbbbbbb');
  try {
    for (const [file, srv, want] of [
      ['public/sw.js', old, ['/pack-manifest.json', '/pack-part.json', '/pack.json']],
      ['test/fixtures/sw-2026-12-24.js', now, ['/pack-manifest.json', '/pack.json']],
    ]) {
      let cur = s1;
      const caches = fakeCaches();
      const net = (r, o) => cur.fetchImpl(r, o);
      await (await loadSw({ fetchImpl: net, caches, file }).t.prepare(s1.v, () => {}))();
      cur = srv;
      srv.calls.length = 0;
      const sw = loadSw({ fetchImpl: net, caches, file });
      await (await sw.t.prepare(srv.v, () => {}))();
      assert.deepEqual(srv.calls, want, file);
      await allFrom(sw, app.b, srv.v);
      // しまった 中みは、もう 片方の sw.js でも 読める（入れかわった 時・もどった 時）
      const other = loadSw({ fetchImpl: net, caches, file: file === 'public/sw.js' ? 'test/fixtures/sw-2026-12-24.js' : 'public/sw.js' });
      srv.calls.length = 0;
      assert.equal(await other.t.prepare(srv.v, () => {}), null);
      await allFrom(other, app.b, srv.v);
      assert.deepEqual(srv.calls, []);
    }
  } finally {
    for (const s of [s1, old, now]) await s.close();
    fs.rmSync(app.dir, { recursive: true, force: true });
  }
});

test('変わった 分だけ: 切れた・返事が ない・中みが ちがう・古い 版の 返事 → 全部の パックで そろう。それも だめなら 1つも 使わない', async () => {
  const app = partApp(50);
  const s1 = await realServer(app.a, 'aaaaaaaaaaaa');
  const edit = (f) => async (go) => { const p = JSON.parse(await (await go()).text()); f(p); return new Response(JSON.stringify(p)); };
  const bad = {
    '半分で 切れた': async (go) => new Response((await (await go()).text()).slice(0, 5000)),
    '読んで いる とちゅうで つなぎが 切れた': async (go) => { const t = await (await go()).text(); return new Response(new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode(t.slice(0, 5000))); setTimeout(() => c.error(new TypeError('network')), 5); } })); },
    '返事が ない': (go, o) => new Promise((ok, ng) => { o.signal.addEventListener('abort', () => ng(new Error('AbortError'))); }),
    '中みが 1文字 ちがう': edit((p) => { p.files['js/f3.js'][1] += ' '; }),
    '名札も 中みも ちがう': edit((p) => { p.files['js/f3.js'] = [contentHash(Buffer.from('alert(1)')), 'alert(1)']; }),
    '1つ 足りない': edit((p) => { delete p.files['js/f3.js']; }),
    'ほかの ファイルの 中み': edit((p) => { p.files['js/f3.js'] = p.files['js/f4.js']; }),
    '中みが 文字で ない': edit((p) => { p.files['js/f3.js'][1] = { a: 1 }; }),
    '古い 版の 返事': edit((p) => { p.v = 'aaaaaaaaaaaa'; }),
    'エラーの ページ': async () => new Response('<html>502</html>', { status: 502 }),
    '200 なのに HTML': async () => new Response('<html>hello</html>'),
  };
  try {
    for (const [name, how] of Object.entries(bad)) {
      for (const both of [false, true]) {
        let prog = 0;
        const said = []; // たのむ 前に ページへ 知らせた 数
        const s2 = await realServer(app.b, 'bbbbbbbbbbbb', { tap: (u, go, o) => (u.pathname === '/pack-part.json' ? (said.push(prog), how(go, o)) : both && u.pathname === '/pack.json' ? new Response('{"v":"bb') : null) });
        let cur = s1;
        const caches = fakeCaches();
        const net = (r, o) => cur.fetchImpl(r, o);
        await (await loadSw({ fetchImpl: net, caches }).t.prepare(s1.v, () => {}))();
        cur = s2;
        const sw = loadSw({ fetchImpl: net, caches, fast: name === '返事が ない' });
        if (!both) {
          await (await sw.t.prepare(s2.v, () => { prog++; }))();
          assert.deepEqual(s2.calls, ['/pack-manifest.json', '/pack-part.json', '/pack.json'], name);
          assert.ok(said[0] > 0, 'たのむ 前に ページへ 知らせる（待ち時間を 数えなおす）');
          await allFrom(sw, app.b, s2.v);
        } else {
          await assert.rejects(sw.t.prepare(s2.v, () => {}), name);
          for (const rel of ['js/f1.js', 'js/f100.js']) {
            const r = await sw.t.fromPack(at(rel, s2.v), rel);
            assert.equal(r.headers.get('X-Kizuna-Pack'), null, `${name}: 今までの 読み方`);
            assert.equal(await r.text(), stampImports(slimSource(app.b, rel), s2.v));
          }
          // 前の 版の まとめは のこる（次に また 変わった 分だけで すむ）
          assert.ok((await (await caches.open('kizuna-files-v1')).keys()).some((k) => k.url.endsWith(`/b/${s1.v}`)));
        }
        await s2.close();
      }
    }
  } finally {
    await s1.close();
    fs.rmSync(app.dir, { recursive: true, force: true });
  }
});

test('変わった 分だけ（サーバー）: こわれた 印・長すぎる 印・ちがう 版は ことわる。一度に たくさん たのまれても 全部の パックは 返せる', async () => {
  const app = partApp(50);
  const s = await realServer(app.b, 'bbbbbbbbbbbb');
  const all = relsOf(app.b);
  const { t } = loadSw({ fetchImpl: s.fetchImpl });
  const good = t.needMark(all, all.slice(3, 60));
  const ask = (need, v = s.v, h = { 'Accept-Encoding': 'gzip, br' }) => raw(`${s.base}/pack-part.json?v=${v}&need=${need}`, h);
  try {
    assert.equal((await ask(good)).status, 200);
    assert.equal((await ask(good)).headers['content-encoding'], 'br');
    assert.equal(JSON.parse(unzip(await ask(good, s.v, {}))).v, s.v, 'ちぢめない 時も');
    for (const [name, need, code] of [
      ['ない', '', 400], ['短い', good.slice(1), 400], ['長い', `${good}A`, 400], ['とても 長い', 'A'.repeat(9000), 400],
      ['知らない 文字', `*${good.slice(1)}`, 400], ['道の 名前', '..%2F..%2Fserver%2Fmain.js', 400], ['日本語', encodeURIComponent('あ'.repeat(good.length)), 400],
      ['1つも ない', 'A'.repeat(good.length), 400], ['ほとんど 全部', t.needMark(all, all.slice(0, Math.floor(all.length * PART_MAX) + 1)), 413],
    ]) assert.equal((await ask(need)).status, code, name);
    assert.equal((await ask(good, 'aaaaaaaaaaaa')).status, 409);
    assert.equal(readNeed('__', Array(11).fill('x')), null, '目録の 外を さす 印');
    // いちどに 30とおり: 200 か 503 だけ・そのあと ふつうに もどる・覚えて おくのは 4つまで
    const many = await Promise.all(Array.from({ length: 30 }, (_, i) => ask(t.needMark(all, all.slice(i, i + 45)))));
    assert.ok(many.every((r) => r.status === 200 || r.status === 503) && many.some((r) => r.status === 200), many.map((r) => r.status).join());
    assert.equal((await raw(`${s.base}/pack.json?v=${s.v}`, { 'Accept-Encoding': 'gzip' })).status, 200);
    assert.equal((await ask(t.needMark(all, all.slice(0, 41)))).status, 200);
    assert.ok(s.st.packFor(s.v).parts.size <= 4);
  } finally {
    await s.close();
    fs.rmSync(app.dir, { recursive: true, force: true });
  }
});

test('変わった 分だけ（サーバー）: 受けとらない 相手が 多くても、送りかけの 返事を ためすぎない。切れたら また 送れる', async () => {
  const app = partApp(50);
  // ソケットに たまりきらない 大きさに する（1つ 2MB くらい）
  for (let i = 0; i < 50; i++) fs.writeFileSync(path.join(app.b, 'js', `f${i}.js`), `export const a${i} = '${String(i).repeat(200000)}';\n`);
  const s = await realServer(app.b, 'bbbbbbbbbbbb');
  const all = relsOf(app.b);
  const { t } = loadSw({ fetchImpl: s.fetchImpl });
  const big = all.filter((r) => /f\d\.js$|f[1-4]\d\.js$/.test(r));
  const url = (i) => `/pack-part.json?v=${s.v}&need=${t.needMark(all, [...big, all.at(-1 - i)].filter((r, k, a) => a.indexOf(r) === k))}`;
  const port = Number(new URL(s.base).port);
  const socks = [];
  try {
    for (let i = 0; i < PART_SENDING; i++) {
      await new Promise((ok, ng) => {
        const c = net.connect(port, '127.0.0.1');
        c.on('error', ng);
        c.once('data', () => { c.pause(); ok(); }); // 頭だけ 受けとって 止まる
        c.write(`GET ${url(i)} HTTP/1.1\r\nHost: x\r\n\r\n`);
        socks.push(c);
      });
    }
    assert.equal((await raw(s.base + url(20), { 'Accept-Encoding': 'br' })).status, 503, 'いっぱい → スマホは 全部の パックへ');
    assert.equal((await raw(`${s.base}/pack.json?v=${s.v}`, { 'Accept-Encoding': 'gzip' })).status, 200);
    for (const c of socks) c.destroy();
    let st = 0;
    for (let i = 0; i < 50 && st !== 200; i++) { await new Promise((r) => setTimeout(r, 50)); st = (await raw(s.base + url(20), { 'Accept-Encoding': 'br' })).status; }
    assert.equal(st, 200, '切れたら また 送れる');
    // ふつうに 受けとった 分は 数に のこらない（同じ つなぎを 使いつづけても）
    const agent = new http.Agent({ keepAlive: true, maxSockets: 1 });
    for (let i = 0; i < PART_SENDING * 2; i++) {
      const code = await new Promise((ok, ng) => http.get(s.base + url(i % 3), { agent, headers: { 'Accept-Encoding': 'br' } }, (r) => { r.resume(); r.on('end', () => ok(r.statusCode)); }).on('error', ng));
      assert.equal(code, 200);
    }
    agent.destroy();
  } finally {
    for (const c of socks) c.destroy();
    await s.close();
    fs.rmSync(app.dir, { recursive: true, force: true });
  }
});

test('変わった 分だけ: 用意に 1分 いじょう かかっても、メモリの 中みを とちゅうで すてない', async () => {
  const app = partApp(50);
  const s1 = await realServer(app.a, 'aaaaaaaaaaaa');
  // fast: 1分 → 0.6秒。目録から 1本が とどくまで 0.9秒
  const s2 = await realServer(app.b, 'bbbbbbbbbbbb', { tap: async (u, go) => {
    if (u.pathname !== '/pack-part.json') return null;
    const t = await (await go()).text();
    return new Response(new ReadableStream({ async start(c) { for (let i = 0; i < 30; i++) { c.enqueue(new TextEncoder().encode(i < 29 ? t[i] : t.slice(29))); await new Promise((r) => setTimeout(r, 30)); } c.close(); } }));
  } });
  try {
    let cur = s1;
    const caches = fakeCaches();
    const net = (r, o) => cur.fetchImpl(r, o);
    await (await loadSw({ fetchImpl: net, caches }).t.prepare(s1.v, () => {}))();
    cur = s2;
    const sw = loadSw({ fetchImpl: net, caches, fast: true });
    await (await sw.t.prepare(s2.v, () => {}))();
    assert.deepEqual(s2.calls, ['/pack-manifest.json', '/pack-part.json']);
  } finally {
    await s1.close();
    await s2.close();
    fs.rmSync(app.dir, { recursive: true, force: true });
  }
});
