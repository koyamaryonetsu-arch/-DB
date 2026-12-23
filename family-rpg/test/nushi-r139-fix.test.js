// 第139回 直し（遊んでの 確かめから）: 幻の主
//   1) くじらは「夜空」に もぐる（砂の 文・砂の 山を 出さない）・ほかの 主の 前ぶれも 合う 知らせに
//   2) 倒した数・弱点・落とし物は 図鑑に のる 方（仲間の すがた）へ  3) 魔物よけで 逃げない・わくの 外へ 出ない
//   4) オートは、呪文を はね返す 間は（弱く する 呪文も）となえない
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Battle } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { decideAlly } from '../public/js/shared/ai.js';
import { BURROW_PLACE, burrowWarn } from '../public/js/shared/battle-ch4.js';
import { bouncesBack } from '../public/js/shared/battle-temple.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { NUSHI, NUSHI_BY_ID, NUSHI_ABILITIES, dexSpecies, nushiFoe } from '../public/js/shared/data/monsters-nushi.js';
import { newCharacter, gainExp, expForLevel, fullHeal } from '../public/js/shared/stats.js';
import { noteDrop, noteSeen, noteTried } from '../public/js/shared/world/party.js';
import { mapState, moveSymbols } from '../public/js/shared/world/monsters.js';
import { nushiTiles, spawnNushi } from '../public/js/shared/world/nushi.js';
import { wkMarkOf } from '../public/js/client/battle-wk.js';
import { wkToken } from '../public/js/shared/skill-identity.js';
import { ch4Present, drawSkyBurrow } from '../public/js/client/battle-ch4.js';
import { templePresent } from '../public/js/client/battle-temple.js';
import { playCh4Fx } from '../public/js/client/render/battlefx-ch4.js';
import { GameWorld } from '../public/js/shared/world/world.js';
import { Bot } from './helpers.js';

function hero(job, lv, extra = {}) {
  const c = newCharacter({ id: `h_${job}`, name: 'てすと', job, look: {} });
  gainExp(c, expForLevel(lv), { raw: true });
  fullHeal(c);
  return Object.assign(c, extra);
}
const fight = (sp, { jobs = ['mage'], lv = 120, seed = 5, tactics = 'balanced', boss = true } = {}) => new Battle({
  rng: makeRng(seed), boss, canFlee: true, enemies: [sp],
  allies: jobs.map((j) => ({ char: hero(j, lv), kind: 'player', auto: true, tactics })),
});
const doAct = (b, c, cmd) => { const ev = { t: 'act', id: c.id, lines: [], upd: [] }; b.cur = ev; b.perform(c, cmd, ev); return ev; };
// がめん（知らせと えんしゅつだけ 見る）
function screen(b, ev) {
  const said = [], played = [];
  const scene = {
    c: new Map(b.combatants.map((x) => [x.id, { ...x, species: x.species }])), time: 1000, stage: null, destroyed: false,
    game: { audio: { sfx() {} } }, banner: (t) => said.push(t), shake() {}, center: () => ({ x: 100, y: 60 }), allyPt: () => ({ x: 50, y: 130 }), allies: () => [], enemies: () => [],
    fx: { play: (n) => played.push(n), at() {}, flashAt() {} },
  };
  const actor = scene.c.get(ev.fx.actor);
  ch4Present(scene, ev, ev.fx, ev.fx.anim, actor, 0);
  return { said, played, scene };
}

