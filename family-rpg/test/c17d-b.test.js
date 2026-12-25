// 第159回: 第5部 第3章 第4幕「名前をよぶ」の 戦いと 品 … 名前・フダヒラリ・ゼロバン（番号札・三段・友だち・「…きゅ！」）・強さ・品・画面・文字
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
import { BOSS_HINTS, BOSS_HINT_WHO } from '../public/js/shared/data/boss-hints.js';
import { C17D_BATTLE, C17D_LV, C17D_TABLE } from '../public/js/shared/maps/c17d-flags.js';
import { C17C_CALLS } from '../public/js/shared/maps/c17c-flags.js';
import { C17D_MINIONS, C17D_ZERO } from '../public/js/shared/data/monsters-c17d.js';
import { C17D_ABILITIES, TAG, WHY, ALLTAG, KYU, STILL } from '../public/js/shared/data/abilities-c17d.js';
import { CALL } from '../public/js/shared/data/abilities-c17c.js';
import { FRIENDS17, FRIEND_MIN, friends17Of } from '../public/js/shared/data/c17d-friends.js';
import { C17D_FUN, ITEMS_C17D, PAPER17, LAMP17 } from '../public/js/shared/data/items-c17d.js';
import { body17, c17After, c17Damage, c17Effect, c17Plan, c17Pub, c17Tell, c17TurnStart, needs17 } from '../public/js/shared/battle-c17.js';
import { conf17 } from '../public/js/shared/battle-c17-kit.js';
import { ch9Party } from '../tools/sim-ch9.mjs';
import { CH15_IDS, CH15_FLAGS, ch15Ready, ch15Run } from '../tools/sim-ch15.mjs';
import { m15Def, M15_STAR } from '../public/js/client/render/skfx-m15.js';
import { STAR_D } from '../public/js/client/render/skfx-m15d.js';
import { foeDef, skDef } from '../public/js/client/render/skfx-k2.js';
import { PROPS } from '../public/js/client/render/skfx-k1-props.js';
import { BG } from '../public/js/client/render/skfx-k1-kit.js';
import { C17_CALL, c17CmdItems, c17Mark, c17Present, refresh17 } from '../public/js/client/battle-c17.js';
import { numbers17 } from '../public/js/client/battle-c17d.js';
import { monState } from '../public/js/client/battle-mon-state.js';
import { fineOf } from '../public/js/client/render/mon-fine-cache.js';
import { paintGear } from '../public/js/client/render/gear-icon-paint.js';
import { c8rCmdItems, c8rCmdPick } from '../public/js/client/battle-c8r.js';
import { checkFile } from '../tools/kanji-check.mjs';

const FLAGS = new Set(['c9_child', 'c9_act1', 'c9_song1', ...CH15_FLAGS]);
const FOUR = ['player', 'player', 'player', 'player'], SETS = [['player'], ['player', 'player'], ['player', 'npc', 'npc'], ['player', 'monster', 'monster', 'monster'], FOUR, [...FOUR, 'npc']];
function battle({ kinds = FOUR, seed = 3, human = false, friends = null, names = null } = {}) {
  const four = ch9Party('zero', 180, true);
  const allies = kinds.map((k, i) => ({ char: { ...structuredClone(four[i % 4]), ...(names ? { name: names[i] } : {}) }, kind: k, controller: k === 'player' ? `sim${i}` : null, auto: !(human && i === 0), tactics: 'balanced' }));
  return new Battle({ rng: makeRng(seed), boss: true, canFlee: false, allies, enemies: [C17D_ZERO], hooks: { leaderFlag: (f) => FLAGS.has(f), buddyName: () => 'ノッシ', keeperName: () => 'タマモリ', ...(friends ? { friends17: () => [...friends] } : {}) } });
}
const ev0 = (o = {}) => ({ lines: [], upd: [], results: [], ...o });
const lines = (ev) => [...ev.lines, ...(ev.postLines || [])].join('\n');
const turn = (b) => { const c = body17(b); c.telegraph = null; c17TurnStart(b, c, ev0(), false); return c.telegraph; };
const use = (b, id, c = body17(b), target = null) => { const ev = ev0({ ability: id }); if (c.side === 'enemy') c.telegraph = null; b.curCmd = { type: 'ability', id, target }; c17Effect(b, c, ABILITIES[id], ABILITIES[id].effect, ev); c17After(b, c, ev); return ev; };
const until = (b, want) => { for (let i = 0; i < 14; i++) { const t = turn(b); if (t === want) return use(b, t); } return assert.fail(want); };
const pubOf = (b) => c17Pub(body17(b));
const hit = (b, n, c = b.allies[0]) => { const g = body17(b), ev = ev0(), d = c17Damage(b, c, g, n, {}, ev); g.hp -= d; c17After(b, c, ev); return [d, ev]; };
// 三段めの はじまりまで 進める
const toHush = (b) => { hit(b, 9e6); assert.equal(turn(b), WHY); use(b, WHY); hit(b, 9e6); assert.equal(turn(b), ALLTAG); return use(b, ALLTAG); };

