// 第114回 B: ゲームの 文の まぜ書きを なおす（tools/kanji-mix.mjs の 表で）
// JS の 文字列（'…' "…" `…`）と HTML の 文字だけを かえる。コメント・正規表現・kana: の よみがなは かえない。
// マスター技（超級職〈tier: 2〉の 職業Lv10 で 覚える 技）の 説明（desc）は かえない（A2班が 書く）。
// 使い方:
//   node tools/kanji-fix.mjs              … 見るだけ（かわる 数）
//   node tools/kanji-fix.mjs --write      … ファイルを 書きかえる
//   node tools/kanji-fix.mjs --pairs x.txt … 表の かわりに「まぜ書き 正しい」の 行の ファイルを 使う
//   node tools/kanji-fix.mjs --kana       … まぜ書きと いっしょに、ひらがなの ことば（KANA_FIX）も 漢字に
//   node tools/kanji-fix.mjs --tests      … test/ の 文字列と 正規表現を なおす（ゲームの 文に 合わせる。text.test.js は のぞく）
//   node tools/kanji-fix.mjs --skip-master … マスター技の 説明（desc）を かえない（第114回 B の 時の 形。続きからは マスター技の 説明も なおす）
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { relative, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gameFiles, fixMix, fixKana } from './kanji-check.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

// マスター技の id
async function masterSkillIds() {
  const { JOBS } = await import(join(ROOT, 'public/js/shared/data/jobs.js'));
  const out = new Set();
  for (const j of Object.values(JOBS)) if (j.tier === 2) for (const [lv, id] of j.learn || []) if (lv === 10) out.add(id);
  return out;
}

