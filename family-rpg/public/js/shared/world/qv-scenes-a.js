// 第142回 Q: サブクエストの 場面 b1〜b6（洞窟と 森。しくみは qv-scenes.js・表は data/quests-b.js・設計は docs/plan-r142-quests.md）
import { MAPS, effectiveTile } from '../maps/index.js';
import { TILE_INFO } from '../tiles.js';
import { S, N } from '../data/fq-common.js';
import { QB_BY_ID } from '../data/quests-b.js';
import { addScenes, pick } from './qv-scenes.js';

const who = (id) => QB_BY_ID[id].who;
const at = (x, y) => ({ x: x + 0.5, y: y + 0.5 });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shuffle = (rng, a) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = rng.int(0, i); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const nameOf = (s) => s.char.name;

// ═════════════ b1 しゃべる宝箱（なげきの洞窟）═════════════
//   西・北・東の 部屋に、キノコ・コウモリ・ろうそくが いくつか ある（数は その つど かわる）。3つの 箱が 数の 事を 1つずつ 言う。
//   本当の 事を 言って いるのは 1つだけ（それが 本物）。まちがえると かまれて、数も 本物も 入れかわる
export const B1_ROOMS = [
  { key: 'mush', word: '西の部屋のキノコ', unit: '本', s: 'mon:fq_mushroom', spots: [[5, 13], [8, 13], [4, 17], [7, 16], [9, 18], [5, 20]] },
  { key: 'bat', word: '北の部屋の、ねているコウモリ', unit: 'ひき', s: 'mon:ice_bat', z: 0.9, spots: [[12, 3], [15, 5], [18, 3], [21, 5], [24, 3], [13, 5]] },
  { key: 'candle', word: '東の部屋のろうそく', unit: '本', s: 'mon:jq_candle', spots: [[41, 14], [42, 15], [40, 18], [43, 20], [39, 21], [42, 12]] },
];
const B1_BOX = [
  { ...at(20, 14), s: 'mon:hitokui_box', n: '左の宝箱', call: 'へっ、おれが本物に決まってらあ！', bite: 'がぶーっ！　はっはっは、ひっかかったな！' },
  { ...at(23, 14), s: 'mon:mimic', n: '真ん中の宝箱', call: 'ほほほ。本物は、わたくしですわ。', bite: 'おほほほ、かじらせていただきますわ！' },
  { ...at(26, 14), s: 'mon:hitokui_box', n: '右の宝箱', call: 'ぼ、ぼく…本物…だと、思う…。', bite: 'ご、ごめんなさーい！　がぶっ！' },
];
export function b1Deal(rng) {
  const n = B1_ROOMS.map(() => rng.int(2, 5));
  const real = rng.int(0, 2);
  const order = shuffle(rng, [0, 1, 2]); // 箱 i は order[i] の 部屋の 事を 言う
  const say = order.map((r, i) => {
    let v = n[r];
    if (i !== real) while (v === n[r]) v = clamp(n[r] + rng.pick([-2, -1, 1, 2]), 1, 6);
    return { r, v };
  });
  return { n, real, say };
}
const b1Line = (c) => `${B1_ROOMS[c.r].word}は、${c.v}${B1_ROOMS[c.r].unit}だ`;
const b1 = {
  init(g, k) { g.st = { ...b1Deal(k.rng), tries: 0, t: 0 }; g.live = true; }, // 箱が うるさくて、魔物は 出て こない
  objs(g) {
    const st = g.st, out = B1_BOX.map((b, i) => ({ id: `box${i}`, s: b.s, x: b.x + (st.shake === i ? Math.sin(g.t / 40) * 0.06 : 0), y: b.y }));
    B1_ROOMS.forEach((r, ri) => { for (let i = 0; i < st.n[ri]; i++) { const [x, y] = r.spots[i]; out.push({ id: `${r.key}${i}`, s: r.s, ...at(x, y), z: r.z || 0 }); } });
    return out;
  },
  hud: () => ({}),
  use(g, s, p, k) {
    const st = g.st;
    const i = B1_BOX.findIndex((b) => pick([b], s, p, 1.15));
    if (i < 0) {
      for (const [ri, r] of B1_ROOMS.entries()) {
        const o = pick(r.spots.slice(0, st.n[ri]).map(([x, y]) => at(x, y)), s, p, 0.95);
        if (o) return k.run(N([`キノコだ。\n…名札がある。「おれは、しゃべらないキノコ」`, 'コウモリが、逆さまでねている。\n「…あと、五分…」', 'ろうそくだ。だれかが、ともして行ったみたい。'][ri]), s);
      }
      return false;
    }
    const b = B1_BOX[i], c = st.say[i];
    // 近道: 物質の 種族の 魔物が いると、偽物の 1つが 冷や汗を かく
    const sweat = k.race('material') && i !== st.real && i === [0, 1, 2].find((j) => j !== st.real);
    return k.run([
      ...S(b.n, b.call, `証拠を言うぜ。\n「${b1Line(c)}」`.replace('ぜ', i === 0 ? 'ぜ' : i === 1 ? 'わ' : 'ね')),
      ...(sweat ? N('（仲間の魔物が、じーっと見ると、\n宝箱は、だらだらと冷や汗をかいた）') : []),
      ['choice', `${b.n}を、開ける？`, ['開ける', 'まだ（見に行く）'], [[['call', () => b1Open(g, k, i)]], []]],
    ], s);
  },
};
function b1Open(g, k, i) {
  const st = g.st, b = B1_BOX[i];
  if (g.over) return;
  if (i !== st.real) {
    st.tries++;
    const told = st.say[i];
    const next = b1Deal(k.rng);
    g.later = [
      ['sfx', 'encounter'], ['shake'],
      ...S(b.n, b.bite),
      ['battle', k.avgLv() >= 50 ? 'qv_b1_box2' : 'qv_b1_box'],
      ...N(`（${B1_ROOMS[told.r].word}は、本当は${st.n[told.r]}${B1_ROOMS[told.r].unit}だった…）`),
      ...S('宝箱たち', 'わー！　ばれたー！　入れ替われー！'),
      ['sfx', 'run'], ['call', () => { Object.assign(st, next); }],
      ...N('ドタバタ、ガタガタ…！\n箱も、部屋の物も、入れ替わった！', '（もう一度、部屋を見に行こう）'),
    ];
    return;
  }
  k.finish([
    ['sfx', 'chest'], ['flash'],
    ...N('ふたが、すーっと開いた！\n中は、本物の宝物だ！'),
    ...S(b.n, 'えへへ。ずっと、だれかに、\n開けてもらいたかったんだ。'),
    ...S('偽物の宝箱たち', 'う、うう…。おれたちだって…\n一度くらい、「わあ、宝だ！」って言われたかった…。'),
    ['choice', '何て言う？', ['「わあ、宝だ！」', '「おどろいた顔が、宝だね」', '「お店でも、開いたら？」'], [
      S('偽物の宝箱たち', 'い、言われた…！\nうわーん！　うれしいよー！'),
      S('偽物の宝箱たち', 'おまえ…いいやつだな！\n今度、かむ時は、優しくかむよ！'),
      S('偽物の宝箱たち', '店…？　宝箱が、宝箱を売る店！\nそれだー！！'),
    ]],
    ...S(who('b1'), 'す、すごいや！\nぼくにも、うその見破り方、教えて！', '…「自分の足で、見に行く」？\nこわいけど、やってみる！'),
  ]);
}
b1.tick = (g, dt, k) => {
  const st = g.st;
  st.t += dt;
  if (g.later && k.all(g.later)) g.later = null;
  if (st.t > 2600) { st.t = 0; st.shake = k.rng.int(0, 2); const b = B1_BOX[st.shake]; if (k.near(b.x, b.y, 7)) k.pop(b.x, b.y, k.rng.pick(['本物だよ！', 'こっち！', '開けて〜', 'うそつきは、そっち！']), 1300); }
};

