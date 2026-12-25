// 第145回: 装備の 画面の 直し
//   写しの 品（ガチャ・ライバルの 品）を 着た 絵が もとの 品と 同じ・札の 差・先に かく 絵・人の 名前と 品の 名前・虹の ふもとの 文・monReady
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fixedWorld } from './c9a-play.js';
import { Bot } from './helpers.js';
import { ITEMS, lookBaseId, baseItemId } from '../public/js/shared/data/items.js';
import { equipKey } from '../public/js/client/render/chars.js';
import { paintHero } from '../public/js/client/render/hero.js';
import { HeroCache } from '../public/js/client/render/hero-cache.js';
import { gearGain } from '../public/js/client/ui/gear-screen.js';
import { GearIcons } from '../public/js/client/render/gear-icon.js';
import { rowIcons } from '../public/js/client/ui/rarity.js';
import { computeStats } from '../public/js/shared/stats.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { bowText } from '../public/js/shared/world/rainbow.js';
import { runSteps } from '../public/js/shared/world/scripts.js';
import { WXQ, WXQ_FOLKS } from '../public/js/shared/data/weather-quest.js';

const SLOTS = ['weapon', 'armor', 'shield', 'head'];
const ALL = Object.keys(ITEMS).filter((id) => SLOTS.includes(ITEMS[id].type));
const COPIES = ALL.filter((id) => ITEMS[id].orig);
const keyId = (id) => equipKey({ [ITEMS[id].type]: id }, 'warrior').split(',')[SLOTS.indexOf(ITEMS[id].type)];
const LOOK = { body: 0, hair: 1, hairColor: 2, skin: 0, color: 3 };
const sum = (im) => { let h = 7; const u = new Uint32Array(im.rgba.buffer); for (let i = 0; i < u.length; i++) h = (Math.imul(h, 31) + u[i]) | 0; return h; };

test('全部の 装備の id: うらの 係に わたす id は、うらの 係も 知って いて、もとの 品と 同じ 絵に なる', () => {
  assert.ok(COPIES.length > 1500, `写し ${COPIES.length}`);
  // うらの 係だけを 読んだ ところ（ガチャの データは 読まれない）で、わたした id が 分かるか・着た 絵が はだかで ないか
  const send = [...new Set(COPIES.map(keyId))].map((id) => [id, ITEMS[id].type]);
  const code = `
    const at = ${JSON.stringify(new URL('../public/js/', import.meta.url).href)};
    const { workerJob } = await import(at + 'client/render/hero-worker.js');
    const { ITEMS } = await import(at + 'shared/data/items.js');
    let s = ''; for await (const c of process.stdin) s += c;
    const { ids, send, look } = JSON.parse(s);
    const S = ['weapon', 'armor', 'shield', 'head'];
    const pic = (id, t) => { const r = workerJob({ id: 1, look, job: 'warrior', ek: S.map((x) => (x === t ? id : x === 'armor' ? 'travel_clothes' : '')).join(','), dir: 'down', act: 'walk', i: 0, res: 4 }); if (r.error) return r.error; return r.f.w + 'x' + r.f.h + ':' + Buffer.from(r.f.rgba).toString('base64'); };
    const no = Object.fromEntries(S.map((t) => [t, [pic('', t), pic('zzz', t)]]));
    console.log(JSON.stringify({ miss: ids.filter((id) => !ITEMS[id]), bare: send.filter(([id, t]) => no[t].includes(pic(id, t))).map((x) => x[0]) }));`;
  const out = JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', code], { input: JSON.stringify({ ids: [...new Set(ALL.map(keyId))], send, look: LOOK }), maxBuffer: 1 << 28 }));
  assert.deepEqual(out.miss, [], 'うらの 係が 知らない id');
  assert.deepEqual(out.bare, [], '着て いない 絵・はじめの 服に なる');
  for (const id of ALL) {
    const k = keyId(id);
    assert.equal(baseItemId(k), lookBaseId(id), id);
    if (!ITEMS[id].orig) assert.equal(k, id, '鍛えた 数・形は その まま');
    assert.equal(equipKey(equipKey({ [ITEMS[id].type]: id }, 'warrior'), 'warrior'), equipKey({ [ITEMS[id].type]: id }, 'warrior'), id);
  }
});

