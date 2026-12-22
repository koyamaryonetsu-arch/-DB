// 第135回 F2: はじめての 読みこみを 軽く する（server/slim.js … コメントだけの 行と 字下げを 取って 送る）
//   ・取る 前と 後で、全部の モジュールが 読めて 同じ 物を 出す（文字列・関数の 中みも）
//   ・ことばの ならび（文字列・テンプレート・正規表現の 中みも）が まったく 同じ
//   ・家族サーバーと ひとりで遊ぶサイト（tools/build-site.mjs）の 両方に 効く
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { slim, slimJs, slimCss, slimmable } from '../server/slim.js';
import { createStatic, buildPack, listPackFiles } from '../server/static.js';
import { stampImports, stampable, contentHash } from '../server/stamp.js';
import { buildSite } from '../tools/build-site.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUB = path.join(ROOT, 'public');
const FILES = listPackFiles(PUB);
const read = (rel) => fs.readFileSync(path.join(PUB, rel), 'utf8');
const run = (args) => new Promise((ok, ng) => execFile(process.execPath, args, { maxBuffer: 1 << 28 }, (e, out, err) => (e ? ng(new Error(`${e.message}\n${err}`)) : ok(out))));

test('第135回 slimJs: コメントだけの 行と 字下げを 取る。行の 数・文字列・テンプレート・正規表現の 中みは そのまま', () => {
  const src = [
    '// はじめの コメント',
    '  /* 2行の',
    '     コメント */',
    'const a = 1; // 行の とちゅうは そのまま',
    '\tconst t = `',
    '    // テンプレートの 中（文・シェーダー）',
    '    /* これも */ ${a + (() => {',
    '      // 式の 中の コメント',
    '      return `  // 入れこ ${a}',
    '      そのまま`;',
    '    })()}',
    '  おわり`;',
    "  const s = '// 文字列', r = /[/]\\/\\/ x/g, d = a / 2 / 3;",
    '  if (a) /re  \\/\\/x/.test(s);',
    '  /* 前に ある */ const b = 2;',
    '  const c = "\\',
    '    つづく 文字列";',
    '  /*! 著作けん */',
    '  // @license MIT',
    '',
    '   ',
    '  export { a, t, s, r, d, b, c };',
  ].join('\n');
  const out = slimJs(src, true);
  assert.deepEqual(out.split('\n'), [
    '', '', '',
    'const a = 1; // 行の とちゅうは そのまま',
    'const t = `',
    '    // テンプレートの 中（文・シェーダー）',
    '    /* これも */ ${a + (() => {',
    '',
    'return `  // 入れこ ${a}',
    '      そのまま`;',
    '})()}',
    '  おわり`;',
    "const s = '// 文字列', r = /[/]\\/\\/ x/g, d = a / 2 / 3;",
    'if (a) /re  \\/\\/x/.test(s);',
    '/* 前に ある */ const b = 2;',
    'const c = "\\',
    '    つづく 文字列";',
    '/*! 著作けん */',
    '// @license MIT',
    '', '',
    'export { a, t, s, r, d, b, c };',
  ]);
  assert.equal(slimJs(out, true), out, '2回 かけても 同じ');
  assert.equal(slimJs('  // a\r\n  x();\r\n', true).replace(/\r/g, ''), '\nx();\n');
});

test('第135回 slimJs: 見分けられない 所が ある ファイルは 何も 取らない（そのまま 送る）', () => {
  for (const src of [
    '  // a\n  const x = {} / 2;', // }の あとの「/」… まとまりの おわりか オブジェクトか
    '  // a\n  i++ / 2;',
    '  // a\n  const s = `とじて いない',
    "  // a\n  const s = 'とじて いない\n';",
    '  /* とじて いない',
    '  // a\n  f(1;',
    '  // a\n  const r = /とじて いない\n/;',
    '  // a\u2028x();',
  ]) {
    assert.equal(slimJs(src, true), null, src);
    assert.equal(slimJs(src), src);
  }
  assert.equal(slimCss('  /* とじて いない', true), null);
});

test('第135回 slimCss: コメントだけの 行と 字下げを 取る（文字列は そのまま）', () => {
  const src = '/* a */\n.x {\n  color: red; /* 後ろ */\n  /* 2行\n     の */\n  content: "/* no */  \\"  ";\n  --a: 1px\n    2px;\n}\n';
  assert.equal(slimCss(src, true), '\n.x {\ncolor: red; /* 後ろ */\n\n\ncontent: "/* no */  \\"  ";\n--a: 1px\n2px;\n}\n');
});

