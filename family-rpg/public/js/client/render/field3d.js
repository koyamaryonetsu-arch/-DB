// 2.5D（たちたい）の フィールド
// ・じめん・かべ・やま・たてもの・き を 3D で つくる（え は タイルの ドット絵を そのまま はる）
// ・ひと・まもの・もの は ドット絵を カメラに むけて たてる（ビルボード）
// ・カメラは ななめ うえから みおろす（うごかすのは いち だけ。むきは かわらない）
// あるく・ぶつかる などの きまりは 2D と おなじ（Field が きめる）。ここでは かく だけ。
import { Pale3D, SKY17, paleSky } from './c17c-pale.js';
import { SeaShade3D } from './c15ax-shade.js'; // 第150回: 第5部の 海の 影
import { Steps3D } from './c16d-steps.js'; // 第158回: 光る 足あと
import { TM_STAIR_TILES, tmStairTex, tmFlagCanvas } from './tiles-tmap.js';
import * as THREE from '../../../vendor/three.min.js';
import { T } from '../../shared/tiles.js';
import { effectiveTile, isBlocked } from '../../shared/maps/index.js';
import { pyramidLevel } from '../../shared/maps/south.js';
import { hash2, valueNoise } from '../../shared/rng.js';
import {
  Atlas, extraCanvas, propCanvas, PROP_TILES, leafCanvas, roofCanvas, tileArt, stormCanvas, curtainCanvas, puffCanvas, canalWaterCanvas, rubbleCanvas,
} from './tex3d.js';
import { tileCanvas, prepareMap } from './tiles.js';
import { TRAPS } from '../../shared/data/traps.js';
import { trapState, trapPose, cueCanvas, cueFrame, cueAlpha, CUE_FRAMES } from '../trap-view.js';
import { PITCH, viewHalf } from './field-dot.js';
import { shownPart, SEE_UNDER } from './see-through.js'; // 手前の かべに かくれる 宝箱
import { duneShape, ch4Mask, onDesert } from './tiles-ch4.js';
// 第4章 Step 6: 砂クジラの ねどこの 砂の うず（ねどこ ぜんたいで 1まいの え）
import { whirlCanvas } from './tiles-duna.js';
// 第4章 Step 7: 砂の底の神殿（水の 高さで かわる 水面と 底・かべの 鏡と かべ画・ドームの かべ・水鏡）
import { TEMPLE_LIQUIDS, TEMPLE_FLOOR_H, templeBlockSpec, waterMirrorCanvas, MIRROR_W, MIRROR_H, WATER_MIRROR_FRAMES } from './tiles-temple.js';
import { labBlockSpec } from './tiles-lab.js';
import { towerBlockSpec, TOWER_FLOOR_H } from './tiles-tower.js';
import { kumoiBlockSpec, KUMOI_FLOOR_H, KUMOI_LIQUIDS, CLOUD_OUTSIDE } from './tiles-kumoi.js';
import { MEMORY_FLOOR_H, MEMORY_LIQUIDS } from './tiles-memory.js';
import { stubSpec19b } from './c19b-story-props.js';
import { EARTH_FLOOR_H, EARTH_LIQUIDS, earthBlockSpec } from './tiles-earth.js';
import { CASTLE_FLOOR_H } from './tiles-castle.js';
import { CH6_FLOOR_H, ch6BlockSpec } from './tiles-ch6.js';
import { c14bVariant, C14B_SIDES } from './tiles-c14b.js';
import { C14C_SIDES } from './tiles-c14c.js';
import { Herd3D } from './c15-dino.js'; // 第150回: 第5部（首長の 群れ・立って いる 物と 動く 地面・朝夕と 夜の 光）
import { kingHere } from '../c15d-view.js';
import { King3D } from './c15d-king.js'; // 第154回: 大あごの王
import { C15C_WALLS } from './tiles-c15c.js';
import { C15D_WALLS } from './tiles-c15d.js';
import { buddyFront } from './buddy-front.js';
import { SPRITE_KEEP, staleSprites } from './sprite-keep.js';
import { snow3D, snowOf } from './c16a-snow.js';
import { C16A_WALLS } from './tiles-c16a.js'; // 第156回 第5部 第2章
import { Scene3D, AnimFloor, C15A_OUTSIDE, sceneOf, dipCanvases, inPool, landSig } from './c15-scenery.js';
import { C15A_STAND, C15A_MOVE, isC15a } from './tiles-c15a.js';
import { c15Light, Light3D } from './c15-light.js';
import { Trail3D, Drift3D, HIDDEN15 } from '../c15b-view.js'; // 第151回: 草の 道・流れる けしき
import { c14dVariant, C14D_SIDES } from './tiles-c14d.js';
import { TROUGH, CANAL_CTX, CANAL_SUN, canalVariant, canalMask, canalFlow, damVertical } from './tiles-canal.js';
import { fogSeaCanvases, FOG_PAD, FLOW_TILES, FLOW_SPEED } from './fog-sea.js';
import { flipCanvas, makeCanvas, ctxOf, whiteCopy } from './pixel.js';
import { themedCanvas, partOfTile, partOfExtra, partOfProp } from './themes.js';
// 第78回: 階段・くさりの 立体・手前の かべを ひくく（render/mark3d.js。▲▼ の 目じるしは 第82回で やめた）
import { Sky3D } from './sky-3d.js';
// 第141回: カジノと すごろく場の こまかい へや（map.room の ある マップだけ）
import { buildRoom, roomHides } from './room-casino.js';
import { stairCuts, chainCanvas3d, CHAIN_GHOST, CHAIN_STRETCH } from './mark3d.js';

const placeVariant = (id, x, y, v) => c14dVariant(id, x, y, c14bVariant(id, x, y, v)); // 場所で きめる 絵（食卓の ごちそう・大皿の もよう）
const SIN = Math.sin(PITCH), COS = Math.cos(PITCH);
const UP = new THREE.Vector3(0, COS, -SIN); // カメラの うえ（たてた え の うえむき）
const BACK = new THREE.Vector3(0, SIN, COS); // みている ところ → カメラ
const FOV = 35;
const WATER_Y = -0.32;
const WALL_H = 1.25;
const BLEND_IN_OPAQUE = 5; // THREE.CustomBlending（ふつうの まぜ方。transparent に しないので、人より 先に かける）
const PULL = 0.8; // たてた え を カメラの ほうへ ちかづける（かべに めりこまない ように）

const FLOOR = 1, WATER = 2, BLOCK = 3;

// 天気で かわる きり（第4章の 砂ぼこり・砂嵐。カメラからの きょりに たす 近い・遠い）
const WEATHER_FOG = {
  sand: { near: 5, far: 30, color: new THREE.Color(0xe2c48e) },
  sandstorm: { near: 0.5, far: 12, color: new THREE.Color(0xb8875a) },
};

const WATER_TILES = new Set([T.WATER, T.DEEP, T.CAVE_WATER, T.BROKEN_BRIDGE, T.CANAL_WATER]);
const WALL_TILES = new Set([T.WALL_STONE, T.WALL_WOOD, T.ADOBE]);
const TREE_TILES = new Set([T.TREE, T.PINE, T.SNOW_PINE, T.PALM]);
// 第3章: ようがん・温泉（水と おなじ ひくさに、うごく え を はる）
const LIQUID_TILES = { [T.LAVA]: { name: 'lava', y: WATER_Y + 0.06, speed: 380 }, [T.HOT_SPRING]: { name: 'spring', y: -0.2, speed: 520 },
  // 第4章 Step 6: 砂の海（すなかぜ号で すすむ。地面より すこし ひくい 砂の 波。4コマで 東へ ながれる）と 砂クジラの ねどこの 砂の うず
  [T.SAND_SEA]: { name: 'sand_sea', y: -0.2, speed: 360, frames: 4 }, [T.SAND_WHIRL]: { name: 'sand_whirl', y: -0.22, speed: 130, frames: 8 },
  // 第4章 Step 7: 砂の底の神殿の 水（上・中・下で 水面の 高さが ちがう）と 水鏡
  ...TEMPLE_LIQUIDS,
  // 第5章 Step 3: クモイ地方の 雲の 海（島より ずっと 下。render/tiles-kumoi.js）
  ...KUMOI_LIQUIDS,
  // 第5章 Step 5: 思い出の 迷宮の もや（ゆかより ずっと 下。render/tiles-memory.js）
  ...MEMORY_LIQUIDS,
  // 第5章 Step 6: 大地の 神殿の 根の すきまの 谷（ゆかより ずっと 下。render/tiles-earth.js）
  ...EARTH_LIQUIDS };
// 第4章 Step 2（かれた地下水路）: 水路の 底・水の たかさ（通路より ひくい）・水門と こうしの とびらの たかさ・がれきの 山の たかさ
const CANAL_BED_H = -0.42, CANAL_WATER_Y = -0.27, GATE_H = 1.05, DAM_H = 0.62;
// 地面の たかさ（深い 雪は すこし 高く・谷は ふかく・水路の 底は ひくく）
// 時間で かわる とびらの しるし（第5章 Step 8 の 影の城の 炎の 柱。world/clock.js の timeFlag）
const TIMED_FLAGS = new Set(['@fireA', '@fireB']);
const FLOOR_H = { [T.STEPPING]: -0.16, [T.DEEP_SNOW]: 0.14, [T.CHASM]: -0.8, [T.CANAL_BED]: CANAL_BED_H, [T.DAM]: CANAL_BED_H, ...TEMPLE_FLOOR_H, ...TOWER_FLOOR_H, ...KUMOI_FLOOR_H, ...MEMORY_FLOOR_H, ...EARTH_FLOOR_H, ...CASTLE_FLOOR_H, ...CH6_FLOOR_H };
// 雪・氷・砂ばくの 地面の よこの え
const SIDE_OF = {
  [T.SAND]: 'sand_side', [T.SNOW]: 'snow_side', [T.SNOW_PATH]: 'snow_side', [T.DEEP_SNOW]: 'snow_side', [T.ICE]: 'ice_side',
  [T.DESERT]: 'sand_side', [T.DUNE]: 'sand_side', [T.CANAL_FLOOR]: 'canal_side', [T.CANAL_BED]: 'canal_side',
  [T.SUN_SHADOW]: 'sand_side', [T.OBELISK_BASE]: 'sand_side',
};
// 第4章 Step 4: 王家のピラミッド（ふちの だんの 高さ・1だんごとに 高く なる ぶん。てっぺんは 1.3 + 7 × 0.36）
const PYR_H0 = 1.3, PYR_STEP = 0.36;
// 第4章: 砂嵐の まくの 高さ・砂丘の 高さ（大きな 砂丘ほど まんなかが 高い。山 1.1〜 より ひくい）
const STORM_H = 2.1;
const WELL_RIM_H = 0.6;
const DUNE_H = 0.46, DUNE_DOME = 0.15;

// かべ・かぐ などの たかさと え
function blockSpec(id, x, y) {
  const v = placeVariant(id, x, y, Math.floor(hash2(x, y, 17) * 4)); // 第146回: 祭りの 食卓の ごちそうは 場所で きめる
  switch (id) {
    case T.MOUNTAIN: {
      const h = 1.1 + hash2(x, y, 5) * 0.75;
      return { h, top: h > 1.62 ? ['x', 'snow_top', v] : ['x', 'rock_top', v], side: ['x', 'rock_side', v] };
    }
    case T.CLIFF: return { h: 1.0, top: ['x', 'grass_top', v], side: ['x', 'cliff_side', v] };
    case T.WALL_STONE: return { h: WALL_H, top: ['x', 'wall_top_stone', 0], side: ['x', 'stone_side', 0], south: ['t', T.WALL_STONE, v, 1] };
    case T.WALL_WOOD: return { h: WALL_H, top: ['x', 'wall_top_wood', 0], side: ['x', 'wood_side', 0], south: ['t', T.WALL_WOOD, v, 1] };
    case T.CAVE_WALL: return { h: 1.6, top: ['x', 'cave_top', v], side: ['x', 'cave_side', v], south: ['t', T.CAVE_WALL, v, 1] };
    case T.TORCH: return { h: 1.6, top: ['x', 'cave_top', v], side: ['x', 'cave_side', v], south: ['t', T.TORCH, v, 0] };
    case T.RUBBLE_WALL: return { h: 0.7, top: ['x', 'rock_top', v], side: ['x', 'rock_side', v] };
    case T.HEDGE: return { h: 0.75, top: ['x', 'hedge_top', v], side: ['x', 'hedge_side', v] };
    case T.LOCKED_DOOR: return { h: 1.6, top: ['x', 'cave_top', v], side: ['x', 'cave_side', v], south: ['t', T.LOCKED_DOOR, 0, 0] };
    case T.COUNTER: return { h: 0.6, top: ['x', 'counter_top', 0], side: ['x', 'wood_side', 0] };
    case T.TABLE: return { h: 0.5, top: ['x', 'table_top', 0], side: ['x', 'wood_side', 0] };
    case T.BED: return { h: 0.35, top: ['t', T.BED, 0, 0], side: ['x', 'wood_side', 0] };
    case T.SHELF: return { h: 1.1, top: ['x', 'wood_top', 0], side: ['x', 'wood_side', 0], south: ['t', T.SHELF, 0, 0] };
    case T.BOOKSHELF: return { h: 1.1, top: ['x', 'wood_top', 0], side: ['x', 'wood_side', 0], south: ['t', T.BOOKSHELF, 0, 0] };
    case T.FIREPLACE: return { h: 1.0, top: ['x', 'stone_top', 0], side: ['x', 'stone_side', 0], south: ['t', T.FIREPLACE, 0, 0] };
    case T.ALTAR: return { h: 0.6, top: ['t', T.ALTAR, 0, 0], side: ['x', 'stone_side', 0] };
    case T.STAR_ALTAR: return { h: 0.45, top: ['x', 'stone_top', 0], side: ['x', 'stone_side', 0] };
    case T.WELL: return { h: 0.45, top: ['t', T.WELL, v, 0], side: ['x', 'stone_side', 0] };
    case T.FOUNTAIN: return { h: 0.35, top: ['t', T.FOUNTAIN, 0, 0], side: ['x', 'stone_side', 0] };
    case T.PILLAR: return { h: 1.7, top: ['x', 'stone_top', 0], side: ['x', 'pillar_side', 0] };
    case T.CRATE: return { h: 0.65, top: ['x', 'wood_top', 0], side: ['x', 'wood_side', 0] };
    // 第3章
    case T.SNOW_ROCK: {
      const h = 1.1 + hash2(x, y, 5) * 0.8;
      return { h, top: ['x', 'snow_top', v], side: ['x', 'snowrock_side', v] };
    }
    case T.ASH_ROCK: {
      const h = 1.0 + hash2(x, y, 5) * 0.7;
      return { h, top: ['x', 'ash_top', v], side: ['x', 'ashrock_side', v] };
    }
    case T.ICE_BLOCK: return { h: 0.85, top: ['x', 'ice_top', v], side: ['x', 'ice_side', v] };
    case T.SNOW_WALL: return { h: 1.0, top: ['x', 'snow_top', v], side: ['x', 'snow_side', v] };
    case T.ICE_WALL: return { h: 1.6, top: ['x', 'ice_top', v], side: ['x', 'ice_side', v], south: ['t', T.ICE_WALL, v, 1] };
    case T.DRAGON_GATE: return { h: 2.0, top: ['x', 'stone_top', 0], side: ['x', 'gate_side', 0], south: ['t', T.DRAGON_GATE, v === 0 ? 0 : 1, 0] };
    case T.MINE_BEAM: return { h: 1.6, top: ['x', 'wood_top', 0], side: ['x', 'beam_side', 0] };
    case T.FLAME_WALL: return { h: 1.3, top: ['x', 'flame_side', v], side: ['x', 'flame_side', v] };
    // 第4章
    case T.SANDSTONE: {
      // となりと 高さが そろう 段々の 岩山（メサ）
      const h = 1.1 + Math.round(valueNoise(x * 0.3, y * 0.3, 21) * 4) / 4 * 0.7;
      return { h, top: ['x', 'sandstone_top', v], side: ['x', 'sandstone_side', v] };
    }
    case T.ADOBE: return { h: WALL_H, top: ['x', 'wall_top_adobe', 0], side: ['x', 'adobe_side', 0], south: ['t', T.ADOBE, v, 1] };
    // 第4章 Step 2（かれた地下水路）: 切り石の かべ（洞窟の かべと おなじ 高さ）。水門・鉄の こうしは かべの 中の とびら（gate）
    case T.CANAL_WALL: return { h: 1.6, top: ['x', 'canal_wall_top', v], side: ['x', 'canal_wall_side', v], south: ['t', T.CANAL_WALL, v, 1] };
    case T.SLUICE: case T.SLUICE_OPEN: return { h: 1.6, top: ['x', 'sluice_top', v], side: ['x', 'canal_wall_side', v], south: ['t', id, 0, 0], gate: true };
    case T.GRATE: return { h: 1.6, top: ['x', 'canal_wall_top', v], side: ['x', 'canal_wall_side', v], south: ['t', id, 0, 0], gate: true };
    // 第4章 Step 3（王都サファラ）: かれた ふん水（ふつうの ふん水と おなじ 高さ。ふちの 絵は となりを 見て きめる）
    case T.DRY_FOUNTAIN: return { h: 0.35, top: ['t', T.DRY_FOUNTAIN, v, 0], side: ['x', 'stone_side', 0] };
    // 第4章 Step 4（王家のピラミッド）: フィールドの ピラミッドは だんだんの 山（まん中ほど 高い）。日時計の とびらは いちばん 下の だん
    case T.PYRAMID: return { h: PYR_H0 + pyramidLevel(x, y) * PYR_STEP, top: ['x', 'pyramid_top', v], side: ['x', 'pyramid_side', v] };
    case T.PYR_DOOR: return { h: PYR_H0, top: ['x', 'pyramid_top', v], side: ['x', 'pyramid_side', v], south: ['t', T.PYR_DOOR, 0, 0] };
    // ピラミッドの 中: 歌の ボタン（ひくい 石の 台）・金の ひつぎ・王の 台・絵文字の かべ・石の とびら・ひびの 入った かべ
    case T.BTN_SUN: case T.BTN_SAND: case T.BTN_MOON: case T.BTN_STAR:
    case T.BTN_SUN_ON: case T.BTN_SAND_ON: case T.BTN_MOON_ON: case T.BTN_STAR_ON:
      return { h: 0.5, top: ['t', id, 0, 0], side: ['x', 'pyr_stone_side', 0] };
    case T.SARCOPHAGUS: return { h: 0.45, top: ['t', T.SARCOPHAGUS, v, 0], side: ['x', 'pyr_gold_side', 0] };
    case T.PYR_ALTAR: return { h: 0.6, top: ['t', T.PYR_ALTAR, 0, 0], side: ['x', 'pyr_stone_side', 0] };
    case T.PYR_GLYPH: return { h: 1.6, top: ['x', 'cave_top', v], side: ['x', 'cave_side', v], south: ['t', T.PYR_GLYPH, v, 1] };
    case T.PYR_SLAB: return { h: 1.6, top: ['x', 'cave_top', v], side: ['t', T.PYR_SLAB, v, 1], south: ['t', T.PYR_SLAB, v, 1] };
    case T.PYR_CRACK: return { h: 1.6, top: ['x', 'cave_top', v], side: ['t', T.PYR_CRACK, v, 1], south: ['t', T.PYR_CRACK, v, 1] };
    // 第4章 Step 7: 大きな 鏡・かべ画（かべの 前の かお）・空気の ドームの かべ（あわの 向こうの 砂）・水が もどった ふん水
    default: return templeBlockSpec(id, v) || labBlockSpec(id, v) || towerBlockSpec(id, v) || kumoiBlockSpec(id, v) || earthBlockSpec(id, v) || ch6BlockSpec(id, v) || stubSpec19b(id);
  }
}

