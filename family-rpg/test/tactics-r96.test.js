// 第96回 T班: 作戦ごとの 動き（家族の 声: ガンガンは 最強の技や 弱点・バッチリは バフ・デバフ・回復も・いのちだいじには 8わりで 回復・
//   MPせつやくは MP を 切らさない）と、新しい 作戦の キー（savemp）が こわれない こと（ai.js）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Battle } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { mpCost } from '../public/js/shared/stats.js';
import { decideAlly, TACTICS, LEGACY_TACTICS, tacticsOf, mpReserve, saveFloor, prim, tacticsItemHtml, mechBoss, isAttackCmd, SAVEMP } from '../public/js/shared/ai.js';
import { exportCode, parseCode } from '../public/js/shared/world/transfer.js';
import { checkText } from '../tools/kanji-check.mjs';
import { jobChar } from '../tools/sim-jobs.mjs';

// 1人（＋仲間）で 敵と 戦う。敵は 何も しない・HP は 多い
function mk({ job = 'daikenja', lv = 60, tac = 'balanced', abilities, enemies = ['rockman'], boss = false, mates = [], seed = 1, hp = 99999, resist } = {}) {
  const me = jobChar(job, lv, 7, 'me');
  const allies = [{ char: me, auto: true, kind: 'support', tactics: tac }];
  for (const [i, j] of mates.entries()) allies.push({ char: jobChar(j, lv, 7, `m${i}`), auto: true, kind: 'support', tactics: tac });
  const b = new Battle({ rng: makeRng(seed), allies, enemies, boss, canFlee: false });
  for (const e of b.enemies) {
    e.actions = [{ w: 1, id: 'm_nothing' }];
    e.hp = e.maxHp = hp;
    e.resist = { ...(resist || {}) };
  }
  const c = b.allies[0];
  if (abilities) c.abilities = abilities.slice();
  c.autoOff = [];
  return { b, c };
}
const pick = (o, n = 20) => {
  const cnt = {};
  for (let s = 1; s <= n; s++) {
    const { b, c } = mk({ ...o, seed: s });
    o.prep?.(b, c);
    const cmd = decideAlly(b, c);
    const k = cmd.type === 'ability' ? cmd.id : cmd.type;
    cnt[k] = (cnt[k] || 0) + 1;
  }
  return cnt;
};

test('作戦の 一覧: キーと 名前は 前の まま・新しい MPせつやく・せつめいは 漢字の 決まり', () => {
  // 第111回 A班: いろいろやろうぜ（variety）を 足した（前の キーは そのまま）
  // 第118回 R2（K1）: じゅもんせつやく（nomp）を なくした。作戦は 6つ（前の セーブの nomp は MPせつやく。test/trim-r118b.test.js）
  assert.deepEqual(Object.keys(TACTICS), ['balanced', 'aggressive', 'heal', 'variety', 'savemp', 'manual']);
  assert.equal(TACTICS.variety.name, 'いろいろやろうぜ');
  assert.equal(TACTICS.balanced.name, 'バッチリがんばれ');
  assert.equal(TACTICS.aggressive.name, 'ガンガンいこうぜ');
  assert.equal(TACTICS.heal.name, 'いのちだいじに');
  assert.equal(TACTICS.nomp, undefined);
  assert.equal(TACTICS.manual.name, 'めいれいさせろ');
  assert.equal(TACTICS.savemp.name, 'MPせつやく');
  for (const [k, x] of Object.entries(TACTICS)) {
    assert.ok(x.desc && x.desc.length < 50, `${k}: 1行の せつめい`);
    const bad = checkText(`${x.name}${x.desc}`).filter((p) => p.kind !== 'kana');
    assert.equal(bad.length, 0, `${k}: ${JSON.stringify(bad)}`);
    assert.ok(!/\s/.test(x.desc), `${k}: スペース なし`);
    assert.ok(tacticsItemHtml(x).includes(x.desc));
  }
});

test('ガンガンいこうぜ: 一番 強い 技（中くらいの 技を 使わない）・弱点の 技・敵の 数に 合った 技', () => {
  // 1体: メラゾーマ（いちばん 強い）。前の えらび方では メラミ なども まざった
  const one = pick({ tac: 'aggressive', abilities: ['mera', 'merami', 'merazoma'] });
  assert.equal(one.merazoma, 20, JSON.stringify(one));
  // 炎が きかない・氷が 弱点: 氷の 技
  const weak = pick({ tac: 'aggressive', abilities: ['merazoma', 'hyado', 'hyadaruko'], resist: { fire: 0, ice: 2 } });
  assert.equal((weak.hyado || 0) + (weak.hyadaruko || 0), 20, JSON.stringify(weak));
  assert.ok(!weak.merazoma);
  // 敵が 多い: 全体の 技
  const many = pick({ tac: 'aggressive', abilities: ['merazoma', 'iora'], enemies: ['rockman', 'rockman', 'rockman', 'rockman'] });
  assert.equal(many.iora, 20, JSON.stringify(many));
  // バフ・デバフは 使わない（ボスでも）
  const boss = pick({ tac: 'aggressive', abilities: ['merazoma', 'rukani', 'baikiruto', 'piorimu'], boss: true }, 40);
  assert.equal(boss.merazoma, 40, JSON.stringify(boss));
});

