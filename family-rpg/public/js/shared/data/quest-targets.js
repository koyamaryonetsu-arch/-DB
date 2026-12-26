// 目標の 行き先（地図に 色を つける）
// ・メインの 目標は objective の 文から 行き先を きめる（前の セーブでも そのまま 使える）
// ・たのまれごとは 報告する 人（と さがす 物）
// 行き先の 書き方: { npc: 'NPCのID' }（その 人の いる 場所）か { map, x, y }
//   need: 'フラグ' か ['フラグ', …] … その フラグが（ぜんぶ）たってから 出す（第145回）・away: { from, until: [フラグ] } … from が たってから until が ぜんぶ たつまで 出さない（ほかの 人に 会って きて ほしい 間）
//   unless: 'フラグ' … その フラグが もう ある 人には 出さない（もう 話を 聞いた 人など。ぜんぶ 消えたら そのまま 出す）
//   via: true … その 所は 出入り口（外への 道しるべ）/ tip … 「はなす」の 方角の あとに そえる ひとこと（{n:camp} など 使える）
//   side: [x0, x1] … 自分が 地図の その はば（x）に いる 時だけ 出す（1まいの 地図が 2つに 分かれて いる 所。滝の 外と うら）。いる 所が 分からない 時（pos なし）は どちらも
// 新しい 目標を 作ったら、ここにも 行き先を 足す
import { MAPS, condOk } from '../maps/index.js';
import { T } from '../tiles.js';
import { SKY_OBJECTIVE_TARGETS, C3_LEAD_OBJECTIVE, SKY_MAPS, SKY_FLAG, VEIL } from './sky.js';
import { ruraPlaceTable, ruraPlaceIds } from './rura-places.js';
import { ruraMapOk, noNameText } from './warp-kinds.js';
import { CH3_OBJECTIVE_TARGETS, ch3SubQuests } from './story-ch3.js';
import { CH4_OBJECTIVE_TARGETS } from './story-ch4.js';
import { CH5_OBJECTIVE_TARGETS } from './story-ch5.js';
import { CH6_OBJECTIVE_TARGETS } from './story-ch6.js';
import { CH7_OBJECTIVE_TARGETS } from './story-c7.js';
import { CH8_OBJECTIVE_TARGETS } from './story-c8.js';
import { CH9_OBJECTIVE_TARGETS } from './story-c9.js';
import { CH10_OBJECTIVE_TARGETS } from './story-c10.js';
import { CH11_OBJECTIVE_TARGETS } from './story-c11.js';
import { CH12_OBJECTIVE_TARGETS } from './story-c12.js';
import { CH13_OBJECTIVE_TARGETS } from './story-c13.js';
import { CH14_OBJECTIVE_TARGETS } from './story-c14.js';
import { CH15_OBJECTIVE_TARGETS } from './story-c15.js';
import { CH16BC_OBJECTIVE_TARGETS } from './story-c16bc.js';
// 第125回 A班: 先回りクエスト「朝日のかけら」（第4部 第2章 第2幕。story-c13b.js）
import { c13bSubQuests } from './story-c13b.js';
// 第126回 A班: 先回りクエスト「金のくつ」（第4部 第2章 第3幕。story-c13c.js）
import { c13cSubQuests } from './story-c13c.js';
import { labSubQuests } from './sidequests.js';
// 第50回 N4: 困っている人（クエストの 画面で えらんだ 人に しるし）
import { askPinQuest } from './subquest-hints.js';