// テストで しらべる ため（かべ・き・地面の よこの え・ブロックの たかさ・地下水路の 底と 水の たかさ）
export { blockSpec, WALL_TILES, TREE_TILES, SIDE_OF, FLOOR_H, CANAL_WATER_Y, GATE_H };

// タイルの しゅるい: FLOOR / WATER / BLOCK（もの・き は FLOOR の うえに たてる）
// 番号だけで きまるので 1回 しらべたら おぼえる（足もとの 高さなどで 1コマに 300回ほど きく。一人の 時も 同じ）
const kinds = new Map();
function kindOf(id) {
  let k = kinds.get(id);
  if (k === undefined) kinds.set(id, k = findKind(id));
  return k;
}
function findKind(id) {
  if (id === T.VOID) return 0;
  if (WATER_TILES.has(id) || LIQUID_TILES[id]) return WATER;
  if (blockSpec(id, 0, 0)) return BLOCK;
  return FLOOR;
}

const texCache = new WeakMap();
const flipCache = new WeakMap();
const LINEAR = 1006; // THREE.LinearFilter
const GREATER_DEPTH = 6; // THREE.GreaterDepth: うしろに かくれた ところ だけ かく

let SKY17C = null;
export class Field3D {
  static supported() {
    try {
      const c = document.createElement('canvas');
      return !!(window.WebGL2RenderingContext && c.getContext('webgl2'));
    } catch {
      return false;
    }
  }

