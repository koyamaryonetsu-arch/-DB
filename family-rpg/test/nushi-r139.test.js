// 第139回 M1（3回目）: 夜の「幻の主」（data/monsters-nushi.js・world/nushi.js・render/skfx-m3.js）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { PART5_C16D_OPEN } from '../public/js/shared/maps/c16d-flags.js';
import { PART5_C17D_OPEN } from '../public/js/shared/maps/c17d-flags.js';
import { PART6_C18A_OPEN } from '../public/js/shared/maps/c18a-flags.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import {
  NUSHI, NUSHI_ITEMS, NUSHI_ITEM_KANA, MONSTERS_NUSHI, MONSTERS_NUSHI_FOE, FRIENDS_NUSHI, NUSHI_ABILITIES, MATERIAL_RECIPES_NUSHI, FIXED_NUSHI, nushiSym, nushiFoe, nushiEnc, nushiFlag, nushiScale,
} from '../public/js/shared/data/monsters-nushi.js';
import { MONSTER_FRIENDS, RACE_NAMES, rankOf, familyPool, mixPool, breedCandidates, bestiaryOrder, breedRumors, recipeHint } from '../public/js/shared/data/companions.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { OUGI_ABILITIES } from '../public/js/shared/data/abilities-ougi.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import * as ENC from '../public/js/shared/data/encounters.js';
import { NIGHT_ZONES } from '../public/js/shared/data/night.js';
import { learnedAbilities, monsterPower, newMonsterCompanion, expForLevel, hasKeyItem } from '../public/js/shared/stats.js';
import { skillStdPower } from '../public/js/shared/skill-sort.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { mapState } from '../public/js/shared/world/monsters.js';
import { nushiOpen, nushiTick, nushiTiles, nushiReach, nushiSyms, spawnNushi, NUSHI_WAIT, NUSHI_STAY_MS } from '../public/js/shared/world/nushi.js';
import { DAY_MS, NIGHT_FROM } from '../public/js/shared/world/clock.js';
import { glassCheck, timeArea } from '../public/js/shared/world/time-glass.js';
import { exportCode, parseCode } from '../public/js/shared/world/transfer.js';
import { upgradeSave } from '../public/js/shared/world/save.js';
import { Battle } from '../public/js/shared/battle.js';
import { NEWS } from '../public/js/shared/data/news.js';
import { ONE, THREE, FIVE, ALLY1, ALLY4, ALLY_FROM, fakeCtx, kanjiProblems } from './ax-check.js';
import { Effects, battleBgSpec } from '../public/js/client/render/battlefx.js';
import { drawUnder } from '../public/js/client/render/axfx-o12-kit.js';
import { k1Def, k1Time, playK1 } from '../public/js/client/render/skfx-k1.js';
import { k2Def, skDef, foeDef } from '../public/js/client/render/skfx-k2.js';
import { M1 } from '../public/js/client/render/skfx-m1.js';
import { M2 } from '../public/js/client/render/skfx-m2.js';
import { M3, M3_STAR, m3Def, m3Ids } from '../public/js/client/render/skfx-m3.js';
import { PROPS } from '../public/js/client/render/skfx-k1-props.js';
import { BG, COL } from '../public/js/client/render/skfx-k1-kit.js';
import { monsterSize } from '../public/js/client/render/monsters.js';
import { Bot } from './helpers.js';

const SP = Object.keys(MONSTERS_NUSHI);
const OWN = Object.fromEntries(Object.entries(NUSHI_ABILITIES).filter(([id]) => id.startsWith('nu_')));
const own = (sp) => MONSTER_FRIENDS[sp].learn.filter(([, id]) => OWN[id]);
const partsOf = (a) => a.effect.parts || [a.effect];
// 絵の 係（mon-fine-nushi*.js）と きめた 見た目の 大きさ
const BOX = { nushi_ginga: [75, 70], nushi_sakura: [88, 94], nushi_tori: [96, 84], nushi_kujira: [104, 70], nushi_robo: [80, 96], nushi_ryu: [104, 86], nushi_futago: [100, 92] };
const lv = (species, level = 60) => ({ species, level, plus: 0 });