test('名前・フダヒラリ（仲間・自分だけの 技・ランク・素材）・出る 所', () => {
  assert.equal(MONSTERS[C17D_ZERO].name, 'ゼロバン');
  const e = FIXED_ENCOUNTERS[C17D_BATTLE.zero]; assert.ok(e.boss && e.canFlee === false && MONSTERS[C17D_ZERO].lv === C17D_LV.zero && ch15Ready('zero') && CH15_IDS.zero === C17D_ZERO);
  const b = battle(); assert.ok(b.mechBoss && b.tellAll && c17Tell(b) === 'zero' && b.allies.every((a) => a.abilities.includes(CALL)));
  for (const sp of C17D_MINIONS) {
    const m = MONSTERS[sp], f = MONSTER_FRIENDS[sp], own = f.learn.filter(([, a]) => C17D_ABILITIES[a]);
    assert.ok(m.name.length <= 8 && m.region === 8 && m.lv === C17D_LV.deck && f.rate >= 1 / 22 && f.mix[0] !== m.race && f.noFamily && MONSTER_RANKS[sp] && ITEMS[MAT_DROPS[sp][0]]?.type === 'mat' && monsterDrops(sp).length >= 3, sp);
    assert.ok(own.length === 2 && f.learn.filter(([l]) => l <= 10).length >= 2, sp);
    for (const [, a] of f.learn) assert.ok(ABILITIES[a], `${sp} ${a}`);
    for (const [, a] of own) assert.ok(skDef(a) && M15_STAR[a][0] === sp, a);
    const sum = Object.values(f.growth).reduce((a, v) => a + v, 0); assert.ok(sum >= 5.7 && sum <= 7.35, `${sp} ${sum}`);
  }
  for (const t of Object.values(C17D_TABLE)) assert.ok(ENCOUNTER_TABLES[t].length >= 3 && ZONE_BG[t], t);
});

test('番号札: 力が 半分 → 名前を よぶと 外れて、つぎの 技が 大きく なる（よぶ 相手を えらべる）', () => {
  const b = battle(), g = body17(b), cf = conf17(C17D_ZERO, b);
  const e = until(b, TAG), [id] = pubOf(b).tags17, t = b.get(id), who = b.allies.find((a) => a !== t);
  assert.ok(/番号札が付いた/.test(lines(e)) && pubOf(b).nums17[0] === b.allies.indexOf(t) + 1 && c17Tell(b) === 'tags17');
  assert.equal(c17Damage(b, t, g, 1000, {}, ev0()), Math.round(1000 * cf.tag.weak)); assert.equal(c17Damage(b, who, g, 1000, {}, ev0()), 1000);
  const s = use(b, CALL, who, id); assert.ok(!pubOf(b).tags17.length && pubOf(b).big17.includes(id) && who.defending && lines(s).includes(`${who.name}「${t.name}！」`) && /札が外れた/.test(lines(s)) && !/ミス|ダメージ/.test(lines(s)));
  assert.equal(c17Damage(b, t, g, 1000, {}, ev0()), Math.round(1000 * cf.big));
  b.c17.tags = [b.allies[1].id, b.allies[2].id]; use(b, CALL, b.allies[0], b.allies[2].id); assert.deepEqual(pubOf(b).tags17, [b.allies[1].id]);
  assert.ok(use(b, CALL, b.allies[1]).lines[0].includes('身を守った'), '自分の 名前は よべない');
});