test('ガンガンいこうぜ: 回復しない・攻撃だけ（HP が 少なくても）・すい取る 攻撃は 選べる', () => {
  const rev = Object.keys(ABILITIES).find((id) => ABILITIES[id].effect?.type === 'revive' && ABILITIES[id].target === 'deadAlly' && !ABILITIES[id].hidden && (ABILITIES[id].mp || 0) <= 20);
  for (const r of [0.4, 0.1, 0.02]) {
    const got = pick({ tac: 'aggressive', abilities: ['merazoma', 'behoimi', 'behomara', rev], mates: ['god_hand'], prep: (b, c) => { c.hp = Math.max(1, Math.floor(c.maxHp * r)); const m = b.allies[1]; m.hp = 0; m.alive = false; } });
    assert.equal(got.merazoma, 20, `HP ${r}: ${JSON.stringify(got)}`);
  }
  // 毒・ねむりの 仲間も 治さない・MP を ためる 技も 使わない
  const cure = Object.keys(ABILITIES).find((id) => ABILITIES[id].effect?.type === 'cure' && ABILITIES[id].target === 'ally' && ABILITIES[id].effect.statuses?.includes('sleep'));
  const st = pick({ tac: 'aggressive', abilities: ['merazoma', cure], mates: ['god_hand'], prep: (b) => { b.allies[1].status.sleep = { turns: 3 }; } });
  assert.equal(st.merazoma, 20, JSON.stringify(st));
  // すい取る 攻撃（drainHp）は ダメージで くらべて えらべる
  const drain = Object.keys(ABILITIES).filter((id) => ABILITIES[id].effect?.type === 'drainHp' && ABILITIES[id].target === 'enemy' && !ABILITIES[id].hidden && !ABILITIES[id].weapon);
  assert.ok(drain.length, 'すい取る 攻撃が ある');
  //   （ゴッドハンド: ふつうの 攻撃より 強い すい取る 攻撃を、HP 2わりでも 回復の かわりに えらぶ）
  const best = drain.map((id) => [id, ABILITIES[id].effect.mult || 0]).sort((x, y) => y[1] - x[1])[0][0];
  const d = pick({ job: 'god_hand', tac: 'aggressive', abilities: [best, 'behoimi'], prep: (b, c) => { c.hp = Math.floor(c.maxHp * 0.2); c.mp = c.maxMp = 999; } });
  assert.equal(d[best], 20, `${best} ${JSON.stringify(d)}`);
  // 攻撃の 技が 使えない（MP 0）: ふつうの 攻撃
  const z = pick({ tac: 'aggressive', abilities: ['merazoma', 'behoimi'], prep: (b, c) => { c.mp = 0; c.hp = Math.floor(c.maxHp * 0.1); } });
  assert.equal(z.attack, 20, JSON.stringify(z));
  // ほかの 作戦は 前の とおり 回復する
  assert.equal(pick({ tac: 'balanced', abilities: ['merazoma', 'behoimi'], prep: (b, c) => { c.hp = Math.floor(c.maxHp * 0.25); } }).behoimi, 20);
});

test('ガンガンいこうぜ: MP が 足りなく なったら、使える 中で 一番 強い 物', () => {
  const r = pick({ tac: 'aggressive', abilities: ['mera', 'merami', 'merazoma'], prep: (b, c) => { c.mp = mpCost(c.penChar, 'merami') + 1; } });
  assert.equal(r.merami, 20, JSON.stringify(r));
});