  constructor(field, canvas) {
    this.field = field;
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 1, 300);
    this.target = new THREE.Vector3();
    this.tmp = new THREE.Vector3();
    this.sprites = new Map();
    this.static = null;
    this.mapId = null;
    this.gateSig = '';
    this.time = 0;
    this.lost = false;
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; });
    canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.mapId = null; field.heroes.clear(); });
    this.shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.26, depthWrite: false });
    const sg = new THREE.CircleGeometry(0.3, 10);
    sg.rotateX(-Math.PI / 2);
    this.shadows = new THREE.InstancedMesh(sg, this.shadowMat, 96);
    this.shadows.count = 0;
    this.shadows.frustumCulled = false;
    this.scene.add(this.shadows);
    this.onResize = () => this.resize();
    addEventListener('resize', this.onResize);
    this.resize();
  }

  dispose() {
    removeEventListener('resize', this.onResize);
    this.disposeStatic();
    this.sky3?.dispose();
    for (const s of this.sprites.values()) s.material.dispose();
    this.sprites.clear();
    this.renderer.dispose();
  }

  // がめんの おおきさ: みじかい ほうの へんに 12〜14マス みえるように カメラの きょりを きめる
  resize() {
    const w = innerWidth, h = innerHeight;
    // 人の 絵が こまかい（res 8）とき: 画素比 2 の 画面では 1ドットが 約4画素しか なく 見えないので、3 まで 上げる。
    // 重い きかいでは 2 に もどす（hero-cache.js の watch）
    const ratio = this.field.heroes.pixelRatio(w, h);
    if (this.renderer.getPixelRatio() !== ratio) this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    const halfV = viewHalf(w, h);
    this.field.heroes.setDotPx((h / (2 * halfV)) * ratio / 16);
    this.dist = halfV / Math.tan((FOV / 2) * Math.PI / 180);
    this.camera.updateProjectionMatrix();
    this.W = w;
    this.H = h;
    this.hold = 1e9; // 大きさが かわったら すぐ かく（キャンバスが 消えるため）
    this.updateFog();
  }

  updateFog() {
    if (!this.scene.fog || !this.dist) return;
    const dark = this.dark;
    this.scene.fog.near = this.dist + (dark ? 2 : 8);
    this.scene.fog.far = this.dist + (dark ? 14 : 34);
  }

  tex(canvas) {
    if (canvas.ax !== undefined) return this.heroTex(canvas);
    let t = texCache.get(canvas);
    if (!t) {
      t = new THREE.CanvasTexture(canvas);
      t.magFilter = THREE.NearestFilter;
      // こまかい え（res 4 の 人・モンスター）は ちいさく うつる とき ドットが ぬけて ちらつかないように ミップマップ
      const fine = (canvas.res || 1) >= 3 && (canvas.res || 1) < 8;
      t.minFilter = fine ? THREE.LinearMipmapLinearFilter : THREE.NearestFilter;
      t.generateMipmaps = fine;
      if (canvas.res >= 8) t.magFilter = t.minFilter = LINEAR; // 人を のせた 乗り物・竜（res 8。heroTex と おなじ）
      t.colorSpace = THREE.SRGBColorSpace;
      texCache.set(canvas, t);
      canvas.dropTex = () => { texCache.delete(canvas); t.dispose(); }; // おぼえがき（render/rider.js）が すてる とき
    }
    return t;
  }

  // 人の なめらかな コマ（hero-cache.js）: 画素の ならびから じかに テクスチャへ。送ったら もとは すてる。
  // すてる のは hero-cache.js（HeroFrame.dispose）
  heroTex(f) {
    if (f.tex) return f.tex;
    const t = new THREE.CanvasTexture({ data: f.rgba, width: f.width, height: f.height });
    t.isDataTexture = true; // キャンバスでは なく 画素の ならび（vendor の three には DataTexture を 入れて いない）
    t.flipY = true;
    t.colorSpace = THREE.SRGBColorSpace;
    // res 8 は 画面で 0.5〜0.8ばいに ちぢむ: となりの ドットと まぜる（ミップマップは 半分の 絵が まざって ぼける）
    t.magFilter = f.res >= 8 ? LINEAR : THREE.NearestFilter;
    t.minFilter = LINEAR;
    t.generateMipmaps = false;
    t.onUpdate = () => { t.onUpdate = null; t.image = { data: null, width: f.width, height: f.height }; f.rgba = null; };
    t.needsUpdate = true;
    f.tex = t;
    return t;
  }

  // ───────────── マップを つくる ─────────────
  disposeStatic() {
    if (!this.static) return;
    this.scene.remove(this.static.group);
    this.static.group.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
    });
    for (const m of this.static.materials) {
      m.map?.dispose?.();
      m.dispose();
    }
    for (const t of this.static.waterFrames || []) t.dispose();
    for (const t of this.static.liquidFrames || []) t.dispose();
    this.room?.dispose();
    this.room = null;
    this.static = null;
    this.storm = null;
  }

  build(map) {
    const t0 = performance.now();
    this.disposeStatic();
    const f = this.field;
    // 時間で かわる とびら（第5章 Step 8 の 炎の 柱 '@fireA'・'@fireB'）は、ゆかを「止まっている」すがたで つくり、
    // 炎は べつの たてた もの（timedProps）に して、まいフレーム 見える・見えないを きりかえる（つくりなおさない）
    const gate = (fl) => (TIMED_FLAGS.has(fl) ? false : f.gateFlag(fl));
    const { w, h } = map;
    const dungeon = map.kind === 'dungeon';
    this.dark = !!map.dark;
    const c15 = prepareMap(map).under ? map._render : null; // 第150回: 第5部の 地面（立って いる 物の 下は まわりの 地面。物は Scene3D）
    const idRaw = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? -1 : (map.gates.length ? effectiveTile(map, x, y, gate) : map.tiles[y * w + x]));
    const idAt = c15 ? (x, y) => { const id = idRaw(x, y); return C15A_STAND.has(id) ? c15.under[y * w + x] : id; } : idRaw;
    const specs = new Map();
    const rawSpec = (x, y) => canalSpec(wellRim(blockSpec(idAt(x, y), x, y), x, y), x, y);
    // 第78回: 階段の 手前（南）の 高い かべは ひくく（水門などの とびらの かべは そのまま）
    let cuts = null; // はじめて つかう ときに（canalSpec・wellRim は この 下で きまる）
    const cutsOf = () => cuts || (cuts = stairCuts(w, h, idAt, (x, y) => {
      const id = idAt(x, y);
      if (id === -1 || kindOf(id) !== BLOCK) return null;
      const s = rawSpec(x, y);
      return s && !s.gate ? s.h : null;
    }));
    const shellTop = (s, x, y) => { if (c15 && s && C16A_WALLS.has(idAt(x, y))) { const id = idAt(x, y), v = c15.variant[y * w + x], sd = ['t', id, v, 18]; return { ...s, top: ['t', id, v, 128 | c15.mask[y * w + x]], side: sd, south: sd }; } if (c15 && s && (C15D_WALLS.has(idAt(x, y)) || C15C_WALLS.has(idAt(x, y)))) return { ...s, top: ['t', idAt(x, y), c15.variant[y * w + x], 128 | c15.mask[y * w + x]] }; if (!c15 || !s || idAt(x, y) !== T.C15A_SWALL) return s; const v = c15.variant[y * w + x], sd = ['t', T.C15A_SWALL, v & 3, 18]; return { ...s, top: ['t', T.C15A_SWALL, v, 128 | c15.mask[y * w + x]], side: sd, south: sd }; }; // 貝の かべの 上の 面は 場所の もよう
    const spec = (x, y) => {
      const k = y * w + x;
      if (!specs.has(k)) {
        const s = shellTop(rawSpec(x, y), x, y), cuts = cutsOf();
        specs.set(k, s && cuts.has(k) ? { ...s, h: Math.min(s.h, cuts.get(k)) } : s);
      }
      return specs.get(k);
    };
    // 第4章 Step 2: 地下水路の かべの たいまつは 切り石の かべ。水路の 上の かべの まえの かおは 水路の 底まで つづく
    const canalSpec = (s, x, y) => {
      if (!s) return s;
      const id = idAt(x, y);
      if (id === T.TORCH && canalMask(id, idAt, x, y) === CANAL_CTX) {
        const v = s.top[2];
        return { ...s, top: ['x', 'canal_wall_top', v], side: ['x', 'canal_wall_side', v], south: ['t', T.TORCH, v, CANAL_CTX | 1] };
      }
      if (id === T.CANAL_WALL && TROUGH.has(idAt(x, y + 1))) return { ...s, south: ['t', T.CANAL_WALL, s.south[2], 3] };
      // 外（フィールドの 水路の 入り口）の かべは うえに 日が あたり、すそに 砂
      if (!dungeon && (id === T.CANAL_WALL || id === T.GRATE)) {
        const top = ['x', 'canal_wall_top_sun', s.top[2]];
        return id === T.CANAL_WALL ? { ...s, top, south: ['t', T.CANAL_WALL, s.south[2], 1 | CANAL_SUN] } : { ...s, top };
      }
      // 地下水路の 柱は みぞの ある 砂岩の 柱（王家のピラミッドの 柱も おなじ 砂岩の 柱）
      if (id === T.PILLAR && (map.pyramid || canalMask(id, idAt, x, y) === CANAL_CTX)) return { ...s, top: ['x', 'canal_pillar_top', 0], side: ['x', 'canal_pillar_side', 0] };
      return s;
    };
    // 第4章: 古井戸の あなを かこむ 日干しれんがは ひくい ふち（あなが 見える ように。やねの ある 家の かべは そのまま）。
    // 砂ばくの 村の 井戸は 砂の 上
    const wellRim = (s, x, y) => {
      if (!s) return s;
      const id = idAt(x, y);
      if (id === T.WELL && onDesert(idAt, x, y)) return { ...s, top: ['t', T.WELL, s.top[2], 2] };
      // 王都サファラ（Step 3）: かれた ふん水の ふち・日干しれんがの かべの 中の カギの とびら（かべと おなじ 高さ。たてものの かべと いっしょに ひくく なる）
      if (id === T.DRY_FOUNTAIN || id === T.FULL_FOUNTAIN) return { ...s, top: ['t', id, s.top[2], ch4Mask(id, idAt, x, y)] };
      if (id === T.LOCKED_DOOR && [idAt(x - 1, y), idAt(x + 1, y), idAt(x, y - 1), idAt(x, y + 1)].includes(T.ADOBE)) {
        return { ...s, h: WALL_H, top: ['x', 'wall_top_adobe', 0], side: ['x', 'adobe_side', 0], wall: true };
      }
      if (id !== T.ADOBE || (map.roofs || []).some((r) => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h)) return s;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (idAt(x + dx, y + dy) === T.WELL_HOLE) return { ...s, h: WELL_RIM_H };
      return s;
    };
    // タイルの いちばん うえの たかさ
    const topH = (x, y) => {
      const id = idAt(x, y);
      if (id === -1 || id === T.VOID) return null;
      const k = kindOf(id);
      if (id === T.CANAL_WATER) return CANAL_WATER_Y;
      if (k === WATER || id === T.WHIRLPOOL) return LIQUID_TILES[id]?.y ?? WATER_Y;
      if (k === BLOCK) return spec(x, y).h;
      return FLOOR_H[id] ?? 0;
    };
    this.topH = topH;

    const atlas = new Atlas(c15 ? 1024 : 512), anim = c15 && new AnimFloor();
    const uvOf = (key) => {
      const [kind, a, b, c] = key;
      const name = kind === 't' ? `t:${a}:${b}:${c}` : `x:${a}:${b}`;
      const art = () => (kind === 't' ? tileArt(a, b, c) : extraCanvas(a, b));
      // 宝の洞窟は しゅるいで 色を かえる
      if (map.theme) return atlas.uv(name, () => themedCanvas(art(), map.theme, kind === 't' ? partOfTile(a, c, map.theme) : partOfExtra(a)));
      return atlas.uv(name, art);
    };

    // たてもの（やねの した）: かべは べつの メッシュ（なかに はいったら ひくく する）
    const roofs = (map.roofs || []).map((r) => ({ r, geo: newGeo() }));
    const roofOf = (x, y) => roofs.find(({ r }) => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h);

    // ゆかの え（もの・き の したは まわりの ゆかに あわせる）
    const floorKey = (x, y, id) => {
      switch (id) {
        case T.BRIDGE_H: return ['x', 'plank_h', 0];
        case T.BRIDGE_V: case T.PIER: return ['x', 'plank_v', 0];
        case T.CAVE_BRIDGE: return ['x', 'cave_plank', 0];
        case T.CAVE_ENTRANCE: return ['x', 'dark_hole', 0];
        // 第4章 Step 4: ピラミッドの 入り口（外は くらい あな、中は 外の 光）・オベリスクの 影・流れる 砂（となりを 見て ふちを かく）
        case T.PYR_GATE: return dungeon ? ['t', id, 0, 0] : ['x', 'dark_hole', 0];
        case T.SUN_SHADOW: case T.FLOW_N: case T.FLOW_E: case T.FLOW_S: case T.FLOW_W:
          return ['t', id, Math.floor(hash2(x, y, 17) * 4), Math.max(0, ch4Mask(id, idAt, x, y, map))];
        // 地下水路: 水路の 底は ばしょと 流れの むき（2D と おなじ）、通路は 水路の ふちの 石
        case T.CANAL_BED: return ['t', id, canalVariant(id, idAt, x, y, 0), 0];
        case T.CANAL_FLOOR: return ['t', id, Math.floor(hash2(x, y, 17) * 4), Math.max(0, canalMask(id, idAt, x, y))];
        case T.DOOR: {
          const inner = idAt(x, y - 1);
          return ['t', inner === T.FLOOR_STONE || inner === T.CARPET ? T.FLOOR_STONE : T.FLOOR_WOOD, 0, 0];
        }
        default:
          break;
      }
      if (c15 && isC15a(id)) return ['t', id, c15.variant[y * w + x], c15.mask[y * w + x]];
      if (PROP_TILES.has(id) || TREE_TILES.has(id)) return groundKey(x, y);
      // 地下水路の まわりの かいだん・がれき・ボスの ゆかは 水路の え（mask の CANAL_CTX）
      const cm = canalMask(id, idAt, x, y);
      return ['t', id, placeVariant(id, x, y, Math.floor(hash2(x, y, 17) * 4)), cm === CANAL_CTX ? cm : 0];
    };
    // まわりで いちばん 多い ゆかの え（もの・き・立体の 階段の した）
    const groundKey = (x, y) => {
      const cnt = new Map();
      for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
        // 砂丘・砂嵐の となりは 砂ばくの 地面（第4章）
        const n0 = idAt(x + dx, y + dy), n = n0 === T.DUNE || n0 === T.SANDSTORM ? T.DESERT : n0;
        if (n === -1 || kindOf(n) !== FLOOR || PROP_TILES.has(n) || TREE_TILES.has(n) || n === T.DOOR || TROUGH.has(n) || n === T.STAIRS_UP || n === T.STAIRS_DOWN || TM_STAIR_TILES.has(n)) continue;
        cnt.set(n, (cnt.get(n) || 0) + 1);
      }
      let best = dungeon ? T.CAVE_FLOOR : map.ground || T.GRASS, bn = 0;
      for (const [n, c] of cnt) if (c > bn) { bn = c; best = n; }
      return ['t', best, placeVariant(best, x, y, Math.floor(hash2(x, y, 17) * 4)), 0];
    };

    // チャンク（16×16）ごとに まとめる
    const CH = 16;
    const cw = Math.ceil(w / CH), chh = Math.ceil(h / CH);
    const chunks = [];
    for (let i = 0; i < cw * chh; i++) chunks.push(newGeo());
    const props = newGeo(), tall = this.tall = []; // tall … せの 高い え（豆の木）: うしろの 人も シルエットで 見せる
    const water = newGeo();
    const liquids = {};
    const trees = [], pines = [], snowPines = [], palms = [];
    const dunes = [], storm = [];
    const canal = [], dams = [];
    const climbs = []; // 第78回: のぼる くさり（太い 絵・かくれた 所は うすく 見せる）
    const whirl = []; // 砂クジラの ねどこの 砂の うず（第4章 Step 6。あとで まとめて 1まいの え）
    const wmirror = []; // 水鏡の 広間の 水鏡（第4章 Step 7。あとで まとめて 1まいの え）
    const isBlockAt = (x, y) => {
      const id = idAt(x, y);
      return id !== -1 && kindOf(id) === BLOCK && spec(x, y).h > 0.55;
    };
    // 南・東・西の となりが 地下水路の 中（底・水・せき）
    const troughNear = (x, y) => TROUGH.has(idAt(x, y + 1)) || TROUGH.has(idAt(x + 1, y)) || TROUGH.has(idAt(x - 1, y));

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const id = idAt(x, y);
        if (id === T.VOID || (map.drift && HIDDEN15.has(id)) || id === T.C15B_BELOW) continue;
        const kind = kindOf(id);
        const g = chunks[Math.floor(y / CH) * cw + Math.floor(x / CH)];
        const hh = topH(x, y);
        if (c15 && C15A_MOVE.has(id)) { anim.add(x, y, id, c15.variant[y * w + x], c15.mask[y * w + x]); continue; } // 海・川・水たまり
        if (id === T.WHIRLPOOL) {
          // 嵐の うず（水の たかさに うずの え を はる）
          const wy = WATER_Y + 0.01;
          quad(g, [x, wy, y], [x, wy, y + 1], [x + 1, wy, y + 1], [x + 1, wy, y], uvOf(['t', T.WHIRLPOOL, Math.floor(hash2(x, y, 17) * 4), 0]), 1);
          continue;
        }
        if (id === T.CANAL_WATER) { canal.push([x, y]); continue; } // 地下水路の 水（あとで まとめて）
        if (id === T.SAND_WHIRL) { whirl.push([x, y]); continue; } // 砂の うず（あとで まとめて）
        if (id === T.WATER_MIRROR && map.waterMirror) { wmirror.push([x, y]); continue; } // 水鏡（あとで まとめて）
        if (kind === WATER && LIQUID_TILES[id]) {
          // ようがん・温泉
          const L = LIQUID_TILES[id];
          const lg = liquids[id] || (liquids[id] = newGeo());
          quad(lg, [x, L.y, y], [x, L.y, y + 1], [x + 1, L.y, y + 1], [x + 1, L.y, y], { u0: x, u1: x + 1, v0: -y - 1, v1: -y }, 1);
          continue;
        }
        if (kind === WATER) {
          const deep = id === T.DEEP ? 0.72 : id === T.CAVE_WATER ? 0.9 : 1;
          quad(water, [x, WATER_Y, y], [x, WATER_Y, y + 1], [x + 1, WATER_Y, y + 1], [x + 1, WATER_Y, y], { u0: x, u1: x + 1, v0: -y - 1, v1: -y }, deep);
          continue;
        }
        if (kind === FLOOR) {
          // 砂丘は あとで まとめて（なめらかな 山）。砂嵐の かべも（うごく え）
          if (id === T.DUNE) { dunes.push([x, y]); continue; }
          if (id === T.SANDSTORM) { storm.push([x, y]); continue; }
          if (id === T.DAM) { dams.push([x, y]); continue; } // がれきの せき（あとで まとめて 山に）
          // かどの かげ（かべの ちかくは すこし くらい。水路の 底は 岸の ちかくも くらい）
          const sunk = TROUGH.has(id);
          const ao = (cx, cy) => {
            const n = [[cx - 1, cy - 1], [cx, cy - 1], [cx - 1, cy], [cx, cy]];
            if (n.some(([a, b]) => isBlockAt(a, b))) return 0.8;
            if (sunk && n.some(([a, b]) => !TROUGH.has(idAt(a, b)) && (topH(a, b) ?? hh) > hh + 0.2)) return 0.74;
            return 1;
          };
          const stairs = id === T.STAIRS_UP || id === T.STAIRS_DOWN;
          // 第142回 T: 宝の地図の 階段（金色・青い 灰色。クリア済みは おくの かどに 小さい 旗）
          const tmx = tmStairTex(id);
          // 第78回: 階段は 立体（上りは 段が 上がる・下りは 床に 穴と 下りる 段）。下の ゆかは まわりの ゆか
          if (tmx) {
            addStairs(g, x, y, hh, id, idAt, uvOf(groundKey(x, y)), uvOf(['x', `${tmx}_top`, 0]), uvOf(['x', `${tmx}_side`, 0]), uvOf(['x', `${tmx}_side`, 0]), holeDepth(map, hh, dungeon), uvOf(['x', `${tmx}_step`, 0]));
            if (id === T.TM_STAIRS_DONE) this.addProp(props, tmFlagCanvas(), x + 1.04, y + 0.12, id);
          } else if (stairs) addStairs(g, x, y, hh, id, idAt, uvOf(groundKey(x, y)), uvOf(['x', 'stone_top', 0]), uvOf(['x', 'stone_side', 0]), uvOf(['x', dungeon ? 'cave_side' : 'stone_side', 0]), holeDepth(map, hh, dungeon));
          else quad(g, [x, hh, y], [x, hh, y + 1], [x + 1, hh, y + 1], [x + 1, hh, y], uvOf(floorKey(x, y, id)), [ao(x, y), ao(x, y + 1), ao(x + 1, y + 1), ao(x + 1, y)]);
          // よこの め（水路の となりは 水路の 岸の 石）
          const sideName = SIDE_OF[id] || (troughNear(x, y) ? 'canal_side' : dungeon ? 'cave_side' : 'shore_side');
          sides(g, x, y, hh, (dx, dy) => topH(x + dx, y + dy), () => uvOf(C14B_SIDES.has(id) || C14C_SIDES.has(id) || C14D_SIDES.has(id) ? ['t', id, 0, 2] : ['x', sideName, sideName === 'canal_side' ? (x * 3 + y) & 3 : 0]));
          if (id === T.C8C_CHAIN) climbs.push([x, y]);
          else if (PROP_TILES.has(id) && !roomHides(map, id)) {
            const c = propCanvas(id);
            if (c) { this.addProp(props, map.theme ? themedCanvas(c, map.theme, partOfProp(id, map.theme)) : c, x + 0.5, y + 0.78, id); if (c.height > PROP_ROW) tall.push([x + 0.5, y + 0.78, c.width / 32, c.height / 16]); }
          } else if (id === T.TREE) trees.push([x, y]);
          else if (id === T.PINE) pines.push([x, y]);
          else if (id === T.SNOW_PINE) snowPines.push([x, y]);
          else if (id === T.PALM) palms.push([x, y]);
          // 地下水路の 入り口（こうしが ひらいた あと）: かいだんの 上に 切り石の まぐさ
          if (id === T.STAIRS_DOWN && idAt(x - 1, y) === T.CANAL_WALL && idAt(x + 1, y) === T.CANAL_WALL) {
            const lu = uvOf(['x', 'canal_wall_side', 0]);
            box(g, x, y, GATE_H, 1.6, uvOf(['x', dungeon ? 'canal_wall_top' : 'canal_wall_top_sun', 0]), lu, lu, () => GATE_H);
          }
          // ピラミッドの 入り口（日時計の とびらが 開いた あと）: 入り口の 上に 石の まぐさ
          if (id === T.PYR_GATE && !dungeon) {
            const lu = uvOf(['x', 'pyramid_side', 0]);
            box(g, x, y, 1.0, PYR_H0, uvOf(['x', 'pyramid_top', 0]), lu, lu, () => 1.0);
          }
          // 第5章: しずみゆく島の 古い 神殿の 入口（フィールド）: 入口の 上に 石の まぐさ
          if (id === T.RUIN_DOOR && !dungeon) {
            const lu = uvOf(['t', T.RUIN_WALL, 0, 1]);
            box(g, x, y, 1.0, 1.6, uvOf(['t', T.RUIN_WALL, 0, 0]), lu, lu, () => 1.0);
          }
          // もんの うえの かべ（たてものの いりぐち）
          if (id === T.DOOR) {
            const rr = roofOf(x, y);
            const tgt = rr ? rr.geo : g;
            const stone = idAt(x - 1, y) === T.WALL_STONE || idAt(x + 1, y) === T.WALL_STONE;
            const lu = uvOf(['x', stone ? 'lintel_stone' : 'lintel', 0]);
            box(tgt, x, y, 0.95, WALL_H, lu, lu, lu, () => 0.95);
          }
          continue;
        }
        // BLOCK
        const s = spec(x, y);
        const rr = WALL_TILES.has(id) || s.wall ? roofOf(x, y) : null;
        const tgt = rr ? rr.geo : g;
        const top = uvOf(s.top), side = uvOf(s.side), south = s.south ? uvOf(s.south) : side;
        const hAt = (dx, dy) => topH(x + dx, y + dy);
        if (s.gate) {
          // 水門・鉄の こうし: ひくい がわの 下に とびら、上は 石の かべ
          gateBox(tgt, x, y, s.h, top, side, south, hAt);
          // 開いた 水門: 引き上げた 板が かべの 上に つきでる（かべの ならぶ むきに）
          if (id === T.SLUICE_OPEN) {
            const ns = (topH(x, y - 1) ?? 0) >= s.h - 0.01 || (topH(x, y + 1) ?? 0) >= s.h - 0.01;
            const board = uvOf(['x', 'sluice_board', 0]);
            if (ns) thinBox(tgt, x + 0.42, x + 0.58, y + 0.08, y + 0.92, s.h, s.h + 0.62, board, board);
            else thinBox(tgt, x + 0.08, x + 0.92, y + 0.42, y + 0.58, s.h, s.h + 0.62, board, board);
          }
        } else if (troughNear(x, y)) {
          // 水路の となりの かべ: 通路の たかさ（0）までは いつもの かべ、その 下は 水路の 岸の 石
          box(tgt, x, y, 0, s.h, top, side, south, (dx, dy) => (TROUGH.has(idAt(x + dx, y + dy)) ? 0 : hAt(dx, dy)));
          sides(tgt, x, y, 0, hAt, () => uvOf(['x', 'canal_side', (x * 3 + y) & 3]));
        } else box(tgt, x, y, 0, s.h, top, side, south, hAt);
      }
    }

    // 地下水路の 水（第4章 Step 2）: 流れの むきに え を まわす・水の ない 底との さかいに 水の よこの め・岸の ちかくは くらい
    const canalGeo = canal.length ? addCanalWater(canal, idAt, topH) : null;
    // がれきの せき: 水路の 底から もり上がる でこぼこの 山（上に 石と くずれた 切り石）
    const dam = dams.length ? addDams(dams, idAt, uvOf) : null;

    // 砂丘（第4章）: 2D と おなじ かたち（duneShape）を 高さに した なめらかな 山
    const duneGeos = dunes.length ? addDunes(dunes, idAt, w, h, (x, y) => chunks[Math.floor(y / CH) * cw + Math.floor(x / CH)], uvOf, topH) : [];

    // ───── メッシュに する ─────
    const group = new THREE.Group();
    const materials = [];
    const atlasTex = this.tex(atlas.canvas);
    const worldMat = new THREE.MeshBasicMaterial({ map: atlasTex, vertexColors: true });
    materials.push(worldMat);
    for (const g of chunks) if (g.pos.length) group.add(new THREE.Mesh(toGeometry(g), worldMat));
    for (const g of duneGeos) group.add(new THREE.Mesh(toGeometry(g), worldMat));
    if (dam) {
      group.add(new THREE.Mesh(toGeometry(dam.geo), worldMat));
      const rm = new THREE.MeshBasicMaterial({ map: this.tex(rubbleCanvas()), vertexColors: true });
      materials.push(rm);
      const rocks = dam.rocks.filter((r) => !r[7]), blocks = dam.rocks.filter((r) => r[7]);
      if (rocks.length) group.add(placed(rockGeometry(), rm, rocks));
      if (blocks.length) group.add(placed(blockGeometry(), rm, blocks));
    }
    // たてもの
    this.buildings = [];
    for (const { r, geo } of roofs) {
      const walls = new THREE.Mesh(toGeometry(geo), worldMat);
      group.add(walls);
      const roofMesh = this.makeRoof(r, materials);
      group.add(roofMesh);
      this.buildings.push({ r, walls, roof: roofMesh });
    }
    // 時間で ふき上がる 炎の 柱（第5章 Step 8。flag ごとに 1つの メッシュ）
    const timedGeos = new Map();
    for (const g of map.gates) {
      const fl = g.levels?.[0]?.[0];
      if (!TIMED_FLAGS.has(fl)) continue;
      const c = propCanvas(g.levels[0][1]);
      if (!c) continue;
      if (!timedGeos.has(fl)) timedGeos.set(fl, { geo: newGeo(), cue: newGeo(), back: newGeo(), backCue: newGeo(), tr: TRAPS[g.levels[0][1]] });
      const tg = timedGeos.get(fl), h = (FLOOR_H[g.closed] || 0) + 0.03;
      // 手前が かべの 通路: かべに かくれた わなと 合図も すけて 見える（back）
      for (const [pg, qg] of isBlocked(map, g.x, g.y + 1, gate) ? [[tg.geo, tg.cue], [tg.back, tg.backCue]] : [[tg.geo, tg.cue]]) {
        this.addProp(pg, map.theme ? themedCanvas(c, map.theme, partOfProp(g.levels[0][1], map.theme)) : c, g.x + 0.5, g.y + 0.78, g.levels[0][1]);
        quad(qg, [g.x, h, g.y], [g.x, h, g.y + 1], [g.x + 1, h, g.y + 1], [g.x + 1, h, g.y], { u0: 0, u1: 1, v0: 0, v1: 1 }, 1); // 出る 前の 合図（ゆか）
      }
    }
    this.timedProps = [];
    // もの（たてた え）
    if (props.pos.length || timedGeos.size) {
      const pm = new THREE.MeshBasicMaterial({ map: this.tex(this.propAtlas.canvas), alphaTest: 0.5, side: THREE.DoubleSide });
      materials.push(pm);
      if (props.pos.length) group.add(new THREE.Mesh(toGeometry(props), pm));
      for (const [fl, tg] of timedGeos) {
        const mesh = new THREE.Mesh(toGeometry(tg.geo), pm);
        mesh.visible = f.gateFlag(fl);
        group.add(mesh);
        const frames = Array.from({ length: CUE_FRAMES }, (_, i) => this.tex(cueCanvas(tg.tr?.kind || 'fire', i)));
        const cm = new THREE.MeshBasicMaterial({ map: frames[0], transparent: true, depthWrite: false });
        materials.push(cm);
        const cue = new THREE.Mesh(toGeometry(tg.cue), cm);
        cue.visible = false;
        group.add(cue);
        const tp = { mesh, flag: fl, cue, frames, tr: tg.tr };
        this.timedProps.push(tp);
        if (!tg.back.pos.length) continue;
        const ghost = { transparent: true, depthWrite: false, depthFunc: GREATER_DEPTH, side: THREE.DoubleSide, fog: false };
        const bm = new THREE.MeshBasicMaterial({ map: pm.map, alphaTest: 0.5, opacity: 0.6, ...ghost }), bc = new THREE.MeshBasicMaterial({ map: frames[0], ...ghost });
        materials.push(bm, bc);
        tp.back = new THREE.Mesh(toGeometry(tg.back), bm);
        tp.backCue = new THREE.Mesh(toGeometry(tg.backCue), bc);
        for (const o of [tp.back, tp.backCue]) { o.visible = false; o.renderOrder = 9; group.add(o); }
      }
    }
    this.propAtlas = null;
    // 第78回: のぼる くさり（太い 絵。木の 葉などに かくれた 所も うすく 見える）
    if (climbs.length) {
      const cc = chainCanvas3d();
      const ct = new THREE.CanvasTexture(cc);
      ct.magFilter = THREE.NearestFilter;
      ct.minFilter = THREE.NearestFilter;
      ct.generateMipmaps = false;
      ct.colorSpace = THREE.SRGBColorSpace;
      // かげの え（かくれた 所に うすく。じぶんの シルエットと おなじ しくみ）
      const gt = new THREE.CanvasTexture(whiteCopy(cc, CHAIN_GHOST));
      gt.magFilter = THREE.NearestFilter;
      gt.minFilter = THREE.NearestFilter;
      gt.generateMipmaps = false;
      gt.colorSpace = THREE.SRGBColorSpace;
      const cg = newGeo();
      // 空から まっすぐ たれる（たてた え と ちがって うしろへ かたむけない。うしろの 木に ささらない）
      const wd = cc.width / 16, ht = (cc.height / 16) * CHAIN_STRETCH / COS;
      for (const [x, y] of climbs) {
        const b = new THREE.Vector3(x + 0.5, 0, y + 0.6);
        const p = (dx, up) => [b.x + dx, b.y + up, b.z];
        quad(cg, p(-wd / 2, ht), p(-wd / 2, 0), p(wd / 2, 0), p(wd / 2, ht), { u0: 0, u1: 1, v0: 0, v1: 1 }, 1);
      }
      const geo = toGeometry(cg);
      const cm = new THREE.MeshBasicMaterial({ map: ct, alphaTest: 0.5, side: THREE.DoubleSide });
      const gm = new THREE.MeshBasicMaterial({ map: gt, alphaTest: 0.5, transparent: true, opacity: 0.6, depthWrite: false, depthFunc: GREATER_DEPTH, side: THREE.DoubleSide, fog: false });
      materials.push(cm, gm);
      group.add(new THREE.Mesh(geo, cm));
      const ghost = new THREE.Mesh(geo.clone(), gm);
      ghost.renderOrder = 10;
      group.add(ghost);
    }
    // き
    if (trees.length || pines.length) {
      const tt = makeCanvas(48, 16);
      const tc = ctxOf(tt);
      tc.drawImage(leafCanvas('tree'), 0, 0);
      tc.drawImage(leafCanvas('pine'), 16, 0);
      tc.drawImage(leafCanvas('trunk'), 32, 0);
      const tm = new THREE.MeshBasicMaterial({ map: this.tex(tt), vertexColors: true });
      materials.push(tm);
      if (trees.length) group.add(instanced(treeGeometry(), tm, trees, 0.55));
      if (pines.length) group.add(instanced(pineGeometry(), tm, pines, 0.6));
    }
    // 雪の つもった もみの木（第3章）
    if (snowPines.length) {
      const st = makeCanvas(48, 16);
      const sc = ctxOf(st);
      sc.drawImage(leafCanvas('snowpine'), 0, 0);
      sc.drawImage(leafCanvas('snowpine'), 16, 0);
      sc.drawImage(leafCanvas('trunk'), 32, 0);
      const sm = new THREE.MeshBasicMaterial({ map: this.tex(st), vertexColors: true });
      materials.push(sm);
      group.add(instanced(pineGeometry(), sm, snowPines, 0.6));
    }
    // ヤシの木（第4章。葉は すきまの ある え）
    if (palms.length) {
      const pt = makeCanvas(48, 16);
      const pc = ctxOf(pt);
      pc.drawImage(leafCanvas('palm'), 0, 0);
      pc.drawImage(leafCanvas('coconut'), 16, 0);
      pc.drawImage(leafCanvas('palmtrunk'), 32, 0);
      const pm = new THREE.MeshBasicMaterial({ map: this.tex(pt), vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide });
      materials.push(pm);
      group.add(instanced(palmGeometry(), pm, palms, 0.5));
    }
    // ようがん・温泉（うごく え）
    this.liquids = [];
    const liquidFrames = [];
    for (const [id, lg] of Object.entries(liquids)) {
      const L = LIQUID_TILES[id];
      const fr = [];
      for (let i = 0; i < (L.frames || 3); i++) {
        const t = new THREE.CanvasTexture(tileCanvas(Number(id), 0, i, 0));
        t.magFilter = THREE.NearestFilter;
        t.minFilter = THREE.NearestFilter;
        t.generateMipmaps = false;
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.colorSpace = THREE.SRGBColorSpace;
        fr.push(t);
        liquidFrames.push(t);
      }
      const lm = new THREE.MeshBasicMaterial({ map: fr[0], vertexColors: true });
      materials.push(lm);
      group.add(new THREE.Mesh(toGeometry(lg), lm));
      this.liquids.push({ mat: lm, frames: fr, speed: L.speed });
    }
    // 砂クジラの ねどこの 砂の うず（第4章 Step 6）: ねどこ ぜんたい（5×5マス）で 1まいの うずの え。8コマで まわる
    if (whirl.length && map.whirl) {
      const n = 5, x0 = map.whirl.x - 2, y0 = map.whirl.y - 2;
      const wy = LIQUID_TILES[T.SAND_WHIRL].y;
      const wg = newGeo();
      for (const [x, y] of whirl) quad(wg, [x, wy, y], [x, wy, y + 1], [x + 1, wy, y + 1], [x + 1, wy, y], { u0: (x - x0) / n, u1: (x + 1 - x0) / n, v0: -(y + 1 - y0) / n, v1: -(y - y0) / n }, 1);
      const wf = [];
      for (let i = 0; i < 8; i++) {
        const t = new THREE.CanvasTexture(whirlCanvas(i, n));
        t.magFilter = THREE.NearestFilter;
        t.minFilter = THREE.NearestFilter;
        t.generateMipmaps = false;
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.colorSpace = THREE.SRGBColorSpace;
        wf.push(t);
        liquidFrames.push(t);
      }
      const wm = new THREE.MeshBasicMaterial({ map: wf[0], vertexColors: true });
      materials.push(wm);
      group.add(new THREE.Mesh(toGeometry(wg), wm));
      this.liquids.push({ mat: wm, frames: wf, speed: 130 });
    }
    // 水鏡（第4章 Step 7）: 広間の 水鏡 ぜんたい（12×5マス）で 1まいの え（遠い 空に うかぶ 島）。4コマで さざなみ
    if (wmirror.length) {
      const { x: x0, y: y0 } = map.waterMirror;
      const wy = LIQUID_TILES[T.WATER_MIRROR].y;
      const mg = newGeo();
      for (const [x, y] of wmirror) quad(mg, [x, wy, y], [x, wy, y + 1], [x + 1, wy, y + 1], [x + 1, wy, y], { u0: (x - x0) / MIRROR_W, u1: (x + 1 - x0) / MIRROR_W, v0: -(y + 1 - y0) / MIRROR_H, v1: -(y - y0) / MIRROR_H }, 1);
      const mf = [];
      for (let i = 0; i < WATER_MIRROR_FRAMES; i++) {
        const t = new THREE.CanvasTexture(waterMirrorCanvas(i));
        t.magFilter = THREE.NearestFilter;
        t.minFilter = THREE.NearestFilter;
        t.generateMipmaps = false;
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.colorSpace = THREE.SRGBColorSpace;
        mf.push(t);
        liquidFrames.push(t);
      }
      const mm = new THREE.MeshBasicMaterial({ map: mf[0], vertexColors: true });
      materials.push(mm);
      group.add(new THREE.Mesh(toGeometry(mg), mm));
      this.liquids.push({ mat: mm, frames: mf, speed: 380 });
    }
    // 砂嵐の かべ（第4章）: こい 砂の 地面（うごく え）・もこもこ うごく 砂けむりの かたまり（カメラに むけて たてる）・
    // その 上を 東へ ながれる うすい 砂の まく。とおれない ことが ひとめで わかる
    this.storm = null;
    if (storm.length) {
      const S = 0.25; // 64ドット = 4マス
      const tex = (c, wrap) => {
        const t = new THREE.CanvasTexture(c);
        t.magFilter = THREE.NearestFilter;
        t.minFilter = THREE.NearestFilter;
        t.generateMipmaps = false;
        if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.colorSpace = THREE.SRGBColorSpace;
        liquidFrames.push(t);
        return t;
      };
      // 地面
      const fg = newGeo();
      for (const [x, y] of storm) quad(fg, [x, 0, y], [x, 0, y + 1], [x + 1, 0, y + 1], [x + 1, 0, y], { u0: x * S, u1: (x + 1) * S, v0: -(y + 1) * S, v1: -y * S }, 0.9);
      // 16コマ（はじめは 1コマだけ。のこりは うごかす ときに 1まいずつ つくる → 入った ときに 止まらない）
      const sf = new Array(16).fill(null);
      sf[0] = tex(stormCanvas(0), true);
      const sm = new THREE.MeshBasicMaterial({ map: sf[0], vertexColors: true });
      materials.push(sm);
      group.add(new THREE.Mesh(toGeometry(fg), sm));
      // 砂けむりの かたまり（1マスに 2つ。北の れつから じゅんに）
      const pg = newGeo();
      const cells = storm.slice().sort((a, b) => a[1] - b[1] || a[0] - b[0]);
      for (const [x, y] of cells) {
        for (let k = 0; k < 2; k++) {
          const r1 = hash2(x, y, 41 + k), r2 = hash2(x, y, 53 + k), r3 = hash2(x, y, 67 + k);
          const size = 1.45 + r1 * 0.7;
          const b = new THREE.Vector3(x + 0.5 + (r2 - 0.5) * 0.9, k ? 0.2 + r3 * 0.5 : r3 * 0.15, y + 0.3 + k * 0.42);
          const P = (dx, up) => b.clone().add(new THREE.Vector3(dx, 0, 0)).addScaledVector(UP, up).toArray();
          const vi = Math.floor(hash2(x, y, 71 + k) * 4), flip = hash2(x, y, 83 + k) < 0.5;
          const u0 = vi / 4 + 0.003, u1 = (vi + 1) / 4 - 0.003;
          quad(pg, P(-size / 2, size), P(-size / 2, 0), P(size / 2, 0), P(size / 2, size), { u0: flip ? u1 : u0, u1: flip ? u0 : u1, v0: 0.01, v1: 0.99 }, 0.84 + r3 * 0.16);
        }
      }
      const pf = [0, 1, 2, 3].map((f) => tex(puffCanvas(f), false));
      const pm = new THREE.MeshBasicMaterial({ map: pf[0], vertexColors: true, alphaTest: 0.5 });
      materials.push(pm);
      group.add(new THREE.Mesh(toGeometry(pg), pm));
      // うすい 砂の まく（1れつ おきに。それぞれ ちがう はやさで 東へ）
      const inStorm = new Set(storm.map(([x, y]) => y * w + x));
      const curtains = [];
      const rows = [...new Set(storm.map(([, y]) => y))].sort((a, b) => a - b);
      rows.forEach((y, k) => {
        if (k % 2 && k !== rows.length - 1) return;
        const g = newGeo();
        let x0 = -1;
        const hh = STORM_H + 0.3 - (k % 3) * 0.2, uo = k * 0.37, z = y + 0.5;
        for (let x = 0; x <= w; x++) {
          const on = x < w && inStorm.has(y * w + x);
          if (on && x0 < 0) x0 = x;
          if (!on && x0 >= 0) {
            quad(g, [x0, hh, z], [x0, 0.2, z], [x, 0.2, z], [x, hh, z], { u0: x0 * S + uo, u1: x * S + uo, v0: 0, v1: 1 }, 1);
            x0 = -1;
          }
        }
        if (!g.pos.length) return;
        const t = tex(curtainCanvas(k % 3), false);
        t.wrapS = THREE.RepeatWrapping;
        const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide });
        materials.push(m);
        const mesh = new THREE.Mesh(toGeometry(g), m);
        mesh.renderOrder = 2;
        group.add(mesh);
        curtains.push({ tex: t, speed: 0.3 + (k % 3) * 0.14 });
      });
      this.storm = { mat: sm, frames: sf, puff: pm, puffs: pf, curtains, make: (i) => tex(stormCanvas(i), true) };
    }
    // 地下水路の 水（16コマ。32ドット = 2マスで くりかえす。東へ・南へ 流れる ところで べつの え）
    this.canalWater = [];
    if (canalGeo) {
      [canalGeo.ew, canalGeo.ns].forEach((cg, flow) => {
        if (!cg.pos.length) return;
        const cf = [];
        for (let i = 0; i < 16; i++) {
          const t = new THREE.CanvasTexture(canalWaterCanvas(i, flow));
          t.magFilter = THREE.NearestFilter;
          t.minFilter = THREE.NearestFilter;
          t.generateMipmaps = false;
          t.wrapS = t.wrapT = THREE.RepeatWrapping;
          t.colorSpace = THREE.SRGBColorSpace;
          cf.push(t);
          liquidFrames.push(t);
        }
        const cm = new THREE.MeshBasicMaterial({ map: cf[0], vertexColors: true });
        materials.push(cm);
        group.add(new THREE.Mesh(toGeometry(cg), cm));
        this.canalWater.push({ mat: cm, frames: cf, speed: 110 });
      });
    }
    // みず
    const frames = [];
    if (water.pos.length) {
      const wid = dungeon ? T.CAVE_WATER : T.WATER;
      for (let i = 0; i < 3; i++) {
        const t = new THREE.CanvasTexture(tileCanvas(wid, 0, i, 0, map.theme));
        t.magFilter = THREE.NearestFilter;
        t.minFilter = THREE.NearestFilter;
        t.generateMipmaps = false;
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.colorSpace = THREE.SRGBColorSpace;
        frames.push(t);
      }
      const wm = new THREE.MeshBasicMaterial({ map: frames[0], vertexColors: true });
      materials.push(wm);
      group.add(new THREE.Mesh(toGeometry(water), wm));
      this.waterMat = wm;
    } else this.waterMat = null;
    // マップの そとの うみ（フィールドだけ。雪の 地方は 雪の 野原）
    if ((!dungeon || C15A_OUTSIDE[map.outside]) && !map.drift && !map.far15) { // 第5部: 塔の てっぺんは 空
      const sea = newGeo();
      const M = 90;
      const snowy = map.outside === 'snow';
      // 砂の 地方の 南（第4章 Step 6 の ドゥナ・砂の海）は 砂の海
      const sandy = map.outside === 'sand';
      // 第5章: 雲の上の 地方（クモイ地方・ハネノの町）は 雲の 海
      const cloudy = map.outside === 'cloud';
      // 第146回 A班: 草の 野原（50年前の 村 … 谷が 霧に とじる 前）
      const grassy = map.outside === 'grass';
      const oy = outsideY(map), out15 = C15A_OUTSIDE[map.outside];
      quad(sea, [-M, oy, -M], [-M, oy, h + M], [w + M, oy, h + M], [w + M, oy, -M], { u0: -M, u1: w + M, v0: -h - M, v1: M }, snowy || grassy ? 0.86 : sandy ? 0.8 : cloudy ? CLOUD_OUTSIDE.light : out15 ? out15.light : 0.62);
      const seaTex = new THREE.CanvasTexture(out15 ? outsideTile(out15) : tileCanvas(snowy ? T.SNOW : sandy ? T.SAND_SEA : cloudy ? CLOUD_OUTSIDE.tile : grassy ? map.ground || T.GRASS : T.DEEP, 0, 0, 0));
      if (out15?.big) seaTex.repeat.set(1 / out15.big, 1 / out15.big); // 4×4マスで つながる もよう
      seaTex.magFilter = THREE.NearestFilter;
      seaTex.minFilter = THREE.NearestFilter;
      seaTex.generateMipmaps = false;
      seaTex.wrapS = seaTex.wrapT = THREE.RepeatWrapping;
      seaTex.colorSpace = THREE.SRGBColorSpace;
      const sm = new THREE.MeshBasicMaterial({ map: seaTex, vertexColors: true });
      materials.push(sm);
      group.add(new THREE.Mesh(toGeometry(sea), sm));
    }
    this.fogFlow = map.fogSea ? this.buildFogSea(map, group, materials, liquidFrames) : null; // 第140回 A班: 谷の 霧の海
    this.animFloor = c15 ? anim : null;
    if (c15) { const am = anim.mesh(THREE, materials); if (am) group.add(am); }
    if (sceneOf(f)) (this.scene3 || (this.scene3 = new Scene3D(THREE, UP, PULL))).build(f, group, materials, tall);
    else this.scene3?.dispose();
    (this.drift3 || (this.drift3 = new Drift3D(THREE))).build(f, group, materials); // 第151回: 首長の 背中・高い 岩の 下
    this.room = buildRoom(map, UP);
    if (this.room) group.add(this.room.group);
    this.scene.add(group);
    this.static = { group, materials, waterFrames: frames, liquidFrames };
    // 空と きりの 色（マップの sky3d で かえられる。雪の 地方は 白っぽい）
    this.scene.background = new THREE.Color(map.sky3d?.bg || (dungeon ? ({ ice: '#0d1a33', sand: '#140c06', canal: '#0e0a06', temple: '#06121a' }[map.theme] || '#070505') : '#1c3d6e'));
    this.scene.fog = new THREE.Fog(map.sky3d?.fog ?? (dungeon ? 0x050304 : 0x9ec3e8), 10, 50);
    this.fogBase = { near: 8, far: 34, color: this.scene.fog.color.clone() };
    this.fogNow = null;
    this.updateFog();
    this.mapId = f.mapId;
    this.lastBuildMs = Math.round(performance.now() - t0);
  }

  // たてた え（もの）を アトラスに いれて かたむけた しかくを つくる
  // 霧の海（render/fog-sea.js）: 足もとの 高さの 平らな 板 2まい（霧・流れる むら）。外は 遠くまで 霧
  buildFogSea(map, group, materials, frames) {
    const f = fogSeaCanvases(map, (fl) => this.field.gateFlag(fl)), P = FOG_PAD, x0 = -P, z0 = -P, x1 = map.w + P, z1 = map.h + P, M = 90;
    const tex = (c, repeat) => {
      const t = new THREE.CanvasTexture(c);
      t.magFilter = t.minFilter = THREE.LinearFilter;
      t.generateMipmaps = false;
      t.wrapS = t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
      frames.push(t);
      return t;
    };
    const plane = (y, ax, az, bx, bz, uv) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute([ax, y, az, ax, y, bz, bx, y, bz, bx, y, az], 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute([uv[0], uv[3], uv[0], uv[1], uv[2], uv[1], uv[2], uv[3]], 2));
      g.setIndex([0, 1, 2, 0, 2, 3]);
      return g;
    };
    const base = tex(f.base, false), gray = tex(f.gray, false), flow = tex(f.flow, true);
    base.colorSpace = flow.colorSpace = THREE.SRGBColorSpace;
    // 外の 分も 1まいで（はしの ドットを のばす）
    const w = x1 - x0, h = z1 - z0, big = [-M / w, -M / h, 1 + M / w, 1 + M / h];
    const m0 = new THREE.MeshBasicMaterial({ map: base, transparent: true, depthWrite: false });
    const a = new THREE.Mesh(plane(0.04, x0 - M, z0 - M, x1 + M, z1 + M, big), m0);
    a.renderOrder = 1;
    // 流れる むら: map は くり返し・alphaMap は マップの 形（uv は マップの 形。map の 方を くり返す）
    flow.repeat.set(w / FLOW_TILES, h / FLOW_TILES);
    const m1 = new THREE.MeshBasicMaterial({ map: flow, alphaMap: gray, transparent: true, depthWrite: false });
    const b = new THREE.Mesh(plane(0.1, x0 - M, z0 - M, x1 + M, z1 + M, big), m1);
    b.renderOrder = 2;
    materials.push(m0, m1);
    group.add(a, b);
    return flow;
  }

  addProp(g, canvas, cx, cz, key) {
    if (!this.propAtlas) this.propAtlas = new PropAtlas();
    const uv = this.propAtlas.uv(key, canvas);
    const r = canvas.res || 1;
    const wd = canvas.width / r / 16, ht = canvas.height / r / 16;
    const b = new THREE.Vector3(cx, 0, cz);
    const p = (dx, up) => b.clone().add(new THREE.Vector3(dx, 0, 0)).addScaledVector(UP, up).toArray();
    quad(g, p(-wd / 2, ht), p(-wd / 2, 0), p(wd / 2, 0), p(wd / 2, ht), uv, 1);
  }

  makeRoof(r, materials) {
    const colors = {
      red: ['#b8403a', '#8a2a26', '#d8605a'], blue: ['#3a64b0', '#264a8a', '#5a84d0'], green: ['#3a8a4a', '#276a36', '#5aaa6a'],
      purple: ['#6a4a9a', '#4e3478', '#8a6aba'], white: ['#d8d4e8', '#aaa6c0', '#f4f2ff'], orange: ['#d0782e', '#a45a1e', '#ec9a4e'],
      teal: ['#2a8a8a', '#1e6a6a', '#4aaaaa'], brown: ['#8a5a32', '#6a4222', '#aa7a4e'], pink: ['#d06a9a', '#aa4a7a', '#ec8aba'],
      // 第3章: 雪の つもった やね・鉱山の 町の 石の やね
      snow: ['#e4ecf8', '#a8b4c8', '#ffffff'], snowred: ['#b8403a', '#8a2a26', '#f4f8ff'], snowblue: ['#3a64b0', '#264a8a', '#f4f8ff'],
      snowgreen: ['#3a7a5a', '#26583e', '#f4f8ff'], slate: ['#5a6078', '#3a3e52', '#8a90b0'], rust: ['#9a5a3a', '#6a3a22', '#c88a5a'],
      // 第4章: 砂の国（日干しれんがの 白っぽい やね・赤い かわらの やね・布の やね）
      sand: ['#d8b47a', '#a8844a', '#f0d6a2'], clay: ['#c8703a', '#9a4e22', '#e8986a'], canvas: ['#e8dcc4', '#bba98a', '#fff4e0'],
    };
    const t = new THREE.CanvasTexture(roofCanvas(colors[r.color] || colors.red));
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.MeshBasicMaterial({ map: t, vertexColors: true, side: THREE.DoubleSide });
    materials.push(m);
    const g = newGeo();
    const o = 0.18;
    const x0 = r.x - o, x1 = r.x + r.w + o, z0 = r.y - o, z1 = r.y + r.h + o;
    const zc = (z0 + z1) / 2;
    const hb = WALL_H, hr = WALL_H + Math.min(1.3, (z1 - z0) * 0.34);
    const len = x1 - x0, run = Math.hypot(zc - z0, hr - hb);
    // みなみがわ（カメラがわ）
    quad(g, [x0, hr, zc], [x0, hb, z1], [x1, hb, z1], [x1, hr, zc], { u0: 0, u1: len, v0: 0, v1: run }, 1);
    // きたがわ
    quad(g, [x1, hr, zc], [x1, hb, z0], [x0, hb, z0], [x0, hr, zc], { u0: 0, u1: len, v0: 0, v1: run }, 0.8);
    // よこの さんかく
    tri(g, [x0, hb, z1], [x0, hr, zc], [x0, hb, z0], 0.62);
    tri(g, [x1, hb, z0], [x1, hr, zc], [x1, hb, z1], 0.7);
    return new THREE.Mesh(toGeometry(g), m);
  }

  // ───────────── まいフレーム ─────────────
  render(dt) {
    const f = this.field;
    const m = f.map;
    if (!m || this.lost) return;
    // 第141回: カジノ・すごろくの まどが 開いて いる 間、うしろの へやは 1びょうに 7回だけ かく（まどの 中の 動きに 力を まわす）
    if (this.room && this.mapId === f.mapId && document.querySelector('#ui > .casino-panel')) {
      this.hold = (this.hold ?? 0) + dt;
      if (this.hold < (document.querySelector('#ui > .rl-stage') ? 1e8 : 140)) return; // 大きな 円ばんの 間は 止めて おく
      dt = Math.min(200, this.hold);
    }
    this.hold = 0;
    this.time += dt;
    // levels の ある とびら（第4章 Step 7 の 水の 高さ）は、どの フラグも 見る。時間で かわる 炎の 柱（TIMED_FLAGS）は 見ない
    const sig = m.gates.map((g) => (g.tm ? `t${g.x},${g.y},${g.open}` : g.levels ? g.levels.map(([fl]) => (!TIMED_FLAGS.has(fl) && f.gateFlag(fl) ? 1 : 0)).join('') : f.gateFlag(g.flag) ? 1 : 0)).join('') + landSig(f) + (m.skinOn19 ? 's' : '') + (m.roomOn19 ? 'r' : '');
    if (this.mapId !== f.mapId || sig !== this.gateSig) {
      this.gateSig = sig;
      this.build(m);
      this.snap = true;
    }
    // 時間の わな: 出る 前の 合図・出て くる 所・引っこむ 所（client/trap-view.js）
    for (const t of this.timedProps || []) {
      if (!t.tr || !f.game.sky) { t.mesh.visible = f.gateFlag(t.flag); continue; }
      const st = trapState(f.game.sky.frac(), t.flag), now = performance.now(), p = trapPose(t.tr, st, now);
      t.mesh.visible = p.show;
      t.mesh.position.copy(UP).multiplyScalar(p.up);
      t.mesh.position.x = p.x;
      for (const q of t.backCue ? [t.cue, t.backCue] : [t.cue]) {
        q.visible = st.cue > 0;
        if (st.cue > 0) { q.material.map = t.frames[cueFrame(now)]; q.material.opacity = cueAlpha(st.cue, now); q.position.x = Math.sin(now / 18) * 0.03; }
      }
      if (t.back) t.back.visible = p.show && Math.abs(p.up) < 0.02;
    }
    // カメラ
    const me = f.viewAt ? f.viewAt() : f.lookAt || f.me; // だいほんの ['look', x, y] の 間は その 場所を 見る
    const tx = Math.max(3, Math.min(m.w - 3, me.x));
    const tz = Math.max(2, Math.min(m.h - 1, me.y - 0.3));
    if (this.snap || Math.hypot(this.target.x - tx, this.target.z - tz) > 12) {
      this.target.set(tx, 0.6, tz);
      this.snap = false;
    } else {
      const k = Math.min(1, dt / 100);
      this.target.x += (tx - this.target.x) * k;
      this.target.z += (tz - this.target.z) * k;
      this.target.y = 0.6;
    }
    const cam = this.camera;
    // 大鳥で とんでいる ときは カメラを すこし 高く（とおくまで 見える）
    const zoom = f.game.sky?.flying ? 1.35 : f.wide10a && f.map?.c15 ? 1.6 : Math.max(f.zoom15 || 1, f.fitZoom || 1); // 第150回: 首長の 顔まで 入るように 引く
    this.zoom = (this.zoom || 1) + (zoom - (this.zoom || 1)) * Math.min(1, dt / 400);
    cam.position.copy(this.target).addScaledVector(BACK, this.dist * this.zoom);
    if (this.scene.fog && !this.dark) {
      // 砂ぼこり・砂嵐の 中は 黄土色に かすむ（遠くは 見えにくい。自分の まわりは 見える。ほかの 天気は そのまま）
      const base = this.fogBase;
      const want = f.skyFx?.fog3d(WEATHER_FOG[f.weatherKind?.()] || base, THREE.Color) || base;
      const fn = this.fogNow || (this.fogNow = { near: want.near, far: want.far, color: want.color.clone() });
      const k = Math.min(1, dt / 700);
      fn.near += (want.near - fn.near) * k;
      fn.far += (want.far - fn.far) * k;
      fn.color.lerp(want.color, k);
      this.scene.fog.near = this.dist * this.zoom + fn.near;
      this.scene.fog.far = this.dist * this.zoom + fn.far;
      this.scene.fog.color.copy(fn.color);
      if (f.pale17s) this.scene.fog.color.lerp(SKY17C || (SKY17C = new THREE.Color(SKY17)), 0.9 * paleSky(f, dt)); // 第159回: 白い 空の 下
    }
    if (f.shakeT > 0) {
      cam.position.x += (Math.random() - 0.5) * 0.35;
      cam.position.y += (Math.random() - 0.5) * 0.35;
    }
    cam.lookAt(this.target.x, this.target.y, this.target.z);
    cam.updateMatrixWorld();
    // たてものの なかに いる？（やねを はずして かべを ひくく）
    this.inside = null;
    const air = !!f.game.sky?.flying;
    for (const b of this.buildings || []) {
      const r = b.r;
      const inside = !air && me.x >= r.x + 1 && me.x < r.x + r.w - 1 && me.y >= r.y + 1 && me.y < r.y + r.h;
      b.roof.visible = !inside;
      b.walls.scale.y = inside ? 0.28 : 1;
      if (inside) this.inside = r;
    }
    this.room?.update(this.time);
    // みずの うごき
    if (this.waterMat) {
      const fr = this.static.waterFrames[Math.floor(this.time / 420) % 3];
      if (this.waterMat.map !== fr) this.waterMat.map = fr;
    }
    if (this.fogFlow) this.fogFlow.offset.set(-(this.time * FLOW_SPEED[0]) / FLOW_TILES % 1, (this.time * FLOW_SPEED[1]) / FLOW_TILES % 1);
    for (const l of this.liquids || []) {
      const fr = l.frames[Math.floor(this.time / l.speed) % l.frames.length];
      if (l.mat.map !== fr) l.mat.map = fr;
    }
    // 地下水路の 水の 流れ
    for (const c of this.canalWater || []) {
      const fr = c.frames[Math.floor(this.time / c.speed) % c.frames.length];
      if (c.mat.map !== fr) c.mat.map = fr;
    }
    // 砂嵐の かべ: 16コマで 64ドット（4マス）東へ。コマの あいだも すこしずつ ずらして なめらかに
    if (this.storm) {
      const st = this.storm, sp = 75;
      const fi = Math.floor(this.time / sp) % st.frames.length;
      const fr = st.frames[fi] || (st.frames[fi] = st.make(fi));
      if (st.mat.map !== fr) st.mat.map = fr;
      fr.offset.x = -((this.time % sp) / sp) * (4 / 64);
      const pf = st.puffs[Math.floor(this.time / 230) % st.puffs.length];
      if (st.puff.map !== pf) st.puff.map = pf;
      for (const c of st.curtains) c.tex.offset.x = -((this.time / 1000) * c.speed) % 1;
    }
    if (this.shade3 || SeaShade3D.need(f)) (this.shade3 || (this.shade3 = new SeaShade3D(THREE, this.scene))).update(f); // 第150回: 船の 下を 通る 影
    if (this.steps3 || Steps3D.need(f)) (this.steps3 || (this.steps3 = new Steps3D(THREE, this.scene))).update(f, (x, y) => this.floorAt(x, y)); // 第158回: 光る 足あと
    // 第143回: 水たまり・雨の 波紋（render/sky-3d.js）
    if (f.skyFx) (this.sky3 || (this.sky3 = new Sky3D(this.scene))).update(this, f.skyFx);
    if (m.herd) (this.herd3 || (this.herd3 = new Herd3D(THREE, this.scene, UP))).update(f, cam, PULL, SIN);
    else this.herd3?.clear();
    if (kingHere(f) || this.king3) (this.king3 || (this.king3 = new King3D(THREE, this.scene, UP))).update(f, cam, PULL, SIN);
    else this.king3?.clear();
    this.animFloor?.update(this.time);
    if (m.trail || this.trail3) (this.trail3 || (this.trail3 = new Trail3D(THREE))).update(f, this.scene); // 第151回: かき分けた 道
    this.drift3?.update(f);
    if (m.c15) (this.pale3 || (this.pale3 = new Pale3D(THREE))).update(f, this); // 第159回: 番号の 大地（地面と 物の 色を ぬく）
    if (sceneOf(f)) this.scene3?.update(f, dt);
    this.updateSprites();
    {
      const c = c15Light(f);
      if (c || this.light3) (this.light3 || (this.light3 = new Light3D(THREE, this.scene))).update(f, this, c, c ? f.c15Lamps((x, y, up) => { const p = this.project(x, y, up), q = this.project(x + 1, y, up); return { x: p.x, y: p.y, k: Math.abs(q.x - p.x) }; }) : []);
    }
    const fresh = this.field.heroes.takeFresh();
    if (fresh) this.renderer.initTexture(this.heroTex(fresh));
    this.renderer.render(this.scene, cam);
  }

  // たてた え（ひと・まもの・たからばこ）
  updateSprites() {
    const f = this.field;
    const used = new Set();
    let ns = 0;
    const shadowAt = (x, y, s = 1) => {
      if (ns >= 96) return;
      const mtx = new THREE.Matrix4().makeScale(s, 1, s).setPosition(x, this.floorAt(x, y) + 0.02, y);
      this.shadows.setMatrixAt(ns++, mtx);
    };
    const ents = f.entities3d();
    if (f.map?.c15) buddyFront(ents, sceneOf(f), this.topH, PULL);
    for (const e of ents) {
      if (!e.canvas) continue;
      if (!e.air && this.hiddenByRoof(e.x, e.y)) continue;
      used.add(e.key);
      if (e.lay) { this.layFlat(e); continue; } // 地面に ねかせた 絵（水路の 水・空の 凧。第147回 A役）
      let sp = this.sprites.get(e.key);
      if (!sp) {
        sp = new THREE.Sprite(new THREE.SpriteMaterial({ alphaTest: 0.5, fog: true }));
        this.sprites.set(e.key, sp);
        this.scene.add(sp);
      }
      let canvas = e.canvas;
      if (e.flip) {
        let fc = flipCache.get(canvas);
        if (!fc) { fc = flipCanvas(canvas); flipCache.set(canvas, fc); canvas.flip3 = fc; } // flip3 … もとの 絵を すてる 時に いっしょに（mon-fine-cache.js）
        canvas = fc;
      }
      const map = this.tex(canvas);
      const mat = sp.material;
      if (mat.map !== map) mat.map = map;
      if (f.snowMem || mat.userData.snow16) snow3D(mat, canvas, f.snowMem ? snowOf(f, e.key) : null); // 第156回
      const alpha = e.alpha ?? 1;
      if ((alpha < 1) !== mat.transparent) {
        mat.transparent = alpha < 1;
        mat.needsUpdate = true;
      }
      mat.opacity = alpha;
      if (!e.faint) sp.renderOrder = e.see || alpha < 1 ? 0 : 2; // すけて 見える 宝箱（1）の 上に、手前の 人を かく
      // うすい 絵（切れて いる 家族・向こうが 見える 相棒など。field.js の paleOf・2D と おなじ こさ）: 0.5 より うすい 絵は alphaTest で まるごと 消えるので、その 絵だけ さかいを 下げる（第158回）
      const cutA = e.faint ? 0.5 * alpha : 0.5;
      if (mat.alphaTest !== cutA) { mat.alphaTest = cutA; mat.depthWrite = !e.faint; if (e.faint) sp.renderOrder = 1; } // renderOrder … 足もとの 影を 絵の 上に かさねない
      const k = e.scale || 1;
      // こまかい え（res 4 など）も 見た目の 大きさは おなじ
      const lw = canvas.width / (canvas.res || 1), lh = canvas.height / (canvas.res || 1);
      sp.scale.set(lw * k / 16, lh * k / 16, 1);
      if (canvas.ax !== undefined) sp.center.set(canvas.ax / lw, 1 - canvas.ay / lh);
      else sp.center.set(0.5, (e.anchor ?? 3) / lh);
      // あしもと → カメラの ほうへ すこし ちかづける（がめんの いちは かわらない）
      const base = this.tmp.set(e.x, this.floorAt(e.x, e.y) + (e.lift || 0), e.y);
      const dir = this.camera.position.clone().sub(base), far = dir.length(), pull = PULL + (e.front || 0);
      sp.position.copy(base).addScaledVector(dir, pull / far);
      if (e.front) { const q = (far - pull) / (far - PULL); sp.scale.x *= q; sp.scale.y *= q; } // 近づけた 分だけ 小さく ＝ 画面の 上の 大きさは おなじ
      sp.visible = true;
      if (e.shadow !== false) shadowAt(e.x, e.y, e.shadowScale || 1);
      // じぶん・なかまは かべや やまの うしろでも シルエットで みえる
      const hid = this.tall?.some(([x, y, w, h]) => Math.abs(e.x - x) < w && e.y < y && e.y > y - h) || (this.herd3?.list?.length && this.herd3.covers(e.x, e.y)) || (this.king3?.list?.length && this.king3.covers(e.x, e.y));
      const ghost = f.map._render?.under ? (hid ? '#16243c' : null) : e.ghost || (hid ? '#fff2c8' : null); // 第5部は どの 人も 1色の こい 影（草の 中では 出さない）
      if (ghost) {
        const gk = 'g:' + e.key;
        used.add(gk);
        let gs = this.sprites.get(gk);
        if (!gs) {
          gs = new THREE.Sprite(new THREE.SpriteMaterial({ alphaTest: 0.5, transparent: true, opacity: 0.55, depthWrite: false, depthFunc: GREATER_DEPTH, fog: false }));
          flatColor(gs.material, ghost);
          gs.renderOrder = 10;
          this.sprites.set(gk, gs);
          this.scene.add(gs);
        }
        // おなじ テクスチャを 1色に ぬる（絵の うつしは つくらない）
        if (gs.material.map !== map) gs.material.map = map;
        if (gs.tone !== ghost) { if (gs.tone) flatColor(gs.material, ghost); gs.tone = ghost; }
        gs.scale.copy(sp.scale);
        gs.center.copy(sp.center);
        gs.position.copy(sp.position);
        gs.visible = true;
      }
      if (e.see && this.behindWall(e)) { // 宝箱（と、塔の かげの 王さま）: かくれた 所を、絵の まま すかして 見せる
        const vk = 'v:' + e.key;
        used.add(vk);
        let vs = this.sprites.get(vk);
        if (!vs) {
          vs = new THREE.Sprite(new THREE.SpriteMaterial({ alphaTest: 0.15, transparent: false, blending: BLEND_IN_OPAQUE, depthWrite: false, depthFunc: GREATER_DEPTH, fog: true })); // fog … 暗い 洞窟・かすみの 遠くでは、もとの 絵と 同じに 見えなく する
          vs.renderOrder = 1; // 地形の 後・人（2）の 前 ＝ 手前に 立つ 人の 上には 出さない
          this.sprites.set(vk, vs);
          this.scene.add(vs);
        }
        if (vs.material.map !== map) vs.material.map = map;
        vs.material.opacity = 0.9 * alpha;
        vs.scale.copy(sp.scale); vs.center.copy(sp.center); vs.position.copy(sp.position); vs.visible = true;
      }
    }
    const now = performance.now();
    for (const [key, sp] of this.sprites) {
      if (used.has(key)) { sp.off = 0; continue; }
      sp.visible = false;
      sp.off ||= now;
    }
    if (this.sprites.size > SPRITE_KEEP) this.pruneSprites(now);
    for (const [key, q] of this.lays || []) if (!used.has(key)) { this.scene.remove(q); q.material.dispose(); this.lays.delete(key); }
    this.shadows.count = ns; if (this.shadowMat) this.shadowMat.opacity = f.map.soft18 ? 0.1 : 0.26; // soft18 … 影の 無い、やわらかい 光の 地図（第6部）
    this.shadows.instanceMatrix.needsUpdate = true;
  }

  // 使って いない 絵の 板を かたづける（2びょうに 1回）: まわりの 魔物は 出る たびに 新しい 名前なので、前は 遊んで いる 間 ずっと ふえつづけた
  //   しばらく（10びょう）出て いない 物を、古い じゅんに。よく 出入りする 分（SPRITE_KEEP まい）は のこす。絵（テクスチャ）は 持ちぬしが すてる
  pruneSprites(now) {
    if (now < (this.pruneAt || 0)) return;
    this.pruneAt = now + 2000;
    for (const [key, sp] of staleSprites(this.sprites, now)) { this.scene.remove(sp); sp.material.dispose(); this.sprites.delete(key); }
  }

  // すぐ 手前の 高い 物に、半分より 多く かくれるか（topH は 地形を 作りなおすと かわる → その 時に 計算しなおす）
  behindWall(e) {
    if (!this.topH) return false;
    if (this.seeOf !== this.topH) { this.seeOf = this.topH; this.seeMemo = new Map(); }
    const k = Math.floor(e.y) * 4096 + Math.floor(e.x);
    let v = this.seeMemo.get(k);
    if (v === undefined) { v = shownPart(this.topH, Math.floor(e.x), Math.floor(e.y)) < SEE_UNDER; this.seeMemo.set(k, v); }
    return v;
  }

  // じぶんが いない たてものの なかの ひとは やねで かくれる
  hiddenByRoof(x, y) {
    for (const b of this.buildings || []) {
      const r = b.r;
      if (r === this.inside) continue;
      if (x >= r.x + 1 && x < r.x + r.w - 1 && y >= r.y + 1 && y < r.y + r.h - 1) return true;
    }
    return false;
  }

  // 地面に ねかせた 絵（まん中が (x, y)。人の 足もとの 下）
  layFlat(e) {
    this.lays ||= new Map();
    this.layGeo ||= new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    let q = this.lays.get(e.key);
    if (!q) {
      q = new THREE.Mesh(this.layGeo, new THREE.MeshBasicMaterial({ alphaTest: 0.5, fog: true }));
      this.lays.set(e.key, q);
      this.scene.add(q);
    }
    const map = this.tex(e.canvas);
    if (q.material.map !== map) { q.material.map = map; q.material.needsUpdate = true; }
    if (e.alpha && !q.material.transparent) Object.assign(q.material, { transparent: true, opacity: e.alpha, alphaTest: 0.5 * e.alpha, depthWrite: false, needsUpdate: true }); // うすい 形（第148回 A役）
    const r = e.canvas.res || 1;
    q.scale.set(e.canvas.width / r / 16, 1, e.canvas.height / r / 16);
    q.position.set(e.x, this.floorAt(e.x, e.y) + (e.lift || 0) + 0.03, e.y);
  }

  floorAt(x, y) {
    if (this.field.map?.c14c === 'wind') return 0; // 空の 上でも、凧と 人は がけと 同じ 高さ（第147回 A役）
    const hh = this.topH?.(Math.floor(x), Math.floor(y));
    if (hh === null || hh === undefined) return 0;
    return hh === WATER_Y ? 0 : hh;
  }

  // せかいの いち → がめんの いち（CSS ピクセル）
  project(x, y, up = 0) {
    const v = this.tmp.set(x, this.floorAt(x, y), y).addScaledVector(UP, up).project(this.camera);
    return { x: (v.x + 1) / 2 * this.W, y: (1 - v.y) / 2 * this.H, z: v.z };
  }

  // その ばしょの 1マスが がめんで なんピクセルか
  tilePx(x, y) {
    const a = this.project(x, y), b = this.project(x + 1, y);
    return Math.hypot(b.x - a.x, b.y - a.y);
  }
}

