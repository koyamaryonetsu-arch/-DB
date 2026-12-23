// こまかい 服（道着・はかま・背広・コート・制服・作業服・エプロンの 職業）の 登録と、職業ごとの かざり（STYLE）
//   wearKit(cv, K, a): その 職業の 服を きて いる ときだけ、K に 部品を たす（よろいに かえたら 今の 部品の まま）
//   形は hero-fine-wear-body.js（からだ・うで・あし）と hero-fine-wear-cloak.js（羽織・マント・えり・刀）
import { trim, up, fab, colOf, gold, silver, tone, gem6, cloth6, dark6, satin6, white6, glow6, flat, mixC, mark, backMon, metal, ball } from './hero-fine-wear-kit.js';
import { leg, arm, TORSO, coatTail, tools } from './hero-fine-wear-body.js';
import { cape, drape, collarFront, haori, sheath, stand, scarf, beads } from './hero-fine-wear-cloak.js';
import { TEX, LEO, phones } from './hero-fine-wear-low.js';
import { drawR26 } from './hero-r26.js';
import { JOBS } from '../../shared/data/jobs.js';
import { fineMat } from './hero-fine-canvas.js';

// ひしがたの 市松（きずなの 織り）: くらい ますは くろ、あかるい ますは みどり
const LATTICE = () => fineMat({ r: ['#0a0a12', '#171824', '#2c3046', '#17703f', '#2a9a5a', '#6ad096'], th: [-0.75, -0.3, -0.02, 0.36, 0.78], ln: '#0a0c14' });
const latticeTex = (k) => (ix, iy) => { const u = ix / k / 1.2, v = iy / k, a = Math.floor((u + v) / 1.72), b = Math.floor((u - v) / 1.72); return (a + b) & 1 ? -1.05 : 0; };

const UROKO = () => fineMat({ r: ['#6a3e10', '#a8681a', '#d8942a', '#eeb23e', '#fff0c4', '#fffdf2'], th: [-0.45, -0.12, 0.22, 0.98, 1.3], ln: '#4a2a10' });