// 第111回 A班（家族の 声「バッチリは 補助の 技ばかりで 戦いに ならない」）: バッチリがんばれ の 補助は 少なめ
//   （ボス戦で 大事な 物だけ、切れて いる 時に。ふつうの 敵には 使わない）。前の えらび方は いろいろやろうぜ（下の テスト）
const kindOf = (cmd) => (cmd.type === 'ability' ? prim(ABILITIES[cmd.id]).type : cmd.type);
test('バッチリがんばれ: 弱点の 技・HP 5わりで 回復・補助は ボス戦で 大事な 物だけ（切れて いる 時）・普通の 敵には 使わない', () => {
  const weak = pick({ tac: 'balanced', abilities: ['merami', 'hyadaruko'], resist: { fire: 0.5, ice: 2 } });
  assert.equal(weak.hyadaruko, 20, JSON.stringify(weak));
  const AB = ['merazoma', 'rukani', 'baikiruto', 'piorimu'];
  // 強い 敵（長い 戦い）でも ボスで なければ 補助は 使わない（前は 使って いた）
  let fieldSup = 0;
  for (let s = 1; s <= 160; s++) {
    const { b, c } = mk({ tac: 'balanced', abilities: AB, mates: ['god_hand'], seed: s });
    if (['buff', 'debuff'].includes(kindOf(decideAlly(b, c)))) fieldSup++;
  }
  assert.equal(fieldSup, 0, '普通の 強い 敵');
  // ボス戦: 切れて いる 時は 攻撃の 強化（いちばん 強い 攻め手）・ボスを 弱く する 技（守り）。すばやさの 強化（ピオリム）は 使わない
  const got = { buff: 0, debuff: 0, piorimu: 0, all: 0 };
  let pumpT = null;
  for (let s = 1; s <= 160; s++) {
    const { b, c } = mk({ tac: 'balanced', abilities: AB, boss: true, mates: ['god_hand'], seed: s });
    const cmd = decideAlly(b, c);
    got.all++;
    const k = kindOf(cmd);
    if (k === 'buff' || k === 'debuff') got[k]++;
    if (cmd.id === 'piorimu') got.piorimu++;
    if (cmd.id === 'baikiruto') pumpT = cmd.target;
  }
  assert.ok(got.buff >= 40 && got.debuff >= 10 && !got.piorimu, JSON.stringify(got));
  assert.equal(pumpT, mk({ abilities: AB, boss: true, mates: ['god_hand'] }).b.allies.slice().sort((x, y) => y.atk - x.atk)[0].id, '一番 強い 攻め手に');
  // かけて ある 間は かけなおさない（攻撃の 強化が かかって いて、ボスに 弱く する 技が かかって いる）
  let again = 0;
  for (let s = 1; s <= 120; s++) {
    const { b, c } = mk({ tac: 'balanced', abilities: AB, boss: true, mates: ['god_hand'], seed: s });
    for (const a of b.allies) a.buffs.atk = { mult: 1.5, lv: 1, left: 3 };
    b.enemies[0].debuffs.atk = { mult: 0.75, lv: 1, left: 3 };
    if (['buff', 'debuff'].includes(kindOf(decideAlly(b, c)))) again++;
  }
  assert.equal(again, 0, 'かけて ある 間は かけなおさない');
  // 弱く する 技が きかない ボス（耐性 0）には 使わない
  let deb0 = 0;
  for (let s = 1; s <= 80; s++) {
    const { b, c } = mk({ tac: 'balanced', abilities: ['merazoma', 'rukani'], boss: true, seed: s, resist: { debuff: 0 } });
    if (decideAlly(b, c).id === 'rukani') deb0++;
  }
  assert.equal(deb0, 0);
  // みんなの 守り（スクルト）: 半分 いじょうが かかって いない 時だけ
  const sk = Object.keys(ABILITIES).find((id) => ABILITIES[id].target === 'allies' && ABILITIES[id].effect?.type === 'buff' && ABILITIES[id].effect.stat === 'def' && !ABILITIES[id].hidden && !ABILITIES[id].weapon && (ABILITIES[id].mp || 0) <= 20);
  assert.ok(sk, 'みんなの 守りの 技');
  let g1 = 0, g2 = 0;
  for (let s = 1; s <= 80; s++) {
    const x = mk({ tac: 'balanced', abilities: ['merazoma', sk], boss: true, mates: ['god_hand'], seed: s });
    if (decideAlly(x.b, x.c).id === sk) g1++;
    const y = mk({ tac: 'balanced', abilities: ['merazoma', sk], boss: true, mates: ['god_hand'], seed: s });
    for (const a of y.b.allies) a.buffs.def = { mult: 1.5, lv: 1, left: 1 };
    if (decideAlly(y.b, y.c).id === sk) g2++;
  }
  assert.ok(g1 >= 25 && g2 === 0, `切れて いる ${g1}・かかって いる ${g2}`);
  // 回復: 5わり いか（ボスでも ふつうでも 同じ）
  for (const boss of [false, true]) {
    assert.equal(pick({ tac: 'balanced', boss, abilities: ['merazoma', 'behoimi'], prep: (b, c) => { c.hp = Math.floor(c.maxHp * 0.45); } }).behoimi, 20);
    assert.ok(!pick({ tac: 'balanced', boss, abilities: ['merazoma', 'behoimi'], prep: (b, c) => { c.hp = Math.floor(c.maxHp * 0.7); } }).behoimi);
  }
});

