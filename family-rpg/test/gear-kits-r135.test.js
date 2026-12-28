// 第135回 F1係: 強さを はかる「物さし」（tools/gear-kits.mjs）の 見はり
//   店の 装備の「＋1〜＋8」は ITEMS に 残って いる だけで、ゲームでは 作れない（data/forge.js の isShopForge）。
//   道具が それを「店の 品」に 数えて、Lv131 から 上の ボスが 強く なりすぎた（docs/plan-r135-review.md）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ITEMS } from '../public/js/shared/data/items.js';
import { ALL_JOBS } from '../public/js/shared/data/jobs.js';
import { isShopForge, maxPlus } from '../public/js/shared/data/forge.js';
import { SHOPS } from '../public/js/shared/data/shops.js';
import { C15A_SHOP_ADD } from '../public/js/shared/data/items-c15a.js';
import { C15B_SHOP_ADD } from '../public/js/shared/data/items-c15b.js';
import { C15C_SHOP_ADD } from '../public/js/shared/data/items-c15c.js';
import { C15D_SHOP_ADD } from '../public/js/shared/data/items-c15d.js';
import { C16A_SHOP_ADD } from '../public/js/shared/data/items-c16a.js';
import { C16D_SHOP_ADD } from '../public/js/shared/data/items-c16d.js';
import { C17A_SHOP_ADD } from '../public/js/shared/data/items-c17a.js';
import { C18A_SHOP_ADD } from '../public/js/shared/data/items-c18a.js'; // 第173回
import { C18B_SHOP_ADD } from '../public/js/shared/data/items-c18b.js';
import { C18C_SHOP_ADD } from '../public/js/shared/data/items-c18c.js';
import { C17C_SHOP_ADD } from '../public/js/shared/data/items-c17c.js';
import '../public/js/shared/data/story.js'; // 物語で 開く 店・ふえる 品ぞろえ
import { canEquip } from '../public/js/shared/stats.js';
import { GEAR_KITS, GEAR_SLOTS, STAR_PICK, SHOP_ACTS, assertRealEquip, gearScore, isRealGear, kitGear, shopGearAt, shopIdsAt, shopUpToAct, starGearAt, starIdsAt } from '../tools/gear-kits.mjs';
import { jobChar } from '../tools/sim-jobs.mjs';
import { shopUpTo9 } from '../tools/sim-ch9.mjs';
import { shopUpToAct as powerShop } from '../tools/power-table.mjs';

// 本当に どこかの 店の 棚に ある 品（はじめの 品ぞろえ ＋ 物語で ふえる 品）
const SOLD = new Set(Object.values(SHOPS).flatMap((sh) => [...(sh.items || []), ...(sh.more || []).flatMap((m) => m.items || [])]));
// 第150回: 第5部 第1章の 品（まだ 店に ならべて いない。物語の 係が ならべたら 消して よい）
for (const id of [...C15A_SHOP_ADD, ...C15B_SHOP_ADD, ...C15C_SHOP_ADD, ...C15D_SHOP_ADD, ...C16A_SHOP_ADD, ...C16D_SHOP_ADD, ...C17A_SHOP_ADD, ...C17C_SHOP_ADD, ...C18A_SHOP_ADD, ...C18B_SHOP_ADD, ...C18C_SHOP_ADD]) SOLD.add(id);
const LVS = [58, 70, 80, 100, 120, 130, 131, 150, 180];

test('作れない 装備: 店の 品の ＋1〜・限界突破・鍛えられる 回数より 上は「作れない」。着せると 止まる', () => {
  assert.ok(ITEMS['c12as_mail+8'], '（前提）店の 品の ＋8 は ITEMS に 残って いる');
  for (const id of ['c12as_mail+8', 'c12as_mail+1', 'akatsuki_mail+3']) assert.ok(!isRealGear(id), id);
  for (const id of ['c12as_mail', 'c11dt_eight_mail', 'c11dt_eight_mail+5']) assert.ok(isRealGear(id), id);
  assert.ok(!isRealGear('c11dt_eight_mail+8') && !isRealGear('c11dt_eight_mail+5_lb1') && !isRealGear('nai_shina'));
  assert.throws(() => assertRealEquip({ name: 'x', equip: { armor: 'c12as_mail+8' } }), /作れない/);
  // 道具の 人を 作る 所（sim-jobs の jobChar）も 止まる
  assert.throws(() => jobChar('hero', 131, 17, 'x', ['c12as_mail+8', 'c12as_shield+8']), /作れない/);
});

