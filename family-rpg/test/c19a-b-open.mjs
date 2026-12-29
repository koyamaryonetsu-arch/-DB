// 第6部 第2章 第1幕の 戦いと 品（c19a-b.test.js が、旗を 開けた 形で 読む。test/c19a-open-hook.mjs）※ ネタバレ注意
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Battle } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { MONSTER_FRIENDS } from '../public/js/shared/data/companions.js';
import { ENCOUNTER_TABLES, FIXED_ENCOUNTERS, ZONE_BG } from '../public/js/shared/data/encounters.js';
import { ITEMS, ITEM_KANA, PART3_LATE_ITEMS } from '../public/js/shared/data/items.js';
import { SHOPS } from '../public/js/shared/data/shops.js';
import { MAT_DROPS, monsterDrops } from '../public/js/shared/data/loot.js';
import { RECIPES } from '../public/js/shared/data/forge.js';
import { FX_BY_MAT } from '../public/js/shared/data/forge-fx.js';
import { MONSTER_RANKS } from '../public/js/shared/data/monster-ranks.js';
import { SHOP_RANK_K, SHOP_RANK_TOP } from '../public/js/shared/data/shop-rank.js';
import { BOSS_HINTS } from '../public/js/shared/data/boss-hints.js';
import '../public/js/shared/data/story-c19a.js';
import { C19A_BATTLE, C19A_BG, C19A_LV, C19A_SHOP, C19A_SHOP_OPEN, C19A_TABLE } from '../public/js/shared/maps/c19a-flags.js';
import { C19A_CHESTS, C19A_ITEM, C19A_MARK } from '../public/js/shared/maps/c19a-names.js';
import { C19A_AME, C19A_MEDAL, C19A_MINIONS, C19A_NEKO } from '../public/js/shared/data/monsters-c19a.js';
import { C19A_ABILITIES, EAT, KASA, PICK, PULL19, SKY } from '../public/js/shared/data/abilities-c19a.js';
import { C19A_CRAFT, C19A_FUN, C19A_FX_MATS, C19A_RECIPES, C19A_SHOP_ADD, C19A_SHOP_FUN, C19A_SHOP_K, ITEMS_C19A } from '../public/js/shared/data/items-c19a.js';
import { C18D_SHOP_ADD } from '../public/js/shared/data/items-c18d.js';
import { m20Def, m20Ids, M20_STAR } from '../public/js/client/render/skfx-m20.js';
import { C19_KASA, C19_TSUMU, KIT19A, POSES19A } from '../public/js/client/battle-c19a.js';
import { body18, c18After, c18Damage, c18Effect, c18Plan, c18Pub, c18Tell, c18TurnStart, conf18 } from '../public/js/shared/battle-c18.js';
import { foeDef, skDef } from '../public/js/client/render/skfx-k2.js';
import { PROPS } from '../public/js/client/render/skfx-k1-props.js';
import { BG } from '../public/js/client/render/skfx-k1-kit.js';
import { C18_CMDS, c18CmdItems, c18Mark, c18Present, c18Urgent, refresh18 } from '../public/js/client/battle-c18.js';
import { c8rCmdPick } from '../public/js/client/battle-c8r.js';
import { monState } from '../public/js/client/battle-mon-state.js';
import { lord18Phase, root19Tags } from '../public/js/client/audio-scene.js';
import { battleRain19 } from '../public/js/client/music-rain19.js';
import { paintGear } from '../public/js/client/render/gear-icon-paint.js';
import { checkFile } from '../tools/kanji-check.mjs';
const { ch9Party } = await import('../tools/sim-ch9.mjs');
const { CH18_FLAGS, CH18_IDS, ch18Run } = await import('../tools/sim-ch18.mjs');

const FLAGS = new Set(['c9_child', 'c9_act1', 'c9_song1', ...CH18_FLAGS]);
const FOUR = ['player', 'player', 'player', 'player'];
function battle(sp, { kinds = FOUR, seed = 3, auto = true, hp = null } = {}) {
  const four = ch9Party('ikizumari', 180, true);
  const allies = kinds.map((k, i) => ({ char: structuredClone(four[i % 4]), kind: k, controller: k === 'player' ? `sim${i}` : null, auto, tactics: 'balanced' }));
  const b = new Battle({ rng: makeRng(seed), boss: true, canFlee: false, allies, enemies: [sp], hooks: { leaderFlag: (f) => FLAGS.has(f), buddyName: () => 'ノッシ' } });
  if (hp) for (const a of b.allies) a.hp = a.maxHp = hp;
  return b;
}
const ev0 = () => ({ lines: [], upd: [], fx: {} });
const lines = (ev) => [...ev.lines, ...(ev.postLines || [])].join('\n');
const turn = (b) => { const c = body18(b); c.telegraph = null; c18TurnStart(b, c, ev0(), false); const t = c.telegraph; c.telegraph = null; return t; };
const use = (b, id, c = body18(b)) => { const ev = { ...ev0(), ability: id }; c18Effect(b, c, ABILITIES[id], ABILITIES[id].effect, ev); c18After(b, c, ev); return ev; };
const hit = (b, a, n = 100) => c18Damage(b, a, body18(b), n, {}, ev0());
const about = (a, k) => { const n = (a.maxHp - a.hp) / a.maxHp; return n <= k + 0.001 && n >= k * 0.93; };
const strike = (b, id, targets = []) => { const ev = { ...ev0(), ability: id, fx: { targets } }; c18After(b, body18(b), ev); return ev; }; // ボスの ふつうの 攻撃の あと
const heal = (b) => { for (const a of b.allies) { a.hp = a.maxHp; a.defending = false; } };
const no = (b, c, cmd) => { const r = b.validate(c, cmd); return r.ok ? '' : r.reason; };
const pub = (b) => c18Pub(body18(b));
const SW = 'm20n_swipe', DR = 'm20a_drop';