test('よべる 人が いない 時は、1回 動いた あとに 卵番が よぶ ＝ どの 人数でも 必ず もどれる', () => {
  for (const kinds of SETS) {
    const b = battle({ kinds }); until(b, TAG); const t = b.get(pubOf(b).tags17[0]); for (const a of b.allies) if (a !== t) { a.hp = 0; a.alive = false; }
    const ev = ev0(); c17After(b, t, ev); assert.ok(!pubOf(b).tags17.length && b.c17.keeps === 1 && pubOf(b).big17.includes(t.id) && lines(ev).includes(`タマモリ「${t.name}！${t.name}です！」`), `${kinds}`);
  }
});

test('三段: 境目で 止まる → 友だちが 1回ずつ → 全員に 札 → 相棒の「…きゅ！」で 一人ずつ もどる', () => {
  for (const kinds of SETS) {
    const b = battle({ kinds }), g = body17(b), cf = conf17(C17D_ZERO, b);
    hit(b, 9e6); assert.ok(g.hp === Math.ceil(g.maxHp * cf.stages[0]) && !b.c17.won, '大きな 技でも 段を とばさない');
    const [d, e0] = hit(b, 500); assert.ok(d >= 1 && !/ミス/.test(lines(e0)) && b.c17.stage === 0);
    assert.equal(turn(b), WHY); assert.match(lines(use(b, WHY)), /なぜ、呼ぶのですか/); assert.equal(pubOf(b).stage17, 1);
    hit(b, 9e6); assert.equal(turn(b), ALLTAG); const a = use(b, ALLTAG), n = b.aliveAllies().length;
    assert.ok(pubOf(b).stage17 === 2 && pubOf(b).hush17 === 1 && pubOf(b).tags17.length === n && /だれの名前も、番号になった/.test(lines(a)));
    for (let i = 0; i < n; i++) { assert.ok(!needs17(b, b.allies[0]), '静かな 間は だれも おさなくて よい'); assert.equal(turn(b), KYU); const k = use(b, KYU); assert.ok(/ノッシ「…きゅ！」/.test(lines(k)) && pubOf(b).tags17.length === n - i - 1 && (i < n - 1) === !/寝言で/.test(lines(k))); }
    assert.ok(pubOf(b).hush17 === 0 && b.aliveAllies().every((x) => pubOf(b).big17.includes(x.id)));
    const [, end] = hit(b, 9e6); assert.ok(g.hp === 1 && b.c17.won && b.pendingEnd.outcome === 'win' && pubOf(b).down17 === 1 && /くっつかない/.test(lines(end)) && c17Tell(b) === null);
  }
});

test('友だち: 名前を よんだ 所の 順に 来る・足りなくても 3人は 来る・どの 助けも 相手を たおさない', () => {
  assert.equal(friends17Of().length, FRIEND_MIN); assert.equal(friends17Of(() => true).length, FRIENDS17.length); assert.deepEqual(friends17Of((f) => f === C17C_CALLS.mt).slice(0, 3), ['dorodon', 'mofu', 'hiemoe']);
  for (const f of FRIENDS17) {
    assert.ok(Object.values(C17C_CALLS).includes(f.flag) && (!f.sp || MONSTERS[f.sp]) && [...`${f.name}が来てくれた！`].length <= 16, f.id);
    const b = battle({ friends: [f.id] }), g = body17(b); hit(b, 9e6); turn(b); use(b, WHY); for (const a of b.allies) a.hp = Math.round(a.maxHp / 2); if (f.kind === 'peel') b.c17.tags = [b.allies[1].id]; const hp = g.hp;
    let ev; for (let i = 0; i < 12 && !b.c17.came; i++) { ev = ev0(); c17After(b, b.allies[0], ev); }
    assert.ok(b.c17.came === 1 && !b.c17.friends.length && lines(ev).includes(f.line) && g.hp >= Math.ceil(g.maxHp * b.c17.stages[1]) && !b.c17.won, f.id);
    if (['hit3', 'barrel', 'warm'].includes(f.kind)) assert.ok(g.hp < hp, f.id); if (f.kind === 'heal') assert.ok(b.allies.every((a) => a.hp > a.maxHp / 2)); if (f.kind === 'big') assert.equal(pubOf(b).big17.length, 4); if (f.kind === 'stop') assert.equal(turn(b), STILL); if (f.kind === 'guard') assert.ok(b.allies.every((a) => a.defending)); if (f.kind === 'peel') assert.ok(!pubOf(b).tags17.length);
  }
});

