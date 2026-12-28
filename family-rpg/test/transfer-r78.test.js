// 第78回: 引っこしコード KIZUNA-5（本物の 圧縮・分ける・ファイル。docs/plan-r78-transfer.md）
//   1. ちぢめる しくみ（文脈まぜ＋算術符号）・下じき・base64url・CRC
//   2. きりの マップ（まるの まん中だけ）
//   3. KIZUNA-5 の 書き出し・読みこみ（こわれた・切れた コード）
//   4. 分けた コード（どの じゅんでも そろえば 読める）
//   5. 前の コード（KIZUNA-1〜4）も 読める
//   6. 見はり: いちばん 大きな セーブ・ふつうの セーブの 長さ
// 第121回 R11: 出すのは KIZUNA-6（中みの JSON を みじかく した 形。入れ物・しくみ・下じきは KIZUNA-5 と 同じ）。
//   KIZUNA-5 の コード（分けた コードも）は 前の 版と して 読める（下の 7）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import {
  exportCode, exportCodeV4, exportCodeV5, slimChar6, unslimChar6, parseCode, splitCode, joinParts, cleanCode, slimChar, slimChar4, slimChar5, unslimChar5, hash, pack, LINE_MAX,
} from '../public/js/shared/world/transfer.js';
import { cmPack, cmUnpack, toB64u, fromB64u, crc32, packExplored, unpackExplored } from '../public/js/shared/world/transfer-pack.js';
import { PRIME_5 } from '../public/js/shared/world/transfer-prime.js';
import { repairChar, SAVE_VERSION } from '../public/js/shared/world/save.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { makeRng } from '../public/js/shared/rng.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { JOBS } from '../public/js/shared/data/jobs.js';
import { biggestChar, typicalChar, typicalWorkChar, typicalSaved, walkExplored, BIG_CODE_MAX, BIG_PARTS_MAX } from './transfer-big-save.js';

const enc = (s) => new TextEncoder().encode(s);
const dec = (b) => new TextDecoder().decode(b);
const PRIME = enc(PRIME_5);
const typical = await typicalChar();
const biggest = await biggestChar();
const want = (c) => repairChar(JSON.parse(JSON.stringify(c)));

// ───────────── 1. ちぢめる しくみ ─────────────
test('縮める しくみ: どんな バイトでも もとに もどる（下じき あり・なし）', () => {
  const rng = makeRng(78);
  const rand = new Uint8Array(3000).map(() => Math.floor(rng.next() * 256));
  const samples = [new Uint8Array(0), enc('a'), enc('ソラの引っ越し🌟'), enc('ab'.repeat(5000)), rand, enc(JSON.stringify(typical))];
  for (const s of samples) {
    for (const p of [undefined, PRIME]) {
      const z = cmPack(s, p);
      assert.deepEqual(cmUnpack(z, 4000000, p), s);
      assert.deepEqual(cmPack(s, p), z, '何回 やっても 同じ');
    }
  }
});

test('縮める しくみ: 決まった 答え（しくみを かえると 前の コードが 読めなく なる ので 見張る）', () => {
  // 下じきは ぜったいに かえない
  assert.equal(crc32(PRIME), 'b194c6f9');
  assert.equal(PRIME_5.length, 69965);
  assert.ok(/^[\x0a\x20-\x7e]*$/.test(PRIME_5), '下じきは 英数字と 記号だけ');
  const sample = JSON.stringify({ v: 4, at: 1794488401253, char: { id: 'u1', name: 'ユイ', level: 12, flags: ['p_opening', 'c1_town'], kills: { wolf: 3, slime: 12 } } });
  assert.equal(toB64u(cmPack(enc(sample), PRIME)), 'hgEXToOQaFop9f7Mu0WxlQycBk8sTUhvM6440YQORQy5u4t0PxCN5gwo');
  assert.equal(dec(cmUnpack(fromB64u('hgEXToOQaFop9f7Mu0WxlQycBk8sTUhvM6440YQORQy5u4t0PxCN5gwo'), 4000000, PRIME)), sample);
  assert.equal(crc32(enc('123456789')), 'cbf43926', 'CRC-32（ふつうの もの）');
});