test('画面の がわで かく 絵（見本・すごろくの こま・乗り物）も、写しは もとの 品と 同じ', () => {
  for (const t of SLOTS) for (const id of COPIES.filter((x) => ITEMS[x].type === t).filter((_, i) => i % 25 === 0)) {
    const p = (x) => sum(paintHero(LOOK, 'warrior', { armor: 'travel_clothes', [t]: x }, 'down', 0, 4));
    assert.equal(p(id), p(ITEMS[id].orig), id);
  }
});

test('フィールドの 人: 写しを 着ても うらへ たのむ id は もとの 品', () => {
  const id = COPIES.find((x) => ITEMS[x].type === 'armor');
  const jobs = [];
  const w = { postMessage: (j) => jobs.push(j), terminate() {} };
  const H = new HeroCache({ makeWorker: () => w });
  H.sprite('me', LOOK, 'warrior', 'down', false, { armor: id }, 0);
  H.tick();
  w.onmessage({ data: { ready: true } });
  assert.ok(jobs.length);
  assert.ok(jobs.every((j) => j.ek === `,${ITEMS[id].orig},,`), jobs[0].ek);
});

test('札の 差: 武器は 攻撃・防具は 守備・アクセサリーは いちばん 大きい 強さ（字つき）・同じ 物は なし', () => {
  const c = { name: 'ソラ', job: 'warrior', jobs: { warrior: { lv: 5, b: 0 } }, level: 20, seeds: {}, equip: { weapon: 'iron_sword', armor: 'iron_armor', shield: null, head: null, acc: null } };
  const st = (o) => computeStats({ ...c, equip: { ...c.equip, ...o } });
  const g = gearGain(c, 'weapon', 'iron_sword');
  assert.deepEqual(g('silver_sword'), { d: st({ weapon: 'silver_sword' }).atk - st({}).atk, n: '' });
  assert.ok(g('silver_sword').d > 0 && g('wood_sword').d < 0);
  assert.equal(g('iron_sword'), null);
  assert.equal(gearGain(c, 'armor', 'iron_armor')('silver_sword' && 'travel_clothes').d, st({ armor: 'travel_clothes' }).dfn - st({}).dfn);
  const acc = Object.keys(ITEMS).find((x) => ITEMS[x].type === 'acc' && ITEMS[x].bonus?.agi && Object.keys(ITEMS[x].bonus).length === 1);
  assert.equal(gearGain(c, 'acc', null)(acc).n, '速');
});

test('着けて いる 物の 絵を 先に たのむ: 見えて いる 物の あとで・1回だけ・写しは もとの 品', () => {
  const jobs = [];
  const w = { postMessage: (j) => jobs.push(j.id), terminate() {} };
  const G = new GearIcons({ makeWorker: () => w, url: () => 'blob:1', free() {} });
  const copy = COPIES[0];
  G.want.set('katana', 1);
  G.warm(['iron_sword', copy, 'iron_sword', 'herb', null, 'zzz'].filter(Boolean));
  assert.deepEqual([...G.want.keys()], [ITEMS[copy].orig, 'iron_sword', 'katana']); // うしろほど 先
  G.tick();
  w.onmessage({ data: { ready: true } });
  assert.deepEqual(jobs, ['katana', 'iron_sword']);
  G.warm(['iron_sword', 'katana']);
  assert.equal(G.want.size, 1);
  clearTimeout(G.timer); clearTimeout(G.rest);
});

