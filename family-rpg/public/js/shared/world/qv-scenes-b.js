// 第142回 Q: サブクエストの 場面 b7〜b12（町。しくみは qv-scenes.js・表は data/quests-b.js・設計は docs/plan-r142-quests.md）
import { MAPS, PLACES } from '../maps/index.js';
import { S, N } from '../data/fq-common.js';
import { QB_BY_ID, qbStarName, JUICE_NAMES, juiceName } from '../data/quests-b.js';
import { addScenes, pick, arrowTo, DECOR } from './qv-scenes.js';

const who = (id) => QB_BY_ID[id].who;
const at = (x, y) => ({ x: x + 0.5, y: y + 0.5 });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const nameOf = (s) => s.char.name;
// 遊びの じゃまに なる 町の 人（その わくの 中）を、その 間だけ かくす
const hideIn = (map, [x, y, w, h], keep = []) => () => MAPS[map].npcs.filter((n) => n.x >= x && n.y >= y && n.x < x + w && n.y < y + h && !keep.includes(n.id)).map((n) => n.id);

// ═════════════ b7 一日店長（ルミナの町）═════════════
//   お客の 遠回しな 言葉から ほしい 物を 考えて、棚から 取って 渡す。待たせると 帰る
export const B7_GOODS = [
  { k: 'sword', n: 'よく切れる剣', s: 'mon:jq_sword' }, { k: 'flowers', n: '白い花たば', s: 'mon:jq_flowers' }, { k: 'candle', n: 'ろうそく', s: 'mon:jq_candle' }, { k: 'puppet', n: 'お人形', s: 'mon:jq_puppet' },
  { k: 'drum', n: '大きなたいこ', s: 'mon:jq_drum' }, { k: 'bucket', n: '木のおけ', s: 'mon:c9cd_bucket' }, { k: 'kite', n: 'たこ', s: 'mon:jq_kite_r' }, { k: 'ball', n: '赤いボール', s: 'mon:jq_ball_r' },
];
export const B7_SHELF = B7_GOODS.map((_, i) => at(33 + i * 2, 30.6));
export const B7_SLOT = [at(45, 32.6), at(41, 32.6), at(37, 32.6)];
const B7_DOOR = at(54, 32.6);
export const B7_WANT = [
  { w: 'candle', s: 'farmer', t: 'となりの村まで、夜道を歩くんだ。\n足元が、見えなくてねえ…。' },
  { w: 'candle', s: 'boy', t: '今日で、八つ！\nケーキはあるのに、「ふーっ」てする物が、ない！' },
  { w: 'flowers', s: 'merchant', t: '今日は、結婚記念日でね。\n…さっき、思い出したんだ。どうしよう。' },
  { w: 'flowers', s: 'girl', t: 'ミツバチさんが、遊びに来るの。\n何を出したら、喜ぶかなあ。' },
  { w: 'bucket', s: 'woman', t: 'うちはね、雨の日は、\n家の中でも、雨がふるのよ。' },
  { w: 'bucket', s: 'boy', t: '金魚を、おひっこしさせたいんだ。\n水ごと、ね。' },
  { w: 'puppet', s: 'woman', t: 'むすめが、一人でお茶会をしてるの。\nお客さんの席が、空いててねえ。' },
  { w: 'drum', s: 'woman', t: 'うちの人、朝、全然起きないの。\n耳元で、どーんと、いきたいわ。' },
  { w: 'drum', s: 'bard', t: '祭りの行列に、音がないんだ。\nこのままだと、ただの、散歩だよ。' },
  { w: 'kite', s: 'oldman', t: 'ええ風じゃのう。\n何か、こう、空へ、上げたいのう。' },
  { w: 'ball', s: 'girl', t: 'うちの犬、丸い物を見ると、\nわんわん、追いかけるの。' },
  { w: 'ball', s: 'boy', t: '今日の遊びは、投げて、打って、走るやつ！\nでも、投げる物がない！' },
  { w: 'sword', s: 'farmer', t: '畑のツルが、ふとくて、かたくて。\nこう、すぱっと、いきたいんだ。' },
];
const B7_LAST = { w: 'smile', s: 'elder', t: '買い物じゃ、ないのよ。\nだれかに、にこっと、してほしくてねえ。' };
const B7_NG = ['うーん、ちょっと、ちがうかねえ。', 'えっ、これで、どうしろと…？', 'ありが…とう？　いや、いらないかな。'];
const B7_ALL = 8;
export const B7_RANK = [[8, '伝説の店長の店'], [6, '名店長の店'], [4, 'まあまあ商店'], [0, 'ずっこけ商店']];
const b7 = {
  area: [32, 29, 26, 8],
  init(g) { g.st = { ph: 'idle' }; },
  hide: (g) => (g.st.ph === 'idle' ? [] : b7hide()),
  cmd(g, c, run, k) {
    if (c !== 'start' || g.st.ph !== 'idle') return;
    const seen = new Set();
    const list = k.rng.shuffle(B7_WANT).filter((o) => !seen.has(o.w) && seen.add(o.w)).slice(0, B7_ALL - 1);
    g.st = { ph: 'open', t: 0, list: [...list.map((o) => ({ ...o })), { ...B7_LAST }], cs: [], next: 0, sold: 0, bad: 0, hold: new Map(), long: k.line('salaryman', 'parttimer') ? 1.35 : 1, seq: 0 };
    g.live = true;
    k.sfx('door'); k.say('いらっしゃいませー！　開店です！\n（棚で調べると、品物を持てる）', 3200);
  },
  tick(g, dt, k) {
    const st = g.st;
    if (st.ph === 'idle') { if (g.os.qvAgain === g.id && !st.asked) { st.asked = true; b7.cmd(g, 'start', null, k); } return; }
    st.t += dt;
    for (const [sid] of st.hold) if (!g.people.some((s) => s.id === sid)) st.hold.delete(sid);
    // お客が 入って くる（2人 いじょうで 遊ぶ 時は、いちどに 2人・4人なら 3人まで）
    const room = Math.min(3, g.people.length >= 4 ? 3 : g.people.length >= 2 ? 2 : 1);
    const now = st.cs.filter((c) => !c.out);
    if (st.next < B7_ALL && now.length < room && st.t > 1500 && !(st.gap > 0)) {
      const slot = B7_SLOT.findIndex((_, i) => !now.some((c) => c.slot === i));
      if (slot >= 0) { st.cs.push({ id: st.seq++, ...st.list[st.next++], x: B7_DOOR.x, y: B7_DOOR.y, slot, wait: 0, max: 30000 * st.long, out: false }); st.gap = 1200; k.sfx('door'); }
    }
    st.gap = Math.max(0, (st.gap || 0) - dt);
    for (const c of st.cs) {
      const to = c.out ? B7_DOOR : B7_SLOT[c.slot], d = dist(c, to), sp = 3.4 * dt / 1000;
      if (d > sp) { c.x += (to.x - c.x) / d * sp; c.y += (to.y - c.y) / d * sp; c.dir = to.x < c.x ? 'left' : 'right'; continue; }
      c.x = to.x; c.y = to.y;
      if (c.out) { c.gone = true; continue; }
      c.dir = 'up'; c.here = true;
      c.wait += dt;
      if (c.wait > c.max) { c.out = true; st.bad++; k.sfx('cancel'); k.pop(c.x, c.y, 'もう、いいです…', 1600); }
    }
    st.cs = st.cs.filter((c) => !c.gone);
    if (st.next >= B7_ALL && !st.cs.length) b7End(g, k);
  },
  objs(g) {
    const st = g.st;
    if (st.ph === 'idle') return [];
    const out = B7_GOODS.map((o, i) => ({ id: `sh${i}`, s: o.s, x: B7_SHELF[i].x, y: B7_SHELF[i].y, z: 0.35 }));
    B7_SHELF.forEach((p, i) => out.push({ id: `box${i}`, s: 'mon:jq_box', x: p.x, y: p.y - 0.05 }));
    for (const c of st.cs) out.push({ id: `c${c.id}`, s: c.s, x: c.x, y: c.y, d: c.dir });
    for (const [sid, i] of st.hold) { const s = g.people.find((q) => q.id === sid); if (s) out.push({ id: `h${sid}`, s: B7_GOODS[i].s, x: s.x, y: s.y, z: 1.35, on: sid }); }
    return out;
  },
  perHud: true,
  hud(g, k, s) {
    const st = g.st;
    if (st.ph === 'idle' || !s) return {};
    const t = '一日店長', n = `売れた ${st.sold}/${B7_ALL}`;
    const c = st.cs.filter((o) => o.here && !o.out).sort((a, b) => dist(a, s) - dist(b, s))[0];
    if (!c) return { t, n, s: 'お客さんを、待とう' };
    const r = 1 - c.wait / c.max, h = st.hold.get(s.id);
    return { t, n, s: `「${c.t}」${h !== undefined ? `\n（持っている物：${B7_GOODS[h].n}）` : ''}`, g: r, c: r < 0.3 ? '#ff5a3a' : '#7ad86a' };
  },
  use(g, s, p, k) {
    const st = g.st;
    if (st.ph !== 'open') return false;
    const h = st.hold.get(s.id);
    const c = pick(st.cs.filter((o) => o.here && !o.out), s, p, 1.3);
    if (c) {
      const ok = c.w === 'smile' ? h === undefined : h !== undefined && B7_GOODS[h].k === c.w;
      if (ok) {
        st.sold++; c.out = true; if (h !== undefined) st.hold.delete(s.id);
        k.sfx('item'); k.pop(c.x, c.y, c.w === 'smile' ? 'まあ…！　いい笑顔。\n来て、よかったわ' : k.rng.pick(['これ、これ！　ありがとう！', 'まさに、これだよ！', 'すごい、なぜ分かったの！？']), 1900);
      } else if (h === undefined) k.pop(c.x, c.y, '…（じーっ）', 900);
      else { c.wait += c.max * 0.22; k.sfx('buzz'); k.pop(c.x, c.y, c.w === 'smile' ? '物は、いらないの。\n…手ぶらで、おいで？' : k.rng.pick(B7_NG), 1800); }
      return true;
    }
    const o = pick(B7_SHELF.map((q, i) => ({ i, ...q })), s, p, 1.25);
    if (!o) { if (h !== undefined) { st.hold.delete(s.id); k.sfx('cancel'); return true; } return false; }
    if (h === o.i) { st.hold.delete(s.id); k.sfx('cancel'); } else { st.hold.set(s.id, o.i); k.sfx('select'); }
    return true;
  },
};
const b7hide = hideIn('overworld', [33, 29, 24, 6], []);
export const b7Rank = (n) => B7_RANK.find(([m]) => n >= m)[1];
function b7End(g, k) {
  const st = g.st, G = who('b7'), n = st.sold;
  st.ph = 'end';
  if (n < 3) {
    g.live = false;
    k.all([...S(G, `えーと…売れたのは、${n}つ？\nだ、大丈夫。わしの初日は、ゼロだった。`, '「何に使うのか」を考えると、いいよ。\nもう一回、やってみるかい？'), ['call', () => { g.st = { ph: 'idle' }; }]]);
    return;
  }
  const rank = b7Rank(n);
  k.finish([
    ...S(G, `どれどれ…${B7_ALL}人中、${n}人！\n${n >= 8 ? 'ぜ、全員！？　わしの、十年ぶんだ！' : n >= 6 ? 'すごい！　わしより、うまい！' : 'うんうん、上出来だ！'}`, 'お客さんの「言わない気持ち」が、\n分かったんだねえ。', `よーし、店の名前を変えるぞ！\n今日から、うちは「${rank}」だ！`),
    ...N(`店の看板が、「${rank}」になった！`),
    ['call', (run) => { const c = run.owner.char; c.quests = c.quests || {}; if (n > (Number(c.quests.qb7n) || 0)) c.quests.qb7n = n; }],
    ...S(G, 'ほら、お給料だ。…腰？\nおどろいたら、なおっちゃったよ！'),
  ]);
}