// 絵の かたちだけ つかって 1色に ぬる（かべの うしろの シルエット）
function flatColor(mat, color) {
  mat.color.set(color);
  mat.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n  diffuseColor.rgb = diffuse;');
  };
  mat.customProgramCacheKey = () => 'kizuna-flat';
}

// ───────────── かたち づくり ─────────────
function newGeo() {
  return { pos: [], uv: [], col: [] };
}

// 4てん（A→B→C→D が おもてから みて はんとけいまわり）
function quad(g, A, B, C, D, uv, shade) {
  const s = Array.isArray(shade) ? shade : [shade, shade, shade, shade];
  const P = [A, B, C, D];
  const U = [[uv.u0, uv.v1], [uv.u0, uv.v0], [uv.u1, uv.v0], [uv.u1, uv.v1]];
  for (const i of [0, 1, 2, 0, 2, 3]) {
    g.pos.push(P[i][0], P[i][1], P[i][2]);
    g.uv.push(U[i][0], U[i][1]);
    g.col.push(s[i], s[i], s[i]);
  }
}

function tri(g, A, B, C, shade) {
  for (const [p, u] of [[A, [0, 0]], [B, [0.5, 1]], [C, [1, 0]]]) {
    g.pos.push(p[0], p[1], p[2]);
    g.uv.push(u[0], u[1]);
    g.col.push(shade, shade, shade);
  }
}