// ───────────── データ ─────────────
test('主: ランク SS・名前 8字まで・自分だけの 技は Lv1・50・95・120 の 4つ・装備・絵。戦う すがたは 数えない 形', () => {
  assert.equal(SP.length, NUSHI.length);
  assert.deepEqual(SP, NUSHI.map((n) => n.sp));
  const seen = new Set(), old = new Set(Object.entries(ABILITIES).filter(([id]) => !NUSHI_ABILITIES[id]).map(([, x]) => x.name));
  for (const sp of SP) {
    const m = MONSTERS[sp], f = MONSTER_FRIENDS[sp], w = MONSTERS[nushiFoe(sp)];
    assert.equal(rankOf(sp, MONSTERS), 'SS');
    assert.ok(m.name.length <= 8 && m.desc.length >= 20 && m.desc.length <= 70 && f.note.length <= 80, sp);
    if (BOX[sp]) assert.deepEqual(monsterSize(sp), BOX[sp], `${sp}: 絵の 係と きめた わく`);
    assert.ok(monsterSize(sp).every((v) => v > 0) && monsterSize(nushiFoe(sp)).every((v) => v <= 128), `${sp} ${monsterSize(nushiFoe(sp))}`);
    assert.deepEqual(own(sp).map(([l]) => l), [1, 50, 95, 120], sp);
    for (const [, id] of own(sp)) { assert.ok(!seen.has(id)); seen.add(id); assert.ok(id.startsWith(`nu_${sp.slice(6)}_`), id); }
    const ls = f.learn.map((x) => x[0]), ids = f.learn.map((x) => x[1]);
    assert.ok(ls.length === 9 && ls.every((l, i) => !i || l > ls[i - 1]) && new Set(ids).size === 9, sp);
    for (const id of ids) assert.ok(ABILITIES[id], id);
    assert.ok(learnedAbilities(newMonsterCompanion({ id: 'x', species: sp, level: 1 })).includes(own(sp)[0][1]));
    assert.ok(!Object.keys(MONSTERS).includes(nushiFoe(sp)) && w?.boss && w.nushi && w.fineAs === sp && w.name === m.name, `${sp}: 戦う すがた`);
  }
  assert.equal(seen.size, SP.length * 4);
  for (const [id, x] of Object.entries(OWN)) assert.ok(x.kana && x.mp > 0 && x.cast.includes('{a}') && x.name.length <= 8 && x.desc.length <= 80 && !old.has(x.name), `${id} ${x.name}`);
});

test('仲間の 強さ: のびの 合計・powerScore は 今の SS の はばの 中。技の 強さは 今の いちばん 上まで', () => {
  const sum = (sp) => Object.values(MONSTER_FRIENDS[sp].growth).reduce((x, y) => x + y, 0);
  const ref = Object.keys(MONSTER_FRIENDS).filter((sp) => MONSTERS[sp] && !MONSTERS_NUSHI[sp] && rankOf(sp, MONSTERS) === 'SS');
  const s0 = ref.map(sum);
  for (const sp of SP) assert.ok(sum(sp) >= Math.min(...s0) && sum(sp) <= Math.max(...s0) + 1e-9, `${sp} ${sum(sp)}`);
  for (const L of [60, 100, 130]) {
    const p0 = ref.map((sp) => monsterPower(sp, L, 10, {})), hi = Math.max(...p0), lo = Math.min(...p0);
    for (const sp of SP) { const p = monsterPower(sp, L, 10, {}); assert.ok(p >= lo && p <= hi, `${sp} Lv${L} ${Math.round(p)}（${Math.round(lo)}〜${Math.round(hi)}）`); }
  }
  const learned = new Set(Object.keys(MONSTER_FRIENDS).filter((sp) => !MONSTERS_NUSHI[sp]).flatMap((sp) => MONSTER_FRIENDS[sp].learn.map((x) => x[1])));
  const list = [...learned, ...Object.keys(OUGI_ABILITIES)].filter((id) => ABILITIES[id] && ABILITIES[id].effect.type !== 'random');
  const top = (kind) => Math.max(...list.filter((id) => ABILITIES[id].target === kind).map(skillStdPower));
  for (const [id, x] of Object.entries(OWN)) {
    if (['enemy', 'enemies', 'ally', 'allies'].includes(x.target)) assert.ok(skillStdPower(id) <= top(x.target), `${x.name} ${skillStdPower(id)} > ${top(x.target)}`);
    for (const p of partsOf(x)) if (p.type === 'buff' && x.target !== 'self') assert.ok(!p.mult || p.mult <= 1.35, id);
  }
});

test('しるし: 大事な物。せつめいで 何に 使うかが わかる。同じ 系統の S ランク 2ひきと しるしで 生まれる（なければ 生まれない・ランク配合や やせいでは 出ない）', () => {
  const enc = JSON.stringify([ENC.ENCOUNTER_TABLES, NIGHT_ZONES]), o = bestiaryOrder(MONSTERS);
  for (const n of NUSHI) {
    const it = ITEMS[n.item], m = MONSTERS[n.sp];
    assert.equal(it, NUSHI_ITEMS[n.item]);
    assert.ok(it.type === 'key' && NUSHI_ITEM_KANA[n.item] && it.name.length <= 9 && it.desc.includes(m.name) && it.desc.includes(RACE_NAMES[m.race]) && /配合/.test(it.desc), it.desc);
    const S = Object.keys(MONSTER_FRIENDS).filter((sp) => MONSTERS[sp]?.race === m.race && rankOf(sp, MONSTERS) === 'S').slice(0, 2);
    assert.equal(S.length, 2, m.race);
    const kids = (c, a = S[0], b = S[1]) => breedCandidates(lv(a), lv(b), MONSTERS, c).list;
    assert.ok(kids({ items: [], keyItems: [n.item] }).includes(n.sp), n.sp);
    assert.ok(!kids({ items: [], keyItems: [] }).includes(n.sp));
    assert.ok(!kids({ items: [], keyItems: [n.item] }, S[0], 'wolf').includes(n.sp) || m.race === 'beast' && false, 'S が 1ぴきだけでは だめ');
    assert.ok(!enc.includes(n.sp) && !familyPool(m.race, MONSTERS).includes(n.sp));
    for (const r of Object.keys(RACE_NAMES)) assert.ok(!mixPool(m.race, r, MONSTERS).includes(n.sp));
    assert.equal(o.filter((x) => x === n.sp).length, 1);
    assert.ok(!o.includes(nushiFoe(n.sp)));
    assert.ok(recipeHint(n.sp, MONSTERS).includes(it.name) && recipeHint(n.sp, MONSTERS).includes(n.land) && !recipeHint(n.sp, MONSTERS).includes(m.name));
    // 酒場の うわさ: 出る ように なったら 1つ
    assert.ok(!breedRumors({ bestiary: {}, kills: {}, flags: {} }, MONSTERS, 3).some((t) => t.includes(it.name)));
  }
  const f = Object.fromEntries(NUSHI.map((n) => [n.need, true]));
  assert.ok(breedRumors({ bestiary: {}, kills: {}, flags: f }, MONSTERS, 3).some((t) => t.includes(ITEMS[NUSHI[0].item].name)));
  assert.equal(MATERIAL_RECIPES_NUSHI.length, NUSHI.length);
});

