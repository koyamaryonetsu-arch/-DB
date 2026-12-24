// 版を 届ける 前の たしかめ: 前の 版の セーブを 新しい 版で 読んで、何も へらないか・遊べるか
//
//   node tools/save-compat.mjs                    … 今 届いている 版（origin の 枝）→ この フォルダの 版
//   node tools/save-compat.mjs --old 0581f59a     … 前の 版を えらぶ（コミット・枝。何回 書いても よい）
//   node tools/save-compat.mjs --save save.json   … 本物の セーブ（コピー）も この フォルダの 版で 読んで 比べる（もとの ファイルは かえない）
//   node tools/save-compat.mjs --old … --no-back  … 下の 3 を しない（半分の 時間）
//   終わりの コード: 0 … 何も へらない / 1 … へった 物・遊べない 人が いる
//
// やること
//   1. 前の 版の コードで、いろいろな 進み具合の セーブを 作る（物語の 印 1つに 1人・マップ 1つに 1人。品・魔物・職業は 全部 だれかが 持つ）
//   2. 新しい 版で 読む → ひとりずつ 遊び始める → セーブする → 前と 比べる（Lv・お金・品・着ている 物・仲間・職業・印・宝箱・地図・卵…）
//   3. 逆も: 新しい 版の セーブ → 前の 版で 読んで 遊ぶ（更新が 戻った 時）→ また 新しい 版で 読む
//      （前の 版の コードは もう 直せないので、3 で へった 物は 知らせる だけ。--strict で 失敗に する）
// 比べ方: 前に あった 物は、名前を 知らない 項目も 全部 見る（lostIn）。ふえるのは よい・へる/消えるのは だめ
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SELF = fileURLToPath(import.meta.url);
const APP = path.resolve(path.dirname(SELF), '..');
export const DELIVERED = 'origin/claude/elegant-bell-al2f1w';
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const arr = (v) => (Array.isArray(v) ? v : []);

// ───────────── 比べる ─────────────
// 遊び始めると かわって よい 物（今の 場所・HP・さいごに 遊んだ 時・目標の 文・知らせ）
const MOVES = new Set(['pos', 'soloPos', 'hp', 'mp', 'status', 'lastPlayed', 'savedAt', 'objective', 'battleSettings', 'supportLog', 'riding', 'got', 'stash', 'boardSeen',
  // 「使わない技」は 2つの 名前を 1つに そろえる（cmd-off.js）・作戦の 名前がえ
  'autoOff', 'cmdOff', 'tactics']);
// 別に 数える 物（ふくろ ⇄ 着ている 物 ⇄ 預かり所 を 行き来しても、合わせた 数が 同じなら よい）
const COUNTED = new Set(['gold', 'items', 'keyItems', 'equip', 'bank', 'companions', 'storage', 'treasureMaps', 'tmPending', 'eggs', 'eggBox']);

const keyOf = (e) => (e && typeof e === 'object' ? e.key ?? e.id ?? e.seed ?? e.vid : undefined);
// 前（b）に あって 後（a）で へった・消えた・かわった 所
export function lostIn(b, a, at = '', out = [], skip = null) {
  if (b === undefined || b === null || b === false || b === '' || b === 0) return out;
  if (typeof b === 'number') {
    if (!(typeof a === 'number' && a >= b)) out.push(`${at}: ${b} → ${a}`);
  } else if (Array.isArray(b)) {
    if (!b.length) return out;
    if (!Array.isArray(a)) out.push(`${at}: ${b.length}こ → なし`);
    else if (b.every((e) => typeof e !== 'object' || e === null)) {
      const gone = b.filter((e) => !a.includes(e));
      if (gone.length) out.push(`${at}: 消えた ${gone.slice(0, 5).join(', ')}${gone.length > 5 ? ` ほか${gone.length - 5}` : ''}`);
    } else if (b.every((e) => keyOf(e) !== undefined)) {
      const m = new Map(a.map((e) => [keyOf(e), e]));
      for (const e of b) lostIn(e, m.get(keyOf(e)), `${at}[${keyOf(e)}]`, out);
    } else b.forEach((e, i) => lostIn(e, a[i], `${at}[${i}]`, out));
  } else if (typeof b === 'object') {
    if (!a || typeof a !== 'object') {
      if (Object.keys(b).length) out.push(`${at}: なくなった`);
    } else for (const k of Object.keys(b)) if (!skip?.has(k)) lostIn(b[k], a[k], at ? `${at}.${k}` : k, out);
  } else if (b !== a) out.push(`${at}: ${JSON.stringify(b)} → ${JSON.stringify(a)}`);
  return out;
}