// よこの めん（みなみ・ひがし・にし。きたがわは カメラから みえない）
function sides(g, x, y, top, hAt, uvFn) {
  const dirs = [[0, 1, 0.8], [1, 0, 0.68], [-1, 0, 0.62]];
  for (const [dx, dy, sh] of dirs) {
    const nh = hAt(dx, dy);
    if (nh === null || nh >= top - 0.01) continue;
    wall(g, x, y, dx, dy, nh, top, uvFn(), sh);
  }
}

function wall(g, x, y, dx, dy, y0, y1, uv, sh) {
  const hgt = y1 - y0;
  // ひくい めんは えの うえの ぶぶん だけ、たかい めんは えを くりかえす
  const n = hgt <= 1.75 ? 1 : Math.round(hgt);
  const step = hgt / n;
  for (let i = 0; i < n; i++) {
    const a = y0 + i * step, b = a + step;
    const u = hgt < 0.6 ? { u0: uv.u0, u1: uv.u1, v0: uv.v1 - (uv.v1 - uv.v0) * hgt, v1: uv.v1 } : uv;
    if (dy === 1) quad(g, [x, b, y + 1], [x, a, y + 1], [x + 1, a, y + 1], [x + 1, b, y + 1], u, sh);
    else if (dx === 1) quad(g, [x + 1, b, y + 1], [x + 1, a, y + 1], [x + 1, a, y], [x + 1, b, y], u, sh);
    else quad(g, [x, b, y], [x, a, y], [x, a, y + 1], [x, b, y + 1], u, sh);
  }
}

