// 第5部 第1幕: 立って いる 物・背より 高い 草・大足あと・動く 水 を、2D と 2.5D の 両方に 置く（第150回）
//   絵は c15-scene-parts.js（こまかい 絵。うらで かく）、地面は tiles-c15a.js
//   ・タイル → 絵: SCENE_OF。地図に 直に 置く 大きな 絵: map.scenery = [{ k（SCENE_PARTS の 名前）, x, y（根もと。マス）, s?, flip?, flag? }]（巻き貝の どうくつの 外 'tower' など）
//   ・草は ゆれる。人の まわりは 左右に たおれて、低く なる（かき分ける・頭だけ 見える）。2.5D では 画面の 部品（GPU）が うごかす ＝ 重く ならない
//   ・大足あと: map.prints = [{ x, y（まん中）, s（はばの マス数）, rot, dry? }] … 1まいの 絵を 地面に
//   ・2.5D の 動く 地面（海・川・水たまり）: AnimFloor（となりの 形が ちがう マスも 4コマで 動く）
import { paleAt, paleBoth, paleCopy, palePart } from './c17c-pale.js';
import { land16 } from './c16a-ground.js';
import { ironSheet, kingNestSheet, shadeSheet } from './c15d-ground.js'; // 第154回 第4幕
import { rootJoinSheet } from './c16d-ground.js'; // 第158回
import { T } from '../../shared/tiles.js';
import { effectiveTile } from '../../shared/maps/index.js';
import { hash2, fbm } from '../../shared/rng.js';
import { snowAt } from '../../shared/c16a-half.js';
import { SCENE_PARTS } from './c15-scene-parts.js';
import { DinoSet, herdOf } from './c15-dino.js';
import { herdCovers } from '../../shared/c15-herd.js';
import { makeCanvas } from './pixel.js';
import { tileCanvas } from './tiles.js';
import { C15A_STAND, isC15a } from './tiles-c15a.js';
import { hull17 } from './tiles-c17a.js';
import { meltSheet } from './c16bc-ground.js';
import { ringNow, glint, glintLean, goldLeaf, GLINT_VERT, GLINT_FRAG } from './c17a-ring.js'; // 第159回: 鉄の 葉
import { ground18 } from './c18-ground.js'; // 第173回 第6部
import { ground19 } from './c19a-ground.js';
import { ground19b, GROUND19B } from './c19b-ground.js';
import { groundArt } from './c15b-ground.js'; // 第151回: 岩の 上・うずまきの 草（prints の art）