test('オート: よぶ。人が いる 時は 自動の 仲間が 1回 待つ ／ 長い 名前・変な 名前でも 進む', () => {
  const none = () => ({ type: 'attack' }), b = battle(); assert.equal(c17Plan(b, b.allies[0], none), null); until(b, TAG); const t = b.get(pubOf(b).tags17[0]), o = b.allies.find((a) => a !== t); assert.equal(c17Plan(b, o, none).id, CALL); assert.ok(!needs17(b, t));
  const h = battle({ human: true }); h.c17.tags = [h.allies[1].id]; const n = h.allies[2]; assert.equal(needs17(h, h.allies[0]), CALL); assert.equal(needs17(h, n), null); c17After(h, n, ev0({ ability: 'gira' })); assert.equal(needs17(h, n), CALL);
  const odd = battle({ names: ['<b>&"', 'ながいながいながいなまえ', '🌟', ''] }); toHush(odd); for (let i = 0; i < 4; i++) { turn(odd); use(odd, KYU); } assert.equal(pubOf(odd).hush17, 0);
});

test('強さ: 知って いる 4人・完全オート・1人だけ で 勝てる。長さは 12分 いない', () => {
  for (const [party, mode] of [['p4', 'know'], ['p4', 'auto'], ['solo', 'auto']]) {
    const l = [0, 1, 2, 3].map((i) => ch15Run('zero', undefined, mode, 9090 + i * 7919, { party }));
    assert.ok(l.filter((r) => r.outcome === 'win').length >= 2, `${party} ${mode}`);
    assert.ok(l.every((r) => r.seconds <= 720), `${party} ${mode} ${l.map((r) => Math.round(r.seconds))}`);
  }
});

test('品: 見た目 3こ・素材・絵', () => {
  const names = Object.values(ITEMS).map((x) => x.name); assert.equal(C17D_FUN.length, 3);
  for (const id of Object.keys(ITEMS_C17D)) { assert.ok(ITEMS[id] && ITEM_KANA[id] && PART3_LATE_ITEMS.has(id) && ITEMS[id].name.length <= 11 && names.filter((n) => n === ITEMS[id].name).length <= 1, id); if (ITEMS[id].type !== 'mat') assert.ok(paintGear(id, 48), id); }
  for (const id of C17D_FUN) assert.ok(ITEMS[id].rarity === 2 && !(ITEMS[id].price > 0) && (ITEMS[id].def || 0) < 30, id);
  for (const m of [PAPER17, LAMP17]) assert.ok(ITEMS[m].type === 'mat' && FX_BY_MAT[m], m);
  assert.ok(MONSTERS[C17D_ZERO].drops.bonus.includes(LAMP17));
});