// はこ（うえ と よこ）。y0 > 0 なら ういている（もんの うえの かべ）
function box(g, x, y, y0, y1, topUv, sideUv, southUv, hAt) {
  quad(g, [x, y1, y], [x, y1, y + 1], [x + 1, y1, y + 1], [x + 1, y1, y], topUv, 1);
  const dirs = [[0, 1, 0.82], [1, 0, 0.68], [-1, 0, 0.62]];
  for (const [dx, dy, sh] of dirs) {
    let nh = hAt(dx, dy);
    if (nh === null || nh === undefined) nh = y0;
    const bottom = y0 > 0 ? Math.max(y0, nh) : nh;
    if (bottom >= y1 - 0.01) continue;
    wall(g, x, y, dx, dy, bottom, y1, dy === 1 ? southUv : sideUv, sh);
  }
}

// え の 一部（fx・fz は 0〜1。fz = 0 が 北）
function subUv(uv, fx0, fx1, fz0, fz1) {
  const du = uv.u1 - uv.u0, dv = uv.v1 - uv.v0;
  return { u0: uv.u0 + du * fx0, u1: uv.u0 + du * fx1, v0: uv.v1 - dv * fz1, v1: uv.v1 - dv * fz0 };
}

// 第78回: 立体の 階段（1マス。となりも おなじ 階段なら つなげる）
//   上り … 南から 北へ 3だん 上がる（はば いっぱい の 石の 段。よこと 前の めんも）
//   下り … ゆかに 四角い 穴。北へ 3だん 下りる（おくほど くらい）。穴の おくと よこの かべ
//   ground … まわりの ゆかの え / top・side … 段の うえ・まえ / pit … 穴の かべ
// 第82回: ▲▼ の 目じるしを やめた かわりに、段の てまえの ふちを すこし 明るく・下りの 穴に 明るい 石の ふち（ひかえめ）
export const STAIR_N = 3, STAIR_UP_H = 0.56, STAIR_DOWN_D = 0.5;
export const STAIR_EDGE = { lit: 1.3, rim: 0.05, rimLit: 1.35 }; // 段の てまえの ふちの 明るさ・穴の ふちの はば と 明るさ
// 第5部の 地図の 外（big … 4×4マスで つながる もようを 1まいに）
function outsideTile(o) {
  if (!o.big) return tileCanvas(o.tile, o.v, 0, o.m || 0);
  const c = document.createElement('canvas'), n = o.big; c.width = c.height = n * 16; const g = c.getContext('2d');
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) g.drawImage(tileCanvas(o.tile, ((y & 3) << 2) | (x & 3) | (o.pick ? o.pick(x >> 2, y >> 2) << 4 : 0), 0, o.m || 0), x * 16, y * 16); // pick … 4×4マスごとに 何番めの 絵か（第159回 鉄の森）
  return c;
}
// フィールドの 下に しいて ある「そとの 海」の 高さ
const outsideY = (map) => (C15A_OUTSIDE[map.outside] ? C15A_OUTSIDE[map.outside].y : map.outside === 'snow' || map.outside === 'grass' ? -0.05 : map.outside === 'sand' ? LIQUID_TILES[T.SAND_SEA].y - 0.03 : map.outside === 'cloud' ? CLOUD_OUTSIDE.y : WATER_Y - 0.03);
// 第142回 T: フィールドの 下り階段の 穴の 深さ。下に しいて ある 海より 浅く する（前は 穴の 中に 青い 海が 見えて いた）
const holeDepth = (map, hh, dungeon) => (dungeon ? STAIR_DOWN_D : Math.max(0.04, Math.min(STAIR_DOWN_D, hh - outsideY(map) - 0.03)));

