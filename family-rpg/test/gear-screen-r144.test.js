// 第144回: 絵で 選ぶ 装備の 画面（ui/gear-screen.js・gear-stage.js・gear-css.js）
//   札の しるし（おすすめ・もとが強い・だれかの 物）・操作の つながり・今までの 機能が のこって いる こと・名前の 左の 小さい 絵
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gearRows } from '../public/js/client/ui/gear-screen.js';
import { rowIcon } from '../public/js/client/ui/rarity.js';
import { gearChoices, sortGearChoices, bestEquipPlan } from '../public/js/shared/equip-plan.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';

const src = (f) => readFileSync(new URL(`../public/js/client/${f}`, import.meta.url), 'utf8');
const hero = (equip = {}) => ({ name: 'ソラ', job: 'warrior', jobs: { warrior: { lv: 5, b: 0 } }, level: 20, seeds: {}, equip: { weapon: null, armor: null, shield: null, head: null, acc: null, ...equip } });

test('札の しるし: おすすめは 今より 強い 上から 3つ（ふくろの 物だけ）・仲間の 物は 顔と 知らせ', () => {
  const c = hero({ weapon: 'bronze_sword' });
  const bag = { items: ['wood_sword', 'iron_sword', 'silver_sword', 'katana', 'flame_sword', 'bronze_sword'].map((id) => ({ id, n: 1 })) };
  const others = [{ key: 'm1', char: { ...hero({ weapon: 'storm_sword' }), name: 'ケン' } }];
  const ch = gearChoices(c, 'weapon', bag, others);
  const rows = gearRows(c, 'weapon', 'bronze_sword', ch, { who: (x) => (x.from ? { name: 'ケン', src: '' } : null), note: (x) => (x.from ? 'ケンが装備している' : '') });
  assert.ok(!rows.some((r) => r.id === 'bronze_sword'), '今の 装備は 先頭の 札（べつ）');
  const rec = rows.filter((r) => r.tags.some((t) => t[0] === 'おすすめ')).map((r) => r.id);
  assert.equal(rec.length, 3);
  const top = sortGearChoices(ch, 'power')[0].id;
  assert.ok(rec.includes(top));
  assert.equal(bestEquipPlan([{ key: 'self', char: c }], bag)[0].changes[0].to, top, 'いちばん 上は さいきょう装備で 選ぶ 物');
  const k = rows.find((r) => r.other);
  assert.equal(k.id, 'storm_sword');
  assert.equal(k.from, 'm1');
  assert.equal(k.who.name, 'ケン');
  assert.ok(!k.tags.some((t) => t[0] === 'おすすめ'));
  assert.equal(rows.find((r) => r.id === 'wood_sword').tags.length, 0);
});

test('今までの 機能: 外す・入れかえの 確かめ・さいきょう装備・形を変える・見た目装備・比べる 表・くわしい 文 が 画面から つながる', () => {
  const g = src('ui/gear-screen.js');
  for (const a of ["action: 'unequip'", "action: 'swapEquip'", "action: 'equip'", "action: 'lookEquip'", 'bestEquipAsk(who, host)', 'shapeAsk(c, who, host)', '装備を入れ替える？', '袋にしまう', 'equipCompareHtml', 'gearDetailHtml', 'gearText(', 'LOOK_NONE', '全部今の装備と同じにする']) assert.ok(g.includes(a), a);
  const m = src('ui/menu.js');
  assert.match(m, /openGear\(this\)/);
  assert.match(m, /openGear\(this, it\.value\)/, 'だれの装備？ から');
  assert.match(m, /this\.gearView\?\.\(\)/, '装備や レベルが かわったら 作りなおす');
  // 闘技場の 貸し出しも おなじ 画面・その場の 対戦が なしに なったら とじる
  const a = src('ui/monarena-gear.js');
  assert.match(a, /pickTile\(host, \{/);
  assert.match(a, /hook: \(f\) => ctx\.ct\.hook\(f\)/);
  assert.ok((g.match(/host\.hook\?\.\(/g) || []).length >= 2);
  // 戦いが 始まると とじる（game.js の closeFieldUI は .panel と .modal-back を 消す）
  assert.match(g, /class: `win panel gs /);
  assert.match(g, /class: 'modal-back'/);
});

test('カーソル: ならびを かえた 時は 先頭の「外す」に 合わせない・札が ない 時は 決められない', () => {
  const g = src('ui/gear-screen.js');
  assert.match(g, /m\.idx = Math\.min\(spec\.lead\.length, m\.items\.length - 1\);/);
  assert.match(g, /if \(busy \|\| it\.header\) return;/);
});

test('おそい 回線: 返事を 待ってから かきなおす（時間で かきなおさない）・待つ 間は「…」で 2重に 押せない・返事が ない 時は 知らせる', () => {
  const g = src('ui/gear-screen.js');
  const m = src('ui/menu.js');
  const w = m.slice(m.indexOf('  whoView(next)'), m.indexOf('  hasOthers()'));
  assert.ok(w.length > 200 && !/setTimeout/.test(w), '「だれの装備？」も 時間で かきなおさない');
  assert.ok(!/net\.send\(\{ t: 'menu', action: '(equip|unequip|swapEquip|bestEquip|lookEquip|shapeShift)'/.test(m + g), '返事を 待たない 送り方が ない');
  assert.match(g, /const res = await spec\.commit\(it, wait\);/);
  assert.match(g, /li\?\.classList\.add\('wait'\); ok\.disabled = true;/);
  assert.match(g, /const r = await menu\.menuCall\(\{ t: 'menu', \.\.\.msg \}\);\n\s+if \(!r\) toast\(/);
  assert.match(src('ui/gear-css.js'), /\.item\.wait::after \{ content: '…'/);
  assert.match(src('ui/monarena-gear.js'), /commit,\n/);
});

test('名前の 左の 小さい 絵: 装備だけ・道具・店・鍛冶・預かり所の 一覧と「手に入れた」の 文', () => {
  assert.equal(rowIcon('herb'), null);
  assert.equal(typeof rowIcon('iron_sword'), 'function');
  assert.ok(ITEMS.iron_sword);
  for (const f of ['menu', 'shop', 'bank', 'forge']) assert.match(src(`ui/${f}.js`), /icon: (rowIcon|icon)\(/, f);
  assert.match(src('ui/dom.js'), /if \(it\.icon\) lab\.prepend\(it\.icon\(\)\);/);
  assert.match(src('ui/script.js'), /paintRare\(this\.dlgText, chars\.slice\(0, i\)\.join\(''\), text\);/);
});

test('文字: 使えない 漢字が ない', () => {
  for (const f of gameFiles().filter((x) => /gear-(screen|stage|css)|monarena-gear|rarity/.test(String(x)))) assert.deepEqual(checkFile(f), [], String(f));
});