// 職業ごとの かざり。w: マントの ひろがり  hem: すその もよう  mon: せなかの 紋（kit の mark の 名前）
//   lapLine: えりの ふちの 線  chest: むねの しるし  trim: ふちの 金ぞく  collar: たかい えり
const STYLE = {
  // ── 幻 ──
  sun_hokage: { w: 9.4, hem: 'flame', trim: 'gold', collar: 1, mon: 'sun', monM: '#e8401c', chest: 'sun', lapLine: 'gold', hanmon: 1 },
  facility_ai: { w: 9.6, hem: 'circuit', holo: 1, collar: 1, mon: 'fan', monRing: '#eafcff', monM: '#f4feff', chest: 'fan' },
  cosmic_okan: { w: 9.6, hem: 'stars', trim: 'gold', collar: 1, mon: 'heart', monM: '#ff4a8a', chain: 1, chest: 'heart' },
  dream_stadium: { w: 9.4, hem: 'band', hemC: '#e8b830', trim: 'gold', collar: 1, mon: 'star', chain: 1, chest: 'bolt', chestC: '#d8202c', epaulet: 1 },
  detective_king: { w: 9.0, trim: 'gold', collar: 1, mon: 'star', capeLen: 34.4, lapLine: 'gold', chain: 1, coatC: '#b07a3e' },
  sword_saint: { w: 9.4, hem: 'wave', hemC: '#24357e', trim: 'silver', mon: 'moon', monM: '#24357e', lapLine: 'gold', drape: 0, pads: 'silver', hakTrim: 'silver' },
  tenkaichi_king: { w: 9.2, hem: 'flame', trim: 'gold', mon: 'star', belt: 1, lapLine: 'gold', chest: 0 },
  yokai_bridge: { w: 9.2, hem: 'band', hemC: '#d0202c', trim: 'gold', mon: 'moon', monM: '#d0202c', hakTrim: 'gold', lapLine: 'gold' },
  kuuchou_master: { w: 9.8, hem: 'icefire', trim: 'silver', collar: 1, mon: 'fan', monM: ['#f0501c', '#2a8af0', '#f0501c', '#2a8af0'], chest: 'fan', two: 1, tools: 1, chain: 1 },
  hachiryu_hokage: { w: 9.6, hem: 'flame', trim: 'gold', collar: 1, mon: 'flame', monM: '#d8281c', chest: 'flame' },
  hyakki_taishou: { w: 9.2, hem: 'band', hemC: '#2e9a3e', trim: 'gold', mon: 'leaf', monM: '#2e8a3a', hakTrim: 'gold', lapLine: 'gold' },
  tenka_kengou: { w: 9.4, hem: 'wave', hemC: '#2aa878', trim: 'gold', mon: 'bolt', monM: '#1e9a6a', hakTrim: 'gold', lapLine: 'gold', pads: 'gold', drape: 0 },
  pta_kaichou: { w: 9.4, hem: 'band', hemC: '#f2c14e', trim: 'gold', collar: 1, mon: 'heart', monM: '#f0405a', chain: 1, chest: 'star' },
  motoyan_keiji: { w: 9.0, hem: 'band', hemC: '#2a9ad8', trim: 'silver', collar: 1, mon: 'bolt', monM: '#5ac8ff', lapLine: 'silver', chest: 'star', long: 1 },
  otenki_shihan: { w: 9.0, hem: 'wave', hemC: '#2a7ad8', trim: 'gold', mon: 'sun', monM: '#f6a01c', chest: 'sun', lapLine: 'gold' },
  // ── 伝説 ──
  ss3: { chest: 'star', mon: 'star' },
  facility_genius: { mon: 'fan', monRing: '#eafcff', monM: '#1c8ad8', chest: 'fan', tools: 1, coat: { c: '#eef4fc', lin: '#1a78b8', len: 36.6 } },
  hinokami: { trim: 'gold', mon: 'sun', monM: '#e8401c', lapLine: 'gold', cord: '#d8401c' },
  hokage: { w: 8.6, hem: 'flame', collar: 1, mon: 'leaf', monM: '#e8641c', chest: 'leaf' },
  abarenbo_shogun: { trim: 'gold', mon: 'star', crest: 1, lapLine: 'gold', cord: '#f4f2f8', hakTrim: 0 },
  hiten: { w: 8.6, hem: 'band', hemC: '#b01c2c', mon: 'moon', monM: '#b01c2c', pads: 'white', drape: 0 },
  homeroom_3b: { coat: { c: '#8a6a44', lin: '#8a2430', len: 37 }, lapLine: 'gold', vest: '#d0a860', mon: 'leaf', pocket: '#d8303a' },
  keikyu_president: { w: 8.6, hem: 'band', hemC: '#f4f4fa', trim: 'gold', collar: 1, mon: 'star', lapLine: 'gold' },
  hall_of_fame: { mon: 'star', chest: 0, trim: 'gold', gown: '#d6a02e', gownEdge: '#b81e2a', gownIn: '#b81e2a' },
  poke_master: { chest: 'bolt', mon: 'bolt' },
  smap: { mon: 'star', coat: { c: '#f4f6ff', lin: '#3a2a9a', len: 36.4, trim: 'gold' } },
  oogosho: { trim: 'gold', mon: 'wave', crest: 1, lapLine: 'gold', cord: '#f2d27a' },
  five_star_chef: { stars: 5, mon: 'star' },
  souri: { w: 8.6, hem: 'band', hemC: '#e8c04a', trim: 'gold', collar: 1, mon: 'leaf', lapLine: 'gold', pocket: '#f4f4fa' },
  kaichou: { w: 8.8, hem: 'band', hemC: '#e8b830', trim: 'gold', collar: 1, mon: 'star', lapLine: 'gold', pocket: '#e8b830' },
  hatarakikata: { mon: 'star', coat: { c: '#26406e', lin: '#2aa86a', len: 34.6, trim: 'gold' } },
  ano_kata: { w: 9.0, trim: 'crimson', collar: 1, mon: 'moon', monM: '#b8283a' },
  gekka: { w: 9.2, hem: 'band', hemC: '#1a2350', trim: 'silver', collar: 1, mon: 'moon', monM: '#2a3a8a', lapLine: 'silver', pocket: '#d8303a' },
  triple_face: { w: 8.6, hem: 'band', hemC: '#d0a838', trim: 'silver', collar: 1, mon: 'dia', lapLine: 'silver', pocket: '#d0a838' },
  hikeshi_god: { w: 8.8, hem: 'flame', trim: 'gold', collar: 1, mon: 'flame', monM: '#ffd23a', chest: 'flame' },
  world_streamer: { w: 8.6, hem: 'stars', trim: 'gold', mon: 'bolt', monM: '#ffffff', chest: 'bolt' },
  game_god: { w: 8.6, hem: 'stars', hemC: '#ffffff', trim: 'gold', collar: 1, mon: 'star', monM: '#ffffff', chest: 'star' },
  black_cardman: { w: 9.0, hem: 'band', hemC: '#1c1826', collar: 1, mon: 'dia', monM: '#1c1826', trim: 'gold' },
  saiki: { coat: { c: '#2a2c44', lin: '#c0508a', len: 37, trim: 'silver' }, monRing: '#c8ccf0', monM: '#ff7ac8', chest: 'fan', chestC: '#ff7ac8', mon: 'fan' },
  bakuryuha: { w: 8.4, hem: 'band', hemC: '#a8142a', mon: 'moon', monM: '#a8142a' },
  ryujin_samurai: { w: 8.6, hem: 'wave', hemC: '#2aa878', trim: 'gold', mon: 'bolt', monM: '#1e9a6a', lapLine: 'gold' },
  jigoku_sensei: { w: 8.6, hem: 'flame', collar: 1, mon: 'flame', monM: '#e8303a' },
  hiryu_master: { coat: { c: '#b0142a', lin: '#5a0a1a', len: 36, trim: 'gold' }, mon: 'flame', chest: 'flame', lapLine: 'gold' },
  makai_prince: { w: 8.6, hem: 'band', hemC: '#8a6ae0', trim: 'silver', collar: 1, mon: 'moon', monM: '#c8b0ff' },
  // ── 超級（形は おなじ 部品。せなかの 紋・大きな すそ・金の ふちは つけず、伝説より ひかえめに） ──
  god_hand: { chest: 'star' },
  ss2: { chest: 'star' }, shacho: { lapLine: 0, pocket: '#f2c14e' }, career: {}, koan_zero: { pocket: '#1e2848' }, m1_champion: { lapLine: 'gold' }, nube: {},
  kaito_kid: { w: 8.0, trim: 'silver', collar: 1 }, black_org: {}, star_chef: { stars: 3 },
  ryonetsu: { chest: 'dia', chestC: '#7ac8ff', mon: 'dia', monRing: '#c4d8f4', monM: '#5ab4f0', tools: 1 }, tatakiage: { tools: 1 }, hyper_rescue: { chest: 'flame' }, black_star: { vest: '#2c3048', noTie: 1 },
  enbashira: {}, himura: {}, inuyasha: {}, yaiba: {}, ranma: {}, yusuke: {}, enjutsushi: {},
  top_streamer: { chest: 'bolt' }, esports_king: { chest: 'star' }, gold_cardman: { w: 8.2 }, storm_idol: { coat: { c: '#283c8e', lin: '#e8ecf8', len: 34.4, trim: 'silver' } }, nitoryu: { chest: 'star' },
  highschooler: { chest: 'dia', chestC: '#d8b04a' }, meitantei: { chest: 0 }, keikyu_driver: { dbl: 1, eps: 1, trim: 'gold' }, konoha: {}, shogun: {},
  // ── 上級（材料と 光を 良く するだけ。金の ふち・紋・大きな すそは なし） ──
  holyfist: {}, ninja: {}, samurai: {}, bucho: {}, major_leaguer: { chest: 'star' }, middleschooler: {}, civil_national: {}, police: {}, firefighter: {}, train_driver: { trim: 'gold' }, patissier: {}, seishain: {}, comedian: {},
  chuuni: { bandage: 1, chain: 1 }, super_saiyan: {}, setsubiya: { tools: 1 }, streamer: {}, pro_gamer: { chest: 'bolt' }, saikyo_okan: {}, shachiku: {}, rakuten_cardman: { w: 7.6 }, kisatsu: {}, assassin: {}, esper: {}, oshiri_tantei: { coatC: '#c8945a' },
  creator: {}, hitokiri: {}, kaito: { w: 7.6 }, state_alchemist: {}, otenki_caster: {}, tessaiga_user: {}, raijin_sword: {}, elem_teacher: {}, musabetsu_student: {}, reikai_tantei: {},
  // ── はじめの 職業 ──
  warrior: {}, monk: {}, salaryman: {}, railman: {}, ballplayer: { chest: 'star' }, schoolkid: {}, civil_local: {}, cook: {}, parttimer: {}, neet: {}, youtuber: { chest: 'play', chestC: '#fbfbff' }, gamer: {}, okan: {}, spy: {}, shonen_tantei: {}, rurouni: {}, magician: { w: 7.4 }, kishou: {}, hanyo_boy: {}, samurai_kid: {}, furyo: {},
  rekka: { coat: { c: '#1a1620', lin: '#f04a1c', len: 36.4, trim: 'ember' }, mon: 'flame', monM: '#f04a1c', chest: 'flame' },
};
// ぼうしの かざり（hero-fine-wear-hats.js の x）
const HAT_X = {
  sun_hokage: { mark: 'sun', markC: '#e8501c', trim: 1, plate: 'gold' }, hokage: { mark: 'leaf', markC: '#e8641c' }, hachiryu_hokage: { mark: 'flame', markC: '#d8281c', trim: 1, plate: 'gold' },
  dream_stadium: { mark: 'star', markC: '#2a3a8a' }, keikyu_president: { mark: 'star' }, kuuchou_master: { two: 1 }, tenkaichi_king: { mark: 'star', trim: 1 }, tenka_kengou: { mark: 'bolt', markC: '#1e9a6a' }, ryujin_samurai: { mark: 0 },
  hall_of_fame: { mark: 'star', markC: '#c8202c', panel: 1, trim: 'white' }, poke_master: { mark: 'bolt', markC: '#2a5ac8', panel: 1, trim: 'white' }, five_star_chef: { bandC: '#2a5ad8' },
  // 帽子の 宝石と 金の ふちは 上の 職業だけ（ほかは plain）
  kaichou: {}, gekka: {}, ano_kata: {}, detective_king: {}, star_chef: { stars: 3, bandC: '#d8202c' }, black_cardman: { cowl: 1 }, gold_cardman: { cowl: 2 }, rakuten_cardman: { cowl: 2 }, ninja: { cowl: 2 },
};
const HX = new Map();
export const hatExtra = (job) => { const lv = JOBS[job]?.tier || 0, k = job; let v = HX.get(k); if (!v) { v = { lv, plain: lv < 2 || !HAT_X[job], ...(HAT_X[job] || {}) }; HX.set(k, v); } return v; };
export const WEAR_JOBS = Object.keys(STYLE);