test('出る 所: 章の クリアの 後だけ・その 地方の 歩ける マスが 十分・背景と きまった 戦い（にげられる）', () => {
  const dir = new URL('../public/js/shared/', import.meta.url), story = ['data', 'maps'].flatMap((d) => readdirSync(new URL(`${d}/`, dir)).filter((f) => /c1[0-3]/.test(f)).map((f) => readFileSync(new URL(`${d}/${f}`, dir), 'utf8'))).join('');
  for (const n of NUSHI) {
    assert.ok(nushiTiles(n).length >= 60, `${n.id}: ${nushiTiles(n).length}`);
    assert.ok(MAPS[n.map] && /^c1[0-3]_act\d$/.test(n.need) && story.includes(n.need), n.need);
    const e = FIXED_ENCOUNTERS[nushiEnc(n)];
    assert.equal(e, FIXED_NUSHI[nushiEnc(n)]);
    assert.ok(e.canFlee && e.sureFlee && e.boss && !e.loseOk && battleBgSpec(e.bg), n.bg);
    assert.equal(MONSTERS[nushiFoe(n.sp)].lv, n.lv);
  }
});

// ───────────── しかけ・戦い ─────────────
const TRICK = ['telegraph', 'reflect', 'stance', 'burrow'];
const NEXT = { nushi_ginga: 'chant', nushi_okami: 'tele', nushi_kame: 'stance', nushi_sakura: 'chant', nushi_kagami: 'reflect', nushi_tori: 'tele', nushi_kujira: 'burrow', nushi_robo: 'tele', nushi_ryu: 'chant', nushi_futago: 'tele' };
test('しかけ: 1ぴき 1つ。前ぶれが ある（ためる・止められる 技・反撃・はね返し）。敵も 自分だけの 技を 3つ いじょう 使う', () => {
  for (const [sp, kind] of Object.entries(NEXT)) {
    const w = MONSTERS[nushiFoe(sp)], acts = w.actions.map((a) => a.id), trick = acts.filter((id) => id.startsWith('mnu_') && TRICK.some((k) => partsOf(ABILITIES[id]).some((p) => p.type === k)));
    assert.equal(trick.length, 1, `${sp} ${trick}`);
    let e = partsOf(ABILITIES[trick[0]]).find((p) => TRICK.includes(p.type));
    assert.equal(e.type === 'telegraph' ? (e.chant ? 'chant' : 'tele') : e.type, kind, sp);
    // つづく 前ぶれ（3・2・1 など）は さいごの 技まで たどる
    while (ABILITIES[e.next]?.effect.type === 'telegraph') e = ABILITIES[e.next].effect;
    if (e.next) assert.ok(ABILITIES[e.next] && (ABILITIES[e.next].fxAs || OWN[e.next]), e.next);
    const mine = new Set([...acts, e.next].map((id) => ABILITIES[id]?.fxAs || id).filter((id) => OWN[id]));
    assert.ok(mine.size >= 2, `${sp}: ${[...mine]}`);
    for (const id of acts) assert.ok(id === 'attack' || ABILITIES[id], id);
  }
});
test('戦い: 仲間の 技・敵の 技が ぜんぶ 使えて はたらく。ことばに undefined などが 出ない', () => {
  const mk = (i, s) => ({ char: newMonsterCompanion({ id: `m${i}`, name: `なかま${i}`, species: s, level: 120 }), kind: 'monster', auto: true, tactics: 'balanced' });
  for (const [id, a] of Object.entries(NUSHI_ABILITIES)) {
    const enemy = id.startsWith('mnu_'), sp = `nushi_${id.split('_')[1]}`;
    const b = new Battle({ rng: makeRng(5), allies: [mk(1, enemy ? 'golem' : sp), mk(2, 'wolf'), mk(3, 'golem')], enemies: enemy ? [nushiFoe(sp)] : ['wolf', 'goblin', 'wolf'], canFlee: false, boss: enemy });
    const me = enemy ? b.enemies[0] : b.allies[0];
    if (!enemy) for (const f of b.enemies) f.hp = f.maxHp = 99999; else me.hp = Math.round(me.maxHp / 2);
    b.allies[1].hp = 5;
    if (a.target === 'deadAlly') { b.allies[2].hp = 0; b.allies[2].alive = false; }
    const hp = me.hp, ev = { lines: [], upd: [] };
    b.cur = ev;
    b.perform(me, { type: 'ability', id, target: a.target === 'enemy' ? (enemy ? b.allies[0] : b.enemies[0]).id : a.target === 'ally' ? b.allies[1].id : a.target === 'deadAlly' ? b.allies[2].id : undefined }, ev);
    assert.ok(ev.lines.length >= 1 && !/undefined|NaN|\{[at]\}/.test(ev.lines.join()), `${a.name}: ${ev.lines}`);
    const ps = partsOf(a);
    if (ps.some((p) => p.type === 'phys' || p.type === 'magic')) assert.ok((ev.results || []).some((r) => r.dmg > 0 || r.miss), a.name);
    if (id === 'nu_sakura_3') assert.ok(b.allies[2].alive && b.allies[2].hp === b.allies[2].maxHp);
    if (id === 'nu_okami_4') assert.ok(ev.results.every((r) => r.crit));
    if (id === 'nu_kagami_2') assert.ok(me.cover?.target === 'all' && me.stance?.kind === 'counter');
    if (id === 'mnu_sakura_saku') assert.ok(Math.abs((me.hp - hp) / me.maxHp - 0.06) < 0.005, '最大HPの 6%');
    if (id === 'mnu_kagami_hikari') assert.ok(me.reflect);
    if (id === 'mnu_kame_kora') assert.ok(me.stance && me.buffs.def);
    if (id === 'mnu_tori_niji') assert.ok(me.buffs.atk?.mult === 1.5 && me.buffs.mag?.mult === 1.5);
    if (id === 'mnu_kujira_moguru') assert.ok(me.burrow && me.telegraph === 'mnu_kujira_nomu', 'もぐって いる 間は ねらえない');
    if (id === 'mnu_futago_hiru') assert.equal(me.telegraph, 'mnu_futago_yoru', '白い 光の つぎは 黒い 闇');
    if (id === 'nu_robo_3') assert.equal(me.charge, 2.5);
    if (id === 'nu_futago_3') assert.equal(ev.atbAfter, 100, 'すぐ もう一度 動ける');
    if (ps[0].type === 'telegraph') assert.equal(me.telegraph, ps[0].next);
  }
});
test('かならず にげられる: sureFlee の 戦いは どんなに おそくても 1回で', () => {
  const mk = (i) => ({ char: newMonsterCompanion({ id: `m${i}`, name: `なかま${i}`, species: 'golem', level: 3 }), kind: 'monster', auto: false, controller: 'x', tactics: 'balanced' });
  for (let s = 0; s < 20; s++) {
    const b = new Battle({ rng: makeRng(s), allies: [mk(1)], enemies: ['nushi_okami_w'], canFlee: true, boss: true });
    b.sureFlee = true;
    const ev = { lines: [], upd: [] };
    b.cur = ev;
    b.perform(b.allies[0], { type: 'flee' }, ev);
    assert.equal(b.pendingEnd?.outcome, 'flee', `${s}`);
  }
});
test('戦う 人数: 人2＋魔物2 が もとの 強さ。少ない ほど やさしく、魔物の 仲間も 数える', () => {
  const one = (h, m) => { const b = { allies: [...Array(h).fill({ kind: 'player' }), ...Array(m).fill({ kind: 'monster' })], enemies: [{ species: 'nushi_ginga_w', maxHp: 10000, hp: 10000, atk: 1000, mag: 1000, speed: 1 }] }; nushiScale(b); return b.enemies[0]; };
  assert.deepEqual([one(2, 2).hp, one(2, 2).atk], [10000, 1000]);
  assert.ok(one(1, 0).hp < one(2, 0).hp && one(2, 0).hp < one(4, 0).hp && one(4, 0).hp < one(1, 3).hp);
  assert.ok(one(1, 0).atk < one(4, 0).atk && one(4, 0).atk <= 1000);
});