test('名前・魔物 8しゅ（仲間・自分だけの 技・覚え方・ランク・素材）・出る 所・背景・にげられない ボス', () => {
  assert.deepEqual(C19A_MINIONS.map((k) => MONSTERS[k].name), ['ひっつきジシ', '葉まき虫', 'ころがり草', 'たまりざや', 'かさ忘れ', '水長ぐつ', 'かげ水鳥', 'せきとめ']);
  assert.deepEqual([C19A_NEKO, C19A_AME].map((k) => MONSTERS[k].name), ['ねこそぎ', 'ながあめ']);
  assert.ok(MONSTERS.c19a_korogari.resist.fire > 1.3 && MONSTERS.c19a_kasa.resist.bolt > 1.3 && MONSTERS.c19a_nagagutu.resist.ice > 1.3 && MONSTERS.c19a_kagetori.resist.light > 1.3, '図鑑の 文の 弱点');
  for (const sp of C19A_MINIONS) {
    const m = MONSTERS[sp], f = MONSTER_FRIENDS[sp], own = f.learn.filter(([, a]) => C19A_ABILITIES[a]);
    assert.ok(m.name.length <= 8 && m.lv === C19A_LV.tane && f.rate >= 1 / 22 && f.mix.length && !f.mix.includes(m.race) && f.noFamily && MONSTER_RANKS[sp] && ITEMS[MAT_DROPS[sp][0]]?.type === 'mat' && monsterDrops(sp).length >= 3, sp);
    for (const d of Object.values(m.drops)) assert.ok(ITEMS[d[0]], `${sp} ${d[0]}`);
    assert.ok(own.length === 2 && own.some(([l]) => l <= 10) && f.learn.filter(([l]) => l <= 10).length >= 2, `${sp} Lv10 までに 2つ`);
    for (const [, a] of f.learn) assert.ok(ABILITIES[a], `${sp} ${a}`);
    for (const [, a] of own) assert.ok(skDef(a) && M20_STAR[a][0] === sp && !Object.entries(MONSTER_FRIENDS).some(([o, g]) => o !== sp && (g.learn || []).some(([, x]) => x === a)), a);
    const sum = Object.values(f.growth).reduce((a, v) => a + v, 0); assert.ok(sum >= 5.7 && sum <= 7.351, `${sp} ${sum}`);
  }
  for (const t of Object.values(C19A_TABLE)) assert.ok(new Set(ENCOUNTER_TABLES[t].flatMap((r) => r.group.map(([k]) => k))).size === 4 && ENCOUNTER_TABLES[t].length >= 6 && Object.values(C19A_BG).includes(ZONE_BG[t]), t);
  for (const [k, id] of [['neko', C19A_BATTLE.nekosogi], ['ame', C19A_BATTLE.nagaame]]) { const e = FIXED_ENCOUNTERS[id], sp = e.group[0][0]; assert.ok(e.boss && e.canFlee === false && MONSTERS[sp].lv === C19A_LV.nekosogi && MONSTERS[sp].drops.medal === C19A_MEDAL[sp] && CH18_IDS[k] === id && BOSS_HINTS[id].length === 3, k); }
});

