// 第158回: 第5部 第2章 第4幕「燃える氷」の 戦いと 品 … 名前・魔物 4しゅ・ヒエモエ（色のいれかわり）・相棒の 助け・強さ・品・画面・文字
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
import { MAT_DROPS, monsterDrops } from '../public/js/shared/data/loot.js';
import { FX_BY_MAT } from '../public/js/shared/data/forge-fx.js';
import { MONSTER_RANKS } from '../public/js/shared/data/monster-ranks.js';
import { SHOP_RANK_K } from '../public/js/shared/data/shop-rank.js';
import { BOSS_HINTS, BOSS_HINT_WHO } from '../public/js/shared/data/boss-hints.js';
import { C16D, C16D_BATTLE, C16D_LV, C16D_TABLE } from '../public/js/shared/maps/c16d-flags.js';
import { C16D_MINIONS, C16D_HIEMOE } from '../public/js/shared/data/monsters-c16d.js';
import { C16D_ABILITIES, HUE_RED, HUE_BLUE, BURST, STEAM, SNOW, STONE } from '../public/js/shared/data/abilities-c16d.js';
import { C16D_FUN, C16D_SHOP_ADD, C16D_SHOP_K, ITEMS_C16D, GLOW_MOSS, WARM_ICE } from '../public/js/shared/data/items-c16d.js';
import { body16d, c16dDamage, c16dEffect, c16dPlan, c16dPub, c16dTell, c16dTurnStart, hueNow } from '../public/js/shared/battle-c16d.js';
import { PAL16, pal16After, pal16Damage, pal16Pub, palHelp } from '../public/js/shared/battle-pal16.js';
import { ch9Party } from '../tools/sim-ch9.mjs';
import { CH15_IDS, CH15_FLAGS, ch15Ready, ch15Run } from '../tools/sim-ch15.mjs';
import { m14Def, m14Ids, M14_STAR } from '../public/js/client/render/skfx-m14.js';
import { foeDef, skDef } from '../public/js/client/render/skfx-k2.js';
import { PROPS } from '../public/js/client/render/skfx-k1-props.js';
import { BG } from '../public/js/client/render/skfx-k1-kit.js';
import { C16D_CMDS, C16D_POSES, C16D_SNOW, C16D_STONE, PAL_ART, PAL_STAGE, c16dCmdItems, c16dMark, c16dPresent, palSay, refresh16d } from '../public/js/client/battle-c16d.js';
import { monState } from '../public/js/client/battle-mon-state.js';
import { buddyStage } from '../public/js/shared/world/c15a-steps.js';
import { fineOf } from '../public/js/client/render/mon-fine-cache.js';
import { paintGear } from '../public/js/client/render/gear-icon-paint.js';
import { c8rCmdItems, c8rCmdPick } from '../public/js/client/battle-c8r.js';
import { checkFile } from '../tools/kanji-check.mjs';

const FLAGS = new Set(['c9_child', 'c9_act1', 'c9_song1', ...CH15_FLAGS]);
const FOUR = ['player', 'player', 'player', 'player'], SETS = [['player'], ['player', 'player'], ['player', 'npc', 'npc'], ['player', 'monster', 'monster', 'monster'], FOUR, [...FOUR, 'npc']];
function battle({ kinds = FOUR, seed = 3, pal = 'ノッシ', enemies = [C16D_HIEMOE], help = true } = {}) {
  const four = ch9Party('hiemoe', 169, true), boss = !!MONSTERS[enemies[0]].boss;
  const allies = kinds.map((k, i) => ({ char: structuredClone(four[i % 4]), kind: k, controller: k === 'player' ? `sim${i}` : null, auto: true, tactics: 'balanced' }));
  return new Battle({ rng: makeRng(seed), boss, canFlee: !boss, allies, enemies, hooks: { leaderFlag: (f) => FLAGS.has(f), buddyName: () => pal, palHelp: () => help } });
}
const ev0 = () => ({ lines: [], upd: [], results: [] });
const lines = (ev) => [...ev.lines, ...(ev.postLines || [])].join('\n');
const turn = (b) => { const c = body16d(b); c.telegraph = null; c16dTurnStart(b, c, ev0(), false); return c.telegraph; };
const use = (b, id, c = body16d(b)) => { const ev = ev0(); if (c.side === 'enemy') c.telegraph = null; c16dEffect(b, c, ABILITIES[id], ABILITIES[id].effect, ev); if (c.side === 'ally') pal16After(b, c, ev); body16d(b).hp = body16d(b).maxHp; return ev; };
const until = (b) => { for (let i = 0; i < 14; i++) { const t = turn(b); if (t === HUE_RED || t === HUE_BLUE) { use(b, t); return t; } } return assert.fail('色'); };
const back = (b) => { for (const a of b.allies) { a.alive = true; a.hp = a.maxHp; } };
const right = (b) => (hueNow(b) === 'red' ? SNOW : STONE);