test('一覧の 左を そろえる: 装備が まざる 時だけ 道具にも すきま', () => {
  assert.equal(rowIcons(['herb', 'antidote'])('herb'), null);
  const f = rowIcons(['herb', 'iron_sword']);
  assert.equal(typeof f('herb'), 'function');
  assert.equal(typeof f('iron_sword'), 'function');
});

// 品の 名前が 人の 名前の 中に あると、会話で ★や 色が 付く（例「かさ屋のチコ」と アクセサリー「チコ」）。
// 下は 物・場所・ふつうの 言葉で 品の 名前を ふくむ もの（人の 名前では ない）
const THINGS = ['守り星の石', '星の花', '守り星の石のかげ', '星の船の乗り場', '風の守り星', '炎の守り星', '村の守り刀', '水の守り星', '白いハト', '操り人形ピエロット', '月の鏡', '王家の黄金の剣', '船のかじ',
  '古代の鉄木', 'ダイゴのコンパス', '古い手紙', '星の木のなえ', '星のしずく', 'いかだ乗り場', 'おもちゃのいかだ', 'いかだ番のおじさんザブン', 'ひっくり返ったいかだ', 'いかだ乗りのむすめナミ', 'いかだ番のおばさんタプン',
  '黄色い光の玉', '白い光の玉', '星のかけら屋（防具）', '星のかけら屋（道具）', '星の木の実', '雲のわた', 'レバーの取っ手をかじるネズミ', 'ペンライトをふるファン', '朝日のかけら', '雨量計を持ったかざみガラス', '金のくつ', '金の卵の大ガチョウ',
  '光るこけ石', '船長のぼうし']; // こけの 光る 石（第3部の 寄り道）・鉄の森で 拾う 船長の ぼうし（第5部 第3章）。どちらも 物
test('人の 名前が、装備・道具の どの 名前とも 重ならない', () => {
  const items = [...new Set(Object.values(ITEMS).filter((x) => !x.base && x.name).map((x) => x.name))];
  const names = new Set([WXQ.who, ...WXQ_FOLKS.map((p) => p.name)]);
  for (const m of Object.values(MAPS)) for (const n of m.npcs || []) if (n.name) names.add(n.name);
  assert.ok(names.size > 1000);
  const bad = [...names].filter((n) => !THINGS.includes(n)).flatMap((n) => items.filter((x) => n.includes(x)).map((x) => `${n} ← ${x}`));
  assert.deepEqual(bad, []);
});

test('虹の ふもとの 文: 1つ・同じ 物 2つ・ちがう 物 2つ', () => {
  const [a, b] = ['beast_fang', 'shell'].map((k) => (ITEMS[k] ? k : null)).concat(['herb', 'antidote']).filter(Boolean);
  assert.equal(bowText(a), `${ITEMS[a].name}を拾った！`);
  assert.equal(bowText(a, a), `${ITEMS[a].name}を2つ拾った！`);
  assert.equal(bowText(a, b), `${ITEMS[a].name}と、${ITEMS[b].name}を拾った！`);
});

test('monReady は 画面へ とどく（知らない 手順の 記録が 出ない）', async () => {
  const world = fixedWorld(5), sent = [], warn = console.warn, logs = [];
  const bot = new Bot(world, 'レン');
  await bot.login();
  await bot.createAndPlay('warrior');
  await bot.settle();
  console.warn = (...x) => logs.push(x.join(' '));
  try {
    const on = bot.conn.send;
    bot.conn.send = (m) => { sent.push(JSON.parse(JSON.stringify(m))); return on(m); };
    runSteps(world, bot.s, [['monReady', 'pururin', 800], ['say', null, 'やあ']]);
    for (let i = 0; i < 20; i++) { world.tick(0.05); await new Promise((r) => setImmediate(r)); }
  } finally { console.warn = warn; }
  assert.deepEqual(logs, []);
  assert.ok(sent.some((m) => m.t === 'script' && m.steps.some((s) => s[0] === 'monReady' && s[1] === 'pururin')));
});