test('ねこそぎ: 攻撃の たびに 一段 育つ・つむと 残りが 育つ・実は 次の 攻撃が 大きい（回復・守りでは 消えない）・つめない 所の 知らせ', () => {
  const b = battle(C19A_NEKO), g = body18(b), cf = conf18(C19A_NEKO, b), [p, q] = b.allies;
  assert.ok(b.mechBoss && b.tellAll && c18Tell(b) === 'nekosogi' && b.allies.every((a) => PICK.every((k) => a.abilities.includes(k)))); assert.deepEqual(pub(b).me19, [1, 1, 1]);
  assert.match(lines(strike(b, SW)), /つぼみが、ふくらんだ。/); assert.deepEqual(pub(b).me19, [2, 2, 2]);
  q.hp = Math.round(q.maxHp / 2); const t = use(b, PICK[1], p); assert.match(lines(t), new RegExp(`${p.name}は、つぼみをつんだ。\nいい香りで、少し、楽になった。`)); assert.deepEqual(pub(b).me19, [3, 0, 3]); assert.equal(q.hp, Math.round(q.maxHp / 2) + Math.round(q.maxHp * cf.bud));
  assert.equal(no(b, p, { type: 'ability', id: PICK[1] }), '今は、土だけだ'); assert.equal(no(b, p, { type: 'ability', id: PICK[0] }), '');
  const f = use(b, PICK[0], p); assert.match(lines(f), /実をつんで、食べた！\n力が、わいてくる！/); assert.deepEqual(pub(b).big19, [p.id]);
  p.defending = true; c18After(b, p, { ...ev0(), id: p.id }); assert.deepEqual(pub(b).big19, [p.id], '守っても 消えない');
  assert.equal(hit(b, q), 100); assert.equal(hit(b, p), Math.round(100 * cf.big)); c18After(b, p, { ...ev0(), id: p.id }); assert.deepEqual(pub(b).big19, []); assert.equal(hit(b, p), 100, '一回だけ');
  b.c18.s = [1, 1, 0]; assert.match(lines(use(b, PICK[0], q)), /芽をつんだ。\n残りに、養分が回った！/); assert.deepEqual(pub(b).me19, [0, 2, 0]); assert.equal(g.alive, true);
});

test('ねこそぎ: 実を のこすと ひげが のびる → 次の 番に 食べて 太る（2回まで・力が ます）→ 実の 力の 一撃で 1つ もどる。先に つめば 食べられない', () => {
  const b = battle(C19A_NEKO), g = body18(b), cf = conf18(C19A_NEKO, b), [p, q] = b.allies, r0 = g.dmgRate || 1;
  b.c18.s = [3, 0, 0]; const e = strike(b, SW); assert.match(lines(e), /根のひげが、実の方へ、のびている……。/); assert.ok(pub(b).hige19 === 0 && c18Tell(b) === 'hige19' && e.warn && e.atbAfter === -cf.wait.reach && turn(b) === EAT);
  const a = use(b, EAT); assert.match(lines(a), /ねこそぎが、実を食べた！\n体が、一回り、大きくなった！/); assert.ok(pub(b).futo19 === 1 && g.dmgRate > r0 && c18Tell(b) === 'futo19' && pub(b).me19[0] === 0);
  b.c18.s = [3, 0, 0]; b.c18.age = [1, 0, 0]; b.c18.reach = 0; use(b, EAT); const r2 = g.dmgRate; assert.equal(pub(b).futo19, 2); assert.ok(r2 > r0 * cf.fat[3][1]);
  b.c18.s = [3, 3, 3]; b.c18.age = [5, 5, 5]; strike(b, SW); assert.equal(pub(b).hige19, null, '2回 太った あとは 食べに 来ない');
  use(b, PICK[0], q); hit(b, q); const m = { ...ev0(), id: q.id }; c18After(b, q, m); assert.match(lines(m), /ねこそぎの体が、一回り、もどった！/); assert.ok(pub(b).futo19 === 1 && g.dmgRate < r2);
  b.c18.s = [0, 3, 0]; b.c18.age = [0, 1, 0]; strike(b, SW); assert.equal(pub(b).hige19, 1); use(b, PICK[1], p); assert.ok(pub(b).hige19 === null && turn(b) !== EAT);
});

test('ねこそぎ: 根くらべで 番が おくれる・半分から 一つが つぼみで 出る・1人の 時は 芽が 二つで、待つのが 長い', () => {
  const b = battle(C19A_NEKO), g = body18(b), cf = conf18(C19A_NEKO, b), [p] = b.allies; p.atb = 50; p.ready = false; assert.match(lines(strike(b, PULL19, [p.id])), new RegExp(`${p.name}は、足を取られた！`)); assert.equal(p.atb, 50 - cf.pull);
  g.hp = Math.floor(g.maxHp / 2); assert.match(lines(strike(b, SW)), /根のひげが、増えた！\n実になるのが、早くなった！/); assert.equal(pub(b).fast18, 1);
  b.c18.s = [0, 0, 0]; strike(b, SW); assert.deepEqual([...pub(b).me19].sort(), [1, 1, 2]); assert.ok(!/増えた/.test(lines(strike(b, SW))), '1回だけ');
  const one = battle(C19A_NEKO, { kinds: ['player'] }), [a] = one.allies; assert.deepEqual(pub(one).me19, [1, -1, 1]); assert.equal(no(one, a, { type: 'ability', id: PICK[1] }), 'そこには、無い');
  one.c18.s = [2, -1, 0]; strike(one, SW); assert.equal(pub(one).hige19, null); strike(one, SW); assert.equal(pub(one).hige19, null); strike(one, SW); assert.equal(pub(one).hige19, 0);
});

