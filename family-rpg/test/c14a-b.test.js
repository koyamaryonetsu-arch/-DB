// 第4部 第3章 第1幕「霧の向こう」B班（戦いと 品）の テスト（docs/plan-part4.md の 14-3・15・16・さいごの B班の 実装メモ）
// ・名前の 約束・ふつうの 魔物 6しゅ（自分だけの 技 2つ・覚え方は みんな ちがう 形）・ガブロク（音を 消して 止める）・フエフキン（曲ごとの そなえ）
// ・オート・人数・強さ（tools/sim-ch14.mjs）・1回の 攻撃の 上限・店の ランク 18・素材・ヒント・絵・背景・がめんの しるし・文字
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Battle, dmgKFor } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { ITEMS, ITEM_KANA, PART3_LATE_ITEMS } from '../public/js/shared/data/items.js';
import { FIXED_ENCOUNTERS, ENCOUNTER_TABLES, ZONE_BG } from '../public/js/shared/data/encounters.js';
import { monsterDrops, MAT_DROPS } from '../public/js/shared/data/loot.js';
import { MONSTER_FRIENDS } from '../public/js/shared/data/companions.js';
import { MONSTER_RANKS } from '../public/js/shared/data/monster-ranks.js';
import { BOSS_HINTS, BOSS_HINT_WHO } from '../public/js/shared/data/boss-hints.js';
import { FX_BY_MAT } from '../public/js/shared/data/forge-fx.js';
import { isPart3 } from '../public/js/shared/data/era-r110.js';
import { SHOP_RANK_K } from '../public/js/shared/data/shop-rank.js';
import { sdMonsterPool } from '../public/js/shared/data/secret.js';
import { C14A_BATTLE_B, C14A_TABLE_B, C14A_TRACKS_B, C14A_BG_B, C14A_LV_B } from '../public/js/shared/data/c14a-names-b.js';
import { MONSTERS_C14A, C14A_MINIONS, C14A_RAT, C14A_PIPER, C14A_PUP, C14A_SONGS, C14A_MAT_DROPS, C14A_MEDAL } from '../public/js/shared/data/monsters-c14a.js';
import { C14A_ABILITIES, LISTEN, CALL, DAZE, SONG, SONG_ACT } from '../public/js/shared/data/abilities-c14a.js';
import { FIXED_C14A, ENCOUNTERS_C14A } from '../public/js/shared/data/encounters-c14a.js';
import { FRIENDS_C14A } from '../public/js/shared/data/companions-c14a.js';
import { C14A_SHOP_WEAPONS, C14A_SHOP_ARMOR, FLUTE_SHARD, ITEMS_C14A, C14A_WEAPON_K, C14A_SHOP_K } from '../public/js/shared/data/items-c14a.js';
import { C14A_BOSS_HINTS } from '../public/js/shared/data/boss-hints-c14a.js';
import { c14aAfter, c14aDamage, c14aEffect, c14aPlan, c14aPub, c14aTell, c14aTurnStart, bodyOf, guardedNow, isQuiet, listenWarn, pupsUp, songNow, SONGS } from '../public/js/shared/battle-c14a.js';
import { ch9Party, LV9 } from '../tools/sim-ch9.mjs';
import { CH14_IDS, CH14_LV, CH14_FLAGS, ch14Ready, ch14Run } from '../tools/sim-ch14.mjs';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { hasMonFine } from '../public/js/client/render/mon-fine.js';
import { battleBgSpec } from '../public/js/client/render/battlefx.js';
import { m4Def, m4Ids, M4_STAR } from '../public/js/client/render/skfx-m4.js';
import { foeDef, skDef } from '../public/js/client/render/skfx-k2.js';
import { PROPS } from '../public/js/client/render/skfx-k1-props.js';
import { BG } from '../public/js/client/render/skfx-k1-kit.js';
import { c14aMark, c14aPresent, SONG_ART, SONG_CUE } from '../public/js/client/battle-c14a.js';
import { SFX_C14A } from '../public/js/client/sfx-c14a.js';
import { checkFile } from '../tools/kanji-check.mjs';

