// スマホの 横持ち（低い 横長の 画面）の メニュー・店・酒場・地図・装備の 形（ui/land-css.js）
//   前は 窓の 下が 画面から はみ出して「終わる」や 最後の 行が 切れ、667×375 では 右の 窓が 81px しか なかった
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = (f) => readFileSync(new URL(`../public/${f}`, import.meta.url), 'utf8');
const { LOW } = await import('../public/js/client/ui/land-css.js');
const js = src('js/client/ui/land-css.js');
const css = js.slice(js.indexOf('const CSS = `') + 13, js.indexOf('`;\n')).replaceAll('${LOW}', LOW).replace(/\/\*[\s\S]*?\*\//g, '');

test('横持ちの 形: 縦持ち・PC・タブレットには きかない（どの 決まりも「低い 横長」の 中）', () => {
  assert.equal(LOW, '(orientation: landscape) and (max-height: 520px)');
  // いちばん 外に ある のは @media だけ
  let depth = 0;
  let head = '';
  const tops = [];
  for (const ch of css) {
    if (ch === '{') { if (!depth) tops.push(head.trim()); depth++; head = ''; }
    else if (ch === '}') { depth--; head = ''; assert.ok(depth >= 0); }
    else head += ch;
  }
  assert.equal(depth, 0, 'かっこの 数が 合う');
  assert.ok(tops.length >= 1);
  for (const t of tops) assert.ok(t.startsWith(`@media ${LOW}`), t);
  assert.match(src('js/client/ui/menu.js'), /import '\.\/land-css\.js';/, 'ゲームを 開いた 時から 入る');
});

test('横持ちの メニュー: 窓は 画面の 中に おさまり、選んだ 後は「← もどる」と はば いっぱいの 中みだけ', () => {
  assert.match(css, /#ui \.fmenu-panel \{[^}]*height: calc\(100% - 12px - var\(--safe-t\) - var\(--safe-b\)\); max-height: none;/);
  assert.match(css, /#ui \.fmenu-panel \.fmenu \{[^}]*grid-template-rows: minmax\(0, 1fr\);/);
  assert.match(css, /\.fmenu > \.side, #ui \.fmenu-panel \.fmenu > \.main \{ height: auto; min-height: 0; max-height: none; \}/);
  assert.match(css, /\.fmenu-panel\.sub-open \.fmenu \{ grid-template-columns: minmax\(0, 1fr\); grid-template-rows: auto minmax\(0, 1fr\);/);
  assert.match(css, /\.fmenu-panel\.sub-open \.fm-title \{ display: flex;/, 'もどる・名前が いつも 見える');
  // HP・MP の バーは 消さない（第121回の 決まり）
  assert.doesNotMatch(css, /\.(hpb|mpb|n|fm-gold)\s*\{[^}]*display: none/);
});

test('横持ちの 店・呪文・だれに: 一覧と 説明は 左右。行が 重ならない', () => {
  assert.match(css, /\.counter-panel:not\(\.salon-panel\) \.ct-body \{ grid-template-columns: minmax\(0, 1\.3fr\) minmax\(0, 1fr\); grid-template-rows: minmax\(0, 1fr\); \}/);
  assert.match(css, /\.skills-view\.sticky-info > \.lv-info \{ grid-column: 2;/, '説明が 技の 一覧に かぶさらない');
  assert.match(css, /\.center-panel \.menu \.item \{ flex-shrink: 0; \}/);
});

test('コマンドの 字は、窓の はばが 変わったら 合わせ直す（十字キーが 出ると せまく なる）', () => {
  const m = src('js/client/ui/menu.js');
  const fit = m.slice(m.indexOf('  fitMain() {'), m.indexOf('  fitMain() {') + 900);
  assert.match(fit, /lab\.style\.fontSize = '';/, '前に 合わせた 大きさを もどしてから');
  assert.match(m, /requestAnimationFrame\(\(\) => \{ if \(this\.menu\) this\.fitMain\(\); \}\)/);
});

test('装備の 画面の 顔: 等分に するのは 横持ちで 6人からの 時だけ（ほかは 前の ますめ）', () => {
  const g = src('js/client/ui/gear-screen.js');
  assert.match(g, /if \(faces\.length > 5 && matchMedia\(LOW\)\.matches\)/);
  assert.match(g, /else spread\(faces, Math\.max\(ps\.length, land \? 5 : 7\)\);/);
});
