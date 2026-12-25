// 遊びの 間 出て いる 札・帯（#ui の すぐ 下に 足す、さわれない 箱）が、メニューの タップを とめない
//   #ui > * { pointer-events: auto } は クラス 1つの 指定より 強い。前は 草の海の 札が「話す」「道具」の 上で タップを 受けて いた
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const PUB = new URL('../public/', import.meta.url).pathname;
const css = fs.readFileSync(`${PUB}css/style.css`, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ sels: m[1].split(',').map((s) => s.trim()), body: m[2] }));
const files = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (p.endsWith('.js')) files.push(p); } })(`${PUB}js/client`);
const src = Object.fromEntries(files.map((f) => [f, fs.readFileSync(f, 'utf8')]));
const has = (sel, re) => rules.some((r) => r.sels.includes(sel) && re.test(r.body));
const BOARDS = [...src[`${PUB}js/client/game.js`].match(/const BOARDS = \[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);

test('札・帯は タップを 通し、窓より 下に あり、メニューの 間は かくれる', () => {
  assert.ok(BOARDS.includes('qs-hud') && BOARDS.length >= 6);
  for (const c of BOARDS) {
    assert.ok(has(`#ui > .${c}`, /pointer-events: none/), `${c} は タップを 通す`);
    assert.ok(has(`#ui > .${c}`, /z-index: -1/), `${c} は 窓より 下`);
    assert.ok(has(`body.menu-open #ui > .${c}`, /visibility: hidden/), `${c} は メニューの 間 かくれる`);
    assert.match(css, new RegExp(`#ui:has\\(> \\.modal-back, > \\.panel\\) > :is\\([^)]*\\.${c}[,)]`), `${c} は 店などの 窓の 間も かくれる`);
  }
});

test('#ui の すぐ 下に 足す 物で、クラスだけで「タップを 通す」と 書いた 物は のこって いない', () => {
  // 画面の ファイルの 中の「.x { … pointer-events: none … }」の うち、同じ ファイルで 作った 箱を #ui に 足して いる 物
  const left = [];
  for (const [f, s] of Object.entries(src)) {
    if (!/getElementById\('ui'\)\??\.(append|prepend)|\bui\.(append|prepend)/.test(s)) continue;
    const put = new Set([...s.matchAll(/(?:getElementById\('ui'\)\??|\bui)\.(?:append|prepend)\(([^;]*)\)/g)].flatMap((m) => m[1].split(',').map((x) => x.trim())));
    for (const m of s.matchAll(/^\.([\w-]+) \{([^}]*)\}/gm)) {
      if (!/pointer-events: none/.test(m[2])) continue;
      const made = [...s.matchAll(new RegExp(`([\\w.\\[\\]]+) = el\\('div', \\{ class: ['\`](?:win )?${m[1]}\\b`, 'g'))].map((x) => x[1]);
      if (made.some((v) => put.has(v)) && !has(`#ui > .${m[1]}`, /pointer-events: none/)) left.push(`${path.basename(f)} .${m[1]}`);
    }
  }
  assert.deepEqual(left, []);
});

test('うしろの 1まい絵（大きな 顔・遠くの けしき・太鼓の 合図）は HUD の 下', () => {
  const s = src[`${PUB}js/client/c15b-view.js`];
  assert.match(css, /#ui \{ position: absolute;[^}]*z-index: 60/); // 重なりの まとまり: 中の -1 は 地図の 絵の うしろへ 行かない
  assert.match(s, /getElementById\('hud'\)\.before\(c\)/);
  assert.match(s, /under\(f\.faceEl\)/);
  assert.match(s, /under\(c\); drawFar/);
  assert.doesNotMatch(s, /ui\.prepend/);
  assert.match(s, /under\(f\.drumEl\)/);
  const html = fs.readFileSync(`${PUB}index.html`, 'utf8'), at = (id) => html.indexOf(`id="${id}"`);
  assert.ok(at('labels') < at('hud') && at('hud') < at('ui'));
  assert.match(src[`${PUB}js/client/game.js`], /clearBack15\(this\.field\)/); // タイトルへ もどる 時に のこさない
});

test('押すと 消える お知らせ（.tap-note）は #ui の 外・窓より 上。タップを 受ける', () => {
  assert.match(css, /\.tap-note \{[^}]*z-index: 70[^}]*cursor: pointer/);
  assert.ok(!rules.some((r) => r.sels.some((x) => x.includes('tap-note')) && /pointer-events: none/.test(r.body)));
  assert.match(src[`${PUB}js/client/ui/dom.js`], /box\.after\(t\)/);
  assert.match(src[`${PUB}js/client/ui/dom.js`], /if \(ms > 3200 && !tap\) t\.style\.animationDuration/); // 出る 動き（0.25びょう）まで のびて、8びょう かけて うすく 出て いた
});

test('左上の 仲間の らん・場所の 名前・チャットの 文も、見るだけなので タップを 通す', () => {
  for (const c of ['hud-party', 'hud-area', 'hud-chat']) assert.ok(has(`#hud > .${c}`, /pointer-events: none/), c);
});

test('ふきだしの 文字は、札・ボタン・仲間の らんに かかる 時だけ、その 下へ', async () => {
  await import('../public/js/client/game.js');
  const { popY } = await import('../public/js/client/qv-scene-view.js');
  const btn = { left: 340, right: 410, top: 8, bottom: 34 }, box = { left: 230, right: 440, top: 36, bottom: 100 };
  assert.equal(popY([btn, box], 350, 200, 30, 18), 200);
  assert.equal(popY([btn, box], 350, 80, 30, 18), 120);
  assert.equal(popY([btn, box], 360, 14, 20, 18), 120); // ボタンの 下が 札なら、札の 下へ
  assert.equal(popY([btn, box], 100, 80, 30, 18), 80);
  assert.equal(popY(undefined, 1, 2, 3, 4), 2);
});