function addStairs(g, x, y, hh, id, idAt, ground, top, side, pit, D = STAIR_DOWN_D, tread = top) {
  const L = idAt(x - 1, y) === id, R = idAt(x + 1, y) === id;
  const N = STAIR_N;
  if (id === T.STAIRS_UP) {
    quad(g, [x, hh, y], [x, hh, y + 1], [x + 1, hh, y + 1], [x + 1, hh, y], ground, 1);
    const X0 = x + (L ? 0 : 0.1), X1 = x + 1 - (R ? 0 : 0.1), Z0 = y + 0.04, Z1 = y + 0.96, d = (Z1 - Z0) / N;
    for (let j = 0; j < N; j++) {
      const za = Z1 - (j + 1) * d, zb = Z1 - j * d; // za = 北
      const h0 = hh + STAIR_UP_H * j / N, h1 = hh + STAIR_UP_H * (j + 1) / N;
      const t = subUv(top, 0, 1, (N - 1 - j) / N, (N - j) / N);
      // うえ（てまえの ふちは 明るく・おくは すこし くらく → 1だんずつ 見える）
      quad(g, [X0, h1, za], [X0, h1, zb], [X1, h1, zb], [X1, h1, za], t, [0.9, STAIR_EDGE.lit, STAIR_EDGE.lit, 0.9]);
      // まえの めん（その だんの 高さ ぶん。くらく）
      quad(g, [X0, h1, zb], [X0, h0, zb], [X1, h0, zb], [X1, h1, zb], subUv(side, 0, 1, 0, 0.3), 0.5);
      // よこの めん（下まで）
      if (!R) quad(g, [X1, h1, zb], [X1, hh, zb], [X1, hh, za], [X1, h1, za], side, 0.6);
      if (!L) quad(g, [X0, h1, za], [X0, hh, za], [X0, hh, zb], [X0, h1, zb], side, 0.56);
    }
    return;
  }
  // 下り: 穴の まわりの ゆか
  const li = L ? 0 : 0.12, ri = R ? 0 : 0.12, ni = 0.1, si = 0.1;
  const X0 = x + li, X1 = x + 1 - ri, Z0 = y + ni, Z1 = y + 1 - si;
  const rim = (ax, bx, az, bz) => {
    if (bx - ax < 0.001 || bz - az < 0.001) return;
    quad(g, [ax, hh, az], [ax, hh, bz], [bx, hh, bz], [bx, hh, az], subUv(ground, ax - x, bx - x, az - y, bz - y), 1);
  };
  rim(x, x + 1, y, Z0);
  rim(x, x + 1, Z1, y + 1);
  rim(x, X0, Z0, Z1);
  rim(X1, x + 1, Z0, Z1);
  // 穴の ふち（明るい 石。となりも 下り 階段の 所は つなげる）
  const e = STAIR_EDGE.rim, ey = hh + 0.005, lip = (ax, bx, az, bz, sh) => quad(g, [ax, ey, az], [ax, ey, bz], [bx, ey, bz], [bx, ey, az], subUv(top, 0, 1, 0, 0.2), sh);
  lip(X0 - (L ? 0 : e), X1 + (R ? 0 : e), Z0 - e, Z0, STAIR_EDGE.rimLit * 0.85); // おく（北）
  lip(X0 - (L ? 0 : e), X1 + (R ? 0 : e), Z1, Z1 + e, STAIR_EDGE.rimLit); // てまえ（南）
  if (!L) lip(X0 - e, X0, Z0, Z1, STAIR_EDGE.rimLit * 0.92);
  if (!R) lip(X1, X1 + e, Z0, Z1, STAIR_EDGE.rimLit * 0.92);
  const d = (Z1 - Z0) / N;
  for (let j = 0; j < N; j++) {
    const za = Z1 - (j + 1) * d, zb = Z1 - j * d;
    const hy = hh - D * (j + 1) / N;
    const s = 0.95 - j * 0.22; // おくほど くらい。1だんの 中も おく（北）は かげ
    quad(g, [X0, hy, za], [X0, hy, zb], [X1, hy, zb], [X1, hy, za], subUv(tread, 0, 1, (N - 1 - j) / N, (N - j) / N), [s * 0.55, s, s, s * 0.55]);
  }
  // 穴の おくの かべ（南むき）と よこの かべ
  quad(g, [X0, hh, Z0], [X0, hh - D, Z0], [X1, hh - D, Z0], [X1, hh, Z0], subUv(pit, 0, 1, 0, D), 0.34);
  if (!L) quad(g, [X0, hh, Z1], [X0, hh - D, Z1], [X0, hh - D, Z0], [X0, hh, Z0], subUv(pit, 0, 1, 0, D), 0.42);
  if (!R) quad(g, [X1, hh, Z0], [X1, hh - D, Z0], [X1, hh - D, Z1], [X1, hh, Z1], subUv(pit, 0, 1, 0, D), 0.38);
}

// 水門・鉄の こうし（第4章 Step 2）: うえ と、ひくい がわの めん（下から GATE_H は とびらの え、その 上は 石の かべ）
function gateBox(g, x, y, h, topUv, sideUv, gateUv, hAt) {
  quad(g, [x, h, y], [x, h, y + 1], [x + 1, h, y + 1], [x + 1, h, y], topUv, 1);
  for (const [dx, dy, sh] of [[0, 1, 0.82], [1, 0, 0.68], [-1, 0, 0.62]]) {
    let nh = hAt(dx, dy);
    if (nh === null || nh === undefined) nh = 0;
    if (nh >= h - 0.01) continue;
    const gt = Math.min(h, nh + GATE_H);
    wall(g, x, y, dx, dy, nh, gt, gateUv, sh);
    if (gt < h - 0.01) wall(g, x, y, dx, dy, gt, h, sideUv, sh);
  }
}

// うすい はこ（引き上げた 水門の 板）: x0〜x1・z0〜z1・y0〜y1
function thinBox(g, x0, x1, z0, z1, y0, y1, sideUv, topUv) {
  quad(g, [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], topUv, 1);
  quad(g, [x0, y1, z1], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], sideUv, 0.82);
  quad(g, [x1, y1, z1], [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], sideUv, 0.68);
  quad(g, [x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], sideUv, 0.62);
  quad(g, [x1, y1, z0], [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], sideUv, 0.7);
}

function toGeometry(g) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(g.pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(g.uv, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(g.col, 3));
  geo.computeBoundingSphere();
  return geo;
}

// たてた もの の アトラス（たかさ 48 の 行に よこへ ならべる）
//   第78回: まえは 16×24 の わく だった ので、たかい え（いかり・くさり・風車 など）の 上が 切れたり、
//   はばの ひろい え が となりに かさなったり していた
const PROP_ROW = 48;
class PropAtlas {
  constructor() {
    this.canvas = makeCanvas(512, 512);
    this.ctx = ctxOf(this.canvas);
    this.slots = new Map();
    this.cx = 0;
    this.cy = 0;
    this.tx = 0; // せの 高い え（第146回: 豆の木）は 下の はしに べつに ならべる
  }

  uv(key, c) {
    let r = this.slots.get(key);
    if (r) return r;
    const W = 512, H = 512, e = 0.01;
    if (c.height > PROP_ROW && c.height <= 128 && this.tx + c.width <= W) {
      const x = this.tx, y = H - c.height;
      this.ctx.clearRect(x, y, c.width + 1, c.height); this.ctx.drawImage(c, x, y); this.tx += c.width + 1;
      r = { u0: (x + e) / W, u1: (x + c.width - e) / W, v0: e / H, v1: 1 - (y + e) / H };
      this.slots.set(key, r);
      return r;
    }
    const cw = Math.min(W, c.width), ch = Math.min(PROP_ROW, c.height);
    if (this.cx + cw > W) { this.cx = 0; this.cy += PROP_ROW; }
    if (this.cy + PROP_ROW > H) this.cy = 0; // いっぱい（ふつうは ない）
    const cx = this.cx, top = this.cy + PROP_ROW - ch;
    this.ctx.clearRect(cx, this.cy, cw + 1, PROP_ROW);
    this.ctx.drawImage(c, 0, c.height - ch, cw, ch, cx, top, cw, ch);
    this.cx += cw + 1;
    r = { u0: (cx + e) / W, u1: (cx + cw - e) / W, v0: 1 - (this.cy + PROP_ROW - e) / H, v1: 1 - (top + e) / H };
    this.slots.set(key, r);
    return r;
  }
}

// ───────────── 砂丘（第4章）─────────────
// 2D の 砂丘と おなじ かたち（duneShape）を 高さに する（となりの 砂丘と さかいで おなじ 高さ → すきまが ない）。
// 大きな 砂丘ほど まんなかが 高い（ふちからの マス数。かどの 高さを なめらかに つなぐ）。
// え は うすい 風紋（tex3d.js の dune_top）。ひかりは 左上から。かげは すこし 赤っぽい 茶色
const DUNE_LIGHT = new THREE.Vector3(-0.35, 1, -0.3).normalize();
function addDunes(list, idAt, w, h, geoAt, uvOf, topH) {
  const dune = new Uint8Array(w * h);
  for (const [x, y] of list) dune[y * w + x] = 1;
  const isDune = (x, y) => x >= 0 && y >= 0 && x < w && y < h && dune[y * w + x] === 1;
  // ふちからの マス数（ふち = 1）
  const depth = new Uint8Array(w * h);
  const q = [];
  for (const [x, y] of list) {
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const n = idAt(x + dx, y + dy); return n !== -1 && n !== T.DUNE; })) {
      depth[y * w + x] = 1;
      q.push(y * w + x);
    }
  }
  for (let i = 0; i < q.length; i++) {
    const k = q[i], x = k % w, y = (k - x) / w;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (!isDune(nx, ny) || depth[ny * w + nx]) continue;
      depth[ny * w + nx] = depth[k] + 1;
      q.push(ny * w + nx);
    }
  }
  const tileD = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 3 : !dune[y * w + x] ? 0 : Math.min(3, depth[y * w + x] || 3));
  const corners = new Int8Array((w + 1) * (h + 1)).fill(-1);
  const cornerD = (cx, cy) => {
    const k = cy * (w + 1) + cx;
    if (corners[k] < 0) corners[k] = Math.min(tileD(cx - 1, cy - 1), tileD(cx, cy - 1), tileD(cx - 1, cy), tileD(cx, cy));
    return corners[k];
  };
  const masks = new Int16Array(w * h).fill(-1);
  const maskAt = (x, y) => {
    const k = y * w + x;
    if (masks[k] < 0) masks[k] = ch4Mask(T.DUNE, idAt, x, y);
    return masks[k];
  };
  // 世界の いち → 砂丘の 高さ
  const H = (wx, wz) => {
    const tx = Math.floor(wx), tz = Math.floor(wz);
    if (!isDune(tx, tz)) return 0;
    const s = duneShape(maskAt(tx, tz), (wx - tx) * 16, (wz - tz) * 16);
    if (s <= 0) return 0;
    const fx = wx - tx, fz = wz - tz;
    const dome = (cornerD(tx, tz) * (1 - fx) + cornerD(tx + 1, tz) * fx) * (1 - fz) + (cornerD(tx, tz + 1) * (1 - fx) + cornerD(tx + 1, tz + 1) * fx) * fz;
    return s * (DUNE_H + dome * DUNE_DOME);
  };
  // ちょうてん（4分の1マスごと。となりの タイルと つかいまわす）の 高さと いろ（むきで 明るさ。高い ところは すこし あたたかい 金色）
  const L = DUNE_LIGHT, GW = w * 4 + 1, GH = h * 4 + 1;
  // 4分の1マスごとの 高さ（1かいだけ はかる）
  const hGrid = new Float32Array(GW * GH).fill(-1);
  const Hg = (gx, gz) => {
    if (gx < 0 || gz < 0 || gx >= GW || gz >= GH) return 0;
    const k = gz * GW + gx;
    if (hGrid[k] < 0) hGrid[k] = H(gx / 4, gz / 4);
    return hGrid[k];
  };
  const vIndex = new Int32Array(GW * GH).fill(-1);
  let vH = new Float32Array(4096), vC = new Float32Array(4096 * 3), vN = 0;
  const vert = (gx, gz) => {
    const key = gz * GW + gx;
    let i = vIndex[key];
    if (i >= 0) return i;
    i = vN++;
    if (i >= vH.length) {
      const nh = new Float32Array(vH.length * 2), nc = new Float32Array(vC.length * 2);
      nh.set(vH); nc.set(vC);
      vH = nh; vC = nc;
    }
    const hh = Hg(gx, gz);
    const dx = (Hg(gx + 1, gz) - Hg(gx - 1, gz)) * 2, dz = (Hg(gx, gz + 1) - Hg(gx, gz - 1)) * 2;
    const d = (-dx * L.x + L.y - dz * L.z) / Math.sqrt(dx * dx + 1 + dz * dz);
    const sh = Math.max(0.5, Math.min(1.06, 1 + (d - L.y) * 0.8));
    const t = Math.min(1, hh / 0.8);
    vH[i] = hh;
    vC[i * 3] = sh;
    vC[i * 3 + 1] = Math.pow(sh, 1.12) * (1 - 0.02 * t);
    vC[i * 3 + 2] = Math.pow(sh, 1.35) * (1 - 0.07 * t);
    vIndex[key] = i;
    return i;
  };
  // チャンクごとに まとめて、はじめから 大きさの きまった はこに 書く（たくさん あるので はやく）
  const byChunk = new Map();
  for (const [x, y] of list) {
    const g = geoAt(x, y);
    let c = byChunk.get(g);
    if (!c) { c = { tiles: [], quads: 0 }; byChunk.set(g, c); }
    const N = maskAt(x, y) === 255 ? 1 : 4;
    c.tiles.push(x, y, N);
    c.quads += N * N;
    // 水に せっする ところは 砂の よこの かべ
    sides(g, x, y, 0, (dx, dy) => topH(x + dx, y + dy), () => uvOf(['x', 'sand_side', 0]));
  }
  const out = [];
  for (const c of byChunk.values()) {
    const pos = new Float32Array(c.quads * 18), uvs = new Float32Array(c.quads * 12), col = new Float32Array(c.quads * 18);
    let o = 0;
    const put = (vi, gx, gz, u, v) => {
      pos[o * 3] = gx / 4; pos[o * 3 + 1] = vH[vi]; pos[o * 3 + 2] = gz / 4;
      uvs[o * 2] = u; uvs[o * 2 + 1] = v;
      col[o * 3] = vC[vi * 3]; col[o * 3 + 1] = vC[vi * 3 + 1]; col[o * 3 + 2] = vC[vi * 3 + 2];
      o++;
    };
    for (let k = 0; k < c.tiles.length; k += 3) {
      const x = c.tiles[k], y = c.tiles[k + 1], N = c.tiles[k + 2], st = 4 / N;
      // え は うすい 風紋（ふちの かげは 3D の かたむきで つける）
      const uv = uvOf(['x', 'dune_top', Math.floor(hash2(x, y, 17) * 4)]);
      const du = (uv.u1 - uv.u0) / N, dv = (uv.v1 - uv.v0) / N;
      for (let j = 0; j < N; j++) {
        for (let i = 0; i < N; i++) {
          const gx = x * 4 + i * st, gz = y * 4 + j * st;
          const a = vert(gx, gz), b = vert(gx, gz + st), cc = vert(gx + st, gz + st), d = vert(gx + st, gz);
          const u0 = uv.u0 + du * i, u1 = u0 + du, v1 = uv.v1 - dv * j, v0 = v1 - dv;
          // A=北西 B=南西 C=南東 D=北東（quad と おなじ むき）
          put(a, gx, gz, u0, v1); put(b, gx, gz + st, u0, v0); put(cc, gx + st, gz + st, u1, v0);
          put(a, gx, gz, u0, v1); put(cc, gx + st, gz + st, u1, v0); put(d, gx + st, gz, u1, v1);
        }
      }
    }
    out.push({ pos, uv: uvs, col });
  }
  return out;
}