// 第111回 A班: いろいろやろうぜ … 第110回 まで の バッチリがんばれ と 同じ えらび方（強くする・弱くする 技を 多く 使う）
test('いろいろやろうぜ: 前の バッチリと 同じ（強い 敵には バフ・デバフ・ボスでは バフ・HP 5わりで 回復）', () => {
  const v = TACTICS.variety;
  assert.equal(v.mode, 'balanced');
  assert.ok(v.buffs && v.debuffs && v.support === 'many' && v.healAt === 0.5 && v.hardMp && v.costK === 3);
  // 強い 敵（長い 戦い）: 攻撃の あいまに 強くする 技・弱くする 技
  let buff = 0, deb = 0, all = 0;
  for (let s = 1; s <= 160; s++) {
    const { b, c } = mk({ tac: 'variety', abilities: ['merazoma', 'rukani', 'baikiruto', 'piorimu'], mates: ['god_hand'], seed: s });
    const cmd = decideAlly(b, c);
    all++;
    const t = cmd.type === 'ability' ? prim(ABILITIES[cmd.id]).type : '';
    if (t === 'buff') buff++;
    if (t === 'debuff') deb++;
  }
  assert.ok(buff >= 5 && deb >= 5, `バフ ${buff}・デバフ ${deb} / ${all}`);
  assert.ok(buff + deb < all * 0.6, '攻撃も する');
  // ボス戦: バフは 使う・敵を 弱く する 技は 使わない（前の バッチリと 同じ）
  let bossBuff = 0, bossDeb = 0;
  for (let s = 1; s <= 120; s++) {
    const { b, c } = mk({ tac: 'variety', abilities: ['merazoma', 'rukani', 'baikiruto', 'piorimu'], boss: true, mates: ['god_hand'], seed: s });
    const t = ((cmd) => (cmd.type === 'ability' ? prim(ABILITIES[cmd.id]).type : ''))(decideAlly(b, c));
    if (t === 'buff') bossBuff++;
    if (t === 'debuff') bossDeb++;
  }
  assert.ok(bossBuff >= 5 && bossDeb === 0, `ボス: バフ ${bossBuff}・デバフ ${bossDeb}`);
  // デバフが きかない 敵（耐性 0）・もう かかって いる 敵には 使わない
  let deb0 = 0;
  for (let s = 1; s <= 80; s++) {
    const { b, c } = mk({ tac: 'variety', abilities: ['merazoma', 'rukani'], seed: s, resist: { debuff: 0 } });
    if (decideAlly(b, c).id === 'rukani') deb0++;
    const r2 = mk({ tac: 'variety', abilities: ['merazoma', 'rukani'], seed: s });
    r2.b.enemies[0].debuffs.def = { mult: 0.75, lv: 1, left: 3 };
    if (decideAlly(r2.b, r2.c).id === 'rukani') deb0++;
  }
  assert.equal(deb0, 0);
  // ふつうの 魔物には 使わない
  const field = pick({ tac: 'variety', abilities: ['merazoma', 'rukani', 'baikiruto'], hp: 300 }, 40);
  assert.ok(!field.rukani && !field.baikiruto, JSON.stringify(field));
  // 回復: 5わり いか
  assert.equal(pick({ tac: 'variety', abilities: ['merazoma', 'behoimi'], prep: (b, c) => { c.hp = Math.floor(c.maxHp * 0.45); } }).behoimi, 20);
  assert.ok(!pick({ tac: 'variety', abilities: ['merazoma', 'behoimi'], prep: (b, c) => { c.hp = Math.floor(c.maxHp * 0.7); } }).behoimi);
});