test('店の 物さし: 本当に 店で 売って いる 品だけ・その Lv までに 開く 店・第3部の 道具と 同じ 1か所から', () => {
  for (const id of shopIdsAt(180)) assert.ok(SOLD.has(id) && !ITEMS[id].plus && !ITEMS[id].base, `${id}: 店の 品`);
  for (const act of SHOP_ACTS) for (const id of shopUpToAct(act)) assert.ok(!ITEMS[id].plus && isRealGear(id), id);
  assert.equal(powerShop, shopUpToAct);
  assert.deepEqual(shopUpTo9('mu'), shopUpToAct('9d'));
  assert.ok(!shopIdsAt(100).some((id) => /^c1[0-2]/.test(id)), 'Lv100 の ころに 第2章の 店は まだ ない');
  assert.ok(shopIdsAt(131).includes('c12as_mail'));
});

test('★・準備の 物さし: 作れる 品だけ・★は 上から 3番め（いちばん よい 品では ない）・店より 弱く ない・準備は 鍛えられる 物だけ ＋5', () => {
  for (const job of ALL_JOBS) for (const lv of LVS) for (const kit of Object.keys(GEAR_KITS)) {
    const eq = kitGear(kit, job, lv);
    for (const s of GEAR_SLOTS) {
      if (!eq[s]) continue;
      assert.ok(isRealGear(eq[s]) && canEquip(job, eq[s]) && ITEMS[eq[s]].type === s, `${job} Lv${lv} ${kit}: ${eq[s]}`);
      if (kit !== 'prep') assert.ok(!ITEMS[eq[s]].plus, eq[s]);
      else if (ITEMS[eq[s]].plus) assert.ok(!isShopForge(eq[s]) && ITEMS[eq[s]].plus <= maxPlus(ITEMS[eq[s]].base, {}));
    }
  }
  for (const job of ['hero', 'high_priest', 'daikenja', 'god_hand']) {
    const star = starGearAt(job, 150), shop = shopGearAt(job, 150);
    for (const s of GEAR_SLOTS) {
      if (!star[s]) continue;
      const l = starIdsAt(150).filter((id) => ITEMS[id].type === s && canEquip(job, id)).map((id) => gearScore(job, ITEMS[id])).sort((a, b) => b - a);
      assert.ok(gearScore(job, ITEMS[star[s]]) <= Math.max(l[STAR_PICK - 1], shop[s] ? gearScore(job, ITEMS[shop[s]]) : 0), `${job} ${s}: いちばん よい 品では ない`);
      if (shop[s]) assert.ok(gearScore(job, ITEMS[star[s]]) >= gearScore(job, ITEMS[shop[s]]), `${job} ${s}: 店の 品より 弱く ない`);
    }
  }
});

test('道具の 書き方: 店の 品を ITEMS から じかに えらぶ 時は「＋1〜」（base）を のぞく。幕の 店の 品（c9bs_ など）は gear-kits だけが えらぶ', () => {
  const dir = new URL('../tools/', import.meta.url);
  for (const f of fs.readdirSync(dir).filter((x) => /^(sim|power-table|real-boss).*\.m?js$/.test(x))) {
    const src = fs.readFileSync(new URL(f, dir), 'utf8');
    assert.ok(!/\[a-d\]\)s_/.test(src), `${f}: 幕の 店の 品は tools/gear-kits.mjs の shopUpToAct を 使う`);
    for (const line of src.split('\n')) if (/(keys|entries)\(ITEMS\)/.test(line) && /price > 0/.test(line)) assert.ok(/!it\.base/.test(line), `${f}: ＋1〜 の 品を のぞく: ${line.slice(0, 80)}`);
  }
});