const TS = 16, t = (k) => T[`C15A_${k}`], c = (k) => T[`C15C_${k}`], d = (k) => T[`C15D_${k}`], e16 = (k) => T[`C16A_${k}`], b16 = (k) => T[`C16B_${k}`], c16 = (k) => T[`C16C_${k}`], g16 = (k) => T[`C16D_${k}`], a17 = (k) => T[`C17A_${k}`], b17 = (k) => T[`C17B_${k}`], a18 = (k) => T[`C18A_${k}`];
// 第2章: 絵を 場所の 雪の 量（0 夏〜1 冬）で えらぶ。いちばん おわりの 物が、ならびの 番号を かえす
const by3 = (s) => (s < 0.3 ? 0 : s < 0.72 ? 1 : 2);
// タイル → [絵の 名前の ならび（場所で えらぶ）, よこ, たて（根もと。マス）, ちらし]
export const SCENE_OF = {
  [t('TALL')]: [['tall0', 'tall1', 'tall3', 'tall1', 'tall3', 'tall2', 'tall1', 'tall3', 'tall1', 'tall3'], 0.5, 0.72, 0.2], [t('THICK')]: [['thick0', 'thick1', 'thick1', 'thick1'], 0.5, 0.72, 0.2], [t('REED')]: [['reed'], 0.5, 0.8, 0.12], [t('FERN')]: [['fern0', 'fern1'], 0.5, 0.86, 0.14],
  [t('TREE')]: [['tree'], 0.5, 0.86, 0.1], [t('UMBRELLA')]: [['umbrella'], 0.5, 0.86, 0.06], [t('PALM')]: [['palm'], 0.5, 0.86, 0.06], [t('BUD')]: [['bud'], 0.5, 0.86, 0], [t('ROCK')]: [['rock0', 'rock1'], 0.5, 0.9, 0.06],
  [t('DRIFT')]: [['drift'], 0.5, 0.86, 0], [t('BONE')]: [['bone'], 0.5, 0.9, 0], [t('BIGSHELL')]: [['bigshell'], 0.5, 0.92, 0], [t('SHELL2')]: [['shell2'], 0.5, 0.92, 0],
  [t('TENT_NW')]: [['tent'], 1, 1.8, 0], [t('TENT2')]: [['tent2'], 1, 1.85, 0], [t('HUT')]: [['hut'], 1, 1.85, 0], [t('PIT')]: [['pit'], 0.5, 0.9, 0], [t('FIRE')]: [['fire0'], 0.5, 0.9, 0], [t('LOG')]: [['log'], 0.5, 0.84, 0],
  [t('BOARD')]: [['board'], 0.5, 0.84, 0], [t('STALL')]: [['stall'], 0.5, 0.9, 0], [t('NEST')]: [['nest'], 0.5, 0.78, 0], [t('CRATES')]: [['crates'], 0.5, 0.9, 0], [T.C15AX_TENTSPOT]: [['tentroll'], 0.5, 0.9, 0], [T.C15AX_ROPE]: [['stake'], 0.5, 0.9, 0], [T.C15AX_LINE]: [['washing'], 0.5, 0.9, 0],
  [t('PEARL')]: [['pearl0'], 0.5, 0.86, 0], [t('CORAL')]: [['coral'], 0.5, 0.86, 0.06], [t('DRUM')]: [['drum'], 0.5, 0.86, 0], [t('HORN')]: [['horn'], 0.5, 0.92, 0], [T.C15B_SPIRE]: [['spire0', 'spire1', 'spire2'], 0.5, 0.86, 0], [T.C15B_PERCH]: [['perch'], 0.5, 0.86, 0],
  // 第153回 第3幕（絵は c15c-scene-parts.js。2マス以上の 物は 左上の マスだけに）
  [c('JTREE')]: [['jtree0', 'jtree1'], 0.5, 0.86, 0.1], [c('BROAD')]: [['broad0', 'broad1'], 0.5, 0.84, 0.1], [c('ORCHID')]: [['orchid'], 0.5, 0.86, 0.06], [c('LIANA')]: [['liana'], 0.5, 0.86, 0], [c('RIDEBUD')]: [['ridebud'], 0.5, 0.86, 0], [c('RIDEOPEN')]: [['rideopen'], 0.5, 0.86, 0],
  [c('HOUSE1')]: [['house1'], 1.5, 1.86, 0], [c('HOUSE2')]: [['house2'], 1.5, 1.86, 0], [c('HOUSE3')]: [['house3'], 1.5, 1.86, 0], [c('BIGDRUM')]: [['bigdrum'], 1.5, 1.8, 0], [c('DRUMS')]: [['drums'], 0.5, 0.86, 0], [c('LANTERN')]: [['lamp0'], 0.6, 0.86, 0], [c('TABLE')]: [['feast'], 1.5, 0.86, 0], [c('POT')]: [['pot0'], 0.5, 0.88, 0],
  [c('LADDER')]: [['climb'], 0.5, 0.2, 0], [c('POST')]: [['rpost'], 0.5, 0.86, 0], [c('GARDEN')]: [['veg'], 0.5, 0.88, 0], [c('SIGN')]: [['sigboard'], 0.5, 0.86, 0], [c('BASKET')]: [['nuts'], 0.5, 0.86, 0], [c('CAGE')]: [['cage0', 'cage1', 'cage2'], 1, 1.86, 0], [c('CAGE_OPEN')]: [['cageopen'], 1, 1.86, 0],
  [c('BARREL')]: [['barrel'], 0.5, 0.88, 0], [c('BARRELS')]: [['barrels'], 1, 0.9, 0], [c('SCRATE')]: [['cargo'], 0.5, 0.88, 0], [c('SPOT')]: [['spot'], 0.5, 0.86, 0], [c('POSTER')]: [['poster'], 0.5, 0.86, 0], [c('ANCHOR')]: [['anchor'], 0.5, 0.88, 0],
  // 第154回 第4幕（絵は c15d-scene-parts.js。門 bonegate・アーチ ribs0・ribs1・巣 nestback・nestfront は map.scenery で）
  [d('BONES')]: [['bones'], 0.5, 0.88, 0.05], [d('VERT')]: [['vert'], 0.5, 0.88, 0], [d('FEMUR')]: [['femur'], 1, 0.88, 0], [d('HIDE')]: [['hide'], 1, 0.9, 0], [d('AMMON')]: [['ammon'], 0.5, 0.88, 0], [d('BTREE')]: [['dtree0', 'dtree1'], 0.5, 0.86, 0.1], [d('BUSH')]: [['redbush'], 0.5, 0.86, 0.08],
  // 第156回 第2章 第1幕（絵は c16a-scene-parts.js。入り口 cavemouth・湯の ふち bathfront は map.scenery で）
  [e16('TREE')]: [['vtree0', 'vtree1', 'vtree2', 'vpine'], 0.5, 0.86, 0.1, (s, z) => (s > 0.8 && z > 0.42 ? 3 : by3(s))], [e16('BUSH')]: [['vbush0', 'vbush1', 'vbush2'], 0.5, 0.86, 0.08, by3], [e16('ROCK')]: [['vrock0', 'vrock1', 'vrock2'], 0.5, 0.88, 0.06, by3],
  [e16('BLOOM')]: [['vbloom0', 'vbloom1', 'vbloom2', 'vbloom3', 'vbloom4'], 0.5, 0.8, 0.14, (s) => Math.min(4, Math.floor(s * 5.2))], [e16('STUMP')]: [['vstump0', 'vstump1'], 0.5, 0.86, 0, (s) => (s > 0.5 ? 1 : 0)], [e16('VENT')]: [['vent'], 0.5, 0.86, 0],
  [e16('REDGEM')]: [['redgem'], 0.5, 0.88, 0.04], [e16('ICEGEM')]: [['icegem'], 0.5, 0.88, 0.04], [e16('STAL')]: [['ystal0', 'ystal1'], 0.5, 0.88, 0.06], [e16('SHARD')]: [['yshard'], 0.5, 0.88, 0.04], [e16('TENT')]: [['vtent'], 1, 1.85, 0], [e16('TOWEL')]: [['ytowel'], 0.5, 0.86, 0], [e16('OKE')]: [['yoke'], 0.5, 0.88, 0],
  [e16('SIGN')]: [['ysign'], 0.5, 0.86, 0], [e16('LAMP')]: [['ylamp0'], 0.5, 0.88, 0], [e16('WEIR_R')]: [['weirr0'], 1.5, 0.9, 0], [e16('WEIR_R_ON')]: [['weirr1'], 1.5, 0.9, 0], [e16('WEIR_B')]: [['weirb0'], 1.5, 0.9, 0], [e16('WEIR_B_ON')]: [['weirb1'], 1.5, 0.9, 0], // せきは よこ 3マス（左の マスに。のこり 2つは FILL）
  // 第157回 第2章 第2幕・第3幕（絵は c16bc-scene-parts.js。よこ 3マスの 物は まん中の マス・よこ 2マスの 物は 左の マスに。のこりは FILL）
  [b16('GEM')]: [['fgem'], 0.5, 0.88, 0.04], [b16('GEMS')]: [['fgems'], 0.5, 0.86, 0.1], [b16('ROCK')]: [['frock0', 'frock1'], 0.5, 0.88, 0.06], [b16('PILLAR')]: [['fpillar0', 'fpillar1'], 0.5, 0.9, 0], [b16('VENT')]: [['ffvent'], 0.5, 0.88, 0], [b16('TREE')]: [['ftree0', 'ftree1'], 0.5, 0.86, 0.1], [b16('LAMP')]: [['flamp'], 0.5, 0.88, 0], [b16('LAMP_ON')]: [['flampon0'], 0.5, 0.88, 0],
  [b16('NEST')]: [['fnest'], 1, 0.86, 0], [b16('SIGN')]: [['fsign16'], 0.5, 0.86, 0], [b16('TABLE')]: [['ftable'], 0.5, 0.88, 0], [b16('TABLE_ON')]: [['ftableice0'], 0.5, 0.88, 0], [b16('SPOT')]: [['fspot'], 0.5, 0.84, 0], [b16('ROOT')]: [['froot'], 0.5, 0.9, 0], [b16('ROOT_ON')]: [['frooton0'], 0.5, 0.9, 0],
  [c16('ICE')]: [['iblock'], 0.5, 0.88, 0], [c16('GEM')]: [['icegem'], 0.5, 0.88, 0.04], [c16('TREE')]: [['vtree2', 'vpine', 'vpine'], 0.5, 0.86, 0.1], [c16('ROCK')]: [['vrock2'], 0.5, 0.88, 0.06], [c16('PILLAR')]: [['ipillar0', 'ipillar1'], 0.5, 0.88, 0], [c16('SPIKE')]: [['ispike0', 'ispike1'], 0.5, 0.88, 0.05], [c16('DRIFT')]: [['idrift0', 'idrift1'], 0.5, 0.86, 0.08], [c16('FOSSIL')]: [['ifossil'], 0.5, 0.9, 0], [c16('SIGN')]: [['isign'], 0.5, 0.86, 0],
  [c16('DOOR')]: [['idoor'], 0.5, 0.9, 0], [c16('DOOR_ON')]: [['idooron'], 0.5, 0.9, 0], [c16('LAMP')]: [['ilamp'], 0.5, 0.86, 0], [c16('LAMP_ON')]: [['ilampon0'], 0.5, 0.86, 0], [c16('WORD')]: [['iword0'], 0.5, 0.9, 0], [c16('WORD_L')]: [['iword1'], 0.5, 0.9, 0], [c16('WORD_R')]: [['iword2'], 0.5, 0.9, 0], [c16('WORD_U')]: [['iword3'], 0.5, 0.9, 0], [c16('WORD_D')]: [['iword4'], 0.5, 0.9, 0],
  [c16('OVEN')]: [['ioven'], 1, 0.9, 0], [c16('OVEN_ON')]: [['iovenon0'], 1, 0.9, 0], [c16('TABLE')]: [['itable'], 0.5, 0.88, 0], [c16('TABLE_ON')]: [['itableem0'], 0.5, 0.88, 0], [c16('ROOT')]: [['iroot'], 0.5, 0.9, 0], [c16('ROOT_ON')]: [['irooton0'], 0.5, 0.9, 0],
  // 第158回 第2章 第4幕（絵は c16d-scene-parts.js。心ぞうは よこ 5マス・たて 2マスの 下の まん中、とびらは よこ 3マスの まん中。のこりは FILL。根の アーチ grootr・grootb は map.scenery で）
  [g16('SHROOM')]: [['gshroom0', 'gshroom1', 'gshroom2'], 0.5, 0.86, 0.1], [g16('SHROOMS')]: [['gcaps0', 'gcaps1'], 0.5, 0.86, 0.12], [g16('FERN')]: [['gfern0', 'gfern1'], 0.5, 0.86, 0.12], [g16('BELL')]: [['gbell0', 'gbell1'], 0.5, 0.86, 0.12], [g16('ROCK')]: [['gstone0', 'gstone1'], 0.5, 0.88, 0.06], [g16('GEMR')]: [['fgem'], 0.5, 0.88, 0.04], [g16('GEMB')]: [['icegem'], 0.5, 0.88, 0.04], [g16('TWIN')]: [['gtwin'], 0.5, 0.88, 0.04], [g16('PILLAR')]: [['gpillar'], 0.5, 0.88, 0], [g16('LAMP')]: [['glamp'], 0.5, 0.88, 0], [g16('LAMP_ON')]: [['glampon0'], 0.5, 0.88, 0], [g16('DRUM')]: [['gdrum'], 0.5, 0.86, 0], [g16('DRUM_ON')]: [['gdrumon0'], 0.5, 0.86, 0], [g16('HEART1')]: [['hearta0'], 0.5, 0.88, 0], [g16('HEART2')]: [['heartb0'], 0.5, 0.88, 0], [g16('HEART3')]: [['heartc0'], 0.5, 0.88, 0], [g16('DOOR')]: [['gdoor'], 0.5, 0.88, 0], [g16('SIGN')]: [['gsign16'], 0.5, 0.86, 0],
  // 第159回 第3章 第1幕（絵は c17a-scene-parts.js。木の 葉は WITH で 幹と おなじ 所に かさねる）
  [a17('TREE')]: [['itrunk0', 'itrunk1', 'itrunk2'], 0.5, 0.86, 0.1], [a17('TRUNK')]: [['ibig'], 0.5, 0.88, 0], [a17('ROCK')]: [['irock0', 'irock1'], 0.5, 0.88, 0.06], [a17('WORD')]: [['iword17'], 0.5, 0.9, 0], [a17('PILE')]: [['imoss'], 0.5, 0.88, 0], [a17('GATE')]: [['igate'], 0.5, 0.9, 0], [a17('GATE_ON')]: [['igateon'], 0.5, 0.9, 0], [a17('LINES')]: [[0, 1, 2, 3, 4].map((i) => `ilines${i}`), 0.5, 1.02, 0, (n, z, x) => Math.max(0, Math.min(4, x - 4))], [a17('STONE')]: [['istone0', 'istone1'], 0.5, 0.84, 0, (n, z, x) => x & 1],
  [b17('CRADLE')]: [['jcradle0', 'jcradle1', 'jcradle2', 'jcradle3'], 0.5, 0.86, 0], [b17('LAMP')]: [['jlamp'], 0.5, 0.86, 0], [b17('DOOR')]: [['jdoor'], 0.5, 1.02, 0], [b17('DOOR_ON')]: [['jdooron'], 0.5, 1.02, 0], [b17('TREE')]: [['jvtree0', 'jvtree1'], 0.5, 0.88, 0.08], [b17('BED')]: [['jbed0', 'jbed1'], 0.5, 0.86, 0], [b17('MOON')]: [['jmoon'], 0.5, 1.02, 0], [b17('BUMP')]: [['jbump'], 0.5, 1.02, 0], [b17('SLAB')]: [['jslab'], 0.5, 0.9, 0], // 第2幕
  [a17('BASKET')]: [['ibasket'], 0.5, 0.84, 0], [a17('LAMP')]: [['olamp'], 0.5, 0.86, 0], [a17('BACK')]: [['iback'], 0.5, 1.02, 0], [a17('OPEN')]: [['gdooron'], 0.5, 0.96, 0],
  // 第173回 第6部 第1章 第1幕（絵は c18a-scene-parts.js。ぼうしの 丘 whill は map.scenery で。屋根・小舟は よこ 3マスの まん中）
  [a18('DOOR')]: [['wdoor0', 'wdoor1', 'wdoor2', 'wdoor3', 'wdoor4', 'wdoor5', 'wdoor6', 'wdoor7'], 0.5, 0.86, 0.12], ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((n) => [a18(`DOOR${n}`), [[`wd${n}`], 0.5, 0.86, 0]])), [a18('ROPE')]: [['wrope'], 0.5, 0.9, 0], [a18('ROPEON')]: [['wropeon'], 0.5, 0.9, 0], [a18('FLAG')]: [['wpole'], 0.5, 0.9, 0], [a18('BOXES')]: [['wboxes0', 'wboxes1', 'wboxes2'], 0.5, 0.88, 0.05], [a18('LUSTER')]: [['wluster'], 0.5, 0.88, 0], [a18('PLATES')]: [['wplates'], 0.5, 0.88, 0], [a18('MENU')]: [['wmenu'], 0.5, 0.9, 0], [a18('CLOCK')]: [['wclock'], 0.5, 0.98, 0], [a18('DESK')]: [['wdesk'], 0.5, 0.9, 0], [a18('HAMMOCK')]: [['whammock'], 0.5, 0.9, 0], [a18('WLAMP')]: [['wlampw'], 0.5, 0.9, 0], [a18('BSHIP')]: [['wbship'], 0.5, 0.94, 0], [a18('SPOUT')]: [['wspout'], 0.5, 0.98, 0], [a18('PATCH')]: [['wpatch'], 0.5, 0.98, 0], [a18('RAILW')]: [['wrail'], 0.5, 0.86, 0],
  [a18('PERCH')]: [['wperch'], 0.5, 0.86, 0], [a18('KITES')]: [['wkites'], 0.5, 0.86, 0], [a18('UROCK')]: [['wurock'], 0.5, 0.86, 0], [a18('HATS')]: [['whats0', 'whats1'], 0.5, 0.84, 0.1], [a18('MAST')]: [['wmast0', 'wmast1', 'wmast2'], 0.5, 0.86, 0.14], [a18('KITE')]: [['wmastk'], 0.5, 0.86, 0], [a18('STUB')]: [['wstub0', 'wstub1'], 0.5, 0.86, 0.12], [a18('ROOF')]: [['wroof0', 'wroof1'], 0.5, 0.9, 0], [a18('FLOT')]: [['wflot0', 'wflot1', 'wflot2', 'wflot3'], 0.5, 0.84, 0.14],
  [a18('UMB')]: [['wumb0', 'wumb1'], 0.5, 0.84, 0.12], [a18('LETS')]: [['wlets'], 0.5, 0.86, 0.12], [a18('BOTTLE')]: [['wbottle'], 0.5, 0.8, 0], [a18('ANCHOR')]: [['wanchor'], 0.5, 0.86, 0], [a18('BOAT')]: [['wboat'], 0.5, 0.86, 0], [a18('DUNE')]: [['wdune0', 'wdune1'], 0.5, 0.86, 0.1], [a18('CRATE')]: [['wcrate'], 0.5, 0.86, 0.06],
  [d('ROCK')]: [['drock0', 'drock1'], 0.5, 0.88, 0.06], [d('TUSK')]: [['tusk0', 'tusk1', 'tusk2'], 0.5, 0.86, 0.06], [d('GLOW')]: [['glowshroom'], 0.5, 0.86, 0.06], [d('SKULL')]: [['skullrock'], 1.5, 0.9, 0], [d('LAMP')]: [['blamp0'], 0.5, 0.86, 0], [d('SIGN')]: [['fsign'], 0.5, 0.86, 0],
};
const WITH = { itrunk0: 'ileaf0', itrunk1: 'ileaf1', itrunk2: 'ileaf2', ibig: 'ibigleaf' }; // 第159回: いっしょに 出す 絵（手前に かさねる）
const ANIM = { jtuft0: [2, 1100], glampon0: [2, 760], gdrumon0: [2, 420], hearta0: [4, 560], heartb0: [4, 560], heartc0: [4, 560], flampon0: [2, 640], ftableice0: [2, 900], frooton0: [2, 900], ilampon0: [2, 640], iovenon0: [2, 520], itableem0: [2, 640], irooton0: [2, 900], ylamp0: [2, 660], blamp0: [2, 620], fire0: [4, 150], pearl0: [2, 900], fall0: [4, 130], pot0: [4, 170], lamp0: [2, 700] }; // 名前の おわりの 数字が コマ
const SIZE = { vbloom0: 0.8, vbloom1: 0.8, vbloom2: 0.8, vbloom3: 0.8, vbloom4: 0.8, vbush0: 0.9, vbush1: 0.9, vbush2: 0.9, palm: 0.72, tree: 0.86, umbrella: 0.92, bigshell: 0.94 };
const LOW = new Set(['nest', 'birdnest']); // 人が 上に のる
// 第157回: かべの すぐ 前に 立つ 高い 物。2.5D では 上へ いくほど 手前に よせる（かべの 上の 面に 切られない ように）。OPEN … 人が 中に 立つ 口は、人の うしろに かく
export const WALLY = /^(wclock|wspout|wpatch|wtables|wrope|jdoor|jmoon|jbump|igate|ilines|iback|gdoor|froot|iroot|idoor|iword|ifossil|kumb|klids|kclocks|kmedi|kstove|qski|qskusa|qskata|qaki|qakoke|qsido)/, OPEN = /^((froot|iroot)on|igateon|gdooron|jdooron)/;
// 第173回: かべに ぴったり 付いた 大きな 絵。地面と かべの すぐ 後・人の 前に かく（かべの 面に 切られず、人は いつも 手前）
export const ONWALL = /^(whangt|wdeckw|wbunkw|wstairw|wports|wcap[lr]|kdoor7|kback|kwin|kpict|pposter|pkite|gswin|qahara|qahashi|qafune|qsie)$/;
const FLIPS = /^(whats|wdune|wroof|wflot|wumb|wlets|wboat|wboxes|irock|gshroom|gcaps|gfern|gbell|gstone|fgem|frock|fpillar|ftree|ispike|idrift|ipillar|vtree[02]|vpine|vbush[02]|vrock[02]|vbloom|ystal|redgem|icegem|yshard|jtree|broad|orchid|bones|dtree|redbush|drock|tusk|glowshroom|tall|thick|reed|fern|rock|tree|umbrella|bone|coral)/;
let set = null, last = null; const sets = new Map();
const FIRST = /^(jtuft|glampon|gdrumon|heart|flampon|ftableice|frooton|ilampon|iovenon|itableem|irooton|fire|pearl|fall|pot|lamp|blamp|ylamp)/, half = () => (globalThis.navigator?.deviceMemory || 8) <= 2; // コマの ある 絵は さいしょに（おなじ 段に ならべる）
const setOf = (names) => { const tall = (a, b) => SCENE_PARTS[b].h - SCENE_PARTS[a].h, first = names.filter((k) => FIRST.test(k)).sort((a, b) => tall(a, b) || (a < b ? -1 : 1)), S = new DinoSet('scene', half(), [...first, ...names.filter((k) => !FIRST.test(k)).sort(tall)], [], 0); S.lazy = true; return S; };
export function sceneSet() { return last || set || (set = setOf(Object.keys(SCENE_PARTS).filter((k) => !SCENE_PARTS[k].c))); }
// 第3・4幕の 絵（大きい）が ある 地図は、その 地図で つかう 絵だけを 1まいに ならべる（とびら・旗で あとから 出る 物も 入れて おく）。さいきんの 4まいまで（第3幕は 村・密林・滝・入り江の 4つを 行き来する。小さな スマホは 3まい）
function setFor(m) {
  const names = new Set(), add = (id) => { for (const k of SCENE_OF[id]?.[0] || []) { names.add(k); if (WITH[k]) names.add(WITH[k]); } };
  for (const id of new Set(m.tiles)) add(id);
  for (const g of m.gates || []) { add(g.open); add(g.closed); for (const [, id] of g.levels || []) add(id); }
  for (const s of m.scenery || []) names.add(s.k);
  if (![...names].some((k) => SCENE_PARTS[k]?.c)) { last = null; return sceneSet(); }
  for (const k of [...names]) if (ANIM[k]) for (let i = 1; i < ANIM[k][0]; i++) names.add(k.replace(/0$/, i));
  const key = [...names].sort().join(); let S = sets.get(key);
  if (S) sets.delete(key); else S = setOf([...names].filter((k) => SCENE_PARTS[k]));
  sets.set(key, S); if (sets.size > (half() ? 3 : 4)) sets.delete(sets.keys().next().value);
  return (last = S);
}