// ═════════════ b2 きのこ合唱団（ささやきの森の入口）═════════════
//   森の 4人を 見つける → 切り株に 低い 順に 並べる。高い 声ほど 高く はねる。ならびは はじめに 決めて セーブに のこす
export const B2_NOTES = [262, 349, 440, 587];
export const B2_HOME = [[98, 60], [103, 52], [117, 52], [122, 60]];
export const B2_STUMP = [[107, 58], [109, 58], [111, 58], [113, 58]].map(([x, y]) => at(x, y));
const B2_KIDS = [
  { n: '団員ボソ', s: 'mon:c9b_kinoko', find: 'ど、どこ、ここ…。\nコケを見てたら、みんな、いなくて…。', go: '…本番？　そうだった！\n転がって行くね。ボボボ…。' },
  { n: '団員ノンノ', s: 'mon:genkotsu_kinoko', find: 'まい子じゃないもん！\nみんなが、わたしから、まい子なの！', go: '本番は、行くもん！\n一番に、着くもん！' },
  { n: '団員プリン', s: 'mon:c9a_star_kinoko', find: 'リスさんに、「おいしそう」って言われて、\nかくれてたの…。', go: '切り株ね。…リスさんがいない道で、\n行くね。そーっと…。' },
  { n: '団員ピカリ', s: 'mon:c13a_mush', find: 'しーっ。今、チョウチョと、\nにらめっこしてるとこ。…負けた。', go: 'えっ、もう本番！？\nチョウチョ、また今度ね！' },
];
const PERMS = [];
for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) for (let c = 0; c < 4; c++) for (let d = 0; d < 4; d++) if (new Set([a, b, c, d]).size === 4) PERMS.push([a, b, c, d]);
const b2 = {
  area: [95, 49, 30, 15],
  init(g, k) {
    // pitch[i] … 団員 i の 高さ（0 いちばん 低い）。はじめから ならんで いる 形に ならない ように、来た 順と ちがう 物
    let p = Number(k.get('p')) || 0;
    if (!p) { do p = k.rng.int(2, PERMS.length); while (PERMS[p - 1].join() === '0,1,2,3'); k.put_('p', p); }
    const bits = k.bits();
    g.st = { pitch: PERMS[p - 1] || PERMS[5], slot: [null, null, null, null], hold: new Map(), hop: {}, show: null };
    g.live = true;
    [0, 1, 2, 3].filter((i) => bits & (1 << i)).forEach((i, n) => { g.st.slot[n] = i; });
  },
  sing(g, k, i, p) {
    const h = g.st.pitch[i];
    k.tone(B2_NOTES[h], 0.55);
    g.st.hop[i] = { t: 0, h: 0.5 + h * 0.55 };
    k.pop(p.x, p.y, ['ボ〜♪', 'ノ〜ン♪', 'プリ〜ン♪', 'ピカ〜ン♪'][i], 800);
  },
  posOf(g, i) {
    const n = g.st.slot.indexOf(i);
    return n >= 0 ? B2_STUMP[n] : at(...B2_HOME[i]);
  },
  tick(g, dt, k) {
    const st = g.st;
    for (const [i, h] of Object.entries(st.hop)) { h.t += dt; if (h.t > 620) delete st.hop[i]; }
    for (const [sid] of st.hold) if (!g.people.some((s) => s.id === sid)) st.hold.delete(sid);
    if (!st.show) return;
    // 本番: 左から 1人ずつ 歌う → 低い 順なら 大せいこう
    const sh = st.show;
    sh.t += dt;
    if (sh.i < 4 && sh.t > sh.i * 720 + 500) { b2.sing(g, k, st.slot[sh.i], B2_STUMP[sh.i]); sh.i++; return; }
    if (sh.i < 4 || sh.t < 4 * 720 + 500) return;
    st.show = null;
    const p = st.slot.map((i) => st.pitch[i]);
    const bad = p.findIndex((v, i) => i > 0 && v < p[i - 1]);
    if (bad < 0) return void b2Win(g, k);
    k.sfx('debuff');
    const pro = k.line('idol', 'performer');
    k.all([
      ...S(who('b2'), 'うっ…！　どこかで、声が、がくんと下がった！', '観客のリスが、一ぴき、帰ったぞ…。'),
      ...(pro ? S(pro.name, `${bad}番目と${bad + 1}番目の間で、下がったみたい。`) : N('（高くはねる子ほど、右に立たせよう）')),
    ]);
  },
  objs(g) {
    const st = g.st, out = [];
    const held = new Map([...st.hold].map(([sid, i]) => [i, sid]));
    B2_KIDS.forEach((c, i) => {
      const p = b2.posOf(g, i), h = st.hop[i];
      out.push({ id: `kid${i}`, s: c.s, x: p.x, y: p.y, z: held.has(i) ? 1.35 : h ? Math.sin(Math.min(1, h.t / 600) * Math.PI) * h.h : 0, on: held.get(i) });
    });
    B2_STUMP.forEach((p, i) => { if (st.slot[i] === null) out.push({ id: `st${i}`, s: 'mon:jq_stand', x: p.x, y: p.y }); });
    return out;
  },
  hud(g) {
    const n = g.st.slot.filter((v) => v !== null).length;
    if (g.st.show) return { t: 'きのこ合唱団　本番！', n: '', s: '…し〜ん。始まるぞ。' };
    if (g.people.some((s) => B2_STUMP.some((p) => dist(p, s) < 3)) && n === 4) return { t: '左から、低い声の順に', s: g.st.hold.size ? '入れ替えたい子の前で、調べよう' : '子の前で調べると、歌って、頭に乗るよ' };
    return n < 4 ? { t: 'まい子の団員', n: `${n}/4` } : {};
  },
  use(g, s, p, k) {
    const st = g.st;
    if (st.show) return true;
    const kids = B2_KIDS.map((c, i) => ({ i, ...b2.posOf(g, i) })).filter((o) => ![...st.hold.values()].includes(o.i));
    const o = pick(kids, s, p, 1.1);
    const slot = o ? st.slot.indexOf(o.i) : B2_STUMP.findIndex((q) => pick([q], s, p, 1.1));
    // まい子を 見つけた
    if (o && slot < 0) {
      if (st.busy) return true;
      const c = B2_KIDS[o.i];
      b2.sing(g, k, o.i, o);
      return k.run([...S(c.n, c.find, c.go), ['sfx', 'run'], ['call', () => {
        if (st.slot.includes(o.i)) return;
        st.slot[st.slot.indexOf(null)] = o.i;
        k.addBit(1 << o.i);
        const n = st.slot.filter((v) => v !== null).length;
        k.say(n < 4 ? `${c.n}が、切り株へ走っていった！（${n}/4）` : '4人そろった！　切り株へ行こう', 3200);
      }]], s);
    }
    if (slot < 0) return false;
    if (st.slot.some((v) => v === null)) { if (o) { b2.sing(g, k, o.i, o); return true; } return false; }
    const hold = st.hold.get(s.id);
    if (hold === undefined) { if (!o) return false; b2.sing(g, k, o.i, o); st.hold.set(s.id, o.i); return true; }
    // 入れかえる（同じ 子の 切り株なら おろす）
    const from = st.slot.indexOf(hold);
    if (slot === from) { st.hold.delete(s.id); b2.sing(g, k, hold, B2_STUMP[slot]); return true; }
    if ([...st.hold].some(([sid, i]) => sid !== s.id && i === st.slot[slot])) return true; // 家族が 持って いる
    [st.slot[from], st.slot[slot]] = [st.slot[slot], st.slot[from]];
    st.hold.delete(s.id);
    k.sfx('step');
    b2.sing(g, k, hold, B2_STUMP[slot]);
    return true;
  },
  cmd(g, c) {
    if (c !== 'start' || g.st.slot.includes(null) || g.st.show) return;
    g.st.hold.clear();
    g.st.show = { t: 0, i: 0 };
  },
};
function b2Win(g, k) {
  const seats = B2_STUMP, act = (i) => `qs_k${i}`;
  k.finish([
    ['bgm', 'festival'], ['look', 110.5, 57.5],
    ...g.st.slot.map((i, n) => ['actor', act(n), { sprite: B2_KIDS[i].s, x: seats[n].x, y: seats[n].y }]),
    ...[0, 1, 2].flatMap(() => [0, 1, 2, 3].map((n) => ['move', act(n), [[seats[n].x, seats[n].y, 0.5 + n * 0.3], [seats[n].x, seats[n].y, 0]], { speed: 6, keepDir: true, nowait: n < 3 }])),
    ...N('ボ〜、ノ〜ン、プリ〜ン、ピカ〜ン♪\n低い声から高い声へ、歌が、階段みたいに上っていく！', '森じゅうの葉っぱが、パチパチと手をたたいた！'),
    ...S('観客のリス', '（どんぐりを、三つ投げた。大満足らしい）'),
    ...S(who('b2'), 'うおおーん！　大成功だー！', '礼に、わしの車をやろう。\n…わしは、道をまちがえるから、\n歩いたほうが早いのだ。'),
    ...[0, 1, 2, 3].map((n) => ['remove', act(n)]), ['look'], ['bgm', 'resume'],
    ['call', (run) => { delete run.owner.char.quests?.qb2p; }],
  ]);
}