// ═════════════ b8 流れ星つかまえ隊（ホシフル村・夜）═════════════
//   地面の 光の 輪に 落ちて くる 星を、走って 受ける（60びょう）。金は 3点・青の いたずら星は 1点 へる
const V = PLACES.village;
export const B8_AREA = [V.x + 3, V.y + 7, V.w - 7, V.h - 9];
export const B8_MS = 60000, B8_FALL = 2600;
export const b8Goal = (people, miss = 0) => Math.max(6, 11 + (Math.min(5, people) - 1) * 5 - miss * 3);
const WISH = ['明日も、晴れますように', 'おねしょ、ばれませんように', '足が、速くなりますように', 'ばあちゃんが、長生きしますように', 'ポチが、しゃべりますように', 'おかわりが、できますように', 'なくした、くつした、出てこい', '背が、のびますように', 'にんじんが、消えますように', '家族が、なかよしでいますように'];
const b8 = {
  area: [V.x, V.y, V.w, V.h],
  init(g) { g.st = { ph: 'idle' }; },
  hide: (g) => (g.st.ph === 'go' ? [QB_BY_ID.b8.npc] : []),
  cmd(g, c, run, k) {
    if (c !== 'start' || g.st.ph !== 'idle') return;
    const miss = Number(k.get('m')) || 0;
    if (!g.tiles) {
      const [x, y, w, h] = B8_AREA, m = MAPS.overworld, solid = new Set(m.npcs.filter((n) => n.solid).map((n) => `${Math.floor(n.x)},${Math.floor(n.y)}`));
      g.tiles = [];
      for (let ty = y; ty < y + h; ty++) for (let tx = x; tx < x + w; tx++) if (k.free(tx, ty) && !solid.has(`${tx},${ty}`)) g.tiles.push(at(tx, ty));
    }
    g.st = { ph: 'go', t: 0, next: 1800, stars: [], pt: 0, seq: 0, goal: b8Goal(g.people.length, miss), wide: k.line('ballplayer', 'ninja') ? 1.5 : 1.1, wish: k.rng.shuffle(WISH) };
    g.live = true;
    k.sfx('horn'); k.say('流れ星、スタート！\n地面の、光の輪へ走れ！', 2400);
  },
  tick(g, dt, k) {
    const st = g.st;
    if (st.ph === 'idle') { if (g.os.qvAgain === g.id && !st.asked) { st.asked = true; b8.cmd(g, 'start', null, k); } return; }
    st.t += dt; st.next -= dt;
    const n = Math.min(5, g.people.length);
    if (st.next <= 0 && st.t < B8_MS - 2000 && k.parts.length) {
      st.next = (2100 - Math.min(700, st.t / 60)) / (0.55 + n * 0.45);
      const s = k.rng.pick(k.parts);
      const near = g.tiles.filter((p) => { const d = dist(p, s); return d > 2 && d < 8 && !st.stars.some((o) => dist(o, p) < 2); });
      if (near.length) { const r = k.rng.next(); const kind = r < 0.12 ? 'g' : r < 0.28 && st.t > 8000 ? 'b' : 'y'; st.stars.push({ id: st.seq++, ...k.rng.pick(near), k: kind, t: 0 }); k.sfx('tone:1400:0.12'); }
    }
    for (const o of st.stars) {
      o.t += dt;
      const s = o.t > B8_FALL * 0.72 && k.near(o.x, o.y, st.wide);
      if (s) {
        o.got = true;
        if (o.k === 'b') { st.pt = Math.max(0, st.pt - 1); k.sfx('buzz'); k.pop(o.x, o.y, 'べろべろばー！', 1200); } else {
          st.pt += o.k === 'g' ? 3 : 1;
          k.sfx(o.k === 'g' ? 'sparkle' : 'item');
          k.pop(o.x, o.y, o.k === 'g' ? '大当たり！！' : `「${st.wish[st.seq % st.wish.length]}」`, 1500);
        }
      } else if (o.t > B8_FALL + 650) { o.got = true; if (o.k !== 'b') k.pop(o.x, o.y, 'ぽふっ…', 700); }
    }
    st.stars = st.stars.filter((o) => !o.got);
    if (st.t >= B8_MS) b8End(g, k);
  },
  objs(g) {
    const st = g.st;
    if (st.ph !== 'go') return [];
    return st.stars.flatMap((o) => [
      { id: `r${o.id}`, s: 'mon:qv_f_ring', x: o.x, y: o.y + 0.15 },
      { id: `s${o.id}`, s: `mon:qv_star_${o.k}`, x: o.x, y: o.y, z: Math.max(0.15, 9 * (1 - o.t / B8_FALL)), k: 1 },
    ]);
  },
  hud(g) {
    const st = g.st;
    if (st.ph !== 'go') return {};
    return { t: '流れ星つかまえ隊', n: `${st.pt}/${st.goal}`, g: 1 - st.t / B8_MS, c: st.pt >= st.goal ? '#7ad86a' : '#ffd86a', s: `残り${Math.max(0, Math.ceil((B8_MS - st.t) / 1000))}秒${st.pt >= st.goal ? '　もう大丈夫！　もっと取ろう！' : ''}` };
  },
};
function b8End(g, k) {
  const st = g.st, W = who('b8');
  const look = ['look', QB_BY_ID.b8.spot[0] + 0.5, QB_BY_ID.b8.spot[1] + 0.5]; // 遠くまで 走って いても、話す ネルが 見える
  g.live = false;
  if (st.pt < st.goal) {
    k.put_('m', Math.min(3, (Number(k.get('m')) || 0) + 1));
    st.ph = 'end';
    k.all([look, ...S(W, `${st.pt}こ、つかまえた！　おしい！\nあと、ちょっとだったね。`, '今度は、もう少し、ゆっくりでって、\nお星さまに、お願いしておくね。'), ['look'], ['call', () => { g.st = { ph: 'idle' }; }]]);
    return;
  }
  st.ph = 'end';
  k.finish([
    look, ['sfx', 'sparkle'],
    ...S(W, `すごーい！　${st.pt}点ぶんも！\nびんに入れると…わあ、ランプみたい！`, 'ねえ、知ってる？　流れ星ってね、\nだれかのお願いを、運んでる途中なんだって。'),
    ['choice', 'ネルが、じっと見ている。', ['「お願いは、届けてあげようか」', '「ネルのお願いは？」'], [
      S(W, 'うん！　朝になったら、にがしてあげるの。\nそれまで、わたしの部屋の明かりね。'),
      S(W, '…あのね。みんなで、走れますように。\n…あっ、もう、かなってた。'),
    ]],
    ...S(W, 'ふわあ…。あれ？　なんだか…\nまぶたが…お星さまみたいに…落ち…'),
    ...N('ネルは、立ったまま、ねむってしまった！', '（つかまえた星が一つ、そりを引っ張ってきた。\n「送っていくよ」と、言っているみたいだ）'),
    ['look'],
    ['call', (run) => { delete run.owner.char.quests?.qb8m; }],
  ]);
}