test('ながあめ: 空が 三つ 見える・かさは 二つの 空の 間 開く・いちばん 弱った 人が 入る・どしゃ降りが 四分の一', () => {
  const b = battle(C19A_AME), cf = conf18(C19A_AME, b), [p, q, r] = b.allies; assert.deepEqual(pub(b).sky19.slice(0, 2), ['ko', 'zaa']); assert.equal(pub(b).sky19.length, 3);
  heal(b); q.hp = Math.round(q.maxHp * 0.7); const o = use(b, KASA, p); assert.match(lines(o), new RegExp(`${p.name}は、かさを開いた！\n${q.name}が、入った。`)); assert.deepEqual(pub(b).kasa19, { [p.id]: { left: 2, in: q.id } }); assert.equal(no(b, p, { type: 'ability', id: KASA }), 'まだ、開いている');
  strike(b, DR); assert.ok(pub(b).soon19 === 1 && turn(b) === SKY.zaa); heal(b); for (const a of b.allies) a.status = {}; b.c18.sky = ['ko', 'zaa', 'ko']; const z = use(b, SKY.zaa); assert.match(lines(z), /どしゃ降りになった！/); const k = cf.zaa[3];
  assert.ok(about(r, k) && about(p, k * cf.inside) && about(q, k * cf.inside), `${[p, q, r].map((a) => 1 - a.hp / a.maxHp)}`); assert.ok(c18Tell(b) === 'zaa19' && pub(b).kasa19[p.id].left === 1);
  b.c18.sky = ['zaa', 'ko', 'ko']; assert.match(lines(use(b, SKY.ko)), /^小雨が、降っている。[\s\S]*かさが、すぼんだ。/); assert.deepEqual(pub(b).kasa19, {}); assert.equal(no(b, p, { type: 'ability', id: KASA }), '');
});

test('ながあめ: 雷は 開いた かさに 落ちる（隣は しびれる・すぼむ）・だれも 開いて いなければ ながあめに（1回 休み・よく 効く）・晴れ間', () => {
  const b = battle(C19A_AME), g = body18(b), cf = conf18(C19A_AME, b), [p, q, r] = b.allies; heal(b); use(b, KASA, p); const by = b.get(pub(b).kasa19[p.id].in); by.atb = 40; by.ready = false;
  b.c18.sky = ['ko', 'kami', 'ko']; const e = use(b, SKY.kami); assert.match(lines(e), new RegExp(`雷が、落ちた！\n${p.name}のかさに、落ちた！`)); assert.match(lines(e), new RegExp(`${by.name}は、しびれた！`)); assert.ok(about(p, cf.kami[3]) && about(by, 0) && by.atb === 40 - cf.by && !Object.keys(pub(b).kasa19).length && pub(b).ochi19 === 0);
  heal(b); g.hp = g.maxHp; b.c18.sky = ['ko', 'kami', 'ko']; const f = use(b, SKY.kami); assert.match(lines(f), /一番高い、ながあめに、落ちた！/); assert.ok(b.allies.every((a) => a.hp === a.maxHp) && g.hp === g.maxHp - Math.round(g.maxHp * cf.self) && pub(b).ochi19 === 1 && c18Tell(b) === 'kami19' && f.atbAfter === -cf.wait.rest && hit(b, r) === Math.round(100 * cf.hit.down));
  strike(b, DR); assert.equal(pub(b).ochi19, 0); b.c18.sky = ['ko', 'hare', 'ko']; assert.match(lines(use(b, SKY.hare)), /雲が、切れた！\n今なら、よく効く！/); assert.ok(hit(b, q) === Math.round(100 * cf.hit.hare) && c18Tell(b) === 'hare19'); strike(b, DR); assert.equal(hit(b, q), Math.round(100 * cf.hit.hare), '次の 空まで');
  g.hp = 5; b.c18.sky = ['ko', 'kami', 'ko']; use(b, SKY.kami); assert.ok(g.hp >= 1 && !b.c18.won, '雷では 終わらない');
});

