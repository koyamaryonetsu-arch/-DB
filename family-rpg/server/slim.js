// 第135回 F2: 送る JS・CSS から「コメントだけの 行」と「字下げ」を 取って、はじめての 読みこみを 軽く する
// ・取るのは 送る 時・サイトを 作る 時だけ（public の 中の もとの ファイルは かえない）
//   家族サーバー（server/static.js の entry・buildPack）と ひとりで遊ぶサイト（tools/build-site.mjs）で 同じ もの
// ・取る もの: コメントだけの 行の 中み・行の はじめの 空白。改行は のこす
//   （行の 番号が かわらない → エラーの 記録〈server/errlog.js〉の 行の 番号で もとの ファイルを さがせる。改行は ちぢめると ほとんど 0）
// ・取らない もの: 文字列・テンプレート文字列（ゲームの 文・CSS・シェーダー）・正規表現の 中み、行の とちゅうの コメント、
//   外の ライブラリ（vendor）、著作けんの コメント（/*! ・@license など）
// ・字を 1つずつ 読んで、今 どこに いるか（コード・文字列・テンプレート・正規表現・コメント）を おぼえる。
//   「/」が わり算か 正規表現か 見分けられない・とじて いない など、少しでも あやしい ファイルは 何も 取らずに そのまま 送る
//   たしかめ: test/slim-r135.test.js（全部の ファイルを 取る 前と 後で くらべる）

