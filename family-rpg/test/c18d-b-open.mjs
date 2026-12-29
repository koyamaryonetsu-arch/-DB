// 第6部 第1章 第4幕の 戦いと 品（c18d-b.test.js が、旗を 開けた 形で 読む。test/c18d-open-hook.mjs）※ ネタバレ注意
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
import { BOSS_HINTS, BOSS_HINT_WHO, PARTY_NOTE } from '../public/js/shared/data/boss-hints.js';
import { MAPS, canStand, isBlocked } from '../public/js/shared/maps/index.js';
import { retrySpot, bossHintSteps, partyNote, HINT_VOICE } from '../public/js/shared/world/boss-hints.js';
import { C18D_BATTLE, C18D_BG, C18D_LV, C18D_SHOP, C18D_TABLE } from '../public/js/shared/maps/c18d-flags.js';
import { C18D_IKI, C18D_KARI, C18D_MEDAL, C18D_MINIONS, C18D_OOIKI } from '../public/js/shared/data/monsters-c18d.js';
import { BLOW, C18D_ABILITIES, CLIMB, ENTER, HEAVY, ROAR, SHIFT, SNORE, STILL } from '../public/js/shared/data/abilities-c18d.js';
import { C18D_CRAFT, C18D_FUN, C18D_FX_MATS, C18D_RECIPES, C18D_SHOP_ADD, C18D_SHOP_K, ITEMS_C18D } from '../public/js/shared/data/items-c18d.js';
import { C18C_SHOP_ADD } from '../public/js/shared/data/items-c18c.js';
import { m19Def, m19Ids, M19_STAR } from '../public/js/client/render/skfx-m19.js';
import { C18_BLOW, C18_ENTER, KIT18D } from '../public/js/client/battle-c18d.js';
import { body18, c18After, c18Damage, c18Effect, c18Plan, c18Pub, c18Tell, c18TurnStart, conf18, needs18 } from '../public/js/shared/battle-c18.js';
import { foeDef, skDef } from '../public/js/client/render/skfx-k2.js';
import { PROPS } from '../public/js/client/render/skfx-k1-props.js';
import { BG } from '../public/js/client/render/skfx-k1-kit.js';
import { C18_CMDS, c18CmdItems, c18Mark, c18Present, c18Urgent, refresh18 } from '../public/js/client/battle-c18.js';
import { c8rCmdPick } from '../public/js/client/battle-c8r.js';
import { monState } from '../public/js/client/battle-mon-state.js';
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
const ev0 = () => ({ lines: [], upd: [], fx: {} }); // results は まだ 無い 事が ある
const lines = (ev) => [...ev.lines, ...(ev.postLines || [])].join('\n');
const turn = (b) => { const c = body18(b); c.telegraph = null; c18TurnStart(b, c, ev0(), false); const t = c.telegraph; c.telegraph = null; return t; };
const use = (b, id, c = body18(b)) => { const ev = { ...ev0(), ability: id }; c18Effect(b, c, ABILITIES[id], ABILITIES[id].effect, ev); c18After(b, c, ev); return ev; };
const hit = (b, a, n = 100) => c18Damage(b, a, body18(b), n, {}, ev0());
const about = (a, k) => { const n = (a.maxHp - a.hp) / a.maxHp; return n <= k + 0.001 && n >= k * 0.93; }; // 守りの 品や 職業で、少し 軽く なる 人が いる
const strike = (b, id) => { const ev = { ...ev0(), ability: id }; c18After(b, body18(b), ev); return ev; }; // ボスの ふつうの 攻撃の あと
const heal = (b) => { for (const a of b.allies) { a.hp = a.maxHp; a.defending = false; } };
const no = (b, c, cmd) => { const r = b.validate(c, cmd); return r.ok ? '' : r.reason; };