// いまの 地図に 立って いる 物（とびら〈gates〉の 開き方が かわったら 作りなおす）: { list（y の じゅん）, rows（y ごと）, sig }
export function sceneOf(f) {
  const m = f.map;
  if (!m || (m.c15 === false && !m.c18)) return null;
  const mem = f.sceneMem;
  if (mem?.m === m && mem.none) return null;
  const sig = m.gates.map((g) => (g.levels ? g.levels.map(([fl]) => +!!f.gateFlag(fl)).join('') : +!!f.gateFlag(g.flag))).join('') + (m.scenery || []).map((s) => +((!s.flag || !!f.hasFlag(s.flag)) && !(s.not && f.hasFlag(s.not)))).join('');
  if (mem?.m === m && mem.sig === sig) return mem;
  const list = [], gate = (fl) => f.gateFlag(fl);
  let any = false;
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const id = m.gates.length ? effectiveTile(m, x, y, gate) : m.tiles[y * m.w + x];
    if (!isC15a(id) && !SCENE_OF[id]) continue;
    any = true;
    const o = SCENE_OF[id];
    if (!o) continue;
    const hay = id === T.C15A_TALL || id === T.C15A_THICK, hx = hay ? x & 15 : x, hy = hay ? y & 3 : y; // 草の ならびは 16×4マスで くり返す（2D で たばを 使いまわす）
    const [ks, dx, dy, j, pick] = o, r = hash2(hx, hy, 301), q = hash2(hx, hy, 302), z = hash2(hx, hy, 303), k = ks[pick ? pick(snowAt(m, x + 0.5, y + 0.5) ?? 0, z, x) : Math.floor(z * ks.length) % ks.length];
    list.push({ k, x: x + dx + (r - 0.5) * 2 * j, y: y + dy + (q - 0.5) * 2 * j, s: (SIZE[k] || 1) * (j ? 0.9 + hash2(hx, hy, 304) * 0.2 : 1), hay: hay ? [x, y, id === T.C15A_THICK] : null, flip: FLIPS.test(k) && z * 97 % 1 > 0.5 });
    if (WITH[k]) { const e = list[list.length - 1]; list.push({ ...e, k: WITH[k], y: e.y + 0.004 }); }
  }
  for (const s0 of m.scenery || []) if ((!s0.flag || f.hasFlag(s0.flag)) && !(s0.not && f.hasFlag(s0.not))) { any = true; if (SCENE_PARTS[s0.k]) list.push({ s: 1, ...s0 }); } // まだ 無い 絵は 出さない
  if (!any && !m.prints) { f.sceneMem = { m, none: true }; return null; }
  list.sort((a, b) => a.y - b.y);
  const rows = Array.from({ length: m.h + 1 }, () => []);
  for (const e of list) { e.P = SCENE_PARTS[e.k]; rows[Math.max(0, Math.min(m.h, Math.floor(e.y)))].push(e); }
  // 2D の 草の たば: よこ 4マス × 1れつ を 1まいに（重なりが へって 軽い）
  const bun = new Map(), hays = Array.from({ length: m.h + 1 }, () => []);
  for (const e of list) if (e.hay) { const [x, y, th] = e.hay, X = x >> 2, k = y * 4096 + X; let b = bun.get(k); if (!b) { bun.set(k, (b = { x: X * 4, y, items: [], a: 0, b: 0 })); hays[y].push(b); } b.items.push(e); if (th) b.b |= 1 << (x & 3); else b.a |= 1 << (x & 3); }
  // 4×4マスを 1まいに（重なりが もっと へる。人や 物が 中に いない 時だけ つかう）
  const blocks = [], solid = rows.map((l) => l.filter((e) => !e.hay));
  for (let y = 0; y < m.h; y += 4) for (let x = 0; x < m.w; x += 4) {
    const l = [0, 1, 2, 3].map((j) => bun.get((y + j) * 4096 + (x >> 2))).filter(Boolean);
    if (l.reduce((n, b) => n + b.items.length, 0) < 6 || [0, 1, 2, 3].some((j) => solid[y + j]?.some((e) => e.x > x - 1.5 && e.x < x + 5.5))) continue;
    const B = { x, y, l, key: `${x & 15}|${[0, 1, 2, 3].map((j) => { const b = l.find((q) => q.y === y + j); return b ? `${b.a}.${b.b}` : 0; }).join()}`, thick: l.some((b) => b.b) };
    for (const b of l) b.B = B;
    blocks.push(B);
  }
  const cell = new Map(); // 草の マス → 何番目（たおれた 道）
  if (m.trail) list.forEach((e, i) => { if (e.hay) cell.set(e.hay[1] * m.w + e.hay[0], i); });
  for (const l of hays) for (const b of l) for (const e of b.items) e.bun = b;
  const S = setFor(m);
  // 自分に 近い 物から かく（目の 前の 大きな 太鼓が 後まわしに なって、無い ように 見えた。第154回）
  const near = new Map(); for (const e of list) { const d = Math.hypot(e.x - (f.me?.x ?? 0), e.y - (f.me?.y ?? 0)); if (!(near.get(e.k) <= d)) near.set(e.k, d); }
  for (const [k] of [...near].sort((a, b) => a[1] - b[1])) { S.want(k); const a = ANIM[k]; if (a) for (let i = 1; i < a[0]; i++) S.want(k.replace(/0$/, i)); }
  S.start();
  return (f.sceneMem = { m, sig, list, rows, hays, blocks, any, cell, set: S });
}
// 草を かき分ける 人（近い 8人まで）
export function sceneFolk(f) {
  const out = [{ x: f.me.x, y: f.me.y }], add = (x, y) => { if (out.length < 8 && Math.abs(x - f.me.x) < 14 && Math.abs(y - f.me.y) < 12) out.push({ x, y }); };
  for (const o of f.others.values()) add(o.x, o.y);
  for (const a of f.actors.values()) add(a.x, a.y);
  if (!f.stageView && !f.myVehicle?.()) (f.myFollowers?.() || []).forEach((_, i) => { const p = f.followPos(f.me, i); if (p) add(p.x, p.y); });
  for (const s of f.syms.values()) add(s.x, s.y);
  return out;
}
// ───── かき分けた 草の 道（第151回。client/c15b-view.js の trailOf。ふんだ マスの 草は、たおれた まま のこる）─────
//   e.flat … たおれぐあい 0〜1（0.4びょうで たおれる）/ e.lay … たおれる むき。かわった 草の 番号を かえす（2.5D は GPU に 送りなおす）
const trail15 = (f) => (f.map?.trail && f.trail15?.get(f.map.id)) || null;
export function layGrass(f) {
  const t = trail15(f), S = f.sceneMem;
  if (!t || !S?.cell?.size) return [];
  const lying = (S.lying ||= new Set());
  if (S.layVer !== t.ver || S.layT !== t) {
    S.layVer = t.ver; S.layT = t;
    for (const [c, i] of S.cell) if (t.b[c >> 3] & (1 << (c & 7))) { const e = S.list[i]; if (e.lay !== undefined) continue; e.lay = (hash2(e.hay[0], e.hay[1], 307) > 0.5 ? 1 : -1) * (0.8 + hash2(e.hay[0], e.hay[1], 308) * 0.35); e.at = t.at.get(c) ?? -1e9; e.flat = 0; lying.add(i); if (e.bun) { e.bun.lie = true; if (e.bun.B) e.bun.B.lie = true; } }
  }
  const out = [];
  for (const i of lying) { const e = S.list[i], k = Math.max(0, Math.min(1, (f.time - e.at) / 420)); e.flat = Math.max(0.01, k * k * (3 - 2 * k)); out.push(i); if (k >= 1) lying.delete(i); }
  return out;
}
const LAY_LOW = 0.3, LAY_LEAN = 0.95; // たおれた 時の せの 高さ・よこへの のび
// 1かぶの かたむき（せの 高さ 1 に たいする よこ）と 高さの ばい。shader（下）と おなじ 式
const REACH = 1.45;
// 自分の 手前（南 3.6マスまで）の せの 高い 草は、自分の 頭と かたが いつも 見える 高さまで 下げる（SHOW … 見せる 分。マス。folk[0] ＝ 自分）
const SHOW = 0.95, FRONT = 3.7;
function frontLow(e, me) {
  const ax = Math.abs(e.x - me.x), dy = e.y - me.y;
  if (ax >= 1.5 || dy <= -0.15 || dy >= FRONT) return 1;
  const k = Math.max(0, Math.min(1, (1.5 - ax) / 0.6)), h = (e.P.y * e.s) / TS;
  return 1 + (Math.min(1, (Math.max(0, dy) + SHOW) / h) - 1) * k * k * (3 - 2 * k);
}
export function bend(e, folk, now) {
  const w = e.P.sway || 0;
  if (!w) return [0, 1];
  let lean = Math.sin(now * 0.0014 + e.x * 0.7 + e.y * 0.5) * 0.07 * w + Math.sin(now * 0.0031 + e.x * 1.9) * 0.022 * w, low = 1;
  if (w >= 0.95) for (const p of folk) { const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy); if (d >= REACH) continue; const k = 1 - d / REACH, q = k * k * (3 - 2 * k) * 1.1; lean += (dx < 0 ? -1 : 1) * q * 0.85; low = Math.min(low, 1 - q * (dy > -0.15 ? 0.62 : 0.3)); }
  if (w >= 0.95 && folk.length) low = Math.min(low, frontLow(e, folk[0]));
  low = Math.max(0.2, low);
  if (e.flat) { lean += (e.lay * LAY_LEAN - lean) * e.flat; low += (LAY_LOW - low) * e.flat; }
  return [lean, low];
}