test('第135回: ほとんど 全部の JS・CSS で 取れる・行の 数が 同じ・軽く なる', () => {
  let was = 0, now = 0;
  const skip = []; // 見分けられない 所が ある ファイル（「}」や「++」の すぐ あとの「/」など）。そのまま 送る だけ なので 少しなら よい
  for (const rel of FILES) {
    const src = read(rel);
    if (!slimmable(rel)) { assert.equal(slim(rel, src), src); continue; }
    if ((rel.endsWith('.css') ? slimCss : slimJs)(src, true) === null) skip.push(rel);
    const out = slim(rel, src);
    assert.equal(out.split('\n').length, src.split('\n').length, `${rel}: 行の 番号が かわらない`);
    was += Buffer.byteLength(src); now += Buffer.byteLength(out);
  }
  assert.ok(skip.length <= 10, skip.join(' '));
  assert.ok(now < was * 0.85, `${was} → ${now}`);
});

// Node の 中の 構文の 道具（acorn）で、ことばの ならびを くらべる（Node の 版で 使えない 時は とばす）
test('第135回: 取る 前と 後で ことばの ならびが 同じ（文字列・テンプレート・正規表現の 中みも。別の 道具で たしかめる）', { timeout: 300000 }, async (t) => {
  const code = `
    const { createRequire } = require('module');
    let acorn; try { acorn = require('internal/deps/acorn/acorn/dist/acorn'); } catch { console.log('SKIP'); process.exit(0); }
    const fs = require('fs'), path = require('path');
    (async () => {
      const { slimJs, slimmable } = await import(${JSON.stringify(new URL('../server/slim.js', import.meta.url).href)});
      const { listPackFiles } = await import(${JSON.stringify(new URL('../server/static.js', import.meta.url).href)});
      const root = ${JSON.stringify(PUB)};
      const opt = { ecmaVersion: 'latest', sourceType: 'module', allowHashBang: true };
      let n = 0, toks = 0;
      for (const rel of listPackFiles(root)) {
        if (!rel.endsWith('.js') || !slimmable(rel)) continue;
        const src = fs.readFileSync(path.join(root, rel), 'utf8');
        // parse … 正しい 文か。onToken … 字句（正規表現の 見分けも 正しい）
        const lex = (s) => { const out = []; acorn.parse(s, { ...opt, onToken: (k) => out.push(k.type.label + ' ' + (k.value && k.value.pattern !== undefined ? k.value.pattern + '/' + k.value.flags : String(k.value))) }); return out; };
        const a = lex(src), b = lex(slimJs(src));
        if (a.length !== b.length) throw new Error(rel + ': ' + a.length + ' → ' + b.length);
        for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) throw new Error(rel + ': ' + a[i].slice(0, 200) + ' → ' + b[i].slice(0, 200));
        n++; toks += a.length;
      }
      console.log('OK ' + n + ' ' + toks);
    })().catch((e) => { console.error(e); process.exit(1); });`;
  let out;
  try { out = await run(['--expose-internals', '--no-warnings', '-e', code]); } catch (e) {
    if (/bad option|not allowed/i.test(e.message)) return t.skip('この Node では 使えない');
    throw e;
  }
  if (out.includes('SKIP')) return t.skip('この Node では 使えない');
  const [, n, toks] = out.match(/OK (\d+) (\d+)/);
  assert.ok(Number(n) > 1500 && Number(toks) > 1e6, out);
});