test('名前・魔物 6しゅ（仲間・自分だけの 技・覚え方・ランク・素材）・出る 所・背景・にげられるか', () => {
  assert.deepEqual(C18D_MINIONS.map((k) => MONSTERS[k].name), ['空き巣グモ', '枝ひろい', '羽ぬけ', '殻かぶり', '年輪うず', '葉ずれ']);
  assert.deepEqual([C18D_KARI, C18D_IKI, C18D_OOIKI].map((k) => MONSTERS[k].name), ['借り巣', '息づまり', '大息づまり']);
  assert.ok(MONSTERS.c18d_eda.resist.fire > 1.3 && MONSTERS.c18d_eda.race === 'beast' && MONSTERS.c18d_hane.race !== 'bird');
  for (const sp of C18D_MINIONS) {
    const m = MONSTERS[sp], f = MONSTER_FRIENDS[sp], own = f.learn.filter(([, a]) => C18D_ABILITIES[a]);
    assert.ok(m.name.length <= 8 && m.lv === C18D_LV.nest && f.rate >= 1 / 22 && f.mix.length && !f.mix.includes(m.race) && f.noFamily && MONSTER_RANKS[sp] && ITEMS[MAT_DROPS[sp][0]]?.type === 'mat' && monsterDrops(sp).length >= 3, sp);
    for (const d of Object.values(m.drops)) assert.ok(ITEMS[d[0]], `${sp} ${d[0]}`);
    assert.ok(own.length === 2 && own.some(([l]) => l <= 10) && f.learn.filter(([l]) => l <= 10).length >= 2, `${sp} Lv10 までに 2つ`);
    for (const [, a] of f.learn) assert.ok(ABILITIES[a], `${sp} ${a}`);
    for (const [, a] of own) assert.ok(skDef(a) && M19_STAR[a][0] === sp && !Object.entries(MONSTER_FRIENDS).some(([o, g]) => o !== sp && (g.learn || []).some(([, x]) => x === a)), a);
    const sum = Object.values(f.growth).reduce((a, v) => a + v, 0); assert.ok(sum >= 5.7 && sum <= 7.351, `${sp} ${sum}`);
  }
  const kinds = (t) => new Set(ENCOUNTER_TABLES[t].flatMap((r) => r.group.map(([k]) => k))).size; assert.ok(kinds(C18D_TABLE.nest) === 4 && kinds(C18D_TABLE.trunk) === 2);
  for (const t of Object.values(C18D_TABLE)) assert.ok(ENCOUNTER_TABLES[t].length >= 6 && Object.values(C18D_BG).includes(ZONE_BG[t]), t);
  for (const [k, id] of Object.entries(C18D_BATTLE)) { const e = FIXED_ENCOUNTERS[id], sp = e.group[0][0]; assert.ok(e.boss && e.canFlee === (k === 'ooiki') && MONSTERS[sp].lv === C18D_LV[k] && MONSTERS[sp].drops.medal === C18D_MEDAL[sp] && CH18_IDS[k] === id, k); }
});

const mine = (b, id) => c18Pub(body18(b)).mune18[id];
test('借り巣: 打つ → 枝が ゆれる → 移る。先に 入ると 入れない・細い枝で ふさぐと 折れて 落ちる（今だ）→ 登って もどる', () => {
  const b = battle(C18D_KARI), g = body18(b), cf = conf18(C18D_KARI, b), [p, q] = b.allies;
  assert.ok(b.mechBoss && b.tellAll && c18Tell(b) === 'karisu' && b.allies.every((a) => a.abilities.includes(ENTER)) && b.c18.at === 'ha');
  assert.equal(no(b, p, { type: 'ability', id: ENTER }), '枝は、ゆれていない'); assert.equal(hit(b, p), Math.round(100 * cf.hit.ha)); assert.equal(turn(b), null);
  const e = strike(b, 'm19k_peck'); assert.match(lines(e), /の巣の枝が、ゆれた！/); assert.ok(b.c18.route.length === 1 && b.c18.route[0] !== 'ha' && e.atbAfter === -cf.wait.sway && turn(b) === SHIFT && no(b, p, { type: 'ability', id: ENTER }) === '');
  // 太い枝が ゆれた → 先に 入る → 別の 巣（細い枝）へ
  b.c18.route = ['futoi']; heal(b); const i = use(b, ENTER, p); assert.match(lines(i), new RegExp(`${p.name}は、太い枝の巣へ、飛び込んだ！\n借り巣は、入れない。`));
  assert.ok(c18Pub(g).shut18d.futoi === p.id && no(b, q, { type: 'ability', id: ENTER }) === 'もう、ふさいでいる');
  const m = use(b, SHIFT); assert.match(lines(m), new RegExp(`${p.name}を、つつき出した！`)); assert.ok(b.c18.at === 'hoso' && b.c18.creak === 1 && c18Tell(b) === 'asai18' && about(p, cf.poke.k[3]) && about(q, 0) && !Object.keys(c18Pub(g).shut18d).length);
  assert.equal(hit(b, q), Math.round(100 * cf.hit.hoso));
  // 細い枝に いる 時に ふさぐ → 折れる
  strike(b, 'm19k_peck'); b.c18.route = ['futoi']; use(b, ENTER, q); const f = use(b, SHIFT); assert.match(lines(f), /枝が、折れた！\n借り巣は、真っ逆さまだ！/);
  assert.ok(f.c18kFall && c18Pub(g).fell18 === 1 && c18Pub(g).open18 === 1 && c18Pub(g).at18 === null && c18Tell(b) === 'ochi18' && hit(b, p) === Math.round(100 * cf.hit.ochi) && f.atbAfter === -cf.wait.fall);
  assert.ok(cf.hit.futoi < cf.hit.ha && cf.hit.ha < cf.hit.hoso && cf.hit.hoso < cf.hit.ochi);
  assert.equal(turn(b), CLIMB); use(b, CLIMB); assert.ok(b.c18.at === 'ha' && !b.c18.fell && turn(b) === null);
});

