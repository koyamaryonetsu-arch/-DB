// 上の 職業の 服（res 8）: 幻（tier 4）・伝説（3）・超級（2）・上級（1）の よろい・ローブ・ドレス・マント・冠
//   形・色・しるしは この ゲームの ために かんがえた もの（職業の 名まえの もとに なった 作品の 服は うつさない）
//   LOOKS: 職業 → みため。type: 'plate' | 'robe'（gown: ドレス、open: 長い 上着）。部品は hero-fine-regal-*.js
//   色の 名まえ: main おもて  sub 下の 段  panel まえの 布  metal 板  p2 2まいめの 板  under 板の 下  trim ふち  cuff そでぐち・こて
import { wearsJob } from './hero-outfit.js';
import { metalOf, silk6, fur6, gem6, cloth6, glint } from './hero-fine-regal-kit.js';
import * as armor from './hero-fine-regal-armor.js';
import * as robe from './hero-fine-regal-robe.js';
import * as cp from './hero-fine-regal-cape.js';
import { HEADS, halo } from './hero-fine-regal-head.js';
import { HEADS2 } from './hero-fine-regal-new.js';

const HEAD = { ...HEADS, ...HEADS2 };

const L = (type, tier, o) => ({ type, tier, ...o });
export const LOOKS = {
  // ───── 幻 ─────
  // 天つ星の よろい: 白金に くれないの 布・はねの かた当て・星の マント
  super_hero: L('plate', 4, { metal: '#f2e6c8', p2: 'gold', under: '#8a1c34', tab: '#a8203c', trim: 'gold', gem: '#ff5a4a', emb: 'star', pad: { kind: 'wing', size: 1.08 }, cape: { glow: '#ffb45a', m: '#b01c3c', in: '#f0c860', hem: 'smooth', w: 8.2, len: 39.2, band: 'dia', emb: 'star', emR: 3.5, collar: 'roll' }, head: { kind: 'diadem', side: 'wing', front: 'plate' } }),
  // 破と 創: 左は 夜・右は 若葉の 2色の よろい
  chaos_creator: L('plate', 4, { metal: '#5a3a96', p2: '#2f9a6c', under: '#1c1430', tab: '#241a3e', trim: 'gold', gem: '#6affc0', horn: '#2fae78', emb: 'twin', pad: { kind: 'crystal', size: 1.05, right: '#2f9a6c' }, gem2: '#a06af0', cape: { glow: '#5affc0', m: '#3c1f78', m2: '#17684a', in: '#120c24', hem: 'jag', w: 8.4, len: 38.6, band: null, emb: 'twin', emR: 3.6, collar: 'high' }, head: { kind: 'diadem', side: 'crystal', front: 'plate' } }),
  // 空の 衣: 白 → 空色の 段、頭の うしろに 日の 輪
  weather_god: L('robe', 4, { main: '#eef4ff', sub: '#5aa8f0', panel: '#3a86e0', lapel: '#4a96ec', trim: 'gold', gem: '#ffb02e', emb: 'sky', band: 'wave', sash: '#2a62c0', cuff: '#4a96ec', inn: '#2a5ab0', boot: '#dfe8f8', legs: '#8aa8d8', cape: { glow: '#c8f0ff', m: '#2f7ae0', in: '#dceaff', hem: 'scallop', w: 8.6, len: 39.2, band: 'wave', emb: 'sky', emR: 3.6, collar: 'roll' }, capelet: true, halo: true, head: { kind: 'diadem', side: 'none' } }),
  // 銀河: 夜の 色の ドレス（男は 長い 上着）・星の マント・水晶の つばさ
  galaxy_queen: L('robe', 4, { gown: true, main: '#3b2a9c', sub: '#b49cf6', panel: '#e9e2ff', lapel: '#5a42c8', trim: '#dfe6ff', gem: '#ff7ad8', gem2: '#7ac8ff', emb: 'orbit', band: 'dia', sash: '#6a4ae0', cuff: '#cfc6ff', puff: true, sleeve: '#2a1e78', stars: true, boot: '#cfd0f4', legs: '#2a1e78', cape: { glow: '#c06aff', m: '#1c1462', in: '#8a6af0', hem: 'smooth', w: 8.8, len: 39.4, band: 'dia', emb: 'orbit', emR: 3.4, collar: 'high', stars: true }, wings: { m: '#d8d6ff', m2: '#b2a4fa', tip: '#7ad8ff' }, head: { kind: 'crown', h: 5.0, pm: '#dfe6ff' }, masc: { gown: false, open: true, puff: false, panel: null, wings: null, legs: '#e6e4f8', boot: '#4a3ab0', pad: { kind: 'epaulet', size: 1.02 } } }),
  // 大魔導: 深い 緑の 衣・広い つばの 帽子・毛皮の えり
  grand_magus: L('robe', 4, { main: '#14533f', sub: '#7a1a2c', panel: '#7a1a2c', lapel: '#0f3d30', trim: 'gold', gem: '#5affa0', emb: 'spark', band: 'dia', sash: '#7a1a2c', cuff: '#7a1a2c', inn: '#4a1020', boot: '#3a2430', legs: '#1c2a26', stars: true, cape: { glow: '#4ae08a', m: '#123c30', in: '#8a1c30', hem: 'smooth', w: 8.7, len: 39.3, band: 'dia', emb: 'spark', emR: 3.7, fur: '#4a3a54', stars: false }, head: { kind: 'wizard', m: '#14533f', in: '#7a1a2c', band: '#7a1a2c' } }),
  // 混沌の 陣ばおり: 藍と 金・高い えり
  chaos_gunshi: L('robe', 4, { main: '#38287e', sub: '#e4dcf4', panel: '#ece4f6', lapel: '#241a56', trim: 'gold', gem: '#c06aff', emb: 'swirl', band: 'wave', sash: '#8a2a8e', cuff: '#241a56', inn: '#8a2a8e', boot: '#2a2044', legs: '#2a2044', metal: '#4a389a', p2: 'gold', pad: { kind: 'flare', size: 0.98 }, cape: { glow: '#b04aff', m: '#1c143e', in: '#7a34b0', hem: 'split', w: 8.6, len: 39, band: null, emb: 'swirl', emR: 3.7, collar: 'high' }, head: { kind: 'diadem', side: 'none', front: 'plate' } }),
  // 炎と 雷の 竜よろい: 紺の うろこ・くれないの つばさ マント
  ryujin_kenshi: L('plate', 4, { metal: '#2c4a92', p2: '#c23a34', under: '#1c1a34', tab: '#a82430', trim: 'gold', gem: '#6ad0ff', horn: '#f0dcae', emb: 'dragon', scale: true, pad: { kind: 'spike', size: 1.12 }, cape: { glow: '#ff9a3a', m: '#a81f2c', in: '#26408a', hem: 'wing', w: 9.0, len: 39.2, band: null, emb: 'dragon', emR: 3.6, collar: 'roll' }, head: { kind: 'diadem', side: 'horn', front: 'plate' } }),
  // 国の 宝の 礼服: 白と くれない・肩の 金の 房・白い 毛皮
  kuni_saishou: L('robe', 4, { main: '#f4ecdc', sub: '#9a1f34', panel: '#9a1f34', lapel: '#1f3478', trim: 'gold', gem: '#ff4a5a', emb: 'scale', band: 'leaf', sash: '#1f3478', cuff: '#1f3478', inn: '#9a1f34', slim: true, boot: '#5a2430', legs: '#1f3478', p2: '#1f3478', pad: { kind: 'epaulet', size: 1.06 }, cape: { glow: '#ff7a5a', m: '#9a1f34', in: '#f4ecdc', hem: 'smooth', w: 8.7, len: 39.4, band: 'leaf', emb: 'scale', emR: 3.6, fur: '#f6f2ea' }, head: { kind: 'crown', h: 3.6, peak: 'leaf' } }),
  // 円陣の 長衣: こげ茶と 青銅・青い 光の 宝石
  touka_madoushi: L('robe', 4, { open: true, main: '#7c2230', panel: null, lapel: '#2a2436', trim: 'gold', gem: '#4ad0ff', emb: 'ring', band: 'fang', sash: '#2a2436', cuff: '#2a2436', slim: true, boot: '#4a2e22', legs: '#3a3446', metal: '#b87840', p2: '#2a2436', pad: { kind: 'dome', size: 0.98 }, cape: { glow: '#6ad8ff', m: '#eadfc8', in: '#7c2230', hem: 'split', w: 8.3, len: 38.8, band: null, emb: 'ring', emR: 3.7, collar: 'roll' }, head: { kind: 'diadem', side: 'none' } }),
  // 大海の 船長: 紺の 長い 上着・金の 房・羽かざりの 大帽子
  pirate_king: L('robe', 4, { open: true, main: '#1d3a6e', panel: null, chest: 'skin', lapel: '#b8303c', trim: 'gold', gem: '#ff4a5a', emb: 'compass', band: 'wave', sash: '#b8303c', cuff: '#b8303c', slim: true, boot: '#4a2a1e', legs: '#e8dcc4', p2: '#b8303c', pad: { kind: 'epaulet', size: 1.08 }, cape: { glow: '#ff8a4a', m: '#8e1c2c', in: '#e0b04a', hem: 'jag', w: 8.7, len: 38.4, band: null, emb: 'compass', emR: 3.8, collar: 'high' }, head: { kind: 'captain', m: '#1d3a6e', plume: '#f4f0e6' } }),
  // ───── 伝説 ─────
  // 夜明けの よろい: 真珠色の 板・群青・桃色の 夜明けの マント
  loto_hero: L('plate', 3, { metal: '#dfe4f2', p2: '#37539e', under: '#24346e', tab: '#37539e', trim: 'gold', gem: '#ff8a4a', emb: 'dawn', pad: { kind: 'dome', size: 1.02 }, cape: { m: '#2b4596', in: '#f0a07a', hem: 'smooth', w: 7.9, len: 38.6, band: 'dia', emb: 'dawn', emR: 3.2, collar: 'roll' }, head: { kind: 'helm', side: 'none' } }),
  // 夜の 王: 黒紫の 板・角・やぶれた マント・毛皮
  maou: L('plate', 3, { metal: '#4c3a70', p2: '#241a38', under: '#1e142e', tab: '#6a1430', trim: 'gold', gem: '#ff3a5a', horn: '#d8c8b0', emb: 'night', pad: { kind: 'horn', size: 1.08 }, cape: { m: '#5e1230', in: '#2a1238', hem: 'jag', w: 8.5, len: 38.8, band: null, emb: 'night', emR: 3.4, fur: '#3a3048' }, head: { kind: 'helm', side: 'horn' } }),
  // 日食の よろい: 黒曜石と 熾火の 色
  hakaishin: L('plate', 3, { metal: '#3a3442', p2: '#a8441c', under: '#1a1420', tab: '#7a2a14', trim: '#e88a3a', gem: '#ffc04a', horn: '#e07028', emb: 'eclipse', pad: { kind: 'spike', size: 1.02 }, cape: { m: '#2a2230', in: '#b84a1c', hem: 'jag', w: 8.0, len: 38.4, band: null, emb: 'eclipse', emR: 3.4, collar: 'high' }, head: { kind: 'crown', peak: 'flame', h: 4.4, noTop: true } }),
  // 氷の 精: 青緑の 段・水晶の 冠
  fifth_spirit: L('robe', 3, { gown: true, main: '#2f9cae', sub: '#dff8fa', panel: '#c8f2f4', lapel: '#7ad4dc', trim: '#e8f6ff', gem: '#5affe8', gem2: '#a8f4ff', emb: 'flake', band: 'dia', sash: '#1f6e88', cuff: '#dff8fa', sleeve: '#58bcc8', boot: '#bfeaf0', legs: '#1f6e88', cape: { m: '#bdeef2', in: '#2f8ca6', hem: 'jag', w: 8.1, len: 38.8, band: null, emb: 'flake', emR: 3.3, collar: 'roll' }, head: { kind: 'diadem', side: 'crystal' }, masc: { gown: false } }),
  // 深い 森の 竜の よろい
  ryumajin: L('plate', 3, { metal: '#2e6a4c', p2: '#7a4a24', under: '#26201c', tab: '#4a2c1a', trim: 'bronze', gem: '#ffce4a', horn: '#e8d6a8', emb: 'dragon', scale: true, pad: { kind: 'spike', size: 1.04 }, cape: { m: '#234e3a', in: '#8a5a2a', hem: 'wing', w: 8.4, len: 38.8, band: null, emb: 'dragon', emR: 3.2, collar: 'roll' }, head: { kind: 'diadem', side: 'horn' } }),
  // 夕ぐれの 女王: うすべにと ぶどう色の ドレス
  neo_queen: L('robe', 3, { gown: true, main: '#b8527e', sub: '#ffe6e0', panel: '#ffeee6', lapel: '#d88aa4', trim: 'gold', gem: '#7ae0d0', emb: 'heart', band: 'leaf', sash: '#7a2c5c', cuff: '#ffe6e0', sleeve: '#b8527e', puff: true, boot: '#f0c8c0', legs: '#7a2c5c', cape: { m: '#6e2654', in: '#f0b8b0', hem: 'scallop', w: 8.2, len: 38.9, band: 'leaf', emb: 'heart', emR: 3.0, collar: 'roll' }, wings: { m: '#fff4ee', m2: '#ffd8d0', tip: '#f0a0a8' }, head: { kind: 'crown', peak: 'leaf', h: 3.4 }, masc: { gown: false, open: true, puff: false, panel: null, wings: null, legs: '#f4e4e0' } }),
  // 大だての よろい: 白金と 青緑・つばさ
  guard_god: L('plate', 3, { metal: '#e6ecf4', p2: '#2f8f98', under: '#1f5a68', tab: '#2f8f98', trim: 'gold', gem: '#5ae8e0', emb: 'shield', pad: { kind: 'dome', size: 1.14, lames: 2 }, cape: { m: '#23707c', in: '#eef4f8', hem: 'smooth', w: 8.0, len: 38.8, band: 'dia', emb: 'shield', emR: 3.0, collar: 'roll' }, wings: { m: '#fbfdff', m2: '#e2eef8', tip: '#8adce0' }, head: { kind: 'helm', side: 'wing' } }),
  // 明けと 宵の よろい: 半分は 白・半分は すみれ色
  kenshin: L('plate', 3, { metal: '#6a4aa8', p2: '#e8e4f2', under: '#221a3a', tab: '#3a2a68', trim: 'gold', gem: '#ffd84a', emb: 'twin', pad: { kind: 'flare', size: 0.98, right: '#efeaf4' }, cape: { m: '#2e2058', m2: '#e6e0f0', in: '#8a6ad0', hem: 'split', w: 8.1, len: 38.8, band: null, emb: 'twin', emR: 3.3, collar: 'roll' }, head: { kind: 'diadem', side: 'none', front: 'plate' } }),
  // 若葉の 長衣: なま成りと こけ色
  sennen_mage: L('robe', 3, { main: '#efe8d4', sub: '#5c7a3a', panel: '#5c7a3a', lapel: '#7c9a50', trim: 'gold', gem: '#ff9a5a', emb: 'leaf', band: 'leaf', sash: '#7a5230', cuff: '#7c9a50', inn: '#4a6230', boot: '#6a4a30', legs: '#6a5a40', capelet: true, cape: { m: '#4e6c36', in: '#efe8d4', hem: 'scallop', w: 8.0, len: 38.8, band: 'leaf', emb: 'leaf', emR: 3.2, collar: 'roll' }, head: { kind: 'diadem', side: 'leaf', m: '#7cb04a' } }),
  // 門の 番人の 長い 上着: すみ色と 青銅
  truth_gate: L('robe', 3, { open: true, main: '#39424e', panel: null, lapel: '#d8cdb4', trim: 'bronze', gem: '#6af0c8', emb: 'ring', band: 'fang', sash: '#7a4a2c', cuff: '#d8cdb4', slim: true, boot: '#3a2a24', legs: '#565c66', cape: { m: '#2a323c', in: '#a8743c', hem: 'split', w: 7.8, len: 38.6, band: null, emb: 'ring', emR: 3.4, collar: 'high' }, head: { kind: 'diadem', side: 'none' } }),
  // 風よみの 軍師: 青竹色と 白・高い 冠
  hoshin_gunshi: L('robe', 3, { main: '#2f6e6a', sub: '#f0ead8', panel: '#f0ead8', lapel: '#f0ead8', trim: 'gold', gem: '#ffc84a', emb: 'swirl', band: 'wave', sash: '#a84a2c', cuff: '#f0ead8', inn: '#1f4a4a', boot: '#3a3a3a', legs: '#28484a', cape: { m: '#eae4d2', in: '#2f6e6a', hem: 'smooth', w: 8.0, len: 38.7, band: 'wave', emb: 'swirl', emR: 3.3, collar: 'roll' }, head: { kind: 'crown', peak: 'leaf', h: 3.2, noTop: true } }),
  // 星くずの 魔道士: あい鼠と だいだい
  doramata: L('robe', 3, { open: true, main: '#4a3560', panel: null, lapel: '#d0702c', trim: 'gold', gem: '#5ae0ff', emb: 'spark', band: 'dia', sash: '#2a2038', cuff: '#d0702c', slim: true, boot: '#5a3a2a', legs: '#2a2038', metal: '#d8843c', p2: '#4a3560', pad: { kind: 'dome', size: 1.0 }, cape: { m: '#33244a', in: '#d0702c', hem: 'jag', w: 7.9, len: 38.2, band: null, emb: 'spark', emR: 3.4, collar: 'high' }, head: { kind: 'diadem', side: 'none' } }),
  // おかしの 国の ドレス
  new_kawaii: L('robe', 3, { gown: true, main: '#f88ac0', sub: '#b8f0dc', panel: '#fff6fa', lapel: '#ffd0e6', trim: '#fff2c8', gem: '#ff5a9a', gem2: '#8ae0ff', emb: 'heart', band: 'dot', sash: '#c88af0', cuff: '#fff6fa', sleeve: '#f7d4ae', skinSleeve: true, puff: true, boot: '#ffd0e6', legs: '#fff6fa', head: { kind: 'bow', m: '#ff6ab0' } }),
  // ───── 超級（同じ 部品。マントは ひかえめ・光の 色は なし。職業の 色は 今の 絵に あわせる） ─────
  dragon_knight: L('plate', 2, { metal: '#3f9a5e', p2: '#2c6e48', under: '#22342e', tab: '#1c5a3a', trim: 'gold', gem: '#ffb84a', horn: '#e6e0cc', emb: 'dragon', scale: true, pad: { kind: 'spike', size: 0.94 }, cape: { m: '#1c5a3a', in: '#12302a', hem: 'wing', w: 7.4, len: 37.4, band: null, emb: 'dragon', emR: 2.6, collar: 'roll' }, head: { kind: 'helm', side: 'horn', crest: '#c8402e' } }),
  guardian: L('plate', 2, { metal: 'steel', p2: '#5a6a8a', under: '#3a3a4a', tab: '#5a6a8a', trim: 'silver', gem: '#6ab8ff', emb: 'shield', pad: { kind: 'dome', size: 1.1 }, head: { kind: 'helm', side: 'none', crest: '#c83a3a' } }),
  sword_master: L('plate', 2, { metal: 'steel', p2: '#3a4a9a', under: '#28305e', tab: '#3a4a9a', trim: 'gold', gem: '#5aa8ff', emb: 'spark', pad: { kind: 'flare', size: 0.86 }, cape: { m: '#2a3a7a', in: '#141c40', hem: 'split', w: 7.2, len: 37.2, band: null, emb: 'spark', emR: 2.6, collar: 'roll' }, head: { kind: 'diadem', side: 'none', tm: 'silver' } }),
  magic_swordsman: L('plate', 2, { metal: '#6a5488', p2: '#3a2450', under: '#241a34', tab: '#6a2a8a', trim: 'bronze', gem: '#d07aff', emb: 'twin', pad: { kind: 'dome', size: 0.92 }, cape: { m: '#4a2068', in: '#1c1028', hem: 'jag', w: 7.2, len: 37.2, band: null, emb: 'twin', emR: 2.6, collar: 'roll' }, head: { kind: 'cowl', m: '#42205a' } }),
  archmage: L('robe', 2, { main: '#24584a', sub: '#3a7a5a', panel: '#3f9a6a', lapel: '#183e34', trim: 'gold', gem: '#6affb0', emb: 'spark', band: 'dia', sash: '#183e34', cuff: '#183e34', inn: '#143028', boot: '#3a3430', legs: '#1c2a26', cape: { m: '#173a30', in: '#2f7a5c', hem: 'smooth', w: 7.3, len: 37.6, band: 'dia', emb: 'spark', emR: 2.6, collar: 'roll' }, head: { kind: 'wizard', plain: true, m: '#24584a', in: '#143028', band: '#3f9a6a' } }),
  high_priest: L('robe', 2, { main: '#fbf6e6', sub: '#c8963c', panel: '#e8c468', lapel: '#e8c468', trim: 'gold', gem: '#5ab8ff', emb: 'sky', band: 'leaf', hem: '#c8963c', sash: '#a87a2c', cuff: '#e8c468', inn: '#b88a3c', boot: '#e8e0cc', legs: '#c8b890', cape: { m: '#d8a034', in: '#faf0d8', hem: 'smooth', w: 7.3, len: 37.6, band: 'leaf', emb: 'sky', emR: 2.6, bg: '#8a5a1c', collar: 'roll' }, head: { kind: 'mitre', m: '#f8f4ea' } }),
  daikenja: L('robe', 2, { main: '#2c3488', sub: '#4a54b0', panel: '#e4e8f4', lapel: '#1c2260', trim: '#a8bce8', gem: '#8ad8ff', emb: 'orbit', band: 'dia', sash: '#1c2260', cuff: '#1c2260', inn: '#1c2260', boot: '#3a3a5a', legs: '#24284a', stars: true, cape: { m: '#eceef8', in: '#2c3488', hem: 'smooth', w: 7.4, len: 37.8, band: 'dia', emb: 'orbit', emR: 2.7, bg: '#2c3488', collar: 'roll' }, head: { kind: 'wizard', m: '#2c3488', in: '#1c2260', band: '#dfe4f4' } }),
  summoner: L('robe', 2, { main: '#2a5e92', sub: '#4a8ec0', panel: '#d8f0f4', lapel: '#1c4470', trim: '#7ac4e8', gem: '#8affd0', emb: 'swirl', band: 'wave', sash: '#1c4470', cuff: '#1c4470', inn: '#1c4470', boot: '#38485c', legs: '#24405a', head: { kind: 'cowl', m: '#2a5e92' } }),
  tenkou_tsukai: L('robe', 2, { main: '#34328a', sub: '#24225e', panel: '#eef4ff', lapel: '#24225e', trim: 'gold', gem: '#7ad8ff', emb: 'sky', band: 'wave', sash: '#24225e', cuff: '#24225e', inn: '#1c1a4c', boot: '#4a4a7a', legs: '#24225e', cape: { m: '#e8f2ff', in: '#34328a', hem: 'scallop', w: 7.3, len: 37.6, band: 'wave', bg: '#34328a', emb: 'sky', emR: 2.6, collar: 'roll' }, head: null }),
  // 獣使いの 長: こはく色の 上着・毛皮の えり
  monster_master: L('robe', 2, { open: true, short: true, main: '#c8903a', panel: null, shirt: '#f0e4c8', lapel: '#8a5a24', trim: 'bronze', gem: '#5ae08a', emb: 'leaf', band: 'fang', sash: '#3fa35a', cuff: '#8a5a24', slim: true, sleeve: '#f4ecd8', boot: '#6a4224', legs: '#5a4632', cape: { m: '#8a5a24', in: '#5a3a1c', hem: 'jag', w: 6.6, len: 34.6, band: null, emb: 'leaf', emR: 2.4, emY: 28.8, fur: '#e8d8b0' }, head: { kind: 'bandana', m: '#c8903a', band: '#8a5a24', jewel: true } }),
  // 歌姫: 桃色と 星
  star_diva: L('robe', 2, { gown: true, main: '#f491bb', sub: '#fff2c0', panel: '#fffbe8', lapel: '#ffc8dc', trim: 'gold', gem: '#ff5a9a', gem2: '#ffe07a', emb: 'star', band: 'dia', hem: '#e0689c', sash: '#e0689c', cuff: '#fffbe8', sleeve: '#f491bb', puff: true, stars: true, boot: '#ffd8e6', legs: '#fff2f6', head: { kind: 'crown', peak: 'leaf', h: 2.6 } }),
  // 夜の 羽: 黒紫と 銀
  datenshi: L('robe', 2, { main: '#33244c', sub: '#1c1230', panel: '#5a3474', lapel: '#1c1230', trim: '#c4c6de', gem: '#c060ff', emb: 'twin', band: null, sash: '#1c1230', cuff: '#1c1230', inn: '#5a3474', boot: '#3a2e52', legs: '#241a38', wings: { m: '#3a2c54', m2: '#251a3a', tip: '#8a4ac8', small: true }, p2: '#6a5a88', head: { kind: 'brokenRing' } }),
  // くだものの ステージ衣装
  fruit_idol: L('robe', 2, { gown: true, main: '#ff7ab8', sub: '#fff4a8', panel: '#ffffff', lapel: '#ffffff', trim: '#fff0c0', gem: '#ff4a6a', gem2: '#7ae07a', emb: 'heart', band: 'dot', hem: '#ff9ccb', sash: '#ffffff', cuff: '#ffffff', skinSleeve: true, sleeve: '#f7d4ae', puff: true, boot: '#ffffff', legs: '#fff6fa', head: { kind: 'bow', m: '#ff7ab8' } }),
  // 念の 力: すみれ色の 長い 上着・銀の ふち
  psychicer: L('robe', 2, { open: true, main: '#5a34b4', panel: null, shirt: '#2e1a5c', lapel: '#3c2284', trim: 'silver', gem: '#e07aff', emb: 'orbit', band: null, sash: '#2e1a5c', cuff: '#3c2284', slim: true, boot: '#4a3a7a', legs: '#2e1a5c', cape: { m: '#cdbcf6', in: '#5a34b4', hem: 'split', w: 7.0, len: 36.4, band: null, bg: null, emb: 'orbit', emR: 2.6, collar: 'high' }, head: null }),
  // ───── 上級（飾りは 線と 小さな 宝石だけ。マントは ないか 短い） ─────
  paladin: L('plate', 1, { lite: true, metal: 'silver', p2: '#c4cee4', under: '#2f62a8', tab: '#3f7fd0', trim: 'gold', gem: '#4a9aff', emb: 'shield', pad: { kind: 'dome', size: 0.92 }, head: { kind: 'helm', side: 'wing', small: true, crest: '#3f7fd0', wc: '#e8bc50' } }),
  magic_knight: L('plate', 1, { lite: true, metal: '#aab0c8', p2: '#9a78cc', under: '#4a3470', tab: '#8a5ac8', trim: 'gold', gem: '#ffd84a', emb: 'spark', pad: { kind: 'dome', size: 0.8 }, head: { kind: 'bandana', m: '#e8b840', band: '#c8902a' } }),
  battlemaster: L('robe', 1, { open: true, short: true, main: '#c83a3a', panel: null, shirt: '#2d2330', lapel: '#2d2330', trim: 'bronze', gem: '#ffb84a', emb: null, band: null, sash: '#2d2330', cuff: '#2d2330', slim: true, boot: '#3a2c34', legs: '#9a2c30', metal: '#8a8498', p2: '#6a6478', pad: { kind: 'dome', size: 0.78 }, lite: true, head: { kind: 'bandana', m: '#2d2330', band: '#2d2330', headband: true } }),
  pirate: L('robe', 1, { open: true, short: true, main: '#2a8aa8', panel: null, shirt: '#f6f0e0', lapel: '#1e6680', trim: 'gold', gem: '#ff5a4a', emb: null, band: null, sash: '#c83a3a', cuff: '#1e6680', slim: true, sleeve: '#f6f0e0', boot: '#5a3a24', legs: '#4a4058', head: { kind: 'bandana', m: '#c83a3a', band: '#a02a2e' } }),
  tamer: L('robe', 1, { open: true, short: true, main: '#8a6a3a', panel: null, shirt: '#e0d0a8', lapel: '#6a4e28', trim: 'bronze', gem: '#ffb04a', emb: null, band: null, sash: '#5a3c20', cuff: '#6a4e28', slim: true, boot: '#5a3c22', legs: '#5a4a34', cape: { m: '#5a7a3a', in: '#38502a', hem: 'jag', w: 6.2, len: 33.4, band: null, emb: null, fur: '#b89a68' }, head: { kind: 'bandana', m: '#3fa35a', band: '#2e7c44' } }),
  sage: L('robe', 1, { main: '#3a9a56', panel: '#f0eef6', lapel: '#2c7a44', trim: '#e6ecf0', gem: '#ffd84a', emb: 'leaf', band: null, sash: '#2c7a44', cuff: '#2c7a44', inn: '#1f5a34', boot: '#5a4a34', legs: '#2c5a3c', stars: false, head: { kind: 'wizard', plain: true, m: '#3a9a56', in: '#1f5a34', band: '#e6e6f0' } }),
  fortune: L('robe', 1, { main: '#54328a', panel: '#7a4ab0', lapel: '#3c2268', trim: 'gold', gem: '#ff8ad0', emb: 'orbit', band: null, sash: '#3c2268', cuff: '#3c2268', inn: '#2c184e', boot: '#4a3a5a', legs: '#3c2268', stars: true, head: { kind: 'cowl', m: '#54328a' } }),
  // 舞台の 上着と 羽の 帽子
  superstar: L('robe', 1, { open: true, short: true, main: '#e46fa8', panel: null, shirt: '#fff6fa', lapel: '#f2c84a', trim: 'gold', gem: '#ffe07a', emb: null, band: null, sash: '#8a3a3a', cuff: '#fff0f6', slim: true, boot: '#e0b040', legs: '#a8447e', p2: '#e46fa8', pad: { kind: 'epaulet', size: 0.8 }, head: { kind: 'captain', small: true, m: '#8a3a3a', plume: '#fbf8f0' } }),
  // 山の 道士
  sennin_doshi: L('robe', 1, { main: '#3f9a7a', panel: '#f0ecdc', lapel: '#f0ecdc', trim: '#2c6a56', gem: '#ffb84a', emb: 'swirl', band: null, sash: '#b8743a', cuff: '#f0ecdc', inn: '#2c6a56', boot: '#5a4a3a', legs: '#2c5a4c', head: { kind: 'bandana', m: '#f0ecdc', band: '#d8cca8' } }),
  // 旅の 魔道士: だいだいと こげ茶
  tabi_madoshi: L('robe', 1, { open: true, short: true, main: '#d87430', panel: null, shirt: '#f4e4c4', lapel: '#8a4a20', trim: 'gold', gem: '#5ad0ff', emb: null, band: null, sash: '#5a3a22', cuff: '#8a4a20', slim: true, boot: '#5a3a22', legs: '#4e4030', cape: { m: '#5a3a22', in: '#36220f', hem: 'jag', w: 6.6, len: 35.2, band: null, emb: 'spark', emR: 2.1, emY: 28.8, collar: 'roll' }, head: { kind: 'bandana', m: '#e8bc4a', band: '#e8bc4a', headband: true } }),
  // ───── この ゲームだけの 新しい 姿（RENEW: 髪も 顔の しるしも えらんだ とおり） ─────
  // 月の 系統「月影の 舞剣士」: すみれ夜と 月の 金。短い スカートか 上着の 騎士服
  sailor_soldier: L('robe', 1, { short: true, main: '#4e3d80', panel: '#d9cdec', lapel: '#352861', trim: '#d8b45c', gem: '#ffc86a', emb: 'moon', band: null, sash: '#352861', cuff: '#d9cdec', slim: true, boot: '#6a5796', legs: '#2b2148', head: { kind: 'diadem', side: 'none' }, masc: { open: true, panel: null, shirt: '#d9cdec' } }),
  sailor_moon: L('robe', 2, { short: true, main: '#2c5a6e', sub: '#e8dcb4', panel: '#efe6c8', lapel: '#1b3b4c', trim: 'gold', gem: '#ffb84a', emb: 'moon', band: 'dia', sash: '#1b3b4c', cuff: '#efe6c8', slim: true, boot: '#d8c48a', legs: '#1b3b4c', metal: '#d9b868', p2: '#2c5a6e', pad: { kind: 'flare', size: 0.8 }, cape: { m: '#1f3f58', in: '#e2b85e', hem: 'split', w: 6.9, len: 36.8, band: null, emb: 'moon', emR: 2.8, collar: 'roll' }, head: { kind: 'diadem', side: 'none', front: 'plate' }, masc: { open: true, sub: null, panel: null, shirt: '#efe6c8' } }),
  // 雪の 系統「氷華の 女王・王」: 銀ねずと すみれ・毛皮の えり・結晶の 冠
  snow_queen: L('robe', 2, { gown: true, main: '#6f7fae', sub: '#f0f3fa', panel: '#f4f6fc', lapel: '#4c5786', trim: '#dfe6f4', gem: '#b48af0', gem2: '#d6e6ff', emb: 'flake', band: 'dia', sash: '#4c5786', cuff: '#eef1fa', sleeve: '#6f7fae', boot: '#c9d2e8', legs: '#4c5786', cape: { m: '#4a4478', in: '#cfd6ec', hem: 'scallop', w: 7.4, len: 38, band: 'dia', emb: 'flake', emR: 2.9, fur: '#fbfcff' }, head: { kind: 'diadem', side: 'crystal' }, masc: { gown: false, open: true, panel: null, shirt: '#f0f3fa', slim: true } }),
  // 太陽の 系統「夜明けの 踊り手」: サフランと 青みどり・日の かんむり
  nika: L('robe', 3, { open: true, main: '#e39a32', panel: null, shirt: '#8c3a3a', chest: 'skin', lapel: '#1f7f80', trim: 'gold', gem: '#ff7a3a', emb: 'dawn', band: 'fang', hem: '#1f7f80', sash: '#a83a44', cuff: '#1f7f80', slim: true, boot: '#a8643a', legs: '#f3e2ba', cape: { m: '#c4553a', in: '#f4c860', hem: 'split', w: 8.0, len: 38.7, band: null, emb: 'dawn', emR: 3.6, collar: 'roll' }, head: { kind: 'sunfan', pm: '#f0a040' } }),
  // 灯台の 系統「星の 海の 灯台守」: 深い 藍と ともしび色
  rosetta: L('robe', 3, { gown: true, main: '#2b3a78', sub: '#f1cf86', panel: '#f8eccb', lapel: '#1a2452', trim: 'gold', gem: '#ffb03a', gem2: '#fff0b0', emb: 'beacon', band: 'wave', sash: '#8a3f5e', cuff: '#f8eccb', sleeve: '#2b3a78', puff: true, stars: true, boot: '#d8b878', legs: '#1a2452', cape: { m: '#1b2250', in: '#c98a4a', hem: 'smooth', w: 8.1, len: 38.9, band: 'wave', emb: 'beacon', emR: 3.4, collar: 'high', stars: true }, head: { kind: 'crown', h: 3.6 }, masc: { gown: false, open: true, puff: false, panel: null, shirt: '#f8eccb', slim: true, legs: '#4a4a6a', p2: '#2b3a78', pad: { kind: 'epaulet', size: 0.94 } } }),
  // 旅の 魔道士の 2段め: ぶどう色と 銅
  lina: L('robe', 2, { open: true, short: true, main: '#87405e', panel: null, shirt: '#f2e2c8', lapel: '#4d2a4a', trim: 'bronze', gem: '#6ae0c0', emb: 'spark', band: 'dia', hem: '#4d2a4a', sash: '#4d6a5a', cuff: '#4d2a4a', slim: true, boot: '#6a4632', legs: '#4a4252', cape: { m: '#46607a', in: '#87405e', hem: 'jag', w: 7.0, len: 36.6, band: null, emb: 'spark', emR: 2.8, collar: 'high' }, head: { kind: 'diadem', side: 'none' } }),
  // 竿の 系統「川べの 軍師」: 青ねずと 生成り・あみがさ
  fishing_doshi: L('robe', 0, { main: '#6f93a8', panel: '#efe7d2', lapel: '#efe7d2', trim: '#4a6a7c', gem: '#e87a4a', emb: null, band: null, sash: '#a8623c', cuff: '#efe7d2', inn: '#4a6a7c', boot: '#7a5a3c', legs: '#5a7080', head: { kind: 'sedge', m: '#d9b468', in: '#7a5a2c', band: '#a8623c' } }),
  taikobo: L('robe', 2, { main: '#4f7488', sub: '#2f4a58', panel: '#f1e9d6', lapel: '#2f4a58', trim: 'gold', gem: '#ff8a4a', emb: 'float', band: 'wave', hem: '#2f4a58', sash: '#b4532f', cuff: '#2f4a58', inn: '#243a46', boot: '#5a4a3a', legs: '#2f4a58', cape: { m: '#b4532f', in: '#4f7488', hem: 'smooth', w: 7.0, len: 37.2, band: 'wave', emb: 'float', emR: 2.8, collar: 'roll' }, head: { kind: 'sedge', m: '#e0bd72', in: '#7a5a2c', band: '#b4532f' } }),
  // ───── はじめの 職業（布と 光だけ。cloth: えらんだ 服の 色） ─────
  priest: L('robe', 0, { main: '#f2eee4', panel: 'cloth', lapel: 'cloth', trim: '#c9a45a', gem: '#7ac0ff', emb: null, band: null, sash: 'cloth', cuff: 'cloth', inn: '#8a8478', boot: '#8a6a48', legs: '#b8b0a0', head: null }),
  mage: L('robe', 0, { main: 'cloth', panel: '#f0e4c0', lapel: '#e2b04a', trim: '#e2b04a', gem: '#ffd84a', emb: null, band: null, sash: '#8a5a34', cuff: '#e2b04a', inn: '#3a3048', boot: '#6a4a34', legs: '#4a4058', stars: true, head: null }),
  performer: L('robe', 0, { open: true, short: true, main: 'cloth', half: '#e8b848', panel: null, shirt: '#fbf4e4', lapel: '#e8b848', trim: '#e8c878', gem: '#ff7a5a', emb: null, band: null, sash: '#a8503c', cuff: '#fbf4e4', slim: true, boot: '#a8703a', legs: '#6a5a78', head: { kind: 'jesterHat', m: 'cloth', in: '#e8b848', band: '#fbf4e4' } }),
  jester: L('robe', 0, { open: true, short: true, main: '#9a4ad0', half: '#f0b83c', panel: null, shirt: '#fff4e4', lapel: '#5ab888', trim: '#f0d080', gem: '#ff6a8a', emb: null, band: null, sash: '#5ab888', cuff: '#fff4e4', slim: true, boot: '#e0a030', legs: '#6a2e98', head: { kind: 'jesterHat', big: true, m: '#9a4ad0', in: '#f0b83c', band: '#5ab888' } }),
  idol: L('robe', 0, { gown: true, short: true, main: '#ff7ab8', sub: '#ffffff', panel: '#fff6fa', lapel: '#ffd0e6', trim: '#fff2f8', gem: '#ffd84a', emb: null, band: null, sash: '#e0559a', cuff: '#ffffff', skinSleeve: true, sleeve: '#f7d4ae', puff: true, boot: '#ffffff', legs: '#ffe6f0', head: { kind: 'bow', m: '#ffffff' } }),
  alchemist: L('robe', 0, { main: '#6f4a32', panel: '#e6d4ae', lapel: '#4a3222', trim: '#c08a48', gem: '#6ad8c0', emb: null, band: null, sash: '#3f6a62', cuff: '#4a3222', inn: '#38261a', boot: '#4a3626', legs: '#4a4036', head: null }),
};