test('縮める しくみ: こわれた データは Error（長すぎる・あまり）', () => {
  const z = cmPack(enc('hello hello hello'), PRIME);
  assert.throws(() => cmUnpack(Uint8Array.from([0xff, 0xff, 0xff, 0xff, 0x7f]), 4000000, PRIME), /too long|bad length/);
  assert.throws(() => cmUnpack(Uint8Array.from([...z, 1, 2, 3, 4, 5, 6]), 4000000, PRIME), /extra/);
});

test('base64url: 英数字と - _ だけ。もどる', () => {
  for (let n = 0; n < 40; n++) {
    const b = new Uint8Array(n).map((_, i) => (i * 37 + n) & 255);
    const s = toB64u(b);
    assert.match(s, /^[A-Za-z0-9_-]*$/);
    assert.deepEqual(fromB64u(s), b);
  }
  assert.throws(() => fromB64u('ab+c'));
});

// ───────────── 2. きりの マップ ─────────────
test('きりの マップ: まるの 真ん中だけに して、ぴったり もどる。もどらない 形は null', () => {
  const rng = makeRng(5).next;
  let n = 0;
  for (const id of ['overworld', 'cave_b1', 'village']) {
    const m = MAPS[id];
    if (!m) continue;
    const R = m.kind === 'dungeon' ? 5 : 8;
    const b64 = walkExplored(m, rng, 0.5);
    const s = packExplored(b64, m.w, m.h, R);
    assert.ok(s, id);
    assert.equal(unpackExplored(s), b64);
    assert.ok(s.length < b64.length / 3, `${id}: ${b64.length} → ${s.length}`);
    n++;
  }
  assert.ok(n >= 2);
  // 1マスだけ 晴れて いる（まるで 書けない）・大きさが ちがう
  const m = MAPS.overworld;
  const bytes = new Uint8Array(Math.ceil((m.w * m.h) / 8));
  bytes[100] = 1;
  const one = btoa(String.fromCharCode(...bytes));
  assert.equal(packExplored(one, m.w, m.h, 8), null);
  assert.equal(packExplored(one, m.w + 1, m.h, 8), null);
  assert.equal(packExplored('!!', m.w, m.h, 8), null);
  assert.equal(unpackExplored('x'), null);
  // 何も 晴れて いない
  const none = btoa(String.fromCharCode(...new Uint8Array(bytes.length)));
  assert.equal(unpackExplored(packExplored(none, m.w, m.h, 8)), none);
});

test('KIZUNA-5 の 形: きりの マップ・行った 所が もとどおり（書けない マップは そのまま）', () => {
  const c = JSON.parse(JSON.stringify(typical));
  const m = MAPS.overworld;
  const bytes = new Uint8Array(Math.ceil((m.w * m.h) / 8));
  bytes[7] = 3;
  c.explored.overworld = btoa(String.fromCharCode(...bytes)); // まるで 書けない 形
  c.explored.no_such_map = 'AAAA';
  const s = JSON.parse(JSON.stringify(slimChar5(c)));
  assert.equal(s.explored.overworld, c.explored.overworld, 'そのまま');
  assert.ok(Object.values(s.explored).some((v) => typeof v?.e === 'string'), 'まるの 真ん中の 形');
  assert.ok(Array.isArray(s.visited));
  const back = unslimChar5(s);
  assert.deepEqual(back.explored, c.explored);
  assert.deepEqual(back.visited, c.visited);
});

// ───────────── 3. KIZUNA-5 の 書き出し・読みこみ ─────────────
for (const [name, c] of [['ふつうの セーブ', typical], ['一番 大きな セーブ', biggest]]) {
  test(`KIZUNA-6: ${name}が もとどおりに もどる`, { timeout: 120000 }, () => {
    const code = exportCode(c, 1794488401253);
    assert.match(code, /^KIZUNA-6-[0-9a-f]{8}-[0-9a-z]+-[A-Za-z0-9_-]+$/);
    assert.equal(exportCode(c, 1794488401253), code, '何回 やっても 同じ');
    const r = parseCode(code);
    assert.equal(r.ok, true, r.reason);
    assert.equal(r.at, 1794488401253);
    assert.deepEqual(r.char, want(c));
  });
}