test('借り巣: ふさがなければ ゆれた 巣へ・深い 巣ほど 羽が 重い（細い枝では 降らない）・半分から 二つ 先まで・1人の 時は フウラ・倒れたら 空く', () => {
  const b = battle(C18D_KARI), cf = conf18(C18D_KARI, b), [p, q] = b.allies;
  for (const [n, k] of [['futoi', cf.drop.futoi[3]], ['ha', cf.drop.ha[3]], ['hoso', 0]]) { b.c18.at = n === 'ha' ? 'futoi' : 'ha'; b.c18.route = [n]; b.c18.phase = 'move'; heal(b); const e = use(b, SHIFT); assert.ok(b.c18.at === n && about(p, k) && /へ、移った！/.test(lines(e)) && /羽が、降って来た/.test(lines(e)) === k > 0, n); }
  assert.ok(cf.drop.futoi[3] > cf.drop.ha[3]);
  b.c18.at = 'ha'; b.c18.route = ['futoi']; use(b, ENTER, p); p.alive = false; p.hp = 0; assert.deepEqual(c18Pub(body18(b)).shut18d, {}); assert.equal(no(b, q, { type: 'ability', id: ENTER }), ''); p.alive = true; p.hp = p.maxHp;
  body18(b).hp = Math.floor(body18(b).maxHp / 2); b.c18.route = []; b.c18.shut = {}; const e = strike(b, 'm19k_peck'); assert.match(lines(e), /二つ先の巣まで、見ている/); assert.ok(b.c18.route.length === 2 && b.c18.route[0] !== b.c18.route[1] && /（その次だ）/.test(lines(e)));
  assert.ok(!/見ている/.test(lines(strike(b, 'm19k_peck'))), '1回だけ');
  use(b, ENTER, p); assert.equal(no(b, q, { type: 'ability', id: ENTER }), '', '二つめも ふさげる'); use(b, ENTER, q); assert.equal(Object.keys(b.c18.shut).length, 2);
  const one = battle(C18D_KARI, { kinds: ['player'] }); let bird = 0; for (let i = 0; i < 40; i++) { one.c18.route = []; one.c18.shut = {}; one.c18.at = 'ha'; if (/フウラが、太い枝に、止まった/.test(lines(strike(one, 'm19k_peck')))) { bird++; assert.equal(c18Pub(body18(one)).fuura18, 1); use(one, SHIFT); assert.notEqual(one.c18.at, 'futoi'); } }
  assert.ok(bird > 3 && bird < 30);
});

test('息づまり: ボスが 動くたび 1つ たまる・守れば 入らない・吐くと 数だけ 強く、みんなの 攻撃が よく効く・四つ目で むせる', () => {
  const b = battle(C18D_IKI), g = body18(b), cf = conf18(C18D_IKI, b), [p, q, r] = b.allies;
  assert.equal(no(b, p, { type: 'ability', id: BLOW }), 'まだ、風が無い'); assert.equal(hit(b, p), Math.round(100 * cf.shut));
  q.defending = true; assert.match(lines(strike(b, 'm19i_knob')), /古い風が、みんなの胸に、入って来た。/); assert.ok(mine(b, p.id) === 1 && mine(b, q.id) === 0);
  const dmg = [], gain = []; for (const n of [1, 2, 3]) { b.c18.mune[p.id] = n; b.c18.blew = null; g.hp = g.maxHp; const e = use(b, BLOW, p); dmg.push(g.maxHp - g.hp); gain.push(hit(b, r)); assert.match(lines(e), [/ふう、と吐いた/, /強く吐き返した/, /胸いっぱいの風を、吐き返した/][n - 1]); assert.ok(mine(b, p.id) === 0 && c18Pub(g).blew18 === p.id && c18Pub(g).loose18 === n); }
  assert.ok(dmg[0] < dmg[1] && dmg[1] < dmg[2] && gain[0] < gain[1] && gain[1] < gain[2] && dmg[2] === Math.round(g.maxHp * cf.blow.k[2]), `${dmg} ${gain}`); assert.equal(c18Tell(b), 'yurumu18');
  heal(b); b.c18.mune = { [p.id]: 3, [q.id]: 3 }; q.defending = true; const e = strike(b, 'm19i_knob'); assert.match(lines(e), new RegExp(`${p.name}は、こらえきれず、むせた！\n風が、あふれ出す！`));
  assert.ok(about(r, cf.choke[0]) && mine(b, p.id) === 0 && mine(b, q.id) === 3 && c18Pub(g).loose18 === 0 && c18Pub(g).blew18 === null, 'ボスが 動くと 帆は もどる'); assert.ok(cf.choke[0] < cf.choke[1]);
});