test('星の骨くじら: 夜空に もぐる。文・知らせ・絵の どこにも「砂」が 出ない。砂クジラは 今までどおり 砂', () => {
  for (const [sp, dive, word, place] of [['nushi_kujira_w', 'mnu_kujira_moguru', /夜空/, 'sky'], ['sand_whale', 'm_whale_dive', /砂の中/, 'sand']]) {
    const b = fight(sp, { jobs: ['warrior', 'mage'] }), w = b.enemies[0];
    const ev = doAct(b, w, { type: 'ability', id: dive });
    assert.equal(w.burrow.place, place);
    const a = screen(b, ev);
    assert.ok(a.said.some((t) => word.test(t)), a.said.join());
    const miss = doAct(b, b.allies[0], { type: 'attack', target: w.id });
    assert.ok(miss.lines.some((t) => word.test(t) && /もぐっている/.test(t)), miss.lines.join());
    b.flush();
    w.atb = 99;
    burrowWarn(b, (x) => ({ id: x.id, burrow: 2 }));
    const rise = b.flush().find((e) => e.fx?.type === 'burrowRise');
    const r = screen(b, rise);
    assert.deepEqual(r.played, [place === 'sky' ? 'sky_rise' : 'burrow_rise']);
    const all = [...ev.lines, ...a.said, ...miss.lines, ...rise.lines, ...r.said].join('\n');
    assert.equal(/砂/.test(all), place === 'sand', all);
    if (place === 'sky') assert.ok(/星/.test(all) && a.scene.c.get(w.id).diveAt === 1000, '尾が しずむ');
  }
  assert.equal(ABILITIES.mnu_kujira_moguru.anim, 'sky_burrow');
  const fx = new Proxy({}, { get: () => () => {} });
  for (const k of ['sky_burrow', 'sky_rise']) assert.ok(playCh4Fx(fx, k, [{ x: 100, y: 60 }], null), k);
  // 絵: もぐった すぐ あと（尾）・ふだん・前ぶれ
  const grad = { addColorStop() {} }, x = new Proxy({}, { get: (t, k) => (k === 'createRadialGradient' ? () => grad : () => {}), set: () => true });
  for (const [t, up] of [[100, false], [5000, false], [5000, true]]) drawSkyBurrow(x, { x: 80, y: 30, w: 104, h: 70, c: { diveAt: 0 } }, t, up, 1);
  // 線路の下の 大ネズミも 砂では なく 地面
  const rail = Object.values(ABILITIES).filter((q) => q.effect?.type === 'burrow');
  assert.ok(rail.every((q) => BURROW_PLACE[q.effect.place || 'sand']));
  for (const q of rail) if (!/砂/.test(q.cast)) assert.ok(q.effect.place, `${q.name}: 砂では ない 所`);
});

test('ほかの 主の 前ぶれ: 強く なる だけ・数える だけ の 時に「大技が来る！」と 言わない。鏡の魔王は「鏡が光った」', () => {
  for (const [id, a] of Object.entries(NUSHI_ABILITIES)) {
    if (!id.startsWith('mnu_') || a.effect.type !== 'telegraph' || a.effect.chant) continue;
    const next = ABILITIES[a.effect.next].effect, hits = [next, ...(next.parts || [])].some((p) => ['phys', 'magic'].includes(p.type));
    assert.equal(!!a.effect.banner, !hits || id === 'mnu_robo_1', `${id}: つぎが 攻撃で ない 時は 自分の 知らせ`);
    if (!a.effect.banner) continue;
    assert.ok(a.effect.banner.length <= 16);
    const b = fight(nushiFoe(`nushi_${id.split('_')[1]}`)), ev = doAct(b, b.enemies[0], { type: 'ability', id });
    assert.equal(ev.fx.banner, a.effect.banner, 'がめんへ');
  }
  const b = fight('nushi_kagami_w'), k = b.enemies[0], ev = doAct(b, k, { type: 'ability', id: 'mnu_kagami_hikari' });
  assert.ok(screen(b, ev).said.some((t) => t.startsWith('！鏡が光った！')));
  void templePresent;
  const spell = b.allies[0].abilities.find((id) => ABILITIES[id].kind === 'spell' && ABILITIES[id].target === 'enemy');
  const back = doAct(b, b.allies[0], { type: 'ability', id: spell, target: k.id });
  assert.ok(back.reflected && back.lines.some((t) => t.includes('鏡の魔王の鏡が光り、呪文を跳ね返した')) , back.lines.join());
});