// ═════════════ b9 消えた湯おけ（温泉の里ユノハ）═════════════
//   証拠を 3つ 見つける → 3人の 話の「おかしい 所」に、証拠を つきつける
export const B9_CLUES = [
  { ...at(94, 80), n: '雪の上の、げたのあと', look: 'げたのあとが、外の卵売り場まで続いている。\n…行きが十歩、帰りも十歩。帰りは、少し深い。', bag: 'げたのあと' },
  { ...at(108, 86), n: '毛の付いた手ぬぐい', look: '手ぬぐいだ。茶色い毛が、びっしり。\n…ミカンのにおいもする。', bag: '毛だらけの手ぬぐい' },
  { ...at(99, 87), n: 'おけを引きずったあと', look: '地面に、丸い物を引きずった、すじ。\nゴロゴロ、ガラガラ、さぞ、うるさかっただろう。', bag: 'おけを引きずったあと' },
];
export const B9_WHO = [
  { ...at(97, 82), n: '湯治の客ドテラ', s: 'onsen_m', lines: ['朝から、ずーっと、湯につかっとった。', '外へは、一歩も、出とらんぞ。', 'わしは今、食べすぎに気をつけとるんじゃ。'], bad: 1, clue: 0,
    ok: ['げ、げたのあと！？　うっ…！', 'す、すまん！　温泉卵を、食べに行った！\n…十こ。…お医者様には、内緒に…！', '帰りのあとが深いのは、\n…卵のぶん、重くなったからじゃ。'] },
  { ...at(96, 84), n: 'おばあさんのキク', s: 'onsen_granny', lines: ['夕べは、早くに、ねましたよ。', 'しーんと静かで、何の音も、しなくてねえ。', '湯おけ？　はて、見てませんねえ。'], bad: 1, clue: 2,
    ok: ['え？　ゴロゴロ、ガラガラ？　…え？', '…え？　もう少し、大きい声で…。', 'ああ！　わたし、耳が遠いんでしたよ。\nおほほほ。じゃあ、鳴ってたんですねえ。'] },
  { ...at(102, 84), n: '見習いのサスケ', s: 'boy', lines: ['ゆ、湯おけなんて、知りません！', '動物なんて、絶対、見てません！', 'ミ、ミカンも、あげてません！'], bad: 1, clue: 1, real: true,
    ok: ['そ、その手ぬぐいは…！', '（…だれも、「動物」なんて、聞いていない）'] },
];
const b9 = {
  area: [88, 74, 26, 21],
  init(g) { g.st = { solved: [false, false, false], on: false }; },
  objs(g, k) {
    const b = k.bits(), out = [];
    B9_CLUES.forEach((c, i) => { if (!(b & (1 << i))) out.push({ id: `cl${i}`, s: 'mon:lab_glint', x: c.x, y: c.y, z: 0.1 }); });
    if (g.st.on) B9_WHO.forEach((w, i) => out.push({ id: `w${i}`, s: w.s, x: w.x, y: w.y, d: 'down' }));
    return out;
  },
  hud(g, k) {
    const n = [1, 2, 4].filter((v) => k.bits() & v).length;
    if (g.st.on) return { t: '話の食い違いを、つきつけろ！', n: `${g.st.solved.filter(Boolean).length}/3`, s: '3人に、話を聞こう' };
    return { t: '証拠探し', n: `${n}/3`, s: n < 3 ? 'キラッと光る所を、調べよう' : '証拠がそろった！　ユズの所へ' };
  },
  // まだ 見破って いない 人の 頭の 上に「？」
  tick(g, dt, k) {
    if (g.st.on) B9_WHO.forEach((w, i) => { if (!g.st.solved[i] && !g.pops.some((p) => p.w === i)) g.pops.push({ x: w.x, y: w.y, text: '？', t: 1200, w: i }); });
    else if (g.pops.length) g.pops = g.pops.filter((p) => p.w === undefined);
  },
  cmd(g, c, run, k) {
    if (c !== 'start' || g.st.on || [1, 2, 4].some((v) => !(k.bits() & v))) return;
    g.st.on = true;
    k.sfx('encounter');
    const t = k.nowLine('shonen_tantei', 'police', 'reikai_tantei');
    k.say(t ? `${t.name}「一人は、聞かれていない事まで、\n話しているみたいだ…」` : '3人の話には、証拠と合わない所がある…', 4200);
  },
  use(g, s, p, k) {
    const b = k.bits();
    const i = B9_CLUES.findIndex((c, n) => !(b & (1 << n)) && pick([c], s, p, 1.1));
    if (i >= 0) {
      const c = B9_CLUES[i];
      return k.run([['sfx', 'sparkle'], ...N(c.look), ['call', () => { k.addBit(1 << i); }], ...N(`証拠「${c.n}」を、手帳に書いた！`)], s);
    }
    if (!g.st.on) return false;
    const w = pick(B9_WHO.map((q, n) => ({ n: n, x: q.x, y: q.y })), s, p, 1.2);
    if (!w) return false;
    return b9Talk(g, k, s, w.n);
  },
};
function b9Talk(g, k, s, i) {
  const w = B9_WHO[i], st = g.st;
  if (st.solved[i]) return k.run(S(w.n, w.real ? '…ごめんなさい。' : i === 0 ? '卵の事は…しーっ、じゃぞ。' : 'え？　おけ？　…おけら？'), s);
  const wrongLine = S(w.n, 'それの、どこが、おかしいのじゃ？'.replace('じゃ', i === 0 ? 'じゃ' : i === 1 ? 'です' : 'です'));
  return k.run([
    ...S(w.n, ...w.lines),
    ['choice', 'おかしいのは、どの話？', [...w.lines, '（もう少し、考える）'], [
      ...w.lines.map((_, n) => (n !== w.bad ? [...wrongLine, ...N('（証拠と、比べてみよう）')] : [
        ['choice', `「${w.lines[n]}」に、何をつきつける？`, [...B9_CLUES.map((c) => c.bag), '（やっぱり、やめる）'], [
          ...B9_CLUES.map((c, m) => (m !== w.clue ? [...S(w.n, ['「それ」と、何の関係が…？', 'はて？', '…？　それは、ぼく、知りません。'][i]), ...N(`（「${c.bag}」では、なさそうだ）`)] : [
            ['sfx', 'encounter'], ['flash'], ...N(`${nameOf(s)}は、「${c.bag}」を、つきつけた！`), ...S(w.n, ...w.ok),
            ['call', () => { st.solved[i] = true; g.pops = g.pops.filter((p) => p.w !== i); if (st.solved.every(Boolean)) b9End(g, k); else k.say(`食い違いを、見破った！（${st.solved.filter(Boolean).length}/3）`, 2600); }],
          ])), []]],
      ])), []]],
  ], s);
}
function b9End(g, k) {
  const Y = who('b9'), K = '見習いのサスケ';
  const p = B9_WHO[2];
  k.finish([
    ...S(Y, 'では、犯人は…サスケ、あなたなの？'),
    ...S(K, '…ごめんなさい！　雪の中で、\n子ザルたちが、ふるえてたんだ。', '湯おけに、お湯を入れたら、\nおふろにも、ベッドにもなるから…。\n三十びき、いたから…三十こ…。'),
    ...N('キーキー！　…ちゃぷん。'),
    ['look', p.x - 2, p.y - 2],
    ...[0, 1, 2, 3].flatMap((i) => [['actor', `qs_o${i}`, { sprite: 'mon:c9cd_bucket', x: p.x - 5 + i * 1.6, y: p.y - 1.3 }], ['actor', `qs_m${i}`, { sprite: 'monkey', x: p.x - 5 + i * 1.6, y: p.y - 1.45, lift: 0.5 }]]),
    ...N('湯おけが、ぷかぷか、ゆれている。\n中には、手ぬぐいを頭に乗せた、子ザルが一ぴきずつ！'),
    ...S('はだかのお客さんたち', '…か、かわいい。', '…おれ、寒くなくなってきた。'),
    ...S(Y, 'サスケ。…なんで、早く言わないの！\nここは、温泉の里よ？　だれが来たって、\n「いらっしゃいませ」でしょ！'),
    ...S(K, '…！　うん！'),
    ...N('二十九ひきは、体が温まると、山へ帰っていった。\n一ぴきだけ、おけの中で、ぐっすりねている…。'),
    ...[0, 1, 2, 3].flatMap((i) => [['remove', `qs_o${i}`], ['remove', `qs_m${i}`]]), ['look'],
    ...S(Y, 'この子は、うちの子にします！\nお礼に、湯の底から出てきた、これを。\n…温めると、何か、生まれるみたいです。'),
  ]);
}