export const OBJECTIVE_TARGETS = {
  'ホシミばあちゃんの家（村の南東）へ行こう': [{ npc: 'elder' }],
  '星見の丘（村の東門の先）で星の花をつもう': [{ npc: 'star_flower' }],
  '村にもどってホシミばあちゃんに星の花を渡そう': [{ npc: 'elder' }],
  '北のルミナの町へ行き、町長に会おう': [{ npc: 'mayor' }],
  '町長の家（町の北西の建物）を訪ねよう': [{ npc: 'mayor' }],
  '大工のガンテツ（町の南東の家）に会おう': [{ npc: 'carpenter' }],
  '橋を渡って、東の「なげきの洞窟」へ向かおう': [{ map: 'overworld', x: 153, y: 50 }],
  'ささやきの森（町の東）の奥で精霊の木を手に入れよう': [{ npc: 'treant' }],
  'ルミナの町の大工ガンテツに精霊の木を届けよう': [{ npc: 'carpenter' }],
  '洞窟の奥へ進もう（地下2階にカギがあるらしい）': [{ map: 'cave_b2', x: 6, y: 26 }],
  'カギで、奥のとびらを開けよう': [{ npc: 'locked_door' }],
  '奥の部屋へ進もう（泉で回復してから行こう）': [{ npc: 'boss_rock' }],
  '守り星の石をホシフル村のホシミばあちゃんに届けよう（奥の宝箱も忘れずに）': [{ npc: 'elder' }],
  '第1章クリア！ホシミばあちゃんに話しかけると、第2章が始まるよ': [{ npc: 'elder' }],
  '村の南のさんばしで、船長さんに会おう': [{ npc: 'captain_pier' }],
  'さんばしの先の、しおかぜ号に話しかけて出航しよう。\nカモメ港は南西の「風の島」': [{ npc: 'ship' }],
  '港長の家（町の真ん中の下）で、話を聞こう': [{ npc: 'harbor_master' }],
  '南の小島の「海鳴りの洞窟」で、光の玉を取り戻そう': [{ map: 'sea', x: 18, y: 61 }, { npc: 'squid_boss' }],
  '東の「灯台島」へ行って、灯台守に光の玉を渡そう': [{ npc: 'lh_keeper' }],
  '光の道（嵐の島の北側）から嵐の島へ渡り、塔を登ろう': [{ npc: 'storm_tower' }],
  '嵐の塔のてっぺんへ登り、嵐の将軍を倒そう': [{ npc: 'storm_general_npc' }],
  '風の守り星を、カモメ港の北の「風の祭壇」にもどそう': [{ map: 'sea', x: 24, y: 29 }],
};
// 風の笛（sky.js）
Object.assign(OBJECTIVE_TARGETS, SKY_OBJECTIVE_TARGETS);
// 第3章（story-ch3.js）
OBJECTIVE_TARGETS[C3_LEAD_OBJECTIVE] = [{ npc: 'elder' }];
Object.assign(OBJECTIVE_TARGETS, CH3_OBJECTIVE_TARGETS);
// 第4章（story-ch4.js）
Object.assign(OBJECTIVE_TARGETS, CH4_OBJECTIVE_TARGETS);
Object.assign(OBJECTIVE_TARGETS, CH5_OBJECTIVE_TARGETS);
// 第6章（story-ch6.js）
Object.assign(OBJECTIVE_TARGETS, CH6_OBJECTIVE_TARGETS);
// 第7章（story-c7.js）
Object.assign(OBJECTIVE_TARGETS, CH7_OBJECTIVE_TARGETS);
// 第8章（story-c8.js）
Object.assign(OBJECTIVE_TARGETS, CH8_OBJECTIVE_TARGETS);
// 第3部 第1章（story-c9.js。今は から）
Object.assign(OBJECTIVE_TARGETS, CH9_OBJECTIVE_TARGETS);
// 第3部 第2章（story-c10.js）
Object.assign(OBJECTIVE_TARGETS, CH10_OBJECTIVE_TARGETS);
// 第3部 第3章（story-c11.js）
Object.assign(OBJECTIVE_TARGETS, CH11_OBJECTIVE_TARGETS);
// 第4部 第1章（story-c12.js。幕が 開いて いる 時だけ。第120回 Z班）
Object.assign(OBJECTIVE_TARGETS, CH12_OBJECTIVE_TARGETS);
// 第4部 第2章（story-c13.js。国の 幕が 開いて いる 時だけ。第124回 A班）
Object.assign(OBJECTIVE_TARGETS, CH13_OBJECTIVE_TARGETS);
// 第4部 第3章（story-c14.js。幕が 開いて いる 時だけ。第140回 A班）
Object.assign(OBJECTIVE_TARGETS, CH14_OBJECTIVE_TARGETS);
// 第5部 第1章（story-c15.js。幕が 開いて いる 時だけ。第150回）
Object.assign(OBJECTIVE_TARGETS, CH15_OBJECTIVE_TARGETS);
Object.assign(OBJECTIVE_TARGETS, CH16BC_OBJECTIVE_TARGETS);