test('ながあめ: 空の 決まり（続かない・晴れ間が かならず 来る）・半分から 二つ 続けて 移る・倒れた 人の かさは とじる', () => {
  const seen = { ko: 0, zaa: 0, kami: 0, hare: 0 }; for (let s = 1; s <= 12; s++) { const b = battle(C19A_AME, { seed: s * 77 }); let dry = 0, last = 'ko', zk = 9; for (let i = 0; i < 40; i++) { heal(b); b.c18.kasa = {}; const n = b.c18.sky[1]; use(b, SKY[n]); seen[n]++; if (n !== 'ko') assert.notEqual(n, last); if (last === 'zaa') { if (n === 'kami') { assert.ok(zk >= 2, '落とし穴は 三回に 一回まで'); zk = 0; } else zk++; } dry = n === 'hare' ? 0 : dry + 1; assert.ok(dry <= 7, `${dry}`); last = n; } }
  assert.ok(Object.values(seen).every((n) => n > 40), JSON.stringify(seen));
  const b = battle(C19A_AME), g = body18(b), [p, q] = b.allies; heal(b); use(b, SKY[b.c18.sky[1]]); assert.equal(turn(b), null, 'ふつうは 交代'); g.hp = Math.floor(g.maxHp / 2); assert.match(lines(strike(b, DR)), /雲が、低くなった！\n空の移りが、早くなる！/); let two = 0; for (let i = 0; i < 6; i++) { heal(b); g.hp = Math.floor(g.maxHp / 2); use(b, SKY[b.c18.sky[1]]); if (turn(b)) two++; else strike(b, DR); } assert.ok(two >= 2 && two <= 4, `${two}`);
  heal(b); b.c18.kasa = {}; use(b, KASA, p); p.alive = false; p.hp = 0; c18After(b, q, { ...ev0(), id: q.id }); assert.deepEqual(pub(b).kasa19, {});
});

test('オート: 実は 力の 強い 1人が つむ・家族が つむ 番は つまない・ひげの あとは かならず だれか・かさは 次が どしゃ降りで その次が 雷で ない 時だけ', () => {
  const none = () => ({ type: 'attack' }), C4 = ['companion', 'companion', 'companion', 'companion'], pickers = (b) => b.allies.filter((a) => !a.controller || a.auto).filter((a) => PICK.includes(c18Plan(b, a, none)?.id));
  const n = battle(C19A_NEKO, { kinds: C4 }); heal(n); assert.equal(pickers(n).length, 0, '芽は つまない'); n.c18.s = [3, 1, 0]; assert.equal(pickers(n).length, 1); n.c18.big[pickers(n)[0].id] = 1; assert.equal(pickers(n).length, 1, 'もう 力を 持つ 人は つまない');
  const m = battle(C19A_NEKO, { kinds: ['player', 'companion', 'companion', 'companion'], auto: false }); heal(m); for (const a of m.allies.slice(1)) { a.auto = true; a.atb = 90; } m.c18.s = [3, 1, 0]; assert.equal(pickers(m).length, 1); m.c18.mine = 1; assert.equal(pickers(m).length, 0); m.c18.reach = 0; assert.equal(pickers(m).length, 1);
  const b = battle(C19A_AME, { kinds: C4 }), open = () => b.allies.filter((a) => c18Plan(b, a, none)?.id === KASA).length; heal(b); b.c18.hits = 0; b.c18.sky = ['ko', 'zaa', 'ko']; assert.ok(open() >= 1); b.c18.sky = ['ko', 'zaa', 'kami']; assert.equal(open(), 0); b.c18.sky = ['ko', 'kami', 'ko']; assert.equal(open(), 0);
});

test('たおさない: 勝ちの 言葉・「倒した」と 言わない・最初の 一手は おくれる', () => {
  for (const [sp, re] of [[C19A_NEKO, /ねこそぎの、ひげが、\n土を、放した。/], [C19A_AME, /ながあめが、うすく、\nほどけて行く……。/]]) {
    const b = battle(sp), g = body18(b), ev = ev0(); assert.ok(g.atb <= -160, sp); c18Damage(b, b.allies[0], g, 9999999, {}, ev);
    assert.ok(b.c18.won && b.pendingEnd.outcome === 'win' && b.killed.includes(sp) && pub(b).down18 === 1 && c18Tell(b) === null); assert.ok(!/倒し|たおし|やっつけ/.test(lines(ev)) && re.test(lines(ev)), lines(ev));
  }
});