const KEEP = /^\/\*!|@license|@preserve|copyright|\(c\) ?\d{4}|^\/\/[#@]/i;
// この ことばの あとの「/」は 正規表現
const BEFORE_RE = new Set(['return', 'typeof', 'case', 'do', 'else', 'in', 'instanceof', 'new', 'delete', 'void', 'throw', 'default', 'extends']);
// あとの「/」が どちらか きめられない
const UNSURE = new Set(['yield', 'await', 'of', 'let', 'async', 'static', 'get', 'set']);
const CONTROL = new Set(['if', 'while', 'for', 'with']);
const isWord = (c) => (c >= 97 && c <= 122) || (c >= 65 && c <= 90) || (c >= 48 && c <= 57) || c === 95 || c === 36 || c === 35 || c > 127;

// JS。見分けられない 時は もとの まま かえす（slimJs(src, true) は その 時 null）
export function slimJs(src, strict = false) {
  const giveUp = strict ? null : src;
  if (/[\u2028\u2029\ufeff]/.test(src)) return giveUp;
  const n = src.length;
  const out = [];
  let from = 0; // まだ 出して いない 所の はじめ
  const drop = (a, b) => { if (b > a) { out.push(src.slice(from, a)); from = b; } };
  const parens = []; // '(' … if・while・for の かっこか
  const braces = []; // '{' … true なら テンプレートの ${ }
  // 前の ことば: 'op' … あとの「/」は 正規表現、'val' … わり算、'amb' … わからない
  let prev = 'op';
  let word = ''; // 前が ことばなら その ことば（「.」の あとは ''）
  let dot = false;
  let i = 0;
  // テンプレート文字列の 中を すすむ。かえす: おわりの 次（${ なら braces に 足して コードに もどる）・-1 … とじて いない
  const template = (k) => {
    while (k < n) {
      const c = src.charCodeAt(k);
      if (c === 92) k += 2;
      else if (c === 96) { prev = 'val'; word = ''; dot = false; return k + 1; }
      else if (c === 36 && src.charCodeAt(k + 1) === 123) { braces.push(true); prev = 'op'; word = ''; dot = false; return k + 2; }
      else k++;
    }
    return -1;
  };
  // 行の はじめ: 字下げと コメントだけの 行を 取る。かえす: 次に 読む 所
  const lineHead = (k) => {
    for (;;) {
      let a = k;
      while (a < n && (src.charCodeAt(a) === 32 || src.charCodeAt(a) === 9)) a++;
      if (src.charCodeAt(a) !== 47) { drop(k, a); return a; }
      const c2 = src.charCodeAt(a + 1);
      if (c2 === 47) {
        let e = src.indexOf('\n', a);
        if (e < 0) e = n;
        drop(k, KEEP.test(src.slice(a, e)) ? a : e);
        return e;
      }
      if (c2 !== 42) { drop(k, a); return a; }
      const e = src.indexOf('*/', a + 2);
      if (e < 0) return -1;
      let z = e + 2;
      while (z < n && (src.charCodeAt(z) === 32 || src.charCodeAt(z) === 9 || src.charCodeAt(z) === 13)) z++;
      // コメントの 後ろに コードが ある 行は そのまま
      if ((z < n && src.charCodeAt(z) !== 10) || KEEP.test(src.slice(a, e))) { drop(k, a); return e + 2; }
      // 中の 改行の 数だけ のこす（行の 番号を かえない）
      const lines = src.slice(a, e).split('\n').length - 1;
      drop(k, z);
      if (lines) out.push('\n'.repeat(lines));
      if (z >= n) return z;
      k = z + 1; // 次の 行の はじめ
    }
  };
  i = lineHead(0);
  if (i < 0) return giveUp;
  while (i < n) {
    const c = src.charCodeAt(i);
    if (c === 10) {
      i = lineHead(i + 1);
      if (i < 0) return giveUp;
      continue;
    }
    if (c === 32 || c === 9 || c === 13 || c === 0x3000 || c === 0xa0) { i++; continue; }
    if (isWord(c)) {
      const a = i;
      while (i < n && isWord(src.charCodeAt(i)) && src.charCodeAt(i) !== 0x3000 && src.charCodeAt(i) !== 0xa0) i++;
      const w = src.slice(a, i);
      const key = !dot;
      word = key ? w : '';
      prev = key && BEFORE_RE.has(w) ? 'op' : key && UNSURE.has(w) ? 'amb' : 'val';
      dot = false;
      continue;
    }
    if (c === 39 || c === 34) {
      i++;
      while (i < n && src.charCodeAt(i) !== c) {
        const d = src.charCodeAt(i);
        if (d === 10) return giveUp; // とじて いない
        i += d === 92 ? 2 : 1;
      }
      if (i >= n) return giveUp;
      i++;
      prev = 'val'; word = ''; dot = false;
      continue;
    }
    if (c === 96) {
      i = template(i + 1);
      if (i < 0) return giveUp;
      continue;
    }
    if (c === 47) {
      const d = src.charCodeAt(i + 1);
      if (d === 47) {
        i = src.indexOf('\n', i);
        if (i < 0) i = n;
        continue;
      }
      if (d === 42) {
        i = src.indexOf('*/', i + 2);
        if (i < 0) return giveUp;
        i += 2;
        continue;
      }
      if (prev === 'amb') return giveUp;
      if (prev === 'val') { i++; prev = 'op'; word = ''; dot = false; continue; }
      // 正規表現
      let cls = false;
      i++;
      for (;;) {
        const e = src.charCodeAt(i);
        if (i >= n || e === 10) return giveUp;
        if (e === 92) { i += 2; continue; }
        if (e === 91) cls = true;
        else if (e === 93) cls = false;
        else if (e === 47 && !cls) break;
        i++;
      }
      i++;
      while (i < n && isWord(src.charCodeAt(i))) i++;
      prev = 'val'; word = ''; dot = false;
      continue;
    }
    if (c === 40) { parens.push(CONTROL.has(word) ? 'op' : word === 'await' ? 'amb' : 'val'); prev = 'op'; }
    else if (c === 41) { if (!parens.length) return giveUp; prev = parens.pop(); }
    else if (c === 123) { braces.push(false); prev = 'op'; }
    else if (c === 125) {
      if (!braces.length) return giveUp;
      if (braces.pop()) {
        i = template(i + 1);
        if (i < 0) return giveUp;
        continue;
      }
      prev = 'amb'; // まとまりの おわりか オブジェクトの おわりか
    } else if (c === 93) prev = 'val';
    else if ((c === 43 || c === 45) && src.charCodeAt(i + 1) === c) { i++; prev = 'amb'; }
    else prev = 'op';
    word = '';
    dot = c === 46 && src.charCodeAt(i + 1) !== 46 && src.charCodeAt(i - 1) !== 46;
    i++;
  }
  if (parens.length || braces.length) return giveUp;
  out.push(src.slice(from));
  return out.join('');
}

// CSS。コメントだけの 行と 字下げ（文字列の 中の 改行〈\ つき〉が ある 時は そのまま）
export function slimCss(src, strict = false) {
  const giveUp = strict ? null : src;
  const n = src.length;
  const out = [];
  let i = 0, from = 0, head = true;
  const drop = (a, b) => { if (b > a) { out.push(src.slice(from, a)); from = b; } };
  while (i < n) {
    if (head) {
      let a = i;
      while (a < n && (src[a] === ' ' || src[a] === '\t')) a++;
      if (src.startsWith('/*', a)) {
        const e = src.indexOf('*/', a + 2);
        if (e < 0) return giveUp;
        let z = e + 2;
        while (z < n && (src[z] === ' ' || src[z] === '\t' || src[z] === '\r')) z++;
        if ((z >= n || src[z] === '\n') && !KEEP.test(src.slice(a, e))) {
          const lines = src.slice(a, e).split('\n').length - 1;
          drop(i, z);
          if (lines) out.push('\n'.repeat(lines));
          i = z;
          head = false;
          continue;
        }
      }
      drop(i, a);
      i = a;
      head = false;
      continue;
    }
    const c = src[i];
    if (c === '\n') { i++; head = true; continue; }
    if (c === '/' && src[i + 1] === '*') {
      i = src.indexOf('*/', i + 2);
      if (i < 0) return giveUp;
      i += 2;
      continue;
    }
    if (c === '"' || c === "'") {
      i++;
      while (i < n && src[i] !== c) {
        if (src[i] === '\n' || (src[i] === '\\' && src[i + 1] === '\n')) return giveUp;
        i += src[i] === '\\' ? 2 : 1;
      }
      if (i >= n) return giveUp;
      i++;
      continue;
    }
    i += c === '\\' ? 2 : 1;
  }
  out.push(src.slice(from));
  return out.join('');
}

// 取って よい ファイルか（vendor の 中は 外の ライブラリ。sw.js は ブラウザが じかに 読む）
export const slimmable = (rel) => /\.(js|css)$/.test(rel) && !rel.split('/').includes('vendor') && rel !== 'sw.js';

// 送る 中み（rel … public からの パス・src … もとの 文字）
export function slim(rel, src) {
  if (!slimmable(rel)) return src;
  return rel.endsWith('.css') ? slimCss(src) : slimJs(src);
}