// たのまれごと（name … クエストの 名前、who … 報告する 人、ready … もう 報告できる）
export function subQuests(c) {
  const f = (k) => !!c.flags?.[k];
  const has = (id) => (c.items || []).some((e) => e.id === id && e.n > 0) || (c.keyItems || []).includes(id);
  const out = [];
  if (f('q_mike_start') && !f('q_mike_done')) {
    if (f('q_mike_found')) out.push({ name: '迷子のねこミケ', who: 'mike_girl', ready: true, text: 'リリに報告しよう' });
    else out.push({ name: '迷子のねこミケ', who: 'mike_girl', find: 'mike', ready: false, text: '星見の丘で探そう' });
  }
  if (f('q_jelly_start') && !f('q_jelly_done')) {
    const n = Math.min(3, (c.items || []).find((i) => i.id === 'jelly')?.n || 0);
    out.push({ name: 'コックの特製ゼリー', who: 'cook', ready: n >= 3, text: n >= 3 ? '酒場のコックに届けよう' : `ぷるりんゼリー ${n}/3` });
  }
  if (f('q_wolf_start') && !f('q_wolf_done')) {
    const n = Math.max(0, (c.kills?.wolf || 0) - (c.quests?.wolfBase || 0));
    out.push({ name: 'ウルフ退治', who: 'farmer_wolf', ready: n >= 5, text: n >= 5 ? '牧場のおじさんに報告しよう' : `${Math.min(5, n)}/5ひき` });
  }
  if (has('bottle_letter') && !f('q_bottle_done')) out.push({ name: 'びんの手紙', who: 'mina', ready: true, text: 'カモメ港のミナに渡そう' });
  // 夜だけの たのまれごと（night.js）
  if (f('q_ghost_start') && !f('q_ghost_done')) {
    if (has('music_box')) out.push({ name: 'ゆうれいのオルゴール', who: 'night_ghost', ready: true, text: '夜のホシフル村で、幽霊の女の子に渡そう' });
    else out.push({ name: 'ゆうれいのオルゴール', who: 'night_ghost', find: 'night_glint', ready: false, text: '夜の星見の丘で探そう' });
  }
  // 第3章（story-ch3.js）
  const count = (id) => (c.items || []).filter((i) => i.id === id).reduce((s, i) => s + (i.n || 0), 0);
  out.push(...ch3SubQuests(c, f, has, count));
  // 第4章クリアの あとの たのまれごと（sidequests.js）
  out.push(...labSubQuests(c, f, has));
  // 第4部 第2章 第2幕の 先回りクエスト（朝日のかけら）
  out.push(...c13bSubQuests(c, f, has));
  // 第4部 第2章 第3幕の 先回りクエスト（金のくつ）
  out.push(...c13cSubQuests(c, f, has));
  return out;
}

let npcIndex = null;
function npcPos(id) {
  if (!npcIndex) {
    npcIndex = new Map();
    for (const m of Object.values(MAPS)) for (const n of m.npcs || []) if (!npcIndex.has(n.id)) npcIndex.set(n.id, { map: m.id, x: Math.floor(n.x), y: Math.floor(n.y) });
  }
  return npcIndex.get(id) || null;
}

// unless の ついた 行き先を、もう すんだ ぶんだけ はぶく
export function liveTargets(c, specs, pos = null) {
  const has = (f) => !!c?.flags?.[f];
  const base = specs.filter((s) => (!s.need || [].concat(s.need).every(has)) && !(pos && s.side && (pos.x < s.side[0] || pos.x >= s.side[1] + 1)));
  const left = base.filter((s) => !(s.unless && has(s.unless)) && !(s.away && has(s.away.from) && !s.away.until.every(has)));
  return left.length ? left : base;
}