const metalK = (k) => (k === 'silver' ? silver() : k === 'ember' ? cloth6('#f0601c') : k === 'crimson' ? cloth6('#a8283a') : k ? gold() : null);
const memo = new Map();
// 職業 × 体つき ごとの 色の くみ（おなじ もので つかいまわす。はだの色は あとで）
function build(job, O, fem) {
  const S = O.spec, st = { ...STYLE[job] }, T = O.torso, C = { O, S, st, fem }, lv = JOBS[job].tier;
  C.lv = lv;
  const mc = colOf(O.top), k = O.torso.kind;
  const lapC = metalK(st.lapLine);
  st.lapLine = lapC;
  st.chestM = st.chestC ? cloth6(st.chestC) : null;
  if (st.mon) {
    const mm = Array.isArray(st.monM) ? st.monM.map((c) => cloth6(c)) : st.monM ? fab(st.monM) : null;
    const M = { k: st.mon, ring: st.monRing ? cloth6(st.monRing) : metalK(st.trim) || gold(), m: mm };
    st.monDraw = (cv, x, y, r, id) => backMon(cv, x, y, r, M, id);
  }
  C.m = up(O.top);
  C.pants = up(O.pants);
  C.trimM = metalK(st.trim) || null;
  C.legs = 'suit'; C.arms = 'slim'; C.shoe = 'dress';
  C.beltM = satin6('#1c1826');
  if (k === 'gi') {
    C.legs = 'gi'; C.arms = 'gi'; C.shoe = T.ninja ? 'boots' : 'tabi';
    C.trimM = T.under ? null : T.trim ? up(T.trim) : lv ? white6() : null;
    C.under = T.under ? up(T.under) : null;
    C.obi = up(O.belt.m); C.obiTrim = st.trim || lapC ? gold() : null;
    C.band = O.sleeve.cuff ? up(O.sleeve.cuff) : white6(); C.bandTrim = lapC;
    if (T.under) { C.sleeve = C.under; C.shoe = 'boots'; C.shoeM = dark6('#26306c'); C.shoeH = 0.6; C.shoeCuff = tone('gold'); C.obiTrim = gold(); C.wrap = C.under; }
    if (T.ninja) { C.longGi = true; C.shoeM = dark6('#24202c'); C.shoeCuff = C.trimM; C.shoeH = 0.6; }
    if (mc && O.haori) { C.arms = 'gi'; C.sleeve = up(O.haori.m); }
  } else if (k === 'hakama') {
    C.arms = 'wide'; C.shoe = 'zori'; C.legs = 'loose';
    C.hak = up(O.skirt.m); C.hakTrim = metalK(st.hakTrim);
    C.obi = cloth6('#b02030'); C.obiTrim = lapC;
    C.collar = white6(); C.sleeveIn = white6('#f0ece4', '#a89aa0'); C.sleeveTrim = lapC;
    C.hakBelt = up(O.belt.m);
    C.hipM = C.hak;
    if (O.haori) C.sleeve = up(O.haori.m);
  } else if (k === 'suit') {
    const dk = fab(mc);
    C.m = dk; C.lame = !!T.shine;
    C.lapel = T.lapel ? satin6(colOf(T.lapel)) : satin6(mixC(mc, '#04020a', 0.34));
    if (mc[1] > 'c' && !T.lapel) C.lapel = white6('#fdfcff', '#8a90c0');
    C.shirt = up(T.shirt); C.shirtCuff = C.shirt; C.link = gold(); C.sleeveBtn = null;
    C.tie = T.tie ? satin6(colOf(T.tie)) : null; C.tie = T.tie ? cloth6(colOf(T.tie)) : null; C.tiePin = gold();
    C.bow = T.bowtie ? cloth6(colOf(T.bowtie)) : null;
    C.vest = T.vest ? up(T.vest) : st.vest ? fab(st.vest) : null;
    C.btn = metalK(st.trim) || gold();
    C.pocket = st.pocket ? fab(st.pocket) : null;
    C.cuff = C.lapel; C.cuffTrim = lapC; C.cuffT = 0.6;
    if (O.glove) C.shirtCuff = null;
    C.pencil = fem && O.skirt ? up(O.skirt.m) : null; C.pencilTrim = lapC;
    C.bareLeg = !!C.pencil && O.skirt.kind !== 'coat'; C.tights = fem ? dark6('#2a2438') : null;
    if (O.skirt?.kind === 'coat') { C.bareLeg = false; C.pencil = null; C.coatM = st.coatC ? cloth6(st.coatC) : C.m; C.lining = lv > 1 ? cloth6('#8a2a30') : cloth6('#7a4a22'); C.coatTrim = lv > 1 ? gold() : null; C.coatLen = lv > 1 ? 37.6 : 36.4; }
    C.strap = T.lanyard ? cloth6(colOf(T.lanyard)) : null; C.loose = !!T.loose; C.rumple = !!T.rumple;
    if (S.check) { C.tex = C.armTex = TEX.plaid; C.m = cloth6(mc); }
    if (S.plaid) {
      // 学校の ブレザー（チェックの ズボン・ひだスカート）
      const pm = cloth6(S.plaid); C.btn = gold(); C.sleeveBtn = null;
      if (fem) { C.pleatM = pm; C.pleatTex = TEX.plaid; C.pencil = null; C.bareLeg = true; C.tights = null; C.sock = dark6('#26304e'); C.sockH = 0.66; C.shoeM = tone('leather'); C.bow = cloth6('#d8344a'); C.tie = null; } else { C.pants = pm; C.pantsTex = TEX.plaid; }
    }
    if (O.shorts && !fem) { C.shorts = 0.46; C.bareLeg = true; C.tights = null; C.sock = white6(); C.sockH = 0.4; C.shoe = 'dress'; C.shoeM = cloth6('#c8343e'); }
  } else if (k === 'coat') {
    C.lapel = satin6(mixC(mc, '#1a1626', 0.4)); C.lining = fab(S.lining); C.shirt = dark6('#3a2434'); C.btn = silver(); C.shoe = 'boots'; C.shoeM = satin6('#141018'); C.shoeCuff = silver(); C.cuff = C.lapel; C.cuffTrim = C.lining; C.beltB = silver(); C.coatLen = 38; C.coatTrim = null; C.sleeveBtn = silver();
  } else if (k === 'work') {
    const two = st.two, gl = colOf(O.torso.piping || O.sleeve.cuff);
    C.m = fab(mc); const c1 = two ? '#ff7a2a' : S.piping || '#ffd84a', c2 = two ? '#4ac8ff' : c1;
    C.legs = 'work'; C.shoe = 'work'; void gl;
    C.yoke = lum(mc) > 180 ? dark6('#22355e') : dark6('#141828');
    if (!S.piping && !S.band) { C.yoke = T.tie ? dark6('#22382a') : fab(mixC(mc, '#1a2450', 0.45)); C.line = null; C.toolM = cloth6('#e8b830'); }
    if (S.piping) { C.line = two ? [glow6(c1), glow6(c2)] : glow6(c1); C.glowM = glow6(two ? '#ffffff' : c1); C.armLine = C.line; C.legLine = C.line; C.collarTrim = two ? silver() : C.line; }
    if (S.tools) { C.reflect = [cloth6('#d8f04a'), silver()]; C.legBand = C.reflect; C.armBand = C.reflect; C.yoke = dark6('#3a4c68'); C.toolM = cloth6('#e8802a'); }
    else if (S.band) { C.reflect = [cloth6('#ffe23a'), silver()]; C.legBand = C.reflect; C.armBand = C.reflect; C.yoke = lv > 1 ? dark6('#a02028', '#ffb0a0') : dark6('#161f3e'); C.shoe = 'boots'; C.shoeM = satin6('#1c1826'); C.shoeH = 0.66; C.shoeCuff = cloth6('#d8202c'); }
    else { C.armBand = [silver(), two ? gold() : glow6(c1)]; C.legBand = [silver(), two ? gold() : glow6(c1)]; }
    C.tie = T.tie ? gold() : null; C.cuff = C.yoke; C.cuffTrim = Array.isArray(C.line) ? silver() : C.line || gold(); C.pocketLine = true;
    C.shoeToe = silver(); C.sole = C.line && !two ? C.line : dark6('#14121c'); C.lace = two ? cloth6('#ff8a3a') : C.line;
    C.apron = O.apron ? cloth6(lv > 1 ? '#12a0ae' : S.drug) : null; C.apronD = white6(); C.wrapArm = S.armband ? cloth6(S.armband) : null; C.toolM = two ? cloth6('#f07a1c') : cloth6('#2a9ad8');
    C.beltB = two ? gold() : silver();
  } else if (k === 'gakuran') {
    C.m = fab(mc); C.btn = S.silver ? silver() : gold(); C.trimM = S.silver ? silver() : gold(); C.sleeveBtn = C.btn;
    if (S.kyahan) { C.legs = 'loose'; C.shoe = 'kyahan'; C.beltM = white6(); }
    if (O.haori) { C.arms = 'wide'; C.trimM = null; if (S.haori.pat === 'check') { C.sleeve = LATTICE(); C.sleeveTex = latticeTex; C.sleeveTrim = gold(); } else { C.sleeve = S.haori.pat ? UROKO() : fab(S.haori.c); C.sleeveTex = S.haori.pat ? TEX.uroko : null; C.sleeveTrim = lapC; } C.sleeveIn = dark6('#1c1c28'); }
  } else if (k === 'jump26') {
    C.black = dark6('#1a1a26'); C.legs = 'work'; C.shoe = 'boots'; C.shoeM = dark6('#20202e'); C.shoeH = 0.5; C.shoeCuff = C.black; C.cuff = C.black; C.cuffTrim = gold(); C.pipe = gold();
    if (O.haori) { C.arms = 'wide'; if (S.haori.pat === 'check') { C.sleeve = LATTICE(); C.sleeveTex = latticeTex; C.sleeveTrim = gold(); } else { C.sleeve = S.haori.pat ? UROKO() : fab(S.haori.c); C.sleeveTex = S.haori.pat ? TEX.uroko : null; C.sleeveTrim = lapC; } C.sleeveIn = dark6('#1c1c28'); }
  } else if (k === 'baseball') {
    const t = colOf(T.trim); C.m = white6('#fdfbf4', '#9a8cb0'); C.pants = white6('#fdfbf4', '#9a8cb0');
    C.trimM = t[1] === 'd' && job === 'hall_of_fame' ? gold() : cloth6(t); C.trim2 = gold();
    C.shoe = 'spike'; C.sock = job === 'hall_of_fame' ? cloth6('#d6a02e') : cloth6(t); C.legLine = C.trimM; C.legLineW = 0.26; C.sleeve = null; C.cuff = C.trimM; C.cuffTrim = gold(); C.cuffT = 0.4; C.beltM = satin6('#241c28'); C.btn = gold();
    if (st.epaulet) C.epaulet = gold();
  } else if (k === 'okan') {
    C.m = cloth6(mc); C.trimM = gold(); C.cuff = up(T.edge); C.cuffTrim = gold(); C.bareLeg = !!O.skirt; C.tights = dark6('#3a2c4a'); C.shoeM = cloth6(mixC(mc, '#ffffff', 0.12)); C.gl = 0.5;
  } else if (k === 'chef') {
    C.m = white6('#fffdf8', '#9290bc'); C.btn = gold(); C.cuff = white6('#fffdf8', '#8a88b4'); C.cuffTrim = gold(); C.obi = up(T.neck); C.scarf = up(T.neck); C.cuffT = 0.55;
  } else if (k === 'hoodie') {
    C.line = T.neon ? S.neon.map((c) => glow6(c === '#ffffff' ? '#fff2c0' : c)) : null; C.rib = dark6(mixC(mc, '#201430', 0.6)); C.cuff = C.rib; C.cuffTrim = C.line?.[1]; C.armLine = C.line?.[1]; C.legLine = C.line?.[0]; C.shoe = 'sneaker'; C.shoeM = white6(); C.shoeToe = up(O.top); C.lace = cloth6('#38c8e8'); C.legs = 'loose'; C.arms = 'slim';
  } else if (k === 'esports') {
    C.line = [glow6('#ff6ad8'), glow6('#5ae0ff')]; C.trimM = cloth6(colOf(T.trim)); C.cuff = C.trimM; C.cuffTrim = gold(); C.armLine = C.line; C.legLine = C.line; C.shoe = 'sneaker'; C.shoeM = white6(); C.shoeToe = gold(); C.lace = gold(); C.beltM = satin6('#241c28');
  } else if (k === 'shirt') {
    C.arms = 'short'; C.rollT = 0.24; C.m = white6('#eaf4ff', '#7a8cc0'); C.vest = st.vest ? dark6(st.vest) : dark6('#26406e'); C.tie = st.noTie ? null : cloth6('#2aa86a'); if (st.vest) { C.rollTrim = null; C.m = white6(); } C.trimM = gold(); C.btn = gold(); C.watch = gold(); C.rollTrim = cloth6('#26406e');
  } else if (k === 'vest') {
    C.arms = 'short'; C.shirt = white6(); C.sleeve = white6(); C.vest = cloth6(colOf(T.vest)); C.trimM = gold(); C.obi = up(O.belt.m); C.obiTrim = cloth6('#d8202c'); C.legs = 'loose'; C.shoe = 'boots'; C.shoeM = tone('leather'); C.shoeH = 0.8; C.shoeCuff = tone('tan'); C.shoeLine = gold(); C.wristM = dark6('#2a3050'); C.rollTrim = cloth6('#d8202c');
  } else if (k === 'stage') {
    C.m = lum(mc) > 180 ? white6('#f4f6ff', '#7a86c4') : dark6(mc); C.lapel = lum(mc) > 180 ? satin6('#22285a') : white6(); C.shirt = dark6('#1c2046'); C.trimM = gold(); C.cuff = C.lapel; C.cuffTrim = gold(); C.epaulet = lum(mc) > 180 ? gold() : silver(); C.shoe = 'boots'; C.shoeM = lum(mc) > 180 ? white6('#eef0fa', '#6a74ac') : satin6('#1c1a30'); C.shoeCuff = gold(); C.shoeH = 0.66; C.pants = lum(mc) > 180 ? white6('#e4e8f6', '#6a76b4') : dark6('#1c2650'); C.legLine = gold();
  } else if (k === 'tights26') {
    C.m = lum(mc) > 100 ? cloth6(mc) : dark6('#26222e', '#a0a8e8'); C.pants = C.m; C.trimM = gold(); C.shoe = 'boots'; C.shoeM = gold(); C.shoeH = 0.62; C.shoeCuff = gold(); C.cuff = gold(); C.cuffT = 0.3; C.cardM = lum(mc) > 100 ? white6() : gold(); C.beltM = satin6('#141018');
  }
  if (k === 'uniform') {
    C.m = fab(mc); C.tie = T.tie ? cloth6(colOf(T.tie)) : null; C.shirt = up(T.shirt); C.lapel = satin6(mixC(mc, '#04020a', 0.3)); C.btn = T.police ? silver() : gold(); C.beltM = satin6('#1c1826');
    C.trimM = T.police ? null : metalK(st.trim); C.cuff = lv > 1 || T.police ? C.lapel : null; C.cuffTrim = T.police ? null : C.trimM; C.cuffTrim2 = lv > 1 ? gold() : null; C.sleeveBtn = C.btn; C.legLine = lv > 1 ? cloth6(colOf(T.tie)) : null;
    C.epaulet = null; C.shoeM = satin6('#1a1622');
    if (job === 'state_alchemist') { C.shoe = 'boots'; C.shoeH = 0.7; C.epaulet = null; }
    if (st.eps) C.shoulderBar = gold();
  } else if (k === 'vest26') {
    C.vest = up(O.vest26.m); C.vestD = up(O.vest26.d); C.legs = 'work'; C.shoe = 'tabi'; C.shoeM = dark6('#1c2234'); C.wrap = white6(); C.cuff = dark6('#1a2034');
  } else if (k === 'sailor') {
    C.m = white6(); C.collarM = dark6('#24346e'); C.scarfM = cloth6('#d8343a'); C.pleatM = dark6('#24346e'); C.bareLeg = true; C.tights = null; C.sock = white6(); C.sockH = 0.5; C.shoeM = tone('leather'); C.cuff = C.collarM; C.cuffTrim = white6(); C.cuffT = 0.6;
  } else if (k === 'leopard') {
    C.m = LEO(); C.tex = TEX.leopard; C.armTex = TEX.leopard; C.shoeM = satin6('#1a1622'); C.legs = 'suit';
  } else if (k === 'kid') {
    C.m = white6(); C.arms = 'short'; C.rollT = -0.1; C.shorts = fem ? 0 : 0.46; C.bareLeg = true; C.tights = null; C.sock = white6(); C.sockH = 0.42; C.shoeM = fem ? cloth6('#c8343e') : dark6('#2a3a5e');
    if (fem) { C.pleatM = up(O.skirt.m); C.bowM = cloth6('#e04a5a'); C.pants = C.pleatM; }
  } else if (k === 'yoroi') {
    C.m = cloth6('#a02a2c'); C.lace = cloth6('#f0e6d0'); C.under = dark6('#2a2234'); C.arms = 'slim'; C.sleeve = dark6('#2a2234'); C.cuff = satin6('#2a2230'); C.cuffT = 0.1; C.cuffTrim = gold(); C.cuffTrim2 = gold(); C.obi = cloth6('#e8dcc0'); C.shoe = 'boots'; C.shoeM = satin6('#241c2a'); C.shoeH = 0.92; C.shoeCuff = C.m; C.legs = 'loose'; C.hipM = C.under; C.sode = C.m;
  } else if (k === 'jersey') {
    C.m = fab(mc); C.tee = up(T.tee); C.rib = dark6(mixC(mc, '#04020a', 0.35)); C.cuff = C.rib; C.armLine = white6(); C.legLine = white6(); C.legs = 'loose'; C.shoe = 'dress'; C.shoeM = cloth6(S.slipper || '#3a66c0'); C.sock = white6(); C.sockH = 0.2;
  } else if (k === 'store') {
    C.m = white6(); C.tee = up(T.tee); C.stripe = up(T.stripe); C.arms = 'short'; C.rollT = -0.05; C.sleeve = C.tee; C.shoe = 'sneaker'; C.shoeM = white6(); C.lace = C.stripe; C.pants = up(O.pants);
  } else if (k === 'gamer') {
    C.m = cloth6(S.shirt); C.tee = fab(S.tee); C.armTex = TEX.plaid; C.cuff = cloth6(mixC(S.shirt, '#04020a', 0.3)); C.shoe = 'sneaker'; C.shoeM = cloth6('#c8343e'); C.lace = white6();
  } else if (k === 'tunic') {
    C.m = cloth6(mc); C.edge = cloth6(mixC(mc, '#fff4d0', 0.42)); C.cuff = tone('leather'); C.cuffT = 0.35; C.cuffTrim = tone('tan'); C.shoe = 'boots'; C.shoeM = tone('leather'); C.shoeH = 0.5; C.shoeCuff = tone('tan'); C.legs = 'loose';
  }
  // ── 上級・はじめの 職業: 金の ふちなどの かざりを はずす ──
  if (lv < 2) {
    C.plain = true;
    if (k !== 'uniform' && k !== 'sailor' && k !== 'tunic') C.cuffTrim = null;
    C.obiTrim = null; C.bandTrim = null; C.link = null; C.tiePin = null; C.pencilTrim = null;
    if (k === 'work') { C.shoeToe = null; C.lace = null; C.sole = dark6('#14121c'); if (!S.band) { C.legBand = null; C.armBand = null; } C.cuff = C.yoke; C.collarTrim = white6(); if (S.tools) { C.shoe = 'work'; C.shoeM = tone('leather'); } }
    if (k === 'suit') { C.btn = lumC(mc) < 110 ? dark6('#4a4a5c') : tone('bronze'); C.cuff = null; C.sleeveBtn = C.btn; if (S.blazer || S.check) C.btn = gold(); if (O.glove) C.cuff = null; }
    if (k === 'gi' && T.under) C.shoeCuff = C.under;
    if (k === 'okan') { C.trimM = white6(); C.dots = true; C.cuff = up(T.edge); C.shoeM = cloth6('#d8607e'); C.tights = dark6('#4a3c42'); }
    if (k === 'chef') {
      const w = lumC(mc) > 235; C.m = w ? white6('#fffdf8', '#9290bc') : cloth6(mc); C.btn = w ? cloth6('#8088ac') : white6(); C.cuff = w ? white6() : white6(); C.scarf = T.neck ? up(T.neck) : null; C.obi = up(O.apron.m); C.apronLen = 35.2; C.towel = S.towel ? cloth6(S.towel) : null; C.berry = !!S.berry;
      C.pants = up(O.pants); if (S.check) { C.pantsTex = TEX.check; C.pants = fab('#4a4c5e'); }
      if (O.skirt) { C.pleatM = cloth6(mixC(mc, '#c84a78', 0.25)); C.bareLeg = true; C.tights = null; C.sock = white6(); C.sockH = 0.5; C.shoeM = tone('leather'); }
    }
    if (k === 'baseball') { C.trim2 = null; C.cuffTrim = null; C.btn = C.trimM; C.m = mc === '#f4f4f4' ? C.m : cloth6(mc); C.pants = C.m; }
    if (k === 'hoodie') { C.shoeM = T.neon ? dark6('#2a2838') : white6(); C.shoeToe = T.neon ? C.line[0] : cloth6('#de2a2e'); C.lace = T.neon ? C.line[1] : null; if (!T.neon) { C.line = null; C.armLine = null; C.legLine = null; C.cuffTrim = null; } }
    if (k === 'esports') { C.line = null; C.armLine = C.trimM; C.legLine = C.trimM; C.shoeM = dark6('#22222e'); C.shoeToe = C.trimM; C.lace = white6(); C.beltM = null; }
    if (k === 'coat') { C.cuff = null; C.shoeCuff = silver(); C.chain = !!st.chain; C.coatLen = 37; }
    if (k === 'tights26') { C.m = cloth6(mc); C.pants = C.m; C.trimM = white6(); C.cuff = white6(); C.shoeM = cloth6(mixC(mc, '#04020a', 0.25)); C.shoeCuff = white6(); C.cardM = white6(); }
    if (k === 'gakuran') { C.trimM = null; C.btn = S.silver ? silver() : gold(); }
    if (k === 'hakama') C.sleeveTrim = null;
  }
  // ── 長い すそ（マントの ない 職業の、ひるがえる コートの すそ） ──
  if (st.coat) { C.coatM = fab(st.coat.c); C.lining = fab(st.coat.lin); C.coatTrim = st.coat.trim ? metalK(st.coat.trim) : k === 'work' ? C.line : k === 'suit' ? gold() : null; C.coatLen = st.coat.len; if (k === 'suit') { C.m = C.coatM; C.lapel = satin6('#4a3020'); C.bareLeg = false; C.pencil = null; } }
  // ── マント ──
  if (O.cape && st.w) {
    const cc = colOf(O.cape.m), holo = st.holo;
    const D = {
      m: holo ? fineMat({ r: ['#0c4668', '#167a9e', '#2eb0d0', '#66dcf0', '#aef6ff', '#ffffff'], th: [-0.34, 0.02, 0.36, 0.68, 0.9], ln: '#0c3a58' }) : fab(cc),
      inner: holo ? cloth6('#1878a0') : fab(S.capeIn || colOf(O.cape.inner)), len: Math.max(st.capeLen || 0, Math.min(38.6, O.cape.len + 0.8)), w: st.w,
      hem: O.cape.flame ? 'flame' : st.hem, trim: holo ? glow6('#8af6ff') : metalK(st.trim), hemM: holo ? glow6('#c8fcff') : st.hemC ? fab(st.hemC) : null,
      mon: st.monDraw, monR: 3.3, hot: lum(cc) < 110,
    };
    D.collar = st.collar ? D.m : null; if (lv < 2) D.len = Math.min(36.4, O.cape.len);
    D.drape = st.drape === 0 ? !!O.mantle29 : !!(O.mantle29 || S.drape);
    const pk = st.pads || (S.pad79 ? S.pad79 : null);
    D.pads = pk ? (pk === 'white' ? white6() : pk === 'silver' ? silver() : gold()) : null; D.padSoft = pk === 'white'; D.padLine = pk === 'gold' ? D.m : gold(); D.padGem = pk && pk !== 'white' ? gem6(st.gem || (st.two ? '#ff7a2a' : '#5ac8ff')) : null;
    D.chain = st.chain ? gold() : null;
    C.cloak = D;
  }
  // ── 羽織 ──
  if (O.haori) {
    const pat = S.haori.pat === 'check', uro = S.haori.pat === 'uroko', hc = S.haori.c;
    C.haori = { m: pat ? LATTICE() : uro ? UROKO() : fab(hc), tex: pat ? latticeTex : uro ? TEX.uroko : null, edge: pat ? dark6('#1c1c28') : fab(mixC(hc, '#0a0616', 0.35)), trim: metalK(st.trim), inner: pat ? cloth6('#8a1a24') : fab(mixC(hc, '#f0e0c0', 0.5)), hem: S.haori.hem === 'flame' ? 'flame' : null, lapLine: lapC, mon: st.monDraw, hot: lum(hc) < 110, cord: st.cord ? fab(st.cord) : null, len: 36.8 };
    if (st.crest) C.haori.crest = (cv, x, y, r, id) => mark(cv, x, y, r, st.mon, gold(), { clip: id, cast: false, ol: 'soft' });
  }
  // 殿堂入りの 金の ガウン（もとの 服に 羽織は ない）
  if (st.gown) { C.haori = { m: cloth6(st.gown), edge: cloth6(st.gownEdge), trim: gold(), inner: cloth6(st.gownIn), lapLine: gold(), mon: st.monDraw, hot: false, cord: gold(), len: 36.4 }; C.sleeve = C.haori.m; C.cuff = C.haori.edge; }
  if (O.sheath) C.sheath = { m: satin6(colOf(O.sheath.m)), tsuba: lv > 1 ? gold() : tone('bronze'), cord: lv < 1 ? null : st.trim === 'silver' ? cloth6('#4a6ae0') : cloth6('#c8202c'), grip: dark6('#2a2238') };
  if (O.r79?.dual) C.sheath2 = { m: satin6(colOf(O.r79.dual.m)), tsuba: silver(), grip: dark6('#24357e') };
  return C;
}
const lumC = (c) => lum(c);
const lum = (c) => { const n = parseInt(c.slice(1), 16); return ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11; };