test('KIZUNA-6: アプリが 入れた 空白・改行・見えない 空白や、前の 文が あっても 読める', () => {
  const code = exportCode(typical);
  const messy = `ユイの引っ越しコードです\n${code.slice(0, 100)}\n  ${code.slice(100, 3000)}​${code.slice(3000)}\n`;
  const r = parseCode(messy);
  assert.equal(r.ok, true, r.reason);
  assert.equal(r.char.name, typical.name);
  assert.equal(cleanCode(' a\nb​c '), 'abc');
});

test('KIZUNA-6: 切れた コードは「途中で切れています」・1文字 ちがうと こわれている', () => {
  const code = exportCode(typical);
  for (const cut of [1, 7, 500, Math.floor(code.length / 2)]) {
    const r = parseCode(code.slice(0, -cut));
    assert.equal(r.ok, false);
    assert.match(r.reason, /途中で切れています/, `後ろ ${cut}文字`);
  }
  for (const at of [12, 30, 200, code.length - 3]) {
    const ch = code[at] === 'A' ? 'B' : 'A';
    const r = parseCode(code.slice(0, at) + ch + code.slice(at + 1));
    assert.equal(r.ok, false, `${at}文字め`);
    assert.match(r.reason, /こわれて|切れて/);
  }
  assert.equal(parseCode('KIZUNA-5-zz').ok, false);
  assert.equal(parseCode('KIZUNA-6-zz').ok, false);
  assert.equal(parseCode('hello').reason, '引っ越しコードではないみたい');
  assert.equal(parseCode('').ok, false);
  // うしろに 文が ついて いても（長さは コードの 中に ある）
  assert.equal(parseCode(`${code}\nよろしくね`).ok, true);
});

// ───────────── 4. 分けた コード ─────────────
test('分けた コード: LINE の 1通に 入る 長さ。どの じゅんでも そろえば 読める・たりない ときは「あと1つです」', { timeout: 120000 }, () => {
  const code = exportCode(biggest);
  const parts = splitCode(code);
  assert.ok(parts.length >= 2, `${code.length}文字 → ${parts.length}通`);
  for (const p of parts) assert.match(p, /^KIZUNA-6-P\d+\/\d+-/);
  for (const p of parts) assert.ok(p.length <= LINE_MAX, `${p.length}`);
  assert.deepEqual(splitCode('KIZUNA-5-short'), ['KIZUNA-5-short'], '入る ときは そのまま');
  // じゅんばんを かえて・あいだに 改行や 文が あっても
  const rev = [...parts].reverse().map((p, i) => `${i + 1}通め\n${p.slice(0, 50)}\n${p.slice(50)}\n`).join('\n');
  const r = parseCode(rev);
  assert.equal(r.ok, true, r.reason);
  assert.deepEqual(r.char, want(biggest));
  // たりない
  const half = parseCode(parts.slice(1).join('\n'));
  assert.equal(half.ok, false);
  assert.equal(half.partial, true);
  assert.deepEqual(half.have, parts.slice(1).map((_, i) => i + 2));
  assert.match(half.reason, /あと1つです/);
  const one = joinParts(cleanCode(parts[0]));
  assert.equal(one.total, parts.length);
  assert.match(one.reason, new RegExp(`あと${parts.length - 1}つです`));
  // 同じ ものを 2回 はっても よい
  assert.equal(parseCode(parts.join('') + parts[0]).ok, true);
  // とちゅうで 切れた きれはし
  const cut = parseCode([...parts.slice(0, -1), parts.at(-1).slice(0, -5)].join('\n'));
  assert.equal(cut.ok, false);
  assert.match(cut.reason, /途中で切れて/);
  // ちがう コードの きれはしが まざった
  const other = splitCode(exportCode(biggest, 1));
  const mix = parseCode([parts[0], other[1]].join('\n'));
  assert.equal(mix.ok, false);
  assert.match(mix.reason, /ちがう引っ越しコード/);
  assert.equal(joinParts('KIZUNA-5-abc').none, true);
});