// ───────────── 2D ─────────────
const seen = [0, 0]; // いま 見えて いる かずの 分は のこす（広い がめんで 毎回 作りなおさない）
const hayMem = new Map(), HX = 26;
const hayTop = (b) => (b.b ? 70 : 52); // せの 高さ（深い 草は 高い）
function hayCanvas(A, b) {
  const key = `${b.x & 15}|${b.y & 3}|${b.a}|${b.b}`;
  let c = hayMem.get(key);
  if (c) return c;
  if (!b.items.every((e) => A.has(e.k))) return null;
  const HY = hayTop(b);
  c = makeCanvas((64 + HX * 2) * 4, (HY + 8) * 4);
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  for (const e of b.items.slice().sort((p, q) => p.y - q.y)) { const [ax, ay, w, h] = A.at[e.k], K = A.k, z = e.s; g.setTransform((e.flip ? -z : z) * 4, 0, 0, z * 4, (HX + (e.x - b.x) * TS) * 4, (HY + (e.y - b.y - 0.72) * TS) * 4); g.drawImage(A.canvas, ax * K, ay * K, w * K, h * K, -e.P.x, -e.P.y, w, h); }
  if (hayMem.size > Math.max(24, seen[0])) hayMem.delete(hayMem.keys().next().value); // 1まい 約 0.45MB
  hayMem.set(key, c);
  return c;
}
const blockMem = new Map();
function blockCanvas(A, B) {
  let c = blockMem.get(B.key);
  if (c) return c;
  const l = B.l.map((b) => hayCanvas(A, b));
  if (!l.every(Boolean)) return null;
  const top = hayTop({ b: B.thick });
  c = makeCanvas((64 + HX * 2) * 4, (48 + top + 8) * 4);
  const g = c.getContext('2d');
  B.l.forEach((b, i) => g.drawImage(l[i], (b.x - B.x) * TS * 4, ((b.y - B.y) * TS + top - hayTop(b)) * 4));
  if (blockMem.size > Math.max(28, seen[1])) blockMem.delete(blockMem.keys().next().value); // 1まい 約 0.8MB
  blockMem.set(B.key, c);
  return c;
}
// 草の かたまりを ゆらす: ななめの 変形は 絵を 計算する 機械で おそい → よこの 帯に 分けて、上ほど 大きく ずらす（がめんの 点に そろえる）
const BAND = 8;
// 画面の こまかさ R が 絵（4ばい）より あらい 時は、先に R ばいに した 写しから（1点ずつ そのまま おけるので 軽い。出て くる 点は おなじ）
const lows = new WeakMap();
export function lowSheet(c, R) {
  if (!(R < 4) || R % 1) return c; let o = lows.get(c); if (o?.R === R) return o;
  o = makeCanvas((c.width / 4) * R, (c.height / 4) * R); const g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, o.width, o.height); o.R = R; lows.set(c, o); return o;
}
function swayDraw(ctx, src, X, Y, top, lean) {
  const M = ctx.getTransform(), R = M.a || 1, q = (n) => Math.round(n * R) / R, c = lowSheet(src, R), K = c === src ? 4 : R, w = src.width / 4, h = src.height / 4, x = X - HX, y = q(Y - top), VW = ctx.canvas.width, VH = ctx.canvas.height;
  let y0 = 0, x0 = q(x + top * lean);
  for (let i = BAND; y0 < h; i += BAND) { // 同じ ずれの 帯は まとめる
    const nx = i < h ? q(x + (top - i - BAND / 2) * lean) : NaN;
    if (nx === x0) continue;
    const y1 = Math.min(i, h); if ((y + y1) * R + M.f > 0 && (y + y0) * R + M.f < VH && (x0 + w) * R + M.e > 0 && x0 * R + M.e < VW) ctx.drawImage(c, 0, y0 * K, c.width, (y1 - y0) * K, x0, y + y0, w, y1 - y0); y0 = y1; // 画面の 外の 帯は かかない
    x0 = nx;
  }
}
// flag・not の つかない 物は いつも 出る（第156回）
const yuNow = (f) => f.yu16 || 'cold'; // 湯かげん（第156回。client/qv-scene-view.js が 入れる）
const laidOn = (f, p) => (!p.yu || yuNow(f) === p.yu) && (!p.flag || !!f.hasFlag(p.flag)) && !(p.not && f.hasFlag(p.not));
// 印で 出たり 消えたり する 地面の 絵・景色の いまの ならび（2.5D が 作りなおす 合図。湯けむりの 谷の 地図だけ）
export const landSig = (f) => { const m = f.map; return m.land16 || m.flip18 ? [...(m.prints || []), ...(m.scenery || [])].map((p) => +laidOn(f, p)).join('') : ''; };
export function scenePrints2D(f, ctx, camX, camY, vw, vh) {
  for (const p of f.map.prints || []) {
    if (!laidOn(f, p) || p.up >= 1) continue; // 高い 台の 上の 絵は 2.5D だけ（2D は 台の マスの 絵）
    const cs = printCanvas(p), c = cs[(cs[0].pick ? cs[0].pick(f, p) : Math.floor(f.time / 520)) % cs.length]; c.live?.(f); const w = c.width / (c.pr || PR) * TS, h = c.height / (c.pr || PR) * TS, x = p.x * TS + 8 - w / 2 - camX, y = p.y * TS + 8 - h / 2 - camY;
    if (x > vw || y > vh || x + w < 0 || y + h < 0) continue;
    ctx.imageSmoothingEnabled = true; ctx.drawImage(c, x, y, w, h); ctx.imageSmoothingEnabled = false;
  }
}
// 第159回: 鉄の 森は 木が 高い。主人公の 手前に 立つ 木は、2D では うすく・2.5D では 主人公の まわりだけ あみ目に すける（SEE17）。ほかの 地図は かわらない
const SEE = /^(itrunk|ileaf|ibig)/, u01 = (v) => Math.max(0, Math.min(1, v));
export function seeThrough(X, Y, P, z, mx, my) { return 1 - 0.58 * Math.min(u01((P.w * z / 2 + 8 - Math.abs(X - mx)) / 12), u01((Y - my) / 8), u01((my - (Y - P.h * z)) / 14)); }
const SEE17 = `if (vMe17.z > 0.0) { vec2 s17 = (vPos17.xy / vPos17.w - vMe17.xy) * vMe17.zw; float r17 = length(s17 * vec2(0.62, 0.8)), k17 = 0.34 + 0.7 * smoothstep(1.1, 2.0, r17); vec2 c17 = mod(floor(gl_FragCoord.xy), 2.0); if ((c17.x + c17.y == 1.0 ? 0.62 : 0.12) + c17.y * 0.25 > k17) discard; }`;
const ME17 = `
  vPos17 = gl_Position; vMe17 = vec4(0.0);
  if (uFolk[0].z > 0.5 && b15.z > uFolk[0].y + 0.3) { vec3 m17 = vec3(uFolk[0].x, 0.0, uFolk[0].y) + uUp * 0.7; mat4 v17 = projectionMatrix * viewMatrix; vec4 a17 = v17 * vec4(m17, 1.0), x17 = v17 * vec4(m17 + vec3(1.0, 0.0, 0.0), 1.0), y17 = v17 * vec4(m17 + uUp, 1.0); vMe17 = vec4(a17.xy / a17.w, 1.0 / max(0.001, abs(x17.x / x17.w - a17.x / a17.w)), 1.0 / max(0.001, abs(y17.y / y17.w - a17.y / a17.w))); }`;
