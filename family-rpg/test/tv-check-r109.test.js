// 第109回: テレビ（古いブラウザ）で「読みこみ中…」から 進まない 時の わけを 見える ように する（docs/plan-r109-tv.md）
//   1. public/check.html … ブラウザで ゲームに いる 物が そろって いるかを 調べる ページ（ES5 だけ）
//   2. public/index.html … 始まらない 時に わけと check.html への リンクを 出す 小さな script（ES5 だけ）
//   3. 公開サイト（tools/build-site.mjs）と 家族サーバー（server/static.js）で check.html が 出る
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { buildSite } from '../tools/build-site.mjs';
import { stampHtml } from '../server/stamp.js';
import { createStatic } from '../server/static.js';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

// <script>…</script>（src の ない もの）の 中みを 取り出す
function inlineScripts(html) {
  const out = [];
  const re = /<script([^>]*)>([\s\S]*?)<\/script>/g;
  let m;
  while ((m = re.exec(html))) if (!/\bsrc=/.test(m[1])) out.push({ attrs: m[1], code: m[2] });
  return out;
}

// JS から 文字列・コメント・正規表現を のぞいた「コードの 部分」だけを 返す
export function codeOnly(src) {
  let out = '';
  let i = 0;
  let prev = '';
  const n = src.length;
  const regexOk = () => !prev || /[(,=:[!&|?{};+\-*%<>~^]$/.test(prev) || /\b(return|typeof|case|in)$/.test(prev);
  while (i < n) {
    const c = src[i];
    if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*') { i += 2; while (i < n && !(src[i] === '*' && src[i + 1] === '/')) i++; i += 2; continue; }
    if (c === "'" || c === '"') {
      i++;
      while (i < n && src[i] !== c) i += src[i] === '\\' ? 2 : 1;
      i++;
      out += '""';
      prev = 'x';
      continue;
    }
    if (c === '`') { out += '`'; i++; prev = 'x'; continue; } // テンプレート文字列は そのまま 残す（見つける ため）
    if (c === '/' && regexOk()) {
      i++;
      let cls = false;
      while (i < n && (cls || src[i] !== '/')) {
        if (src[i] === '\\') { i += 2; continue; }
        if (src[i] === '[') cls = true;
        else if (src[i] === ']') cls = false;
        i++;
      }
      i++;
      while (/[a-z]/.test(src[i] || '')) i++;
      out += '/r/';
      prev = 'x';
      continue;
    }
    if (/[A-Za-z0-9_$]/.test(c)) {
      let w = '';
      while (i < n && /[A-Za-z0-9_$]/.test(src[i])) w += src[i++];
      out += w;
      prev = w;
      continue;
    }
    if (!/\s/.test(c)) prev = c;
    out += c;
    i++;
  }
  return out;
}

// ES5 で ない 書き方（見つかった ものの 名前）
export function nonEs5(src) {
  const code = codeOnly(src);
  const bad = [];
  const rules = [
    ['=>', /=>/], ['let', /\blet\s/], ['const', /\bconst\s/], ['テンプレート文字列', /`/], ['class', /\bclass\s/],
    ['async/await', /\b(async|await)\b/], ['...', /\.\.\./], ['?.', /\?\./], ['??', /\?\?/], ['||= &&=', /(\|\||&&)=/],
    ['import/export', /\b(import|export)\b/], ['for…of', /\bfor\s*\([^)]*\bof\b/], ['**', /\*\*/],
    ['catch {', /catch\s*\{/],
  ];
  for (const [name, re] of rules) if (re.test(code)) bad.push(name);
  return bad;
}

test('第109回 ES5 の 見分け: 文字列・コメント・正規表現の 中は 見ない', () => {
  assert.deepEqual(nonEs5("var a = '=> let const ?. ??'; // => let x\n/* const */ var r = /a?.b/; var t = 'x`y';"), []);
  assert.deepEqual(nonEs5('const a = 1;'), ['const']);
  assert.deepEqual(nonEs5('var f = (x) => x;'), ['=>']);
  assert.deepEqual(nonEs5('var s = `a`;'), ['テンプレート文字列']);
  assert.deepEqual(nonEs5('let a = b?.c ?? 1;'), ['let', '?.', '??']);
  assert.deepEqual(nonEs5('try {} catch { }'), ['catch {']);
});

test('第109回 check.html: ES5 だけで 書いてある・type=module の タグが ない・1つの html に CSS と JS', () => {
  const html = read('public/check.html');
  assert.doesNotMatch(html, /<script[^>]*type=["']?module/i, 'module の タグは 使わない（調べる ための 小さな module は JS で 作る）');
  assert.doesNotMatch(html, /<script[^>]*\bsrc=/i, '外の JS は 読まない');
  assert.doesNotMatch(html, /<link[^>]*stylesheet/i, '外の CSS は 読まない');
  assert.match(html, /<style>/);
  const scripts = inlineScripts(html);
  assert.ok(scripts.length >= 1);
  for (const s of scripts) assert.deepEqual(nonEs5(s.code), [], 'check.html の script');
  // ゲームを 開く リンク（同じ フォルダの index.html）
  assert.match(html, /href="index\.html"[^>]*>ゲームを開く</);
});

test('第109回 check.html: 調べる 物が そろっている（node の 中で 動かす）', () => {
  const html = read('public/check.html');
  const code = inlineScripts(html).map((s) => s.code).join('\n');
  // 小さな にせの ページ
  const el = () => ({ appendChild() {}, setAttribute() {}, getContext: () => ({}), className: '', innerHTML: '', noModule: false, focus() {} });
  const store = new Map();
  const win = {
    navigator: { userAgent: 'x', getGamepads: () => [] },
    localStorage: { setItem: (k, v) => store.set(k, v), getItem: (k) => store.get(k) ?? null, removeItem: (k) => store.delete(k) },
    Promise, fetch: () => {}, WebSocket: function WebSocket() {}, AudioContext: function AudioContext() {},
    setTimeout: () => 0, screen: { width: 1920, height: 1080 }, innerWidth: 1280, innerHeight: 720, location: { href: 'https://x/kizuna/check.html' },
  };
  win.window = win;
  win.document = { createElement: el, head: el(), body: el(), getElementById: el, querySelectorAll: () => [], addEventListener() {}, createTextNode: (t) => t };
  const ctx = vm.createContext(win);
  vm.runInContext(code, ctx);
  const K = win.KzCheck;
  assert.ok(K, 'window.KzCheck');
  const names = K.MUST.map((x) => x[0]).join('|');
  for (const w of ['モジュール', '?.', '??', '||=', '??=', 'import()', 'Array.prototype.at', 'Object.hasOwn', 'String.prototype.replaceAll', 'Promise', 'fetch', 'canvas 2d', 'localStorage']) {
    assert.ok(names.includes(w), w);
  }
  const all = [...K.MUST, ...K.SERVER, ...K.NICE].map((x) => x[0]).join('|');
  for (const w of ['WebSocket', 'indexedDB', 'WebGL', 'Gamepad', 'Web Audio', '#private']) assert.ok(all.includes(w), w);
  // node は 新しい 書き方が 読める（モジュールの しるしは にせの ページでは 立たないので のぞく）
  const must = K.runList(K.MUST);
  const ng = [...must.filter((r) => !r.ok).map((r) => r.name)];
  assert.deepEqual(ng, ['モジュール（type=module）が動く']);
  // まとめの 1行
  const ok = K.summary(must.map((r) => ({ ...r, ok: true })), [{ name: 'WebSocket', ok: true }]);
  assert.equal(ok.ok, true);
  assert.match(ok.text, /このブラウザで遊べるはず/);
  const bad = K.summary(must, [{ name: 'WebSocket', ok: true }]);
  assert.equal(bad.ok, false);
  assert.match(bad.text, /このブラウザでは遊べない（足りない物: モジュール/);
  // ブラウザの 名前
  assert.match(K.guessBrowser('Mozilla/5.0 (Linux; Android 10; BRAVIA 4K VH2) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/87.0.4280.141 Safari/537.36'), /Chrome 系 87・テレビ/);
  assert.match(K.guessBrowser('Opera/9.80 (Linux mips; U; HbbTV/1.1.1 (; Sony; KDL32W650A; PKG3.211EUA; 2013;); ; en) Presto/2.12.362 Version/12.11'), /Opera 系.*テレビ/);
  assert.match(K.guessBrowser('Mozilla/5.0 (Linux armv7l) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/69.0.3497.128 Safari/537.36 OPR/56.0.3051.43 OMI/4.13.0.180.Driver6.32 , _TV_MT5806/099.004.039.006 (Sony, KJ-49X8000H, wireless) CE-HTML/1.0 NETTV/4.6.0.1 SignOn/2.0 SmartTvA/5.0.0 WH1.0 en'), /Opera 系 56（Vewd）・Chrome 系 69・テレビ/);
  assert.equal(K.guessBrowser(''), 'わからない');
});

test('第109回 index.html: 小さな script は ES5・module より 前・nomodule の 案内・20秒・check.html への リンク', () => {
  const html = read('public/index.html');
  const scripts = inlineScripts(html);
  assert.ok(scripts.length >= 2);
  for (const s of scripts) assert.deepEqual(nonEs5(s.code), [], `index.html の script${s.attrs}`);
  const guard = html.indexOf('kizunaBootReport = report');
  const mod = html.indexOf('<script type="module" src="js/main.js"></script>');
  assert.ok(guard > 0 && mod > guard, '見張りの script は module より 前');
  assert.ok(scripts.some((s) => /\bnomodule\b/.test(s.attrs) && /古いため、遊べません/.test(s.code)));
  assert.match(html, /20000/);
  assert.match(html, /href="check\.html"/);
  assert.match(html, /うまく読み込めませんでした/);
  assert.match(html, /addEventListener\('error', onError, true\)/, 'script の 読み込み エラーも ためる（とらえる 向き）');
  assert.match(html, /unhandledrejection/);
  // 始まった しるし（main.js）
  assert.match(read('public/js/main.js'), /getElementById\('boot'\)\?\.remove\(\);\n\s*window\.kizunaStarted = true;/);
  // 家族サーバー・公開サイトの 版入れ（stampHtml）の あとも のこる
  const stamped = stampHtml(html, 'V1', '2026-01-01');
  assert.match(stamped, /kizunaBootReport = report/);
  assert.ok(stamped.indexOf('kizunaBootReport = report') < stamped.indexOf("'js/main.js?v=' + c.v"));
});

test('第109回 index.html: 見張りの script を にせの ページで 動かす（始まれば 何も 出ない・始まらなければ 20秒で わけ）', () => {
  const html = read('public/index.html');
  const code = inlineScripts(html).find((s) => /kizunaBootReport = report/.test(s.code)).code;
  const run = ({ startAt = -1, err = null } = {}) => {
    let clock = 0;
    const timers = [];
    const listeners = {};
    const body = { kids: [], appendChild(x) { this.kids.push(x); x.parentNode = this; }, removeChild(x) { this.kids = this.kids.filter((k) => k !== x); } };
    let boot = { style: {}, textContent: '読み込み中…' };
    const doc = {
      body,
      getElementById: (id) => (id === 'boot' ? boot : null),
      createElement: () => ({ style: {}, setAttribute(k, v) { this[k] = v; }, innerHTML: '' }),
    };
    const DateC = function () { return { getTime: () => clock }; };
    const win = { document: doc, Date: DateC, String, setTimeout: (f, ms) => timers.push({ f, at: clock + ms }), addEventListener: (k, f) => { listeners[k] = f; } };
    win.window = win;
    vm.runInContext(code, vm.createContext(win));
    if (err) listeners.error(err);
    for (let s = 0; s < 40; s++) {
      clock += 1000;
      if (s === startAt) boot = null;
      const due = timers.filter((t) => t.at <= clock);
      for (const t of due) { timers.splice(timers.indexOf(t), 1); t.f(); }
    }
    return { win, body, boot };
  };
  // ふつう: 5秒で 始まる → 何も 出ない
  const a = run({ startAt: 5 });
  assert.equal(a.body.kids.length, 0);
  // 始まらない・script の 読みこみ エラー → 20秒の あとに わけと リンク
  const b = run({ err: { target: { tagName: 'SCRIPT', src: 'https://x.example/kizuna/js/main.js?v=abc' } } });
  assert.equal(b.body.kids.length, 1);
  const box = b.body.kids[0].innerHTML;
  assert.match(box, /うまく読み込めませんでした/);
  assert.match(box, /読み込めないファイル: kizuna\/js\/main\.js（script）/);
  assert.match(box, /href="check\.html"/);
  assert.deepEqual([...b.win.kizunaErrors], ['読み込めないファイル: kizuna/js/main.js（script）']);
  // 古い ブラウザ（nomodule）: すぐに 出す
  const c = run({ startAt: 99 });
  c.win.kizunaBootReport('このブラウザは古いため、遊べません', true);
  assert.match(c.body.kids[0].innerHTML, /このブラウザは古いため、遊べません/);
});

test('第109回 公開サイト（build-site）の 出力に check.html が ある（中みは そのまま）', () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'kz-r109-site-'));
  try {
    buildSite(out, 'r109test', '2026-12-02T00:00:00Z');
    assert.ok(fs.existsSync(path.join(out, 'check.html')));
    assert.equal(fs.readFileSync(path.join(out, 'check.html'), 'utf8'), read('public/check.html'));
    // index.html にも 見はりの script が のこる
    assert.match(fs.readFileSync(path.join(out, 'index.html'), 'utf8'), /kizunaBootReport = report/);
  } finally {
    fs.rmSync(out, { recursive: true, force: true });
  }
});

test('第109回 家族サーバーの ファイルの 出し方で check.html が 出る（合言葉 なし）', async () => {
  const st = createStatic({ root: path.join(ROOT, 'public'), sha: 'r109', date: '' });
  const file = path.join(ROOT, 'public', 'check.html');
  const res = { head: null, body: null, writeHead(code, h) { this.code = code; this.head = h; }, end(b) { this.body = b; } };
  st.serve({ method: 'GET', headers: {} }, res, file, fs.statSync(file), '');
  assert.equal(res.code, 200);
  assert.match(res.head['Content-Type'], /text\/html/);
  assert.equal(String(res.body), read('public/check.html'));
});

test('第109回 漢字の きまり: check.html も 調べる 対象に 入っていて、使えない 漢字・スペースが ない', () => {
  assert.ok(gameFiles().some((f) => f.endsWith(path.join('public', 'check.html'))));
  for (const f of ['public/check.html', 'public/index.html']) {
    const bad = checkFile(path.join(ROOT, f)).filter((p) => p.kind !== 'kana');
    assert.deepEqual(bad, [], f);
  }
});