test('がめん: 命令・相手を えらぶ／ 名前の 所の 番号／ 開き直す／ 札・知らせ（16字まで）／ 姿', () => {
  const H = { id: 'e0', species: C17D_ZERO, alive: true, c17Kind: 'zero', tags17: ['a1'], nums17: [2], big17: [], rest17: 0, dizzy17: 0, down17: 0, stage17: 0, hush17: 0 }, me = { id: 'a0', name: 'あき', alive: true, abilities: [] }, sent = [];
  let foe = H, menu = null; const al = [me, { id: 'a1', name: 'ゆうた', alive: true }, { id: 'a2', name: 'はな', alive: true }];
  const box = () => { const s = new Set(), c = { toggle: (k, v) => (v ? s.add(k) : s.delete(k)), has: (k) => s.has(k) }; return { textContent: '', classList: c }; }, boxes = new Map(al.map((a) => [a.id, { name: box(), box: box() }]));
  const sc = { allies: () => al, send: (m) => sent.push(m), c: new Map(), enemies: () => [foe], statusBoxes: boxes, showMenu: (items, done) => { menu = { items, done }; }, openCommand() {} }, vals = (x) => { foe = x; return c8rCmdItems(sc, me).items.map((i) => i.value); };
  assert.deepEqual(vals(H), [C17_CALL]); assert.match(c17CmdItems(sc, me).info, /ゆうた/); for (const o of [{ tags17: [], nums17: [] }, { tags17: ['a0'], nums17: [1] }, { hush17: 1 }]) assert.deepEqual(vals({ ...H, ...o }), []);
  vals(H); c8rCmdPick(sc, me, C17_CALL); assert.deepEqual(sent.at(-1), { type: 'ability', id: CALL, target: 'a1' });
  const two = { ...H, tags17: ['a1', 'a2'], nums17: [2, 3] }; vals(two); c8rCmdPick(sc, me, C17_CALL); assert.deepEqual(menu.items.map((i) => i.label), ['ゆうた（2番）', 'はな（3番）']); menu.done(menu.items[1]); assert.deepEqual(sent.at(-1), { type: 'ability', id: CALL, target: 'a2' });
  numbers17(sc, two); assert.ok(boxes.get('a1').name.textContent === '2番' && boxes.get('a2').name.textContent === '3番' && boxes.get('a1').box.classList.has('c17-num')); numbers17(sc, { ...H, tags17: [], nums17: [] }); assert.ok(boxes.get('a1').name.textContent === 'ゆうた' && !boxes.get('a1').box.classList.has('c17-num'));
  let open = 0; const s2 = { myActor: me, menu: {}, cmdEl: { querySelector: () => ({ textContent: 'あきはどうする？' }) }, openCommand: () => open++, c17Now: '' };
  assert.ok(refresh17(s2, H) && !refresh17(s2, H) && refresh17(s2, { ...H, tags17: [] }) && open === 2);
  assert.equal(c17Mark({ ...H, hush17: 1 }), null, '静かな 間は 札を 出さない');
  for (const [x, word, pose] of [[H, '2番', ''], [{ ...H, tags17: [], rest17: 1 }, '今だ', 'oh'], [{ ...H, tags17: [], big17: ['a0', 'a1'] }, '今だ', '']]) { const m = c17Mark(x); assert.ok([...m.text].length <= 16 && m.text.includes(word) && PROPS[m.art], m.text); if (pose && fineOf(`${x.species}~${pose}`)) assert.equal(monState(x)?.sp, `${x.species}~${pose}`); }
  const out = [], scene = { allies: () => al, game: { audio: { sfx() {} } }, banner: (t) => out.push(t), c: new Map(), shake() {} };
  const evs = [{ c17Down: { kind: 'zero' } }, { c17dStage: { n: 1 } }, { c17dStage: { n: 2 } }, { c17dTag: {} }, { c17dFriend: { id: 'captain', name: 'ツリバリ船長' } }]; for (const ev of evs) c17Present(scene, ev);
  assert.equal(out.length, evs.length); for (const t of out) assert.ok([...t].length <= 16, t);
  c17Present(scene, { c17dKyu: { id: 'a1' } }); assert.ok(scene.c17Name.name === 'ゆうた' && scene.c17Name.big && out.length === evs.length);
});

test('負けた 時の ヒント・技の 絵・文字（書かない 事）', () => {
  const id = C17D_BATTLE.zero; assert.ok(BOSS_HINTS[id].length === 3 && BOSS_HINTS[id].every((t) => t.length <= 42) && BOSS_HINT_WHO[id]);
  assert.equal(Object.keys(C17D_ABILITIES).length, 10); assert.deepEqual(Object.keys(STAR_D).sort(), Object.keys(C17D_ABILITIES).sort());
  for (const a of Object.keys(C17D_ABILITIES)) { const d = m15Def(a); assert.ok(d && foeDef(a, false) && MONSTERS[STAR_D[a][0]] && BG[d.row.bg] && d.row.len <= 1900 && d.row.h >= 300 && d.row.h <= 900, a); }
  const src = readFileSync(new URL('../public/js/client/render/skfx-m15d.js', import.meta.url), 'utf8');
  for (const [, n] of src.matchAll(/'(m15[a-z0-9]+)'/gi)) assert.ok(PROPS[n] || BG[n], n);
  for (const f of [...['monsters', 'abilities', 'encounters', 'companions', 'boss-hints', 'items'].map((k) => `shared/data/${k}-c17d.js`), 'shared/data/c17d-friends.js', 'shared/battle-c17d.js', 'client/battle-c17d.js', 'client/render/skfx-m15d.js', 'client/render/skfx-m15d-props.js']) {
    const url = new URL(`../public/js/${f}`, import.meta.url), res = checkFile(url.pathname); assert.deepEqual(res, [], `${f}: ${JSON.stringify(res.slice(0, 6))}`);
    assert.ok(!/さようなら|もう会えない|消えた|死/.test(readFileSync(url, 'utf8').replace(/^\s*\/\/.*$/gm, '')), f);
  }
});