// 部品 1つだけの 紙（1回だけ 切り出して とって おく）。部品の 紙 ぜんぶ（20MB）を 毎コマ つかうと、1コマの とちゅうで ぬりが 1回 はさまり、画面側が まつ
const pieces = new WeakMap();
export function piece2D(A, k) {
  let m = pieces.get(A.canvas); if (!m) pieces.set(A.canvas, (m = new Map())); let c = m.get(k); if (c) return c;
  const [x, y, w, h] = A.at[k].map((v) => v * A.k); c = makeCanvas(w, h); c.getContext('2d').drawImage(A.canvas, x, y, w, h, 0, 0, w, h); m.set(k, c); return c;
}
export function sceneObjs2D(f, ctx, objs, camX, camY, vw, vh) {
  const S = sceneOf(f);
  if (!S?.list) return;
  layGrass(f);
  const A = S.set || sceneSet(), ring = ringNow(f), now = f.time, folk = sceneFolk(f), y0 = Math.max(0, Math.floor(camY / TS) - 1), y1 = Math.min(S.rows.length - 1, Math.floor((camY + vh) / TS) + 12);
  const all = [f.me, ...f.others.values(), ...f.actors.values(), ...f.syms.values(), ...f.npcState.values(), ...folk];
  const pal = f.pale17s && !f.pale17s.done ? f.pale17s : null; // 第159回: 番号の 大地
  const one = (e) => {
    if (e.done === 2) return;
    const a = ANIM[e.k], k = a ? e.k.replace(/0$/, Math.floor(now / a[1]) % a[0]) : e.k, X = e.x * TS - camX, Y = e.y * TS - camY, { P } = e;
    if (X + P.w * e.s < 0 || X - P.w * e.s > vw || Y - P.h * e.s > vh || Y + 8 < 0 || !A.has(k)) return;
    objs.push({ y: LOW.has(e.k) ? e.y - 0.9 : OPEN.test(e.k) ? e.y - 0.6 : e.y, draw: () => {
      const [ax, ay, w, h] = A.at[k], K = A.k, z = e.s, [l0, low] = bend(e, folk, now), gl = P.glint ? glint(ring, e.x, e.y, now / 1000) : 0, lean = l0 + glintLean(gl, e.x, now / 1000);
      ctx.save(); const see = SEE.test(e.k) ? seeThrough(X, Y, P, z, f.me.x * TS - camX, f.me.y * TS - camY) : 1; if (see < 1) ctx.globalAlpha = see;
      ctx.transform(e.flip ? -z : z, 0, -lean * z, low * z, X, Y); const v = pal ? paleAt(pal, e.x, e.y) : 0; if (v >= 1 && see >= 1) ctx.drawImage(paleBoth(A.canvas, ax * K, ay * K, w * K, h * K), -P.x, -P.y, w, h); else { ctx.drawImage(piece2D(A, k), -P.x, -P.y, w, h); if (v > 0.02) { ctx.globalAlpha = see * v; ctx.drawImage(palePart(A.canvas, ax * K, ay * K, w * K, h * K), -P.x, -P.y, w, h); ctx.globalAlpha = see; } }
      if (gl > 0.03) { const g = (A.gold ||= new Map()); let o = g.get(k); if (!o) g.set(k, o = goldLeaf(A.canvas, ax * K, ay * K, w * K, h * K)); ctx.globalAlpha = Math.min(1, gl) * see; ctx.drawImage(o, -P.x, -P.y, w, h); } // 光る 葉
      ctx.restore();
    } });
  };
  const palHay = (c, x, y, draw) => { const v = pal ? paleAt(pal, x, y) : 0; if (v >= 1) return draw(paleBoth(c)); draw(c); if (v > 0.02) { ctx.globalAlpha = v; draw(paleCopy(c)); ctx.globalAlpha = 1; } };
  let nh = 0, nb = 0;
  for (const B of S.blocks) {
    const X = B.x * TS - camX, Y = (B.y + 3.72) * TS - camY;
    B.on = false;
    if (B.lie || X > vw + 24 || X < -88 || Y < 0 || Y > vh + 130 || all.some((p) => p.x > B.x - 1.8 && p.x < B.x + 5.8 && p.y > B.y - 1.4 && p.y < B.y + 5.8) || (f.me.x > B.x - 1.6 && f.me.x < B.x + 5.6 && f.me.y > B.y - 3.8 && f.me.y < B.y)) continue;
    seen[1] = Math.max(seen[1], ++nb + 4);
    const c = blockCanvas(A, B);
    if (!c) continue;
    B.on = true;
    const lean = Math.sin(now * 0.0014 + B.x * 0.5 + B.y * 0.4) * 0.03;
    objs.push({ y: B.y + 3.72, draw: () => palHay(c, B.x + 2, B.y + 3, (q) => swayDraw(ctx, q, X, Y, 48 + hayTop({ b: B.thick }), lean)) });
  }
  for (let r = y0; r <= Math.min(y1, y0 + Math.ceil(vh / TS) + 6); r++) for (const b of S.hays[r]) {
    const X = b.x * TS - camX, Y = (b.y + 0.72) * TS - camY;
    if (X > vw + 24 || X < -88 || b.B?.on) continue;
    seen[0] = Math.max(seen[0], ++nh + 4);
    const c = b.lie || folk.some((p) => p.x > b.x - 2 && p.x < b.x + 6 && Math.abs(p.y - b.y - 0.72) < 2) || (f.me.x > b.x - 1.6 && f.me.x < b.x + 5.6 && f.me.y < b.y && f.me.y > b.y + 0.72 - FRONT) ? null : hayCanvas(A, b);
    if (!c) { for (const e of b.items) one(e); continue; }
    const lean = Math.sin(now * 0.0014 + b.x * 0.7 + b.y * 0.5) * 0.06 + Math.sin(now * 0.0031 + b.x * 1.9) * 0.02;
    objs.push({ y: b.y + 0.72, draw: () => palHay(c, b.x + 2, b.y, (q) => swayDraw(ctx, q, X, Y, hayTop(b), lean)) });
  }
  for (let r = y0; r <= y1; r++) for (const e of S.rows[r]) if (!e.hay) one(e);
  // 大足あとの 水に 入って いる 人: こしまで 水
  const pools = (f.map.prints || []).some((p) => p.s && !p.dry);
  if (pools) for (const o of objs.slice()) if (o.who && inPool(f.map, o.x, o.y)) { const X = o.x * TS - camX, Y = o.y * TS - camY; objs.push({ y: o.y + 0.02, draw: () => dipRing(ctx, X, Y, f.time) }); }
}
// 大足あとの 水の 中？（絵の 形で きめる）
export function inPool(m, x, y) {
  for (const p of m.prints || []) { if (p.dry || !p.s || Math.abs(x - p.x - 0.5) > p.s || Math.abs(y - p.y - 0.5) > p.s) continue; const c = Math.cos(-(p.rot || 0)), n = Math.sin(-(p.rot || 0)), X = (x - p.x - 0.5) / p.s, Y = (y - p.y - 0.5) / p.s; if (printShape(X * c - Y * n, X * n + Y * c + 0.06) * p.s < -0.3) return true; }
  return false;
}
// 木・恐竜の 体の うしろの 人: 1色の こい 影を 上に（どこに いるか わかる）。くさの 中では 出さない
let sil = null;
export function shades2D(f, ctx, objs, camX, camY) {
  const herd = f.map.herd ? herdOf(f) : [], S = sceneOf(f), R = f.res || 4;
  for (const o of objs.slice()) {
    if (!o.who) continue;
    let y = herdCovers(herd, o.x, o.y) ? o.y + 11 : 0;
    if (!y && S?.rows) for (let r = Math.floor(o.y); r <= Math.min(S.rows.length - 1, o.y + 9) && !y; r++) for (const e of S.rows[r]) { const h = (e.P.h * e.s) / TS; if (e.P.h > 60 && !e.hay && e.y > o.y && e.y - o.y < h - 0.6 && e.y - o.y > h * 0.3 && Math.abs(e.x - o.x) < (e.P.w * e.s) / TS / 2 - 0.9) { y = e.y + 0.01; break; } }
    if (!y) continue;
    const X = Math.round(o.x * TS - camX) - 24, Y = Math.round(o.y * TS - camY) - 52;
    objs.push({ y, draw: () => {
      if (!sil || sil.width !== 48 * R) sil = makeCanvas(48 * R, 60 * R);
      const g = sil.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, sil.width, sil.height); g.imageSmoothingEnabled = false; g.setTransform(R, 0, 0, R, -X * R, -Y * R);
      const was = f.ctx; f.ctx = g; try { o.draw(); } finally { f.ctx = was; }
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#16243c'; g.fillRect(0, 0, sil.width, sil.height);
      ctx.globalAlpha = 0.46; ctx.drawImage(sil, X, Y, 48, 60); ctx.globalAlpha = 1;
    } });
  }
}
// 水に つかって いる 所: 足もとを 水の 色で かくし、波の 輪
function dip(g, f, k) { // k … 1ドットの 画素
  const e = (y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(12 * k, y * k, a * k, b * k, 0, 0, Math.PI * 2); g.fill(); };
  g.fillStyle = 'rgba(84,204,214,0.68)'; g.beginPath(); g.moveTo(3 * k, 4 * k); g.lineTo(21 * k, 4 * k); g.lineTo(20 * k, 10.4 * k); g.ellipse(12 * k, 10.4 * k, 8 * k, 1.4 * k, 0, 0, Math.PI); g.lineTo(3 * k, 4 * k); g.fill();
  e(4, 9, 2.6, 'rgba(154,240,232,0.6)'); g.lineWidth = 0.7 * k; for (const q of [0, 0.5]) { const u = (f / 3 + q) % 1; g.strokeStyle = `rgba(236,255,252,${0.95 * (1 - u)})`; g.beginPath(); g.ellipse(12 * k, 4 * k, (8 + u * 3.4) * k, (2.4 + u * 1.2) * k, 0, 0, Math.PI * 2); g.stroke(); }
}
let dips = null;
function dipRing(ctx, X, Y, time) { const c = dipCanvases()[Math.floor(time / 433) % 3]; ctx.imageSmoothingEnabled = true; ctx.drawImage(c, X - 12, Y - 7, 24, 12); ctx.imageSmoothingEnabled = false; }
export function dipCanvases() { // 2.5D で 人の 足もとに 立てる 絵（3コマ）
  if (dips) return dips;
  dips = [0, 1, 2].map((f) => { const c = makeCanvas(24 * 4, 12 * 4); c.res = 4; dip(c.getContext('2d'), f, 4); return c; });
  return dips;
}
// 2.5D: 大足あとの 水に 入って いる 人（out … 立てる 絵の ならび）
export function poolDips3D(f, out) {
  if (!(f.map.prints || []).some((p) => p.s && !p.dry)) return;
  const c = dipCanvases();
  for (const e of out.slice()) if (/^(me$|p:|pf:|mf:)/.test(e.key) && inPool(f.map, e.x, e.y)) { e.shadow = false; out.push({ key: `w:${e.key}`, canvas: c[Math.floor(f.time / 433) % 3], x: e.x, y: e.y + 0.12, anchor: 4.5, shadow: false }); }
}