const groupOf = (id) => FIXED_ENCOUNTERS[id].group.flatMap(([sp, n]) => Array(n).fill(sp));
const FLAGS = Object.fromEntries(['c9_child', 'c9_act1', 'c9_song1', ...CH14_FLAGS].map((f) => [f, true]));
const FOUR = ['player', 'player', 'player', 'player'];
function battle(key = 'piper', { kinds = FOUR, seed = 3, noGuest = true } = {}) {
  const four = ch9Party(key, CH14_LV[key], true);
  const allies = kinds.map((k, i) => ({ char: structuredClone(four[i % 4]), kind: k, controller: k === 'player' ? `sim${i}` : null, auto: true, tactics: 'balanced' }));
  void noGuest;
  return new Battle({ rng: makeRng(seed), boss: true, canFlee: false, allies, enemies: groupOf(CH14_IDS[key]), hooks: { leaderFlag: (f) => !!FLAGS[f] } });
}
const ev0 = () => ({ lines: [], upd: [], results: [] });
const lines = (ev) => [...ev.lines, ...(ev.postLines || [])].join('\n');
const turn = (b, c = bodyOf(b)) => { c.telegraph = null; c14aTurnStart(b, c, ev0(), false); return c.telegraph; };
const use = (b, id, c = bodyOf(b)) => { const ev = ev0(); c.telegraph = null; c14aEffect(b, c, ABILITIES[id], ABILITIES[id].effect, ev); return ev; };
// 前ぶれまで すすめる
function omen(b, id) {
  for (let i = 0; i < 12; i++) if (turn(b) === id) return use(b, id);
  return assert.fail('前ぶれが 来ない');
}
// ねらった 曲を 吹かせる
function sing(song) {
  for (let seed = 1; seed < 60; seed++) {
    const b = battle('piper', { seed });
    const ev = omen(b, SONG);
    if (songNow(b) === song) return { b, ev };
  }
  return assert.fail(song);
}
const acts = (b, c, cmd) => { const ev = ev0(); c14aAfter(b, c, ev, cmd); return ev; };

test('名前の 約束: 戦い・出現表・Lv・曲・背景。どちらも にげられない・しくみの ある ボス', () => {
  assert.deepEqual(C14A_BATTLE_B, { rat: 'c14a_bigrat', piper: 'c14a_piper' });
  assert.deepEqual(C14A_TABLE_B, { road: 't14a_road', store: 't14a_store' });
  assert.deepEqual(C14A_LV_B, { road: 147, store: 148, rat: 148, piper: 149 });
  assert.equal(C14A_TRACKS_B.piper, 'c14_piper');
  for (const id of Object.values(C14A_BATTLE_B)) {
    const e = FIXED_ENCOUNTERS[id];
    assert.ok(e === FIXED_C14A[id] && e.boss && e.canFlee === false && ch14Ready(id === C14A_RAT ? 'rat' : 'piper'), id);
    assert.ok(battleBgSpec(e.bg)?.deco.startsWith('c14a_'), e.bg);
    assert.ok(isPart3(id), '第4部の ボスは 時代の 倍率を かけない');
  }
  assert.equal(MONSTERS[C14A_RAT].name, '大ネズミのガブロク');
  assert.equal(MONSTERS[C14A_PIPER].name, '笛吹きフエフキン');
  for (const k of ['rat', 'piper']) { const b = battle(k); assert.ok(b.mechBoss && b.tellAll && b.c9songOn && c14aTell(b), k); }
});