test('名前・魔物 4しゅ（仲間・自分だけの 技・覚え方・ランク・素材）・出る 所', () => {
  assert.deepEqual(C16D_MINIONS.map((k) => MONSTERS[k].name), ['アトツケ', 'ボワット', 'モグホタル', 'ユラリン']);
  assert.equal(MONSTERS[C16D_HIEMOE].name, 'ヒエモエ');
  const e = FIXED_ENCOUNTERS[C16D_BATTLE.hiemoe]; assert.ok(e.boss && e.canFlee === false && MONSTERS[C16D_HIEMOE].lv === C16D_LV.hiemoe && ch15Ready('hiemoe') && CH15_IDS.hiemoe === C16D_HIEMOE);
  const b = battle(); assert.ok(b.mechBoss && b.tellAll && c16dTell(b) === 'hiemoe' && b.allies.every((a) => [SNOW, STONE].every((x) => a.abilities.includes(x))));
  const shapes = new Set();
  for (const sp of C16D_MINIONS) {
    const m = MONSTERS[sp], f = MONSTER_FRIENDS[sp], own = f.learn.filter(([, a]) => C16D_ABILITIES[a]);
    assert.ok(m.name.length <= 8 && m.region === 8 && m.lv >= 167 && m.lv <= 168 && f.rate >= 1 / 22 && f.mix.length && f.noFamily && MONSTER_RANKS[sp] && ITEMS[MAT_DROPS[sp][0]]?.type === 'mat' && monsterDrops(sp).length >= 3 && fineOf(sp), sp);
    assert.ok(own.length === 2 && f.learn.filter(([l]) => l <= 10).length >= 2, `${sp} Lv10 までに 2つ`);
    for (const [, a] of f.learn) assert.ok(ABILITIES[a], `${sp} ${a}`);
    for (const [, a] of own) assert.ok(skDef(a) && M14_STAR[a][0] === sp && !Object.entries(MONSTER_FRIENDS).some(([o, g]) => o !== sp && (g.learn || []).some(([, x]) => x === a)), a);
    const sum = Object.values(f.growth).reduce((a, v) => a + v, 0); assert.ok(sum >= 5.7 && sum <= 7.35, `${sp} ${sum}`);
    shapes.add(f.learn.map(([l]) => l).join());
  }
  assert.equal(shapes.size, 4);
  for (const t of Object.values(C16D_TABLE)) assert.ok(ENCOUNTER_TABLES[t].length >= 3 && ZONE_BG[t], t);
  assert.ok(C16D_MINIONS.every((sp) => Object.values(C16D_TABLE).some((t) => ENCOUNTER_TABLES[t].some((x) => x.group.some(([y]) => y === sp)))));
});