test('図鑑: 主の「見た・倒した数・属性・落とし物」は 仲間の すがたへ。弱点の しるしも 出る', () => {
  for (const n of NUSHI) assert.equal(dexSpecies(nushiFoe(n.sp)), n.sp);
  for (const sp of ['wolf', 'nushi_kujira', 'golem']) assert.equal(dexSpecies(sp), sp);
  const c = {}, foe = 'nushi_kujira_w';
  noteSeen(c, [foe]);
  noteTried(c, new Set([`${foe}|light`]));
  noteDrop(c, foe, 'seed_hp');
  assert.deepEqual(c.bestiary, { nushi_kujira: { seen: 1, el_light: 1, drop_seed_hp: 1 } });
  // 戦いの 中の しるし（前に 倒した ことが ある）
  const weak = Object.entries(MONSTERS[foe].resist).find(([k, v]) => v > 1.1 && ['fire', 'ice', 'wind', 'blast', 'bolt', 'light', 'dark'].includes(k))[0];
  const skill = Object.keys(ABILITIES).find((id) => ABILITIES[id].kind === 'spell' && ABILITIES[id].effect.element === weak && ABILITIES[id].target === 'enemy');
  const e = { id: 'e1', species: foe, alive: true };
  const scene = (kills) => ({ myActor: { id: 'a', charId: 'c' }, game: { me: { id: 'c', kills, wkHit: wkToken(foe, skill) } }, enemies: () => [e] });
  const real = (kills) => { const s = scene(kills); s.wkLocal = new Map([['a', new Set([wkToken(foe, skill)])]]); return wkMarkOf(s, e, skill); };
  assert.equal(real({}), null);
  assert.ok(real({ nushi_kujira: 1 }), '図鑑の 方の 倒した数で 出る');
});

const until = async (bot, f, n = 200) => { for (let i = 0; i < n && !f(); i++) { bot.flushQueue(); await new Promise((r) => setTimeout(r, 2)); } return f(); };
async function solo(seed) {
  const world = new GameWorld({ offline: true, rng: makeRng(seed), rateLimit: false }), bot = new Bot(world, 'アオ');
  bot.send({ t: 'hello' });
  await bot.createAndPlay('warrior');
  await bot.settle();
  return { world, bot, s: bot.s, c: world.data.characters[bot.char.id] };
}

test('本当の 戦いで 主に 勝つと、図鑑の「倒した数」が 1 に なる（nushi_〜_w には のこらない）', { timeout: 60000 }, async () => {
  const { world, bot, s, c } = await solo(1501), n = NUSHI[0];
  gainExp(c, expForLevel(150), { raw: true });
  fullHeal(c);
  const { startFixedBattle } = await import('../public/js/shared/world/battles.js');
  const { nushiEnc } = await import('../public/js/shared/data/monsters-nushi.js');
  startFixedBattle(world, s, [s], nushiEnc(n));
  assert.ok(await until(bot, () => world.battles.size > 0));
  const b = [...world.battles.values()][0].battle;
  b.enemies[0].hp = 1;
  b.allies[0].hp = b.allies[0].maxHp = 99999;
  await bot.settle();
  assert.ok(await until(bot, () => !world.battles.size, 2000));
  assert.equal(c.kills?.[n.sp], 1, JSON.stringify([c.kills, c.bestiary, b.result?.outcome]));
  assert.equal(c.bestiary[n.sp].seen, 1);
  assert.ok(!c.kills[nushiFoe(n.sp)] && !c.bestiary[nushiFoe(n.sp)]);
});