export const hasWear = (job, O) => !!STYLE[job] && O.spec && !('plus' in O.spec) && !!TORSO[O.torso.kind];

export function wearKit(cv, K, a) {
  const { job, O, fem } = a;
  if (!hasWear(job, O)) return;
  const M = O.spec, key = job + (fem ? 'f' : 'm') + (!M.main || M.main === 'cloth' || M.tee === 'cloth' ? O.clothC : ''); // 服の 色えらびが きく 職業は 色ごとに
  let C0 = memo.get(key);
  if (!C0) { C0 = build(job, O, fem); memo.set(key, C0); }
  const C = { ...C0, O, skin: a.skin, bareLeg: C0.bareLeg };
  const bob = (P, fn) => { const b = P.side ? P.bob || 0 : 0; cv.oy += b; fn(); cv.oy -= b; };
  K.leg = (G, L, P) => leg(cv, G, L, P, C);
  const over = C.cloak && (C.cloak.drape || C.cloak.pads); // かたに はおった ところ
  K.arm = (A, P, upper) => { arm(cv, A, P, C, upper); if (C.sode && P.side && A.near) sode(cv, A.sh[0], A.sh[1], 0, C); if (over && P.side && A.near) bob(P, () => drape(cv, P, C.cloak)); };
  O.pauldron = null;
  if (O.torso.kind === 'uniform' && typeof O.spec.gloves === 'string') O.glove = white6(); // 運転士の 白い 手ぶくろ
  if (O.cape?.tails) O.cape = null;
  if (C.cloak) K.cape = (P, where) => bob(P, () => cape(cv, P, C.cloak, where));
  // はおり・刀・かたの マント（今の かざりの うち、ここで かく ものは ぬいて 今の 部品へ）
  let G = () => {};
  // 羽織は、よこ・うしろでは マントの ように なびき、まえでは すそが ゆれる
  const gown = (P) => { if (P.side || P.back) G('cape'); else G('skirt', null, { y0: 27, y1: 38 }); haori(cv, P, C.haori); G('torso'); };
  K.torso = (P, g) => bob(P, () => { G = g; TORSO[O.torso.kind](cv, P, C, G); if (C.st.coat && O.torso.kind !== 'suit') coatTail(cv, P, C, G, true, { y0: 29.2 }); if (C.st.coat && C.st.tools) tools(cv, P, C); });
  const O2 = { ...O, haori: null, sheath: null, mantle29: null, card26: false, badge26: false, drug26: false, spec: { ...O.spec, crest27: false } };
  if (O2.r79) O2.r79 = null;
  if (O2.r41a) O2.r41a = null;
  if (O2.r66b) O2.r66b = null;
  if (O2.r82) O2.r82 = null;
  if (O2.torso.kind === 'jump26') O2.torso = { ...O2.torso, kind: 'x' };
  K.deco = (P, layer) => {
    if (layer === 'over') {
      if (P.back) { if (C.sheath2) sheath(cv, P, C.sheath2, { dy: -1.4 }); if (C.sheath) sheath(cv, P, C.sheath); if (C.haori && !C.cloak) gown(P); }
      else bob(P, () => { if (C.haori) gown(P); if (C.sheath2) sheath(cv, P, C.sheath2, { dy: -1.4 }); if (C.sheath) sheath(cv, P, C.sheath); });
    }
    drawR26(cv, P, O2, layer);
    if (layer === 'backTop' && C.sode) for (const A of P.arms) sode(cv, A.sh[0] + A.s * 0.5, A.sh[1], A.s, C);
    if (layer === 'neck') bob(P, () => {
      if (over && !P.side) drape(cv, P, C.cloak);
      if (C.sode && !P.side) for (const A of P.arms) sode(cv, A.sh[0] + A.s * 0.5, A.sh[1], A.s, C);
      if (C.cloak?.collar) collarFront(cv, P, C.cloak);
      if (C.shoulderBar && !P.side) for (const A of P.arms) { cv.part({ ol: 'line' }); cv.poly([[A.sh[0] - 1.5, A.sh[1] - 1.7], [A.sh[0] + 1.5, A.sh[1] - 1.7], [A.sh[0] + 1.7, A.sh[1] - 0.8], [A.sh[0] - 1.7, A.sh[1] - 0.8]], C.shoulderBar, { n: 'bevel', bw: 0.3 }); }
      if (O.r82) beads(cv, P, beadsAt(P));
    });
  };
  K.neckwear = (P) => bob(P, () => neck(cv, P, C));
}
// 武者の 大そで（四角い いたを 4だん）
function sode(cv, x, y, s, C) {
  for (let r = 3; r >= 0; r--) { const y0 = y - 1.7 + r * 1.35, w = 2.0 + r * 0.08, d = s * r * 0.22; cv.part({ ol: 'line' }); const id = cv.cur; cv.poly([[x - w + d, y0], [x + w + d, y0], [x + w + d + s * 0.2, y0 + 1.75], [x - w + d + s * 0.2, y0 + 1.75]], r ? C.m : satin6('#241c2a'), { cx: 0.7, cy: 0.5 }); trim(cv, [[x - w - 1, y0 + 1.42], [x + w + 2, y0 + 1.42]], id, r ? C.lace : gold(), 0.2); }
}
const beadsAt = (P) => { const o = []; if (P.side) for (let i = 0; i < 5; i++) o.push([P.X(-0.6 + i * 0.85), 21.4 + Math.sin(i * 0.72) * 2.5, i === 3]); else for (let i = 0; i <= 8; i++) o.push([12.8 + i * 0.8, 21.4 + Math.sin((i / 8) * Math.PI) * 3.4, i === 4 || i === 2 || i === 6]); return o; };
function neck(cv, P, C) {
  const k = C.O.torso.kind;
  if (k === 'gakuran') stand(cv, P, C.m, C.lv > 1 ? C.btn : white6());
  else if (k === 'jump26') stand(cv, P, C.black, gold(), { h: 0.3 });
  else if (k === 'work') stand(cv, P, C.yoke, Array.isArray(C.collarTrim) ? C.collarTrim[0] : C.collarTrim || gold(), { open: true });
  else if (k === 'chef') { stand(cv, P, C.m, C.plain ? null : gold(), { h: 0.2 }); if (C.scarf) scarf(cv, P, C.scarf, C.plain ? null : gold()); }
  else if (k === 'hoodie') stand(cv, P, C.m, C.line?.[0], { open: true, h: 0.3 });
  else if (k === 'esports') { if (!P.side && !P.back) return; stand(cv, P, C.trimM, C.plain ? null : gold()); }
  else if (k === 'shirt') stand(cv, P, C.m, null, { open: true });
  else if (k === 'vest') stand(cv, P, C.shirt, null, { open: true });
  else if (k === 'okan') { stand(cv, P, white6(), C.plain ? null : gold(), { open: true }); if (!C.plain && !P.back && !P.side) { cv.part({ ol: 'line' }); ball(cv, 16, 22.9, 0.8, gem6('#f03a5a')); } }
  else if (k === 'tights26') stand(cv, P, C.m, C.trimM);
  else if (k === 'gamer') { stand(cv, P, C.m, null, { open: true }); phones(cv, P); }
  else if (k === 'uniform') { if (!C.tie || P.back || P.side) stand(cv, P, C.tie ? C.shirt : C.m, C.tie ? null : C.trimM, { h: C.tie ? -0.6 : 0 }); }
  else if (k === 'kid') stand(cv, P, C.m, null, { open: true });
  else if (k === 'store') stand(cv, P, C.tee, null, { h: -0.8 });
  else if (k === 'suit' || k === 'coat') { if (P.back || P.side) stand(cv, P, k === 'coat' ? C.lapel : C.shirt, null, { h: -0.6 }); }
}
void flat; void metal;