// 第106回（家族の 声「命大事に。の作戦はHPが9割以下になったら回復する」）: 8わり → 9わり
test('命大事に: HP 9わり いかで 回復を 先に・2人 以上は 全体の 回復・倒れた 仲間は 生き返らせる', () => {
  assert.equal(TACTICS.heal.healAt, 0.9);
  assert.ok(TACTICS.heal.desc.includes('9わり'), TACTICS.heal.desc);
  const ab = ['merazoma', 'behoimi', 'behomara', 'zaoraru_x'].filter((id) => ABILITIES[id]);
  const at = (r) => ({ prep: (b, c) => { c.hp = Math.floor(c.maxHp * r); } });
  assert.equal(pick({ tac: 'heal', abilities: ab, ...at(0.89) }).behoimi, 20, '9わり いか');
  assert.equal(pick({ tac: 'heal', abilities: ab, ...at(0.9) }).behoimi, 20, 'ちょうど 9わり');
  assert.equal(pick({ tac: 'heal', abilities: ab, ...at(0.85) }).behoimi, 20, '8わり5ぶ（前は 回復しなかった）');
  assert.ok(!pick({ tac: 'balanced', abilities: ab, ...at(0.79) }).behoimi, 'バッチリは まだ 回復しない');
  // 全員 9わりより 上: 攻撃（回復しない）
  for (const r of [0.92, 0.97, 1]) {
    const up = pick({ tac: 'heal', abilities: ab, mates: ['god_hand'], prep: (b) => { for (const a of b.allies) a.hp = Math.ceil(a.maxHp * r); } });
    assert.ok(!up.behoimi && !up.behomara, `${r}: ${JSON.stringify(up)}`);
  }
  // 小さい 回復で 足りる 時は 小さい 回復（ベホイミ と ベホマ … 9わりの へりなら ベホイミ）
  const small = pick({ tac: 'heal', abilities: ['merazoma', 'behoimi', 'sg_behoma'], job: 'high_priest', prep: (b, c) => { c.hp = Math.floor(c.maxHp * 0.9); } });
  assert.equal(small.behoimi, 20, JSON.stringify(small));
  // 2人 へって いる: 全体の 回復
  const two = pick({ tac: 'heal', abilities: ab, mates: ['god_hand'], prep: (b) => { for (const a of b.allies) a.hp = Math.floor(a.maxHp * 0.7); } });
  assert.equal(two.behomara, 20, JSON.stringify(two));
  // 1人を 回復する 技が 無くても 全体の 回復で（足りる 中で MP の 少ない 方。大きい 全体の 回復を むだに 使わない）
  assert.equal(pick({ tac: 'heal', abilities: ['merazoma', 'behomara'], ...at(0.75) }).behomara, 20);
  const pz = pick({ tac: 'heal', abilities: ['merazoma', 'behomara', 'dz_behomazun'].filter((id) => ABILITIES[id]), job: 'daikenja', prep: (b, c) => { c.hp = Math.floor(c.maxHp * 0.88); } });
  assert.equal(pz.behomara, 20, JSON.stringify(pz));
  // たおれた 仲間: 生き返らせるのが 先
  const rev = Object.keys(ABILITIES).find((id) => ABILITIES[id].effect?.type === 'revive' && ABILITIES[id].target === 'deadAlly' && !ABILITIES[id].hidden && (ABILITIES[id].mp || 0) <= 20);
  const dead = pick({ tac: 'heal', abilities: ['merazoma', 'behoimi', rev], mates: ['god_hand'], prep: (b, c) => { c.hp = Math.floor(c.maxHp * 0.5); const m = b.allies[1]; m.hp = 0; m.alive = false; } });
  assert.equal(dead[rev], 20, JSON.stringify(dead));
});

test('命大事に: みんな 9わりより 多い 時は バッチリがんばれと 同じ 行動', () => {
  let same = 0, n = 0;
  for (let s = 1; s <= 60; s++) {
    const o = { abilities: ['merami', 'merazoma', 'iora', 'rukani', 'baikiruto', 'piorimu', 'behoimi'], boss: s % 2 === 0, mates: ['god_hand', 'high_priest'], enemies: ['rockman', 'rockman'], seed: s };
    const x = mk({ ...o, tac: 'heal' });
    const y = mk({ ...o, tac: 'balanced' });
    for (const [b, c] of [[x.b, x.c], [y.b, y.c]]) for (const a of b.allies) a.hp = Math.ceil(a.maxHp * 0.95);
    n++;
    if (JSON.stringify(decideAlly(x.b, x.c)) === JSON.stringify(decideAlly(y.b, y.c))) same++;
  }
  assert.equal(same, n);
});

test('MPせつやく: とって おく MP を 攻撃・バフで 切らない（回復は 使って よい）', () => {
  const { c } = mk({ job: 'high_priest', tac: 'savemp' });
  const R = mpReserve(c);
  assert.ok(R >= c.maxMp / 4 - 1e-9, `とって おく MP ${R} / ${c.maxMp}`);
  // MP が とって おく 分の 少し 上: メラゾーマは 使わない
  const r = pick({ tac: 'savemp', abilities: ['merazoma', 'mera', 'behoimi', 'baikiruto'], boss: false, prep: (b, x) => { x.mp = Math.ceil(mpReserve(x)) + mpCost(x.penChar, 'merazoma') - 1; } });
  assert.ok(!r.merazoma, JSON.stringify(r));
  // 回復は とって おいた 分で
  const h = pick({ tac: 'savemp', abilities: ['merazoma', 'behoimi'], prep: (b, x) => { x.mp = mpCost(x.penChar, 'behoimi'); x.hp = Math.floor(x.maxHp * 0.4); } });
  assert.equal(h.behoimi, 20);
  // 弱い 敵（ふつうの 攻撃で たおせる）には ふつうの 攻撃
  const easy = pick({ job: 'hero', tac: 'savemp', abilities: ['merazoma', 'iora'], hp: 30 });
  assert.equal(easy.attack, 20, JSON.stringify(easy));
  // 知らない キーでも
  assert.equal(tacticsOf({ tactics: 'savemp' }), TACTICS.savemp);
});