// ═════════════ b10 つぶれそうな、ジュース屋台（王都サファラ）═════════════
//   材料 6つから 3つ（同じ 物も よい）。3人の 好みは 顔と 言葉から 考える。だれも 0 に ならず、合計 6点で 合格
const J = JUICE_NAMES;
//   味 [あまい, すっぱい, からい, まろやか, ふしぎ]
export const B10_TASTE = [[1, 1, 0, 0, 0], [0, 2, 0, 0, 0], [1, 0, 0, 2, 0], [0, 0, 0, 0, 2], [0, 0, 2, 0, 0], [2, 0, 0, 0, 0]];
export const B10_JUDGE = [
  { n: '甘党の将軍ドルマ', s: 'safara_guard', like: 0, hate: 2, hint: 'わしは、こう見えて…いや、何でもない。\n（ポケットから、あめが見えている）', say: ['…苦い顔', 'む…。もっと、こう…子どものころの味が…', 'ほう、よいな。わるくない。', 'あまーい！！　…こほん。見事である。'] },
  { n: '目がさめない学者', s: 'hassan', like: 1, hate: 3, hint: 'ふわあ…。徹夜が続いていてね。\nこう、きゅーっと、目がさめる物がほしい。', say: ['…ぐう。', '…ん？　今、何か、飲んだかな…。', 'おっ、少し、目がさめた！', 'すっぱーーい！！　目が、全開だ！'] },
  { n: '踊り子のファナ', s: 'desert_girl2', like: 2, hate: 0, hint: '本番の前は、体が燃えるような物を、\n一気に飲むのが、わたしの決まり！', say: ['…ねむくなっちゃう味。', 'うーん、火が足りないわ、火が。', 'いい感じに、熱くなってきた！', 'からーーい！　最高！　おどるわよー！'] },
  { n: 'ねこ舌の大臣補佐', s: 'desert_elder', like: 3, hate: 2, hint: 'わたしは、何事も、おだやかなのが好きでね。\nとげとげしいのは、どうも…。', say: ['…し、舌が…。', '悪くはないが…角が、立っておるな。', 'うむ、優しい味だ。', 'まろやか…。まるで、赤ん坊の寝顔だ…。'] },
  { n: '旅の変わり者ペルペ', s: 'peddler', like: 4, hate: 0, hint: '世界中の飲み物は、もう飲みあきたね。\n「何これ！？」って、言わせてごらんよ。', say: ['ふつう。ふつう、ふつう、ふつう。', 'ふーん。…で？', 'おっ？　なんだい、今の後味は。', '何これ！？　何これ！？　おかわり！'] },
];
export function b10Heart(j, mix) {
  const t = [0, 0, 0, 0, 0];
  for (const i of mix) B10_TASTE[i].forEach((v, k) => { t[k] += v; });
  const q = B10_JUDGE[j];
  return Math.max(0, Math.min(3, t[q.like] - (t[q.hate] >= 3 ? 1 : 0)));
}
export const b10Ok = (js, mix) => { const h = js.map((j) => b10Heart(j, mix)); return h.every((v) => v >= 1) && h.reduce((a, b) => a + b, 0) >= 5; };
export const B10_MIXES = [];
for (let a = 0; a < 6; a++) for (let b = a; b < 6; b++) for (let c = b; c < 6; c++) B10_MIXES.push([a, b, c]);
const B10_TRIOS = [];
for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) for (let c = b + 1; c < 5; c++) if (B10_MIXES.filter((m) => b10Ok([a, b, c], m)).length >= 3) B10_TRIOS.push([a, b, c]);
export { B10_TRIOS };
export const B10_TAN = [[34, 94], [37, 93], [44, 93], [47, 94], [33, 97], [47, 97]].map(([x, y]) => at(x, y));
export const B10_POT = at(40, 94), B10_SEAT = [at(37, 97), at(40, 98), at(43, 97)];
const b10 = {
  area: [28, 86, 26, 16],
  init(g, k) {
    let i = Number(k.get('j')) || 0;
    if (!i) { i = k.rng.int(1, B10_TRIOS.length); k.put_('j', i); }
    g.st = { js: B10_TRIOS[(i - 1) % B10_TRIOS.length], pot: [], hold: new Map(), tries: 0, last: null };
    g.live = true;
  },
  hide: () => b10hide(),
  tick(g) { for (const [sid] of g.st.hold) if (!g.people.some((s) => s.id === sid)) g.st.hold.delete(sid); },
  objs(g) {
    const st = g.st;
    const out = B10_TAN.flatMap((p, i) => [{ id: `t${i}`, s: 'mon:c9cd_bucket', x: p.x, y: p.y }, { id: `f${i}`, s: `mon:qv_fr_${i}`, x: p.x, y: p.y + 0.02, z: 0.75 }]);
    out.push({ id: 'pot', s: st.pot.length ? 'mon:jq_pot_lit' : 'mon:jq_pot', x: B10_POT.x, y: B10_POT.y });
    st.pot.forEach((i, n) => out.push({ id: `p${n}`, s: `mon:qv_fr_${i}`, x: B10_POT.x - 0.8 + n * 0.8, y: B10_POT.y + 0.05, z: 1.75 }));
    st.js.forEach((j, n) => { out.push({ id: `j${n}`, s: B10_JUDGE[j].s, x: B10_SEAT[n].x, y: B10_SEAT[n].y, d: 'up' }); if (st.last) for (let h = 0; h < st.last[n]; h++) out.push({ id: `h${n}${h}`, s: 'mon:jq_note_y', x: B10_SEAT[n].x - 0.4 + h * 0.4, y: B10_SEAT[n].y + 0.02, z: 1.7 }); });
    for (const [sid, i] of st.hold) { const s = g.people.find((q) => q.id === sid); if (s) out.push({ id: `c${sid}`, s: `mon:qv_fr_${i}`, x: s.x, y: s.y, z: 1.35, on: sid }); }
    return out;
  },
  perHud: true,
  hud(g, k, s) {
    const h = s && g.st.hold.get(s.id);
    return { t: 'ジュースの屋台', n: `なべ ${g.st.pot.length}/3`, s: h !== undefined ? `「${J[h].full}」を持っている。なべへ！` : g.st.pot.length === 3 ? `「${juiceName(g.st.pot)}」ができた！　ナツメに教えよう` : s && (() => { const i = B10_TAN.findIndex((p) => dist(p, s) < 1.6); return i >= 0 ? `${J[i].full}：${J[i].taste}` : null; })() || 'お客さんに、話を聞いてみよう' };
  },
  use(g, s, p, k) {
    const st = g.st, h = st.hold.get(s.id);
    const n = B10_SEAT.findIndex((q) => pick([q], s, p, 1.2));
    if (n >= 0) return k.run(S(B10_JUDGE[st.js[n]].n, B10_JUDGE[st.js[n]].hint), s);
    if (pick([B10_POT], s, p, 1.5)) {
      if (h !== undefined) {
        if (st.pot.length >= 3) { k.pop(B10_POT.x, B10_POT.y, 'もう、いっぱい！', 1000); return true; }
        st.pot.push(h); st.hold.delete(s.id); st.last = null;
        k.sfx('splash'); k.pop(B10_POT.x, B10_POT.y, ['ぽちゃん！', 'とぷん！', 'ぼこぼこ…！'][st.pot.length - 1], 1000);
        return true;
      }
      if (!st.pot.length) { k.pop(B10_POT.x, B10_POT.y, '（ただの、お湯だ）', 1100); return true; }
      return k.run([['choice', `「${juiceName(st.pot)}」を、どうする？`, ['そのまま', 'すてて、作り直す'], [[], [['call', () => { st.pot = []; st.last = null; k.sfx('splash'); }]]]]], s);
    }
    const o = pick(B10_TAN.map((q, i) => ({ i, ...q })), s, p, 1.15);
    if (!o) return false;
    if (h === o.i) st.hold.delete(s.id); else st.hold.set(s.id, o.i);
    k.sfx('select'); k.pop(s.x, s.y, J[o.i].full, 900);
    return true;
  },
  // 待って いる 人に 話した: 3つ 入って いれば 味見
  cmd(g, c, run, k) {
    if (c !== 'talk' || g.st.pot.length < 3 || g.st.tasting) return;
    g.st.tasting = true;
    g.after = b10Taste(g, k);
  },
};
b10.tick = ((f) => (g, dt, k) => { f(g); if (g.after && k.all(g.after)) g.after = null; })(b10.tick);
const b10hide = hideIn('south', [31, 92, 19, 8], [QB_BY_ID.b10?.npc]);
function b10Taste(g, k) {
  const st = g.st, name = juiceName(st.pot), hs = st.js.map((j) => b10Heart(j, st.pot)), good = b10Ok(st.js, st.pot), M = who('b10');
  const pro = k.line('cook', 'patissier');
  st.tries++;
  const steps = [
    ...S(M, `できた！　名前は…\n「${name}」！　…すごい名前。`, 'お客さーん！　味見を、お願いします！'),
    ['call', () => { st.last = hs; }], ['look', 40.5, 96.5],
    ...st.js.flatMap((j, n) => S(`${B10_JUDGE[j].n}（${'♥'.repeat(hs[n]) || 'ハートなし'}）`, B10_JUDGE[j].say[hs[n]])),
    ['look'],
  ];
  if (!good) {
    const worst = hs.indexOf(Math.min(...hs));
    return [
      ...steps,
      ...S(M, st.tries === 1 ? 'うーん、もう少し！\nみんな、味の好みが、ちがうみたい。' : 'おしい！　だれかを喜ばせると、\nだれかが、しぶい顔。…難しいね。'),
      ...(pro ? S(pro.name, `${B10_JUDGE[st.js[worst]].n}は、「${['あまい', 'すっぱい', 'からい', 'まろやかな', '不思議な'][B10_JUDGE[st.js[worst]].like]}味」が好きと見た。`) : N(`（三人とも、ハートが1つ以上。\n合わせて5つ以上で、合格だ。今は${hs.reduce((a, b) => a + b, 0)}つ）`)),
      ['call', () => { st.pot = []; st.tasting = false; }],
    ];
  }
  const code = [...st.pot].sort().reduce((a, v) => a * 6 + v, 1);
  k.finish([
    ...steps,
    ...S('三人のお客さん', '…おいしい！！'),
    ...S(M, 'い、今、おいしいって…！\n三人とも…！　う、うわーん！', 'わたし、お店、続ける！\nこのジュースを、看板にする！'),
    ...N(`「${name}」が、屋台の看板商品になった！`),
    ['call', (run) => { const c = run.owner.char; c.quests = c.quests || {}; c.quests.qb10n = code; delete c.quests.qb10j; }],
  ]);
  return null;
}