const mates = (c) => [...arr(c.companions), ...arr(c.storage), ...arr(c.stash?.companions), ...arr(c.stash?.storage)];
// 品の 数（ふくろ・着ている 物・預かり所・しまった 物・仲間の 着ている 物）
export function itemsOf(c) {
  const n = {};
  const add = (id, k = 1) => { if (typeof id === 'string' && id) n[id] = (n[id] || 0) + k; };
  const one = (x) => {
    for (const e of [...arr(x.items), ...arr(x.stash?.items), ...arr(x.bank?.items)]) add(e?.id, Number(e?.n) || 0);
    for (const id of Object.values(obj(x.equip))) add(id);
  };
  one(c);
  for (const e of mates(c)) if (e?.char) one(e.char);
  return n;
}
// 1人 くらべる: へった 物の 一覧（[] なら 何も へって いない）
export function compareChar(b, a) {
  if (!a) return ['キャラが いない'];
  const out = [];
  lostIn(itemsOf(b), itemsOf(a), '品', out);
  lostIn([...arr(b.keyItems), ...arr(b.stash?.keyItems)], [...arr(a.keyItems), ...arr(a.stash?.keyItems)], '大事な物', out);
  lostIn((b.gold || 0) + (b.bank?.gold || 0), (a.gold || 0) + (a.bank?.gold || 0), 'お金', out);
  // 着ている 物（しまった 時は 品の 数で 見る）
  for (const [slot, id] of Object.entries(obj(b.equip))) {
    if (id && a.equip?.[slot] !== id && !arr(a.stash?.items).some((e) => e?.id === id)) out.push(`着ている物 ${slot}: ${id} → ${a.equip?.[slot] ?? 'なし'}`);
  }
  const skip = new Set([...MOVES, ...COUNTED]);
  const was = new Map(mates(a).map((e) => [e?.key, e]));
  for (const e of mates(b)) {
    if (!e?.key || !e.char) continue;
    const f = was.get(e.key);
    if (!f) out.push(`仲間 ${e.key}（${e.char.name}）: いない`);
    else {
      if ((e.species || '') !== (f.species || '')) out.push(`仲間 ${e.key}: ${e.species} → ${f.species}`);
      lostIn(e.char, f.char, `仲間 ${e.key}`, out, skip);
      for (const [slot, id] of Object.entries(obj(e.char.equip))) if (id && f.char.equip?.[slot] !== id && !arr(f.char.stash?.items).some((x) => x?.id === id)) out.push(`仲間 ${e.key} ${slot}: ${id} → ${f.char.equip?.[slot] ?? 'なし'}`);
    }
  }
  const maps = (c) => [...arr(c.treasureMaps), ...arr(c.tmPending)].map((m) => m?.seed);
  lostIn(maps(b), maps(a), '宝の地図', out);
  const eggs = (c) => [...arr(c.eggs), ...arr(c.eggBox)].map((e) => e?.id);
  lostIn(eggs(b), eggs(a), '卵', out);
  // 職業: 知らない 職業なら 戦士に なって、もとの 職業は stash.job に のこる
  const rest = { ...b };
  if (a.stash?.job === b.job || (b.stash?.job && a.job === b.stash.job)) delete rest.job;
  lostIn(rest, a, '', out, skip);
  return out;
}
export function compareSaves(before, after) {
  const out = [];
  for (const [id, c] of Object.entries(obj(before.characters))) {
    for (const t of compareChar(c, after.characters?.[id])) out.push(`${id}（${c?.name}・Lv${c?.level}）${t}`);
  }
  const { characters: _c, version: _v, ...rest } = before;
  lostIn(rest, after, 'ぜんたい', out);
  if ((after.version || 0) < (before.version || 0)) out.push(`版の しるし: ${before.version} → ${after.version}`);
  return out;
}

// ───────────── その 版の コードで 動く 所（別の プロセス）─────────────
const load = (root, rel) => import(pathToFileURL(path.join(root, 'public/js/shared', rel)).href);