// 第106回（家族の 声「MPを節約にしても、使う技がMP消費量の高い技ばかり」）: 十分 きく 技の 中で MP の いちばん 少ない 技
//   ためしの 技（メラゾーマの 形で MP と 強さだけ ちがう。職業の ペナルティ なし）
const T_LO = 't_r106_lo', T_HI = 't_r106_hi', T_BIG = 't_r106_big', T_SAME = 't_r106_same';
function withTestSpells(fn) {
  const base = ABILITIES.merazoma;
  const mkSp = (mp, pow) => ({ ...base, job: undefined, mp, effect: { ...base.effect, base: [pow, pow] } });
  Object.assign(ABILITIES, { [T_LO]: mkSp(12, 150), [T_HI]: mkSp(20, 178), [T_BIG]: mkSp(30, 400), [T_SAME]: mkSp(12, 120) });
  try { return fn(); } finally { for (const id of [T_LO, T_HI, T_BIG, T_SAME]) delete ABILITIES[id]; }
}
const dmgOf = (o, id) => { const { b, c } = mk({ ...o, abilities: [id] }); return b.calcMagic(c, b.enemies[0], ABILITIES[id].effect, 1, true).dmg; };

test('MPせつやく: 強さが 近い 時は MP の 少ない 技・はっきり 強い 時は MP の 多い 技', () => withTestSpells(() => {
  const o = { tac: 'savemp', job: 'daikenja' };
  // 強さが 近い（MP 20 の 技が 2わり くらい 強い だけ）: MP 12 の 技
  const r1 = dmgOf(o, T_HI) / dmgOf(o, T_LO);
  assert.ok(r1 > 1.05 && r1 < 1.22, `強さの 比 ${r1}`);
  const near = pick({ ...o, abilities: [T_LO, T_HI] });
  assert.equal(near[T_LO], 20, JSON.stringify(near));
  // ふつうの 戦い（弱い 敵）でも
  const field = pick({ ...o, abilities: [T_LO, T_HI], hp: 2000 });
  assert.ok(!field[T_HI], JSON.stringify(field));
  // 前の えらび方（ダメージ ÷（1 ＋ 8 × MP ÷ 最大MP））なら MP 20 の 技を えらんで いた（高い レベルは 最大MP が 多い ので MP の 重さが 小さい）
  // 第110回 P班: 職業レベルの ボーナスの 見直しで この 大賢者の 最大MP が へった（318 → 229）ので、前の 最大MP に 近い 300 で くらべる
  const mx = 300;
  assert.ok(r1 / (1 + 8 * 20 / mx) > 1 / (1 + 8 * 12 / mx), `前は MP の 多い 方（最大MP ${mx}・比 ${r1}）`);
  // 同じ MP なら 強い 方
  const same = pick({ ...o, abilities: [T_SAME, T_LO] });
  assert.equal(same[T_LO], 20, JSON.stringify(same));
  // はっきり 強い（2倍 くらい）: MP 30 の 技
  const r2 = dmgOf(o, T_BIG) / dmgOf(o, T_LO);
  assert.ok(r2 >= 1.6, `強さの 比 ${r2}`);
  const big = pick({ ...o, abilities: [T_LO, T_BIG] });
  assert.equal(big[T_BIG], 20, JSON.stringify(big));
  // ガンガンいこうぜ は 強い 方（かわらない）
  assert.equal(pick({ ...o, tac: 'aggressive', abilities: [T_LO, T_HI] })[T_HI], 20);
  // ふつうの こうげきで 十分な 時は ふつうの こうげき（MP を 使わない）
  const gh = pick({ tac: 'savemp', job: 'god_hand', abilities: [T_SAME] });
  const gc = mk({ tac: 'savemp', job: 'god_hand', abilities: [T_SAME] });
  const phys = gc.b.calcPhys(gc.c, gc.b.enemies[0], { mult: 1 }, 1, 'phys', true);
  const spell = gc.b.calcMagic(gc.c, gc.b.enemies[0], ABILITIES[T_SAME].effect, 1, true).dmg;
  if (phys.dmg * phys.hit >= spell * 0.75) assert.equal(gh.attack, 20, JSON.stringify(gh));
}));