// ───────────── 世界 ─────────────
async function solo(seed, name = 'アオ', w = null) {
  const world = w || new GameWorld({ offline: true, rng: makeRng(seed), rateLimit: false });
  const bot = new Bot(world, name);
  await bot.login();
  await bot.createAndPlay('warrior');
  await bot.settle();
  const c = world.data.characters[bot.char.id];
  c.level = 130; c.exp = expForLevel(130);
  return { world, bot, c, s: bot.s };
}
const night = (world, base = 0) => { const at = DAY_MS * (NIGHT_FROM + 0.02) + base; world.now = () => at; };
const put = (s, n, far = 0) => { const t = nushiTiles(n).filter(([x, y]) => nushiReach(MAPS[n.map], { x, y }, 40).length > 300)[far]; s.map = n.map; s.x = t[0] + 0.5; s.y = t[1] + 0.5; s.invuln = 0; return t; };
const runTick = (world, n, s, sec) => { const ms = mapState(world, n.map); for (let i = 0; i < sec; i++) { s.x += i % 2 ? 0.4 : -0.4; nushiTick(world, ms, [s], 1000); if (ms.symbols.get(nushiSym(n))) return i; } return -1; };

test('出かた: 夜に その 場所を 歩くと 9分までに 1回。昼・クリア前・立って いる だけでは 出ない。朝に なると 消える。だれも いなければ 消える', async () => {
  const { world, s, c } = await solo(1401), n = NUSHI[0], ms = () => mapState(world, n.map), max = NUSHI_WAIT[1] / 1000 + 2;
  put(s, n);
  night(world);
  assert.equal(runTick(world, n, s, max * 2), -1, 'クリア前');
  c.flags[n.need] = true;
  world.now = () => DAY_MS * 0.3;
  assert.equal(runTick(world, n, s, max * 2), -1, '昼');
  night(world);
  for (let i = 0; i < max * 2; i++) nushiTick(world, ms(), [s], 1000);
  assert.ok(!ms().symbols.get(nushiSym(n)), '立って いる だけ');
  const at = runTick(world, n, s, max);
  assert.ok(at >= NUSHI_WAIT[0] / 1000 - 2, `${at}びょう`);
  const sym = ms().symbols.get(nushiSym(n));
  assert.ok(Math.hypot(sym.x - s.x, sym.y - s.y) >= 5 && sym.group.length === 1 && !sym.aggro, '少し はなれた 所に 1ぴき・おいかけて こない');
  // 見える 人: クリア して いて 夜の 人だけ
  assert.equal(nushiSyms(world, s, [{ id: sym.id }]).length, 1);
  assert.equal(nushiSyms(world, { char: { flags: {} } }, [{ id: sym.id }]).length, 0);
  world.now = () => DAY_MS * 0.3;
  nushiTick(world, ms(), [s], 1000);
  assert.ok(!ms().symbols.get(nushiSym(n)), '朝');
  night(world);
  spawnNushi(world, ms(), n, [s]);
  s.x += 40;
  for (let i = 0; i <= NUSHI_STAY_MS / 1000 + 1; i++) nushiTick(world, ms(), [s], 1000);
  assert.ok(!ms().symbols.get(nushiSym(n)), 'だれも 近くに いない');
});