// 第142回 M: その 人が 立つ 所 ぜんぶ（同じ id の 人が いくつかの 地図に いる 時も。n … 人の データ。出る 条件 show を 見る ため）
let npcAll = null;
export function npcSpots(id) {
  if (!npcAll) {
    npcAll = new Map();
    for (const m of Object.values(MAPS)) for (const n of m.npcs || []) {
      if (!npcAll.has(n.id)) npcAll.set(n.id, []);
      npcAll.get(n.id).push({ map: m.id, x: Math.floor(n.x), y: Math.floor(n.y), n });
    }
  }
  return npcAll.get(id) || [];
}

function resolve(spec) {
  if (spec.npc) {
    const p = npcPos(spec.npc);
    return p && { ...p, npc: spec.npc, tip: spec.tip };
  }
  return MAPS[spec.map] ? { map: spec.map, x: spec.x, y: spec.y, via: spec.via } : null;
}

// マップの つながり（出入り口・船）
// 第108回: つながりごとに 出る じょうけん（show）を もつ。まだ 出て いない 出入り口（物語の 先で ひらく 近道 など）を 道に しない
//   （前は じょうけんを 見ずに いちばん 近い つながりを えらび、矢印が まだ ない 切りかぶを さして いた）
//   link.show … その つながりの じょうけん（ない 時は 同じ マスの 出入り口の じょうけん）
let links = null;
let linksFrom = null;
function mapLinks() {
  if (links) return links;
  links = [];
  for (const m of Object.values(MAPS)) for (const w of m.warps || []) if (w.to?.map) {
    links.push({ from: m.id, x: w.x, y: w.y, to: w.to.map, show: w.alt ? { ...w.show, not: [...(w.show?.not || []), w.alt.flag] } : w.show || null });
    if (w.alt) links.push({ from: m.id, x: w.x, y: w.y, to: w.alt.to.map, show: { ...w.show, all: [...(w.show?.all || []), w.alt.flag] } });
  }
  // ほかの つながり（第4章の すなかぜ号: ドゥナの さんばしの 船 ⇔ 砂の海の さんばし。マップの links）
  for (const m of Object.values(MAPS)) {
    for (const l of m.links || []) {
      const w = (m.warps || []).find((k) => k.x === l.x && k.y === l.y && k.to?.map === l.to);
      links.push({ from: m.id, x: l.x, y: l.y, to: l.to, show: l.show || w?.show || null });
    }
  }
  // 船: さんばしの しおかぜ号 ⇔ カモメ港の 船長
  const ship = npcPos('ship');
  const cap = npcPos('port_captain');
  if (ship && cap) {
    links.push({ from: ship.map, x: ship.x, y: ship.y, to: cap.map, show: null });
    links.push({ from: cap.map, x: cap.x, y: cap.y, to: ship.map, show: null });
  }
  // 第108回: おもてと うら（月の都・名前の 塔・月かげの 間。map.c11b.other）: 月かげの 戸で もう 片方へ。
  //   しるしは その 地図の 入口（さいしょの 出入り口）に いちばん 近い 戸
  for (const m of Object.values(MAPS)) {
    const other = m.c11b?.other;
    if (!other || !MAPS[other]) continue;
    const w0 = (m.warps || [])[0] || { x: m.w >> 1, y: m.h - 1 };
    let best = null;
    for (let i = 0; i < m.tiles.length; i++) {
      if (m.tiles[i] !== T.C11B_DOOR) continue;
      const x = i % m.w, y = Math.floor(i / m.w);
      const d = Math.abs(x - w0.x) + Math.abs(y - w0.y);
      if (!best || d < best.d) best = { x, y, d };
    }
    if (best) links.push({ from: m.id, x: best.x, y: best.y, to: other, show: null, pair: true });
  }
  // 第108回: 空の 地方の はし（風の笛で とんで、となりの 地方へ。data/sky.js の SKY_MAPS の edges）。しるしは はしの まん中
  for (const [id, r] of Object.entries(SKY_MAPS)) {
    const m = MAPS[id];
    if (!m) continue;
    for (const [edge, to] of Object.entries(r.edges || {})) {
      const need = [SKY_FLAG, ...(SKY_MAPS[to]?.need ? [SKY_MAPS[to].need] : [])];
      // はしの 2マス 内がわ（はしの 近くだと 大きな 地図の 絵の 外に なって しるしが 見えない。menu.js の drawQuestMarks）
      links.push({ from: id, x: Math.floor(m.w / 2), y: edge === 'north' ? 2 : m.h - 3, to, show: { all: need }, sky: edge });
    }
  }
  linksFrom = new Map();
  for (const l of links) {
    if (!linksFrom.has(l.from)) linksFrom.set(l.from, []);
    linksFrom.get(l.from).push(l);
  }
  return links;
}