test('ふつうの 魔物 6しゅ: 名前・Lv・どれも 仲間に なる・自分だけの 技 2つ（ほかの 魔物は 覚えない）・覚え方は 6つとも ちがう 形・出現表', () => {
  assert.deepEqual(C14A_MINIONS.map((k) => MONSTERS[k].name), ['おさらくん', 'きりわらべ', 'からぶくろ', 'つられネズミ', 'おさじ兵', 'ころがりダル']);
  const shapes = new Set();
  const races = new Set();
  for (const sp of C14A_MINIONS) {
    const m = MONSTERS[sp], f = MONSTER_FRIENDS[sp];
    assert.ok(m.region === 7 && [147, 148].includes(m.lv) && !m.boss && m.hp > 0 && m.exp > 0 && m.gold > 0, sp);
    assert.ok(f && f === FRIENDS_C14A[sp] && MONSTER_RANKS[sp], sp);
    assert.ok(MAT_DROPS[sp] && ITEMS[C14A_MAT_DROPS[sp][0]]?.type === 'mat', sp);
    const own = f.learn.filter(([, id]) => /^m14_/.test(id));
    assert.equal(own.length, 2, `${sp}: 自分だけの 技`);
    for (const [, id] of own) {
      assert.ok(ABILITIES[id] === C14A_ABILITIES[id] && skDef(id) && m4Def(id), id);
      for (const [o, g] of Object.entries(MONSTER_FRIENDS)) if (o !== sp) assert.ok(!(g.learn || []).some(([, x]) => x === id), `${o} も ${id}`);
    }
    shapes.add(f.learn.map(([l]) => l).join(','));
    races.add(m.race);
  }
  assert.equal(shapes.size, 6, '覚える レベルの ならびは みんな ちがう');
  assert.ok(races.size >= 5);
  for (const [z, t] of Object.entries(ENCOUNTERS_C14A)) {
    assert.equal(ENCOUNTER_TABLES[z], t);
    assert.ok(ZONE_BG[z]);
    for (const e of t) for (const [sp] of e.group) assert.equal(MONSTERS[sp].lv, z === 't14a_road' ? 147 : 148, sp);
  }
  assert.deepEqual([...new Set(Object.values(ENCOUNTERS_C14A).flat().flatMap((e) => e.group.map((g) => g[0])))].sort(), [...C14A_MINIONS].sort());
  assert.deepEqual(Object.keys(MONSTERS_C14A).length, 8);
  assert.ok(MONSTERS[C14A_PUP] && !Object.keys(MONSTERS).includes(C14A_PUP), '子ネズミは 数えない');
  assert.ok(!sdMonsterPool().some((sp) => /^c14/.test(sp)), 'ひみつのダンジョンの 魔物は 前の まま');
});

test('ガブロク: 耳を すませる（攻撃 しない）→ 子ネズミを 呼ぶ。音の 技・ねむり・沈黙で 止まる → つぎの 番は きょろきょろ', () => {
  const b = battle('rat');
  assert.equal(b.enemies.length, 1);
  const hp = b.allies.map((a) => a.hp);
  const ev = omen(b, LISTEN);
  assert.ok(listenWarn(b) && ev.atbAfter < 0 && ev.c14aListen && c14aTell(b) === 'listen');
  assert.match(lines(ev), /耳をすませた/);
  assert.deepEqual(b.allies.map((a) => a.hp), hp);
  assert.equal(turn(b), CALL);
  use(b, CALL);
  assert.equal(pupsUp(b).length, 2);
  assert.ok(pupsUp(b).every((p) => p.species === C14A_PUP && p.maxHp > 0));
  // 止める
  omen(b, LISTEN);
  const quiet = Object.keys(ABILITIES).find((id) => isQuiet(ABILITIES[id]) && ABILITIES[id].effect?.status === 'sleep');
  acts(b, b.allies[1], { type: 'attack' });
  assert.ok(listenWarn(b), 'ふつうの 攻撃では 止まらない');
  const e2 = acts(b, b.allies[1], { type: 'ability', id: quiet || 'sleep' });
  assert.ok(!listenWarn(b) && e2.c14aHush, '音が 消えた');
  assert.equal(turn(b), DAZE);
  use(b, DAZE);
  assert.equal(pupsUp(b).length, 2, 'ふえない');
  for (let i = 0; i < 6; i++) { omen(b, LISTEN); turn(b); use(b, CALL); }
  assert.ok(pupsUp(b).length <= 4, '4ひきまで');
  // 少ない 人数では 1ぴきずつ
  const two = battle('rat', { kinds: ['player', 'player'] });
  omen(two, LISTEN); turn(two); use(two, CALL);
  assert.equal(pupsUp(two).length, 1);
});