const steps = (bot, from) => bot.msgs.slice(from).filter((m) => m.t === 'script').flatMap((m) => m.steps);
async function meetIt(world, bot, n, pick) {
  const s = bot.s, ms = mapState(world, n.map);
  night(world);
  put(s, n);
  const sym = spawnNushi(world, ms, n, [s]), k = bot.msgs.length;
  sym.x = s.x + 0.5; sym.y = s.y;
  bot.choice = pick;
  bot.send({ t: 'touch', id: sym.id });
  return { sym, k, ms };
}
const until = async (bot, f, n = 200) => { for (let i = 0; i < n && !f(); i++) { bot.flushQueue(); await new Promise((r) => setTimeout(r, 2)); } return f(); };
test('ふれると「ただならぬ気配がする…」→ 戦う／はなれる。はなれると 何も おきず、しばらく ふれられない', async () => {
  const { world, bot, c, s } = await solo(1402), n = NUSHI[1];
  c.flags[n.need] = true;
  const { sym, k, ms } = await meetIt(world, bot, n, 1);
  assert.ok(sym.busy);
  assert.ok(await until(bot, () => !s.busy));
  assert.ok(steps(bot, k).some((x) => x[0] === 'say' && /ただならぬ気配がする…/.test(x[2])));
  assert.deepEqual(steps(bot, k).find((x) => x[0] === 'choice')[2], ['戦う', '離れる']);
  assert.ok(!s.battleId && !hasKeyItem(c, n.item) && s.invuln > 3000);
  assert.ok((c.bestiary[n.sp]?.seen || 0) > 0, '図鑑に「見た」');
  nushiTick(world, ms, [s], 1000);
  assert.ok(!sym.busy && sym.stun > 3000);
});

test('話して いる 間も 主は 地図に 見える（戦いの 間は 見えない）。離れた・逃げた 後は、主から 離れるまで（または 60びょう）もう たずねない', async () => {
  const { symbolSnapshot } = await import('../public/js/shared/world/monsters.js');
  for (const flee of [false, true]) {
    const { world, bot, c, s } = await solo(flee ? 1406 : 1405), n = NUSHI[0], id = nushiSym(n);
    c.flags[n.need] = true;
    const { sym, ms } = await meetIt(world, bot, n, flee ? 0 : 1), shown = () => symbolSnapshot(ms, true).some((x) => x.id === id);
    assert.ok(sym.busy && shown(), '話して いる 間');
    if (flee) {
      assert.ok(await until(bot, () => world.battles.size > 0));
      assert.ok(!shown(), '戦いの 間');
      [...world.battles.values()][0].battle.pendingEnd = { outcome: 'flee' };
      await bot.settle();
    } else assert.ok(await until(bot, () => !s.busy));
    assert.ok(!s.busy && !s.battleId);
    const ask = () => { s.invuln = 0; sym.stun = 0; sym.x = s.x + 0.5; sym.y = s.y; bot.send({ t: 'touch', id }); return !!sym.busy; };
    nushiTick(world, ms, [s], 1000);
    assert.ok(!sym.busy && shown());
    assert.ok(!ask(), 'すぐには たずねない');
    for (let i = 0; i < 50; i++) nushiTick(world, ms, [s], 1000);
    assert.ok(!ask(), '立った まま 50びょう');
    sym.x += 5; nushiTick(world, ms, [s], 1000);
    assert.ok(!ask(), '主だけが 離れて もどって きても、まだ');
    if (flee) for (let i = 0; i < 12; i++) nushiTick(world, ms, [s], 1000); // 60びょう たった
    else { s.x += 4; nushiTick(world, ms, [s], 100); s.x -= 4; } // 自分から 1回 離れた
    bot.choice = 1;
    assert.ok(ask(), 'また 会える');
  }
});