test('息づまり: 二人で 吐くと ぶつかる・だれかが 選んだら すぐ みんなの 画面へ・見て いなかった 人の「吐く」は 受け取らずに 知らせる', () => {
  const b = battle(C18D_IKI, { auto: false }), g = body18(b), cf = conf18(C18D_IKI, b), [p, q, r] = b.allies; heal(b);
  Object.assign(b.c18.mune, { [p.id]: 2, [q.id]: 3, [r.id]: 1 }); for (const a of b.allies) a.ready = true;
  const out = []; const emit = b.emit.bind(b); b.emit = (ev) => { out.push(ev); return emit(ev); };
  assert.ok(b.command(p.id, { type: 'ability', id: BLOW, seen: null }, 'sim0').ok); const up = out.find((x) => x.t === 'msg' && x.upd?.[0]?.blow18 === p.id); assert.ok(up && !up.lines.length, '選んだ すぐ あとに 配る');
  assert.deepEqual(b.command(q.id, { type: 'ability', id: BLOW, seen: null }, 'sim1'), { ok: false, reason: `今は、${p.name}の番` }); assert.ok(q.ready, '選び直せる');
  assert.equal(no(b, q, { type: 'ability', id: BLOW, seen: p.id }), '', '知って いて 重ねる 事は できる'); assert.equal(no(b, q, { type: 'attack', target: g.id }), '');
  b.queue.length = 0; use(b, BLOW, p); assert.equal(no(b, q, { type: 'ability', id: BLOW, seen: null }), `今は、${p.name}の番`);
  heal(b); const e = use(b, BLOW, q); assert.match(lines(e), new RegExp(`風と風が、ぶつかった！\n${q.name}と${p.name}は、むせた！`)); assert.ok(about(p, cf.clash) && about(q, cf.clash) && about(r, 0) && c18Pub(g).loose18 === 0 && mine(b, q.id) === 0);
  strike(b, 'm19i_knob'); assert.equal(no(b, r, { type: 'ability', id: BLOW, seen: null }), '', 'ボスが 動いたら、次の 人の 番');
});

test('息づまり: 時々 息を 止める（風が 入らない）・半分から こぶが 向いた 人だけ 二つ・守れば 入らない・間に みんなの 番が 来る', () => {
  const b = battle(C18D_IKI), g = body18(b), cf = conf18(C18D_IKI, b), [p, q] = b.allies; let still = 0;
  for (let i = 0; i < 12; i++) { const t = turn(b); if (t === STILL) { still++; b.c18.mune = { [p.id]: 1 }; const e = use(b, STILL); assert.ok(/息を、止めた/.test(lines(e)) && mine(b, p.id) === 1 && c18Tell(b) === 'tome18'); } else { heal(b); b.c18.mune = {}; strike(b, 'm19i_knob'); } }
  assert.ok(still >= 2 && still <= 4, `${still}`);
  g.hp = Math.floor(g.maxHp / 2); b.c18.mune = {}; let e; for (let i = 0; i < 6 && !b.c18.aim; i++) { b.c18.mune = {}; heal(b); e = strike(b, 'm19i_knob'); }
  const t = b.get(b.c18.aim); assert.ok(t && e.warn && new RegExp(`こぶが、${t.name}の方へ、向いた。`).test(lines(e)) && c18Pub(g).aim18 === t.id && turn(b) === HEAVY && c18Tell(b) === 'muku18');
  b.c18.mune = {}; const o = b.allies.find((a) => a !== t); const h = use(b, HEAVY); assert.ok(mine(b, t.id) === 2 && mine(b, o.id) === 1 && b.c18.aim === null && new RegExp(`重い風が、${t.name}の胸に入った！`).test(lines(h)));
  b.c18.aim = q.id; b.c18.mune = {}; q.defending = true; assert.match(lines(use(b, HEAVY)), new RegExp(`${q.name}は、息を止めて、こらえた。`)); assert.equal(mine(b, q.id), 0);
  const w = battle(C18D_IKI, { hp: 99999 }), seen = new Set(); let on = false, n = 0; w.c18.fast = 1;
  for (let i = 0; i < 40000 && n < 3; i++) for (const ev of w.tick(50)) { if (ev.t !== 'act') continue; if (ev.id === body18(w).id) { if (on) { assert.ok(seen.size >= 4, `番が 来ない 人が いる ${[...seen]}`); n++; on = false; } if (ev.c18iAim) { on = true; seen.clear(); } } else if (on) seen.add(ev.id); for (const a of w.allies) a.hp = a.maxHp; w.c18.mune = {}; body18(w).hp = Math.min(body18(w).maxHp, 40000); }
  assert.equal(n, 3);
});

