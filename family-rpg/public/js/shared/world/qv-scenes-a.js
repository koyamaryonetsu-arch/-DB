// 第142回 Q: サブクエストの 場面 b1〜b6（洞窟と 森。しくみは qv-scenes.js・表は data/quests-b.js・設計は docs/plan-r142-quests.md）
import { MAPS, effectiveTile } from '../maps/index.js';
import { TILE_INFO } from '../tiles.js';
import { S, N } from '../data/fq-common.js';
import { QB_BY_ID } from '../data/quests-b.js';
import { addScenes, pick, arrowTo } from './qv-scenes.js';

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
  { key: 'mush', word: '西の部屋のキノコ', short: '西のキノコ', unit: '本', s: 'mon:fq_mushroom', spots: [[5, 13], [8, 13], [4, 17], [7, 16], [9, 18], [5, 20]] },
  { key: 'bat', word: '北の部屋の、ねているコウモリ', short: '北のコウモリ', unit: 'ひき', s: 'mon:ice_bat', z: 0.9, spots: [[12, 3], [15, 5], [18, 3], [21, 5], [24, 3], [13, 5]] },
  { key: 'candle', word: '東の部屋のろうそく', short: '東のろうそく', unit: '本', s: 'mon:jq_candle', spots: [[41, 14], [42, 15], [40, 18], [43, 20], [39, 21], [42, 12]] },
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
const b1Short = (c) => `${B1_ROOMS[c.r].short}は${c.v}${B1_ROOMS[c.r].unit}`;
const b1 = {
  init(g, k) { g.st = { ...b1Deal(k.rng), tries: 0, t: 0, heard: [] }; g.live = true; }, // 箱が うるさくて、魔物は 出て こない
  objs(g) {
    const st = g.st, out = B1_BOX.map((b, i) => ({ id: `box${i}`, s: b.s, x: b.x + (st.shake === i ? Math.sin(g.t / 40) * 0.06 : 0), y: b.y }));
    B1_ROOMS.forEach((r, ri) => { for (let i = 0; i < st.n[ri]; i++) { const [x, y] = r.spots[i]; out.push({ id: `${r.key}${i}`, s: r.s, ...at(x, y), z: r.z || 0 }); } });
    return out;
  },
  // 聞いた 話は、部屋を 見に 行く 間も 上の 帯に のこす
  hud(g) {
    const st = g.st, l = ['左', '中', '右'].map((n, i) => (st.heard[i] ? `${n}の箱「${b1Short(st.say[i])}」` : null)).filter(Boolean);
    return l.length ? { t: '宝箱が言った事', n: l.length < 3 ? `${l.length}/3` : '本当は1つだけ', s: l.join('\n') } : {};
  },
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
    st.heard[i] = true;
    return k.run([
      ...S(b.n, b.call, `証拠を言うぜ。\n「${b1Line(c)}」`.replace('ぜ', i === 0 ? 'ぜ' : i === 1 ? 'わ' : 'ね')),
      ...(sweat ? N('（仲間の魔物が、じーっと見ると、\n宝箱は、だらだらと冷や汗をかいた）') : []),
      ['choice', `${b.n}を、開ける？`, ['開ける', 'まだ'], [[['call', () => b1Open(g, k, i)]], []]],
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
      ['sfx', 'run'], ['call', () => { Object.assign(st, next, { heard: [] }); }],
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
// 1びょうに 温まる・冷める（溶岩の 川は 12マス。はじめの 温かさなら わたりきれる。熱い まま 入ると はねる ので、すずしい 所で 冷ましてから）。竜の 仲間が いると どちらも ゆっくり
export const B3_HEAT = 0.18, B3_COOL = 0.085;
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
  const n = g.st.e.filter((o) => o.done).length;
  if (n < 3) { k.say(`巣に、もどした！　あと${3 - n}つ`, 3000); return; }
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
//   ヒュウが 後ろを 向いて 数える 間に 近づく。ふり向いた 時に 動いて いたら 線へ もどる。さわれば 勝ち（3回）
//   3つの 回は 前の 回に さわった 所から 始まる。どの 回も、走っても 1回目の「ころんだ」までには とどかない 遠さ
//     1 南の 入口 → 東の かべぎわ・2 そこから 西の かべぎわ・3 そこから 北の 広間の 東の 奥（どれも 19〜26マス）
export const B4_ROUND = [
  { gh: at(20, 9), line: [[10, 19], [11, 19], [9, 19], [12, 19], [9, 18], [12, 18]] },
  { gh: at(1, 14), line: [[19, 9], [19, 10], [18, 9], [18, 10], [17, 9], [17, 10]], mid: { is: (s) => s.x < 11, at: [[10, 11], [10, 9], [9, 11], [9, 9], [11, 11], [11, 9]] } },
  { gh: at(19, 5), line: [[2, 14], [3, 14], [2, 13], [3, 13], [2, 15], [3, 15]], mid: { is: (s) => s.x > 10.5, at: [[11, 9], [11, 10], [10, 9], [10, 11], [12, 9], [12, 11]] } },
];
export const B4_GHOST = B4_ROUND.map((r) => r.gh);
export const B4_LOOK = 1900;
const B4_WORD = ['だ', 'る', 'ま', 'さ', 'ん', 'が'];
const b4 = {
  init(g) { g.st = { on: false, win: 0, ph: 'idle', t: 0, pass: false }; },
  hide: (g) => (g.st.on ? [QB_BY_ID.b4.npc, 'qv_b4_g1', 'qv_b4_g2'] : []),
  look: (g) => (g.st.on && g.st.win < 3 ? B4_GHOST[g.st.win] : null),
  cmd(g, c, run, k) {
    if (c !== 'start') return;
    g.st = { on: true, win: 0, ph: 'line', t: 0, turns: 0, half: new Set(), pass: !!k.nowLine('ninja') };
    g.live = true;
  },
  // 線へ（半分 すぎた 人は 半分の 線へ）
  line(g, k, list = k.parts) {
    const R = B4_ROUND[g.st.win];
    list.forEach((s) => { const l = g.st.half.has(s.id) ? R.mid.at : R.line, [x, y] = l[Math.max(0, g.people.indexOf(s)) % l.length]; k.put(s, x + 0.5, y + 0.5); });
  },
  turn(g, k) {
    // 数える 速さ（だんだん ばらばらに）。steps … 1文字ずつの 時間。その 回の 1回目は どの 回も 短め
    const st = g.st, w = st.win, first = !st.turns;
    const kind = first ? 'n' : k.rng.pick(w === 0 ? ['n', 'n', 's'] : w === 1 ? ['f', 's', 'x'] : ['f', 'f', 's', 'x']);
    const base = first ? 240 : { n: 230, s: 340, f: 130, x: 200 }[kind];
    const seq = B4_WORD.map(() => base * (0.88 + k.rng.next() * 0.24));
    if (kind === 'x') seq[k.rng.int(2, 5)] += 950; // 止まる フリ
    st.turns++;
    Object.assign(st, { ph: 'count', t: 0, seq, n: 0, at: null, kind });
  },
  tick(g, dt, k) {
    const st = g.st;
    if (!st.on) {
      if (g.os.qvAgain === g.id && !st.asked) { st.asked = true; b4.cmd(g, 'start', null, k); }
      return;
    }
    st.t += dt;
    const gh = B4_GHOST[st.win];
    if (st.ph === 'touch') {
      if (st.t < 1500) return;
      st.ph = 'line';
    }
    if (st.ph === 'line') {
      st.half.clear(); st.turns = 0;
      b4.line(g, k);
      st.ph = 'ready'; st.t = 0;
      k.say(['ヒュウにさわれたら、勝ち！\n「ころんだ」で、ぴたっと止まって！', '2回戦！　今度は、西のかべだよー！\n早口と、ゆっくり、どっちかな？', '最後は、北の広間の奥だよー！\n止まるフリに、だまされるなよー！'][st.win], 3200);
      return;
    }
    if (st.ph === 'ready') { if (st.t > 3200) b4.turn(g, k); return; }
    if (st.ph === 'count') {
      let sum = 0, n = 0;
      for (const v of st.seq) { sum += v; if (st.t >= sum) n++; }
      if (n > st.n) { st.n = n; k.tone(520 + n * 25, 0.09); }
      const hit = k.near(gh.x, gh.y, 1.35);
      if (hit) return void b4Hit(g, k, hit);
      if (st.t >= sum + 60) { st.ph = 'look'; st.t = 0; st.at = null; k.sfx('encounter'); st.long = st.win > 0 && k.rng.chance(0.4); if (st.long) k.pop(gh.x, gh.y, 'じーーーっ…', 2600); }
      return;
    }
    if (st.ph === 'look') {
      // ふり向いて すぐは 見のがす（通信の おくれ・足の とまる まで）
      if (st.t > 420 && !st.at) st.at = new Map(k.parts.map((s) => [s.id, [s.x, s.y]]));
      if (st.at) {
        const mid = B4_ROUND[st.win].mid;
        for (const s of k.parts) {
          const p = st.at.get(s.id);
          if (!p) { st.at.set(s.id, [s.x, s.y]); continue; }
          if (Math.hypot(s.x - p[0], s.y - p[1]) < 0.22) {
            // 半分の 線を こえて ちゃんと 止まれた
            if (mid && !st.half.has(s.id) && st.t > 1200 && mid.is(s)) { st.half.add(s.id); k.sfx('item'); k.pop(s.x, s.y, '半分まで来た！', 1300); }
            continue;
          }
          st.at.set(s.id, [s.x, s.y]);
          if (st.pass) { st.pass = false; k.pop(gh.x, gh.y, '…あれ？　足音が、しない…？', 1500); continue; }
          k.pop(s.x, s.y, k.rng.pick([`あっ、${nameOf(s)}、動いた！`, `${nameOf(s)}、アウトー！`, `見えたよ、${nameOf(s)}！`]), 1500);
          k.sfx('buzz');
          b4.line(g, k, [s]);
          st.at.delete(s.id);
        }
      }
      if (st.t > B4_LOOK + (st.long ? 1000 : 0)) b4.turn(g, k);
    }
  },
  objs(g) {
    const st = g.st;
    if (!st.on) return [];
    const p = B4_GHOST[Math.min(2, st.ph === 'touch' ? st.win - 1 : st.win)];
    const out = [{ id: 'hyu', s: 'mon:lantern_ghost', x: p.x, y: p.y, z: 0.25, k: st.ph === 'look' ? 1.25 : 1, d: st.ph === 'look' ? 'down' : 'right' }];
    if (st.ph === 'count' || st.ph === 'ready') out.push({ id: 'wall', s: 'mon:jq_smoke', x: p.x, y: p.y + 0.12, z: 0.35 }); // 顔を かくして いる
    return out;
  },
  perHud: true,
  hud(g, k, s) {
    const st = g.st;
    if (!st.on || st.win > 2) return {};
    const say = st.ph === 'count' ? (st.n ? `${B4_WORD.slice(0, st.n).join('・')}…` : '…') : st.ph === 'look' ? 'ころんだ！！' : 'よーい…';
    return { t: 'だるまさんがころんだ', n: `${st.win}/3`, s: `${say}${s ? `　（ヒュウ ${arrowTo(s, B4_GHOST[st.win])}）` : ''}`, c: '#fff' };
  },
};
function b4Hit(g, k, s) {
  const st = g.st;
  st.win++;
  k.sfx('sparkle');
  k.pop(B4_GHOST[(st.win - 1) % 3].x, B4_GHOST[(st.win - 1) % 3].y, k.rng.pick(['わっ！　さわられた！', 'ひゃあ！　くすぐったい！', 'えへへ、つかまった！']), 1600);
  if (st.win < 3) { k.say(`${nameOf(s)}が、タッチ！`, 1800); st.ph = 'touch'; st.t = 0; return; }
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
    return k.run([['choice', `左から${left}番目のつぼにする？`, ['これにする', '考え直す'], [[['call', () => { if (st.ph !== 'pick') return; st.ph = 'open'; st.t = 0; st.open = o.j; k.sfx('chest'); }]], []]]], s);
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
//   かけらは いつも 2つ 出て いる。そばに 立って いると ほれる。ほると 別の 部屋に つぎが 出る。先に 7つ（1〜2分）
//   細い 道の つららは、下で 調べると 落ちて 14びょう 道を ふさぐ（モグラも 人も とおれない）。
//   とじこめられた モグラを 助けるか、今の うちに 集めるかは 自分で 選ぶ（とちゅうで 1度は かならず つららが 落ちる）
export const B6_GOAL = 7; // 1人の 時。家族は 手分け できる ので、1人 ふえる ごとに 1つ 多い（10まで）
export const b6Goal = (people) => B6_GOAL + Math.max(0, Math.min(3, people - 1));
export const B6_ROOM = { S: '入口の部屋', W: '西の広間', E: '東の広間', NW: '北西の氷の部屋', NE: '北東の氷の部屋' };
export const B6_GEMS = [['S', 5, 30], ['S', 7, 23], ['W', 15, 21], ['W', 14, 17], ['W', 20, 18], ['E', 30, 19], ['E', 27, 21], ['NW', 17, 4], ['NE', 29, 11]].map(([r, x, y]) => ({ r, ...at(x, y) }));
export const B6_ICE = [['S', 11, 21], ['NW', 17, 16], ['NE', 29, 16]].map(([r, x, y]) => ({ r, ...at(x, y) })); // 細い 道の 上
const B6_PLUG = [17, 2]; // 2階への 階段（競争の 間に うっかり のぼらない ように、氷で ふさぐ）
export const B6_DIG = 2500, B6_MOLE_DIG = 2400, B6_LUMP = 14000, B6_REGROW = 9000;
const B6_FROM = at(6, 25);
const tileOf = (p) => [Math.floor(p.x), Math.floor(p.y)];
const inRoom = { S: (p) => p.x < 9.5, NW: (p) => p.y < 16 && p.x < 24, NE: (p) => p.y < 16 && p.x >= 24 }; // つららの 向こうの 部屋
const b6 = {
  init(g, k) { g.st = { ph: 'idle' }; if (k.step() >= 3) k.setStep(2); },
  hide: (g) => (g.st.ph === 'idle' ? [] : [QB_BY_ID.b6.npc]),
  block: (g) => (g.st.ph === 'idle' || g.over ? [] : [B6_PLUG, ...B6_ICE.filter((p, i) => g.st.ice[i].lump > 0).map(tileOf)]),
  cmd(g, c, run, k) {
    if (c !== 'start' || g.st.ph !== 'idle') return;
    const beast = k.race('beast');
    g.st = { ph: 'ready', t: 0, goal: b6Goal(g.people.length), gems: [], last: [], ice: B6_ICE.map(() => ({ fall: 0, lump: 0, grow: 0, hp: 3 })), m: { ...B6_FROM, path: [], goal: null, stun: beast ? 5200 : 0, dig: 0, sayT: 0, trap: -1, helped: false }, beast, me: 0, mole: 0, event: false };
    g.st.gems.push({ i: 2, dig: 0 }, { i: 8, dig: 0 });
    g.live = true;
    k.parts.forEach((s, i) => k.put(s, 4.5 + (i % 3), 27.5 + Math.floor(i / 3)));
    k.say(`かべを開けるかけらを、先に${g.st.goal}つ！\n光る所に立って、ほろう。よーい…`, 3000);
  },
  tick(g, dt, k) {
    const st = g.st;
    if (st.ph === 'idle' || st.ph === 'end') return;
    st.t += dt;
    if (st.ph === 'ready') {
      if (st.t < 3000) return;
      st.ph = 'go'; k.sfx('horn'); k.say('ドン！', 900);
      if (st.beast) k.pop(st.m.x, st.m.y, 'ひいっ、けもの！？　…こ、転んだ！', 2400);
    }
    // かけらを ほる（そばに 立って いると すすむ。家族 2人なら 2ばい 速い）
    for (const gem of [...st.gems]) {
      const p = B6_GEMS[gem.i], here = k.parts.filter((s) => dist(s, p) < 0.95);
      if (!here.length) { gem.dig = Math.max(0, gem.dig - dt / 2); continue; }
      if (!gem.dig) k.sfx('dig');
      gem.dig += dt * Math.min(2, here.length);
      if (gem.dig < B6_DIG) continue;
      st.me++; k.sfx('item'); k.pop(p.x, p.y, `${nameOf(here[0])}が、見つけた！`, 1300);
      b6Next(g, k, gem);
    }
    b6Ice(g, dt, k);
    b6Mole(g, dt, k);
    if (st.me >= st.goal || st.mole >= st.goal) b6End(g, k, st.m.helped ? 'share' : st.me >= st.goal ? 'win' : 'lose');
  },
  objs(g) {
    const st = g.st;
    if (st.ph === 'idle') return [];
    const out = st.gems.map(({ i }) => ({ id: `gem${i}`, s: 'mon:jq_gem', x: B6_GEMS[i].x, y: B6_GEMS[i].y, z: 0.25 + Math.sin(g.t / 260 + i) * 0.12 }));
    B6_ICE.forEach((p, i) => {
      const v = st.ice[i];
      if (v.lump > 0) out.push({ id: `lump${i}`, s: 'mon:qv_icicle', x: p.x + (v.lump < 2500 ? Math.sin(g.t / 40) * 0.05 : 0), y: p.y, z: 0, k: 1.35 });
      else if (!v.grow) out.push({ id: `ice${i}`, s: 'mon:qv_icicle', x: p.x, y: p.y, z: v.fall ? Math.max(0, 1.7 - (v.fall / 220) ** 2 * 1.7) : 1.7 + (g.t % 1600 < 120 ? 0.05 : 0) });
    });
    if (st.ph !== 'end') out.push({ id: 'plug', s: 'mon:qv_icicle', x: B6_PLUG[0] + 0.5, y: B6_PLUG[1] + 0.5, z: 0, k: 1.35 });
    const m = st.m;
    out.push({ id: 'mole', s: 'mon:mole_miner', x: m.x, y: m.y, d: m.d || 'down', z: m.dig > 0 || m.trap >= 0 ? Math.abs(Math.sin(g.t / 70)) * 0.15 : 0 });
    if (m.stun > 0) out.push({ id: 'dizzy', s: 'mon:jq_dizzy', x: m.x, y: m.y + 0.02, z: 1.2 });
    return out;
  },
  perHud: true,
  hud(g, k, s) {
    const st = g.st;
    if (st.ph === 'idle') return {};
    const h = { t: `宝探し競争（先に${st.goal}つ）`, n: `こちら${st.me}　モグラ${st.mole}` };
    if (st.ph === 'ready' || !s) return { ...h, s: 'よーい…' };
    const dig = st.gems.find((o) => dist(s, B6_GEMS[o.i]) < 0.95);
    if (dig) return { ...h, g: dig.dig / B6_DIG, c: '#8ad8ff', s: 'ほりほり…！　そのまま！' };
    const go = `かけら　${st.gems.map((o) => `${arrowTo(s, B6_GEMS[o.i])}${B6_ROOM[B6_GEMS[o.i].r]}`).join('　')}`;
    return { ...h, s: st.m.trap >= 0 ? `モグラが、つららの向こうに！　${arrowTo(s, B6_ICE[st.m.trap])}\n助ける？　今のうちに、集める？` : go };
  },
  use(g, s, p, k) {
    const st = g.st, m = st.m;
    if (st.ph !== 'go') return st.ph !== 'idle';
    // 落ちた つらら: 向こうに モグラが いれば たずねる。いなければ 3回 たたくと われる
    const l = B6_ICE.findIndex((q, n) => st.ice[n].lump > 0 && pick([q], s, p, 1.6));
    if (l >= 0) {
      if (m.trap === l) {
        return k.run([...N('氷の向こうで、ホリゾウが、\nトントン、たたいている…。'), ['choice', 'どうする？', ['助けてあげる', '今のうちに、先へ行く'], [
          [['call', () => { if (m.trap !== l) return; b6Break(g, k, l); m.helped = true; k.sfx('sparkle'); }], ...N('うんとこしょ、どっこいしょ！\n…ガシャーン！　道が、開いた！'), ...S(who('b6'), 'お、おまえ…競争してたのに…。\n助けてくれるの…？', '…でも、競争は、競争だからな！\n手は、ぬかないぞ！　…ありがと。')],
          S(who('b6'), 'おーい？　…足音が、遠くなってく。\nおーい！？'),
        ]]], s);
      }
      const v = st.ice[l];
      v.hp--; k.sfx('hammer'); k.pop(B6_ICE[l].x, B6_ICE[l].y, ['バリーン！', 'ピシッ！', 'カン！'][v.hp] || 'カン！', 700);
      if (v.hp <= 0) b6Break(g, k, l);
      return true;
    }
    const i = B6_ICE.findIndex((q, n) => !st.ice[n].fall && !st.ice[n].lump && !st.ice[n].grow && pick([q], s, p, 1.8));
    if (i < 0) return false;
    if (k.near(B6_ICE[i].x, B6_ICE[i].y, 1.05, g.people)) { k.pop(B6_ICE[i].x, B6_ICE[i].y, '真下は、危ない！　一歩、離れて', 1300); return true; }
    b6Fall(g, k, i);
    return true;
  },
};
function b6Fall(g, k, i) { g.st.ice[i].fall = 1; k.sfx('ice'); }
function b6Break(g, k, i) { Object.assign(g.st.ice[i], { fall: 0, lump: 0, grow: B6_REGROW, hp: 3 }); if (g.st.m.trap === i) g.st.m.trap = -1; g.st.m.path = []; g.st.m.goal = null; k.sfx('smash'); }
// つらら: 落ちる → 道を ふさぐ → とける → また のびる
function b6Ice(g, dt, k) {
  const st = g.st, m = st.m;
  // だれも 落とさない 時: なかばで、モグラが 北の 部屋に 入った 所で かならず 1度 落ちる（自分の 鼻歌で）
  const falling = st.ice.some((v) => v.fall);
  if (!st.event && !falling && st.me + st.mole >= 3) {
    const i = B6_ICE.findIndex((q) => q.r !== 'S' && inRoom[q.r](m) && dist(m, q) > 1.5);
    if (i >= 0 && !g.people.some((s) => inRoom[B6_ICE[i].r](s) || dist(s, B6_ICE[i]) < 1.3) && !st.ice[i].lump) {
      Object.assign(st.ice[i], { grow: 0 });
      k.pop(m.x, m.y, 'ふんふふ〜ん♪　…あっ！', 1500);
      b6Fall(g, k, i);
    }
  }
  st.ice.forEach((v, i) => {
    const q = B6_ICE[i];
    if (v.grow > 0) { v.grow = Math.max(0, v.grow - dt); return; }
    if (v.lump > 0) {
      v.lump -= dt;
      if (v.lump <= 0) { const t = m.trap === i; b6Break(g, k, i); if (t) k.pop(m.x, m.y, 'ずぼっ！　自分で、ほれたぜ！', 1500); }
      return;
    }
    if (!v.fall) return;
    v.fall += dt;
    if (v.fall < 220) return;
    Object.assign(v, { fall: 0, lump: B6_LUMP, hp: 3 });
    k.sfx('smash');
    k.say('ガシャーン！　つららで、道がふさがった！', 1800);
    if (dist(m, q) < 1.1) { // 真下に いた: 奥の ほうへ 転がる
      const b = B6_GEMS.find((e) => e.r === q.r), p = walkPath(g, k, q, b);
      Object.assign(m, p?.[0] || {}, { stun: 1800 });
      k.pop(m.x, m.y, 'いてっ！　さわるなって言ったろ！', 1500);
    }
    m.path = []; m.goal = null; m.dig = 0; m.lure = null;
  });
}
const b6Wall = (g) => new Set(B6_ICE.filter((q, i) => g.st.ice[i].lump > 0).map((q) => tileOf(q).join()));
// つぎの かけら: 人からも モグラからも 遠い、別の 部屋に
function b6Next(g, k, gem) {
  const st = g.st;
  st.gems = st.gems.filter((o) => o !== gem);
  st.last = [...st.last, gem.i].slice(-3);
  const used = st.gems.map((o) => B6_GEMS[o.i].r);
  const ok = B6_GEMS.map((p, i) => ({ p, i })).filter((o) => !st.last.includes(o.i) && !used.includes(o.p.r) && o.p.r !== B6_GEMS[gem.i].r);
  const far = (o) => Math.min(...[...g.people, st.m].map((s) => walkPath(g, k, s, o.p)?.length ?? 99));
  const list = ok.map((o) => ({ ...o, d: far(o) })).sort((a, b) => b.d - a.d);
  const good = list.filter((o) => o.d >= 14);
  // まだ つららが 落ちて いなければ、北の 部屋へ さそう
  const north = !st.event && st.me + st.mole >= 2 && !used.some((r) => r[0] === 'N') ? list.filter((o) => o.p.r[0] === 'N') : [];
  const next = north.length ? k.rng.pick(north) : good.length ? k.rng.pick(good) : list[0];
  if (next) st.gems.push({ i: next.i, dig: 0 });
}
// モグラ: 歩いて 行ける 道（幅ゆうせん）で、いちばん 近い かけらへ。ついたら ほる。つららの 向こうに とじこめられたら たすけを よぶ
function b6Mole(g, dt, k) {
  const st = g.st, m = st.m;
  if (m.stun > 0) { m.stun -= dt; return; }
  const wall = b6Wall(g);
  // なかば すぎても つららが 落ちて いない: 人の いない 北の 部屋へ「近道」しに 行く（そこで とじこめられる）
  if (!st.event && !m.lure && m.trap < 0 && !(m.wait > st.t) && !st.ice.some((v) => v.fall) && st.me + st.mole >= 3) {
    const rooms = B6_ICE.filter((q, i) => q.r !== 'S' && !st.ice[i].lump && !g.people.some((s) => inRoom[q.r](s))).map((q) => ({ q, p: walkPath(g, k, m, B6_GEMS.find((e) => e.r === q.r), wall) })).filter((o) => o.p).sort((a, b) => a.p.length - b.p.length);
    if (rooms.length) { m.lure = rooms[0].q.r; m.goal = null; m.dig = 0; m.path = rooms[0].p; k.pop(m.x, m.y, 'へっへ、こっちが近道だぜ！', 1500); }
  }
  if (m.lure && (st.event || !m.path.length || g.people.some((s) => inRoom[m.lure](s)))) { m.lure = null; m.wait = st.t + 5000; m.path = []; m.goal = null; }
  if (!m.lure && (m.goal === null || !st.gems.some((o) => o.i === m.goal))) {
    m.dig = 0; m.goal = null;
    let best = null;
    for (const { i } of st.gems) {
      const p = walkPath(g, k, m, B6_GEMS[i], wall);
      const w = p && p.length - (!st.event && st.me + st.mole >= 2 && B6_GEMS[i].r[0] === 'N' ? 40 : 0);
      if (p && (!best || w < best.w)) best = { i, p, w };
    }
    if (best) { m.goal = best.i; m.path = best.p; m.trap = -1; } else {
      const i = B6_ICE.findIndex((q, n) => st.ice[n].lump > 0 && inRoom[q.r](m));
      if (i >= 0 && m.trap !== i) {
        m.trap = i; st.event = true; m.sayT = 0;
        const to = walkPath(g, k, m, B6_ICE[i]) || [];
        m.path = to.slice(0, -1);
        k.sfx('debuff');
      }
    }
  }
  // 大きく 負けて いる 人には 少し ゆっくり・勝って いる 人には 少し いそぐ
  const lead = st.me - st.mole;
  const speed = (4 + (g.people.length > 1 ? 0.5 : 0)) * (lead <= -2 ? 0.7 : lead === -1 ? 0.86 : lead >= 2 ? 1.1 : 1);
  let left = speed * dt / 1000;
  while (left > 0 && m.path.length) {
    const p = m.path[0], d = dist(m, p);
    if (Math.abs(p.x - m.x) > 0.02) m.d = p.x > m.x ? 'right' : 'left';
    if (d <= left) { m.x = p.x; m.y = p.y; m.path.shift(); left -= d; } else { m.x += (p.x - m.x) / d * left; m.y += (p.y - m.y) / d * left; left = 0; }
  }
  if (m.path.length) return;
  if (m.trap >= 0) {
    m.sayT -= dt;
    if (m.sayT <= 0) { m.sayT = 2600; k.pop(m.x, m.y, k.rng.pick(['おーい！　開けてくれー！', '…だれか、いない？　おーい！', 'さ、寒い…。おしりが、冷たい…。']), 1700); }
    return;
  }
  if (m.goal === null) return;
  if (!m.dig) k.pop(m.x, m.y, 'ほりほり…！', 1000);
  m.dig += dt;
  if (m.dig <= B6_MOLE_DIG) return;
  const gem = st.gems.find((o) => o.i === m.goal);
  st.mole++; m.goal = null; m.dig = 0; k.sfx('dig'); k.pop(m.x, m.y, k.rng.pick(['もらったぜ！', 'へっへーん！', 'おそい、おそい！']), 1300);
  b6Next(g, k, gem);
}
export function walkPath(g, k, a, b, wall = null) {
  const m = MAPS[g.map], W = m.w, key = (x, y) => y * W + x;
  const sx = Math.floor(a.x), sy = Math.floor(a.y), tx = Math.floor(b.x), ty = Math.floor(b.y);
  const prev = new Map([[key(sx, sy), null]]), q = [[sx, sy]];
  for (let n = 0; n < q.length && !prev.has(key(tx, ty)); n++) {
    const [x, y] = q[n];
    for (const [dx, dy] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) {
      const nx = x + dx, ny = y + dy;
      if (prev.has(key(nx, ny)) || !k.free(nx, ny) || wall?.has(`${nx},${ny}`)) continue;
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
    ...S(H, ...(g.st.me >= g.st.goal ? ['くっそー！　負けたー！\n…あれ？　全然、くやしくないぞ。', '…おまえが、助けてくれたからだな。'] : ['へっへーん！　おれの勝ちー！\n…と、言いたいけど。', 'おまえが助けてくれなきゃ、\nおれ、今ごろ、かき氷だ。'])),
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