test('しるし: 勝つと、いっしょに いる 家族 みんなに 1つずつ。2回目は もらえない。引っ越しコード・セーブの 読みなおしで なくならない・二重に もらえない', async () => {
  const { giveMarks } = await import('../public/js/shared/world/nushi.js');
  const A = await solo(1403), B = await solo(0, 'ミオ', A.world), n = NUSHI[2], said = [];
  const run = { world: A.world, everyone: [A.s, B.s], batch: [], say: (t) => said.push(t) };
  giveMarks(run, n, [A.s, B.s]);
  for (const x of [A, B]) assert.ok(hasKeyItem(x.c, n.item) && x.c.flags[nushiFlag(n)], x.c.name);
  assert.ok(said.some((t) => t.includes('アオとミオは、') && t.includes(ITEMS[n.item].name) && t.includes('配合')));
  // 使った あと（配合で なくなる）に もう一度 勝っても もらえない
  A.c.keyItems = A.c.keyItems.filter((k) => k !== n.item);
  giveMarks(run, n, [A.s, B.s]);
  assert.ok(!hasKeyItem(A.c, n.item));
  assert.equal(B.c.keyItems.filter((k) => k === n.item).length, 1);
  const r = parseCode(exportCode(B.c));
  assert.ok(r.ok, r.reason);
  assert.ok(r.char.keyItems.includes(n.item) && r.char.flags[nushiFlag(n)]);
  const again = upgradeSave(JSON.parse(JSON.stringify(A.world.data))).data.characters[B.c.id];
  assert.ok(again.keyItems.includes(n.item) && again.flags[nushiFlag(n)]);
  // 古い セーブ（しるしも フラグも ない）は そのまま 読める
  const old = JSON.parse(JSON.stringify(A.world.data));
  delete old.characters[A.c.id].flags[nushiFlag(n)];
  assert.ok(upgradeSave(old).data.characters[A.c.id]);
});

test('本当の 戦い: 戦うを えらぶと 主と 戦う（人数で 強さが かわる・にげられる）。勝つと しるし。フィールドから 消える', { timeout: 60000 }, async () => {
  const { world, bot, c, s } = await solo(1404), n = NUSHI[0];
  c.flags[n.need] = true;
  const { ms } = await meetIt(world, bot, n, 0);
  assert.ok(await until(bot, () => world.battles.size > 0));
  const b = [...world.battles.values()][0].battle, e = b.enemies[0];
  assert.equal(e.species, nushiFoe(n.sp));
  assert.ok(b.sureFlee && b.canFlee && e.maxHp < MONSTERS[e.species].hp * 0.5, `1人: ${e.maxHp}`);
  e.hp = 1;
  const pf = b.perform.bind(b);
  b.perform = (x, cmd, ev) => { b.allies[0].hp = b.allies[0].maxHp; return pf(x, cmd, ev); };
  await bot.settle();
  assert.ok(hasKeyItem(c, n.item), 'しるし');
  assert.ok(!ms.symbols.get(nushiSym(n)));
});

test('千年前の シロガネ: 物語が おわった あとも、時の砂時計で いつでも 今 ⇔ 千年前を 行き来できる（夜も 来る）', async () => {
  const { world, c, s } = await solo(1410), n = NUSHI.find((x) => x.id === 'futago'), now = MAPS[n.map].timePair;
  // さいごまで クリアした 人（物語の フラグが ぜんぶ 立って いる）
  for (const m of [n.map, now]) for (const list of ['npcs', 'triggers', 'actions', 'gates']) for (const o of MAPS[m][list] || []) for (const f of [o.flag, ...(o.show?.all || []), ...(o.show?.not || [])]) if (typeof f === 'string') c.flags[f] = true;
  c.flags[n.need] = true;
  c.keyItems = [...new Set([...(c.keyItems || []), 'toki_glass'])];
  assert.ok(!ITEMS.toki_glass.breedUse && ITEMS.toki_glass.type === 'key');
  const [hx, hy] = MAPS[now].timeHome, go = nushiTiles(n).filter(([x, y]) => { s.map = now; s.x = x + 0.5; s.y = y + 0.5; return glassCheck(world, s).ok; });
  assert.ok(go.length > 200, `今の 雪原から ${go.length}マスで 千年前へ`);
  Object.assign(s, { map: now, x: hx + 0.5, y: hy + 0.5 });
  night(world);
  s.map = n.map; [s.x, s.y] = go[0].map((v) => v + 0.5);
  assert.ok(nushiOpen(world, s, n) && glassCheck(world, s).ok, '帰りも');
  assert.ok(timeArea(MAPS[n.map])[go[0][1] * MAPS[n.map].w + go[0][0]], '里から 歩いて 行ける');
});