// ───────────── 大足あと（1まいの 絵。1マス = 16ドット） ─────────────
const PR = 16, prints = new Map(), sm = (a, b, v) => { const q = Math.max(0, Math.min(1, (v - a) / (b - a))); return q * q * (3 - 2 * q); };
const cap = (x, y, ax, ay, ra, bx, by, rb) => { const dx = bx - ax, dy = by - ay, k = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - ax - dx * k, y - ay - dy * k) - (ra + (rb - ra) * k); };
const smin = (a, b, k) => { const h = Math.max(0, Math.min(1, 0.5 + 0.5 * (b - a) / k)); return b + (a - b) * h - k * h * (1 - h); };
// 形: はば 1・上（つま先）が マイナス。まるい かかと ＋ ふとい 指 3本 ＋ つめの あと
export function printShape(x, y) {
  let d = cap(x, y, 0, 0.3, 0.2, 0, 0.02, 0.26);
  d = smin(d, cap(x, y, 0, -0.1, 0.17, 0, -0.42, 0.12), 0.05); for (const s of [-1, 1]) d = smin(d, cap(x, y, s * 0.12, -0.02, 0.15, s * 0.36, -0.3, 0.11), 0.05);
  d = Math.min(d, cap(x, y, 0, -0.55, 0.05, 0, -0.63, 0.02)); for (const s of [-1, 1]) d = Math.min(d, cap(x, y, s * 0.44, -0.4, 0.045, s * 0.49, -0.47, 0.02));
  return d;
}
const RAMP = (s) => s.map((h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]), W5 = RAMP(['#c9fbf0', '#7fe6dc', '#4fcad4', '#34a8c8', '#2a8ab8']), EDGE = { wet: RAMP(['#fffbec', '#d9c494', '#b59c6a', '#94794c']), dry: RAMP(['#b4dc78', '#b08e58', '#8e6e42', '#6e5232']) };
const arts = new Map();
function art15d(p) { const k = `${p.art}|${p.w}|${p.h}|${p.rot || 0}`; if (!arts.has(k)) arts.set(k, [({ iron: ironSheet, shade15: shadeSheet }[p.art] || kingNestSheet)(p, makeCanvas)]); return arts.get(k); }
export function printCanvas(p) {
  if (p.art === 'rootjoin') { const k = `rootjoin|${p.x}|${p.y}|${p.w}|${p.h}`; if (!prints.has(k)) prints.set(k, [rootJoinSheet(p, makeCanvas)]); return prints.get(k); } // 第158回: 2色の 根の 合わせ目
  if (p.art === 'kingnest' || p.art === 'iron' || p.art === 'shade15') return art15d(p); // 第154回（第4幕）
  if (p.art === 'melt16') { const k = `melt|${p.w}|${p.h}|${p.seed}`; if (!prints.has(k)) prints.set(k, meltSheet(p, makeCanvas)); return prints.get(k); } // 第157回: 灯りで とけた 所
  if (p.art === 'bath' || p.art === 'starhole') return land16(p, makeCanvas); // 第156回
  const key = p.art ? `${p.art}|${p.w}|${p.h}${p.id ? `|${p.id}|${p.gap || ''}` : ''}` : `${p.s}|${p.rot || 0}|${+!!p.dry}`;
  if (prints.has(key)) return prints.get(key);
  if (/18$/.test(p.art || '')) { const c = ground18(p); prints.set(key, c); return c; } // 第173回 第6部
  if (/19$/.test(p.art || '')) { const c = ground19(p); prints.set(key, c); return c; } // 第6部 第2章
  if (GROUND19B.includes(p.art)) { const k = `${p.art}|${p.w}|${p.h}|${p.n ?? ''}|${p.after ? 1 : 0}`; if (!prints.has(k)) prints.set(k, ground19b(p)); return prints.get(k); } // 第2幕
  if (p.art) { const c = groundArt(p); prints.set(key, c); return c; }
  const N = Math.ceil(p.s * 1.5) * PR, c = Math.cos(-(p.rot || 0)), n = Math.sin(-(p.rot || 0)), D = new Float32Array(N * N), u = p.s * PR;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = (x - N / 2 + 0.5) / u, Y = (y - N / 2 + 0.5) / u; D[y * N + x] = printShape(X * c - Y * n, X * n + Y * c + 0.06) * p.s + (fbm(x / 9, y / 9, 12, 2) - 0.5) * 0.3; } // マスで はかった きょり
  const E = p.dry ? EDGE.dry : EDGE.wet, out = [];
  for (let f = 0; f < (p.dry ? 1 : 3); f++) {
    const cv = makeCanvas(N, N), g = cv.getContext('2d'), im = g.createImageData(N, N), q = im.data;
    for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i += 4) {
      const d = D[y * N + x];
      if (d > 0.62) continue;
      // 光は 左上: もり上がった ふち（外）と、くぼみの かべ（内）
      const gx = (D[y * N + Math.min(N - 1, x + 3)] - D[y * N + Math.max(0, x - 3)]), gy = (D[Math.min(N - 1, y + 3) * N + x] - D[Math.max(0, y - 3) * N + x]), li = -(gx * 0.6 + gy * 0.8) * 2.2;
      let col, a = 1;
      if (d > 0.2) { col = li > 0.12 ? E[0] : li < -0.2 ? E[1] : [246, 234, 206]; if (p.dry && li <= 0.12) col = li < -0.2 ? [92, 140, 70] : [150, 200, 98]; a = 1 - sm(0.3, 0.62, d); }
      else if (d > -0.24) col = li > 0.3 ? E[3] : li > -0.1 ? E[2] : E[1];
      else if (p.dry) { const v = fbm(x / 7, y / 7, 5, 2); col = v > 0.6 ? E[1] : v < 0.36 ? E[3] : E[2]; }
      else { const k = Math.min(3.99, Math.max(0, (-d - 0.24) * 1.9 + (fbm(x / 13, y / 9, 31, 2) - 0.5) * 0.9)), v = fbm((x + f * 6) / 15, (y + Math.sin(f * 2.1) * 3) / 7, 44, 1); col = W5[d > -0.36 ? 0 : 1 + Math.floor(k)] || W5[4]; if (d < -0.44 && Math.abs(v - 0.5) < 0.03) col = [214, 252, 246]; }
      q[i] = col[0]; q[i + 1] = col[1]; q[i + 2] = col[2]; q[i + 3] = a * 255;
    }
    g.putImageData(im, 0, 0);
    out.push(cv);
  }
  prints.set(key, out);
  return out;
}