// 第142回 M: この 地図から 入れる 町・洞窟・家（その 奥も）と、その 入り口。もどり値: Map(地図の id → { x, y })
//   ・フィールドから 別の フィールド（別の 地方）へは 出ない。小さい 村の 地図（duna・hoshiyomi など）は 町と みる
//   ・町・村へは この 地図から じかに 入る 時だけ（洞窟を ぬけた 先の 町は「中」では ない）・洞窟や 家から 外（フィールド・町）へは もどらない
const VILLAGE_MAX = 3600; // これより せまい フィールドの 地図は 村（60×60 マス）
export function innerExits(mapId, has = () => true) {
  mapLinks();
  const start = MAPS[mapId];
  const out = new Map();
  if (!start) return out;
  const area = (m) => m.w * m.h;
  const open = start.kind === 'field';
  const q = [mapId];
  for (let h = 0; h < q.length; h++) {
    for (const l of linksFrom.get(q[h]) || []) {
      const m = MAPS[l.to];
      if (!m || l.to === mapId || out.has(l.to) || (l.show && !condOk(l.show, has))) continue;
      if (m.kind === 'field' || m.kind === 'town') {
        if (h > 0 || !open || (m.kind === 'field' && (area(m) > VILLAGE_MAX || area(m) >= area(start)))) continue;
      }
      out.set(l.to, h ? out.get(q[h]) : { x: l.x, y: l.y });
      q.push(l.to);
    }
  }
  return out;
}

// 第142回 M: 別の 地図に いる 家族の ほうへ（地図の 上の 出入り口。歩いて 行けない 時は null）
export function exitToward(c, from, to) {
  const s = MAPS[from] && MAPS[to] ? firstStep(from, to, routeHas(c)) : null;
  return s && !s.how ? { x: s.x, y: s.y } : null;
}

// いまの マップから 行き先の マップへ 行く ための 最初の 出口（has … その 人の フラグ。まだ ない 出入り口は 通らない）
// hops … 地図の 上に ない つながりも 使う（{ c, rura }。空を とんで 別の 地方へ・雲の上へ・rura の 時は ルーラも）。もどり値の how … 'fly' / 'rura'
// 道の えらび方（stepOf）: 地図の つながり だけ → 空も → ルーラも の じゅん（地図の 上の 出口が ある 時は そこに しるしを 出す）
function hopEdges(c, has, mapId, rura) {
  const out = [];
  const m = MAPS[mapId];
  // 空を とんで 別の 地方へ（「別の地方へ飛ぶ」。とべる 地方 どうし）・雲の上へ（天のとばりが 開いた あと）
  if (SKY_MAPS[mapId] && has(SKY_FLAG)) {
    for (const [id, r] of Object.entries(SKY_MAPS)) {
      if (id === mapId || (r.need && !has(r.need))) continue;
      if (r.aboveVeil && !has(VEIL.open)) continue;
      out.push({ to: id, how: 'fly', name: r.name });
    }
  }
  // ルーラ（行った 町。唱えられる 地図から。rura … ルーラも 使う 時だけ）
  if (rura && m && ruraMapOk(m)) {
    const table = ruraPlaceTable();
    for (const id of ruraPlaceIds(c?.visited, c?.flags)) {
      const p = table[id];
      if (noNameText(mapId, p.map, c?.flags)) continue; // 番号の 大地の 中どうしは 飛べない
      out.push({ to: p.map || 'overworld', how: 'rura', name: p.name, place: id });
    }
  }
  return out;
}
function firstStep(fromMap, toMap, has = () => true, hops = null) {
  if (fromMap === toMap) return null;
  mapLinks();
  const prev = new Map([[fromMap, null]]);
  const q = [fromMap];
  for (let h = 0; h < q.length; h++) {
    const cur = q[h];
    if (cur === toMap) break;
    const edges = [...(linksFrom.get(cur) || []), ...(hops ? hopEdges(hops.c, has, cur, hops.rura) : [])];
    for (const l of edges) {
      if (prev.has(l.to) || (l.show && !condOk(l.show, has))) continue;
      prev.set(l.to, { map: cur, link: l });
      q.push(l.to);
    }
  }
  if (!prev.has(toMap)) return null;
  let node = toMap;
  let step = null;
  while (prev.get(node)) {
    step = prev.get(node).link;
    node = prev.get(node).map;
  }
  if (!step) return null;
  return step.how ? { how: step.how, name: step.name, place: step.place || null, to: step.to } : { x: step.x, y: step.y, sky: step.sky || null };
}