test('通し: 10ぴきの 主 → 夜に 会って 戦う → しるし → 酒場で 配合（同じ 系統の S 2ひき）→ 仲間・図鑑。しるしは なくなり、2回目は もらえない', { timeout: 110000 }, async () => {
  const { world, bot, c, s } = await solo(1420);
  c.flags.monster_bond = true;
  for (const n of NUSHI) c.flags[n.need] = true;
  const kids = [];
  for (const n of NUSHI) {
    const race = MONSTERS[n.sp].race, S = Object.keys(MONSTER_FRIENDS).filter((sp) => MONSTERS[sp]?.race === race && rankOf(sp, MONSTERS) === 'S').slice(0, 2);
    c.hp = 9999;
    const { ms } = await meetIt(world, bot, n, 0);
    assert.ok(await until(bot, () => world.battles.size > 0), `${n.id}: 戦い`);
    const b = [...world.battles.values()].at(-1).battle, e = b.enemies[0], pf = b.perform.bind(b);
    assert.ok(e.species === nushiFoe(n.sp) && b.sureFlee, n.id);
    e.hp = 1; e.telegraph = null;
    b.perform = (x, cmd, ev) => { for (const q of b.allies) q.hp = q.maxHp; return x === e ? undefined : pf(x, cmd, ev); };
    await bot.settle();
    assert.ok(hasKeyItem(c, n.item) && c.flags[nushiFlag(n)], `${n.id}: しるし`);
    assert.ok(!ms.symbols.get(nushiSym(n)), n.id);
    assert.ok(c.bestiary[n.sp]?.seen > 0 && !(c.bestiary[n.sp].friend > 0), `${n.id}: 図鑑に「見た」`);
    const [A, B] = S.map((sp, i) => { c.companions = c.companions.filter((x) => x.key !== `t${i}`); const en = { key: `t${i}`, kind: 'monster', species: sp, char: newMonsterCompanion({ id: `${c.id}:t${i}`, species: sp, level: 60 }) }; c.companions.push(en); return en; });
    bot.send({ t: 'svc', kind: 'tavern', action: 'breed', a: A.key, b: B.key, child: n.sp });
    const r = bot.msgs.filter((m) => m.t === 'svcRes').pop();
    assert.ok(r?.ok, `${n.id}: ${r?.text}`);
    const kid = [...c.companions, ...(c.storage || [])].find((x) => x.species === n.sp);
    assert.ok(kid && learnedAbilities(kid.char).includes(own(n.sp)[0][1]), n.id);
    assert.ok(!hasKeyItem(c, n.item), `${n.id}: しるしは なくなる`);
    assert.ok(c.bestiary[n.sp].bred === 1 && c.bestiary[n.sp].friend === 1, `${n.id}: 図鑑`);
    kids.push(kid);
    c.companions = c.companions.filter((x) => x !== kid);
  }
  assert.equal(new Set(kids.map((k) => k.species)).size, 10);
  c.companions.push(kids[9]);
  const back = parseCode(exportCode(c));
  assert.ok(back.ok && NUSHI.every((n) => back.char.flags[nushiFlag(n)] && back.char.bestiary[n.sp].bred === 1), '引っ越しコード');
});