test('ガブロクも フエフキンも たおさない: HP 1 で 目が 覚める／笛を 下ろす（勝ち・図鑑に 数える）', () => {
  for (const [k, re] of [['rat', /目が、ぱっちりと覚めた/], ['piper', /笛を下ろした/]]) {
    const b = battle(k), t = bodyOf(b), ev = { ...ev0(), t: 'act' };
    if (k === 'rat') { omen(b, LISTEN); turn(b); use(b, CALL); }
    const d = c14aDamage(b, b.allies[0], t, t.hp + 500, {}, ev);
    assert.equal(d, t.hp - 1);
    assert.match(lines(ev), re);
    assert.ok(b.pendingEnd?.outcome === 'win' && b.killed.includes(t.species) && ev.c14aDown);
    assert.equal(pupsUp(b).length, 0);
    assert.ok(!c14aTell(b));
  }
});

test('フエフキン: 前ぶれに 曲の 名前と そなえ方が 出る・続けて 同じ 曲は 吹かない・曲ごとの 絵（fxAs）と 合図の 音', () => {
  const b = battle();
  let last = null;
  for (let i = 0; i < 10; i++) {
    const ev = omen(b, SONG), s = songNow(b);
    assert.ok(C14A_SONGS.includes(s) && s !== last, `${last} → ${s}`);
    last = s;
    assert.ok(lines(ev).includes(`${SONGS[s].name}を、吹き始めた`) && ev.name === SONGS[s].name && ev.atbAfter < 0);
    assert.equal(ev.fxAs, `m14p_song_${s}`);
    assert.ok(foeDef(ev.fxAs, false), ev.fxAs);
    const said = [], sfx = [];
    c14aPresent({ game: { audio: { sfx: (id) => sfx.push(id) } }, banner: (t) => said.push(t), c: b.byId || new Map(b.allies.map((a) => [a.id, a])) }, ev);
    assert.deepEqual(sfx, [SONG_CUE[s]]);
    assert.ok(SFX_C14A[SONG_CUE[s]]);
    assert.equal(said[0], `${SONGS[s].name}を、吹き始めた！`);
    assert.ok(said[0].length <= 16, 'はみ出さない');
    if (s === 'dance') assert.ok(lines(ev).includes(b.get(b.c14a.who).name));
    assert.equal(turn(b), SONG_ACT[s]);
    use(b, SONG_ACT[s]);
    assert.equal(songNow(b), null);
    for (const a of b.allies) Object.assign(a, { hp: a.maxHp, alive: true, status: {}, defending: false });
  }
});