// ═════════════ b3 冷めるな！竜の卵（炎の山）═════════════
//   かかえて 歩くと 冷める・溶岩の 上で 温まる。熱すぎると はねて 落ちる・冷めきると 火ばちに もどる。3つ とも 奥の 巣へ
export const B3_BASE = [at(15, 25), at(16, 25), at(17, 24)];
export const B3_NEST = at(23, 3);
const B3_START = 0.5;
// 1びょうに 温まる・冷める（溶岩の 川は 12マス ある ので、熱い まま 入ると わたりきれない。すずしい 所で 冷ましてから わたる）。竜の 仲間が いると どちらも ゆっくり
export const B3_HEAT = 0.26, B3_COOL = 0.12;
export const b3Hot = (g, s, k) => !!TILE_INFO[effectiveTile(MAPS[g.map], Math.floor(s.x), Math.floor(s.y), k.world.hasFlagFn(s))]?.hurt;
const EGG_SAY = { cold: ['さ、さむい…', 'ねむく、なってきた…', 'おふとん…'], hot: ['あちちち！', 'ゆでたまごに、なる！', 'あついー！'], ok: ['ほかほか〜', 'まだー？', 'ゆれるー', 'ごはん、ある？', 'ぴ？'] };
const b3 = {
  init(g, k) {
    const b = k.bits();
    g.st = { e: B3_BASE.map((p, i) => ({ ...p, t: B3_START, on: null, done: !!(b & (1 << i)), lock: 0, sayT: 0 })) };
    g.live = true;
  },
  tick(g, dt, k) {
    const sec = dt / 1000;
    const dragon = k.race('dragon');
    for (const [i, e] of g.st.e.entries()) {
      if (e.done) continue;
      e.lock = Math.max(0, e.lock - dt);
      e.sayT -= dt;
      const s = e.on && k.parts.find((q) => q.id === e.on);
      if (e.on && !g.people.some((q) => q.id === e.on)) { e.on = null; e.lock = 600; } // 持って いた 人が いなく なった: その 場に
      if (!s) {
        if (e.on) continue; // 文を 読んで いる 間は 冷めない
        if (e.base !== false && dist(e, B3_BASE[i]) < 0.1) { e.t = B3_START; continue; }
        e.t -= 0.05 * sec;
      } else {
        e.x = s.x; e.y = s.y;
        e.t += (b3Hot(g, s, k) ? B3_HEAT : -B3_COOL) * (dragon ? 0.6 : 1) * sec;
        // 家族に さわると 受け渡し
        if (!e.lock) {
          const to = k.parts.find((q) => q !== s && dist(q, s) < 0.75 && !g.st.e.some((o) => o.on === q.id));
          if (to) { e.on = to.id; e.lock = 2500; k.sfx('item'); k.pop(to.x, to.y, `${nameOf(to)}、たのんだ！`); }
        }
        if (dist(s, B3_NEST) < 1.6) { b3Put(g, k, i); continue; }
      }
      if (e.sayT <= 0 && (s || e.t < 0.3)) { e.sayT = 1700 + k.rng.int(0, 900); k.pop(e.x, e.y - 0.8, k.rng.pick(EGG_SAY[e.t < 0.28 ? 'cold' : e.t > 0.82 ? 'hot' : 'ok']), 1100); }
      if (e.t >= 1 && s) {
        e.on = null; e.t = 0.7; e.lock = 900;
        k.sfx('fire'); k.pop(e.x, e.y, 'あちちちっ！！', 1300);
        k.say('卵が、熱くてはねた！　もう一度、かかえよう');
      }
      if (e.t <= 0) {
        e.on = null; Object.assign(e, B3_BASE[i], { t: B3_START, lock: 600 });
        k.sfx('sleep'); k.say('卵が冷えて、ねむってしまった…。\nホムラが、火ばちに連れて帰った', 3400);
      }
    }
  },
  objs(g) {
    const out = [{ id: 'nest', s: 'mon:jq_nest', x: B3_NEST.x, y: B3_NEST.y + 0.2 }, { id: 'fire0', s: 'mon:fq_lit_fire', x: 14.4, y: 24.4 }];
    if (g.st.born) return out; // 生まれた あと
    g.st.e.forEach((e, i) => {
      const s = `mon:qv_egg${i}_${e.t < 0.28 ? 0 : e.t > 0.82 ? 2 : 1}`;
      if (e.done) out.push({ id: `egg${i}`, s: `mon:qv_egg${i}_1`, x: B3_NEST.x - 0.7 + i * 0.7, y: B3_NEST.y + 0.25, z: 0.25 });
      else out.push({ id: `egg${i}`, s, x: e.x, y: e.y, z: e.on ? 1.35 : 0, on: e.on });
    });
    return out;
  },
  perHud: true,
  hud(g, k, s) {
    const n = g.st.e.filter((e) => e.done).length;
    const e = g.st.e.find((o) => o.on === s?.id);
    if (e) return { t: '卵の温かさ', n: `巣 ${n}/3`, g: e.t, c: e.t < 0.28 ? '#6ab8ff' : e.t > 0.82 ? '#ff5a3a' : '#ffc04a', b: [0.28, 0.82], s: e.t < 0.28 ? '冷めそう！　溶岩の上へ！' : e.t > 0.82 ? '熱すぎる！　すずしい所で、冷まそう！' : '奥の巣へ、ほかほかのまま！' };
    return { t: '竜の卵', n: `巣 ${n}/3`, s: '卵を調べて、かかえよう' };
  },
  use(g, s, p, k) {
    if (g.st.e.some((e) => e.on === s.id)) return true;
    const e = pick(g.st.e.filter((o) => !o.done && !o.on && !o.lock), s, p, 1.1);
    if (!e) return false;
    e.on = s.id; e.lock = 1500;
    k.sfx('item'); k.pop(s.x, s.y, 'よいしょ！');
    return true;
  },
};
function b3Put(g, k, i) {
  const e = g.st.e[i];
  e.on = null; e.done = true;
  k.addBit(1 << i);
  k.sfx('heal');
  k.healHp(); // 溶岩の やけどは、巣の ぬくもりで なおる
  const n = g.st.e.filter((o) => o.done).length;
  if (n < 3) { k.say(`巣に、もどした！　あと${3 - n}つ\n（巣のぬくもりで、HPがもどった！）`, 3400); return; }
  const d = [0, 1, 2].map((q) => ({ x: B3_NEST.x - 1 + q, y: B3_NEST.y + 0.4 + (q === 1 ? -0.4 : 0) }));
  k.finish([
    ['look', B3_NEST.x, B3_NEST.y], ['shake'],
    ['heal'],
    ...N('3つの卵が、ぐらぐら、ゆれはじめた…！'),
    ['sfx', 'smash'], ['flash'], ['call', () => { g.st.born = true; }],
    ...d.map((p, q) => ['actor', `qs_d${q}`, { sprite: 'mon:chibi_dragon', x: p.x, y: p.y }]),
    ...d.map((p, q) => ['move', `qs_d${q}`, [[p.x, p.y, 0.7], [p.x, p.y, 0]], { speed: 4, keepDir: true, nowait: q < 2 }]),
    ...N('ぱかっ！　竜の赤ちゃんが、3びき生まれた！'),
    ...S('竜の赤ちゃんたち', '…ママ？', 'ママ！　ママ！　ママ！'),
    ['choice', '赤ちゃんたちが、こっちを見ている…', ['「ママだよ」', '「ママじゃないよ」', '「ごはんにする？」'], [
      S('竜の赤ちゃんたち', 'ママ〜！　（ぎゅうぎゅう。熱い。とても熱い）'),
      S('竜の赤ちゃんたち', '…………ママ！　（聞いていない）'),
      S('竜の赤ちゃんたち', 'ごはん！！　ママ！！　ごはんママ！！'),
    ]],
    ...S(who('b3'), 'はっはっは！　すっかり、なつかれたな！', '礼に、これをやる。温めれば、何か生まれる。\n…冷やすなよ？'),
    ...d.map((_, q) => ['remove', `qs_d${q}`]), ['look'],
  ]);
}