// 物語の 印の 一本の 線（その 版に ある 幕だけ。c13 からは maps/c○○-flags.js の 開いて いる 幕）
async function storyLine(root) {
  const { STORY_STEPS } = await load(root, 'data/story.js');
  const line = [...STORY_STEPS];
  const files = fs.readdirSync(path.join(root, 'public/js/shared/maps')).filter((f) => /^c(1[3-9]|[2-9]\d)[a-z]-flags\.js$/.test(f)).sort();
  for (const f of files) {
    const m = await load(root, `maps/${f}`);
    if (Object.entries(m).some(([k, v]) => /^PART\d+_C\w+_OPEN$/.test(k) && v === false)) continue;
    const id = f.slice(0, 3); // c14
    const lists = Object.entries(m).filter(([k, v]) => /_(LINE|GIFTS|VERSES)$/.test(k) && Array.isArray(v) && v.every((x) => typeof x === 'string' && x.startsWith(id)));
    const main = lists.find(([k]) => k.endsWith('_LINE'))?.[1] || [];
    const side = lists.filter(([k]) => !k.endsWith('_LINE')).flatMap(([, v]) => v);
    for (const x of [main[0], ...side, ...main.slice(1)]) if (x && !line.includes(x)) line.push(x);
  }
  return line;
}