test('大息づまり: 三つ目で むせる・数は 出さず 顔色だけ・いびきが とぎれたら 次は 守らない 人 みんなに 二つ', () => {
  const b = battle(C18D_OOIKI), g = body18(b), cf = conf18(C18D_OOIKI, b), [p, q] = b.allies;
  assert.ok(c18Tell(b) === 'ooiki' && cf.cap === 3 && c18Pub(g).dim18 === 1 && c18Pub(g).cap18 === 0); b.c18.mune = { [p.id]: 1, [q.id]: 2 }; assert.ok(mine(b, p.id) === 1 && mine(b, q.id) === 3, '数で なく、少し・いっぱい');
  heal(b); q.defending = true; b.c18.mune = { [p.id]: 2, [q.id]: 2 }; assert.match(lines(strike(b, 'm19i_knob')), /むせた！/); assert.ok(b.c18.mune[p.id] === 0 && b.c18.mune[q.id] === 2);
  let t = null; for (let i = 0; i < 14 && t !== SNORE; i++) { t = turn(b); if (t === null) { heal(b); b.c18.mune = {}; strike(b, 'm19i_knob'); } else if (t !== SNORE) use(b, t); }
  assert.equal(t, SNORE); const e = use(b, SNORE); assert.ok(e.warn && /いびきが、とぎれた。\n……来る！/.test(lines(e)) && c18Tell(b) === 'ibiki18' && c18Pub(g).ibiki18 === 1 && turn(b) === ROAR);
  heal(b); b.c18.mune = {}; q.defending = true; use(b, ROAR); assert.ok(b.c18.mune[p.id] === 2 && !b.c18.mune[q.id] && about(p, cf.roar.k[3]) && about(q, cf.roar.guard[3]) && turn(b) !== ROAR);
});

test('オート: 先に 入る 人は 1人・細い枝へは ふさがない・人が 吐けそうな 間は 口を 閉じて 待つ・人が いなければ 1人ずつ 吐く', () => {
  const none = () => ({ type: 'attack' }), k = battle(C18D_KARI, { kinds: ['companion', 'companion', 'companion', 'companion'] }); heal(k); k.c18.phase = 'move';
  const who = () => k.allies.filter((a) => c18Plan(k, a, none)?.id === ENTER).length; k.c18.route = ['futoi']; assert.equal(who(), 1); k.c18.route = ['hoso']; assert.equal(who(), 0); k.c18.at = 'hoso'; k.c18.route = ['ha']; assert.equal(who(), 1); use(k, ENTER, k.allies[0]); assert.equal(who(), 0);
  const b = battle(C18D_IKI, { kinds: ['player', 'companion', 'companion', 'companion'], auto: false }), [me, x, y, z] = b.allies; for (const a of [x, y, z]) a.auto = true; heal(b);
  b.c18.mune = { [me.id]: 2, [x.id]: 3, [y.id]: 3, [z.id]: 1 }; assert.deepEqual([x, y].map((a) => c18Plan(b, a, none).type), ['defend', 'defend']); assert.notEqual(c18Plan(b, z, none)?.type, 'defend', '胸に 余りの ある 仲間は 攻撃');
  b.c18.mune[me.id] = 0; assert.equal([x, y, z].filter((a) => c18Plan(b, a, none)?.id === BLOW).length, 1); use(b, BLOW, x); assert.equal([y, z].filter((a) => c18Plan(b, a, none)?.id === BLOW).length, 0); assert.equal(c18Plan(b, y, none).type, 'defend');
  const ev = { ...ev0(), id: y.id, fx: { type: 'defend', actor: y.id } }; c18After(b, y, ev); assert.match(lines(ev), new RegExp(`${y.name}は、口を閉じて、待っている。`));
});

test('たおさない: HP 1 で 終わる（勝ち）・「倒した」と 言わない・台本の 終わりの 言葉', () => {
  for (const [sp, re] of [[C18D_KARI, /さした枝が、ばらばら、落ちる。/], [C18D_IKI, /ほどけて行く……。/], [C18D_OOIKI, /八つ、数えた所で、/]]) {
    const b = battle(sp), g = body18(b), ev = ev0(); c18Damage(b, b.allies[0], g, 9999999, {}, ev);
    assert.ok(b.c18.won && b.pendingEnd.outcome === 'win' && b.killed.includes(sp) && c18Pub(g).down18 === 1 && c18Tell(b) === null); assert.ok(!/倒し|たおし|やっつけ/.test(lines(ev)) && re.test(lines(ev)), lines(ev));
  }
  const b = battle(C18D_IKI), g = body18(b); g.hp = 5; b.c18.mune[b.allies[0].id] = 3; use(b, BLOW, b.allies[0]); assert.ok(g.hp >= 1, '吐き返す 傷では 終わらない');
});