test('ヒエモエ: 赤 → 冷たく（need 回）→ 青に かわる → 熱く → 湯気で 大チャンス。はじめの 色は かわりばんこ', () => {
  const b = battle(), g = body16d(b), firsts = [], dmg = (el) => c16dDamage(b, b.allies[0], g, 1000, { element: el }, null);
  for (let k = 0; k < 4; k++) {
    const t = until(b), hue = hueNow(b), other = hue === 'red' ? 'blue' : 'red'; firsts.push(hue);
    assert.ok((t === HUE_RED) === (hue === 'red') && c16dPub(g).hue16d === hue && c16dPub(g).left16d === 2 && c16dTell(b) === `hue_${hue}`);
    assert.ok(dmg(hue === 'red' ? 'ice' : 'fire') === 1200 && dmg(hue === 'red' ? 'fire' : 'ice') === 600 && dmg('light') === 1000);
    const w = use(b, hue === 'red' ? STONE : SNOW, b.allies[3]); assert.ok(w.c16dWrong && !w.c16dCalm && b.c16d.held === 0 && hueNow(b) === hue && /へっちゃら/.test(lines(w)), 'ちがう 色は 効き目が 小さいだけ');
    assert.equal(use(b, right(b), b.allies[0]).c16dCalm.left, 1);
    const e2 = use(b, right(b), b.allies[1]); assert.ok(e2.c16dFlip.hue === other && hueNow(b) === other && b.c16d.held === 0 && c16dPub(g).step16d === 1);
    use(b, right(b), b.allies[2]); const e4 = use(b, right(b), b.allies[3]);
    assert.ok(e4.c16dSteam && !hueNow(b) && b.c16d.rest === 3 && c16dPub(g).steam16d === 3 && /今だ/.test(lines(e4)) && c16dTell(b) === 'steam16d' && dmg('phys') === 1600);
    for (let i = 0; i < 3; i++) { assert.equal(turn(b), STEAM); use(b, STEAM); }
    assert.equal(c16dPub(g).steam16d, 0);
  }
  assert.deepEqual(firsts, ['red', 'blue', 'red', 'blue']);
  // 氷・炎の 技でも 落ち着く。1つの 行動で 1回
  until(b); assert.equal(hueNow(b), 'red'); const ev = ev0(); c16dDamage(b, b.allies[0], g, 10, { element: 'ice' }, ev); c16dDamage(b, b.allies[0], g, 10, { element: 'ice' }, ev); assert.ok(ev.c16dCalm.how === 'elem' && b.c16d.held === 1);
  for (const hue of ['red', 'blue']) for (const [id, i] of [[SNOW, 0], [STONE, 3]]) { const q = battle(), a = q.allies[i]; q.c16d.hue = hue; a.status.blind = 9; const hp = body16d(q).hp, e = ev0(); c16dEffect(q, a, ABILITIES[id], ABILITIES[id].effect, e); assert.ok(body16d(q).hp === hp && !e.results.length && !/ミス|ダメージ/.test(lines(e)) && (e.c16dCalm || e.c16dWrong), '効き目の 文だけ'); }
  const n = battle(); use(n, SNOW, n.allies[0]); assert.ok(n.allies[0].defending && !n.c16d.held, '色が ない 時は ただの 防御');
});

test('ヒエモエ: 目かくしで 外れても 落ち着く・間に 合わないと あふれる・色と 分は のこる ＝ どの 人数でも 必ず できる（1人の 時は 2つめを 相棒が 手伝う）', () => {
  for (const [i, kinds] of SETS.entries()) {
    const b = battle({ kinds, seed: 5 + i }), g = body16d(b); let n = 0, bursts = 0;
    b.allies[0].status.blind = 9;
    for (let k = 0; k < 8 && !b.c16d.steams; k++) {
      until(b); use(b, right(b), b.allies[0]); n++; if (b.c16d.steams) break;
      const { held, step } = b.c16d; back(b); assert.equal(turn(b), BURST); const ev = use(b, BURST); bursts++;
      assert.ok(ev.c16dBurst && !hueNow(b) && b.allies.some((a) => a.hp < a.maxHp) && b.c16d.held === held && b.c16d.step === step && c16dPub(g).held16d === held, 'のこる'); back(b);
    }
    const need = c16dPub(g).need16d; assert.ok(b.c16d.steams === 1 && n === (kinds.length < 2 ? 1 : need * 2) && bursts === n - 1, `${kinds} ${n}`);
  }
  for (const [pal, name] of [['ノッシ', 'ノッシ'], ['', '相棒']]) { const b = battle({ kinds: ['player'], pal }); until(b); const ev = use(b, SNOW, b.allies[0]); assert.ok(ev.c16dSteam && ev.c16dFlip && ev.pal16.kind === 'stone' && lines(ev).includes(`${name}が、ほかほかの焼き石`)); }
});