// ═════════════ b11 暴れトロッコを止めろ（鉱山の町カナトコ）═════════════
//   トロッコは 交差点の 矢印の 板の 方へ 曲がる。板は 調べると 回る・トロッコが 通っても 回る。わらの山へ 3台
//   交差点の 図:  A─E─B        A(111,37) E(115,37) B(119,37)
//               │  │  │
//          W─ D─F─C ─H       D(111,45) F(115,45) C(119,45) H わらの山（125,45）・W 西の 道（101,45）
export const B11_NODE = { A: at(111, 37), E: at(115, 37), B: at(119, 37), D: at(111, 45), F: at(115, 45), C: at(119, 45), H: at(125, 45), W: at(101, 45) };
export const B11_EDGE = { A: { r: 'E', d: 'D' }, E: { l: 'A', r: 'B', d: 'F' }, B: { l: 'E', d: 'C' }, D: { u: 'A', r: 'F', l: 'W' }, F: { l: 'D', u: 'E', r: 'C' }, C: { l: 'F', u: 'B', r: 'H' }, W: { r: 'D' }, H: {} };
export const B11_SIGNS = ['A', 'E', 'B', 'D', 'F', 'C'];
const TURN = ['u', 'r', 'd', 'l'];
const DIR = { u: 'up', d: 'down', l: 'left', r: 'right' };
const BACK = { u: 'd', d: 'u', l: 'r', r: 'l' };
export const b11Next = (n, d) => { let i = TURN.indexOf(d); for (let k = 0; k < 4; k++) { i = (i + 1) % 4; if (B11_EDGE[n][TURN[i]]) return TURN[i]; } return d; };
const B11_CARTS = [{ from: 'W', sp: 3.0 }, { from: 'A', sp: 3.7 }, { from: 'B', sp: 4.4 }];
const b11 = {
  area: [98, 36, 34, 25],
  init(g) { g.st = { ph: 'idle' }; },
  hide: (g) => (g.st.ph === 'idle' ? [] : b11hide()),
  cmd(g, c, run, k) {
    if (c !== 'start' || g.st.ph !== 'idle') return;
    g.st = { ph: 'go', t: 0, sign: {}, cart: null, n: 0, gap: 2200, whistle: !!k.line('railman') };
    // わらの山へ まっすぐ 行く 向きから は 始めない
    for (const s of B11_SIGNS) { const ds = Object.keys(B11_EDGE[s]).filter((d) => !(s === 'C' && d === 'r')); g.st.sign[s] = k.rng.pick(ds); }
    g.live = true;
    k.say('トロッコが、西から来るぞ！\n矢印の板を回して、わらの山へ！', 3000);
  },
  tick(g, dt, k) {
    const st = g.st;
    if (st.ph === 'idle') { if (g.os.qvAgain === g.id && !st.asked) { st.asked = true; b11.cmd(g, 'start', null, k); } return; }
    if (!st.cart) {
      st.gap -= dt;
      if (st.gap > 0) return;
      const c = B11_CARTS[st.n], p = B11_NODE[c.from];
      const d = c.from === 'W' ? 'r' : st.sign[c.from];
      st.cart = { x: p.x, y: p.y, from: c.from, to: B11_EDGE[c.from][d], d, sp: c.sp * (g.people.length > 1 ? 1.15 : 1), t: 0, slow: st.whistle ? 6000 : 0 };
      k.sfx('train');
      if (st.whistle) k.pop(p.x, p.y, 'ピピーッ！（鉄道員の笛で、ゆっくりに）', 2200);
      return;
    }
    const c = st.cart;
    c.t += dt; c.slow = Math.max(0, c.slow - dt);
    if (c.stop) { c.stop -= dt; if (c.stop <= 0) b11Stop(g, k); return; }
    // 長く かかった 時は だんだん つかれて おそく なる
    let left = c.sp * (c.slow ? 0.55 : 1) * (c.t > 45000 ? 0.65 : 1) * dt / 1000;
    const hit = k.near(c.x, c.y, 0.7);
    if (hit && !(c.ouch > g.t)) { c.ouch = g.t + 2500; k.pop(hit.x, hit.y, k.rng.pick(['うわっと！', 'ひゃあ！', 'あぶない！']), 900); k.sfx('miss'); }
    while (left > 0) {
      const p = B11_NODE[c.to], d = dist(c, p);
      if (d > left) { c.x += (p.x - c.x) / d * left; c.y += (p.y - c.y) / d * left; return; }
      c.x = p.x; c.y = p.y; left -= d;
      if (c.to === 'H') { c.stop = 1500; k.sfx('smash'); k.pop(c.x, c.y, 'ぼふーーーん！！', 1500); return; }
      const at0 = c.to;
      let nd = c.to === 'W' ? 'r' : st.sign[at0];
      if (nd === BACK[c.d] && Object.keys(B11_EDGE[at0]).length > 1 && at0 !== 'W') { k.pop(c.x, c.y, 'キキーッ！　Uターン！', 1000); k.sfx('miss'); }
      c.from = at0; c.d = nd; c.to = B11_EDGE[at0][nd];
      // 通ると、いきおいで 板が 1つ 回る
      if (st.sign[at0]) { st.sign[at0] = b11Next(at0, st.sign[at0]); k.sfx('click'); }
    }
  },
  objs(g) {
    const st = g.st;
    if (st.ph === 'idle') return [];
    const out = B11_SIGNS.map((s) => ({ id: `s${s}`, s: `mon:qv_arrow_${st.sign[s]}`, x: B11_NODE[s].x, y: B11_NODE[s].y - 0.6 }));
    out.push({ id: 'hay', s: 'mon:qv_hay', x: B11_NODE.H.x + 0.6, y: B11_NODE.H.y });
    const c = st.cart;
    if (c) out.push({ id: `cart${st.n}`, s: 'mon:minecart_ghost', x: c.x, y: c.y, d: DIR[c.d], z: c.stop ? Math.sin(Math.min(1, (1500 - c.stop) / 600) * Math.PI) * 1.2 : Math.abs(Math.sin(g.t / 60)) * 0.08 });
    return out;
  },
  perHud: true,
  hud(g, k, s) {
    const st = g.st;
    if (st.ph === 'idle') return {};
    // わらの山は たて長の 画面だと 見えない 所に いる ので、向きを 出す
    const hay = s ? `わらの山 ${arrowTo(s, B11_NODE.H)}` : '';
    const cart = s && st.cart ? `　トロッコ ${arrowTo(s, st.cart)}` : '';
    return { t: '暴れトロッコ', n: `止めた ${st.n}/3`, s: st.cart ? `${hay}${cart}\n板の前で調べると、矢印が回る` : `${hay}\n次のトロッコが、来るぞ…！` };
  },
  use(g, s, p, k) {
    const st = g.st;
    if (st.ph !== 'go') return false;
    const o = pick(B11_SIGNS.map((n) => ({ n, x: B11_NODE[n].x, y: B11_NODE[n].y - 0.4 })), s, p, 1.5);
    if (!o) return false;
    st.sign[o.n] = b11Next(o.n, st.sign[o.n]);
    k.sfx('click');
    return true;
  },
};
const b11hide = hideIn('north', [98, 36, 34, 12], []);
function b11Stop(g, k) {
  const st = g.st, R = who('b11');
  st.n++;
  st.cart = null;
  st.gap = 2600;
  if (st.n < 3) { k.sfx('sparkle'); k.say([`1台目、止まった！　…次は、もっと速いぞ！`, `2台目も！　最後のは、一番の暴れん坊だ！`][st.n - 1], 2600); return; }
  st.ph = 'end';
  k.finish([
    ['sfx', 'sparkle'],
    ...S(R, 'と、止まったー！　3台とも、止まったー！', '（わらの山から、頭だけ出して）\n…ぷはっ。ぼくも、一緒に止まったよ！'),
    ...S('親方ドンガの声', 'リクーーーッ！！　トロッコの止め方はなあ！\n「レバーを引く」だけだーーーっ！！'),
    ...S(R, '…………レバー。', '…そんなの、あったんだ。'),
    ...N('町じゅうが、どっと笑った！'),
    ...S(R, 'あ、ありがとう！　これ、親方が、\n「調教師さんに」って！　ちゃんと、レバーつき！'),
  ]);
}