// テスト・道具用: from から to へ 行ける 時の 最初の 一歩（hops … とんで・ルーラも 使う）
export function questRoute(c, from, to, hops = false) {
  return hops ? stepOf(c, from, to, routeHas(c)) : firstStep(from, to, routeHas(c));
}
function stepOf(c, from, to, has) {
  return firstStep(from, to, has) || firstStep(from, to, has, { c, rura: false }) || firstStep(from, to, has, { c, rura: true });
}

// 2行の 目標（すきな じゅんの 赤と 緑 など）: 行ごとに 行き先が ある 時は、行ごとに しるしを 出す（label … 「緑の行き先」など）
//   前は 上の 行の 行き先の マップへの 矢印 だけで、下の 行（緑）を すすめて いる 人には 炎の山への 矢印が 出て いた
export function objectiveLines(objective) {
  // 第135回 F4班: 「尋ねよう」を「訪ねよう」に 直した（前の セーブの 目標の 文でも 行き先が 出る ように）
  const text = (objective || '').replace(/を尋ねよう$/, 'を訪ねよう');
  const lines = text.split('\n');
  if (lines.length < 2 || !lines.every((l) => OBJECTIVE_TARGETS[l])) return [{ specs: OBJECTIVE_TARGETS[text], label: '次の行き先' }];
  return lines.map((l) => {
    const head = l.split('：')[0];
    return { specs: OBJECTIVE_TARGETS[l], label: head.length <= 2 && head !== l ? `${head}の行き先` : '次の行き先' };
  });
}