const memo = new Map();
const COL = new Set(['main', 'sub', 'panel', 'lapel', 'sash', 'cuff', 'inn', 'under', 'tab', 'sleeve', 'shirt', 'half']);
const useCloth = (o, c) => (o === 'cloth' ? c : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, useCloth(v, c)])) : o);
const CLOTHED = new Set(['priest', 'mage', 'performer']); // 服の 色えらびが きく 職業
function make(job, fem, cloth) {
  const dye = CLOTHED.has(job), key = `${job}${fem ? 1 : 0}${dye ? cloth : ''}`;
  let C = memo.get(key);
  if (C) return C;
  const S0 = dye ? useCloth(LOOKS[job], cloth) : LOOKS[job], S = !fem && S0.masc ? { ...S0, ...S0.masc } : S0;
  C = { ...S, fem };
  for (const k of COL) if (S[k]) C[k] = silk6(S[k]);
  C.trim = metalOf(S.trim);
  C.plate = metalOf(S.metal || S.trim);
  C.p2 = metalOf(S.p2 || S.trim);
  C.gem = gem6(S.gem); C.gem2 = gem6(S.gem2 || S.gem);
  C.wc = S.head?.wc ? metalOf(S.head.wc) : null; C.horn = fur6(S.horn || '#d8c8b0');
  C.boot = metalOf(S.boot || '#5a4030'); C.legs = cloth6(S.legs || '#4a4058');
  C.inn = silk6(S.inn || S.legs || '#2a2038');
  if (S.pad?.right) C.pad = { ...S.pad, right: metalOf(S.pad.right) };
  C.hemM = S.hem ? silk6(S.hem) : S.type === 'robe' ? C.lapel : null;
  if (S.head?.crest) C.crest = silk6(S.head.crest);
  if (S.type === 'plate' && !S.tab) C.tab = C.under;
  if (S.cape) C.cape = { ...S.cape, m: silk6(S.cape.m), in: silk6(S.cape.in), m2: S.cape.m2 ? silk6(S.cape.m2) : null, bg: S.cape.bg ? silk6(S.cape.bg) : null, fur: S.cape.fur ? fur6(S.cape.fur) : null };
  if (S.wings) C.wings = { ...S.wings, m: silk6(S.wings.m), m2: silk6(S.wings.m2) };
  if (S.head) C.head = { ...S.head, m: C.wc || (S.head.m ? silk6(S.head.m) : null), in: S.head.in ? silk6(S.head.in) : null, band: S.head.band ? silk6(S.head.band) : null, plume: S.head.plume ? fur6(S.head.plume) : null, pm: S.head.pm ? metalOf(S.head.pm) : null, crest: C.crest, tm: S.head.tm ? metalOf(S.head.tm) : null };
  memo.set(key, C);
  return C;
}
// 職業の 服を きている ときだけ（よろい・ぼうしを かえたら 今の 部品）。a.worn: 職業の 服  a.ownHat: ぼうしも 職業の もの
// 髪も この ゲームの 物に する 職業: 髪型は えらんだ もの（色は 職業の 色）。額の しるし・顔の きずも つけない
const OWN_HAIR = new Set(['super_hero', 'galaxy_queen', 'pirate_king', 'neo_queen', 'ryumajin', 'truth_gate', 'sennen_mage', 'touka_madoushi', 'fifth_spirit']);
// 髪の 色も えらんだ とおり・よろいを きても 元の 人物の しるしを 出さない 職業 → のこす もの（目の 色・オーラ・もちもの）
const RENEW = {
  sailor_soldier: { iris: '#7a5ac0' }, sailor_moon: { iris: '#2a7a90', prop: 'staff79', orb79: '#ffd884' },
  snow_queen: { iris: '#6a7ac8', aura: 'snow41b' }, nika: { iris: '#c8701a', aura: 'gold' },
  rosetta: { iris: '#c88a2a', aura: 'spirit41b', prop: 'staff79', orb79: '#ffc860' },
  lina: { iris: '#4a7a9a' }, taikobo: { iris: '#3a6a7a', prop: 'rod83' },
};
export function regalBody(a) {
  const R = RENEW[a.job];
  if (R) {
    a.hairStyle = a.Lk.style; a.hairM = a.Lk.hair;
    a.faceO = { ...a.faceO, iris: R.iris || a.Lk.iris, browCol: a.Lk.brow, grin: false, tired: false, fire: false };
    a.B = R; a.O.body = R;
    return R;
  }
  if (!a.worn || !OWN_HAIR.has(a.job)) return null;
  a.hairStyle = a.Lk.style;
  a.faceO = { ...a.faceO, grin: false };
  a.B = { ...a.B, hair: null, scar: false, grin: false, crest40: false, crescent40: false, handCrest40: null, mech33: false, circle33: null, earring: false };
  return a.B;
}
// ほかの 職業の 服にも 同じ マントを かける（色は '#…'。emb: しるし、hem・band・fur・collar は LOOKS の cape と 同じ）
export function regalCape(cv, { main, inner, trim = 'gold', gem = '#ff5a4a', fem = false, tier = 3, ...o }, mo = null) {
  const C = { fem, tier, trim: metalOf(trim), gem: gem6(gem), cape: { hem: 'smooth', band: 'dia', w: 7.6, ...o, m: silk6(main), in: silk6(inner), fur: o.fur ? fur6(o.fur) : null, m2: null, bg: null } };
  return { cape: (P, where) => cp.cape(cv, P, C, where, !!mo?.run), front: (P) => cp.capeFront(cv, P, C) };
}
// この 職業の 服を ここで かくか（かく 時は 係 B の 服 hero-fine-wear.js を かさねない）
export const regalOn = (a) => !!LOOKS[a.job] && !!a.worn;
export function regalKit(cv, a, K, skin) {
  if (!LOOKS[a.job] || !(a.worn || a.ownHat)) return;
  const C = { ...make(a.job, a.fem, a.O.clothC), skin }, { O, mo } = a;
  if (C.skinSleeve) C.sleeve = skin;
  if (a.ownHat && C.head) K.hat = (H, view) => HEAD[C.head.kind](cv, H, view, C);
  if (!a.worn) return;
  const bob = (P, fn) => { const b = P.side ? P.bob || 0 : 0; cv.oy += b; fn(); cv.oy -= b; };
  if (C.type === 'plate') {
    K.leg = (G, L_, P) => armor.plateLeg(cv, G, L_, P, C);
    K.arm = (A, P, up) => armor.plateArm(cv, A, P, C, up);
    K.torso = (P) => bob(P, () => (P.side ? armor.plateSide : armor.plateFront)(cv, P, C));
    K.mantle = (P) => bob(P, () => { armor.gorgetSide(cv, P, C); if (C.cape) cp.capeFront(cv, P, C); });
  } else {
    const wide = !C.slim && !C.gown && !C.open;
    K.leg = (G, L_, P) => robe.bootLeg(cv, G, L_, P, C);
    K.arm = (A, P, up) => (wide ? robe.wideArm : robe.slimArm)(cv, A, P, C, up);
    K.torso = (P) => bob(P, () => (P.side ? robe.robeSide : robe.robeFront)(cv, P, C));
    K.mantle = (P) => bob(P, () => { if (C.capelet) robe.capelet(cv, P, C); if (C.cape) cp.capeFront(cv, P, C); });
  }
  O.cape = C.cape ? { len: C.cape.len } : null;
  if (C.cape) K.cape = (P, where) => bob(P, () => cp.cape(cv, P, C, where, !!mo?.run));
  O.wings = C.wings || null;
  if (C.wings) K.wings = (P, where) => bob(P, () => cp.wings(cv, P, C, where, mo));
  O.pauldron = C.pad || null;
  if (C.pad) K.pauldron = (P, A) => armor.pauldron(cv, P, A, C);
  if (O.body?.kote86 || O.body?.kote85) O.body = { ...O.body, kote86: null, kote85: null }; // こては この 服の 板で かく
  if (OWN_HAIR.has(a.job) || RENEW[a.job]) { O.handMark = null; O.handCrest40 = null; O.sleeveR = null; }
  O.usekh = null; O.tail = null; O.glasses = false; O.torso = { kind: 'regal' };
  if (C.type === 'plate') O.glove = C.plate; else if (C.slim || C.gown) O.glove = C.skinSleeve ? null : C.cuff;
  // 今の 服の つけたし（羽織・日輪・えり など）の かわり
  K.deco = (P, where) => {
    if (where === 'neck' && !P.side && !P.back) { if (C.capelet) robe.capelet(cv, P, C); if (C.cape) cp.capeFront(cv, P, C); }
    if (where === 'backTop' && C.capelet && !C.cape) robe.capelet(cv, P, C);
  };
  // 幻: 金の ふちと 宝石が ときどき きらめく（うるさく しない: 同じ 時に 1つか 2つ）
  if (C.tier > 3) K.shine = (P) => bob(P, () => {
    const on = new Set([C.trim, C.gem, C.plate, C.p2, C.main, C.sash, C.lapel, C.cape?.m, C.cape?.m2]), t = mo ? mo.t : 0.1, S = P.side ? [[P.X(-0.4), 21.0], [P.X(-6.4), 37.2], [P.X(2.4), 28.4]] : P.back ? [[16 - 6.8, 21.4], [17.4, 28.0], [16 + 7.2, 37.0]] : [[16 - 7.4, 21.0], [16 + 6.6, 21.2], [17.0, 28.2]];
    S.forEach(([x, y], i) => { const v = Math.sin((t + i * 0.37) * Math.PI * 2); if (v > 0.25) glint(cv, x, y, v > 0.75 ? 3 : 2, on); });
  });
  if (C.halo) K.halo = (P, H) => halo(cv, P, H, C);
}
// 頭の 物が かわる 職業の、髪の つぶしかた（hero.js の headOf の かわり。絵は K.hat が かく）
const HIDES = { sedge: 'top', jesterHat: 'top' };
export function regalHat(job, eq) {
  const S = LOOKS[job];
  if (!S || eq.head || !wearsJob(eq.armor) || !(RENEW[job] || S.tier === 0)) return null;
  return { kind: 'regal', hides: HIDES[S.head?.kind] || 'band' };
}