test('品: 店の ランク 29（10こ）・合わせの品 2つ・見た目 4こ（強さ なし・売れない）・素材・店', () => {
  assert.ok(C18D_SHOP_ADD.length === 10 && C18D_CRAFT.length === 2 && SHOP_RANK_TOP === 29); assert.deepEqual(SHOP_RANK_K[29], C18D_SHOP_K); assert.ok(C18D_SHOP_K.lo >= SHOP_RANK_K[28].hi);
  const names = Object.values(ITEMS).map((x) => x.name);
  for (const id of Object.keys(ITEMS_C18D)) { assert.ok(ITEMS[id] && ITEM_KANA[id] && PART3_LATE_ITEMS.has(id) && ITEMS[id].name.length <= 11 && names.filter((n) => n === ITEMS[id].name).length === 1, id); if (ITEMS[id].type !== 'mat') assert.ok(paintGear(id, 48), id); }
  for (const id of C18D_SHOP_ADD) { const it = ITEMS[id]; assert.ok(it.rank === 10 && it.rarity === 0 && it.price >= 101000 && it.price <= 106000 && Object.keys(it.bonus).length && (it.fx || it.resist), id); if (it.type === 'weapon') assert.ok(it.atk <= Math.max(...Object.values(ITEMS).filter((x) => x.type === 'weapon' && x.cat === it.cat && x.rarity === 5).map((x) => x.atk)), id); }
  assert.deepEqual([...C18D_FUN].sort(), ['c18df_erimaki', 'c18df_maekake', 'c18df_su', 'c18df_tsue']);
  for (const id of C18D_FUN) { const it = ITEMS[id]; assert.ok(it.unique && !it.sell && !(it.price > 0) && !it.atk && !it.def && !Object.keys(it.bonus || {}).length && !it.fx && !it.resist, id); }
  for (const m of Object.keys(C18D_FX_MATS)) assert.ok(ITEMS[m].type === 'mat' && FX_BY_MAT[m], m);
  for (const r of C18D_RECIPES) assert.ok(RECIPES.some((x) => x.id === r.id) && r.mats.every(([m, n]) => ITEMS[m] && n > 0), r.id);
  assert.ok(C18D_SHOP_ADD.every((id) => SHOPS[C18D_SHOP].items.includes(id)) && C18C_SHOP_ADD.every((id) => SHOPS[C18D_SHOP].items.includes(id)));
});