test('行進の曲: 身を 守った 人は 小さな ダメージ ／ 子守歌: 動いた 人は ねむらない・守った 人は ねむる ／ 踊りの曲: 名前の 人が 守れば 何も 起きない', () => {
  {
    const { b } = sing('march');
    b.allies[0].defending = true;
    assert.ok(guardedNow(b, b.allies[0]) && !guardedNow(b, b.allies[1]));
    const hp = b.allies.map((a) => a.hp);
    const ev = use(b, SONG_ACT.march);
    const lost = b.allies.map((a, i) => (hp[i] - a.hp) / a.maxHp);
    const open = Math.max(...lost.slice(1));
    assert.ok(lost[0] < open * 0.5 && open > 0.3, lost.map((v) => v.toFixed(2)).join(' '));
    assert.deepEqual(ev.c14aDo.kept, [b.allies[0].id]);
  }
  {
    const { b } = sing('lull');
    acts(b, b.allies[0], { type: 'attack' });
    acts(b, b.allies[1], { type: 'defend' });
    const ev = use(b, SONG_ACT.lull);
    assert.ok(!b.allies[0].status.sleep, '動いた 人');
    assert.ok(!ev.c14aDo.slept.includes(b.allies[0].id));
    assert.ok(ev.c14aDo.slept.length >= 1, 'じっとして いた 人は ねむる');
  }
  {
    const { b } = sing('dance');
    const who = b.get(b.c14a.who), hp = b.allies.map((a) => a.hp);
    who.defending = true;
    const ev = use(b, SONG_ACT.dance);
    assert.ok(ev.c14aDo.held && b.allies.every((a, i) => a.hp === hp[i]));
    const o = sing('dance');
    const w2 = o.b.c14a.who, e2 = use(o.b, SONG_ACT.dance);
    assert.ok(e2.c14aDo.hit && e2.c14aDo.hit !== w2, 'となりの 人に ごっつんこ');
  }
  // ひとりの 時は 踊りの曲を 吹かない
  const solo = battle('piper', { kinds: ['player'] });
  for (let i = 0; i < 6; i++) { omen(solo, SONG); assert.notEqual(songNow(solo), 'dance'); turn(solo); use(solo, SONG_ACT[songNow(solo)]); Object.assign(solo.allies[0], { hp: solo.allies[0].maxHp, alive: true, status: {} }); }
});

test('オート: 行進は 守る・子守歌は 守らずに 動く・踊りは 名前の 人だけ 守る・耳を すませたら 音を 消す（だれでも）', () => {
  const atk = (b) => () => ({ type: 'attack', target: bodyOf(b).id });
  const def = () => ({ type: 'defend' });
  const m = sing('march').b;
  for (const a of m.allies) { const c = c14aPlan(m, a, atk(m)); assert.ok(c.type === 'defend' || c.type === 'ability', c.type); }
  const l = sing('lull').b;
  for (const a of l.allies) assert.notEqual(c14aPlan(l, a, def).type, 'defend');
  const d = sing('dance').b;
  for (const a of d.allies) assert.equal(c14aPlan(d, a, atk(d)).type, a.id === d.c14a.who ? 'defend' : 'attack');
  const r = battle('rat');
  omen(r, LISTEN);
  const cmds = r.allies.map((a) => c14aPlan(r, a, atk(r)));
  assert.ok(cmds.some((c) => c?.type === 'ability' && isQuiet(ABILITIES[c.id])), '音を 消す 人が いる');
  assert.equal(c14aPlan({}, r.allies[0], def), undefined, 'ほかの 戦いは かわらない');
});

test('人数で 合わせる（few・bare・solo・dmgK・spdK）・強さ: 物さしの 4人（店の 品）で 半分ちかく〜・完全オートでも 勝てる・8分 いない', { timeout: 900000 }, () => {
  const P = (n) => Array.from({ length: n }, () => ({ kind: 'player' }));
  for (const sp of [C14A_RAT, C14A_PIPER]) {
    const m = MONSTERS[sp];
    assert.ok(dmgKFor(m.dmgK, P(1)) < dmgKFor(m.dmgK, P(4)) && dmgKFor(m.dmgK, P(2)) < dmgKFor(m.dmgK, P(4)) && dmgKFor(m.spdK, P(1)) < 1, sp);
    const k = sp === C14A_RAT ? 'rat' : 'piper';
    assert.ok(bodyOf(battle(k, { kinds: ['player'] })).maxHp < bodyOf(battle(k)).maxHp && bodyOf(battle(k, { kinds: [...FOUR, 'player'] })).maxHp > bodyOf(battle(k)).maxHp);
  }
  for (const key of ['rat', 'piper']) for (const [mode, n, need] of [['know', 10, 4], ['auto', 6, 2]]) {
    const res = Array.from({ length: n }, (_, i) => ch14Run(key, LV9[key], mode, 9090 + i * 7919, { party: 'p4' }));
    const wins = res.filter((r) => r.outcome === 'win'), avg = wins.reduce((t, r) => t + r.seconds, 0) / wins.length;
    assert.ok(wins.length >= need, `${key} ${mode}: ${wins.length}/${n}`);
    assert.ok(avg >= 120 && avg <= 540, `${key} ${mode}: 平均 ${Math.round(avg)}秒`);
  }
});