test('品: 店の ランク 30（10こ）・合わせの品 2つ・見た目 4こ（強さ なし・売れない）・素材・店・宝箱に 装備は 無い', () => {
  assert.ok(C19A_SHOP_ADD.length === 10 && C19A_CRAFT.length === 2 && SHOP_RANK_TOP === 30 && C19A_SHOP_OPEN === C19A_MARK.t1); assert.deepEqual(SHOP_RANK_K[30], C19A_SHOP_K); assert.ok(C19A_SHOP_K.lo >= SHOP_RANK_K[29].lo);
  const names = Object.values(ITEMS).map((x) => x.name);
  for (const id of Object.keys(ITEMS_C19A)) { assert.ok(ITEMS[id] && ITEM_KANA[id] && PART3_LATE_ITEMS.has(id) && ITEMS[id].name.length <= 11 && names.filter((n) => n === ITEMS[id].name).length === 1, id); if (ITEMS[id].type !== 'mat') assert.ok(paintGear(id, 48), id); }
  for (const id of C19A_SHOP_ADD) { const it = ITEMS[id]; assert.ok(it.rank === 10 && it.rarity === 0 && it.price >= 103000 && it.price <= 110000 && Object.keys(it.bonus).length && (it.fx || it.resist), id); if (it.type === 'weapon') assert.ok(it.atk <= Math.max(...Object.values(ITEMS).filter((x) => x.type === 'weapon' && x.cat === it.cat && x.rarity === 5).map((x) => x.atk)), id); }
  assert.deepEqual([...C19A_FUN].sort(), ['c19af_akari', 'c19af_kanmuri', 'c19af_maekake', 'c19af_ooba']);
  for (const id of C19A_FUN) { const it = ITEMS[id], shop = C19A_SHOP_FUN.includes(id); assert.ok(!it.sell && !!it.unique === !shop && (it.price > 0) === shop && !it.atk && !it.def && !Object.keys(it.bonus || {}).length && !it.fx && !it.resist, id); }
  for (const m of Object.keys(C19A_FX_MATS)) assert.ok(ITEMS[m].type === 'mat' && FX_BY_MAT[m], m);
  for (const r of C19A_RECIPES) assert.ok(RECIPES.some((x) => x.id === r.id) && r.mats.every(([m, n]) => ITEMS[m] && n > 0), r.id);
  assert.ok([...C19A_SHOP_ADD, ...C19A_SHOP_FUN, ...C18D_SHOP_ADD].every((id) => SHOPS[C19A_SHOP].items.includes(id)));
  const box = Object.values(C19A_CHESTS); assert.ok(box.length === 12 && box.every((c) => c.gold > 0 || (['mat', 'item'].includes(ITEMS[c.item]?.type) || !['weapon', 'armor', 'head', 'shield', 'acc'].includes(ITEMS[c.item]?.type)) && c.n > 0) && box.filter((c) => [C19A_ITEM.hige, C19A_ITEM.ito].includes(c.item)).length === 5);
});