const K0 = { id: 'e0', species: C18D_KARI, alive: true, c18Kind: 'karisu', at18: 'ha', next18: [], shut18d: {}, creak18: 0, fell18: 0, open18: 0, fuura18: 0, fast18: 0, solo18: 0, down18: 0 };
const I0 = { id: 'e0', species: C18D_IKI, alive: true, c18Kind: 'ikizumari', mune18: { a0: 0, a1: 0 }, cap18: 4, dim18: 0, blow18: null, blew18: null, aim18: null, loose18: 0, open18: 0, tome18: 0, fast18: 0, ibiki18: 0, down18: 0 };
const D0 = { ...I0, species: C18D_OOIKI, c18Kind: 'ooiki', cap18: 0, dim18: 1 };
const KS = [K0, { ...K0, next18: ['futoi'] }, { ...K0, next18: ['hoso', 'ha'], fast18: 1 }, { ...K0, at18: 'futoi' }, { ...K0, at18: 'hoso', creak18: 1 }, { ...K0, at18: 'hoso', creak18: 1, next18: ['ha'] }, { ...K0, next18: ['futoi'], shut18d: { futoi: 'a0' } }, { ...K0, next18: ['futoi'], shut18d: { futoi: 'a1' } }, { ...K0, next18: ['futoi'], fuura18: 1, solo18: 1 }, { ...K0, at18: null, fell18: 1, open18: 1 }];
const IS = [I0, D0].flatMap((o) => [o, { ...o, mune18: { a0: 1, a1: 1 } }, { ...o, mune18: { a0: 3, a1: 1 } }, { ...o, mune18: { a0: 1, a1: 3 } }, { ...o, mune18: { a0: 1, a1: 2 }, blow18: 'a1' }, { ...o, mune18: { a0: 1, a1: 2 }, blow18: 'a0' }, { ...o, mune18: { a0: 1, a1: 0 }, blew18: 'a1', loose18: 2, open18: 1 }, { ...o, mune18: { a0: 3, a1: 0 }, blew18: 'a1', loose18: 1 }, { ...o, mune18: { a0: 0, a1: 1 }, blew18: 'a0', loose18: 3, open18: 1 }, { ...o, mune18: { a0: 1, a1: 1 }, aim18: 'a0' }, { ...o, aim18: 'a1' }, { ...o, tome18: 1 }, { ...o, ibiki18: 1, mune18: { a0: 1, a1: 1 } }]);
test('がめん: どの 番にも 一行が 出る（48字まで）・札と 知らせは 16字まで・「今は、◯の番」・命令に 見えて いる 番の 人を 付ける・姿の 絵', () => {
  const me = { id: 'a0', abilities: [] }, sent = [], who = new Map([['a1', { id: 'a1', name: 'さくらこひめ' }]]); let foe = K0;
  const sc = { allies: () => [], send: (m) => sent.push(m), c: who, enemies: () => [foe] }, see = (o) => { foe = o; return c18CmdItems(sc, me); };
  for (const x of [...KS, ...IS]) { const r = see(x), m = c18Mark(x, sc); assert.ok(r.info && [...r.info].length <= 48 && !r.info.includes('\n'), `${r.info}`); assert.ok(m && [...m.text].length <= 16 && (!m.art || PROPS[m.art]), m?.text); }
  for (const x of KS) { const [i] = see(x).items; assert.ok(i.value === C18_ENTER && i.disabled === !x.next18.some((n) => x.shut18d[n] == null && !(n === 'futoi' && x.fuura18))); assert.equal(c18Urgent(sc, me), !!x.creak18 && x.next18.length > 0); }
  for (const x of IS) { const [i] = see(x).items; assert.ok(i.value === C18_BLOW && i.disabled === !x.mune18.a0); }
  assert.match(c18Mark(IS[4], sc).text, /今は、さくらこひめの番/); assert.ok(see(IS[4]).items[0].html.includes('重なる') && see(IS[4]).info.includes('さくらこひめが、吐く所だ')); assert.match(see(IS[3]).info, /さくらこひめが、苦しそうだ/); assert.match(see(IS[13 + 3]).info, /顔が、赤い/);
  for (const [x, v, m] of [[KS[1], C18_ENTER, { id: ENTER }], [IS[1], C18_BLOW, { id: BLOW, seen: null }], [IS[4], C18_BLOW, { id: BLOW, seen: 'a1' }], [IS[6], C18_BLOW, { id: BLOW, seen: 'a1' }]]) { see(x); c8rCmdPick(sc, me, v); assert.deepEqual(sent.at(-1), { type: 'ability', ...m }); }
  const js = readFileSync(new URL('../public/js/client/battle.js', import.meta.url), 'utf8'); for (const v of C18_CMDS) assert.ok(js.includes(`case '${v}':`), v);
  let open = 0; const info = [], s2 = () => ({ c: who, myActor: me, menu: {}, cmdEl: { querySelector: () => ({ textContent: 'ゆうたはどうする？' }) }, openCommand: () => open++, info: (t) => info.push(t) });
  const a = s2(); refresh18(a, IS[1]); assert.ok(!refresh18(a, IS[1]) && refresh18(a, IS[4]) && open === 1); const k = s2(); refresh18(k, K0); assert.ok(!refresh18(k, KS[3]) && info.at(-1).includes('深い巣') && refresh18(k, KS[1]) && open === 2);
  const out = [], scene = { game: { audio: { sfx() {} } }, banner: (t) => out.push(t), c: new Map(), shake() {} };
  const evs = [...['karisu', 'ikizumari', 'ooiki'].map((kind) => ({ c18Down: { kind } })), { c18kFall: {} }, { c18kFuura: {} }, { c18kIn: { now: 1, stuck: 0 } }, { c18kIn: { now: 1, stuck: 1 } }, { c18kFast: {} }, ...['futoi', 'ha', 'hoso'].map((n) => ({ c18kSway: { route: [n] } })), { c18iClash: {} }, { c18iChoke: { ids: ['a0'] } }, { c18iChoke: { ids: ['a0', 'a1'] } }, { c18iBlow: { k: 2 } }, { c18iBlow: { k: 3 } }, { c18iSnore: {} }, { c18iAim: { id: 'a0' } }, { c18iFast: {} }];
  for (const ev of evs) c18Present(scene, ev);
  assert.equal(out.length, evs.length); for (const t of out) assert.ok([...t].length <= 16, t);
  assert.deepEqual([K0, KS[3], KS[4], KS[9], IS[6], IS[9], IS[11], IS[25]].map((x) => monState(x, () => true)?.sp || x.species), ['c18d_karisu', 'c18d_karisu~fukai', 'c18d_karisu~asai', 'c18d_karisu~ochi', 'c18d_ikizumari~yurumu', 'c18d_ikizumari~muku', 'c18d_ikizumari~tome', 'c18d_ooiki~ibiki']);
  assert.deepEqual([K0, I0, D0].map((x) => monState({ ...x, down18: 1 }, () => true).sp), ['c18d_karisu~saru', 'c18d_ikizumari~hodoke', 'c18d_ooiki~hodoke']);
  void KIT18D;
});

