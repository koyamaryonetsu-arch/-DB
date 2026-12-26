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

test('装備の 画面の 顔: いつも 等分（ますめだと 細い 所で 名前が となりと 重なった）・名前は 1人ぶんの はばを こえない・字は 10px より 小さく しない', () => {
  const g = src('js/client/ui/gear-screen.js'), c = src('js/client/ui/gear-css.js');
  assert.match(g, /const cell = 100 \/ Math\.max\(ps\.length, land \? 5 : 7\);/, '少ない 人数の 時の ならびは 前と 同じ（左から）');
  assert.doesNotMatch(g, /spread\(faces/);
  assert.match(c, /\.gs-face \.l2 \{ width: 100%; \}/);
  assert.match(c, /\.gs-face \.fn \{ width: min\(100%, calc\(var\(--fz\) \* 4 \+ 1px\)\);[^}]*max-height: 3\.45em/, 'せまい 時は 3行まで');
  assert.equal((c.match(/--fz: clamp\(10px,/g) || []).length, 2);
});

// ───── 家族ダンジョン（横持ち） ─────
test('家族ダンジョンの 札: 見る人の 形も 選ぶ 人と 同じ 入れ子（ちがうと 形が きかず、★3が 画面の 外へ 出た）', () => {
  const s = src('js/client/ui/fd-pop.js');
  assert.match(s, /\.fd-pop \.menu \.item\.fd-row/);
  assert.match(s, /class: 'menu fd-rows' \}, \.\.\.p\.rows\.map\(\(r\) => el\('div', \{ class: `item fd-row/);
  assert.doesNotMatch(s, /menu item fd-row/);
  assert.match(s, /\.fd-row:not\(\.end\) \.fd-t \{ flex: 1; display: grid;/, 'ベストタイムは ★の 行の 右（横持ちで 行を ふやさない）');
  assert.match(s, /@media \$\{LOW\} \{\s*\.fd-pop \{/, '横持ちは 行を ひくくして ★3つを 送らずに 見せる');
});

test('家族ダンジョンの 中の HUD: 冒険の 中だけ 小さい 地図を しまい、答えの 札を かくさない', () => {
  assert.match(css, /body\.fd-on \.hud-map \{ display: none; \}/);
  assert.match(src('js/client/ui/hud.js'), /classList\.toggle\('fd-on', isFdRunMap\(this\.game\.field\.map\?\.id\)\)/);
});

test('クリアの 絵: 4人から たて長は 2列・横長は 1列。見て いる 間に 回したら ならべなおす', async () => {
  const { backRow } = await import('../public/js/client/fd-view.js');
  assert.deepEqual([[3, 390, 844], [4, 390, 844], [5, 360, 640], [5, 844, 390], [4, 667, 375]].map((a) => backRow(...a)), [0, 2, 2, 0, 0]);
  assert.match(src('js/client/fd-view.js'), /backRow\(n, innerWidth, innerHeight\) !== back\)/);
});

test('のぞきこむ 顔の 紙は、自分の 大きさで かく（メニューで #ui が せまく なっても のびない）', () => {
  const s = src('js/client/c15b-view.js');
  assert.match(s, /const c = f\.faceEl, W = c\.clientWidth, H = c\.clientHeight/);
});