const N0 = { id: 'e0', species: C19A_NEKO, alive: true, c18Kind: 'nekosogi', me19: [1, 1, 1], hige19: null, futo19: 0, big19: [], tsumu19: {}, fast18: 0, open18: 0, down18: 0 };
const A0 = { id: 'e0', species: C19A_AME, alive: true, c18Kind: 'nagaame', sky19: ['ko', 'zaa', 'ko'], kasa19: {}, hiraku19: [], ochi19: 0, soon19: 0, open18: 0, fast18: 0, down18: 0 };
const NS = [N0, { ...N0, me19: [0, 0, 0] }, { ...N0, me19: [2, 0, 1] }, { ...N0, me19: [3, 1, 0] }, { ...N0, me19: [3, 1, 0], hige19: 0 }, { ...N0, me19: [3, 1, 0], hige19: 0, tsumu19: { 0: 'a1' } }, { ...N0, big19: ['a0'] }, { ...N0, futo19: 1 }, { ...N0, futo19: 2, fast18: 1 }, { ...N0, me19: [2, -1, 3] }];
const AS = [A0, { ...A0, soon19: 1 }, { ...A0, sky19: ['ko', 'zaa', 'kami'] }, { ...A0, sky19: ['zaa', 'kami', 'ko'] }, { ...A0, sky19: ['zaa', 'kami', 'ko'], kasa19: { a0: { in: 'a1', left: 1 } } }, { ...A0, sky19: ['zaa', 'kami', 'ko'], kasa19: { a1: { in: null, left: 1 } } }, { ...A0, kasa19: { a0: { in: null, left: 2 } } }, { ...A0, kasa19: { a1: { in: 'a0', left: 2 } } }, { ...A0, hiraku19: ['a1'] }, { ...A0, sky19: ['kami', 'ko', 'hare'], ochi19: 1, open18: 1 }, { ...A0, sky19: ['hare', 'zaa', 'ko'], open18: 1 }, { ...A0, sky19: ['hare', 'ko', 'zaa'], open18: 1, soon19: 1 }, { ...A0, sky19: ['ko', 'hare', 'ko'], fast18: 1 }];
test('がめん: どの 番にも 一行が 出る（48字まで）・札と 知らせは 16字まで・つむ所の まど・姿の 絵', () => {
  const me = { id: 'a0', abilities: [] }, sent = [], who = new Map([['a1', { id: 'a1', name: 'さくらこひめ' }]]), menus = []; let foe = N0;
  const sc = { allies: () => [], send: (m) => sent.push(m), c: who, enemies: () => [foe], info() {}, openCommand() {}, showMenu(items, pick, back, title, hover, start) { this.menu = { idx: start }; menus.push({ items, pick, title, start }); } }, see = (o) => { foe = o; return c18CmdItems(sc, me); };
  for (const x of [...NS, ...AS]) { const r = see(x), m = c18Mark(x, sc); assert.ok(r.info && [...r.info].length <= 48 && !r.info.includes('\n'), `${r.info}`); assert.ok(m && [...m.text].length <= 16 && (!m.art || PROPS[m.art]), m?.text); }
  for (const x of NS) { const [i] = see(x).items; assert.ok(i.value === C19_TSUMU && i.disabled === !x.me19.some((v) => v > 0)); assert.equal(c18Urgent(sc, me), x.hige19 != null && !Object.keys(x.tsumu19).length); }
  for (const x of AS) { const [i] = see(x).items; assert.ok(i.value === C19_KASA && i.disabled === !!x.kasa19.a0); }
  assert.match(see(N0).info, /一つつむと、残りが育つ。実をつめば、次の一撃が大きい。/); assert.match(see(AS[12]).info, /かさは、二つの空の間、開いたまま。雷は、開いたかさに、落ちる。/); assert.match(see(NS[5]).info, /さくらこひめが、左の実を/); assert.match(see(AS[5]).info, /さくらこひめのかさに/);
  see(NS[4]); c8rCmdPick(sc, me, C19_TSUMU); let q = menus.at(-1); assert.ok(q.title === 'どこをつむ？' && q.items.length === 3 && q.start === 0 && q.items[2].disabled && q.items.every((i) => i.info && [...i.info].length <= 48)); q.pick(q.items[0]); assert.deepEqual(sent.at(-1), { type: 'ability', id: PICK[0] });
  see(NS[9]); c8rCmdPick(sc, me, C19_TSUMU); q = menus.at(-1); assert.ok(q.items.length === 2 && q.start === 1); q.pick(q.items[1]); assert.deepEqual(sent.at(-1), { type: 'ability', id: PICK[2] });
  see(A0); c8rCmdPick(sc, me, C19_KASA); assert.deepEqual(sent.at(-1), { type: 'ability', id: KASA });
  const js = readFileSync(new URL('../public/js/client/battle.js', import.meta.url), 'utf8'); for (const v of C18_CMDS) assert.ok(js.includes(`case '${v}':`), v);
  let open = 0; const s2 = { c: who, myActor: me, menu: {}, cmdEl: { querySelector: () => ({ textContent: 'ゆうたはどうする？' }) }, openCommand: () => open++, info() {} }; refresh18(s2, N0); assert.ok(!refresh18(s2, N0) && refresh18(s2, NS[4]) && open === 1);
  const out = [], scene = { game: { audio: { sfx() {} } }, banner: (t) => out.push(t), c: new Map(), shake() {} };
  const evs = [...['nekosogi', 'nagaame'].map((kind) => ({ c18Down: { kind } })), { c19nEat: { grow: 1 } }, { c19nEat: { grow: 2 } }, { c19nBig: {} }, { c19nPick: { v: 3 } }, { c19nFast: {} }, { c19nReach: { spot: 0 } }, { c19aSky: { now: 'kami', hit: 'e0' } }, { c19aSky: { now: 'kami', hit: null } }, { c19aSky: { now: 'zaa' } }, { c19aSky: { now: 'hare' } }, { c19aFast: {} }];
  for (const ev of evs) c18Present(scene, ev);
  assert.equal(out.length, evs.length); for (const t of out) assert.ok([...t].length <= 16, t);
  assert.deepEqual([N0, NS[7], NS[8], { ...N0, fast18: 1 }, A0, AS[3], AS[9], AS[10], { ...A0, fast18: 1 }, { ...AS[3], fast18: 1 }].map((x) => monState(x, () => true)?.sp || x.species), [C19A_NEKO, `${C19A_NEKO}~futo`, `${C19A_NEKO}~higefuto2`, `${C19A_NEKO}~hige`, C19A_AME, `${C19A_AME}~zaa`, `${C19A_AME}~kami`, `${C19A_AME}~hare`, `${C19A_AME}~hiku`, `${C19A_AME}~hikuzaa`]);
  assert.deepEqual([N0, A0].map((x) => monState({ ...x, down18: 1 }, () => true).sp), [`${C19A_NEKO}~tome`, `${C19A_AME}~tome`]); assert.ok(POSES19A.nagaame.length === 8 && POSES19A.nekosogi.length === 6 && KIT19A.nekosogi);
});