// ───────────── 2.5D ─────────────
// 3D: 高い 草の 地図（outside:'c15grass'）は、ふちの 草を 外へ つづける（切れ目が 見えない ように。横 6マス・南 11マス・北 14マス〈カメラは 北を 遠くまで 見る〉）。大きい 地図は 南と 北だけ
function outerHay(m, list) {
  if (m.outside !== 'c15grass') return list;
  const R = 6, all = m.w * m.h < 2000, of = new Map(), out = [], cl = (v, n) => Math.max(0, Math.min(n - 1, v));
  for (const e of list) if (e.hay) of.set(e.hay[1] * 4096 + e.hay[0], e);
  for (let y = -14; y < m.h + 11; y++) for (let x = all ? -R : 0; x < m.w + (all ? R : 0); x++) {
    if (x >= 0 && y >= 0 && x < m.w && y < m.h) continue;
    let a = cl(x, m.w); const b = cl(y, m.h);
    // 出入り口の 先: 1マス 向こうから、となりの 草で とじる（道の 先だけ 暗い 四角に 見えない ように）
    if (!of.has(b * 4096 + a) && b !== y && Math.abs(y - b) > 1) a = [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6].map((d) => cl(a + d, m.w)).find((q) => of.has(b * 4096 + q)) ?? a;
    const e = of.get(b * 4096 + a); if (!e) continue;
    const q = of.get((b === y ? b : cl(b - ((Math.abs(y - b) * 3) % 5), m.h)) * 4096 + cl(a - ((x * 7) % 3), m.w)) || e; // 同じ 草が ならばない ように、近くの 草の 形を かりる
    out.push({ ...q, x: x + q.x - q.hay[0], y: y + q.y - q.hay[1], hay: null, flat: 0, outer: true });
  }
  return [...list, ...out].sort((p, q) => p.y - q.y);
}
export const C15A_OUTSIDE = { c19byado: { tile: T.C18B_KWALL, v: 0, m: 17, big: 4, y: -0.03, light: 0.3 }, c19boto: { tile: T.C19B_OSALT, v: 0, m: 0, big: 4, y: -0.03, light: 0.96 }, c19botob: { tile: T.C19B_OSALT2, v: 0, m: 0, big: 4, y: -0.03, light: 0.96 }, c19bkem: { tile: T.C19B_KSEA, v: 0, m: 0, big: 4, y: -0.03, light: 1 }, c19bkemb: { tile: T.C19B_KSEA2, v: 0, m: 0, big: 4, y: -0.03, light: 0.96 }, c18dwoods: { tile: T.C18D_DARK, v: 0, m: 17, big: 4, y: -0.03, light: 0.9 }, c18dring: { tile: T.C18D_RING, v: 0, m: 17, big: 4, y: -0.03, light: 0.6 }, c18dout: { tile: T.C18D_OUT, v: 0, m: 0, big: 4, y: -0.03, light: 1 }, c18croom: { tile: T.C18C_IWALL, v: 0, m: 17, big: 4, y: -0.03, light: 0.9 }, c18cgrey: { tile: T.C18C_EFOG, v: 0, m: 0, big: 4, y: -0.03, light: 1 }, c18chold: { tile: T.C18C_LWALL, v: 0, m: 17, big: 4, y: -0.03, light: 0.8 }, c18cloth: { tile: T.C18C_SKYW, v: 0, m: 17, big: 4, y: -0.03, light: 1 }, c18night: { tile: T.C18C_NSKY, v: 0, m: 0, big: 4, y: -0.03, light: 1 }, c18valley: { tile: T.C18B_VFOG, v: 0, m: 0, big: 4, y: -0.03, light: 1 }, c18house: { tile: T.C18B_KWALL, v: 0, m: 17, big: 4, y: -0.03, light: 0.7 }, c18glass: { tile: T.C18B_GSKY, v: 0, m: 0, big: 4, y: -0.03, light: 1 }, c18shelf: { tile: T.C18B_SWALL, v: 0, m: 17, big: 4, y: -0.03, light: 0.7 }, c18hold: { tile: T.C18A_WWALL, v: 0, m: 17, big: 4, y: -0.03, light: 0.8 }, c18fog: { tile: T.C18A_FOG, v: 0, m: 0, big: 4, y: -0.03, light: 1 }, c18sail: { tile: T.C18A_SAILW, v: 0, m: 17, big: 4, y: -0.03, light: 0.9 }, c18sea: { tile: T.C18A_SEA, v: 0, m: 0, big: 4, y: -0.03, light: 0.94 }, c17iron: { tile: T.C17A_CLIFF, v: 0, m: 17, big: 24, pick: hull17, y: -0.03, light: 0.86 }, c17yard: { tile: T.C17B_SKY, v: 0, m: 17, big: 4, y: -0.03, light: 0.9 }, c17hall: { tile: T.C17B_WALL, v: 0, m: 17, big: 4, y: -0.03, light: 0.8 }, c17room: { tile: T.C17A_WALL, v: 0, m: 17, big: 4, y: -0.03, light: 0.8 }, c16steam: { tile: T.C16A_CWALL, v: 0, m: 128, big: 4, pick: () => 8, y: -0.03, light: 0.8 }, c16valley: { tile: T.C16A_CLIFF, v: 0, m: 128, big: 4, y: -0.03, light: 0.9 }, c16forest: { tile: T.C16D_CLIFF, v: 0, m: 17, big: 4, y: -0.03, light: 0.86 }, c16heart: { tile: T.C16D_WALL, v: 0, m: 17, big: 4, y: -0.03, light: 0.8 }, c16hall: { tile: T.C16B_WALL, v: 0, m: 17, big: 4, y: -0.03, light: 0.8 }, c16rock: { tile: T.C16B_CLIFF, v: 0, m: 17, big: 4, y: -0.03, light: 0.86 }, c16ice: { tile: T.C16C_CLIFF, v: 0, m: 17, big: 4, y: -0.03, light: 1 }, c16cave: { tile: T.C16C_WALL, v: 0, m: 17, big: 4, y: -0.03, light: 0.8 }, c15bone: { tile: T.C15D_CLIFF, v: 64, y: -0.03, light: 0.9 }, c15sea: { tile: T.C15A_SEA, v: 17, y: -0.03, light: 1 }, c15grass: { tile: T.C15A_TALL, v: 1, y: -0.03, light: 0.94 }, c15sky: { tile: T.C15A_SKY, v: 0, y: -0.03, light: 1, big: 4 }, c15drift: { tile: T.C15A_TALL, v: 1, y: -3.4, light: 0.86 }, c15leaf: { tile: T.C15C_CANOPY, v: 0, y: -0.03, light: 1, big: 4 } };
const VERT = `
  vec3 b15 = vec3(aBase.x, position.y, aBase.y); /* position.y … 台の 高さ（置き物の up。いつもは 0） */ float up15 = aBase.z, w15 = aBase.w, lean15 = 0.0, low15 = 1.0;
  if (w15 > 0.0) {
    lean15 = sin(uNow * 1.4 + b15.x * 0.7 + b15.z * 0.5) * 0.07 * w15 + sin(uNow * 3.1 + b15.x * 1.9) * 0.022 * w15;
    if (w15 >= 0.95) for (int i = 0; i < 8; i++) { if (uFolk[i].z < 0.5) continue; float dx = b15.x - uFolk[i].x, dz = b15.z - uFolk[i].y, d = length(vec2(dx, dz)); if (d >= ${REACH.toFixed(2)}) continue; float q = smoothstep(${REACH.toFixed(2)}, 0.0, d) * 1.1; lean15 += (dx < 0.0 ? -1.0 : 1.0) * q * 0.85; low15 = min(low15, 1.0 - q * (dz > -0.15 ? 0.62 : 0.3)); }
    if (w15 >= 0.95 && up15 > 0.0) { float ax = abs(b15.x - uFolk[0].x), dz = b15.z - uFolk[0].y; if (uFolk[0].z > 0.5 && ax < 1.5 && dz > -0.15 && dz < ${FRONT.toFixed(2)}) low15 = min(low15, mix(1.0, min(1.0, (max(0.0, dz) * 0.82 + ${SHOW.toFixed(2)}) / up15), 1.0 - smoothstep(0.9, 1.5, ax))); }
    low15 = max(0.2, low15);
    lean15 = mix(lean15, aLay.y * ${(LAY_LEAN / LAY_LOW).toFixed(2)}, aLay.x); low15 = mix(low15, ${LAY_LOW.toFixed(2)}, aLay.x);
  }
  up15 *= low15;
  vec3 transformed = b15 + vec3(aSide.x + lean15 * up15, 0.0, 0.0) + uUp * up15;
  transformed += normalize(cameraPosition - b15) * uPull;
  if (w15 <= 0.0 && aLay.y > 0.0) { vec3 q15 = cameraPosition - transformed; transformed += q15 * (aLay.y * up15 - aLay.x) / length(q15); }
`;
export class Scene3D {
  constructor(THREE, UP, pull) { this.THREE = THREE; this.UP = UP; this.pull = pull; this.now = { value: 0 }; this.ring = { value: new THREE.Vector3(0, 0, -1) }; this.folk = { value: Array.from({ length: 8 }, () => new THREE.Vector3()) }; }
  texOf(canvas, mip) { const { THREE } = this, x = new THREE.CanvasTexture(canvas); x.magFilter = 1006; x.minFilter = mip ? 1008 : 1006; x.generateMipmaps = !!mip; x.colorSpace = THREE.SRGBColorSpace; return x; }
  material(S, gl) { // gl … 光る 葉が ある 地図だけ、しきを 足す
    const { THREE } = this, m = new THREE.MeshBasicMaterial({ map: this.texOf(S.canvas, true), alphaTest: 0.5, side: 2 });
    if (gl) m.customProgramCacheKey = () => 'scene15gl17';
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uNow: this.now, uFolk: this.folk, uUp: { value: this.UP }, uPull: { value: this.pull }, ...(gl ? { uRing: this.ring } : {}) });
      s.vertexShader = `attribute vec4 aBase; attribute vec4 aSide; attribute vec2 aLay; uniform float uNow; uniform vec3 uFolk[8]; uniform vec3 uUp; uniform float uPull;\n${s.vertexShader}`
        .replace('#include <uv_vertex>', '#include <uv_vertex>\n  if (aSide.y > 0.0) vMapUv.x += aSide.y * mod(floor(uNow * 1000.0 / aSide.w), aSide.z);')
        .replace('#include <begin_vertex>', VERT);
      if (gl) {
        s.vertexShader = s.vertexShader.replace('void main() {', `uniform vec3 uRing; varying vec3 vGl17;${GLINT_VERT}\nvoid main() {`).replace('  up15 *= low15;', '  vGl17 = vec3(aSide.x, aBase.z, 0.0); if (aLay.y < -0.5 && aLay.x <= 0.0) { vGl17.z = gl17(b15.xz, uNow, uRing); lean15 += vGl17.z * 0.045 * sin(uNow * 5.2 + b15.x * 1.7); }\n  up15 *= low15;').replace('varying vec3 vGl17;', 'varying vec3 vGl17; varying vec4 vPos17; varying vec4 vMe17;').replace('#include <project_vertex>', `#include <project_vertex>${ME17}`);
        s.fragmentShader = `uniform float uNow; varying vec3 vGl17; varying vec4 vPos17; varying vec4 vMe17;\n${s.fragmentShader}`.replace('#include <map_fragment>', `#include <map_fragment>\n  ${SEE17}\n  ${GLINT_FRAG}`);
      }
    };
    return m;
  }
  // 地図を つくる 時に（field3d.js の build の おわり）。group に 足す
  build(f, group, materials, tall) {
    this.dispose();
    const S = sceneOf(f), { THREE } = this, m = f.map;
    this.prints = [];
    for (const p of m.prints || []) {
      if (!laidOn(f, p)) continue;
      const cs = printCanvas(p), w = cs[0].width / (cs[0].pr || PR), h = cs[0].height / (cs[0].pr || PR), tx = cs.map((c) => this.texOf(c)), g = new THREE.BufferGeometry(), x = p.x + 0.5 - w / 2, z = p.y + 0.5 - h / 2, up = p.up || 0.015; // up … 台の 上に かさねる 絵（第2幕の 船べり）
      g.setAttribute('position', new THREE.Float32BufferAttribute([x, up, z, x, up, z + h, x + w, up, z + h, x + w, up, z], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 1, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
      const mat = new THREE.MeshBasicMaterial({ map: tx[0], transparent: true, depthWrite: false }), me = new THREE.Mesh(g, mat); me.renderOrder = 1 + (m.flip18 ? this.prints.length * 1e-3 : 0); group.add(me); /* 第6部: ならべた 順に 重ねる（まかせると 奥の 絵から かかれ、谷の 大きな 絵が 船の 腹を かくす） */ materials.push(mat); this.prints.push({ p, pick: cs[0].pick, mat, tx, live: cs[0].live });
    }
    if (!S?.list?.length) return;
    const A = S.set || sceneSet(); A.start();
    layGrass(f);
    const L = outerHay(m, S.list); this.where = new Map(L.map((e, i) => [e, i]));
    const n = L.length, base = new Float32Array(n * 16), side = new Float32Array(n * 16), uv = new Float32Array(n * 8), pos = new Float32Array(n * 12), idx = [], wal = [];
    L.forEach((e, i) => {
      const { P } = e, [ax, ay, w, h] = A.at[e.k], z = e.s / TS, a = ANIM[e.k], du = a ? (A.at[e.k.replace(/0$/, 1)][0] - ax) / A.w : 0, l = e.flip ? w - P.x : P.x, by = LOW.has(e.k) ? e.y - 0.9 : e.y, lift = LOW.has(e.k) ? 0.9 * 0.82 : 0;
      [[-l, P.y, 0, 0], [-l, P.y - h, 0, 1], [w - l, P.y - h, 1, 1], [w - l, P.y, 1, 0]].forEach(([sx, up, u, v], k) => { const o = i * 16 + k * 4; base.set([e.x, by, up * z - lift, P.sway || 0], o); side.set([sx * z, du, a ? a[0] : 1, a ? a[1] : 1], o); const U = e.flip ? 1 - u : u; uv.set([(ax + 0.2 + U * (w - 0.4)) / A.w, 1 - (ay + 0.2 + v * (h - 0.4)) / A.h], i * 8 + k * 2); });
      if (e.up) for (let k = 0; k < 4; k++) pos[i * 12 + k * 3 + 1] = e.up;
      if (P.h > 60 && !e.hay && !e.outer) tall.push([e.x, e.y, (P.w / 2.4) * z, P.h * z]);
    });
    // 手前（南）の 草から かく: 後ろに かくれる 所を ぬらずに すむ（草は 何まいも 重なる。奥からだと、同じ 点を 何回も ぬって 重い）
    for (const i of L.map((_, i) => i).sort((a, b) => L[b].y - L[a].y)) (ONWALL.test(L[i].k) ? wal : idx).push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aBase', new THREE.Float32BufferAttribute(base, 4)); g.setAttribute('aSide', new THREE.Float32BufferAttribute(side, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    this.lay = new THREE.Float32BufferAttribute(new Float32Array(n * 8), 2); g.setAttribute('aLay', this.lay);
    L.forEach((e, i) => { if (WALLY.test(e.k)) for (let k = 0; k < 4; k++) this.lay.array.set(OPEN.test(e.k) ? [0.5, 0.65] : [0, 0.4], (i * 4 + k) * 2); });
    L.forEach((e, i) => { if (e.flat) for (let k = 0; k < 4; k++) this.lay.array.set([e.flat, e.lay], (i * 4 + k) * 2); });
    const gl = L.some((e) => e.P.glint); if (gl) L.forEach((e, i) => { if (e.P.glint) for (let k = 0; k < 4; k++) this.lay.array.set([0, -1], (i * 4 + k) * 2); });
    this.mat = this.material(A, gl); this.ver = A.ver; this.set = A;
    if (wal.length) {
      const g2 = new THREE.BufferGeometry(), m2 = this.material(A, gl); for (const k of Object.keys(g.attributes)) g2.setAttribute(k, g.attributes[k]); g2.setIndex(wal); m2.map = this.mat.map; m2.depthTest = m2.depthWrite = false;
      for (const c of group.children) if (!c.renderOrder) c.renderOrder = -2; const w = new THREE.Mesh(g2, m2); w.renderOrder = -1; w.frustumCulled = false; group.add(w); materials.push(m2);
    }
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; group.add(this.mesh); materials.push(this.mat);
  }
  update(f, dt) {
    this.now.value = f.time / 1000;
    for (const p of this.prints || []) { const x = p.tx[(p.pick ? p.pick(f, p.p) : Math.floor(f.time / 520)) % p.tx.length]; /* pick … 自分で コマを えらぶ 絵（破れ目） */ if (p.mat.map !== x) p.mat.map = x; if (p.live?.(f)) x.needsUpdate = true; } // live … 自分で かきなおす 絵（谷の 霧）
    if (!this.mesh) return;
    const laid = layGrass(f);
    if (laid.length) { const S = sceneOf(f); for (const j of laid) { const e = S.list[j], i = this.where.get(e); if (i !== undefined) for (let k = 0; k < 4; k++) this.lay.array.set([e.flat, e.lay], (i * 4 + k) * 2); } this.lay.needsUpdate = true; }
    const l = sceneFolk(f), rg = ringNow(f); this.ring.value.set(rg.x, rg.y, rg.t);
    this.folk.value.forEach((v, i) => (l[i] ? v.set(l[i].x, l[i].y, 1) : v.set(0, 0, 0)));
    // 絵が とどいたら 送りなおす（いっきに そろうまで 少し まつ）
    if (this.ver !== this.set.ver) { this.wait = (this.wait || 0) + dt; if (this.set.ready || this.wait > 350) { this.wait = 0; this.ver = this.set.ver; this.mat.map.needsUpdate = true; } }
  }
  dispose() { for (const p of this.prints || []) for (const x of p.tx) x.dispose(); this.prints = []; this.mesh = null; this.mat = null; }
}
// 動く 地面: 1まいの 絵に 4コマを よこに ならべ、絵の ずれを かえる
export class AnimFloor {
  constructor() { this.c = makeCanvas(1024, 512); this.g = this.c.getContext('2d'); this.m = new Map(); this.pos = []; this.uv = []; this.idx = []; }
  add(x, y, id, v, mask) {
    const key = id * 65536 + v * 256 + mask;
    let i = this.m.get(key);
    if (i === undefined) { if (this.m.size >= 512 && (v & 3 || mask)) return this.add(x, y, id, v & 252, 0); i = this.m.size % 512; this.m.set(key, i); for (let f = 0; f < 4; f++) this.g.drawImage(tileCanvas(id, v, f, mask), (i % 16) * 16 + f * 256, (i >> 4) * 16); }
    const n = this.pos.length / 3, u = ((i % 16) * 16) / 1024, w = (i >> 4) * 16 / 512, e = 0.4;
    this.pos.push(x, 0, y, x, 0, y + 1, x + 1, 0, y + 1, x + 1, 0, y);
    this.uv.push(u + e / 1024, 1 - w - e / 512, u + e / 1024, 1 - w - (16 - e) / 512, u + (16 - e) / 1024, 1 - w - (16 - e) / 512, u + (16 - e) / 1024, 1 - w - e / 512);
    this.idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
    return undefined;
  }
  mesh(THREE, materials) {
    if (!this.pos.length) return null;
    const g = new THREE.BufferGeometry(), x = new THREE.CanvasTexture(this.c);
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setIndex(this.idx);
    x.magFilter = x.minFilter = THREE.NearestFilter; x.generateMipmaps = false; x.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({ map: x }); materials.push(mat); this.tex = x;
    return new THREE.Mesh(g, mat);
  }
  update(time) { if (this.tex) this.tex.offset.x = (Math.floor(time / 460) % 4) * 0.25; }
}
export { C15A_STAND };