// ───────────── 5. 前の コード ─────────────
test('前の コード（KIZUNA-1〜4）も 読める', () => {
  const c = JSON.parse(JSON.stringify(typical));
  const body = (char) => JSON.stringify({ v: SAVE_VERSION, at: 5, char });
  const j1 = body(c);
  const codes = {
    1: `KIZUNA-1-${hash(j1)}-${Buffer.from(j1, 'utf8').toString('base64')}`,
    2: `KIZUNA-2-${hash(j1)}-${pack(j1)}`,
    3: `KIZUNA-3-${hash(body(slimChar(c)))}-${pack(body(slimChar(c)))}`,
    4: `KIZUNA-4-${hash(body(slimChar4(c)))}-${pack(body(slimChar4(c)))}`,
  };
  for (const [v, code] of Object.entries(codes)) {
    const r = parseCode(`  ${code.slice(0, 30)}\n${code.slice(30)}`);
    assert.equal(r.ok, true, `KIZUNA-${v}: ${r.reason}`);
    assert.deepEqual(r.char, want(c), `KIZUNA-${v}`);
    assert.equal(parseCode(code.slice(0, -20)).ok, false, `KIZUNA-${v} 切れ`);
  }
  // 第77回までの 書き出し（exportCodeV4）も
  const old = exportCodeV4(c);
  assert.match(old, /^KIZUNA-[234]-/);
  assert.deepEqual(parseCode(old).char, want(c));
});

// ───────────── 6. 見はり ─────────────
// 魔物・技・道具・マップを 足すと、データから 作る「いちばん 大きな セーブ」も 大きく なる。上限に 近づく 前に ここで 分かる
test('見張り: 普通の セーブは LINE の 1通に よゆうを 持って 入る・一番 大きな セーブも 5通まで', { timeout: 120000 }, () => {
  const rows = [];
  for (const [name, c] of [['ふつう', typical], ['一番大きい', biggest]]) {
    // 第121回 R11: 出すのは KIZUNA-6（v5 の 名前の まま）。前の KIZUNA-5 より みじかい
    const v5 = exportCode(c);
    const old5 = exportCodeV5(c);
    const v4 = exportCodeV4(c);
    const json = JSON.stringify({ v: SAVE_VERSION, at: 1, char: slimChar4(c) });
    const zl = Math.ceil((zlib.deflateRawSync(json, { level: 9 }).length * 4) / 3);
    rows.push(`${name}: 前 ${v4.length} → KIZUNA-5 ${old5.length} → KIZUNA-6 ${v5.length}文字（LINE の ${Math.round((v5.length / LINE_MAX) * 100)}%・${splitCode(v5).length}通。zlib -9 なら ${zl}）`);
    assert.ok(v5.length < old5.length, `KIZUNA-6 は KIZUNA-5 より みじかい: ${rows.at(-1)}`);
    if (c === typical) assert.ok(v5.length <= LINE_MAX * 0.7, rows.at(-1));
    // 第83回: 職業の 系統を 足すと いちばん 大きな セーブも 大きく なる（1系統で 300〜350文字。封神演義で 27140文字）。
    //   分ける 数は 自動（splitCode）で、何通でも もどせる。「全部の 職業を きわめた」セーブだけの 話 なので、
    //   見はりは「5通まで（44400文字 以下）」に する（仲間 100・預かり 200 に なる 前は 4通・36000文字）。ふつうの セーブ（1通の 70% 以下）は かえない。docs/plan-r78-transfer.md
    //   H 係: 預かり所 200ぴき（60 → 200）の ぶんを 足した BIG_CODE_MAX（transfer-big-save.js）
    else assert.ok(splitCode(v5).length <= BIG_PARTS_MAX && v5.length <= BIG_CODE_MAX, rows.at(-1));
    assert.ok(v5.length < zl, `zlib -9 より 短い: ${rows.at(-1)}`);
  }
  console.log(rows.join('\n'));
});

// 第88回: 作品の 品を たくさん 持った ふつうの セーブ（作品の 品 40こ〈ふくろ・預かり所。きたえた 物・そろいの 品〉・ガチャの 回数・
//   ライバルに 勝った 記録・玉の 宝箱の 記録）も、1通（LINE_MAX）に 入る。作品の 品 1こで 8文字 ほど ふえる（docs/plan-r78-transfer.md）
test('見張り: 作品の 品を たくさん 持った 普通の セーブも 1通に 入る', { timeout: 120000 }, async () => {
  const c = await typicalWorkChar(41, 40);
  const base = exportCode(await typicalWorkChar(41, 0));
  const code = exportCode(c);
  const row = `作品の 品 40こ: KIZUNA-6 ${code.length}文字（LINE の ${Math.round((code.length / LINE_MAX) * 100)}%・${splitCode(code).length}通。品なし ${base.length}文字・1こ ${((code.length - base.length) / 40).toFixed(1)}文字）`;
  console.log(row);
  assert.ok(code.length <= LINE_MAX, row);
  assert.equal(splitCode(code).length, 1, row);
  const r = parseCode(code);
  assert.equal(r.ok, true, r.reason);
  assert.deepEqual(r.char, want(c));
});