// JS の 文字列の 場所（[start, end) の 中み）を 取り出す。テンプレートの ${…} の 中は コードとして 読む
export function stringRanges(src, opts = {}) {
  const out = [];
  let i = 0;
  const n = src.length;
  let prev = '';
  const regexOk = () => !prev || /[(,=:[!&|?{};+\-*%<>~^]$/.test(prev) || /\b(return|typeof|case|of|in)$/.test(prev);
  const readStr = (q) => {
    i++;
    const start = i;
    while (i < n && src[i] !== q) { if (src[i] === '\\') { i += 2; continue; } i++; }
    out.push([start, i]);
    i++;
  };
  let tpl = 0;
  const readTemplate = () => {
    const tid = ++tpl;
    i++;
    let start = i;
    while (i < n && src[i] !== '`') {
      if (src[i] === '\\') { i += 2; continue; }
      if (src[i] === '$' && src[i + 1] === '{') {
        out.push([start, i, tid]);
        let depth = 1;
        i += 2;
        while (i < n && depth > 0) {
          const c = src[i];
          if (c === '{') depth++;
          else if (c === '}') { depth--; if (depth === 0) { i++; break; } }
          else if (c === "'" || c === '"') { readStr(c); continue; }
          else if (c === '`') { readTemplate(); continue; }
          i++;
        }
        start = i;
        continue;
      }
      i++;
    }
    out.push([start, i, tid]);
    i++;
  };
  while (i < n) {
    const c = src[i];
    if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*') { i += 2; while (i < n && !(src[i] === '*' && src[i + 1] === '/')) i++; i += 2; continue; }
    if (c === "'" || c === '"') { readStr(c); prev = 'x'; continue; }
    if (c === '`') { readTemplate(); prev = 'x'; continue; }
    if (c === '/' && regexOk()) {
      i++;
      const rs = i;
      let cls = false;
      while (i < n && (cls || src[i] !== '/')) {
        if (src[i] === '\\') { i += 2; continue; }
        if (src[i] === '[') cls = true;
        else if (src[i] === ']') cls = false;
        else if (src[i] === '\n') break;
        i++;
      }
      if (opts.regex) out.push([rs, i]);
      i++;
      prev = 'x';
      continue;
    }
    if (!/\s/.test(c)) {
      if (/[A-Za-z0-9_$]/.test(c)) {
        let w = '';
        while (i < n && /[A-Za-z0-9_$]/.test(src[i])) w += src[i++];
        prev = w;
        continue;
      }
      prev = c;
    }
    i++;
  }
  return out;
}

// マスター技の ブロック（「  id: {」から「  },」まで）の 場所
function skipRanges(src, ids) {
  const out = [];
  const re = /^ {2}([a-z0-9_]+): \{/gm;
  for (const m of src.matchAll(re)) {
    if (!ids.has(m[1])) continue;
    const end = src.indexOf('\n  },', m.index);
    const lineEnd = src.indexOf('\n', m.index);
    const oneLine = /\},?\s*$/.test(src.slice(m.index, lineEnd));
    out.push([m.index, oneLine ? lineEnd : end + 5]);
  }
  return out;
}

export function fixSource(src, fix, skip = [], opts = {}) {
  // skip の 中の desc: の 文字列（マスター技の 説明）は かえない
  const inSkip = (s) => skip.some(([a, b]) => s >= a && s < b) && /\bdesc\s*:\s*$/.test(src.slice(Math.max(0, s - 12), s - 1));
  const all = stringRanges(src, opts);
  const ranges = all.filter(([s, e]) => e > s && !inSkip(s));
  // テンプレート（`…${…}…`）は、どこかの 部分に 漢字が あれば 全部を「漢字を ふくむ 文字列」と みる
  // 第114回 続き: ${…} が 入って いて ひらがなが ある テンプレートも（`${名前}といっしょ` など。画面に 出る 文）
  const parts = new Map();
  for (const [, , t] of all) if (t) parts.set(t, (parts.get(t) || 0) + 1);
  const kanjiTpl = new Set(ranges.filter(([s, e, t]) => t && (/[一-鿿]/.test(src.slice(s, e)) || (parts.get(t) > 1 && /[ぁ-ゖ]/.test(src.slice(s, e))))).map(([, , t]) => t));
  let out = '';
  let last = 0;
  let count = 0;
  for (const [s, e, t] of ranges) {
    const body = src.slice(s, e);
    if (!/[぀-ゟ]/.test(body)) continue;
    // kana: の よみがな
    if (/\bkana\s*:\s*$/.test(src.slice(Math.max(0, s - 12), s - 1))) continue;
    const fixed = fix(body, { hasKanji: kanjiTpl.has(t) });
    if (fixed === body) continue;
    out += src.slice(last, s) + fixed;
    last = e;
    count++;
  }
  return { src: out + src.slice(last), count };
}

export function fixHtml(src, fix) {
  let count = 0;
  // コメントと <script>・<style> の 中は かえない（>…< の 間の 文字だけ）
  const parts = src.split(/(<!--[\s\S]*?-->|<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]*>)/);
  const out = parts.map((p, k) => {
    if (k % 2 === 1 && p.startsWith('<script')) {
      const r = fixSource(p, fix);
      count += r.count;
      return r.src;
    }
    if (k % 2 === 1) return p;
    const f = fix(p);
    if (f !== p) count++;
    return f;
  }).join('');
  return { src: out, count };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2);
  const write = args.includes('--write');
  // 第114回: 第10・11章の 一部（c10b・c10d・c11b・c11d）は、はじめ --kana で かえなかった。続きで かえた（テストの 見はりの ことばも 合わせた）
  const KANA_SKIP = /^$/;
  const kana = args.includes('--kana');
  let fix = fixMix;
  const fixFile = (f) => (kana && !KANA_SKIP.test(f) ? (s, o) => fixKana(fixMix(s), o?.hasKanji) : fixMix);
  const pi = args.indexOf('--pairs');
  if (pi >= 0) {
    const pairs = readFileSync(args[pi + 1], 'utf8').split('\n').map((l) => l.trim().split(/\s+/)).filter((p) => p.length >= 2 && p[0] !== p[1])
      .sort((a, b) => b[0].length - a[0].length);
    fix = (s) => pairs.reduce((t, [m, k]) => t.split(m).join(k), s);
  }
  const pick = (f) => (pi >= 0 ? fix : fixFile(f));
  const ids = await masterSkillIds();
  let total = 0;
  const tests = args.includes('--tests');
  const files = tests
    ? readdirSync(join(ROOT, 'test')).filter((f) => /\.(test\.)?js$/.test(f) && f !== 'text.test.js').map((f) => join(ROOT, 'test', f))
    : gameFiles();
  for (const f of files) {
    const src = readFileSync(f, 'utf8');
    const r = f.endsWith('.html') ? fixHtml(src, pick(f)) : fixSource(src, pick(f), tests || !args.includes('--skip-master') ? [] : skipRanges(src, ids), { regex: tests });
    if (!r.count) continue;
    total += r.count;
    console.log(`${r.count}\t${relative(ROOT, f)}`);
    if (write) writeFileSync(f, r.src);
  }
  console.log(`かわる 文字列: ${total}`);
}