test('MPせつやく: それで 敵を 倒しきれる 時は MP の 多い 技・MP が 少ない 時は 残す', () => withTestSpells(() => {
  const o = { tac: 'savemp', job: 'daikenja' };
  const lo = dmgOf(o, T_LO), hi = dmgOf(o, T_HI);
  // のこりの HP が 2つの 技の 間: MP 20 の 技で たおしきる
  const fin = pick({ ...o, abilities: [T_LO, T_HI], prep: (b) => { const e = b.enemies[0]; e.hp = Math.floor((lo + hi) / 2); } });
  assert.equal(fin[T_HI], 20, `${lo}〜${hi} ${JSON.stringify(fin)}`);
  // MP 12 の 技でも たおせる 時は MP 12
  const fin2 = pick({ ...o, abilities: [T_LO, T_HI], prep: (b) => { b.enemies[0].hp = Math.floor(lo * 0.5); } });
  assert.ok(!fin2[T_HI], JSON.stringify(fin2));
  // MP が 少ない（とって おく MP ＋ MP 30 に 足りない）: はっきり 強い 技でも 使わず、MP 12 の 技
  const low = pick({ ...o, abilities: [T_LO, T_BIG], prep: (b, c) => { c.mp = Math.ceil(saveFloor(b, c)) + 15; } });
  assert.equal(low[T_LO], 20, JSON.stringify(low));
  // とって おく MP ぎりぎり: 攻撃の 技は 使わない
  const none = pick({ ...o, abilities: [T_LO, T_BIG], prep: (b, c) => { c.mp = Math.ceil(saveFloor(b, c)) + 2; } });
  assert.ok(!none[T_LO] && !none[T_BIG], JSON.stringify(none));
  assert.ok(SAVEMP.enough >= 0.6 && SAVEMP.enough <= 0.8 && SAVEMP.easyEnough <= SAVEMP.enough);
}));

test('MPせつやく: 長い 戦い（ボス）でも 初めに 使い切らず、最後まで 回復が できる', () => {
  const run = (tac) => {
    const lv = 60;
    const party = ['high_priest', 'daikenja', 'god_hand', 'hero'].map((j, i) => jobChar(j, lv, 7, `p${i}`));
    const b = new Battle({ rng: makeRng(5), allies: party.map((ch) => ({ char: ch, auto: true, kind: 'support', tactics: tac })), enemies: ['rockman'], boss: true, canFlee: false });
    const boss = b.enemies[0];
    boss.hp = boss.maxHp = 60000;
    boss.atk = Math.round(b.allies[0].dfn * 2.4);
    boss.resist = {};
    boss.actions = [{ w: 1, id: 'attack' }];
    const pr = b.allies[0];
    let minAtk = Infinity, lowest = Infinity;
    const mpOf = new Map();
    for (let t = 0; t < 240000 && !b.over; t += 50) {
      for (const a of b.allies) mpOf.set(a.id, a.mp);
      for (const e of b.tick(50)) {
        if (e.t !== 'act' || e.id !== pr.id) continue;
        const ab = e.ability && ABILITIES[e.ability];
        if (ab && !['heal', 'revive', 'cure', 'mpHeal'].includes(prim(ab).type)) minAtk = Math.min(minAtk, pr.mp - mpReserve(pr));
      }
      lowest = Math.min(lowest, pr.mp);
    }
    return { minAtk, lowest, mp: pr.mp, heal: mpCost(pr.penChar, 'behoimi'), R: mpReserve(pr), boss: boss.hp / boss.maxHp, over: b.over };
  };
  const s = run('savemp');
  assert.ok(s.minAtk >= -1, `攻撃・バフの あと とって おく MP を 切らない（${s.minAtk}）`);
  assert.ok(s.lowest > 0, `MP が 0 に ならない（一番 少ない 時 ${s.lowest}・とって おく ${s.R.toFixed(0)}）`);
  assert.ok(s.mp >= s.heal, `最後まで 回復の MP（${s.mp}）`);
});

test('MPせつやく: ボスでは 残りの MP を 戦いの 長さに ならす（敵の HP が 多い 間は 多めに 残す）', () => {
  const { b, c } = mk({ job: 'daikenja', tac: 'savemp', boss: true });
  const full = saveFloor(b, c);
  b.enemies[0].hp = Math.round(b.enemies[0].maxHp * 0.2);
  b._fightW = null;
  const late = saveFloor(b, c);
  assert.ok(full > late && late >= mpReserve(c) - 1e-9, `${full.toFixed(0)} > ${late.toFixed(0)} ≧ ${mpReserve(c).toFixed(0)}`);
  assert.ok(full < c.maxMp, '初めから 少しは 使える');
});