// 全部の モジュールを 読んで、出す 物（データ・関数の 中み）を 1つずつ 書き出す（別の プロセスで。前と 後で 同じ 道具）
const DUMP = `
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { slimJs } from ${JSON.stringify(new URL('../server/slim.js', import.meta.url).href)};
const root = process.argv[2];
Math.random = () => 0.5; Date.now = () => 1.7e12;
const files = fs.readdirSync(path.join(root, 'js'), { recursive: true }).map((f) => String(f).split(path.sep).join('/')).filter((f) => f.endsWith('.js') && f !== 'main.js').sort();
// main.js（ページが いる ので 読まない）と 同じ じゅんばんで 読む（ぐるっと まわる import が ある ため game.js が 先）
files.sort((a, b) => (b === 'client/game.js') - (a === 'client/game.js'));
const seen = new Map();
for (const f of files) {
  const h = crypto.createHash('sha256');
  const walk = (v) => {
    const t = typeof v;
    if (v === null || (t !== 'object' && t !== 'function')) return void h.update(t + ':' + String(v) + ';');
    if (seen.has(v)) return void h.update('#' + seen.get(v) + ';');
    seen.set(v, seen.size);
    if (t === 'function') h.update('fn:' + v.name + ':' + slimJs(Function.prototype.toString.call(v)) + ';');
    else h.update((v.constructor?.name || 'null') + '{');
    if (v instanceof Map || v instanceof Set) for (const x of v) walk(x);
    if (v instanceof RegExp) h.update(String(v));
    if (v instanceof ArrayBuffer) return;
    for (const k of Reflect.ownKeys(v)) {
      if (typeof k === 'symbol' || k === 'prototype') continue;
      const d = Object.getOwnPropertyDescriptor(v, k);
      h.update(k + '=');
      if ('value' in d) walk(d.value); else h.update('get;');
    }
    h.update('}');
  };
  const m = await import(pathToFileURL(path.join(root, 'js', f)).href);
  for (const k of Object.keys(m)) { h.update('export ' + k + ' '); walk(m[k]); }
  console.log(f + ' ' + Object.keys(m).length + ' ' + h.digest('hex'));
}
console.log('objects ' + seen.size);
process.exit(0);
`;
test('第135回: 取る 前と 後で 全部の モジュールが 読めて、同じ 物を 出す', { timeout: 300000 }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kizuna-r135-'));
  try {
    fs.writeFileSync(path.join(dir, 'package.json'), '{"type":"module"}');
    fs.writeFileSync(path.join(dir, 'dump.mjs'), DUMP);
    // 後: パックの 中みを そのまま 書き出す（sw.js が 返す 物と 同じ。?v= を つける 前）
    const { pack } = buildPack(PUB, 'v1');
    for (const [rel, [, text]] of Object.entries(pack.files)) {
      fs.mkdirSync(path.dirname(path.join(dir, 'after', rel)), { recursive: true });
      fs.writeFileSync(path.join(dir, 'after', rel), text);
    }
    const [a, b] = await Promise.all([PUB, path.join(dir, 'after')].map((r) => run([path.join(dir, 'dump.mjs'), r])));
    const la = a.trim().split('\n'), lb = b.trim().split('\n');
    assert.ok(la.length > 1600, String(la.length));
    assert.equal(la.length, lb.length);
    for (let i = 0; i < la.length; i++) assert.equal(lb[i], la[i]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('第135回: 家族サーバーの 1つずつの ファイル・パック・ひとりで遊ぶサイトが 同じ 中み（ハッシュも 合う）。もとの ファイルは かえない', { timeout: 120000 }, () => {
  const before = contentHash(read('js/client/battle.js'));
  const { manifest, pack } = buildPack(PUB, 'v1');
  const st = createStatic({ root: PUB, sha: 'abc123', date: '' });
  const v = st.version(true);
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'kizuna-r135s-'));
  try {
    buildSite(out, 'site1', '2026-12-22T00:00:00Z');
    const sitePack = JSON.parse(fs.readFileSync(path.join(out, 'pack.json'), 'utf8'));
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(out, 'pack-manifest.json'), 'utf8')).files, manifest.files);
    for (const rel of FILES) {
      const text = slim(rel, read(rel));
      assert.equal(manifest.files[rel], contentHash(Buffer.from(text)), rel);
      assert.equal(pack.files[rel][1], text, rel);
      assert.equal(sitePack.files[rel][1], text, rel);
      const file = path.join(PUB, rel);
      const want = (ver) => (stampable(rel) ? stampImports(text, ver) : text);
      assert.equal(st.entry(file, rel, fs.statSync(file), v).body.toString('utf8'), want(v), rel);
      assert.equal(fs.readFileSync(path.join(out, rel), 'utf8'), want('site1'), rel);
    }
  } finally {
    fs.rmSync(out, { recursive: true, force: true });
  }
  assert.equal(contentHash(read('js/client/battle.js')), before);
  // 外の ライブラリ・Service Worker は さわらない
  assert.equal(slim('vendor/three.min.js', '  // x\n'), '  // x\n');
  assert.equal(slim('sw.js', '  // x\n'), '  // x\n');
});