// 第90回 T3班: 見はりの「ふつうの セーブ」は 取って おいた 第4章の セーブ（test/fixtures/typical-ch4-seed41.json）。
//   中みの id が 今の ゲームから 消えたら ここで 分かる（消えた 時は、id を 今の 物に 直すか、見本を わざと 作り直す）
test('見本の 普通の セーブ: 品・技・魔物・マップ・職業の id が 今の ゲームに 全部 ある', async () => {
  const c = await typicalChar();
  const gone = [];
  const need = (kind, table, ids) => {
    for (const id of ids) if (id && !Object.hasOwn(table, id)) gone.push(`${kind}: ${id}`);
  };
  const everyone = [c, ...c.companions.map((e) => e.char)];
  for (const x of everyone) {
    need('品', ITEMS, (x.items || []).map((it) => it.id));
    need('品', ITEMS, Object.values(x.equip || {}));
    need('職業', JOBS, Object.keys(x.jobs || {}));
    if (x.job) need('職業', JOBS, [x.job]);
  }
  need('品', ITEMS, c.keyItems);
  need('品', ITEMS, c.bank.items.map((it) => it.id));
  need('技', ABILITIES, [...Object.keys(c.skillUse), ...c.hirameki, ...c.favorites]);
  need('魔物', MONSTERS, [...Object.keys(c.kills), ...Object.keys(c.bestiary)]);
  need('魔物', MONSTERS, c.companions.filter((e) => e.kind === 'monster').map((e) => e.species));
  // village は むかしの 版の 名前（normalizeChar が 入れる きまった 値。マップの 表には ない）
  need('マップ', MAPS, [...Object.keys(c.visited).filter((m) => m !== 'village'), ...Object.keys(c.explored), c.pos?.map]);
  assert.deepEqual(gone, []);
});

// 第90回 T3班: ゲームに 品が ふえても 見本の 長さは かわらない（前は 品が 1つ ふえる だけで 乱数の えらび方が ずれて ±70文字 ゆれた）
test('見本の 普通の セーブ: ゲームに 品が 増えても 長さが 変わらない', async () => {
  const at = 1794488401253;
  const before = exportCode(await typicalChar(), at);
  const extra = ['zz_t3_test_sword', 'zz_t3_test_herb'];
  try {
    ITEMS[extra[0]] = { name: 'ためしの剣', type: 'weapon', slot: 'weapon', price: 10, atk: 1 };
    ITEMS[extra[1]] = { name: 'ためしの草', type: 'use', price: 1 };
    const after = exportCode(await typicalChar(), at);
    assert.equal(after.length, before.length);
    assert.equal(after, before);
  } finally {
    for (const k of extra) delete ITEMS[k];
  }
  const raw = exportCode(typicalSaved(), at);
  console.log(`見本: 取って おいた まま ${raw.length}文字・サーバーの 直しを かけて ${before.length}文字（LINE の ${Math.round((before.length / LINE_MAX) * 100)}%）`);
});

// 第90回 T3班: 仲間の 空の 入れ物（読む ときの repairChar が 同じ 形に もどす 物）を はぶく ように した。
//   行って もどると、書き出す 前に 同じ 直しを かけた 物と まったく 同じ
test('仲間の 空の 入れ物: 書き出し → 読み込み → 直しで、書き出す 前に 直した 物と 同じ（普通・一番 大きい）', { timeout: 120000 }, () => {
  for (const c of [typical, biggest]) {
    const before = repairChar(JSON.parse(JSON.stringify(c)));
    const r = parseCode(exportCode(before));
    assert.equal(r.ok, true, r.reason);
    assert.deepEqual(repairChar(r.char), before);
    // はぶいた 項目が もどって いる
    for (const e of r.char.companions) {
      assert.ok(Number.isFinite(e.char.gold), e.key);
      assert.ok(e.char.visited && typeof e.char.visited === 'object', e.key);
      if (e.kind === 'npc') assert.deepEqual([e.char.vehicles, e.char.vehicle], [[], null], e.key);
    }
  }
});