test('たおさない: HP 1 で まるい 湯気に なる（勝ち）', () => {
  const b = battle(), g = body16d(b), ev = ev0(); g.hp -= c16dDamage(b, b.allies[0], g, 9999999, {}, ev);
  assert.ok(g.hp === 1 && b.c16d.won && b.pendingEnd.outcome === 'win' && /まるい湯気/.test(lines(ev)) && c16dPub(g).down16d === 1 && c16dDamage(b, b.allies[0], g, 50, {}, ev0()) === 0 && hueNow(b) === '');
  assert.ok(readFileSync(new URL('../public/js/shared/world/battles.js', import.meta.url), 'utf8').includes('q?.c16d'), '「やっつけた」と 言わない');
});

test('相棒: わくを 取らない・家族が ひとまわり 動くと 1つ 助ける（かばう・運ぶ・ほえる）・ほかの 戦いには 出ない', () => {
  const b = battle(), g = body16d(b), [p, q] = b.allies;
  assert.ok(b.allies.length === 4 && pal16Pub(g).pal16 === 1);
  // ひとまわり（4回）で 1つ
  let n = 0; for (let i = 0; i < 8; i++) { const ev = ev0(); pal16After(b, b.allies[i % 4], ev); if (ev.pal16) { n++; assert.equal(i % 4, 3); assert.equal(ev.pal16.kind, 'roar'); } } assert.equal(n, 2);
  q.hp = Math.round(q.maxHp * 0.5); const e1 = ev0(); assert.equal(palHelp(b, e1), 'guard'); assert.equal(e1.pal16.to, q.id);
  assert.equal(pal16Damage(b, g, p, 100, ev0()), 100); const e2 = ev0(); assert.equal(pal16Damage(b, g, q, 100, e2), 70); assert.equal(e2.pal16.kind, 'shield'); assert.equal(pal16Damage(b, g, q, 100, ev0()), 100, '1回だけ');
  const hp = q.hp; assert.equal(palHelp(b, ev0()), 'carry'); assert.ok(q.hp > hp && q.hp - hp <= Math.ceil(q.maxHp * PAL16.heal));
  assert.ok(PAL16.guard >= 0.7 && PAL16.heal <= 0.05 && PAL16.roar <= 90, '足しは 1わり5分まで');
  // 出る 所: 相棒が 大きく なった あとの 第5部の 魔物と ヒエモエだけ
  assert.ok(battle({ enemies: ['c16d_mouse', 'c16c_owl'] }).pal16);
  assert.ok(!battle({ enemies: ['c16d_mouse'], help: false }).pal16); assert.ok(!battle({ enemies: ['pururin'] }).pal16); assert.ok(!battle({ enemies: ['c16d_mouse', 'pururin'] }).pal16);
  for (const k of ['c16c_mofu', 'c16b_dorodon', 'c15d_king']) assert.ok(MONSTERS[k].boss && !battle({ enemies: [k] }).pal16, k);
  assert.equal(buddyStage({ [C16D.side]: 1, c15d_start: 1 }), PAL_STAGE);
});

test('オート: 色に 合う 物を 投げる・色が ない 時は ふつう', () => {
  const none = () => ({ type: 'attack' }), b = battle(); assert.equal(c16dPlan(b, b.allies[0], none), null);
  until(b); assert.equal(c16dPlan(b, b.allies[0], none).id, SNOW); use(b, SNOW, b.allies[0]); use(b, SNOW, b.allies[1]); assert.equal(c16dPlan(b, b.allies[0], none).id, STONE);
  assert.equal(c16dPlan({ allies: [] }, b.allies[0], none), undefined);
});