// ═════════════ b12 星をつなぐ（星読みの里）═════════════
//   広場に うかぶ 星を さわった 順に 線で 結ぶ（答えは ない）。名前を 付けると、里の 空に ずっと うかぶ
export const B12_STARS = [[12, 18], [15, 18], [21, 18], [26, 19], [22, 21], [24, 23], [15, 23], [20, 24], [27, 25], [22, 27], [15, 26], [18, 27], [31, 18], [12, 24], [9, 25]].map(([x, y]) => at(x, y));
export const B12_MAX = 15; // 結べる 数（さわる 回数）
const b12 = {
  init(g, k) { g.st = { path: [], n: k.line('fortune') || k.race('spirit') ? 15 : 12, off: null }; },
  tick(g, dt, k) {
    const st = g.st;
    if (st.naming) return;
    for (const s of k.parts) {
      const i = B12_STARS.slice(0, st.n).findIndex((p) => dist(p, s) < 0.62);
      s.qb12 = i < 0 ? -1 : s.qb12;
      if (i < 0 || s.qb12 === i) continue;
      s.qb12 = i;
      const last = st.path[st.path.length - 1];
      if (last === i || st.path.length >= B12_MAX) continue;
      if (st.path.some((a, n) => n > 0 && ((a === i && st.path[n - 1] === last) || (a === last && st.path[n - 1] === i)))) continue; // もう ある 線
      st.path.push(i);
      k.tone(523 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21][Math.min(9, st.path.length - 1)] / 12), 0.35);
    }
  },
  objs: (g) => B12_STARS.slice(0, g.st.n).map((p, i) => ({ id: `n${i}`, s: `mon:qv_node_${g.st.path.includes(i) ? 1 : 0}`, x: p.x, y: p.y, z: 0.45 + Math.sin(g.t / 500 + i) * 0.08 })),
  lines: (g) => g.st.path.slice(1).map((b, i) => { const a = B12_STARS[g.st.path[i]], c = B12_STARS[b]; return [a.x, a.y, c.x, c.y, 0.6]; }),
  hud(g) {
    const n = g.st.path.length;
    return { t: '新しい星座', n: n > 1 ? `線 ${n - 1}本` : '', s: n < 2 ? '星にさわって歩くと、線でつながる' : n >= B12_MAX ? 'いっぱい！　コメットに教えよう' : '空いた所で調べると、1つもどる' };
  },
  use(g, s, p, k) {
    if (g.st.naming || !g.st.path.length || MAPS.hoshiyomi.npcs.some((n) => dist(at(Math.floor(n.x), Math.floor(n.y)), p) < 1)) return false;
    g.st.path.pop();
    k.sfx('cancel');
    return true;
  },
  cmd(g, c, run, k) {
    const st = g.st, C = who('b12');
    if (c !== 'talk' || st.naming) return;
    if (st.path.length < 3) { g.after = S(C, 'まだ、星が、ひとりぼっちだよ。\n線を、2本より多く、つないでみて！'); return; }
    st.naming = true;
    g.after = [
      ...S(C, 'わあ…！　この形、なんだろう。\nえーと…うーん…。分かった！　…ような。'),
      ['choice', '星座は、これで決まり？', ['これで決まり', 'もう少し、直す', '最初から、やり直す'], [
        [
          ...S(C, 'じゃあ、名前を付けて！\nあなたが、名付け親だよ。'),
          ['askText', '星座の名前は？（8文字まで）', { max: 8, placeholder: '○○座' }],
          ['call', async (r) => {
            const name = qbStarName(r.lastText) || 'きずな座';
            b12End(g, k, name);
          }],
        ],
        [['call', () => { st.naming = false; }]],
        [['call', () => { st.path = []; st.naming = false; }]],
      ]],
    ];
  },
};
b12.tick = ((f) => (g, dt, k) => { if (g.after && k.all(g.after)) { g.after = null; return; } if (g.st.naming && !g.after) { g.st.nt = (g.st.nt || 0) + dt; if (g.st.nt > 1500) { g.st.naming = false; g.st.nt = 0; } } else g.st.nt = 0; f(g, dt, k); })(b12.tick);
function b12End(g, k, name) {
  const C = who('b12'), path = g.st.path.map((i) => i.toString(36)).join('');
  k.finish([
    ['night', true], ['sfx', 'spell'],
    ...N(`「${name}」！\n…名前を呼ぶと、星が、ふわりと浮かび上がった！`),
    ['call', (run) => { const c = run.owner.char; c.quests = c.quests || {}; c.quests.qb12n = name; c.quests.qb12p = path; }],
    ['flash'], ['sfx', 'sparkle'], ['look', 20.5, 15.5], ['wait', 1600],
    ...N('線でつながった星たちが、空へ上っていく…。', `里の夜空に、「${name}」が、かがやいた！`),
    ...S('里の人たち', 'わあ…！', `あれは、${name}っていうの？\nいい名前だねえ。`),
    ['look'],
    ...S(C, '…ねえ。星座って、すごいね。\n離れた所にいても、同じのが見えるんだよ。', 'さびしくなったら、これを見て。\n今日のこと、思い出せるから。'),
    ['night', false], ['night'],
  ]);
}