async function makeSave(root, every = 1) {
  const [{ ITEMS, SLOTS }, { JOBS }, { MONSTERS }, { MAPS, canStand, isBlocked }, stats, save, tm, eggs, looks, veh, fx, alch] = await Promise.all([
    load(root, 'data/items.js'), load(root, 'data/jobs.js'), load(root, 'data/monsters.js'), load(root, 'maps/index.js'), load(root, 'stats.js'), load(root, 'world/save.js'),
    load(root, 'data/treasure.js'), load(root, 'data/eggs.js'), load(root, 'look-equip.js'), load(root, 'data/vehicles.js'),
    load(root, 'data/gear-fx.js'), load(root, 'data/alchemy.js')]);
  const line = await storyLine(root);
  const all = Object.fromEntries([...line, 'monster_bond'].map((f) => [f, true]));
  const itemIds = Object.keys(ITEMS), jobIds = Object.keys(JOBS), monIds = Object.keys(MONSTERS), mapIds = Object.keys(MAPS);
  const people = [];
  // 12マス いじょう 歩ける 所か（人が 行かない 1マスだけの 床は 使わない）
  const roomy = (m, x, y, has) => {
    const seen = new Set([`${Math.floor(x)},${Math.floor(y)}`]), q = [[Math.floor(x), Math.floor(y)]];
    while (q.length && seen.size < 12) {
      const [cx, cy] = q.pop();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = `${cx + dx},${cy + dy}`;
        if (!seen.has(k) && !isBlocked(m, cx + dx, cy + dy, has)) { seen.add(k); q.push([cx + dx, cy + dy]); }
      }
    }
    return seen.size >= 12;
  };
  const spotOf = (id, has) => {
    const m = MAPS[id];
    for (let k = 0; k < m.w * m.h; k++) {
      // まん中 あたりから さがす
      const i = (k * 7919 + Math.floor(m.w * m.h / 2)) % (m.w * m.h), x = (i % m.w) + 0.5, y = Math.floor(i / m.w) + 0.5;
      if (canStand(m, x, y, has) && roomy(m, x, y, has)) return { map: id, x, y, dir: 'down', ...(m.layoutVer ? { lv: m.layoutVer } : {}) };
    }
    return null;
  };
  const person = (id, name, flags, pos) => {
    const c = stats.newCharacter({ id, name, look: { body: people.length % 2, hair: 1, hairColor: 2, skin: 0, color: 3 }, job: 'warrior' });
    c.flags = flags;
    c.pos = pos || { map: 'overworld', x: 60.5, y: 100.5, dir: 'down' };
    c.createdAt = 1000 + people.length;
    people.push(c);
    return c;
  };
  let it = 0, mo = 0, jo = 0;
  const slice = (list, from, n) => Array.from({ length: Math.min(n, list.length) }, (_, i) => list[(from + i) % list.length]);
  const N = line.length;
  const each = (list, least) => Math.max(least, Math.ceil((list.length * 1.3) / N)); // みんなで 全部を 1回は 持つ
  const gearIds = itemIds.filter((id) => SLOTS.includes(ITEMS[id].type)), nGear = each(gearIds, 4);
  const nItem = each(itemIds, 20), nMon = each(monIds, 6);
  line.forEach((f, i) => {
    const flags = Object.fromEntries([...line.slice(0, i + 1), ...(i > 7 ? ['monster_bond'] : [])].map((x) => [x, true]));
    const near = mapIds.filter((m) => m.startsWith(`${f.split('_')[0]}_`));
    const c = person(`s${i}`, `旅${i}`, flags, near.length ? spotOf(near[i % near.length], (x) => !!flags[x]) : null);
    const lv = Math.max(1, Math.min(stats.MAX_LEVEL, Math.round((i / N) * 152)));
    c.exp = stats.expForLevel(lv) + 7;
    c.level = lv;
    c.gold = 1000 + i * 137;
    c.bank = { gold: 500 + i, items: slice(itemIds, it, 3).map((id) => ({ id, n: 2 })) };
    c.guests = [];
    c.wagon = i > 14;
    // 品（大事な物は keyItems へ）
    for (const id of slice(itemIds, it, nItem)) {
      if (ITEMS[id].type === 'key') c.keyItems.push(id);
      else c.items = [...c.items.filter((e) => e.id !== id), { id, n: 1 + (i % 9) }];
    }
    it += nItem;
    // 職業と、その 職業の 着る 物
    let job = jobIds[jo++ % jobIds.length];
    if (JOBS[job].body !== undefined) job = 'warrior';
    c.job = job;
    c.jobs = Object.fromEntries(slice(jobIds, jo * 3, 8).concat('warrior', job).map((j, k) => [j, { lv: 1 + ((i + k) % 10), b: 10 * (k + 1) }]));
    const wear = (ch, jid) => {
      for (const s of SLOTS) {
        const ok = itemIds.filter((id) => ITEMS[id].type === s && (jid ? stats.canEquip(jid, id) : true));
        if (ok.length) ch.equip[s] = ok[(i * 13 + 5) % ok.length];
      }
    };
    wear(c, job);
    c.lookEquip = Object.fromEntries((looks.LOOK_SLOTS || []).map((s) => [s, itemIds.find((id) => ITEMS[id].type === s)]).filter(([, v]) => v));
    c.vehicles = slice(Object.keys(veh.VEHICLES), i, 3);
    c.vehicle = c.vehicles[0] || null;
    // 仲間・あずかり所の 魔物
    c.companions = [];
    c.storage = [];
    slice(monIds, mo, nMon).forEach((species, k) => {
      const ch = stats.newMonsterCompanion({ id: `s${i}:m${k + 1}`, name: `魔${k}`, species, level: 1 + ((i + k) % 60) });
      ch.plus = k;
      (k < 4 || k % 2 ? c.companions : c.storage).push({ key: `m${k + 1}`, kind: 'monster', species, char: ch });
    });
    mo += nMon;
    c.monsterSeq = nMon + 1;
    c.partyKeys = i > 14 ? ['m1', 'm2', 'm3'] : [];
    if (i > 14) c.wagonKeys = ['m4'];
    c.kills = { pururin: i + 1, [monIds[i % monIds.length]]: 3 };
    c.bestiary = { pururin: { n: i + 1 } };
    c.skillUse = { rura: i + 1 };
    c.hirameki = ['x_attack'];
    c.seeds = { str: i % 5, vit: 1 };
    c.quests = { q_test: { st: 'done', n: 2 } };
    c.chests = { b2_key: true, [`ow_${i}`]: true };
    c.visited = { village: true, town: true };
    c.treasureMaps = [{ id: tm.seed36(5000 + i), seed: 5000 + i, lv: 1 + (i % 45), map: 'overworld', x: 60, y: 90, found: i % 2 === 0, cleared: false }];
    const theme = Object.keys(tm.TM_THEMES)[i % Object.keys(tm.TM_THEMES).length];
    c.eggs = [{ id: `e${i}`, theme, rar: Object.keys(eggs.EGG_RARITIES || { n: 1 })[0], lv: 5, steps: 10, need: 500, at: 5 }];
    // れん金: 装備に つけた 効果・覚えた レシピ・上限を 上げた 品
    const kinds = Object.keys(fx.GEAR_FX);
    c.gearFx = Object.fromEntries([...Object.values(c.equip).filter(Boolean), ...slice(gearIds, i * nGear, nGear)].map((id, k) => [id, [{ k: kinds[(i + k) % kinds.length], v: 3 }]]));
    const recipes = alch.RECIPES.map((r) => r.id);
    c.alchemy = { known: slice(recipes, i * 7, Math.max(8, Math.ceil((recipes.length * 1.3) / N))), shelves: ['town'], cap: Object.fromEntries(slice(gearIds, i * nGear, nGear).map((id) => [id, 1])), fill: 1 };
    c.explored = { overworld: 'abc' };
    c.wake = 'town';
    c.rivals = { [`r_${i}`]: 1 };
    c.look.hair = i % 4;
    c.sd = { best: 12, at: 5, got: [5, 10], tries: 3, save: 10 };
  });
  // マップ 1つに 1人（物語が 全部 すすんだ 人が、そこで やめた）
  mapIds.forEach((m, i) => {
    const pos = spotOf(m, (x) => !!all[x]);
    if (!pos) return;
    const c = person(`p${i}`, `地${i}`, { ...all }, pos);
    c.guests = [];
    c.level = 100;
    c.exp = stats.expForLevel(100);
  });
  return { version: save.SAVE_VERSION, characters: Object.fromEntries(people.filter((_, i) => i % every === every - 1).map((c) => [c.id, c])), board: [{ from: '旅1', text: 'やあ', time: 5 }], createdAt: 1 };
}