// このマップに 出す しるし（色と 形は client/render/map-marks.js。第142回 M で 4色に した）
//   kind … 'main'（次の 行き先。赤）/ 'sub'（受けて いる たのまれごと。青）/ 'subReady'（報告できる。青に ✓）/ 'ask'（これから 受けられる。黄色の「！」）
//   via … 別の マップに ある ときの 出口（とちゅうの 道しるべ）/ npc … この 地図に いる その 人（頭の 上の しるし）/ n … 同じ 所に いくつ
//   subs … 受けて いる たのまれごとの 一らん（ふつうは その 人の もの。家族を 手伝って いる 時は リーダーの もの）/ pos … 自分の いる 所（side の ある 行き先だけが 見る）
// 道を さがす 時の フラグ（'@' で 始まる もの … 夜・水の 高さ など その 場で かわる もの … は「いつか 通れる」と みる）
const routeHas = (c) => (f) => (typeof f === 'string' && f[0] === '@') || !!c?.flags?.[f];
export function questMarks(c, mapId, objective = c?.objective, subs = subQuests(c || {}), pos = null) {
  const out = [];
  const has = routeHas(c);
  const add = (specs, kind, label) => {
    const spots = specs.map(resolve).filter(Boolean);
    if (!spots.length) return;
    const here = spots.filter((p) => p.map === mapId);
    if (here.length) {
      for (const p of here) out.push({ x: p.x, y: p.y, kind, label, via: !!p.via, ...(p.npc ? { npc: p.npc } : {}), ...(p.tip ? { tip: p.tip } : {}) });
      return;
    }
    // 第108回: 行ける 行き先の うち、さいしょの もの（行き先の じゅんが 先の もの）への 出口
    //   地図の 上の つながりで 行けない 時は、とんで・ルーラで 行く 道の 出口（ダンジョンの 外へ。その 先は questHop の ことば）
    for (const p of spots) {
      const step = stepOf(c, mapId, p.map, has);
      if (!step) continue;
      if (!step.how) out.push({ x: step.x, y: step.y, kind, label, via: true, ...(step.sky ? { sky: step.sky } : {}) });
      return;
    }
  };
  for (const { specs, label } of objectiveLines(objective)) if (specs) add(liveTargets(c, specs, pos), 'main', label);
  for (const q of subs) {
    // 第142回 M: 1つの たのまれごとに しるしは 1つ（さがす 物・手配の 魔物の さいごに 見た 所 → なければ 報告する 人）。前は さがす 物と たのんだ 人の 両方
    const find = !q.ready && [q.find && { npc: q.find }, q.at].filter((x) => x && resolve(x));
    if (find && find.length) for (const x of find) add([x], 'sub', q.name);
    else add([{ npc: q.who }], q.ready ? 'subReady' : 'sub', q.name);
  }
  // 第50回 N4: 困っている人（クエストの 画面で えらんだ 1人）
  const ask = askPinQuest(c);
  if (ask) {
    const i = out.length;
    add([{ npc: ask.npc }], 'ask', ask.who);
    for (const m of out.slice(i)) m.pin = true; // 自分で えらんだ しるし（たのまれごとの しるしを 出さない 設定でも 出す）
  }
  return mergeMarks(out);
}

// おなじ 場所の おなじ 色は 1つに（n … いくつ）。ちがう 色は のこす（画面で 少し ずらす … map-marks.js）
//   青は 報告できる 物が 先。第108回: 2行の 目標で 赤と 緑が 同じ 出口を 通る 時は「次の行き先」（片方の 色の 名前に しない）
export function mergeMarks(list) {
  const seen = new Map();
  for (const m of list) {
    const k = `${m.x},${m.y},${m.kind === 'subReady' ? 'sub' : m.kind}`;
    const was = seen.get(k);
    if (!was) { seen.set(k, m); continue; }
    if (m.kind === 'main') { if (was.label !== m.label) seen.set(k, { ...was, label: '次の行き先' }); continue; }
    if (m.kind !== 'ask' && was.label === m.label) continue;
    const top = was.kind !== 'subReady' && m.kind === 'subReady' ? m : was;
    seen.set(k, { ...top, npc: was.npc || m.npc, n: (was.n || 1) + (m.n || 1), ...(was.pin || m.pin ? { pin: true } : {}) });
  }
  return [...seen.values()];
}

// 第108回: 地図の 上の 出入り口では 行けない 時の 行き方（空を とんで 別の 地方へ・ルーラ）。「はなす」の さいごの ことばに 使う
//   もどり値: null（この 地図に しるしが ある・行き方が ない）/ { how: 'fly' | 'rura', name … 地方・町の 名前, label }
export function questHop(c, mapId, objective = c?.objective) {
  const has = routeHas(c);
  const marks = questMarks(c, mapId, objective).filter((m) => m.kind === 'main');
  if (marks.length) return null;
  for (const { specs, label } of objectiveLines(objective)) {
    if (!specs) continue;
    for (const p of liveTargets(c, specs).map(resolve).filter(Boolean)) {
      if (p.map === mapId) continue;
      const step = stepOf(c, mapId, p.map, has);
      if (!step) continue;
      return step.how ? { ...step, label } : null;
    }
  }
  return null;
}

// 目標の 場所の 名前（クエストの 画面に 出す）
export function whereName(spec) {
  const p = resolve(spec);
  const m = p && MAPS[p.map];
  if (!m) return '';
  // 村・町・港・森などの 名前（なければ マップの 名前）
  return m.areaName?.(Math.floor(p.x), Math.floor(p.y)) || m.name || '';
}
