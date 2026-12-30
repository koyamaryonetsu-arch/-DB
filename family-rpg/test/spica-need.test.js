// スピカの「照らす」「星の歌」「星の子の光 ★」は、いる 戦いだけに 出る（battle-c9b.js の teruNeeded・battle-c9d.js の songNeeded・battle-c9a.js の spicaPub）
//   ふつうの 戦いでは コマンドも 画面の まども 出ない。自動の 助け（ほのかな光・流れ星・八つの音のうた など）は どの 戦いでも 今までどおり
import test from 'node:test';
import assert from 'node:assert/strict';
import { Battle } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { ENCOUNTER_TABLES, FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { TERU, c9bEva } from '../public/js/shared/battle-c9b.js';
import { SONG } from '../public/js/shared/battle-c9d.js';
import { SPICA_HEAL, spicaPub } from '../public/js/shared/battle-c9a.js';
import { REWARD_HEAL } from '../public/js/shared/battle-c10a.js';
import { EIGHT_SONG_AT } from '../public/js/shared/battle-c11d.js';
import { SPICA } from '../public/js/shared/maps/c9a-flags.js';
import { c9aPresent, c9aStart } from '../public/js/client/battle-c9a.js';
import { ch9Party } from '../tools/sim-ch9.mjs';

const PARTY = ch9Party('mu', 102);
// flags … リーダーの フラグ（はじめは ぜんぶ 持って いる 人）
function battle(enemies, { boss = false, flags = () => true, kinds = ['player', 'player', 'support', 'monster'] } = {}) {
  const allies = kinds.map((kind, i) => ({ char: structuredClone(PARTY[i]), kind, controller: kind === 'player' ? 'sim' : null, auto: true, tactics: 'balanced' }));
  return new Battle({ rng: makeRng(5), boss, allies, enemies, hooks: { leaderFlag: flags } });
}
const groupOf = (g) => g.flatMap(([sp, n]) => Array(Math.max(1, n)).fill(sp));
const fixed = (id, o) => battle(groupOf(FIXED_ENCOUNTERS[id].group), { boss: !!FIXED_ENCOUNTERS[id].boss, ...o });
const act = (b, a, cmd) => {
  b.queue.push({ id: a.id, cmd, last: true });
  a.queued = true;
  b.executeNext();
  return b.flush().filter((e) => e.t === 'act').pop();
};
const round = (b) => b.allies.map((a) => act(b, a, { type: 'defend' }));
const has = (b, id) => b.allies.filter((a) => a.abilities.includes(id)).length;
const partsOf = (b) => { const p = b.snapshot().spica; return p ? [p.max ? 'star' : '', p.teru ? 'teru' : '', p.song ? 'song' : ''].filter(Boolean).join('+') : ''; };

// 照らす・★ が 出る 決まった 戦い（ほかの ボスの 戦いは 星の歌だけ）
const LIST = {
  fq_namazu: 'teru', c9a_trio: 'star+song',
  c10c_colonel: 'teru+song', c11c_ace: 'teru+song', c11d_queen: 'teru+song', c14c_hl: 'teru+song', c14d_big: 'teru+song',
};
const HIDE = ['c9b_mimizu', 'c9c_namazu', 'c9c_gama', 'c9d_kage'];

test('決まった 戦い ぜんぶ: 照らす・★ は 表の 戦いだけ・星の歌は ボスの 戦いだけ・味方の 技の 一覧と 画面の まどが そろって いる', () => {
  let boss = 0;
  for (const [id, f] of Object.entries(FIXED_ENCOUNTERS)) {
    const b = fixed(id), n = b.allies.length;
    const isBoss = !!f.boss || b.enemies.some((e) => e.boss);
    assert.equal(partsOf(b), LIST[id] || (isBoss ? 'song' : ''), id);
    assert.equal(has(b, TERU), LIST[id]?.includes('teru') ? n : 0, id);
    assert.equal(has(b, SONG), isBoss ? n : 0, id);
    if (!isBoss) continue;
    boss++;
    // 星の歌は ほんとうに 使える
    b.c9sp.song.charge = b.c9sp.song.max;
    assert.ok(b.validate(b.allies[0], { type: 'ability', id: SONG }).ok, id);
  }
  assert.ok(boss > 300);
});

test('普通の 戦い ぜんぶ: 見えにくい 魔物が いる 時だけ 照らす。ほかは コマンドも まども ない', () => {
  assert.deepEqual(Object.keys(MONSTERS).filter((sp) => MONSTERS[sp].c9b?.hide).sort(), [...HIDE].sort());
  for (const [z, rows] of Object.entries(ENCOUNTER_TABLES)) {
    for (const r of rows) {
      const group = groupOf(r.group), b = battle(group), hid = group.some((sp) => HIDE.includes(sp));
      assert.equal(partsOf(b), hid ? 'teru' : '', `${z} ${group}`);
      assert.equal(has(b, TERU), hid ? b.allies.length : 0, `${z} ${group}`);
      assert.equal(has(b, SONG), 0, `${z} ${group}`);
    }
  }
  // とちゅうで よばれる 魔物に、見えにくい 魔物は いない（はじめに きめて よい）
  for (const [sp, m] of Object.entries(MONSTERS)) for (const p of m.phases || []) for (const s of p.summon || []) assert.ok(!HIDE.includes(s), sp);
});

test('普通の 戦い: 自動の 助けは 今までどおり（ほのかな光の 回復・流れ星・八つの音のうた）。だれも 治らない 時は 何も 言わない', () => {
  for (const z of ['forest', 't9a_b1', 't10b_blue_dry', 't9d_lane']) {
    const rows = ENCOUNTER_TABLES[z];
    const group = groupOf(rows.find((r) => !r.group.some((g) => HIDE.includes(g[0]))).group);
    const b = battle(group, { flags: (f) => f === 'c9_child' || f === 'c9_act1' || f === 'c9_song1' });
    for (const e of b.enemies) e.hp = e.maxHp = 1e9;
    // みんな 元気: 回復も 文も ない
    for (const a of b.allies) a.hp = a.maxHp;
    let last = round(b).pop();
    assert.equal(b.c9sp.glows, 1, z);
    assert.ok(!last.lines.some((l) => !l || l.includes('スピカ')) && !last.postLines && !last.c9Spica.to, last.lines.join('/'));
    // けがを した 人: 6% 回復・まどが 光る 知らせ
    const t = b.allies[1];
    t.hp = Math.round(t.maxHp * 0.2);
    last = round(b).pop();
    assert.equal(last.c9Spica.to, t.id);
    assert.equal(last.c9Spica.heal, Math.round(t.maxHp * SPICA_HEAL));
    assert.ok(last.lines.some((l) => l.includes('スピカのほのかな光')));
    assert.ok(!last.c9Spica.teru && !last.c9Spica.song && !last.c9Spica.teruReady && !last.c9Spica.songReady);
    assert.equal(b.snapshot().spica, null, z);
  }
  // ごほうびを ぜんぶ 持つ 人: 戦いの はじめの 光・9%・流れ星・八つの音のうた
  const b = battle(['pururin']);
  b.enemies[0].hp = b.enemies[0].maxHp = 1e9;
  assert.equal(b.c9sp.glows, 1);
  assert.ok(!b.flush().some((e) => (e.lines || []).some((l) => l.includes('ほのかな光'))), 'はじめの 光も、治る 人が いなければ 言わない');
  let star = 0, heal = 0;
  while (b.c9sp.glows < EIGHT_SONG_AT) {
    const t = b.allies[2];
    t.hp = Math.round(t.maxHp * 0.1);
    const ev = round(b).pop();
    if (ev.c9Spica.star) star++;
    if (ev.c9Spica.heal === Math.round(t.maxHp * REWARD_HEAL)) heal++;
  }
  assert.ok(star >= 1 && heal >= 6 && b.c9sp.eightSong, `${star} ${heal}`);
});

test('照らすの いる 戦い: コマンドが 本当に 効く（見えにくい 魔物・たいさ・隊長の カード・女王の 輪・ほしがりの 真っ暗）', () => {
  const lit = (b) => {
    b.c9sp.teru.charge = b.c9sp.teru.max;
    const ev = act(b, b.allies[0], { type: 'ability', id: TERU });
    assert.ok(ev?.c9bTeru, ev?.lines.join('/'));
    return ev;
  };
  for (const sp of HIDE) {
    const b = battle([sp]), e = b.enemies[0];
    assert.equal(c9bEva(b, b.allies[0], e), MONSTERS[sp].c9b.hide, sp);
    lit(b);
    assert.equal(c9bEva(b, b.allies[0], e), 0, sp);
  }
  assert.ok(lit(fixed('c10c_colonel')).c10kDazzle, '次の 雷が 外れる');
  const ace = fixed('c11c_ace');
  ace.c11c.cards = [{ no: 0, suit: 'star', up: false, eaten: false, used: false, aim: null }];
  lit(ace);
  assert.ok(ace.c11c.cards[0].up, 'カードが 見える');
  const q = fixed('c11d_queen');
  q.c11d.rings = [{ id: 1, m: [q.allies[0].id, q.allies[1].id, SPICA], left: 3, color: 0, lock: 0 }];
  assert.equal(lit(q).c11dGlow?.n, 3);
  for (const [id, k] of [['c14c_hl', 'c14c'], ['c14d_big', 'c14d']]) {
    const b = fixed(id);
    Object.assign(b[k], { phase: k === 'c14d' ? 'words' : undefined, ask: true, ok: false, kind: 'dark' });
    lit(b);
    assert.ok(b[k].ok, `${id}: 明るく なった`);
  }
});

test('フラグが ない 人・3人組の ★・画面: まどが ない 戦いでも 回復の 光は 見える', () => {
  const off = battle(groupOf(FIXED_ENCOUNTERS.treant.group), { boss: true, flags: (f) => f === 'c9_child' });
  assert.ok(off.c9sp && !has(off, TERU) && !has(off, SONG) && spicaPub(off) === null, 'まだ 習って いない');
  const trio = fixed('c9a_trio', { flags: (f) => f === 'c9_child' });
  assert.deepEqual(trio.snapshot().spica, { light: 3, max: 3 });
  const glows = [];
  const scene = { stage: {}, game: { audio: { sfx() {} } }, banner() {}, glowStatus: (id) => glows.push(id), enemies: () => [], allies: () => [], c: { get: () => null } };
  c9aStart(scene, { spica: null });
  c9aPresent(scene, { c9Spica: { glow: true, light: 3, max: 3, glows: 1, to: 'a1', heal: 9 } });
  assert.ok(!scene.c9hud, 'まどは 出ない');
  assert.deepEqual(glows, ['a1']);
});