test('強さ: 知って いる 4人・完全オート・1人だけ で 勝てる。長さは 10分 いない', () => {
  for (const [party, mode] of [['p4', 'know'], ['p4', 'auto'], ['solo', 'auto']]) {
    const l = [0, 1, 2, 3].map((i) => ch15Run('hiemoe', undefined, mode, 9090 + i * 7919, { party }));
    assert.ok(l.filter((r) => r.outcome === 'win').length >= 2, `${party} ${mode}`);
    assert.ok(l.every((r) => r.seconds <= 600), `${party} ${mode} ${l.map((r) => Math.round(r.seconds))}`);
  }
});

test('品: 店の ランク 23（10こ）・見た目 3こ（弱い）・素材・札の 絵', () => {
  assert.ok(C16D_SHOP_ADD.length === 10 && C16D_FUN.length === 3); assert.deepEqual(SHOP_RANK_K[23], C16D_SHOP_K);
  const names = Object.values(ITEMS).map((x) => x.name);
  for (const id of Object.keys(ITEMS_C16D)) { assert.ok(ITEMS[id] && ITEM_KANA[id] && PART3_LATE_ITEMS.has(id) && ITEMS[id].name.length <= 11 && names.filter((n) => n === ITEMS[id].name).length <= 1, id); if (ITEMS[id].type !== 'mat') assert.ok(paintGear(id, 48), id); }
  const j5 = (cat) => Math.min(...Object.values(ITEMS).filter((x) => x.src === 'job5' && x.cat === cat).map((x) => x.atk));
  for (const id of C16D_SHOP_ADD) { const it = ITEMS[id]; assert.ok(it.rank === 10 && it.rarity === 0 && it.price >= 86000 && it.price <= 94000 && Object.keys(it.bonus).length && (it.fx || it.resist), id); if (it.atk) assert.ok(it.atk < j5(it.cat), id); else if (it.type === 'head') assert.ok(it.def <= 85, id); }
  for (const id of C16D_FUN) assert.ok(ITEMS[id].rarity === 2 && !(ITEMS[id].price > 0) && (ITEMS[id].atk || 0) < 45 && (ITEMS[id].def || 0) < 30, id);
  for (const m of [GLOW_MOSS, WARM_ICE]) assert.ok(ITEMS[m].type === 'mat' && FX_BY_MAT[m], m);
  assert.ok(MONSTERS[C16D_HIEMOE].drops.bonus.includes(WARM_ICE));
});