// 読む → ひとりずつ 遊び始める → 終わる → セーブ
async function playAll(root, data) {
  const { GameWorld } = await load(root, 'world/world.js');
  const { MAPS, isBlocked } = await load(root, 'maps/index.js');
  let saved = null;
  const t0 = 1.8e12;
  let t = t0;
  const world = new GameWorld({ storage: { load: () => data, save: (d) => { saved = d; } }, offline: false, rateLimit: false, awayMs: 0, now: () => t, log: (...a) => { bad.push(a.map(String).join(' ')); } });
  const bad = [];
  const where = {};
  for (const id of Object.keys(world.data.characters)) {
    const msgs = [];
    const conn = { send: (m) => msgs.push(m) };
    const s = world.connect(conn);
    const name = `${id}（${world.data.characters[id].name}・${world.data.characters[id].pos?.map}）`;
    try {
      world.handle(s, { t: 'hello', pw: '' }, conn);
      world.handle(s, { t: 'play', id }, conn);
      JSON.stringify(msgs);
      if (!s.inWorld || !msgs.some((m) => m.t === 'enter')) { bad.push(`${name}: 遊び始められない`); continue; }
      for (let i = 0; i < 3; i++) { t += 50; world.tick(50); }
      where[id] = { map: s.map, x: s.x, y: s.y };
      // 立って いる 所が かべの 中でない・となりの どこかへ 動ける（台本が 動いて いる 間は 見ない）
      const m = MAPS[s.map], has = world.hasFlagFn(s);
      const free = (dx, dy) => !isBlocked(m, Math.floor(s.x) + dx, Math.floor(s.y) + dy, has);
      if (!s.busy && !s.flying && !(free(0, 0) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => free(dx, dy)))) bad.push(`${name}: ${s.map} の (${s.x}, ${s.y}) から 動けない`);
    } catch (e) {
      bad.push(`${name}: エラー ${e.stack?.split('\n').slice(0, 3).join(' ')}`);
    }
    world.leaveWorld(s);
    world.sessions.delete(s.id);
  }
  world.markDirty();
  world.saveNow();
  return { save: saved, bad, where };
}

async function child([, , , mode, root, inFile, outFile, every]) {
  const data = inFile === '-' ? await makeSave(root, Number(every) || 1) : JSON.parse(fs.readFileSync(inFile, 'utf8'));
  void mode;
  const r = await playAll(root, data);
  fs.writeFileSync(outFile, JSON.stringify(r));
}