test('1回の 攻撃は 上限の 中（いちばん 少ない 最大HP の 4わり6分 まで。会心 なし）', () => {
  for (const key of ['rat', 'piper']) {
    const list = [...MONSTERS[CH14_IDS[key]].actions.map((a) => a.id)];
    for (const id of list) {
      const eff = [ABILITIES[id].effect].flatMap((e) => e.parts || [e])[0];
      if (eff.type !== 'phys') continue;
      let sum = 0;
      for (let s = 0; s < 30; s++) {
        const b = battle(key, { seed: 100 + s }), t = b.allies.reduce((x, y) => (x.maxHp <= y.maxHp ? x : y)), hp = t.hp;
        b.physHit(bodyOf(b), t, { mult: eff.mult, crit: false, acc: 99 }, ev0(), 'phys');
        sum += (hp - t.hp) / t.maxHp;
      }
      assert.ok(sum / 30 <= 0.46, `${id}: ${Math.round((sum / 30) * 100)}%`);
    }
  }
});

test('店の ランク 18「朝霧の」: 武器 6・防具 5。★1・潮風の 品より 上・職業の ★5 より 下。素材「笛のかけら」・ボスは 装備を 落とさない', () => {
  assert.equal(C14A_SHOP_WEAPONS.length, 6);
  assert.equal(C14A_SHOP_ARMOR.length, 5);
  assert.deepEqual(SHOP_RANK_K[18], C14A_SHOP_K);
  assert.ok(C14A_WEAPON_K.hi < 2.14, '職業の ★5 武器の いちばん 下の 段より 下');
  for (const id of [...C14A_SHOP_WEAPONS, ...C14A_SHOP_ARMOR]) {
    const it = ITEMS[id];
    assert.ok(it && it.rank === 10 && it.rarity === 0 && it.name.startsWith('朝霧の') && it.price >= 64000 && it.price <= 72000 && ITEM_KANA[id] && PART3_LATE_ITEMS.has(id), id);
    const old = ITEMS[id.replace('c14as_', 'c12as_')];
    if (old) { assert.ok((it.atk || it.def) >= (old.atk || old.def) && it.price > old.price, `${id}: 潮風の 品より 上`); }
  }
  const sh = ITEMS[FLUTE_SHARD];
  assert.ok(sh?.type === 'mat' && sh.name === '笛のかけら' && MONSTERS[C14A_PIPER].drops.bonus.includes(FLUTE_SHARD));
  assert.deepEqual(FX_BY_MAT[FLUTE_SHARD], { weapon: 'sleep', armor: 'guard_sleep', plus: 1, n: 1 });
  for (const sp of [C14A_RAT, C14A_PIPER]) {
    assert.equal(MONSTERS[sp].drops.medal, C14A_MEDAL[sp]);
    for (const d of monsterDrops(sp)) assert.equal(ITEMS[d.item].type === 'mat' || ITEMS[d.item].type === 'use' || ITEMS[d.item].type === 'heal', true, d.item);
  }
  assert.ok(Object.keys(ITEMS_C14A).every((id) => ITEMS[id]));
});