test('がめん: 命令が 本当の 道すじで 出る（いつも 同じ 順）・はじめから カーソル・送る／ 開き直す／ 札・知らせ（16字まで。形と 字でも）／ 姿', () => {
  const H = { id: 'e0', species: C16D_HIEMOE, alive: true, c16dKind: 'hiemoe', hue16d: 'red', step16d: 0, held16d: 0, need16d: 2, left16d: 2, steam16d: 0, down16d: 0 }, me = { id: 'a0', abilities: [] }, sent = [];
  let foe = H; const sc = { allies: () => [], send: (m) => sent.push(m), c: new Map(), enemies: () => [foe] }, vals = (x) => { foe = x; return c8rCmdItems(sc, me).items.map((i) => i.value); };
  for (const h of ['red', 'blue']) assert.deepEqual(vals({ ...H, hue16d: h }), [C16D_SNOW, C16D_STONE]);
  assert.deepEqual(vals({ ...H, hue16d: '' }), []); assert.deepEqual(vals({ ...H, hue16d: '', steam16d: 2 }), []); assert.ok(/攻撃/.test(c16dCmdItems(sc, me).info));
  for (const [v, id] of [[C16D_SNOW, SNOW], [C16D_STONE, STONE]]) { c8rCmdPick(sc, me, v); assert.deepEqual(sent.at(-1), { type: 'ability', id }); assert.ok(C16D_CMDS.has(v)); }
  const js = readFileSync(new URL('../public/js/client/battle.js', import.meta.url), 'utf8');
  assert.ok(js.includes('C16D_CMDS.has(items[0]?.value)')); for (const v of C16D_CMDS) assert.ok(js.includes(`case '${v}':`), v);
  let open = 0; const s2 = { myActor: me, menu: {}, cmdEl: { querySelector: () => ({ textContent: 'ゆうたはどうする？' }) }, openCommand: () => open++, c16dNow: '' };
  assert.ok(refresh16d(s2, H) && !refresh16d(s2, H) && refresh16d(s2, { ...H, hue16d: 'blue' }) && open === 2);
  for (const [x, art, word, pose] of [[H, 'm12hono', '冷たく', '~red'], [{ ...H, hue16d: 'blue' }, 'm14toge', '熱く', '~blue'], [{ ...H, hue16d: '', steam16d: 2 }, 'm14yuge', '今だ', '~steam']]) { const m = c16dMark(x); assert.ok([...m.text].length <= 16 && m.text.includes(word) && m.art === art && PROPS[art] && monState(x)?.sp === x.species + pose && fineOf(x.species + pose), m.text); }
  assert.equal(c16dMark({ ...H, hue16d: '' }), null); assert.equal(monState({ ...H, hue16d: '', down16d: 1 }).sp, `${C16D_HIEMOE}~calm`); for (const k of C16D_POSES) assert.ok(fineOf(`${C16D_HIEMOE}~${k}`), k);
  const out = [], scene = { game: { audio: { sfx() {} } }, banner: (t) => out.push(t), c: new Map(), shake() {} };
  const evs = [{ c16dDown: {} }, { c16dSteam: {} }, ...['red', 'blue'].flatMap((hue) => [{ c16dFlip: { hue } }, { c16dCalm: { was: hue, left: 1 } }, { c16dHue: { hue } }, { c16dWrong: { hue } }, { c16dBurst: { hue } }]), ...['guard', 'carry', 'roar', 'snow', 'stone', 'shield'].flatMap((kind) => ['ノッシ', 'あいうえおかきくけこ', ''].map((name) => ({ pal16: { kind, name } })))];
  for (const ev of evs) c16dPresent(scene, ev);
  assert.equal(out.length, evs.length); for (const t of out) assert.ok([...t].length <= 16, t);
  for (const [k, a] of Object.entries(PAL_ART)) assert.ok(PROPS[a] && palSay({ kind: k, name: 'ノッシ' }).startsWith('ノッシ'), k);
});

test('負けた 時の ヒント・技の 絵（主役・小物・景色が そろう）・文字', () => {
  const id = C16D_BATTLE.hiemoe; assert.ok(BOSS_HINTS[id].length === 3 && BOSS_HINTS[id].every((t) => t.length <= 42) && BOSS_HINT_WHO[id]);
  assert.equal(Object.keys(C16D_ABILITIES).length, 17);
  for (const a of Object.keys(C16D_ABILITIES)) assert.ok(m14Def(a) && ([SNOW, STONE].includes(a) || foeDef(a, false)), a);
  for (const a of m14Ids()) { const d = m14Def(a); assert.ok(MONSTERS[M14_STAR[a][0]] && BG[d.row.bg] && d.row.len <= 1580 && d.row.h >= 300 && d.row.h <= 760, a); }
  const src = readFileSync(new URL('../public/js/client/render/skfx-m14.js', import.meta.url), 'utf8');
  for (const [, n] of src.matchAll(/'(m1[234][a-z]+)'/g)) assert.ok(PROPS[n] || BG[n], n);
  for (const f of [...['monsters', 'abilities', 'encounters', 'companions', 'boss-hints', 'items'].map((k) => `shared/data/${k}-c16d.js`), 'shared/battle-c16d.js', 'shared/battle-pal16.js', 'client/battle-c16d.js', 'client/render/skfx-m14.js', 'client/render/skfx-m14-props.js']) { const res = checkFile(new URL(`../public/js/${f}`, import.meta.url).pathname); assert.deepEqual(res, [], `${f}: ${JSON.stringify(res.slice(0, 3))}`); }
});