// ═════════════ b4 幽霊と、だるまさんがころんだ（嵐の塔）═════════════
//   ヒュウが 後ろを 向いて 数える 間に 近づく。ふり向いた 時に 動いて いたら 最初の 線へ。さわれば 勝ち（3回）
// 線から 見える 近さに（線の 所で、ふり向くのが 画面に 入る）
export const B4_GHOST = [at(14, 13), at(18, 16), at(3, 14)];
export const B4_LINE = [[10, 18], [11, 18], [9, 19], [12, 19], [10, 19], [11, 19]];
const B4_WORD = ['だ', 'る', 'ま', 'さ', 'ん', 'が'];
const b4 = {
  init(g) { g.st = { on: false, win: 0, ph: 'idle', t: 0, pass: false }; },
  hide: (g) => (g.st.on ? [QB_BY_ID.b4.npc, 'qv_b4_g1', 'qv_b4_g2'] : []),
  cmd(g, c, run, k) {
    if (c !== 'start') return;
    g.st = { on: true, win: 0, ph: 'line', t: 0, pass: !!k.nowLine('ninja') };
    g.live = true;
  },
  line(g, k, list = k.parts) { list.forEach((s) => { const [x, y] = B4_LINE[g.people.indexOf(s) % B4_LINE.length]; k.put(s, x + 0.5, y + 0.5); }); },
  turn(g, k) {
    // 数える 速さ（だんだん ばらばらに）。steps … 1文字ずつの 時間
    const w = g.st.win;
    const base = k.rng.pick(w === 0 ? [330, 420] : w === 1 ? [200, 330, 470] : [130, 260, 420, 520]);
    const seq = B4_WORD.map(() => base * (0.85 + k.rng.next() * 0.3));
    if (w > 0 && k.rng.chance(0.45)) seq[k.rng.int(2, 5)] += 900; // 止まる フリ
    Object.assign(g.st, { ph: 'count', t: 0, seq, n: 0, at: null });
  },
  tick(g, dt, k) {
    const st = g.st;
    if (!st.on) {
      if (g.os.qvAgain === g.id && !st.asked) { st.asked = true; b4.cmd(g, 'start', null, k); }
      return;
    }
    st.t += dt;
    const gh = B4_GHOST[st.win % 3];
    if (st.ph === 'line') {
      b4.line(g, k);
      st.ph = 'ready'; st.t = 0;
      k.say(st.win === 0 ? 'ヒュウにさわれたら、勝ち！\n「ころんだ」で、ぴたっと止まって！' : `${st.win + 1}回戦！　今度は、こっちだよー！`, 2600);
      return;
    }
    if (st.ph === 'ready') { if (st.t > 2600) b4.turn(g, k); return; }
    if (st.ph === 'count') {
      let sum = 0, n = 0;
      for (const v of st.seq) { sum += v; if (st.t >= sum) n++; }
      if (n > st.n) { st.n = n; k.tone(520 + n * 25, 0.09); }
      const hit = k.near(gh.x, gh.y, 1.35);
      if (hit) return void b4Hit(g, k, hit);
      if (st.t >= sum + 60) { st.ph = 'look'; st.t = 0; st.at = null; k.sfx('encounter'); }
      return;
    }
    if (st.ph === 'look') {
      // ふり向いて すぐは 見のがす（通信の おくれ・足の とまる まで）
      if (st.t > 420 && !st.at) st.at = new Map(k.parts.map((s) => [s.id, [s.x, s.y]]));
      if (st.at) {
        for (const s of k.parts) {
          const p = st.at.get(s.id);
          if (!p) { st.at.set(s.id, [s.x, s.y]); continue; }
          if (Math.hypot(s.x - p[0], s.y - p[1]) < 0.22) continue;
          st.at.set(s.id, [s.x, s.y]);
          if (st.pass) { st.pass = false; k.pop(gh.x, gh.y, '…あれ？　足音が、しない…？', 1500); continue; }
          k.pop(gh.x, gh.y, k.rng.pick([`あっ、${nameOf(s)}、動いた！`, `${nameOf(s)}、アウトー！`, `見えたよ、${nameOf(s)}！`]), 1500);
          k.sfx('buzz');
          b4.line(g, k, [s]);
          st.at.delete(s.id);
        }
      }
      if (st.t > 1900) b4.turn(g, k);
    }
  },
  objs(g) {
    const st = g.st;
    if (!st.on) return [];
    const p = B4_GHOST[Math.min(2, st.win)];
    const out = [{ id: 'hyu', s: 'mon:lantern_ghost', x: p.x, y: p.y, z: 0.25, k: st.ph === 'look' ? 1.25 : 1, d: st.ph === 'look' ? 'down' : 'right' }];
    if (st.ph !== 'look' && st.win < 3) out.push({ id: 'wall', s: 'mon:jq_smoke', x: p.x, y: p.y + 0.12, z: 0.35 }); // 顔を かくして いる
    return out;
  },
  hud(g) {
    const st = g.st;
    if (!st.on) return {};
    return { t: 'だるまさんがころんだ', n: `${st.win}/3`, s: st.ph === 'count' ? (st.n ? `${B4_WORD.slice(0, st.n).join('・')}…` : '…') : st.ph === 'look' ? 'ころんだ！！' : 'よーい…', c: '#fff' };
  },
};
function b4Hit(g, k, s) {
  const st = g.st;
  st.win++;
  k.sfx('sparkle');
  k.pop(B4_GHOST[(st.win - 1) % 3].x, B4_GHOST[(st.win - 1) % 3].y, k.rng.pick(['わっ！　さわられた！', 'ひゃあ！　くすぐったい！', 'えへへ、つかまった！']), 1600);
  if (st.win < 3) { k.say(`${nameOf(s)}が、タッチ！`, 1800); st.ph = 'line'; return; }
  k.finish([
    ...S(who('b4'), 'まけたー！　あはは、あはははは！', '…あれ？　目から、水が出てる。\n幽霊なのに。', 'ずっと、数えるだけだったんだ。\n「だるまさんがころんだ」って、一人で。', '振り向いたら、だれかいるって…\nこんなに、うれしいんだね。'),
    ['sfx', 'dark'],
    ...S('かべの中の声', '…ねえ。…わたしも、入れて？', '…おれも、いい？　三百年、見てたんだけど。'),
    ...S(who('b4'), 'えっ！？　いっぱい、いたの！？\nうん！　もちろん！'),
    ...N('ヒュウに、友達ができた！'),
  ]);
}