test('負けた 時の ヒント・技の 絵（主役・小物・景色が そろう）・文字', () => {
  for (const [k, id] of Object.entries(C18D_BATTLE)) assert.ok(BOSS_HINTS[id].length === 3 && BOSS_HINTS[id].every((t) => t.length <= 42) && BOSS_HINT_WHO[id] === (k === 'ooiki' ? 'ツギ' : 'ノクト'), id);
  // 負けた 後、3つとも「もう一度いどむ」が 出る。大息づまりは ツギの 話し方で、根の すき間の 前から
  for (const id of Object.values(C18D_BATTLE)) { const at = retrySpot(id, null, () => true), q = bossHintSteps({ id, n: 1, who: BOSS_HINT_WHO[id], choose: true }, at); assert.ok(at && canStand(MAPS[at.map], at.x, at.y, () => true) && q.at(-1)[0] === 'choice' && q.at(-1)[2][0] === 'もう一度いどむ', id); }
  { const at = retrySpot(C18D_BATTLE.ooiki, null, () => true), root = MAPS[at.map].actions.filter((t) => t.script === 'c18d_ooiki'); assert.ok(root.length && root.some((t) => Math.hypot(t.x + 0.5 - at.x, t.y + 0.5 - at.y) < 5), '根の 前'); assert.ok(![1, 2].some((k) => isBlocked(MAPS[at.map], Math.floor(at.x), Math.floor(at.y) + k, () => true)), '南の かべの かげに 立たない'); assert.ok(Object.hasOwn(HINT_VOICE, 'ツギ')); const al = [{ kind: 'player', job: 'hero', lv: 160 }]; assert.equal(partyNote(C18D_BATTLE.ooiki, al, null, 1, 'ツギ'), HINT_VOICE.ツギ.notes.few); assert.equal(partyNote(C18D_BATTLE.karisu, al, null, 1, 'ノクト'), PARTY_NOTE.few); }
  for (const a of Object.keys(C18D_ABILITIES)) assert.ok(m19Def(a) && ([ENTER, BLOW].includes(a) || foeDef(a, false)), a);
  assert.equal(m19Ids().length, Object.keys(C18D_ABILITIES).length);
  for (const a of m19Ids()) { const d = m19Def(a), big = /^m19[kio]_/.test(a); assert.ok(MONSTERS[M19_STAR[a][0]] && BG[d.row.bg] && d.row.len <= (big ? 1700 : 1580) && d.row.h >= 300 && d.row.h <= (big ? 800 : 780), `${a} ${d.row.bg} ${d.row.len} ${d.row.h}`); }
  const src = readFileSync(new URL('../public/js/client/render/skfx-m19.js', import.meta.url), 'utf8');
  for (const [, n] of src.matchAll(/'(m1[2-9][a-zA-Z]+)'/g)) assert.ok(PROPS[n] || BG[n], n);
  for (const f of [...['monsters', 'abilities', 'encounters', 'companions', 'boss-hints', 'items'].map((k) => `shared/data/${k}-c18d.js`), 'shared/battle-c18.js', 'shared/battle-c18d.js', 'client/battle-c18.js', 'client/battle-c18d.js', 'client/render/skfx-m19.js', 'client/render/skfx-m19-props.js']) { const res = checkFile(new URL(`../public/js/${f}`, import.meta.url).pathname).filter((x) => x.kind !== 'kana'); assert.deepEqual(res, [], `${f}: ${JSON.stringify(res.slice(0, 6))}`); }
});

test('強さ: 知って いる 4人・完全オート・1人だけ で 勝てる。長さは 11分 いない', { skip: !!process.env.NO_POWER }, () => {
  for (const boss of ['karisu', 'ikizumari']) for (const [party, mode] of [['p4', 'know'], ['p4', 'auto'], ['solo', 'know']]) {
    const l = [0, 1, 2, 3, 4, 5].map((i) => ch18Run(boss, undefined, mode, 9090 + i * 7919, { party }));
    assert.ok(l.some((r) => r.outcome === 'win') && l.every((r) => r.seconds <= 660), `${boss} ${party} ${mode} ${l.map((r) => `${r.outcome} ${Math.round(r.seconds)}`)}`);
  }
});

test('第4幕の ボスの 最初の 一手は おくれる。体力・速さ・力は かわらない', () => {
  for (const sp of ['c18d_karisu', 'c18d_ikizumari', 'c18d_ooiki']) {
    const c = MONSTERS[sp].c18, b = battle(sp), g = body18(b); assert.equal(c.head, 40, sp); assert.equal(g.atb, -40, sp);
    delete c.head; try { const p = battle(sp), q = body18(p); assert.ok(q.atb > 0, sp); for (const k of ['maxHp', 'atk', 'def', 'agi', 'dmgRate']) assert.equal(g[k], q[k], `${sp} ${k}`); } finally { c.head = 40; }
  }
});