test('知らない 作戦の キー・古い セーブ: こわれずに バッチリがんばれ（引っ越しコードも そのまま）', () => {
  for (const k of ['zzz', undefined, null, '', 'constructor', '__proto__']) {
    const { b, c } = mk({ abilities: ['merazoma'] });
    c.tactics = k;
    assert.equal(tacticsOf(c), TACTICS.balanced, String(k));
    const cmd = decideAlly(b, c);
    assert.ok(cmd && cmd.type, String(k));
  }
  // 敵の がわの うつし身は 前の えらび方
  assert.equal(tacticsOf({ mirrorOf: 'x', tactics: 'aggressive' }), LEGACY_TACTICS.aggressive);
  assert.equal(tacticsOf({ mimic: {}, tactics: 'savemp' }), LEGACY_TACTICS.balanced);
  // 引っこしコード: 自分・仲間の 作戦 savemp が のこる
  const ch = jobChar('hero', 30, 5, 'ヒナ');
  ch.id = 'p_r96';
  ch.tactics = 'savemp';
  const mate = jobChar('priest', 20, 5, 'ミーナ');
  mate.tactics = 'savemp';
  ch.companions = [{ key: 'npc_mina', char: mate }];
  const r = parseCode(exportCode(ch));
  assert.ok(r.ok, r.reason);
  assert.equal(r.char.tactics, 'savemp');
  assert.equal(r.char.companions[0].char.tactics, 'savemp');
});

test('1回の 行動を 決める 計算は 重くない（2ミリ秒 いない）', () => {
  for (const tac of ['balanced', 'aggressive', 'heal', 'savemp']) {
    const { b, c } = mk({ tac, boss: true, mates: ['god_hand', 'high_priest', 'hero'], enemies: ['rockman', 'rockman', 'rockman', 'rockman'] });
    for (let i = 0; i < 50; i++) decideAlly(b, c);
    // ほかの テストと ならんで 動く ので、100回ずつ 3回 はかって いちばん 速い 物
    let ms = Infinity;
    for (let k = 0; k < 3; k++) {
      const t0 = performance.now();
      const N = 100;
      for (let i = 0; i < N; i++) { b._fightW = null; decideAlly(b, c); }
      ms = Math.min(ms, (performance.now() - t0) / N);
    }
    assert.ok(ms < 2, `${tac}: ${ms.toFixed(3)}ms`);
  }
});

// 第111回 A班（家族の 声「ふつうの 敵と ボスで ふるまいが ちがいすぎる」）: しくみの ある ボスで みんな オートでも 作戦は そのまま
//   （第96回 T班 第2便の「どの 作戦でも 前の バッチリ」は やめた）
test('しくみの ある ボスで みんな オートでも 作戦は 変わらない（ボスでも 普通の 敵でも 同じ）', () => {
  const me = { side: 'ally', tactics: 'aggressive' };
  const auto = { kind: 'player', alive: true, controller: 's1', auto: true };
  const human = { kind: 'player', alive: true, controller: 's1', auto: false };
  const mk2 = (flags, allies, enemies = []) => ({ boss: true, allies, enemies, ...flags });
  // 第3部の ボスの しるし・前ぶれを 全員に 出す ボス・ヒントの ある ボス（第7章 c7_gate など）
  for (const b of [mk2({ c9king: {} }, [auto]), mk2({ tellAll: true }, [auto]), mk2({ c10b: {} }, [auto]), mk2({ mechBoss: true }, [auto]), mk2({}, [auto], [{ species: 'c7_gate', boss: true }]), mk2({}, [auto], [{ species: 'c9b_dededon', boss: true }])]) {
    assert.equal(mechBoss(b), true);
    for (const t of Object.keys(TACTICS)) assert.equal(tacticsOf({ ...me, tactics: t }, b), TACTICS[t], t);
    b.allies = [human, auto];
    assert.equal(tacticsOf(me, b), TACTICS.aggressive);
  }
  assert.equal(mechBoss({ boss: false, c9king: {}, allies: [], enemies: [] }), false);
  assert.equal(mechBoss(mk2({}, [auto], [{ species: 'rockman', boss: true }])), false);
  assert.equal(tacticsOf(me, mk2({}, [auto], [{ species: 'rockman', boss: true }])), TACTICS.aggressive);
  // 敵の がわの うつし身は 前の えらび方（かわらない）
  assert.equal(tacticsOf({ mirrorOf: 'x', tactics: 'variety' }, mk2({ mechBoss: true }, [auto])), LEGACY_TACTICS.balanced);
  assert.ok(isAttackCmd({ type: 'attack' }) && !isAttackCmd({ type: 'ability', id: 'behoimi' }) && isAttackCmd({ type: 'ability', id: 'merazoma' }));
});