// ═════════════ b5 石の王の、つぼの目くらまし（砂の古城）═════════════
//   金貨の つぼを 目で 追う。勝つたびに 宝が 増えて 速く なる（5だん）。続けるか やめるかは 自分で 選ぶ
export const B5_LV = [
  { jars: 3, swaps: 4, ms: 760 }, { jars: 3, swaps: 6, ms: 600 }, { jars: 3, swaps: 8, ms: 480 }, { jars: 4, swaps: 9, ms: 430 }, { jars: 4, swaps: 12, ms: 340 },
];
export const B5_PRIZE = [{ gold: 1000 }, { item: ['star_shard', 2] }, { gold: 2000 }, { item: ['qv_job_seed', 1] }, { item: ['star_shard', 5] }];
const B5_PNAME = ['1000ゴールド', '星のかけら×2', '2000ゴールド', '職業の種', '星のかけら×5'];
const B5_Y = 18.4;
export const b5X = (n, i) => 15.5 + (i - (n - 1) / 2) * 2.2;
const b5 = {
  init(g) { g.st = { ph: 'idle', lv: 0, won: 0 }; },
  cmd(g, c, run, k) {
    if (c !== 'start' || g.st.ph !== 'idle') return;
    g.st.won = 0;
    b5.deal(g, k, 0);
  },
  deal(g, k, lv) {
    const L = B5_LV[lv];
    const slow = k.line('ballplayer', 'samurai') ? 1.3 : 1;
    // jar j は 所 pos[j]。coin … 金貨の 入った jar
    Object.assign(g.st, { ph: 'show', t: 0, lv, pos: Array.from({ length: L.jars }, (_, i) => i), coin: k.rng.int(0, L.jars - 1), left: L.swaps, ms: L.ms * slow, sw: null, open: null });
    g.live = true;
    k.say(['よーく見ておれ。金貨は、ここじゃ。', '少し、速いぞ。', 'まだまだ、いくぞ。', 'つぼが、増えたぞ。', 'これが、わしの本気じゃ！'][lv], 2200);
  },
  tick(g, dt, k) {
    const st = g.st;
    if (st.ph === 'idle') { if (g.os.qvAgain === g.id && !st.asked) { st.asked = true; b5.cmd(g, 'start', null, k); } return; }
    st.t += dt;
    if (st.ph === 'show' && st.t > 2000) { st.ph = 'mix'; st.t = 0; k.sfx('hammer'); }
    if (st.ph === 'mix') {
      if (!st.sw) {
        if (!st.left) { st.ph = 'pick'; st.t = 0; k.sfx('select'); k.say('さあ、どれじゃ？　つぼの前で、調べるのじゃ', 4000); return; }
        const n = st.pos.length, a = k.rng.int(0, n - 1);
        let b; do b = k.rng.int(0, n - 1); while (b === a);
        st.sw = { a, b, t: 0 };
        st.left--;
        k.sfx('step');
        if (st.lv >= 2 && k.rng.chance(0.22)) k.pop(15.5, 14.6, k.rng.pick(['右じゃ！　…うそじゃ', '後ろに、おばけじゃ！', 'はーくしょん！', 'わしの顔を見よ！']), 900);
      }
      const w = st.sw;
      w.t += dt;
      if (w.t >= st.ms) { [st.pos[w.a], st.pos[w.b]] = [st.pos[w.b], st.pos[w.a]]; st.sw = null; }
    }
    if (st.ph === 'open' && st.t > 1500) b5Result(g, k);
  },
  objs(g) {
    const st = g.st;
    if (st.ph === 'idle') return [];
    const n = st.pos.length, out = [];
    st.pos.forEach((p, j) => {
      let x = b5X(n, p), y = B5_Y, z = 0;
      const w = st.sw;
      if (w && (j === w.a || j === w.b)) {
        const o = j === w.a ? w.b : w.a, q = Math.min(1, w.t / st.ms), e = q * q * (3 - 2 * q);
        x += (b5X(n, st.pos[o]) - x) * e;
        y += Math.sin(q * Math.PI) * (j === w.a ? -0.75 : 0.75);
      }
      const lift = (st.ph === 'show' && j === st.coin) ? Math.sin(Math.min(1, st.t / 2000) * Math.PI) * 1.5 : (st.ph === 'open' && (j === st.open || (st.t > 700 && j === st.coin))) ? Math.min(1.3, st.t / 250) : 0;
      if (lift > 0.02 && j === st.coin) out.push({ id: 'coin', s: 'mon:jq_gold', x, y: y - 0.05, z: 0 });
      z = lift;
      out.push({ id: `jar${j}`, s: 'mon:qv_jar', x, y, z });
    });
    return out;
  },
  hud(g) {
    const st = g.st;
    if (st.ph === 'idle') return {};
    return { t: `つぼの勝負　${st.lv + 1}番目`, n: `勝ち ${st.won}`, s: st.ph === 'show' ? '金貨のつぼを、覚えて…' : st.ph === 'mix' ? '目を、はなすな！' : st.ph === 'pick' ? 'どのつぼ？' : '' };
  },
  use(g, s, p, k) {
    const st = g.st;
    if (st.ph !== 'pick') return st.ph !== 'idle';
    const n = st.pos.length;
    const o = pick(st.pos.map((q, j) => ({ j, x: b5X(n, q), y: B5_Y })), s, p, 1.15);
    if (!o) return false;
    const left = st.pos[o.j] + 1;
    return k.run([['choice', `左から${left}番目のつぼにする？`, ['これにする', '待って、考える'], [[['call', () => { if (st.ph !== 'pick') return; st.ph = 'open'; st.t = 0; st.open = o.j; k.sfx('chest'); }]], []]]], s);
  },
};
function b5Result(g, k) {
  const st = g.st;
  const again = g.os.qvAgain === g.id;
  if (st.open === st.coin) {
    st.won++;
    k.sfx('sparkle');
    st.ph = 'ask';
    if (st.won >= B5_LV.length) return void b5End(g, k, true);
    k.all([
      ...S(who('b5'), ['ぬう！　見えておったか！', 'なんと…！　おぬし、できるな。', 'わ、わしの手が、読まれておる…！', 'ゴゴゴ…！　次は、負けんぞ！'][st.won - 1]),
      ...(again ? [] : N(`宝に「${B5_PNAME[st.won - 1]}」が、加わった！`)),
      ['choice', again ? '次の勝負を、する？' : `次に勝てば「${B5_PNAME[st.won]}」。負けても、今の宝はそのまま。`, ['続ける', 'やめて、宝をもらう'], [
        [['call', () => { b5.deal(g, k, st.won); }]],
        [['call', () => { b5End(g, k, false); }]],
      ]],
    ]);
    return;
  }
  st.ph = 'ask';
  k.sfx('debuff');
  b5End(g, k, false, true);
}
function b5End(g, k, all, lost = false) {
  const st = g.st;
  const again = g.os.qvAgain === g.id;
  const extra = again ? [] : B5_PRIZE.slice(0, st.won).map((p) => (p.gold ? ['gold', p.gold] : ['item', ...p.item]));
  k.finish([
    ...S(who('b5'), ...(all ? ['まいった！　わしの負けじゃ！\n千年で、初めてじゃ！', '…ゴゴゴ。目から、石のかけらが…。\n泣いておるのでは、ないぞ。'] : lost ? ['ざーんねん！　そこは、空っぽじゃ！', '…と、言いたいが、よう見えておった。\n千年ぶりに、心臓がゴトッと鳴ったわ。'] : ['ここで、やめるか。\nうむ、引きぎわを知る者は、強い。', '楽しかったぞ。\n次の客まで、また千年、待てそうじゃ。'])),
    ...(again ? [] : N(`石の王から、最初の宝と、勝った分の宝（${st.won}つ）をもらった！`)),
    ...extra,
  ]);
}