// 第90回 T3班: 前の 書き出し（仲間の gold 0・visited・vehicles・vehicle・alchemy を はぶかない slimChar5）で 作った コードも、同じ 結果に 読める。
//   人の 仲間 ミナ・魔物の 仲間 プル（pururin）を つれた ユイ（repairChar を かけた 物）を、直す 前の exportCode（at 1794488401253）で 書いた
const OLD_T3_CODE = 'KIZUNA-5-7636c2aa-52-mAYXToOQaForkiNS_Wr931Qc0Q4C-WXP1GK5aop0SBygfvkVrRPf_XQ4X2-d21fd1YC92Bgbd4o6CiSmC7gymO_pZ-XnGwe_saQUL1O7Zh57gvxfdMRQK9FK8SDJkEQO8Ch4AQKaRboQ5ylVwoDeesfJ4y5kDnPxtI0OB_p9hdX3pe8djr6hJQ';
test('仲間の 空の 入れ物: 前の 書き出しの コードも 同じ 結果に 読める', () => {
  const old = parseCode(OLD_T3_CODE);
  assert.equal(old.ok, true, old.reason);
  assert.equal(old.char.companions.length, 2);
  const now = exportCode(old.char, 1794488401253);
  assert.ok(now.length < OLD_T3_CODE.length, `${now.length} < ${OLD_T3_CODE.length}`);
  const r = parseCode(now);
  assert.equal(r.ok, true, r.reason);
  assert.deepEqual(r.char, old.char);
  const [mina, pru] = old.char.companions.map((e) => e.char);
  assert.deepEqual([mina.gold, mina.visited, mina.vehicles, mina.vehicle, mina.alchemy], [0, { village: true }, [], null, { fill: 1 }]);
  assert.deepEqual([pru.gold, pru.visited], [0, {}]);
});

test('仲間の 空の 入れ物: 中みが ある 時は はぶかない', () => {
  const c = repairChar({
    id: 't3full', name: 'ユイ', job: 'warrior', level: 5,
    companions: [
      { key: 'npc_mina', kind: 'npc', char: { id: 't3full:npc_mina', name: 'ミナ', job: 'priest', level: 3, gold: 5, visited: { overworld: true },
        skillUse: { heal: 3 }, hirameki: ['hi_hana_fubuki'], kills: { pururin: 2 }, alchemy: { fill: 1 } } },
      { key: 'm1', kind: 'monster', species: 'pururin', char: { id: 't3full:m1', name: 'プル', species: 'pururin', level: 2, gold: 7, visited: { overworld: true }, skillUse: { heal: 1 } } },
    ],
  });
  const slim = slimChar5(c).companions.map((e) => e.char);
  for (const k of ['gold', 'visited', 'skillUse', 'hirameki', 'kills', 'alchemy']) assert.ok(k in slim[0], `ミナの ${k}`);
  for (const k of ['gold', 'visited', 'skillUse']) assert.ok(k in slim[1], `プルの ${k}`);
  const r = parseCode(exportCode(c));
  assert.equal(r.ok, true, r.reason);
  assert.deepEqual(r.char, repairChar(JSON.parse(JSON.stringify(r.char))));
  assert.deepEqual(r.char.companions[0].char.skillUse, { heal: 3 });
  assert.deepEqual(r.char.companions[0].char.hirameki, ['hi_hana_fubuki']);
  assert.equal(r.char.companions[1].char.gold, 7);
});