// ───────────── 親 ─────────────
// その 版の shared だけを 取り出す（git から）
export function treeOf(rev, dir) {
  fs.mkdirSync(dir, { recursive: true });
  const top = execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: APP, encoding: 'utf8' }).trim();
  const rel = path.relative(top, APP).split(path.sep).join('/');
  const tar = path.join(dir, 'tree.tar');
  execFileSync('git', ['archive', '-o', tar, rev, `${rel}/public/js/shared`, `${rel}/package.json`], { cwd: top });
  execFileSync('tar', ['-xf', tar, '-C', dir]);
  fs.rmSync(tar);
  return path.join(dir, rel);
}
let step = 0;
// root の 版で inFile を 読んで 遊ぶ（inFile が '-' なら その 版で 作る）。もどりち { save, bad, where, file }
export function runIn(root, inFile, dir, every = 1) {
  const file = path.join(dir, `out-${++step}.json`);
  execFileSync(process.execPath, ['--max-old-space-size=3000', SELF, '--child', 'play', root, inFile, file, String(every)], { stdio: ['ignore', 'ignore', 'inherit'] });
  const r = JSON.parse(fs.readFileSync(file, 'utf8'));
  const saveFile = path.join(dir, `save-${step}.json`);
  fs.writeFileSync(saveFile, JSON.stringify(r.save));
  return { ...r, file: saveFile };
}
// 前の 版 → 新しい 版。もどりち { people, lost, bad, back }
export function checkUpgrade(oldRoot, newRoot, dir, { back = true, every = 1 } = {}) {
  const made = runIn(oldRoot, '-', dir, every);
  const now = runIn(newRoot, made.file, dir);
  const res = { people: Object.keys(made.save.characters).length, lost: compareSaves(made.save, now.save), bad: [...now.bad, ...made.bad.map((x) => `（作る時）${x}`)], back: null };
  if (back) {
    // 更新が 戻った 時: 新しい 版の セーブ → 前の 版で 遊ぶ → また 新しい 版
    const fresh = runIn(newRoot, '-', dir, every);
    const older = runIn(oldRoot, fresh.file, dir);
    const again = runIn(newRoot, older.file, dir);
    res.back = { lost: compareSaves(fresh.save, again.save), bad: [...older.bad, ...again.bad] };
  }
  return res;
}

async function main() {
  const arg = process.argv.slice(2);
  const all = (k) => arg.flatMap((a, i) => (a === k ? [arg[i + 1]] : []));
  const strict = arg.includes('--strict');
  const olds = all('--old');
  if (!olds.length && !all('--save').length) olds.push(DELIVERED);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kizuna-compat-'));
  let ng = 0;
  const list = (title, l) => {
    console.log(`  ${l.length ? '×' : '○'} ${title}: ${l.length ? `${l.length}件` : 'なし'}`);
    for (const t of l.slice(0, 40)) console.log(`      ${t}`);
    if (l.length > 40) console.log(`      … ほか ${l.length - 40}件`);
  };
  try {
    for (const rev of olds) {
      const r = checkUpgrade(treeOf(rev, path.join(dir, `old-${olds.indexOf(rev)}`)), APP, dir, { back: !arg.includes('--no-back') });
      console.log(`\n${rev} の セーブ（${r.people}人）を この 版で 読む`);
      list('へった・消えた 物', r.lost);
      list('遊べない 人', r.bad);
      if (r.lost.length || r.bad.length) ng = 1;
      if (!r.back) continue;
      console.log('この 版の セーブを 前の 版で 遊んで、また この 版で 読む（更新が 戻った 時）');
      list('へった・消えた 物', r.back.lost);
      list('遊べない 人', r.back.bad);
      if (strict && (r.back.lost.length || r.back.bad.length)) ng = 1;
    }
    for (const f of all('--save')) {
      const before = JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
      const now = runIn(APP, path.resolve(f), dir);
      const lost = compareSaves(before, now.save);
      console.log(`\n${f}（${Object.keys(before.characters || {}).length}人）を この 版で 読む`);
      list('へった・消えた 物', lost);
      list('遊べない 人', now.bad);
      if (lost.length || now.bad.length) ng = 1;
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  console.log(ng ? '\n★ 届ける 前に 直して ください\n' : '\n○ だいじょうぶです\n');
  process.exitCode = ng;
}

if (process.argv[1] && path.resolve(process.argv[1]) === SELF) {
  if (process.argv[2] === '--child') await child(process.argv);
  else await main();
}