// ───────────── 地下水路の 水・がれきの せき（第4章 Step 2）─────────────
// 水: 2D と おなじ もよう（32ドット = 2マス）。東へ 流れる ところ（ew）と 南へ 流れる ところ（ns）は べつの え。
// 水の ない 底との さかいには 水の よこの め
function addCanalWater(list, idAt, topH) {
  const ew = newGeo(), ns = newGeo();
  const S = 0.5, Y = CANAL_WATER_Y;
  const bank = (x, y) => { const n = idAt(x, y); return n !== -1 && !TROUGH.has(n); };
  // 岸の ちかくは くらい（4つの マスの どれかが 岸）
  const ao = (cx, cy) => (bank(cx - 1, cy - 1) || bank(cx, cy - 1) || bank(cx - 1, cy) || bank(cx, cy) ? 0.72 : 1);
  for (const [x, y] of list) {
    const g = canalFlow(idAt, x, y) ? ns : ew;
    quad(g, [x, Y, y], [x, Y, y + 1], [x + 1, Y, y + 1], [x + 1, Y, y], { u0: x * S, u1: (x + 1) * S, v0: -(y + 1) * S, v1: -y * S }, [ao(x, y), ao(x, y + 1), ao(x + 1, y + 1), ao(x + 1, y)]);
    for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0]]) {
      const nh = topH(x + dx, y + dy);
      if (nh === null || nh >= Y - 0.01) continue;
      const uv = dy ? { u0: x * S, u1: (x + 1) * S, v0: 0, v1: S } : { u0: y * S, u1: (y + 1) * S, v0: 0, v1: S };
      wall(g, x, y, dx, dy, nh, Y, uv, 0.7);
    }
  }
  return { ew, ns };
}

// がれきの せき: 水路の 底から もり上がる 山（せきの ならぶ むきに せすじ。でこぼこ）。え は dam_top、かげは むきで つける
const DAM_LIGHT = new THREE.Vector3(-0.35, 1, 0.2).normalize();
function addDams(list, idAt, uvOf) {
  const g = newGeo();
  const isDam = (x, y) => idAt(x, y) === T.DAM;
  const open = (x, y) => { const n = idAt(x, y); return n !== T.DAM && TROUGH.has(n); };
  const vert = new Map(list.map(([x, y]) => [y * 100000 + x, damVertical(idAt, x, y)]));
  const smooth = (t) => { const c = Math.max(0, Math.min(1, t)); return c * c * (3 - 2 * c); };
  // 世界の いち → 山の 高さ（0〜1）
  const shape = (wx, wz) => {
    const tx = Math.floor(wx), tz = Math.floor(wz);
    if (!isDam(tx, tz)) return 0;
    const fx = wx - tx, fz = wz - tz, v = vert.get(tz * 100000 + tx);
    const a = v ? fx : fz;
    let s = smooth(1 - Math.abs(a - 0.5) / 0.5);
    // せきの はしが 水路の 中で おわる ところは なだらかに
    if (v) { if (open(tx, tz - 1)) s *= smooth(fz / 0.5); if (open(tx, tz + 1)) s *= smooth((1 - fz) / 0.5); }
    else { if (open(tx - 1, tz)) s *= smooth(fx / 0.5); if (open(tx + 1, tz)) s *= smooth((1 - fx) / 0.5); }
    return s;
  };
  const H = (wx, wz) => {
    const s = shape(wx, wz);
    if (s <= 0) return CANAL_BED_H;
    return CANAL_BED_H + s * (DAM_H + (valueNoise(wx * 1.8, wz * 1.8, 31) - 0.5) * 0.24) + (valueNoise(wx * 5, wz * 5, 37) - 0.5) * 0.06 * s;
  };
  const N = 4, st = 1 / N;
  // 上に のせる 石（[x, y, z, よこ, たて, おく, むき, 切り石か]）。山に すこし うめる
  const rocks = [];
  for (const [x, y] of list) {
    const v = vert.get(y * 100000 + x);
    for (let k = 0; k < 5; k++) {
      const r1 = hash2(x, y, 101 + k), r2 = hash2(x, y, 113 + k), r3 = hash2(x, y, 127 + k);
      const along = (k < 3 ? 0.17 + k * 0.33 : 0.33 + (k - 3) * 0.34) + (r1 - 0.5) * 0.14, across = k < 3 ? 0.36 + r2 * 0.22 : 0.62 + r2 * 0.16;
      const px = x + (v ? across : along), pz = y + (v ? along : across), sz = (k < 3 ? 0.17 : 0.13) + r3 * 0.11;
      rocks.push([px, H(px, pz) - sz * 0.35, pz, sz * 1.15, sz * 0.8, sz, r1 * Math.PI * 2, 0]);
    }
    if (hash2(x, y, 139) < 0.55) {
      const r1 = hash2(x, y, 149), r2 = hash2(x, y, 151);
      const px = x + 0.3 + r1 * 0.4, pz = y + 0.3 + r2 * 0.4;
      rocks.push([px, H(px, pz) - 0.06, pz, 0.46, 0.26, 0.34, (r1 - 0.5) * 1.2 + (v ? Math.PI / 2 : 0), 1]);
    }
  }
  const vtx = (wx, wz) => {
    const h = H(wx, wz);
    const dx = (H(wx + 0.12, wz) - H(wx - 0.12, wz)) / 0.24, dz = (H(wx, wz + 0.12) - H(wx, wz - 0.12)) / 0.24;
    const d = (-dx * DAM_LIGHT.x + DAM_LIGHT.y - dz * DAM_LIGHT.z) / Math.sqrt(dx * dx + 1 + dz * dz);
    const s = shape(wx, wz);
    const l = Math.max(0.55, Math.min(1.1, 0.62 + d * 0.42)) * (0.84 + 0.16 * s);
    return [[wx, h, wz], l];
  };
  for (const [x, y] of list) {
    const uv = uvOf(['x', 'dam_top', Math.floor(hash2(x, y, 17) * 4)]);
    const du = (uv.u1 - uv.u0) / N, dv = (uv.v1 - uv.v0) / N;
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const x0 = x + i * st, z0 = y + j * st;
        const [A, la] = vtx(x0, z0), [B, lb] = vtx(x0, z0 + st), [C, lc] = vtx(x0 + st, z0 + st), [D, ld] = vtx(x0 + st, z0);
        const u0 = uv.u0 + du * i, v1 = uv.v1 - dv * j;
        quad(g, A, B, C, D, { u0, u1: u0 + du, v0: v1 - dv, v1 }, [la, lb, lc, ld]);
      }
    }
  }
  return { geo: g, rocks };
}

// がれきの 石（かどの ある まるい 石）と くずれた 切り石（はこ）。ひかりは 木と おなじ
function rockGeometry() {
  const g = new THREE.IcosahedronGeometry(1, 0);
  return merge([shadeFaces(g.index ? g.toNonIndexed() : g, 0, 0.5)]);
}
function blockGeometry() {
  const g = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
  const uv = g.getAttribute('uv');
  // うえの めんは 明るい 切り石（え の 右の 3分の1）、よこは 切り石の よこ（まんなか）
  const top = g.groups?.[2];
  shadeFaces(g, 1 / 3, 0.55);
  if (top) for (let i = top.start; i < top.start + top.count; i++) uv.setX(i, uv.getX(i) + 1 / 3);
  return merge([g]);
}
// [x, y, z, よこ, たて, おく, むき] の ばしょに おく
function placed(geo, mat, list) {
  const mesh = new THREE.InstancedMesh(geo, mat, list.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3(), e = new THREE.Euler();
  const col = new THREE.Color();
  list.forEach(([x, y, z, sx, sy, sz, yaw], i) => {
    p.set(x, y, z);
    q.setFromEuler(e.set(0, yaw, 0));
    sc.set(sx, sy, sz);
    m.compose(p, q, sc);
    mesh.setMatrixAt(i, m);
    const t = 0.86 + hash2(Math.round(x * 16), Math.round(z * 16), 7) * 0.18;
    mesh.setColorAt(i, col.setRGB(t, t * 0.98, t * 0.95));
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere?.();
  return mesh;
}

// ───────────── き ─────────────
const LIGHT = new THREE.Vector3(-0.45, 0.8, 0.4).normalize();

function shadeFaces(geo, uOff, base = 0.55) {
  const pos = geo.getAttribute('position');
  const uv = geo.getAttribute('uv');
  const col = new Float32Array(pos.count * 3);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 3) {
    a.fromBufferAttribute(pos, i);
    b.fromBufferAttribute(pos, i + 1);
    c.fromBufferAttribute(pos, i + 2);
    n.subVectors(c, b).cross(new THREE.Vector3().subVectors(a, b)).normalize();
    const l = base + (1 - base) * Math.max(0, n.dot(LIGHT));
    for (let k = 0; k < 3; k++) col.set([l, l, l], (i + k) * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  for (let i = 0; i < uv.count; i++) uv.setX(i, uOff + uv.getX(i) / 3);
  return geo;
}

function merge(parts) {
  const g = newGeo();
  for (const p of parts) {
    g.pos.push(...p.getAttribute('position').array);
    g.uv.push(...p.getAttribute('uv').array);
    g.col.push(...p.getAttribute('color').array);
    p.dispose();
  }
  return toGeometry(g);
}

function treeGeometry() {
  const canopy = new THREE.IcosahedronGeometry(0.62, 0);
  canopy.scale(1, 0.92, 1);
  canopy.translate(0, 1.08, 0);
  const trunk = new THREE.CylinderGeometry(0.1, 0.14, 0.62, 5).toNonIndexed();
  trunk.translate(0, 0.31, 0);
  return merge([shadeFaces(canopy.index ? canopy.toNonIndexed() : canopy, 0), shadeFaces(trunk, 2 / 3, 0.5)]);
}

function pineGeometry() {
  const c1 = new THREE.ConeGeometry(0.56, 0.9, 6).toNonIndexed();
  c1.translate(0, 0.85, 0);
  const c2 = new THREE.ConeGeometry(0.4, 0.72, 6).toNonIndexed();
  c2.translate(0, 1.38, 0);
  const trunk = new THREE.CylinderGeometry(0.08, 0.12, 0.45, 5).toNonIndexed();
  trunk.translate(0, 0.22, 0);
  return merge([shadeFaces(c1, 1 / 3), shadeFaces(c2, 1 / 3), shadeFaces(trunk, 2 / 3, 0.5)]);
}

// ヤシの木（第4章）: すこし まがった みき・ヤシの み・たれさがる 7まいの 葉（葉の え は すきまが とうめい）
function palmGeometry() {
  const parts = [];
  const pts = [[0, 0], [0.03, 0.42], [0.1, 0.84], [0.2, 1.22]];
  for (let i = 0; i < 3; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    const seg = new THREE.CylinderGeometry(0.075 - i * 0.012, 0.095 - i * 0.012, Math.hypot(x1 - x0, y1 - y0), 6, 1, true).toNonIndexed();
    seg.rotateZ(-Math.atan2(x1 - x0, y1 - y0));
    seg.translate((x0 + x1) / 2, (y0 + y1) / 2, 0);
    parts.push(shadeFaces(seg, 2 / 3, 0.5));
  }
  for (const [dx, dz] of [[0.06, 0.05], [-0.05, 0.05], [0.01, -0.07]]) {
    const c = new THREE.IcosahedronGeometry(0.055, 0);
    c.translate(0.2 + dx, 1.15, dz);
    parts.push(shadeFaces(c, 1 / 3, 0.45));
  }
  const crown = new THREE.Vector3(0.2, 1.24, 0);
  const up = new THREE.Vector3(0, 1, 0);
  const pos = [], uv = [];
  const tri = (A, ua, B, ub, C, uc) => {
    // 上むきの めんに そろえる（下から 見ても おなじ 明るさ）
    const n = new THREE.Vector3().subVectors(C, B).cross(new THREE.Vector3().subVectors(A, B));
    if (n.y < 0) { [B, C] = [C, B]; [ub, uc] = [uc, ub]; }
    for (const [P, U] of [[A, ua], [B, ub], [C, uc]]) { pos.push(P.x, P.y, P.z); uv.push(U[0], U[1]); }
  };
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * Math.PI * 2 + 0.35;
    const dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
    const side = new THREE.Vector3(-dir.z, 0, dir.x);
    const len = 0.74 + (k % 3) * 0.07;
    const M = crown.clone().addScaledVector(dir, len * 0.46).addScaledVector(up, 0.13);
    const Tp = crown.clone().addScaledVector(dir, len).addScaledVector(up, -0.36);
    const S1 = M.clone().addScaledVector(side, 0.18).addScaledVector(up, -0.07);
    const S2 = M.clone().addScaledVector(side, -0.18).addScaledVector(up, -0.07);
    tri(crown, [0.5, 0], S1, [0, 0.5], M, [0.5, 0.5]);
    tri(crown, [0.5, 0], M, [0.5, 0.5], S2, [1, 0.5]);
    tri(M, [0.5, 0.5], S1, [0, 0.5], Tp, [0.5, 1]);
    tri(M, [0.5, 0.5], Tp, [0.5, 1], S2, [1, 0.5]);
  }
  const fg = new THREE.BufferGeometry();
  fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  fg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  parts.push(shadeFaces(fg, 0, 0.62));
  return merge(parts);
}

function instanced(geo, mat, list, zoff) {
  const mesh = new THREE.InstancedMesh(geo, mat, list.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  const e = new THREE.Euler();
  const col = new THREE.Color();
  list.forEach(([x, y], i) => {
    const r1 = hash2(x, y, 3), r2 = hash2(x, y, 7), r3 = hash2(x, y, 11);
    p.set(x + 0.5 + (r1 - 0.5) * 0.18, 0, y + zoff + (r2 - 0.5) * 0.14);
    q.setFromEuler(e.set(0, r3 * Math.PI * 2, 0));
    const k = 0.9 + r2 * 0.25;
    s.set(k, 0.92 + r1 * 0.2, k);
    m.compose(p, q, s);
    mesh.setMatrixAt(i, m);
    const t = 0.88 + r3 * 0.14;
    mesh.setColorAt(i, col.setRGB(t, t, t));
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere?.();
  return mesh;
}