// ───────────── 7. 第121回 R11: KIZUNA-6（よゆうを 作った）と 前の 版の KIZUNA-5 ─────────────
// ふつうの セーブが LINE_MAX の 70% ちょうど（7000〜7001文字）に なって、流す たびに 通ったり 落ちたり した。
//   図鑑・きらきら・品・使わない 技の 書き方を みじかく して KIZUNA-6 に した（docs/plan-r78-transfer.md の「R11の 実装メモ」）
const r11Sample = () => repairChar({
  id: 'r11yui', name: 'ユイ', job: 'warrior', level: 12, createdAt: 1794000000000, lastPlayed: 1794488000000,
  items: [{ id: 'herb', n: 7 }, { id: 'wood_sword+3', n: 1 }], bank: { gold: 30, items: [{ id: 'magic_water', n: 2 }] },
  bestiary: { pururin: { seen: 5, el_fire: 1, drop_herb: 1 }, wolf: { seen: 2, friend: 1 }, goblin: { el_dark: 1, seen: 9 } },
  kills: { pururin: 4, wolf: 2, slime: 1 },
  sparkles: { sp0: 1794400000000, sp1: 1794400100000, sp3: 1794300000000, md_f_hill_shine: 1794488000000 },
  autoOff: ['mera'], cmdOff: ['mera'],
  companions: [{ key: 'm1', kind: 'monster', species: 'pururin', char: { id: 'r11yui:m1', name: 'プル', species: 'pururin', look: null, job: null, jobs: {}, tactics: 'balanced', level: 3, autoOff: ['hoimi'], cmdOff: ['hoimi'] } }],
});
// 読んだ 時の 正しい 答え: やせさせない 前の 版（KIZUNA-2。exportCodeV4 の 短い 時）で 読んだ 物
const truth = (c) => parseCode(exportCodeV4(c, 1794488401253)).char;
// 上の キャラを 第120回までの exportCode（KIZUNA-5）と、第121回の exportCode（KIZUNA-6）で 書いた コード（at 1794488401253）
const R11_V5 = 'KIZUNA-5-863228d5-98-mAgXToOQaFox413oE5lATeYyENVHH-iaKPHu6Ni7JxvU2IKnVPcQyqKArist9w-r7EGa0qgb9gmh5ivgszqcYRNq2ZJrXk_ebR_kywrb1rIEPBV9NKGUn2DBE9f37QxncXZwgrjHXa7ztzvtVltjbwcaR9d7vDClQxxWwpCVvGdYyPBuDJy_e8iLob9inlhilGt9jyzgDXv1qZmECr5zLTyh6rZgSaLZYenO2XDhhgnVk3dZ52ZID3ruh-mPisOwbanKybC7ODdoPQY0pjUMbFb-0LMEUYsi0maYMkoVcxczdaVysc5PYAu6MHPiu7WZGkI2m0L_1qVX';
const R11_V6 = 'KIZUNA-6-62c893e3-8r-lQcXToOQaFox413oE5lATeYyENVHH-iaKPHu6Ni7JxvU2IKnVPcQyqKAriuMCsbKxFML-Hfqb4VZ9zMcnz2cNmDnLA3J8UCY5hfhdG19reIpCNkP7NmJq9XEr-O2dJlnfZgvDinBMjt8cvSMRo4q7QqDeqd0a_Y3EDuMeZi3p62O-7OYmn1w26APN9Pyg9R5FxzNgziCrzs5G_4XtRJZkA7rCmLNzmkWU9fnS4ZM3DSIeA0S6NoZDzjGoTuL1n6MVsj5nJlqIurU5BBgblaQSPcU2MmV-l8SwYmADuj_76GkjaPPR-oUu_IsfqI';

test('第121回 KIZUNA-6: 前の 版で 作った KIZUNA-5 の コード（家族が 前に 作った 物）も 読める', () => {
  const c = r11Sample();
  for (const code of [R11_V5, R11_V6]) {
    const r = parseCode(`ユイの引っ越しコード\n${code}\n`);
    assert.equal(r.ok, true, `${code.slice(0, 9)}: ${r.reason}`);
    assert.equal(r.at, 1794488401253);
    assert.deepEqual(r.char, truth(c), code.slice(0, 9));
    assert.deepEqual(r.char.bestiary, c.bestiary);
    assert.deepEqual(r.char.sparkles, c.sparkles);
    assert.deepEqual(r.char.companions[0].char.cmdOff, ['hoimi']);
  }
  // 今の 書き出しは KIZUNA-6・前の 書き出し（exportCodeV5）は KIZUNA-5 の まま
  assert.ok(exportCode(c, 1794488401253).startsWith('KIZUNA-6-'));
  assert.equal(exportCodeV5(c, 1794488401253).slice(0, 9), 'KIZUNA-5-');
});