// ───────────── 技の 絵 ─────────────
const ALLY = /^(self|ally|allies|deadAlly|deadAllies)$/;
test('M3 の 絵: 1つずつ ちがう 動き・主ごとに 1つの 景色。ほかの 表と かさならない。敵の 技（mnu_〜）も 絵が ある', () => {
  const bad = [];
  assert.deepEqual(m3Ids().sort(), Object.keys(OWN).sort());
  assert.deepEqual(Object.keys(M3_STAR).sort(), Object.keys(OWN).sort());
  assert.equal(new Set([M1, M2, M3].flatMap((m) => Object.values(m).map((v) => v[0]))).size, 54 + m3Ids().length, '動きの 名前');
  for (const id of m3Ids()) {
    const d = m3Def(id), r = d.row, sp = M3_STAR[id][0], first = own(sp).find((y) => y[1] === id);
    assert.equal(skDef(id), d);
    assert.equal(foeDef(id), d);
    if (k1Def(id) || k2Def(id)) bad.push(`${id}: ほかの 表にも ある`);
    if (!COL[d.col]) bad.push(`${id}: 色 ${d.col}`);
    if (r.bg !== `m3${{ kame: 'shima', okami: 'tsuki' }[sp.slice(6)] || sp.slice(6)}` || !BG[r.bg]) bad.push(`${id}: 景色 ${r.bg}`);
    for (const k of ['i', 'o', 'bits', 'rise']) for (const x of [].concat(r[k] ?? [])) if (!PROPS[x]) bad.push(`${id}: 小物 ${x}`);
    for (const m of `${M3[id][3].u}${M3[id][3].f}`.matchAll(/[PB]\((?:x|x, c), '(\w+)'/g)) if (!PROPS[m[1]]) bad.push(`${id}: 小物 ${m[1]}`);
    if (!first) { bad.push(`${id}: ${sp} は 覚えない`); continue; }
    const T = k1Time(d);
    // 五台大合体 だけは、5つの 乗り物を ちゃんと 見せる ため 少し 長い
    const long = id === 'nu_robo_4';
    if (!(T.len >= 800 && T.len <= (first[0] === 1 ? 1100 : long ? 1850 : 1400) && T.hit >= 300 && T.hit <= (long ? 1000 : 650))) bad.push(`${id}: ${T.hit} ${T.len}`);
  }
  for (const [id, a] of Object.entries(NUSHI_ABILITIES)) if (a.fxAs && (!OWN[a.fxAs] || foeDef(id) !== m3Def(a.fxAs))) bad.push(`${id}: ${a.fxAs}`);
  assert.deepEqual(bad, []);
});
test('M3 の 絵: 味方が 使う 時も 敵が 使う 時も、人数・速さを かえて エラーなく かけて おわる', () => {
  const bad = [];
  for (const id of m3Ids()) {
    const d = m3Def(id), a = OWN[id], party = ALLY.test(a.target), CASES = party ? [[ALLY1, 1, 1], [ALLY4, 2, 1]] : [[ONE, 1, 7], [THREE, 0.6, 1], [FIVE, 2, 5]];
    for (const [pts, tempo, pops] of CASES) for (const foe of [false, true]) {
      const fx = new Effects();
      fx.tempo = tempo;
      const { ctx, log } = fakeCtx();
      let t = 0;
      try {
        const from = foe ? { x: 128, y: 70 } : ALLY_FROM;
        const T = playK1(fx, d, { foe, foes: party ? [] : foe ? ALLY4 : pts, allies: party ? (foe ? [from] : pts) : [], from, pops, dmg: !party, dur: 1500 / tempo, tempo, user: M3_STAR[id][0] });
        while (fx.parts.length && t < 6000) { fx.update(16); t += 16; if (t % 48 === 0) { drawUnder(fx, ctx); fx.draw(ctx); } }
        if (t > T.len / tempo + 500) bad.push(`${id}: ${t}ms まで 残る`);
      } catch (e) { bad.push(`${id} ${foe}: ${String(e.stack || e).slice(0, 300)}`); }
      if (log.nan.length) bad.push(`${id} ${foe}: NaN ${[...new Set(log.nan)]}`);
      if (log.neg.length) bad.push(`${id} ${foe}: マイナスの 半径 ${[...new Set(log.neg)]}`);
    }
  }
  assert.deepEqual(bad.slice(0, 12), []);
});
test('文字: 絵の 中の 字は ひらがな・カタカナ・記号だけ。お知らせは 夜の 気配の ヒントだけ（何が どこに 出るかは 書かない）', () => {
  for (const f of ['skfx-m3-props', 'skfx-m3']) {
    const src = readFileSync(new URL(`../public/js/client/render/${f}.js`, import.meta.url), 'utf8').replace(/export const M3_STAR = \{[\s\S]*?\n\};/, '');
    assert.deepEqual(kanjiProblems(src, f), []);
  }
  const n = NEWS.find((x) => x.id === 'r139-nushi');
  assert.ok(n && n.title.length <= 14 && n.text.length <= 170);
  for (const x of NUSHI) for (const w of [MONSTERS[x.sp].name, x.land, ITEMS[x.item].name]) assert.ok(!n.text.includes(w), w);
  assert.equal(Object.keys(FRIENDS_NUSHI).length, Object.keys(MONSTERS_NUSHI_FOE).length);
});

test('幻の主（Lv180まで）が いても、物語の 追いつきの 上限は 上がらない・主は 強くした 魔物と 同じ あつかい', async () => {
  const { storyTopLv, enemyCatchLv } = await import('../public/js/shared/data/exp-slow.js');
  const top = Math.max(...Object.entries(MONSTERS).filter(([id, m]) => !m.boss && !/^(tm|nushi)_/.test(id)).map(([, m]) => m.lv || 0));
  assert.equal(storyTopLv(), top);
  const want = PART6_C18A_OPEN ? 180 : PART5_C17D_OPEN ? 179 : PART5_C16D_OPEN ? 168 : 164; // 物語の ふつうの 魔物の いちばん 高い レベル（第5部 第2章まで 168・第3章まで 179・第6部 第1章 第1幕で 180＝MAX_LEVEL）
  assert.ok(top <= want, String(top)); // 第146回: 第4部 第3章 第2幕を 開けると 150・第3幕を 開けると 152・第4幕を 開けると 154・第5部 第1幕を 開けると 157・第2幕を 開けると 158・第3幕を 開けると 160・第4幕を 開けると 162・第2章 第1幕を 開けると 164
  assert.equal(enemyCatchLv({ species: 'nushi_futago_w', lv: 180 }), top);
});