test('技の 絵（主役・小物・景色が そろう）・文字', () => {
  const mine = [...PICK, KASA]; for (const a of Object.keys(C19A_ABILITIES)) assert.ok(m20Def(a) && (mine.includes(a) || foeDef(a, false)), a);
  assert.equal(m20Ids().length, Object.keys(C19A_ABILITIES).length);
  for (const a of m20Ids()) { const d = m20Def(a); assert.ok(MONSTERS[M20_STAR[a][0]] && BG[d.row.bg] && d.row.len <= 1700 && d.row.h >= 300 && d.row.h <= 800, `${a} ${d.row.bg} ${d.row.len} ${d.row.h}`); }
  for (const f of ['skfx-m20', '../battle-c19a']) { const src = readFileSync(new URL(`../public/js/client/render/${f}.js`, import.meta.url), 'utf8'); for (const [, n] of src.matchAll(/'(m20[a-z]+)'/g)) assert.ok(PROPS[n] || BG[n], n); }
  for (const f of [...['monsters', 'abilities', 'encounters', 'companions', 'items'].map((k) => `shared/data/${k}-c19a.js`), 'shared/battle-c19a.js', 'client/battle-c19a.js', 'client/render/skfx-m20.js', 'client/render/skfx-m20-mons.js']) { const res = checkFile(new URL(`../public/js/${f}`, import.meta.url).pathname).filter((x) => x.kind !== 'kana'); assert.deepEqual(res, [], `${f}: ${JSON.stringify(res.slice(0, 6))}`); }
});

test('強さ: 知って いる 4人・完全オート・1人だけ で 勝てる。長さは 11分 いない', { skip: !!process.env.NO_POWER }, () => {
  for (const boss of ['neko', 'ame']) for (const [party, mode] of [['p4', 'know'], ['p4', 'auto'], ['solo', 'know']]) {
    const l = [0, 1, 2, 3, 4, 5].map((i) => ch18Run(boss, undefined, mode, 9090 + i * 7919, { party }));
    assert.ok(l.some((r) => r.outcome === 'win') && l.every((r) => r.seconds <= 660), `${boss} ${party} ${mode} ${l.map((r) => `${r.outcome} ${Math.round(r.seconds)}`)}`);
  }
});

test('番: ひげが のびてから 食べるまでに 2人 いじょう・空が 移ってから 次の 空までに 3人 いじょうの 番が 来る', () => {
  for (const [sp, on, off] of [[C19A_NEKO, (e) => e.c19nReach, () => true], [C19A_AME, (e) => e.c19aSky?.now === 'ko' || e.c19aSky?.now === 'hare', (e) => e.c19aSky]]) {
    const w = battle(sp, { hp: 99999 }), seen = new Set(); let live = false, n = 0; for (const a of w.allies) a.abilities = a.abilities.filter((k) => !PICK.includes(k) && k !== KASA);
    for (let i = 0; i < 40000 && n < 4; i++) for (const e of w.tick(50)) { if (e.t !== 'act') continue; if (e.id === body18(w).id) { if (live && off(e)) { assert.ok(seen.size >= (sp === C19A_NEKO ? 2 : 3), `${sp} 番が 来ない 人 ${[...seen]}`); n++; live = false; } if (on(e)) { live = true; seen.clear(); } } else if (live) seen.add(e.id); for (const a of w.allies) { a.hp = a.maxHp; a.alive = true; } body18(w).hp = body18(w).maxHp; if (w.c18.grow > 1) w.c18.grow = 0; }
    assert.ok(n >= 1, `${sp} ${n}`);
  }
});

test('曲の 合図: 本物の 戦いの 印を、曲の 側が そのまま 読める（決着の 後は 重ねの 音が 残らない）', () => {
  const foe = (b) => [{ side: 'enemy', ...pub(b) }], T = (b) => root19Tags(foe(b)), P = (b) => lord18Phase(foe(b), 'c19_boss');
  const n = battle(C19A_NEKO); n.c18.s = [1, 3, 0]; n.c18.reach = 1; assert.deepEqual(T(n), ['me1', 'me2', 'mi2', 'hige']); assert.equal(P(n), 0);
  n.c18.reach = null; n.c18.big[n.allies[0].id] = 1; n.c18.fast = 1; assert.deepEqual(T(n), ['me1', 'me2', 'mi2', 'big']); assert.equal(P(n), 2);
  n.c18.won = true; assert.deepEqual(T(n), []); assert.equal(P(n), 3);
  const a = battle(C19A_AME), wet = () => battleRain19(foe(a))[0]; a.c18.sky = ['ko', 'kami', 'zaa']; assert.deepEqual(T(a), ['kami']); const ko = wet(); a.c18.sky = ['zaa', 'ko', 'hare']; assert.deepEqual(T(a), ['zaa']); assert.ok(wet() > ko && P(a) === 0);
  a.c18.sky = ['hare', 'ko', 'ko']; assert.ok(wet() === 0 && P(a) === 1); a.c18.sky = ['ko', 'ko', 'ko']; a.c18.down = 1; assert.equal(P(a), 1, '雷が ながあめに 落ちた'); a.c18.won = true; assert.deepEqual(T(a), []); assert.equal(P(a), 3);
});