test('魔物よけ: 主は 逃げない（ふつうの 魔物は 逃げる）。どう うごいても 出る 場所の わくの 外へ 行かない', async () => {
  const { world, s, c } = await solo(1502);
  for (const n of NUSHI) {
    const ms = mapState(world, n.map), tiles = nushiTiles(n);
    ms.symbols.clear();
    const sym = spawnNushi(world, ms, n);
    const [x0, y0, w, h] = n.area, out = () => sym.x < x0 || sym.y < y0 || sym.x >= x0 + w || sym.y >= y0 + h;
    // わくの はしに 近い マスから・レベルは 主より 上・魔物よけ
    const [ex, ey] = tiles.slice().sort((p, q) => Math.min(p[0] - x0, x0 + w - p[0], p[1] - y0, y0 + h - p[1]) - Math.min(q[0] - x0, x0 + w - q[0], q[1] - y0, y0 + h - q[1]))[0];
    Object.assign(sym, { x: ex + 0.5, y: ey + 0.5, hx: ex + 0.5, hy: ey + 0.5 });
    const p = { x: sym.x + (ex - x0 < w / 2 ? 1.5 : -1.5), y: sym.y, level: 200, repelUntil: world.now() + 1e9, invuln: 0, busy: false, flying: false, night: true, char: c, map: n.map };
    for (let i = 0; i < 400; i++) {
      moveSymbols(world, ms, 100, [p]);
      assert.notEqual(sym.state, 'flee', n.id);
      assert.ok(!out(), `${n.id}: ${sym.x.toFixed(1)},${sym.y.toFixed(1)}`);
    }
    // ふつうの 魔物は 今までどおり 逃げる
    const wolf = { ...sym, id: 'x', sp: 'wolf', qv: undefined, nu: undefined, box: undefined, busy: false, stun: 0, state: 'wander', x: ex + 0.5, y: ey + 0.5, level: 5 };
    ms.symbols.clear();
    ms.symbols.set('x', wolf);
    moveSymbols(world, ms, 100, [p]);
    assert.equal(wolf.state, 'flee');
    ms.symbols.clear();
  }
  void s;
});

test('オート: 鏡が かがやく 間は 呪文を 1つも となえない（弱く する 呪文も・どの 作戦でも）。消えたら また となえる', () => {
  let spells = 0;
  for (const boss of [true, false]) for (const tactics of ['balanced', 'aggressive', 'support', 'careful']) for (const job of ['mage', 'sage', 'priest']) {
    for (let seed = 1; seed <= 12; seed++) {
      const b = fight('nushi_kagami_w', { jobs: [job, 'warrior'], seed, tactics, boss }), k = b.enemies[0], a = b.allies[0];
      const foeSpell = (cmd) => cmd.type === 'ability' && ABILITIES[cmd.id].kind === 'spell' && ['enemy', 'group', 'enemies'].includes(ABILITIES[cmd.id].target);
      if (foeSpell(decideAlly(b, a))) spells++;
      k.reflect = { kind: 'mirror' };
      const cmd = decideAlly(b, a);
      assert.ok(!foeSpell(cmd) && !bouncesBack(b, a, cmd), `${job} ${tactics}: ${ABILITIES[cmd.id]?.name}`);
    }
  }
  assert.ok(spells > 20, `ふだんは となえる（${spells}）`);
  // ルカニ そのもの
  const b = fight('nushi_kagami_w', { jobs: ['sage'] }), k = b.enemies[0], a = b.allies[0], down = Object.keys(ABILITIES).find((id) => ABILITIES[id].kind === 'spell' && ABILITIES[id].effect.type === 'debuff' && ABILITIES[id].target === 'enemy');
  assert.ok(down && !bouncesBack(b, a, { type: 'ability', id: down, target: k.id }));
  k.reflect = { kind: 'mirror' };
  assert.ok(bouncesBack(b, a, { type: 'ability', id: down, target: k.id }));
  assert.ok(!bouncesBack(b, a, { type: 'attack', target: k.id }));
  assert.ok(MONSTERS.nushi_kagami_w && NUSHI_BY_ID.kagami);
});
