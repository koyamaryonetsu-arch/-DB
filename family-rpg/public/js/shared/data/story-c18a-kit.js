// 第6部 第1章 第1幕の 台本の 小さな 道具（第173回 物語の 係。story-c18a.js・-in.js・-side.js）※ ネタバレ注意
import { SPICA_NAME } from '../maps/c9a-flags.js';
import { C15A_CHIZU, C15A_ORCA } from '../maps/c15a-names.js';
import { C15C_FOLK } from '../maps/c15c-names.js';
import { KP17 } from '../maps/c17a-names.js';
import { HOME17 } from '../maps/c17d-names.js';
import { C18A } from '../maps/c18a-flags.js';
import { C18A_MARK } from '../maps/c18a-names.js';
import { objective18a } from './c18a-objective.js';
import { advanceClock } from '../world/clock.js';
import { MAPS, canStand } from '../maps/index.js';

export const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
export const N = (...lines) => lines.map((l) => ['say', null, l]);
export const SP = SPICA_NAME, NO = 'ノクト', CZ = C15A_CHIZU, OR = C15A_ORCA, KP = KP17, SV = HOME17, DK = C15C_FOLK.doko.name, GM = '港長ガモン', WS = '風の守り星', AS = '星の竜アステル', RB = 'ロボット';
export const K = C18A_MARK, A = C18A;
export const mark = (...f) => [['sync'], ...f.map((k) => ['flag', k]), ['sync']];
export const w = (ms) => ['wait', ms], hush = (ms) => ['wait', ms, true], sfx = (n) => ['sfx', n];
export const act = (id, sprite, x, y, dir = 'down', o = {}) => ['actor', id, { sprite, x, y, dir, ...o }];
export const mv = (id, x, y, speed = 2.4, o = {}) => ['move', id, [o.lift === undefined ? [x, y] : [x, y, o.lift]], { speed, ...o }];
export const gone = (...l) => l.map((k) => ['remove', k]);
export const call = (f) => ['call', async (run) => { await run.runSteps(f(run) || []); }];
export const obj = () => call((run) => { const c = run.owner.char; return [['objective', objective18a((f) => !!c.flags?.[f])]]; });
export const shout = (label) => ['together', { kind: 'shout', label }];
// 時計: 物語の 持ち主が はじめた 時だけ 進める（手伝いの 人の 時計は かえない）
export const toTime = (t) => ['call', (run) => { if (run.owner === run.init) run.batch.push(['clock', advanceClock(run.world, run.init, t)]); }];
export const NIGHT = ['night', true], DAY = ['night', 'day'], NOW = ['night'];
export const pic = (kind, o) => (kind ? ['pic18', kind, o || {}] : ['pic18']);
export const voice = (t, o) => (o ? ['voice18', t, o] : ['voice18', t]);
// 遠くの 声が、いっしょに 遊んで いる 家族の 名前を 1人ずつ
export const names18 = () => call((run) => run.everyone.flatMap((m, i) => [voice(`${i ? '' : '……'}${m.char.name}。`), hush(1500)]));
export const cloth18 = (f) => (f(K.shikaku) ? '四角' : f(K.nigo) ? 'ノクト二号' : 'ハギレ');
// 人（役者）。オルカ … c18a_orca（_sea 海を 見る・_nade なでる・_hari 針を わたす など。render/c18a-orca-art.js）。フウラ … c18a_fuura（_nuno 足の 布・_ara 羽の 乱れ）
export const sp = (x, y, dir = 'down', o) => act('sp', 'c9a_spica', x, y, dir, o), no = (x, y, dir = 'down', o) => act('no', 'nocto', x, y, dir, o), cz = (x, y, dir = 'down', o) => act('cz', 'c15_chizu', x, y, dir, o), or = (art, x, y, dir = 'down', o) => act('or', `c18a_orca${art}`, x, y, dir, o);
export const dk = (x, y, dir = 'down', o) => act('dk', 'c15c_doko', x, y, dir, o), bd = (x, y, dir = 'down', mood = '', o) => act('bd', `c15_buddy_6${mood ? `_${mood}` : ''}`, x, y, dir, o), fu = (art, x, y, dir = 'left', o) => act('fu', `c18a_fuura${art}`, x, y, dir, o), hk = (art, x, y, dir = 'down', o) => act('hk', `c18a_haruka${art}`, x, y, dir, o);
// カメラ: 見せたい 物を、どの 画面の 形でも 入れる（client/render/look-fit.js）。area … 'talk' 文の 窓・'voice' 遠くの 声
export const lookAll = (x, y, pts, area, o = {}) => ['look', x, y, { pts, area, ...o }];
// ノクトが 話す 間だけ、始めた 人の となりへ 出て 来る（船の 山・浜。いつもは ついて 来る 絵が ない）。終わったら、後ろへ もどる
const besideNo = (run) => {
  const s = run.init, m = MAPS[s.map], has = run.world.hasFlagFn(s), near = run.everyone.filter((q) => q !== s && q.map === s.map);
  return [[-1.5, 0.1], [1.5, 0.1], [-1.5, 0.9], [1.5, 0.9], [-1.5, -0.8], [1.5, -0.8], [0, 1.5], [-2.4, 0.4], [2.4, 0.4]].map(([a, b]) => [s.x + a, s.y + b]).find(([x, y]) => canStand(m, x, y, has) && canStand(m, (x + s.x) / 2, (y + s.y) / 2, has) && near.every((q) => Math.hypot(q.x - x, q.y - y) > 1)) || null;
};
export const withNo = (steps, dir = 'up') => {
  let at = null; // 立つ 所が ない 時は、出さない
  return [call((run) => { at = besideNo(run); return at ? [no(run.init.x, run.init.y - 0.05, dir), mv('no', at[0], at[1], 2.8), ['face', 'no', dir]] : []; }), ...steps, call((run) => (at ? [mv('no', run.init.x, run.init.y - 0.05, 3.2), ...gone('no')] : []))];
};
// 人ごとに じゅん番に（セーブに のこさない）
const turns = new WeakMap();
const turnOf = (x, key) => { const t = x.c ? turns.get(x.c) || turns.set(x.c, {}).get(x.c) : {}, n = t[key] || 0; t[key] = n + 1; return n; };
export const next = (x, key, l) => l[turnOf(x, key) % l.length];
// 同じく じゅん番に。さいごの 1つは、そのまま くり返す
export const nextStay = (x, key, l) => l[Math.min(turnOf(x, key), l.length - 1)];
export const list = (f, x) => (typeof f === 'function' ? f(x) || [] : f || []);