test('負けた 時の ヒント（3だん・40字 くらい）・がめんの しるし・pub', () => {
  for (const id of Object.values(C14A_BATTLE_B)) {
    assert.deepEqual(BOSS_HINTS[id], C14A_BOSS_HINTS[id]);
    assert.ok(BOSS_HINTS[id].length === 3 && BOSS_HINTS[id].every((t) => t.length <= 42) && BOSS_HINT_WHO[id], id);
  }
  const r = battle('rat');
  assert.deepEqual(c14aPub(bodyOf(r)), { c14aKind: 'rat', listen14: 0, daze14: 0, wake14: 0 });
  omen(r, LISTEN);
  assert.equal(c14aPub(bodyOf(r)).listen14, 1);
  assert.equal(c14aMark({ species: C14A_RAT, alive: true, ...c14aPub(bodyOf(r)) }).text, '音を消せ！');
  for (const s of C14A_SONGS) {
    const { b } = sing(s), p = c14aPub(bodyOf(b));
    assert.ok(p.song14 === s && !!p.who14 === (s === 'dance'));
    const k = c14aMark({ species: C14A_PIPER, alive: true, ...p }, (id) => b.get(id).name);
    assert.ok(k.text.startsWith(SONGS[s].name) && PROPS[k.art] && k.art === SONG_ART[s], '札にも 曲の 名前');
    if (s === 'dance') assert.ok(k.text.includes(b.get(p.who14).name));
    assert.ok(hasMonFine(`${C14A_PIPER}~${s}`), '曲ごとの 構えの 絵');
  }
  assert.equal(c14aMark({ species: C14A_PIPER, alive: true, song14: '' }), null);
});

test('技の 絵: 6しゅの 技 12・ガブロク・フエフキンの 技 ぜんぶに 主役が ある・小物と 景色が そろう・前は 幻の主だけだった 敵の 絵が ほかの 魔物に 出ない', () => {
  const acts4 = Object.keys(C14A_ABILITIES);
  for (const id of acts4) if (id !== SONG) assert.ok(m4Def(id), id);
  for (const s of C14A_SONGS) assert.ok(m4Def(`m14p_song_${s}`));
  for (const id of m4Ids()) {
    assert.ok(M4_STAR[id] && MONSTERS[M4_STAR[id][0]], id);
    assert.ok(BG[m4Def(id).row.bg], id);
    assert.ok(m4Def(id).row.len <= 1500 && m4Def(id).row.h >= 300 && m4Def(id).row.h <= 650, id);
  }
  const src = readFileSync(new URL('../public/js/client/render/skfx-m4.js', import.meta.url), 'utf8');
  for (const [, n] of src.matchAll(/'(m4[a-z]+)'/g)) assert.ok(PROPS[n] || BG[n], n);
  assert.equal(foeDef('nu_robo_1', false), null);
  assert.ok([...C14A_MINIONS, C14A_RAT, C14A_PIPER].every((sp) => hasMonFine(sp) && MONSTER_ART[sp]));
});

test('文字: B班の ファイルは 漢字の 決まりが 0・オワンの ことは 書かない', () => {
  const dir = '../public/js/';
  const files = ['shared/data/c14a-names-b.js', 'shared/data/monsters-c14a.js', 'shared/data/abilities-c14a.js', 'shared/data/encounters-c14a.js', 'shared/data/companions-c14a.js', 'shared/data/items-c14a.js', 'shared/data/boss-hints-c14a.js', 'shared/battle-c14a.js', 'client/battle-c14a.js', 'client/render/skfx-m4.js', 'client/render/skfx-m4-props.js'];
  for (const f of files) {
    const url = new URL(dir + f, import.meta.url);
    const res = checkFile(url.pathname);
    assert.deepEqual(res, [], `${f}: ${JSON.stringify(res.slice(0, 3))}`);
    assert.ok(!/オワン|カイ「|カイは/.test(readFileSync(url, 'utf8')), f);
  }
});