// ═════════════ b6 モグラ盗賊と、宝探し競争（氷の洞窟）═════════════
//   5つの かけらを 集める 競争（先に 3つ）。つららを モグラの 上に 落とせる。終わり方は 3とおり
export const B6_GEMS = [[17, 15], [30, 19], [29, 15], [15, 21], [17, 3]].map(([x, y]) => at(x, y));
export const B6_ICE = [[11, 21], [17, 17], [28, 18]].map(([x, y]) => at(x, y));
const B6_FROM = at(6, 25);
const b6 = {
  init(g, k) { g.st = { ph: 'idle' }; if (k.step() >= 3) k.setStep(2); },
  hide: (g) => (g.st.ph === 'idle' ? [] : [QB_BY_ID.b6.npc]),
  cmd(g, c, run, k) {
    if (c !== 'start' || g.st.ph !== 'idle') return;
    const beast = k.race('beast');
    g.st = { ph: 'ready', t: 0, gem: B6_GEMS.map(() => null), ice: B6_ICE.map(() => 0), m: { ...B6_FROM, path: [], goal: -1, stun: beast ? 5200 : 0, dig: 0, hits: 0 }, beast, me: 0, mole: 0 };
    g.live = true;
    k.parts.forEach((s, i) => k.put(s, 4.5 + (i % 3), 27.5 + Math.floor(i / 3)));
    k.say('かけらを、先に3つ集めた方の勝ち！\nよーい…', 2400);
  },
  tick(g, dt, k) {
    const st = g.st;
    if (st.ph === 'idle') return;
    st.t += dt;
    if (st.ph === 'ready') {
      if (st.t < 2400) return;
      st.ph = 'go'; k.sfx('horn'); k.say('ドン！', 900);
      if (st.beast) k.pop(st.m.x, st.m.y, 'ひいっ、けもの！？　…こ、転んだ！', 2400);
    }
    if (st.ph !== 'go') return;
    // かけらを 取る（走って さわる だけ）
    B6_GEMS.forEach((p, i) => {
      if (st.gem[i]) return;
      const s = k.near(p.x, p.y, 0.85);
      if (s) { st.gem[i] = 'me'; st.me++; k.sfx('item'); k.pop(p.x, p.y, `${nameOf(s)}が、見つけた！`, 1200); }
    });
    st.ice = st.ice.map((v) => (v > 0 && v < 900 ? v + dt : v));
    const m = st.m;
    if (m.stun > 0) m.stun -= dt;
    else b6Mole(g, dt, k);
    if (st.me >= 3) return void b6End(g, k, m.hits >= 2 ? 'share' : 'win');
    if (st.mole >= 3) return void b6End(g, k, 'lose');
    if (m.hits >= 3) return void b6End(g, k, 'share');
  },
  objs(g) {
    const st = g.st;
    if (st.ph === 'idle') return [];
    const out = B6_GEMS.map((p, i) => (st.gem[i] ? null : { id: `gem${i}`, s: 'mon:jq_gem', x: p.x, y: p.y, z: 0.25 + Math.sin(g.t / 260 + i) * 0.12 })).filter(Boolean);
    B6_ICE.forEach((p, i) => { const v = st.ice[i]; if (v < 900) out.push({ id: `ice${i}`, s: 'mon:qv_icicle', x: p.x, y: p.y, z: v ? Math.max(0, 1.7 - (v / 220) ** 2) : 1.7 + (g.t % 1600 < 120 ? 0.05 : 0) }); });
    const m = st.m;
    out.push({ id: 'mole', s: 'mon:mole_miner', x: m.x, y: m.y, d: m.d || 'down', z: m.dig > 0 ? Math.abs(Math.sin(g.t / 70)) * 0.15 : 0 });
    if (m.stun > 0) out.push({ id: 'dizzy', s: 'mon:jq_dizzy', x: m.x, y: m.y + 0.02, z: 1.2 });
    return out;
  },
  hud(g) {
    const st = g.st;
    if (st.ph === 'idle') return {};
    return { t: '宝探し競争', n: `こちら${st.me}　モグラ${st.mole}`, s: st.ph === 'ready' ? 'よーい…' : 'かけらを、先に3つ！\nつららの下で調べると、落とせる' };
  },
  use(g, s, p, k) {
    const st = g.st;
    if (st.ph !== 'go') return st.ph !== 'idle';
    const i = B6_ICE.findIndex((q, n) => !st.ice[n] && pick([q], s, p, 1.7));
    if (i < 0) return false;
    st.ice[i] = 1;
    k.sfx('ice');
    const m = st.m, q = B6_ICE[i];
    if (dist(m, q) < 1.9) {
      m.stun = 4500; m.hits++; m.path = [];
      k.pop(m.x, m.y, ['いてっ！　さわるなって言ったろ！', 'あたたた…！　前が、見えない！', 'ずぼっ。…う、動けない。'][m.hits - 1] || 'いてて！', 1800);
      k.sfx('smash');
    } else k.pop(q.x, q.y, 'ガシャーン！', 900);
    return true;
  },
};
// モグラ: 歩いて 行ける 道（幅ゆうせん）で、いちばん 近い かけらへ。ついたら 1びょう ほる
function b6Mole(g, dt, k) {
  const st = g.st, m = st.m;
  if (m.goal < 0 || st.gem[m.goal]) {
    m.dig = 0;
    const left = B6_GEMS.map((p, i) => i).filter((i) => !st.gem[i]);
    if (!left.length) return;
    let best = null;
    for (const i of left) { const p = walkPath(g, k, m, B6_GEMS[i]); if (p && (!best || p.length < best.p.length)) best = { i, p }; }
    if (!best) return;
    m.goal = best.i; m.path = best.p;
  } else if (!m.path.length && dist(m, B6_GEMS[m.goal]) > 0.3) m.path = walkPath(g, k, m, B6_GEMS[m.goal]) || [];
  const speed = 3.5 + (g.people.length > 1 ? 0.5 : 0) + (st.me === 2 ? 0.3 : 0);
  let left = speed * dt / 1000;
  while (left > 0 && m.path.length) {
    const p = m.path[0], d = dist(m, p);
    if (Math.abs(p.x - m.x) > 0.02) m.d = p.x > m.x ? 'right' : 'left';
    if (d <= left) { m.x = p.x; m.y = p.y; m.path.shift(); left -= d; } else { m.x += (p.x - m.x) / d * left; m.y += (p.y - m.y) / d * left; left = 0; }
  }
  if (!m.path.length) {
    if (!m.dig) k.pop(m.x, m.y, 'ほりほり…！', 1000);
    m.dig += dt;
    if (m.dig > 1100) { st.gem[m.goal] = 'mole'; st.mole++; m.goal = -1; m.dig = 0; k.sfx('dig'); k.pop(m.x, m.y, k.rng.pick(['もらったぜ！', 'へっへーん！', 'おそい、おそい！']), 1300); }
  }
}
export function walkPath(g, k, a, b) {
  const m = MAPS[g.map], W = m.w, key = (x, y) => y * W + x;
  const sx = Math.floor(a.x), sy = Math.floor(a.y), tx = Math.floor(b.x), ty = Math.floor(b.y);
  const prev = new Map([[key(sx, sy), null]]), q = [[sx, sy]];
  for (let n = 0; n < q.length && !prev.has(key(tx, ty)); n++) {
    const [x, y] = q[n];
    for (const [dx, dy] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) {
      const nx = x + dx, ny = y + dy;
      if (prev.has(key(nx, ny)) || !k.free(nx, ny)) continue;
      prev.set(key(nx, ny), [x, y]);
      q.push([nx, ny]);
    }
  }
  if (!prev.has(key(tx, ty))) return null;
  const out = [];
  for (let c = [tx, ty]; c; c = prev.get(key(...c))) out.unshift(at(...c));
  return out.slice(1);
}
function b6End(g, k, how) {
  const box = N('かけらを合わせると、氷のかべに、すきまができた！\n中に、大きな宝箱がある！');
  const H = who('b6');
  g.st.ph = 'end';
  k.finish(how === 'win' ? [
    ...box, ['sfx', 'chest'],
    ...S(H, 'くっそー！　負けた、負けた！\n…おまえ、足、速いなあ。', '宝は、おまえの物だ。…なあ。\nのぞくだけ、のぞいていい？'),
    ...N('ホリゾウと、頭をくっつけて、宝箱をのぞきこんだ。'),
    ...S(H, 'うわあ…！　きれいだなあ…！\n…決めた！　おれ、盗賊やめて、\nここの案内人になる！　で、これ、やる！'),
  ] : how === 'share' ? [
    ...S(H, 'うわーん！　もう、動けないよー！\n氷が、おしりに、はまったー！'),
    ['choice', 'どうする？', ['助けてあげる', '宝を取ってから、助ける'], [
      [...N('うんとこしょ、どっこいしょ！\n…すぽーん！'), ...S(H, 'お、おまえ…競争してたのに…。\n助けてくれるの…？')],
      [...N('先に宝箱を開けて、もどってきた。\n…すぽーん！'), ...S(H, 'おそいよー！　おしりが、\nかき氷になるところだったぞ！')],
    ]],
    ...box, ['sfx', 'chest'],
    ...S(H, '…なあ。はんぶんこ、しない？', '…いいの！？　やったー！\nじゃあ、おれの、とっておきをやる！\nもう、盗賊じゃないからな。案内人だ！'),
  ] : [
    ...S(H, 'へっへっへ！　おれの勝ちー！\nどれどれ、宝箱を、あけ…あけ…あけっ…！'),
    ...N('ホリゾウは、宝箱のふたを、一生けん命、引っ張っている。'),
    ...S(H, '…重い。…ひとりじゃ、開かない。', '………て。', '…てつだって。'),
    ['choice', 'ホリゾウが、もじもじしている。', ['いいよ', 'しょうがないなあ'], [N('せーのっ！'), N('（にやにや）　せーのっ！')]],
    ['sfx', 'chest'],
    ...S(H, '開いたー！　…一人で勝っても、\n一人じゃ、開かないんだな。', 'はんぶんこだ！　それと、これも、やる！\nおれ、ここで、案内人になるよ。\n次は、一緒に探そうぜ！'),
  ]);
}

addScenes({ b1, b2, b3, b4, b5, b6 });