test('第121回 KIZUNA-6: 前の 版の KIZUNA-5（ふつう・一番 大きい〈分けた コード〉）も もとどおりに 読める', { timeout: 120000 }, () => {
  for (const c of [typical, biggest]) {
    const old = exportCodeV5(c, 1794488401253);
    const parts = splitCode(old);
    if (c === biggest) assert.ok(parts.length >= 2 && parts.every((p) => p.startsWith('KIZUNA-5-P')), '前の 版の 分けた コード');
    const r = parseCode([...parts].reverse().join('\n'));
    assert.equal(r.ok, true, r.reason);
    assert.deepEqual(r.char, want(c));
    // KIZUNA-6 の ほうが みじかい
    assert.ok(exportCode(c, 1794488401253).length < old.length);
  }
});

test('第121回 KIZUNA-6: 図鑑・きらきら・品・使わない 技の 形（書けない 物は そのまま。ならびも もどる）', () => {
  const c = r11Sample();
  c.bestiary.odd = { seen: 1, note: 'x' }; // 知らない 項目 → [名前, 中み] の まま
  c.bestiary['bad.name'] = { seen: 3 };
  c.bestiary.zero = {};
  c.bestiary.many = { friend: 2, seen: 1, el_light: 1, el_ice: 1, drop_seed_agi: 1 };
  c.sparkles = { sp9: 1794400000000, sp10: 1794400000001, sp010: 5, casino_x: 9e15, nsp0: 1793000000000 };
  c.items.push({ n: 2, id: 'antidote' }); // ならびが ちがう → そのまま
  c.companions[0].char.cmdOff = ['hoimi', 'mera']; // autoOff と ちがう → そのまま
  const s = JSON.parse(JSON.stringify(slimChar6(c)));
  assert.deepEqual(s.bestiary.slice(0, 3), ['pururin.5.F.-herb', 'wolf.2.f1', 'goblin.D.9']);
  assert.ok(s.bestiary.some((e) => Array.isArray(e) && e[0] === 'odd'));
  assert.ok(s.bestiary.some((e) => Array.isArray(e) && e[0] === 'bad.name'));
  assert.ok(s.bestiary.includes('zero') && s.bestiary.includes('many.f2.1.L.I.-seed_agi'));
  assert.equal(s.sparkles[0], 1794400000001, 'もとに する 時こく（メダルの 9e15 は のぞく）');
  assert.deepEqual(s.sparkles.slice(1, 4), ['sp9', 1, 0], 'sp10 は 名前を はぶく');
  assert.ok(s.sparkles.includes('sp010') && s.sparkles.includes('casino_x'));
  assert.deepEqual(s.items.slice(0, 2), ['herb.7', 'wood_sword+3.1']);
  assert.deepEqual(s.items.at(-1), { n: 2, id: 'antidote' });
  assert.equal(s.cmdOff, '=');
  assert.deepEqual(s.companions[0].char.cmdOff, ['hoimi', 'mera']);
  const back = unslimChar6(s);
  for (const k of ['bestiary', 'sparkles', 'items', 'bank', 'cmdOff', 'autoOff']) {
    assert.deepEqual(back[k], c[k], k);
    assert.equal(JSON.stringify(back[k]), JSON.stringify(c[k]), `${k} の ならび`);
  }
  assert.deepEqual(back.companions[0].char.cmdOff, ['hoimi', 'mera']);
  // コードでも
  const r = parseCode(exportCode(c));
  assert.equal(r.ok, true, r.reason);
  assert.deepEqual(r.char, truth(c));
  // おかしな 名前（__proto__ など）は 読む 時に すてる
  const evil = unslimChar6({ id: 'e1', name: 'x', bestiary: ['__proto__.3', ['constructor', { seen: 1 }], 'ok.2'], sparkles: [10, '__proto__', 1, 'a0', 2] });
  assert.deepEqual(evil.bestiary, { ok: { seen: 2 } });
  assert.deepEqual(evil.sparkles, { a0: 8 });
  assert.equal(Object.getPrototypeOf(evil.bestiary), Object.prototype);
});