// ───────────── おわった あとの 空（星読みの里に うかぶ、自分たちの 星座）─────────────
//   qv-scenes.js の decor。場面が ない 時に、その 人の 冒険の おわった しるしで 出す
export const b12Sky = (c) => {
  const path = String(c?.quests?.qb12p || '');
  if (!c?.flags?.qb12d || !/^[0-9a-e]{3,15}$/.test(path)) return null;
  const P = [...path].map((d) => B12_STARS[parseInt(d, 36)]);
  const cx = 20.5, cy = 22.5, put = (p) => [20.5 + (p.x - cx) * 0.36, 15.8, 3.3 - (p.y - cy) * 0.28];
  const seen = new Set();
  return {
    id: 'sky',
    o: P.map((p, i) => [p, path[i]]).filter(([, d]) => !seen.has(d) && seen.add(d)).map(([p, d]) => { const [x, y, z] = put(p); return [`k${d}`, 'mon:qv_node_1', x, y, 'down', z, 1, 0]; }),
    l: P.slice(1).map((p, i) => { const a = put(P[i]), b = put(p); return [a[0], a[1], b[0], b[1], a[2], b[2]]; }),
  };
};

const list = { b7, b8, b9, b10, b11, b12 };
addScenes(Object.fromEntries(Object.entries(list).filter(([id]) => QB_BY_ID[id])));
DECOR.hoshiyomi = b12Sky;
