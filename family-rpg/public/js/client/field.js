// フィールド（あるく・はなす・みる）
import { SEE_NPC } from './render/see-through.js';
import { drawFogSea2d } from './render/fog-sea.js';
import { MAPS, isBlocked, effectiveTile, condOk, tileAt, onWater, slidesAt, bodyPoints, npcCovers, chokeAt } from '../shared/maps/index.js';
import { T, TILE_INFO } from '../shared/tiles.js';
import { PLACES } from '../shared/maps/overworld.js';
import { TS, tileCanvas, frameOf, prepareMap } from './render/tiles.js';
// 第150回: 第5部の 立って いる 物・草・大足あと（c15-scenery.js）・朝夕と 夜の 光・首長の 群れ
import { sceneObjs2D, scenePrints2D, shades2D, poolDips3D, C15A_STAND } from './render/c15-scenery.js';
import { c15Light, light2D } from './render/c15-light.js';
import { drawAir16, bathLamps } from './render/c16a-air.js';
import { drawFar16 } from './render/c16a-bg.js';
import { GroundLayer } from './render/ground-layer.js';
import { paleGround2D, paleNpc, palePick } from './render/c17c-pale.js';
import { drawC17 } from './render/c17c-air.js'; // 第159回 第3章 第3幕（番号の 大地・歌・光）
import { number17, parcel17 } from '../shared/maps/c17c-names.js';
import { drawB17 } from './render/c17b-air.js'; // 第159回 第3章 第2幕（ゆりかごの 灯り・庭の 空・白い 空）
import { drawAir18 } from './render/c18-air.js'; // 第173回 第6部
import { drawWall18, wallPad18 } from './render/c18-wall.js'; // 東の 海の 嵐の かべ
import { drawAir17 } from './render/c17a-air.js'; // 第159回: 鉄の森の 光
import { stepSnow16, snowOver2D } from './render/c16a-snow.js';
import { stepC16d, drawSteps2D } from './render/c16d-steps.js'; // 第158回: 光る 森の 足あと
import { herdShadow2D, herdObjs2D } from './render/c15-dino.js';
import { kingShadow2D, kingObjs2D } from './render/c15d-king.js'; // 第154回: フィールドを 歩く 大あごの王
import { paintHuman, npcOpts, paintSpecial, paintShip, paintSandShip, equipKey, CW, CH } from './render/chars.js';
import { heroCanvas, heroLookKey } from './render/hero.js';
// 第136回: 人の なめらかな うごき（8コマ・息・まばたき）と 絵の こまかさ
import { HeroCache } from './render/hero-cache.js';
import { heroFace } from './render/hero-preview.js';
import { turnOnly } from './turn-only.js';
import { shownEquip } from '../shared/look-equip.js';
import { monsterCanvas, bigNpcCanvas, bigNpcScale } from './render/monsters.js';
// より道 2.0: 手配の 魔物の 光（render/qv-art.js）
import { wantedCanvas } from './render/qv-art.js';
// 第142回 M: 人の 頭の 上の しるし（地図と 同じ 色と 形）
import { headMark } from './render/map-marks.js';
import { marksFor } from './quest-eyes.js';
import { MONSTERS } from '../shared/data/monsters.js';
// 第53回 D: 色ちがいの 仲間の 絵
import { colorMon } from '../shared/data/variants.js';
import { makeCanvas, ctxOf, shade, flipCanvas, flipCanvasV } from './render/pixel.js';
import { chestCanvas as chestCanvas3d } from './render/tex3d.js';
import { chestVanishes } from '../shared/data/fieldchests.js';
import { boardCanvas } from './render/boards.js';
import { el, toast } from './ui/dom.js';
import { syncTreasureGates } from './ui/treasure.js';
import { skyNpcSprite } from './render/sky-art.js';
import { wagonDraws } from './render/wagon.js';
import { prop18 } from './render/c18-props.js';
import { drawTreasureGlow } from './render/treasure-glow.js';
import { drawStairShine, tmFlagCanvas } from './render/tiles-tmap.js'; // 第142回 T: 宝の地図の 階段
import { Weather } from './render/weather.js';
import { flySpeed } from '../shared/data/sky.js';
import { timeFlag } from '../shared/world/clock.js';
import { SkyFx } from './render/sky-fx.js';
import { isWet } from '../shared/world/weather.js';
import { vehicleCanvas, vehicleFrames, vehicleShadow } from './render/vehicle-art.js';
import { MountCache, hasFine, isBroken } from './render/vehicle-fine-cache.js';
// 第138回: 魔物の こまかい 絵（render/mon-fine-cache.js）
import { breathWord } from './render/c16x-word.js';
import { shade17 } from './render/c17side-art.js'; // 第159回: ご先祖の 影
import { ice16 } from './render/c16side-art.js'; // 第158回: 氷の中の かげ
import { stepRace16 } from './c16side-view.js'; // 第158回: 溶岩すべり大会
import { longShade, LONG_3D, LONG_ALPHA } from './render/c14d-npc-x.js'; // 第148回 A役
import { MONS, monActor, standKind, standShut } from './render/mon-fine-cache.js';
import { grownRide } from './render/vehicle-fine-buddy.js'; // 第158回: 相棒が 5段めに 育ったら、乗った 時の 顔も
import { rideStage } from '../shared/world/c15a-steps.js';
import { mount15, speed15, stepC15d, hop15, coarseBuddy, kingHere } from './c15d-view.js'; // 第154回: 相棒の 背中・足音の 道の 王
import { rideShown, chosenVehicle } from '../shared/data/vehicles.js';
import { huntMatch } from './ui/sources.js';
// 第89回: とちゅうから 戦いに 入る きょり・自動追跡で 止まる きょり（サーバーと おなじ 数。shared/join-rule.js）
import { JOIN_NEAR, FOLLOW_STOP, JOIN_COOLDOWN_MS } from '../shared/join-rule.js';
// 第90回 A班: 第3部 第1章 第1幕の 光の輪の 絵・星の子の 連れ（client/c9a-light.js）
import { drawC9aDark2D, drawC9aDark3D, noteC9aSnap, drawC9aCraterFloor2D, drawC9aCraterGlow2D, drawC9aCrater3D } from './c9a-light.js';
import { C9A } from '../shared/maps/c9a-flags.js';
// 第91回 A班: 第3部 第1章 第2幕の 明かりを 広げる 探検・天じょうの かざり（client/c9b-light.js）
import { drawC9bDark2D, drawC9bDark3D, drawC9bShade2D, drawC9bDecor2D, drawC9bDecor3D, mapLit9b } from './c9b-light.js';
// 第92回 A班: 第3部 第1章 第3幕の 地下の川（くらやみ・いかだ）・さかさのピラミッド（向きの 見え方）（client/c9c-view.js）
import { noteC9cTheme, c9cOtherAlpha, c9cChestAlpha, raftAt9c, drawRaft2D, raftEntity9c, drawC9cDark2D, drawC9cDark3D, drawC9cFlip2D, drawC9cFlip3D } from './c9c-view.js';
// 第93回 A班: 第3部 第1章 第4幕の スピカと ふた手に（くらやみ・歌って いる スピカ・ひびきの石）（client/c9d-view.js）
import { noteC9dSnap, noteC9dStage, c9dSpicaLeft, c9dSingingSpica, drawC9dDark2D, drawC9dDark3D, drawC9dRing2D, drawC9dRing3D } from './c9d-view.js';
// 第94回 A班: 第3部 第2章 第1幕の 溶岩に 追われる・見はらし台（client/c10a-view.js）
import { noteC10aSnap, noteC10aStage, drawC10aLava2D, drawC10aLava3D, lavaShake10a, wideScale10a, drawC10aSpores } from './c10a-view.js';
// 第95回 A班: 第3部 第2章 第2幕の 水の 高さ・こっそり（client/c10b-view.js）
import { noteC10bSnap, noteC10bStage, c10bFieldFlag, drawC10bSneak2D, drawC10bSneak3D, drawC10bWater } from './c10b-view.js';
// 第97回 A班: 第3部 第2章 第3幕の 音の 橋・空の 小島（client/c10c-view.js）
import { noteC10cSnap, noteC10cStage, c10cFieldFlag, drawC10cSky } from './c10c-view.js';
// 第99回 A班: 第3部 第2章 第4幕の 星の 階段（雲の すき間の 小さな 世界・曲の gateStage。client/c10d-view.js）
import { noteC10dStage, drawC10dSky2D, drawC10dSky3D } from './c10d-view.js';
// 第100回 A班: 第3部 第3章 第1幕の ひとふで書きの 星座・星の海（client/c11a-view.js）・星の船の 絵
import { noteC11aSnap, noteC11aStage, c11aInput, drawC11a2D, drawC11a3D } from './c11a-view.js';
import { paintStarShip } from './render/c11a-npc-art.js';
// 第121回 A班: 大うずの 海で 乗る 家族の 船（第4部 第1章 第2幕）
import { paintFamilyShip } from './render/c12b-npc-art.js';
// 第102回 A班: 第3部 第3章 第2幕の おもてと うら（しるし・色と 明かり・ホタルの 助け・曲の sideStage。client/c11b-view.js）
import { noteC11bSnap, noteC11bStage, drawC11b2D, drawC11b3D } from './c11b-view.js';
// 第103回 A班: 第3部 第3章 第3幕の 相ぼうを 立たせる（台の 輪・アルゴル・見はりの カード・助け・曲の pairStage。client/c11c-view.js）
import { noteC11cSnap, noteC11cStage, c11cFieldFlag, c11cAlgolWalks, c11cAlgolOnPed, drawC11cFloor2D, drawC11c2D, drawC11c3D } from './c11c-view.js';
import { holdObj2D, holdEntity3D, holdFacing } from './hold-view.js';
// 第104回 A班: 第3部 第3章 第4幕の 音の 間（歌の 絵・鳴らした 台・じゅんが 光る・曲の towerStage。client/c11d-view.js）
import { FD_LIST } from '../shared/data/family-dungeon.js';
import { fdProp, isFdProp } from './render/fd-props.js'; // 家族ダンジョン
import { mysProp, isMysProp } from './render/mystery-props.js'; // 謎解きの扉
import { mysMan, isMysMan } from './render/mystery-face.js';
import { fdFieldMax } from './render/fd-art.js';
import { drawFdDark2D, drawFdDark3D, drawFdFace, drawFdRain } from './render/fd-dark.js';
import { noteQs, clearQs, updateQs, drawQs2D, addQs3D, drawQsPops, qsHides, qsBlocks, qsOpens, qsLook, drawLit2D, drawLit3D } from './qv-scene-view.js'; // 第142回 Q: サブクエストの その場で 遊ぶ 場面
import { noteC14c, lights14c } from './c14c-view.js'; // 第147回 A役: 第4部 第3章 第3幕の 明かり・組の ようす
import { updateTraps, trapSlowRate, noteTraps, drawTraps2D, drawTrapMarks } from './trap-view.js'; // 時間の わな: 合図・おそい・毒の しるし
import { notePlay18, play18FieldFlag, updatePlay18 } from './c18b-play.js'; // 第6部 第1章 第2幕の しかけ
import { notePlay18c, play18cFieldFlag, updatePlay18c, hop18, hopAt18, speed18c } from './c18c-play.js'; // 第3幕の しかけ
import { temp19 } from './render/c19a-story-props.js';
import { temp19b } from './render/c19b-story-props.js';
import { golden as gold19, notePlay19b, play19bFieldFlag, updatePlay19b, ground19b2D, objs19b2D, objs19b3D } from './c19b-play.js'; // 第2幕の しかけ
import { notePlay19, play19FieldFlag, updatePlay19, input19, quiet19, inBoat19, rides19, outRoom19, objs19_2D, objs19_3D } from './c19a-play.js'; // 第2章 第1幕の しかけ
import { notePlay18d, play18dFieldFlag, updatePlay18d, fallObjs2D, fallObjs3D, fuuraArt18 } from './c18d-play.js'; // 第4幕の しかけ
import { noteC11dSnap, noteC11dStage, drawC11d2D, drawC11d3D } from './c11d-view.js';
import { dishSeat, dishSprite, dishSpriteOf } from './dish-field.js'; // 第147回: わが家の一品
// 第150回: 第5部の 相棒（恐竜の 子。client/c15-view.js）
import { noteBuddy, buddyObjs2D, buddyObjs3D, buddyFacing } from './c15-view.js';
import { drawNames17 } from './render/c17d-names.js';
import { lookFit } from './render/look-fit.js'; // 第6部: 見せたい 物を 画面に 入れる カメラ
import { deckLook17, lookEarth17 } from './render/c17d-deck.js'; // 第159回: 星の 甲板へ 入った 時
import { updateFar, updateFace, stepTrail, trailSlow, trailGround2D, updateDrum, drift2D, far2D, HIDDEN15 } from './c15b-view.js'; // 第151回: 草の 道・太鼓の 方・流れる けしき
import { seaShade2D, SHADE_SPRITE } from './render/c15ax-shade.js';
// 第102回 M1班: 歩く 1フレーム・かどを すりぬける（Node の テストでも 回せる 形）
import { walkStep, nudgeStep } from './walk.js';
import { newPos, notePos, stepPos } from './mate-pos.js'; // 家族の いちを ならす
import { matesNow, mateHidden, stepWalk18 } from './mate-seat.js'; // 台本の 間の 家族の 立つ 所
import { followPace, faceKeep } from './follow-pace.js'; // 自動追跡の 歩く・走る
// 第64回 ⑥a: 赤く した 魔物の え（もとの え → 赤い え）
const huntTints = new WeakMap();

const SPEED = 4.6; // マス/びょう
const RUN = 1.35; // はしると この ばい（はやすぎない ように）
const SHIP = 1.25; // 船は すこし はやい
const ICE_SPEED = 7.2; // 氷の 上を すべる はやさ（マス/びょう）
const CART_SPEED = 7.5; // トロッコの はやさ（マス/びょう）
const RIDE_HOLD = 1200; // 乗り物の こまかい 絵が まだの 間、かわりの 絵を 出して おく 時間（ms。holdRide）
const FLOW_SPEED = 4.2; // 流れる 砂に 流される はやさ（マス/びょう。行き先が 目で おえる ように 歩くより ゆっくり）
// がめんの こまかさ（せかいの 1ドットを なんドットで かくか）
// 人・モンスターの え は res 4 なので、2D では がめんも 4ばいに する（がめんが おおきすぎる とき・2.5D の ときは 2）
const RES_LO = 2, RES_HI = 4;
const RES_HI_MAX_PX = 2.4e6; // これより おおきい がめんは 4ばいに しない（おそく なるので）
// 人の 絵を res 8 で 出す とき（render/hero-cache.js）は、がめんの ほんとうの 画素に そろえる（スマホなら 6ばい）
const RES_FINE_MAX = 8, RES_FINE_MAX_PX = 3.2e6;

// 2.5D で うすく 見せる 絵（切れて いる 家族・さかさのピラミッドの ちがう 向きの 家族と 宝箱）。faint … render/field3d.js が まるごと 消さない（第158回）
export const paleOf = (alpha) => (alpha < 1 ? { alpha, faint: true } : { alpha });

const spriteCache = new Map();
function charSprite(key, opts, dir, frame) {
  const k = `${key}|${dir}|${frame}`;
  let c = spriteCache.get(k);
  if (!c) {
    c = paintHuman(dir, frame, opts).toCanvas();
    spriteCache.set(k, c);
  }
  return c;
}
function specialSprite(kind, dir, frame) {
  const k = `sp:${kind}|${dir}|${frame}`;
  if (spriteCache.has(k)) return spriteCache.get(k);
  const p = paintSpecial(kind, dir, frame);
  const c = p ? p.toCanvas() : null;
  spriteCache.set(k, c);
  return c;
}
// 船（水の 上に いる ときの すがた。みぎむきは はんてん）
// kind … マップの 船（map.ship。第4章の 砂の海は 砂の船「すなかぜ号」'sand_ship'・第4部の 大うずの 海は 家族の 船 'family_ship'）
export function shipSprite(dir, frame, kind = null) {
  const k = `ship|${kind || ''}|${dir}|${frame}`;
  if (spriteCache.has(k)) return spriteCache.get(k);
  const paint = kind === 'sand_ship' ? paintSandShip : kind === 'star_ship' ? paintStarShip : kind === 'family_ship' ? paintFamilyShip : paintShip;
  let c = paint(dir === 'right' ? 'left' : dir, frame).toCanvas();
  if (dir === 'right') c = flipCanvas(c);
  spriteCache.set(k, c);
  return c;
}

// 夜に 光る もの（町の あかり・だんろ・さいだん・家の 入り口から もれる 光）と その 大きさ
const GLOW_WARM = [255, 224, 150]; // ランプの 色
const NIGHT_GLOW = { [T.LAMP]: 1, [T.FIREPLACE]: 1, [T.STAR_ALTAR]: 1, [T.DOOR]: 0.55, [T.C15A_FIRE]: 1.7, [T.C15A_PEARL]: 0.7, [T.C15C_LANTERN]: 1.3, [T.C15C_POT]: 1.4, [T.C15C_SPOT]: 1.7, [T.C16A_LAMP]: 1.3 };
// 第156回: 色の ついた 明かり（赤い 水しょう・氷の 水しょう・穴の 石）
const GLOW16 = { [T.C16A_REDGEM]: { r: 0.62, col: [255, 140, 90] }, [T.C16A_ICEGEM]: { r: 0.62, col: [130, 210, 255] }, [T.C16A_SHARD]: { r: 0.6, col: [190, 170, 255] } };

// 2.5D の 船は 水に すこし しずめる（かげ なし）
const SHIP3D = { lift: -0.26, shadow: false };
// 砂の船（すなかぜ号）の NPC は さんばしの はしの マス。え は その 先の 砂の 海に かく
const SAND_SHIP_DY = 0.85;

// 空を とぶ モンスター（フィールドで ふわふわ うかぶ）
const isFlying = (sp) => !!MONSTERS[sp]?.flying;

// 大きな NPC（ボス・たてもの）の 大きさ（'mon:<id>' は え の npc の あたい も つかう。render/monsters.js の bigNpcScale）
const BIG_SCALE = { goldoon_sleep: 0.6, lighthouse_dark: 1, lighthouse_lit: 1, storm_tower: 1, 'mon:c16b_dorodon~calm': 1, 'mon:c16c_mofu~calm': 1 };
const bigScale = (sprite) => BIG_SCALE[sprite] || bigNpcScale(sprite) || 0.5;

// eq: そうび（'ぶき,よろい,たて,あたま' か { weapon, armor, … }）。ないときは しょくぎょうの はじめの そうび
// 人（プレイヤー・なかま）は render/hero.js で こまかく かく。res 4: フィールド / res 8: 大きな みほん
export function playerSprite(look, job, dir, frame, eq, res = 4) {
  const ek = equipKey(eq, job);
  const ck = `h:${heroLookKey(look)}:${job}:${ek}|${dir}|${frame}|${res}`;
  let c = spriteCache.get(ck);
  if (!c) {
    c = heroCanvas(look, job, ek, dir, frame, res);
    spriteCache.set(ck, c);
  }
  return c;
}

// なかま（モンスターは ちいさい モンスターの え。みぎむきは はんてん）
// 大きな 魔物（ヴァルドラゴン など）も、ついてくる ときは 主人公を かくさない ように 24ドットまで
const monFlip = new WeakMap();
const monFlipV = new WeakMap();
export const FOLLOW_MAX = 24;
// 通った 道（o.trail。新しい ほうが 先）を、今の いち（o.x, o.y）から want マス もどった ところ（点の 間は なめらかに）
export function trailAt(o, want) {
  let acc = 0;
  let prev = { x: o.x, y: o.y, dir: o.dir };
  for (const p of o.trail) {
    const seg = Math.hypot(p.x - prev.x, p.y - prev.y);
    if (acc + seg >= want) {
      const k = seg > 1e-6 ? (want - acc) / seg : 1;
      return { x: prev.x + (p.x - prev.x) * k, y: prev.y + (p.y - prev.y) * k, dir: p.dir };
    }
    acc += seg;
    prev = p;
  }
  return o.trail.length ? o.trail[o.trail.length - 1] : { x: o.x, y: o.y, dir: o.dir };
}

// 第138回: こまかい 魔物の いまの コマ（ない・まだ・おそい きかいは null → これまでの 2コマの 絵）
//   mate … 仲間・さがして いる 主（まわりの 魔物が 多くても、絵の 場所が のこして ある）
const monSmall = (sp, lim, flip = false, seed = 0, mate = false) => (MONS.heroes?.res === 8 ? MONS.field(sp, lim, performance.now(), { flip, seed, mate }) : null);
// 地図の 上の 大きな すがた（ボス・洞窟の 主）
const monBig = (kind, k) => {
  const sp = kind.startsWith('mon:') ? kind.slice(4) : standKind(kind);
  if (!sp || MONS.heroes?.res !== 8) return null;
  return MONS.field(sp, 0, performance.now(), { scale: k, mate: true, only: standShut(sp) ? 6 : -1 });
};

export function followerSprite(f, dir, frame) {
  if (f.spica) return npcSprite('c9a_spica', dir, frame); // 第90回 A班: 星の子（フィールドだけの 連れ）
  if (f.algol) return npcSprite('algol', dir, frame); // 第103回 A班: アルゴル（はかりの 回ろうで いっしょに 歩く）
  if (f.mon) {
    const g = monSmall(f.mon, FOLLOW_MAX, dir === 'right', 0, true);
    if (g) return g;
    const c = monsterCanvas(f.mon, frame, FOLLOW_MAX);
    if (dir !== 'right') return c;
    let fc = monFlip.get(c);
    if (!fc) { fc = flipCanvas(c); monFlip.set(c, fc); }
    return fc;
  }
  return playerSprite(f.look, f.job, dir, frame, f.eq);
}

// メニューなどに だす かお（えの データURL）
const faceCache = new Map();
const faceKey = (f) => (f.mon ? `m:${f.mon}` : `h:${heroLookKey(f.look)}:${f.job}:${equipKey(f.eq, f.job)}`);
// 第137回 T: 長い 一覧（仲間 100・配合の 親 300）の かお。もう 描いて あれば URL、まだなら 「見える 所に 来たら 描く」関数（ui/dom.js の ListMenu）
export const faceLater = (f) => faceCache.get(faceKey(f)) || (() => faceURL(f));
export function faceURL(f) {
  const k = faceKey(f);
  let u = faceCache.get(k);
  if (!u) {
    // スマホ（画素比 2 以上）は こまかい 絵（第136回）。小さい 見出しでも 目と 髪が はっきり 見える。
    // 画素比 1 の PC では 30ドットくらいに つぶれるので これまでの 絵。#hero … style.css で なめらかに ちぢめる しるし
    const fine = !f.mon && (globalThis.devicePixelRatio || 1) >= 2;
    const c = fine ? heroFace(f.look, f.job, equipKey(f.eq, f.job)) : followerSprite(f, 'down', 0);
    try { u = c.toDataURL(); } catch { u = ''; }
    if (f.mon) fineFace(f.mon, k, u);
    if (fine && u) u += '#hero';
    faceCache.set(k, u);
  }
  return u;
}
// 魔物の かお: こまかい 絵が できたら、おぼえと 画面に 出て いる 絵を さしかえる
function fineFace(sp, k, old) {
  MONS.face(sp, FOLLOW_MAX, (c) => {
    let u = '';
    try { u = `${c.toDataURL()}#hero`; } catch { return; }
    if (faceCache.get(k) === u) return;
    faceCache.set(k, u);
    if (old) for (const im of document.querySelectorAll('img')) if (im.src === old) im.src = u;
  });
}
// 広間の 扉（fd_d_番_o_★_名前）: 丸い 窓に、その ダンジョンの 主の 絵を 重ねる（絵が できるまでは 窓だけ）
const doorCache = new Map();
function fdDoorSprite(kind) {
  if (kind.startsWith('fd_d_4_')) return fdProp(kind); // 謎解きの扉は 魔物を かさねない
  if (doorCache.has(kind)) return doorCache.get(kind);
  const base = fdProp(kind), art = kind.split('_')[3] === 'o' && kind.split('_')[2] !== '3' && FD_LIST[+kind.split('_')[2]]?.art, m = art && (monSmall(art, 34, false) || monsterCanvas(art, 0, true));
  if (!m) return base;
  const c = makeCanvas(base.width, base.height), x = c.getContext('2d'), r = base.res, k = Math.min(17 / m.width, 15.6 / m.height) * r;
  Object.assign(c, { res: r, sw: base.sw });
  x.drawImage(base, 0, 0); x.imageSmoothingEnabled = true;
  x.drawImage(m, 31 * r - m.width * k / 2, 47.4 * r - m.height * k, m.width * k, m.height * k);
  const q = m.getContext?.('2d')?.getImageData(m.width >> 2, m.height >> 1, m.width >> 1, 1).data;
  if (q && !q.some((v, i) => i % 4 === 3 && v)) return base; // まだ 描けて いない
  if (doorCache.size > 20) doorCache.clear();
  doorCache.set(kind, c);
  return c;
}
export function npcSprite(kind, dir, frame) {
  if (kind === 'c14dx_shade') return longShade(); // 第148回: 朝の 足もと
  if (kind.startsWith('c18x_') || kind.startsWith('c18on:')) return prop18(kind, frame, (k) => npcSprite(k, dir, frame)); // 第6部: 小さな 物・頭の 上に のせた 人
  if (kind.startsWith('gold19:')) return gold19(npcSprite(kind.slice(7), dir, frame)); // 第2章 第2幕: 台本の 残り足
  if (kind.startsWith('shade17:')) return shade17(kind, (k) => npcSprite(k, 'down', 0));
  if (kind.startsWith('ice16:')) return ice16(kind, (k) => npcSprite(k, 'down', 0));
  if (kind.startsWith('breath:')) return breathWord(kind.slice(7)); // 第157回: 息の 文字
  if (kind.startsWith('dishk:')) return dishSpriteOf(kind.slice(6)); // 第153回: 食べっこで もって いる 一品
  if (kind.startsWith('dish:')) return dishSprite(Number(kind.slice(5))); // 第147回: 祭りの 食卓の わが家の一品
  // 大鳥・夜の 人（render/sky-art.js）
  const sky = skyNpcSprite(kind, dir, frame);
  if (sky) return sky;
  // 魔物の すがたの 人（'mon:ID'。ペンギン騎士 など。第3章）
  if (kind === 'fd_box' || kind === 'fd_box_open') return chestCanvas3d(kind === 'fd_box_open'); // 家族ダンジョンの 宝箱
  if (kind.startsWith('fd_d_')) return fdDoorSprite(kind);
  if (kind.startsWith('fd_') && isFdProp(kind)) return fdProp(kind, performance.now()); // 家族ダンジョンの かざり・遊びの 物
  if (kind.startsWith('mys_') && isMysProp(kind)) return mysProp(kind, performance.now()); // 謎解きの扉の 部屋の物
  if (isMysMan(kind)) return mysMan(kind, dir, performance.now()); // 名探偵の 人
  if (kind.startsWith('monf:')) {
    const c = monActor(kind) || monsterCanvas(kind.slice(5).split('@')[0], 0, true);
    if (dir !== 'right' || !kind.startsWith('monf:c16')) return c; // 第157回: 走り回る 主は 右向きも
    let fc = monFlip.get(c);
    if (!fc) { fc = flipCanvas(c); fc.res = c.res; fc.sw = c.sw; monFlip.set(c, fc); }
    return fc;
  }
  if (kind.startsWith('mon:')) {
    const g = monSmall(kind.slice(4), fdFieldMax(kind.slice(4)), dir === 'right'); // 家族ダンジョンの 主は 大きく
    if (g) return g;
    const c = monsterCanvas(kind.slice(4), frame, true);
    if (dir !== 'right') return c;
    let fc = monFlip.get(c);
    if (!fc) { fc = flipCanvas(c); monFlip.set(c, fc); }
    return fc;
  }
  // 'monv:ID' … さかさまの 魔物（ひっくり返った ボス。台本の 役者だけ。第135回 F6）
  if (kind.startsWith('monv:')) {
    const c = (MONS.heroes?.res === 8 && MONS.field(kind.slice(5), 20, performance.now(), { mate: true, only: 0 })) || monsterCanvas(kind.slice(5), 0, true);
    let fc = monFlipV.get(c);
    if (!fc) { fc = flipCanvasV(c); monFlipV.set(c, fc); }
    return fc;
  }
  const o = npcOpts(kind);
  if (o) return charSprite(`n:${kind}`, o, dir, frame);
  const c = specialSprite(kind, dir, frame);
  if (!c && kind.startsWith('c19a_') && temp19(kind)) return npcSprite(temp19(kind), dir, frame); // 第6部 第2章: 絵が 入るまでの 仮の 人
  if (!c && /^c1[89][abcd]_/.test(kind) && temp19b(kind)) return npcSprite(temp19b(kind), dir, frame);
  if (c && !c.sw && /^c15[cd]?_/.test(kind)) c.sw = 8 + (c.width / (c.res || 1)) * (kind.startsWith('c15_buddy') ? 0.42 : 0.3); // 第150回: まわりの すきまが 広い 絵は、影を 足もとの はばに
  return c;
}

const ROOF = {
  red: ['#b8403a', '#8a2a26', '#d8605a'], blue: ['#3a64b0', '#264a8a', '#5a84d0'], green: ['#3a8a4a', '#276a36', '#5aaa6a'],
  purple: ['#6a4a9a', '#4e3478', '#8a6aba'], white: ['#d8d4e8', '#aaa6c0', '#f4f2ff'], orange: ['#d0782e', '#a45a1e', '#ec9a4e'],
  teal: ['#2a8a8a', '#1e6a6a', '#4aaaaa'], brown: ['#8a5a32', '#6a4222', '#aa7a4e'], pink: ['#d06a9a', '#aa4a7a', '#ec8aba'],
  // 第3章: 雪の つもった やね・鉱山の 町の 石の やね
  snow: ['#e4ecf8', '#a8b4c8', '#ffffff'], snowred: ['#b8403a', '#8a2a26', '#f4f8ff'], snowblue: ['#3a64b0', '#264a8a', '#f4f8ff'],
  snowgreen: ['#3a7a5a', '#26583e', '#f4f8ff'], slate: ['#5a6078', '#3a3e52', '#8a90b0'], rust: ['#9a5a3a', '#6a3a22', '#c88a5a'],
  // 第4章: 砂の国（日干しれんがの 白っぽい やね・赤い かわらの やね・布の やね）
  sand: ['#d8b47a', '#a8844a', '#f0d6a2'], clay: ['#c8703a', '#9a4e22', '#e8986a'], canvas: ['#e8dcc4', '#bba98a', '#fff4e0'],
};

// 2D の 足もとの かげ: SHADE_BAR より 広い 絵（大きな 魔物・相棒・乗り物・馬車）は、横線に 見えない ように ふちの やわらかい だ円（第158回）
//   だ円の 絵は 1まいだけ 作り、のばして つかう。ふつうの 人（はば 8）は これまでの 四角の まま
const SHADE_BAR = 12;
let shadeArt = null;
function softShade() {
  if (shadeArt) return shadeArt;
  const c = makeCanvas(128, 64), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [at, a] of [[0, 0.26], [0.55, 0.24], [0.8, 0.12], [0.93, 0.03], [1, 0]]) g.addColorStop(at, `rgba(0,0,0,${a})`);
  x.scale(1, 0.5);
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  c.res = 99; // drawFine が いつも なめらかに のばす
  return (shadeArt = c);
}

export class Field {
  constructor(game) {
    this.game = game;
    this.canvas = document.getElementById('field');
    this.ctx = ctxOf(this.canvas);
    this.labelsEl = document.getElementById('labels');
    this.me = { x: 0, y: 0, dir: 'down', moving: false, trail: [], anim: 0 };
    this.others = new Map();
    this.syms = new Map();
    // フィールドに ランダムに 出る 宝箱（サーバーの snap の fc）
    this.fchests = [];
    this.actors = new Map();
    this.npcState = new Map();
    this.labels = new Map();
    this.bubbles = [];
    this.explored = {};
    this.exploredDirty = false;
    this.nightOverride = null;
    this.shakeT = 0;
    this.moveTimer = 0;
    this.lastSent = { x: 0, y: 0 };
    this.touchCooldown = new Map();
    this.hideGuests = false;
    this.followSeats = null;
    this.scriptHidden = new Set(); // イベント中に けした NPC（マップを かえると もどる）
    this.leaderCrumbs = [];
    this.darkCanvas = makeCanvas(64, 64);
    this.roofCache = new Map();
    this.time = 0;
    this.r3d = null;
    this.view = '2d';
    this.heroes = new HeroCache();
    this.mounts = new MountCache(this.heroes);
    MONS.attach(this.heroes);
    // 氷の 上を すべっている（{ dx, dy, tx, ty }）・トロッコに のっている
    this.slide = null;
    this.riding = null;
    // 流れる 砂に 流されている（{ tx, ty }。第4章の ピラミッド 3階）
    this.flow = null;
    this.hideMe = false;
    this.stageView = null; // 芸の 舞台（台本の 'stage'）
    // 雪・ふぶき・火の粉（render/weather.js）
    this.weather = new Weather();
    // 第143回: 雨・霧・風・虹（時計と 地方の 天気。render/sky-fx.js）
    this.skyFx = new SkyFx(this);
    this.skyFx.say = (text) => toast(text);
    addEventListener('resize', () => this.resize());
    this.resize();
  }

  // ───────────── 2D / 2.5D ─────────────
  static webgl2() {
    try {
      const c = document.createElement('canvas');
      return !!(window.WebGL2RenderingContext && c.getContext('webgl2'));
    } catch {
      return false;
    }
  }

  savedView() {
    let v = null;
    try { v = localStorage.getItem('kizuna_view'); } catch { /* */ }
    if (v === '2d') return '2d';
    return Field.webgl2() ? '3d' : '2d';
  }

  async setView(mode, save = false) {
    if (save) { try { localStorage.setItem('kizuna_view', mode); } catch { /* */ } }
    const cv = document.getElementById('field3d');
    if (mode === '3d' && Field.webgl2() && cv) {
      if (!this.r3d) {
        try {
          const { Field3D } = await import('./render/field3d.js');
          this.r3d = new Field3D(this, cv);
        } catch (e) {
          console.warn('2.5Dにできませんでした', e);
          this.r3d = null;
          mode = '2d';
        }
      }
    } else mode = '2d';
    if (mode === '2d' && this.r3d) {
      this.r3d.dispose();
      this.r3d = null;
    }
    if (this.view !== mode) this.heroes.clear(); // 2D と 2.5D で 絵の しまい方が ちがう
    this.view = mode;
    this.resize();
    if (cv) cv.hidden = mode !== '3d';
    document.body.classList.toggle('view3d', mode === '3d');
    return mode;
  }

  resize() {
    const w = innerWidth, h = innerHeight;
    const minDim = Math.min(w, h);
    this.scale = Math.max(2, Math.floor(minDim / (16 * 13)));
    if (Math.min(w, h) / this.scale < 16 * 9) this.scale = Math.max(1, this.scale - 1);
    if (this.far15d) this.scale = Math.max(1, Math.round(this.scale * 0.75)); // 第154回: 相棒の 背中・足音の 道
    this.scale = wideScale10a(this, this.scale); // 第94回 A班: 見はらし台で 広く 引く
    this.vw = Math.ceil(w / this.scale);
    this.vh = Math.ceil(h / this.scale);
    // 人の ドット絵が こまかい（res 4）ので、がめんも こまかく かく。ざひょうは これまでと おなじ
    // （2.5D の ときは うえに かさねる しるし だけ なので 2 で よい）
    const dpr = window.devicePixelRatio || 1;
    const hi = this.view !== '3d' && !this.resCap && this.scale * dpr >= 3 && this.vw * this.vh * RES_HI * RES_HI <= RES_HI_MAX_PX;
    this.res = hi ? RES_HI : RES_LO;
    if (this.view !== '3d') {
      this.heroes.sharper = this.scale * dpr > RES_HI;
      if (hi && this.heroes.sharpAllowed()) {
        for (let r = Math.min(RES_FINE_MAX, Math.floor(this.scale * dpr)); r > RES_HI; r--) {
          if (this.vw * this.vh * r * r > RES_FINE_MAX_PX) continue;
          this.res = r;
          break;
        }
      }
      this.heroes.setDotPx(this.res);
    }
    this.canvas.width = this.vw * this.res;
    this.canvas.height = this.vh * this.res;
    this.ctx = ctxOf(this.canvas);
    this.ctx.setTransform(this.res, 0, 0, this.res, 0, 0);
    this.darkCanvas.width = this.vw;
    this.darkCanvas.height = this.vh;
  }

  // ───────────── マップ ─────────────
  setMap(mapId, x, y, dir) {
    const changed = this.mapId !== mapId;
    syncTreasureGates(this.game); // 見つけた 宝の地図の 穴
    this.mapId = mapId;
    this.map = MAPS[mapId];
    prepareMap(this.map);
    this.me.x = x;
    this.me.y = y;
    this.me.dir = dir || this.me.dir;
    this.me.trail = [];
    this.stageView = null; this.mateSeat = null;
    this.leaderCrumbs = [];
    this.slide = null;
    this.flow = null;
    if (changed) {
      this.scriptHidden.clear();
      this.syms.clear();
      this.fchests = [];
      this.others.clear();
      this.npcState.clear();
      this.actors.clear();
      clearQs(this);
      for (const n of this.map.npcs) this.npcState.set(n.id, { x: n.x + 0.5, y: n.y + 0.5, dir: n.dir, t: Math.random() * 2000, hx: n.x + 0.5, hy: n.y + 0.5, moving: false });
      this.loadExplored();
      this.heroes.settle();
    }
    this.lastArea = null;
    this.snapCamera();
  }

  snapCamera() {
    this.cam = this.targetCam();
  }

  // カメラが 見る 所: だいほんの ['look', x, y] の 間は その 場所・遊びの 場面では 相手の ほうへ すこし
  viewAt() { return lookFit(this, lookEarth17(this)) || qsLook(this) || deckLook17(this) || hopAt18(this) || this.me; }

  targetCam() {
    const mw = this.map.w * TS, mh = this.map.h * TS;
    const at = this.viewAt();
    let cx = at.x * TS - this.vw / 2;
    let cy = (at.y - 0.5) * TS - this.vh / 2;
    // 第93回 A班: map.camPadR … 右の はしで カメラを その マス数 だけ 外へ 出せる（地下の川の 岸。主人公が 右の ボタンの 下に かくれない）
    const padR = ((this.map.camPadR || 0) + wallPad18(this)) * TS;
    if (mw > this.vw) cx = Math.max(0, Math.min(mw - this.vw + padR, cx)); else cx = (mw - this.vw) / 2;
    if (mh > this.vh) cy = Math.max(0, Math.min(mh - this.vh, cy)); else cy = (mh - this.vh) / 2;
    return { x: cx, y: cy };
  }

  // 世界の フラグ（人の いち・橋・とびら など）。さそわれて 手伝っている ときは リーダーの ものがたりの 世界
  hasFlag(f) {
    // 夜の あいだ（夜だけ 出る 人・夜は 家に 帰る 人）・お日さまの むき（'@noon' など。第4章の オベリスクの 影）
    // 第92回 A班: '@flip' … 自分の 向きが さかさ（さかさのピラミッド。人ごと）
    if (f === '@flip') return !!this.game.me?.c9cFlip;
    // 第95回 A班: '@w0'〜'@w2' … パーティーの 水の 高さ（水鏡の うら）・'@&a&b' … a と b の 両方（client/c10b-view.js）
    if (f[0] === '@') { const r = c10bFieldFlag(this, f, (x) => this.hasFlag(x)); if (r !== undefined) return r; }
    // 第97回 A班: '@br<すき間>:<色>' … パーティーの 音の 橋（空の 小島。client/c10c-view.js）
    if (f[0] === '@') { const r = c10cFieldFlag(this, f); if (r !== undefined) return r; }
    // 第103回 A班: '@cf<g>'・'@lb<g>' … パーティーの アルゴルと 家族の 台（はかりの 回ろう。client/c11c-view.js）
    if (f[0] === '@') { const r = c11cFieldFlag(this, f); if (r !== undefined) return r; }
    if (f[0] === '@') { const r = play19FieldFlag(this, f) ?? play19bFieldFlag(this, f) ?? play18FieldFlag(this, f) ?? play18cFieldFlag(this, f) ?? play18dFieldFlag(this, f); if (r !== undefined) return r; } // 第6部: つり合いの かご
    if (f === '@rain') return isWet(this.skyFx.w?.kind) && this.skyFx.w.k > 0.3; // 第143回: 今 いる 所が 雨
    if (f[0] === '@') return this.game.sky ? timeFlag(f, this.game.sky.frac()) : false;
    const world = this.game.worldFlagSet;
    if (world && this.game.visitingLeader()) return world.has(f);
    const c = this.game.me;
    return !!c?.flags?.[f];
  }

  gateFlag(f) {
    return this.hasFlag(f);
  }

  // 芸の 舞台: 客席（box）の 中に いる 物は かくす。人（sid）は、芸を する 人の ほかは どこに いても かくす。
  //   絵だけ（あたり判定・話しかける 相手は かわらない。芸の 間は だれも 動けない）
  offStage(x, y, sid = null) {
    if (outRoom19(this.map, x, y)) return true;
    const v = this.stageView;
    if (!v) return false;
    if (sid !== null && v.by && sid !== v.by) return true;
    const [x0, y0, x1, y1] = v.box;
    return x >= x0 && x <= x1 && y >= y0 && y <= y1;
  }

  npcVisible(n) {
    if (this.scriptHidden.has(n.id) || qsHides(this, n.id)) return false;
    if (!condOk(n.show, (f) => this.hasFlag(f))) return false;
    if (n.dish !== undefined && !dishSeat(n.dish, this.game.me)) return false; // 第147回: まだ 一品の ない 席
    if (n.id === 'star_stone') return !this.hasFlag('p_attack') || this.hasFlag('c1_clear');
    return true;
  }

  // ───────────── あたり判定 ─────────────
  // pass: この 人たちは とおれる（いま 体が 重なっている 人から はなれる とき）
  solidAt(tx, ty, forNpc = null, pass = null) {
    if ((isBlocked(this.map, tx, ty, (f) => this.gateFlag(f)) && !qsOpens(this, tx, ty)) || qsBlocks(this, tx, ty)) return true;
    const key = ty * this.map.w + tx;
    const ch = this.map.chestAt.get(key);
    if (ch && condOk(ch.show, (f) => this.hasFlag(f)) && !this.chestGone(ch)) return true;
    for (const n of this.map.npcs) {
      if (!n.solid || n === forNpc || pass?.has(n) || !this.npcVisible(n)) continue;
      const s = this.npcState.get(n.id);
      if (s && npcCovers(n, s.x, s.y, tx, ty)) return true;
    }
    return false;
  }

  // 自分の 体が (x, y) に 入れるか
  boxFree(x, y) {
    if (this.followAuto && this.warpBlocks(x, y)) return false;
    const pass = this.leavingNpcs(x, y);
    const under = this.stuckTiles();
    return bodyPoints(x, y).every(([px, py]) => {
      const tx = Math.floor(px), ty = Math.floor(py);
      return under.has(ty * this.map.w + tx) || !this.solidAt(tx, ty, null, pass);
    });
  }

  // 第71回: (x, y) の マスが 出入り口で、今 いる マスでは ない（ついていく ときは よける）
  warpBlocks(x, y) {
    const w = this.map.w, k = Math.floor(y) * w + Math.floor(x);
    return k !== Math.floor(this.me.y) * w + Math.floor(this.me.x) && !!this.map.warpAt?.has(k);
  }

  // いま 体が 重なっている、とおれない マス（立っている 所で 炎の 柱が ふき上がった など）。
  // そこからは 出ていける（重なった まま 動けなく ならないように。新しく 入る マスは いつもどおり しらべる）
  stuckTiles() {
    const me = this.me, out = new Set();
    if (!me || !this.map) return out;
    for (const [px, py] of bodyPoints(me.x, me.y)) {
      const tx = Math.floor(px), ty = Math.floor(py);
      if (isBlocked(this.map, tx, ty, (f) => this.gateFlag(f)) || qsBlocks(this, tx, ty)) out.add(ty * this.map.w + tx);
    }
    return out;
  }

  // いま 体が 重なっている 人（目を覚ました ところに 人が いた・歩く 人が 来た など）。
  // その 人からは はなれる ほうへ だけ 歩ける（重なった まま 動けなく ならないように。近づく ほうへは とおれない）
  leavingNpcs(x, y) {
    const me = this.me;
    let out = null, pts = null;
    for (const n of this.map.npcs) {
      if (!n.solid) continue;
      const s = this.npcState.get(n.id);
      if (!s || Math.abs(s.x - me.x) > 3 || Math.abs(s.y - me.y) > 3 || !this.npcVisible(n)) continue;
      pts ||= bodyPoints(me.x, me.y);
      if (!pts.some(([px, py]) => npcCovers(n, s.x, s.y, Math.floor(px), Math.floor(py)))) continue;
      if (Math.hypot(x - s.x, y - s.y) > Math.hypot(me.x - s.x, me.y - s.y)) (out ||= new Set()).add(n);
    }
    return out;
  }

  // ───────────── まいフレーム ─────────────
  update(dt, controls) {
    this.time += dt;
    this.lastDt = dt;
    const sec = dt / 1000;
    const me = this.me;
    // じぶんの いどう
    let { x: ix, y: iy } = controls.dir;
    const sky = this.game.sky;
    const flying = !!sky?.flying;
    const race = stepRace16(this, dt, controls); // 第158回: カメの 背中（窓が 開いて いても、川は 進む）
    const canMove = controls.canMove && !sky?.blocksMove() && !race && !this.qs?.h?.z && !turnOnly(this, controls, ix, iy); // z … 目を 回して いる（家族ダンジョンの 鬼ごっこ）
    if (!canMove || this.riding) { ix = 0; iy = 0; }
    // 第100回 A班: 星座の 星の 上で 線の 向きを 入れた → うかんで 進む（client/c11a-view.js）
    if (c11aInput(this, ix, iy, canMove)) { ix = 0; iy = 0; }
    // ついていく（リーダーの とおった みちを たどる。はなれたら はしって おいつく）
    let run = !!controls.run, pace = 1;
    // 第71回: ついていく あいだは 出入り口（階だん など）を ふまない（リーダーは 階だんの 上に つく ように なった。
    // リーダーが 出入り口を とおれば サーバーが いっしょに つれていく。world.js の warpFollowers）
    this.followAuto = false;
    if (canMove && ix === 0 && iy === 0 && this.game.follow) {
      const d = this.followStep(dt);
      if (d) { ix = d.x; iy = d.y; pace = run ? Math.min(1, d.pace) : d.pace / (d.far ? RUN : 1); run = run || d.far; this.followAuto = true; }
    } else { this.followStuck = 0; this.followSt = null; }
    [ix, iy] = input19(this, ix, iy, canMove); if (inBoat19(this)) run = false; // 第6部 第2章: 舟に 乗って いる
    const mag = Math.min(1, Math.hypot(ix, iy));
    // 氷（すべる）: ついていく ときは リーダーの 足あとを そのまま 歩く（すべらない）
    const iceOn = !flying && !(this.game.follow && this.leaderPos());
    if (this.riding) {
      // トロッコ（だいほんの えんしゅつ）
      this.rideStep(sec);
      me.moving = false;
      me.running = false;
    } else if (iceOn && this.slide) {
      // すべっている あいだは とまれない（だいほん・たたかいの あいだは まつ）
      if (canMove) this.slideStep(sec);
      me.moving = false;
      me.running = false;
    } else if (iceOn && (this.flow || (canMove && this.startFlow()))) {
      // 流れる 砂: 流されている あいだは 歩けない（だいほん・たたかいの あいだは まつ）
      if (canMove) this.flowStep(sec);
      me.moving = false;
      me.running = false;
    } else {
      me.moving = mag > 0.05;
      me.running = me.moving && run;
    }
    if (me.moving && !this.riding && !(iceOn && (this.slide || this.flow))) {
      if (this.followAuto) me.dir = faceKeep(me.dir, ix, iy);
      else if (Math.abs(ix) > Math.abs(iy)) me.dir = ix > 0 ? 'right' : 'left';
      else me.dir = iy > 0 ? 'down' : 'up';
      const d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[me.dir];
      const onIce = iceOn && this.isIce(Math.floor(me.x), Math.floor(me.y));
      if (onIce) {
        // 氷の 上で とまっている: むいた ほうへ すべりだす（すぐ前が かべなら むきだけ かえる）
        if (!this.solidAt(Math.floor(me.x) + d[0], Math.floor(me.y) + d[1])) this.startSlide(d[0], d[1]);
        me.moving = false;
      } else {
        const sp = SPEED * sec * (mag > 0.4 ? 1 : 0.6) * (run ? RUN : 1) * pace * (flying ? flySpeed(this.game.me?.flags) : this.isOnWater(me.x, me.y) ? SHIP : trailSlow(this, me.x, me.y) * speed15(this) * speed18c(this)) * (flying ? 1 : trapSlowRate(this));
        let moved = false;
        // 大鳥で とんでいる ときは マップの はし まで どこでも（sky.js）
        if (flying) {
          const nx = me.x + (ix / (Math.hypot(ix, iy) || 1)) * sp;
          const ny = me.y + (iy / (Math.hypot(ix, iy) || 1)) * sp;
          moved = sky.flyStep(me, nx, ny, iy, dt);
        }
        // 横 → たての じゅんに 歩く・かどを すりぬける（第102回 M1班: 左右も 上下と 同じに・ななめ 30° くらい まで。client/walk.js）
        else moved = walkStep((x, y) => this.boxFree(x, y), me, ix, iy, sp);
        if (moved) this.pushTrail(me);
        // 氷に 足を のせた: その まま すべりだす
        if (moved && iceOn && this.isIce(Math.floor(me.x), Math.floor(me.y))) this.startSlide(d[0], d[1]);
      }
    }
    // しゃしんきの いち
    const tc = this.targetCam();
    this.cam.x += (tc.x - this.cam.x) * Math.min(1, sec * 10);
    this.cam.y += (tc.y - this.cam.y) * Math.min(1, sec * 10);
    if (Math.abs(tc.x - this.cam.x) > 200 || Math.abs(tc.y - this.cam.y) > 200) this.cam = tc;
    // ほかの プレイヤー
    const at = performance.now();
    for (const o of this.others.values()) if (stepPos(o, at, dt)) this.pushTrail(o);
    for (const s of this.syms.values()) {
      const k = Math.min(1, sec * 9);
      s.x += (s.tx - s.x) * k;
      s.y += (s.ty - s.y) * k;
    }
    this.updateNpcs(dt);
    this.updateActors(dt);
    updateQs(this, dt);
    stepTrail(this); updateDrum(this); updateFace(this, dt); updateFar(this, dt); // 第151回
    stepC15d(this, dt); // 第154回
    stepWalk18(this, sec); // 第6部: 家族が 1人ずつ 選んだ 所へ 歩く
    // サーバーへ いちを おくる
    this.moveTimer -= dt;
    const tileChanged = Math.floor(me.x) !== Math.floor(this.lastSent.x) || Math.floor(me.y) !== Math.floor(this.lastSent.y);
    if (!quiet19(this) && ((this.moveTimer <= 0 && (Math.abs(me.x - this.lastSent.x) > 0.01 || Math.abs(me.y - this.lastSent.y) > 0.01 || this.lastSent.moving !== me.moving || this.lastSent.running !== !!me.running || !this.lastSent.follow !== !this.game.follow)) || tileChanged)) { // follow … 止まった まま「ついていく」を かえた 時も 知らせる
      this.moveTimer = 100;
      this.lastSent = { x: me.x, y: me.y, moving: me.moving, running: !!me.running, follow: !!this.game.follow };
      // run … 走っている（ほかの 人に 乗り物の 絵を 見せる。第37回）
      this.game.net.send({ t: 'move', x: +me.x.toFixed(3), y: +me.y.toFixed(3), dir: me.dir, moving: me.moving, run: !!me.running, seq: this.game.posSeq, follow: !!this.game.follow, at: Math.round(at) }); // at … この 画面の 時計（ほかの 画面で なめらかに つなぐ。mate-pos.js）
    }
    // モンスターに ふれた？・たたかっている なかまの ところに きた？
    if (canMove && !flying) {
      this.checkJoin();
      this.checkTouch();
    }
    this.reveal();
    if (this.shakeT > 0) this.shakeT -= dt;
    updateTraps(this, dt);
    updatePlay18(this); updatePlay18c(this, canMove); updatePlay18d(this, dt); updatePlay19(this, dt); updatePlay19b(this, dt);
  }

  // かどを すりぬけやすくする（client/walk.js の nudgeStep。pref … 先に ためす ずれの 向き）
  nudge(axis, me, dirSign, sp, pref = 0) {
    return nudgeStep((x, y) => this.boxFree(x, y), axis, me, dirSign, sp, pref);
  }

  // ───────────── 氷（第3章）─────────────
  // すべる きまり（ポケモンの 氷の ゆかと おなじ）:
  //  ・氷の マスに 入ると、むいた ほうへ 1マスずつ すべる
  //  ・つぎの マスが かべ・岩・人・宝箱 なら その マスで とまる。氷では ない ゆかに 着いたら とまる
  //  ・すべっている あいだは 向きを かえられない
  // マップの しかけは test/ch3-puzzles.test.js が 「どこで とまっても 入口へ もどれる」ことを たしかめる
  isIce(tx, ty) {
    return slidesAt(this.map, tx, ty, (f) => this.gateFlag(f));
  }

  startSlide(dx, dy) {
    this.slide = { dx, dy, tx: Math.floor(this.me.x), ty: Math.floor(this.me.y) };
  }

  slideStep(sec) {
    const s = this.slide, me = this.me;
    let budget = ICE_SPEED * sec;
    for (let guard = 0; guard < 8 && budget > 0 && this.slide; guard++) {
      const gx = s.tx + 0.5, gy = s.ty + 0.5;
      const dx = gx - me.x, dy = gy - me.y, d = Math.hypot(dx, dy);
      if (d > budget) {
        me.x += (dx / d) * budget;
        me.y += (dy / d) * budget;
        budget = 0;
        break;
      }
      me.x = gx;
      me.y = gy;
      budget -= d;
      // マスの まんなかに 着いた: ゆかなら とまる・前が ふさがって いたら とまる
      if (!this.isIce(s.tx, s.ty) || this.solidAt(s.tx + s.dx, s.ty + s.dy)) {
        this.slide = null;
        break;
      }
      s.tx += s.dx;
      s.ty += s.dy;
    }
    this.pushTrail(me);
  }

  // ───────────── 流れる 砂（第4章 Step 4。ピラミッド 3階の ありじごく）─────────────
  // 流される きまり（shared/maps/flow.js の carry と おなじ）:
  //  ・流れる 砂の マスに 立つと、その マスの 矢じるしの むきへ 1マスずつ 流される（とちゅうで 曲がる ことも ある）
  //  ・流れる 砂では ない ゆかに 着いたら とまる。流れの 先が かべなら、その マスで とまる（そこからは 歩ける）
  //  ・ありじごく（ワープの マス）に 着くと、サーバーが 下の 階へ おとす
  flowDir(tx, ty) {
    return TILE_INFO[effectiveTile(this.map, tx, ty, (f) => this.gateFlag(f))]?.flow || null;
  }

  startFlow() {
    const tx = Math.floor(this.me.x), ty = Math.floor(this.me.y);
    const d = this.flowDir(tx, ty);
    if (!d || this.solidAt(tx + d[0], ty + d[1])) return false;
    this.flow = { tx, ty };
    return true;
  }

  flowStep(sec) {
    const s = this.flow, me = this.me;
    let budget = FLOW_SPEED * sec;
    for (let guard = 0; guard < 8 && budget > 0 && this.flow; guard++) {
      const gx = s.tx + 0.5, gy = s.ty + 0.5;
      const dx = gx - me.x, dy = gy - me.y, d = Math.hypot(dx, dy);
      if (d > budget) {
        me.x += (dx / d) * budget;
        me.y += (dy / d) * budget;
        budget = 0;
        break;
      }
      me.x = gx;
      me.y = gy;
      budget -= d;
      // マスの まんなかに 着いた: その マスの 流れの むきへ（流れが ない・先が ふさがって いたら とまる）
      const f = this.flowDir(s.tx, s.ty);
      if (!f || this.solidAt(s.tx + f[0], s.ty + f[1])) {
        this.flow = null;
        break;
      }
      s.tx += f[0];
      s.ty += f[1];
    }
    this.pushTrail(me);
  }

  // ───────────── トロッコ（第3章。だいほんの ['ride', [[x, y], ...]]）─────────────
  // by … 'flower' 大きな 花で とぶ・'vine' つるで わたる・'splash' 水に 落ちて もどる（第153回。トロッコの 絵なし・高く 上がる）
  ride(points, speed = CART_SPEED, by = null) {
    return new Promise((resolve) => {
      this.slide = null;
      this.flow = null;
      const L = [this.me, ...points.map(([x, y]) => ({ x, y }))];
      this.riding = { pts: points.map(([x, y]) => ({ x, y })), speed, resolve, by, gone: 0, len: L.slice(1).reduce((a, p, i) => a + Math.hypot(p.x - L[i].x, p.y - L[i].y), 0) || 1 };
    });
  }

  // とんで いる 高さ（マス）
  rideLift() {
    const r = this.riding; if (!r?.by) return 0;
    const t = Math.min(1, r.gone / r.len);
    return r.by === 'vine' ? Math.min(1, t * 8, (1 - t) * 8) * (1.5 - Math.sin(t * Math.PI) * 0.7) : Math.sin(t * Math.PI) * (r.by === 'flower' ? Math.min(5, 2 + r.len * 0.3) : 1);
  }

  rideStep(sec) {
    const r = this.riding, me = this.me;
    let budget = r.speed * sec;
    r.gone += budget;
    while (budget > 0 && r.pts.length) {
      const g = r.pts[0];
      const dx = g.x - me.x, dy = g.y - me.y, d = Math.hypot(dx, dy);
      if (d > 0.001) me.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
      if (d > budget) {
        me.x += (dx / d) * budget;
        me.y += (dy / d) * budget;
        budget = 0;
      } else {
        me.x = g.x;
        me.y = g.y;
        budget -= d;
        r.pts.shift();
      }
    }
    this.pushTrail(me);
    if (!r.pts.length) {
      this.riding = null;
      r.resolve();
    }
  }

  pushTrail(o) {
    const last = o.trail[0];
    if (!last || Math.hypot(last.x - o.x, last.y - o.y) >= 0.12) {
      o.trail.unshift({ x: o.x, y: o.y, dir: o.dir || 'down' });
      if (o.trail.length > 60) o.trail.pop();
    }
  }

  leaderPos() {
    const p = this.game.party;
    if (!p || p.leader === this.game.sid) return null;
    const o = this.others.get(p.leader);
    return o || null;
  }

  // リーダーの とおった ばしょ（パンくず）を たどって あるく。つまったら みちを さがす
  followStep(dt) {
    const leader = this.leaderPos();
    const tr = this.leaderCrumbs;
    const me = this.me;
    if (!leader) { tr.length = 0; return null; }
    // リーダーが たたかっていても そばへ いく（ちかづけば とちゅうから さんか）
    const dl = Math.hypot(leader.x - me.x, leader.y - me.y);
    if (dl > 45) return null;
    // 近づいたら 止まる（さかい目に はばを もたせる。follow-pace.js）
    const st = this.followSt || (this.followSt = { on: false, far: false });
    const pace = followPace(st, dl, RUN);
    if (!pace) { tr.length = 0; this.followStuck = 0; this.followLast = null; return null; }
    // もう とおりすぎた パンくずは すてる
    let k = -1;
    for (let i = tr.length - 1; i >= 0; i--) if (Math.hypot(tr[i].x - me.x, tr[i].y - me.y) < 0.55) { k = i; break; }
    if (k >= 0) tr.splice(0, k + 1);
    // つまっている？
    const moved = this.followLast ? Math.hypot(me.x - this.followLast.x, me.y - this.followLast.y) : 1;
    this.followLast = { x: me.x, y: me.y };
    this.followStuck = moved < dt * 0.0006 ? (this.followStuck || 0) + dt : 0;
    if (this.followStuck > 450) {
      this.followStuck = 0;
      const path = this.findPath(Math.floor(me.x), Math.floor(me.y), Math.floor(leader.x), Math.floor(leader.y));
      if (path) tr.splice(0, tr.length, ...path.slice(1).map(([x, y]) => ({ x: x + 0.5, y: y + 0.5 })));
    }
    const t = tr[0] || leader;
    const dx = t.x - me.x, dy = t.y - me.y;
    const d = Math.hypot(dx, dy) || 1;
    return { x: dx / d, y: dy / d, far: st.far, pace };
  }

  // タイルの みちさがし（ちかい ところ だけ）
  findPath(sx, sy, tx, ty, limit = 2500) {
    const w = this.map.w;
    const key = (x, y) => y * w + x;
    const prev = new Map([[key(sx, sy), null]]);
    const q = [[sx, sy]];
    let head = 0;
    while (head < q.length && prev.size < limit) {
      const [x, y] = q[head++];
      if (x === tx && y === ty) {
        const out = [];
        let c = [x, y];
        while (c) { out.unshift(c); c = prev.get(key(c[0], c[1])); }
        return out;
      }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= this.map.h) continue;
        const k = key(nx, ny);
        if (prev.has(k)) continue;
        if (!(nx === tx && ny === ty) && (this.solidAt(nx, ny) || this.map.warpAt?.has(k))) continue;
        prev.set(k, [x, y]);
        q.push([nx, ny]);
      }
    }
    return null;
  }

  // たたかっている なかまに ちかづいたら さんかする
  // 第89回: きょりは サーバーと おなじ（JOIN_NEAR）。自動追跡で 止まる 所（FOLLOW_STOP）からでも 入れる
  checkJoin() {
    const myParty = this.game.party?.id;
    if (!myParty) return;
    const now = performance.now();
    if (now < (this.joinCooldown || 0)) return;
    for (const o of this.others.values()) {
      if (!o.battle || o.partyId !== myParty) continue;
      if (Math.hypot((o.tx ?? o.x) - this.me.x, (o.ty ?? o.y) - this.me.y) <= JOIN_NEAR) { // 見えて いる 所（少し 前）では なく、とどいた 今の 所で
        this.joinCooldown = now + JOIN_COOLDOWN_MS;
        this.game.net.send({ t: 'joinBattle', sid: o.sid });
        return;
      }
    }
  }

  checkTouch() {
    const me = this.me;
    if (this.game.invulnUntil > performance.now()) return;
    for (const s of this.syms.values()) {
      if (s.zz) continue; // 眠って いる（第6部）
      if (Math.hypot(s.x - me.x, s.y - 0.1 - me.y) < 0.75) {
        const last = this.touchCooldown.get(s.id) || 0;
        if (performance.now() - last < 800) continue;
        this.touchCooldown.set(s.id, performance.now());
        this.game.net.send({ t: 'touch', id: s.id });
      }
    }
  }

  updateNpcs(dt) {
    for (const n of this.map.npcs) {
      const s = this.npcState.get(n.id);
      if (!s) continue;
      s.anim = (s.anim || 0) + dt;
      if (!n.wander || this.game.busy || s.talking) continue;
      s.t -= dt;
      if (s.t <= 0) {
        s.t = 1200 + Math.random() * 2600;
        if (Math.random() < 0.45) { s.moving = false; continue; }
        const dirs = [['up', 0, -1], ['down', 0, 1], ['left', -1, 0], ['right', 1, 0]];
        const [d, dx, dy] = dirs[Math.floor(Math.random() * 4)];
        const tx = Math.floor(s.x) + dx, ty = Math.floor(s.y) + dy;
        if (Math.abs(tx + 0.5 - s.hx) > n.wander || Math.abs(ty + 0.5 - s.hy) > n.wander) { s.moving = false; continue; }
        // 自分の 体が かかっている マスには 入らない
        const onMe = bodyPoints(this.me.x, this.me.y).some(([px, py]) => Math.floor(px) === tx && Math.floor(py) === ty);
        if (isBlocked(this.map, tx, ty, () => true) || onMe || chokeAt(this.map, tx, ty) || this.map.chestAt.has(ty * this.map.w + tx)) { s.moving = false; continue; }
        s.dir = d;
        s.goal = { x: tx + 0.5, y: ty + 0.5 };
        s.moving = true;
      }
      if (s.moving && s.goal) {
        const sp = 1.6 * dt / 1000;
        const dx = s.goal.x - s.x, dy = s.goal.y - s.y;
        const d = Math.hypot(dx, dy);
        if (d < sp) { s.x = s.goal.x; s.y = s.goal.y; s.moving = false; s.goal = null; }
        else { s.x += dx / d * sp; s.y += dy / d * sp; }
      }
    }
  }

  // ───────────── えんしゅつの ひとたち ─────────────
  //   lift … 地面からの 高さ（マス）・scale … 大きさ・shadow: false … かげなし（第135回 F3: 凧・とぶ ページ・地面の 糸 など）
  spawnActor(id, o) {
    this.actors.set(id, { id, sprite: o.sprite, x: o.x, y: o.y, dir: o.dir || 'down', path: [], moving: false, lift: o.lift || 0, scale: o.scale || 1, shadow: o.shadow !== false, live: o.live || null, ...(o.front ? { front: o.front } : {}) }); // front … 2.5D で 後ろの 壁より 手前に 出す（背の 高い ボス。大きさと 所は かわらない。render/field3d.js）
  }
  removeActor(id) { this.actors.delete(id); }
  faceActor(id, dir) {
    const a = this.actors.get(id);
    if (a) a.dir = dir;
    else if (id === 'me') this.me.dir = dir;
  }
  // path … [[x, y], …] か [[x, y, 高さ], …]・opt … { speed 1びょうに 何マス, keepDir 向きを かえない }
  moveActor(id, path, opt = null) {
    const a = this.actors.get(id);
    if (!a) return Promise.resolve();
    // 前の 動きを まって いる 台本が あれば、そこで 終わりに する（ずっと まつ ことが ない ように）
    a.onDone?.();
    return new Promise((resolve) => {
      a.path = path.map(([x, y, lift]) => ({ x, y, lift: lift ?? a.lift ?? 0 }));
      a.speed = opt?.speed || 0;
      a.keepDir = !!opt?.keepDir;
      a.onDone = resolve;
      a.moving = true;
    });
  }
  // 動いて いる とちゅうの 役者・トロッコを、道の おわりへ（戦いの 間は field.update が 止まるので、戦いが 始まる 時に よぶ。まって いる 台本も 進む）
  finishMoves() {
    for (const a of this.actors.values()) {
      const e = a.path?.[a.path.length - 1];
      if (e) { a.x = e.x; a.y = e.y; a.lift = e.lift ?? a.lift; }
      a.path = [];
      a.moving = false;
      const done = a.onDone;
      a.onDone = null;
      done?.();
    }
    const r = this.riding;
    if (r) {
      const e = r.pts[r.pts.length - 1];
      if (e) { this.me.x = e.x; this.me.y = e.y; }
      this.riding = null;
      r.resolve?.();
    }
  }
  // 台本の 人・物の 小さな 動き（actor の live。だまって いる 間も 止まって 見えない ように。第147回 A役）
  //   light … ふわふわ ゆれる 光・breath … ゆっくり 息を する・steam … のぼって いく 湯気
  liveLift(a) {
    if (!a.live) return a.lift || 0;
    if (a.live === 'held') return (a.lift || 0) / (this.view === '3d' ? 0.574 : 1); // 第3章: 立てた 絵（王）の 手に のる 物。2.5D でも 画面での 高さを そろえる
    if (String(a.live).startsWith('up:')) return (a.lift || 0) + Number(a.live.slice(3)) / (this.view === '3d' ? 0.574 : 1) + Math.sin(this.time / 435) * 0.11; // 第3章: 'up:N' … lift の 上に、画面での 高さで N マス（ぼうしに のる 竜の子・空へ 上る 川）。2D でも 2.5D でも 同じ 所に 見える
    const t = this.time / 1000 + a.id.length * 1.7 + a.id.charCodeAt(a.id.length - 1) * 0.37;
    return (a.lift || 0) + (a.live === 'light' ? Math.sin(t * 2.3) * 0.11 : a.live === 'steam' ? (t * 0.55 % 1) * 0.6 : Math.max(0, Math.sin(t * 1.9)) * 0.05);
  }
  updateActors(dt) {
    for (const a of this.actors.values()) {
      if (!a.moving) continue;
      const g = a.path[0];
      if (!g) {
        a.moving = false;
        const done = a.onDone;
        a.onDone = null;
        done?.();
        continue;
      }
      const sp = (a.speed || 3.2) * dt / 1000;
      const dx = g.x - a.x, dy = g.y - a.y;
      const dl = g.lift - (a.lift || 0);
      const d = Math.hypot(dx, dy, dl);
      if (a.keepDir) { /* 向きは そのまま */ } else if (Math.abs(dx) > Math.abs(dy)) a.dir = dx > 0 ? 'right' : 'left'; else if (Math.abs(dy) > 0.01) a.dir = dy > 0 ? 'down' : 'up';
      if (d <= sp) { a.x = g.x; a.y = g.y; a.lift = g.lift; a.path.shift(); }
      else { a.x += dx / d * sp; a.y += dy / d * sp; a.lift = (a.lift || 0) + dl / d * sp; }
    }
  }

  // ───────────── サーバーからの じょうほう ─────────────
  noteOthers(players) {
    const seen = new Set(), now = performance.now();
    for (const p of players) {
      seen.add(p.sid);
      let o = this.others.get(p.sid);
      if (!o) {
        o = { sid: p.sid, x: p.x, y: p.y, trail: [], sm: newPos(p.x, p.y), dir: p.dir, moving: !!p.mv };
        this.others.set(p.sid, o);
      }
      Object.assign(o, { name: p.name, look: p.look, job: p.job, eq: p.eq, tx: p.x, ty: p.y, battle: !!p.b, away: !!p.aw, far: !!p.far, partyId: p.pid, fl: p.fl || [], air: !!p.air, ride: !!p.ride, wg: !!p.wg });
      notePos(o, p, now); // いち・向き・足・乗り物の 絵は そろえて 少し 前の ようすを 出す（mate-pos.js）
      o.mt = p.mt || null; // のりもの（'dragon' … 星の竜。sky.js）
      o.bd = p.bd || 0; // 第150回: 第5部の 相棒（大きさ）
      o.po = !!p.po; // わなの 毒
      o.fp = !!p.fp; // 第92回 A班: さかさのピラミッドで さかさ（client/c9c-view.js）
      // リーダーの とおった みちを おぼえる（ついていく ため）
      if (this.game.follow && p.sid === this.game.party?.leader) {
        const tr = this.leaderCrumbs;
        const last = tr[tr.length - 1];
        // 第71回: 出入り口（階だんの 上に ついた リーダーの 足もと など）は パンくずに しない
        const onWarp = this.map.warpAt?.has(Math.floor(p.y) * this.map.w + Math.floor(p.x));
        if (!onWarp && (!last || Math.hypot(last.x - p.x, last.y - p.y) > 0.5)) {
          tr.push({ x: p.x, y: p.y });
          if (tr.length > 240) tr.shift();
        }
      }
    }
    for (const sid of [...this.others.keys()]) if (!seen.has(sid)) this.others.delete(sid);
  }

  onSnap(msg) {
    const mates = matesNow(this, this.lastSnap = msg);
    if (msg.map !== this.mapId) { if (mates) this.noteOthers(mates); return; }
    noteC9aSnap(this, msg.c9a); // 第90回 A班: 光の輪（パーティーの 明かり）
    noteC9dSnap(this, msg.c9d); // 第93回 A班: スピカと ふた手に
    noteC10aSnap(this, msg.c10); // 第94回 A班: 溶岩に 追われる
    noteC10bSnap(this, msg.c10b); // 第95回 A班: 水の 高さ・こっそり
    noteC10cSnap(this, msg.c10c); // 第97回 A班: 音の 橋
    noteC11aSnap(this, msg.c11a); // 第100回 A班: ひとふで書きの 星座
    noteC11bSnap(this, msg.c11b); // 第102回 A班: ホタルの 助け
    noteC11cSnap(this, msg.c11c); // 第103回 A班: アルゴルの 台・家族の 台・見はりの カード・助け
    noteC11dSnap(this, msg.c11d); // 第104回 A班: 音の 間
    noteQs(this, msg.qs);
    noteC14c(this, msg.c14); // 第147回 A役: 四つの 国の 組の ようす
    noteBuddy(this, msg); // 第150回: 相棒
    noteTraps(this, msg.tr); // 時間の わな
    notePlay18(this, msg.sc18); // 第6部: つり合いの かご
    notePlay18c(this, msg.sc18c); notePlay18d(this, msg.sc18d); notePlay19(this, msg.sc19); notePlay19b(this, msg.sc19b); // 第3幕・第4幕・第2章
    if (msg.fc) this.fchests = msg.fc.map(([id, x, y]) => ({ id, x, y }));
    this.noteOthers(mates);
    const seenS = new Set();
    for (const s of msg.syms) {
      seenS.add(s.id);
      let o = this.syms.get(s.id);
      if (!o) {
        o = { id: s.id, x: s.x, y: s.y };
        this.syms.set(s.id, o);
      }
      Object.assign(o, { sp: parcel17(this.map, s, (k) => this.hasFlag(k)), tx: s.x, ty: s.y, dir: s.dir, st: s.st, gs: s.gs || null, w: s.w || null, zz: s.zz || 0 });
    }
    for (const id of [...this.syms.keys()]) if (!seenS.has(id)) this.syms.delete(id);
  }

  // ───────────── しらべる ─────────────
  interact() {
    // 空の 上では おりる
    if (this.game.sky?.flying) {
      this.game.sky.land();
      return true;
    }
    const me = this.me;
    if (this.qs?.h?.dm && !this.game.busy) this.game.audio.sfx('c15c_tap'); // 第153回: 自分の 太鼓は すぐ 鳴る
    const d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[me.dir];
    const fx = me.x + d[0] * 0.75, fy = me.y - 0.12 + d[1] * 0.75;
    const tx = Math.floor(fx), ty = Math.floor(fy);
    // ひと
    const npc = this.npcNear(fx, fy) || (TILE_INFO[tileAt(this.map, tx, ty)]?.talkThrough ? this.npcNear(fx + d[0], fy + d[1]) : null);
    if (npc) {
      const s = this.npcState.get(npc.id);
      if (s && !npc.big && !['none', 'flower', 'starstone', 'windstone', 'firestone', 'spring', 'ship', 'slot', 'minecart', 'snowman', 'sand_ship', 'rudder'].includes(npc.sprite)) {
        s.dir = { up: 'down', down: 'up', left: 'right', right: 'left' }[me.dir];
        s.moving = false;
        s.goal = null;
      }
      this.game.net.send({ t: 'interact', kind: 'npc', id: npc.id });
      return true;
    }
    if (holdFacing(this, fx, fy)) { this.game.net.send({ t: 'interact', kind: 'hold' }); return true; } // 石の 上で 待って いる 仲間
    if (buddyFacing(this, fx, fy)) { this.game.net.send({ t: 'interact', kind: 'buddy' }); return true; } // 第150回: 相棒と 遊ぶ
    this.game.net.send({ t: 'interact', kind: 'tile', x: tx, y: ty });
    return true;
  }

  npcNear(x, y) {
    let best = null, bd = 1.25;
    for (const n of this.map.npcs) {
      if (n.deco || !this.npcVisible(n)) continue; // deco … かざり（光の すじ・糸・空の 凧 など。第135回 F3。話せない）。影だけ 消す 人は noShadow（第145回）
      const s = this.npcState.get(n.id);
      const r = n.big ? 1.9 : n.dish !== undefined ? 1.25 : 0.85; // 第147回: 食卓の 料理は 絵が 大きいので、少し 横からでも
      const d = Math.hypot(s.x - x, s.y - 0.2 - y);
      if (d < r && d < (n.big ? 1.9 : bd)) {
        best = n;
        bd = d;
      }
    }
    return best;
  }

  // ───────────── きりの マップ（たんさく） ─────────────
  loadExplored() {
    const m = this.map;
    // 第91回 A班: 大地の下は「行った 所」を 取らない（地図は 柱の 明るさ。client/c9b-light.js の mapLit9b）
    if (m.noExplore) { this.explored[m.id] = null; return; }
    const n = Math.ceil((m.w * m.h) / 8);
    let bits = new Uint8Array(n);
    const saved = this.game.me?.explored?.[m.id];
    if (saved) {
      try {
        const bin = atob(saved);
        for (let i = 0; i < Math.min(n, bin.length); i++) bits[i] = bin.charCodeAt(i);
      } catch { /* */ }
    }
    this.explored[m.id] = bits;
  }

  reveal() {
    const bits = this.explored[this.mapId];
    if (!bits) return;
    const m = this.map;
    const cx = Math.floor(this.me.x), cy = Math.floor(this.me.y);
    if (this.lastReveal && this.lastReveal[0] === cx && this.lastReveal[1] === cy && this.lastReveal[2] === this.mapId) return;
    this.lastReveal = [cx, cy, this.mapId];
    const R = m.kind === 'dungeon' ? 5 : 8;
    for (let y = cy - R; y <= cy + R; y++) {
      for (let x = cx - R; x <= cx + R; x++) {
        if (x < 0 || y < 0 || x >= m.w || y >= m.h) continue;
        if ((x - cx) ** 2 + (y - cy) ** 2 > R * R) continue;
        const i = y * m.w + x;
        if (!(bits[i >> 3] & (1 << (i & 7)))) {
          bits[i >> 3] |= 1 << (i & 7);
          this.exploredDirty = true;
        }
      }
    }
  }

  isExplored(x, y) {
    // 第93回 A班: ふたごの道・星のはかばは 地図を 全部 見せる（c9dShowAll）
    if (this.map?.noExplore) return this.map.c9dShowAll ? true : mapLit9b(this, x, y);
    const bits = this.explored[this.mapId];
    if (!bits) return true;
    const i = y * this.map.w + x;
    return !!(bits[i >> 3] & (1 << (i & 7)));
  }

  exploredB64() {
    const bits = this.explored[this.mapId];
    let s = '';
    for (let i = 0; i < bits.length; i++) s += String.fromCharCode(bits[i]);
    return btoa(s);
  }

  // 夕ぐれの 色（第5章 Step 7。影の城が うかんだ あとの クモイ地方: map.dusk = { flag, color }。昼でも 夕方くらいの 色に）
  drawDusk(ctx) {
    const d = this.map?.dusk;
    // until … その フラグが たつと 晴れる（第5章 Step 9。ソリトゥスを たおした あと）
    // flag が ない ときは いつも（第6章の 千年前の マップの うすい セピアの まく）
    // then … until の フラグが たった あとの 色（第125回 A班: よいやみ村に 明かりが ともった あと。ない ときは 晴れる）
    if (!d || (d.flag && !this.hasFlag(d.flag))) return;
    const after = !!(d.until && this.hasFlag(d.until));
    if (after && !d.then) return;
    ctx.fillStyle = after ? d.then : d.color;
    ctx.fillRect(0, 0, this.vw, this.vh);
  }

  // 人の 気もち（n.moods = [[フラグ, 'sabishii'], …]。その フラグの 間は 絵の 名前に うしろを つける。第146回 A班）
  moodOf(n) {
    if (n.fuura18) return fuuraArt18(this, n); // 第4幕: 前を 歩く フウラ
    const m = n.moods?.find(([f]) => this.hasFlag(f));
    return m ? `${n.sprite}_${m[1]}` : n.sprite;
  }

  // ───────────── よる ─────────────
  // くらさ: サーバーの 時計（パーティーの 時間。shared/world/clock.js）。どうくつ・塔の 中は かわらない
  nightAlpha() {
    if (this.nightOverride !== null) return this.nightOverride === 'dusk' ? 0 : this.nightOverride ? 0.5 : 0; // 'dusk' の 色は c15-light.js
    if (this.nightMap18) return 0.5; // 第6部: 物語の 夜（client/c18d-play.js）
    if (this.map.fdNight) return this.qs?.dk ? 0 : 0.42; // 夜の遊園地（家族ダンジョン）
    if (this.map.nightWhen && this.hasFlag(this.map.nightWhen)) return 0.5; // その しるしの 間は いつも 夜（50年前の 村の 夕方から。第146回 A班）
    if ((this.map.kind !== 'field' && !this.map.dayNight19) || this.map.ride15) return 0; // 朝の 草の 海（ride15）は いつも 朝。夜は 台本の 場面（nightOverride）だけ
    return (this.game.sky?.darkness() || 0) * 0.5;
  }

  // 夜に 光る 場所（map.nightGlow = [{ x, y, r, flag, col }]。flag … たってから・col … 色〈[赤, 緑, 青]。ない 時は ランプの 色〉。第140回 A班）
  glowOf(x, y) {
    const g = this.map.nightGlow?.find((q) => q.x === x && q.y === y);
    if (g) return !g.flag || this.hasFlag(g.flag) ? g : null;
    const id = this.map.tiles[y * this.map.w + x], c = GLOW16[id];
    return c && !(this.map.gates.length && effectiveTile(this.map, x, y, (f) => this.gateFlag(f)) !== id) ? c : null; // かわった マス（丘の 下に なった 石）は 光らない
  }
  glowAt(x, y) { const g = this.glowOf(x, y); return g ? g.r || 1 : 0; }
  glowColor(x, y) { return this.glowOf(x, y)?.col || GLOW_WARM; }
  // 第5部: 画面の 中の 明かり（render/c15-light.js）。P … せかい → 画面
  c15Lamps(P) {
    const m = this.map, out = [], me = this.me;
    const gate = (f) => this.gateFlag(f);
    for (let y = Math.max(0, Math.floor(me.y - 16)); y <= Math.min(m.h - 1, me.y + 20); y++) for (let x = Math.max(0, Math.floor(me.x - 20)); x <= Math.min(m.w - 1, me.x + 20); x++) {
      const id = m.gates.length ? effectiveTile(m, x, y, gate) : m.tiles[y * m.w + x], r = (id === T.C15C_SPOT && m.night15 ? 0 : NIGHT_GLOW[id]) || this.glowAt(x, y);
      if (!r) continue;
      const p = P(x + 0.5, y + 0.8, (!NIGHT_GLOW[id] && this.glowOf(x, y)?.up) || 0.4); // up … 高い 所の 明かり（ただいま号の まど。第159回）
      out.push({ x: p.x, y: p.y, r: 3.4 * r * p.k, col: NIGHT_GLOW[id] ? null : this.glowOf(x, y)?.col });
    }
    if (m.land16) bathLamps(this, P, out); // 第156回: 夜の 湯
    for (const [x, y, r] of this.qs?.glow || []) { const p = P(x, y, 0.4); out.push({ x: p.x, y: p.y, r: r * p.k, col: null }); } // 第151回: 遊びの 場面の 明かり
    return out;
  }

  // ───────────── かく ─────────────
  // 2D が おそい きかいでは がめんの こまかさを 2 に もどす（150コマの うち 3/4 が 28ms より おそい とき）
  watchSpeed() {
    // こまかい がめん（人の 絵 res 8）で おそい → まず 4 に もどす
    if (this.heroes.watch(this.lastDt || 0)) return this.resize();
    if (this.res !== RES_HI) return;
    this.speedN = (this.speedN || 0) + 1;
    if ((this.lastDt || 0) > 28) this.slowN = (this.slowN || 0) + 1;
    if (this.speedN < 150) return;
    if (this.slowN > 112) {
      this.resCap = true;
      this.resize();
    }
    this.speedN = 0;
    this.slowN = 0;
  }

  // 第144回: 装備の 画面（ui/gear-screen.js の .gs）が スマホの 画面を ぜんぶ おおって いる 間は、うしろの 絵を かかない（なめらかに・電池）
  covered() {
    return innerWidth <= 1000 && innerHeight <= 880 && !!document.querySelector('.gs');
  }

  render() {
    noteC9cTheme(this); // 第92回 A班: さかさの 時は 天じょうの 色・曲の flipStage
    noteC9dStage(this); // 第93回 A班: 曲の apartStage・songStage
    noteC10aStage(this); // 第94回 A班: 曲の lavaStage
    noteC10bStage(this); // 第95回 A班: 曲の waterStage・alertStage
    noteC10cStage(this); // 第97回 A班: 曲の bridgeStage
    noteC10dStage(this); // 第99回 A班: 曲の gateStage
    noteC11aStage(this); // 第100回 A班: 曲の conStage
    noteC11bStage(this); // 第102回 A班: 曲の sideStage
    noteC11cStage(this); // 第103回 A班: 曲の pairStage
    noteC11dStage(this); // 第104回 A班: 曲の towerStage
    this.heroes.tick();
    if (this.map) this.skyFx.update(this.lastDt || 16);
    if (this.covered()) return;
    stepSnow16(this, this.lastDt || 16); // 第156回: さかい目で 体の 半分に 雪
    if (this.map?.steps16 || this.stepMem16 || this.runs16?.length) stepC16d(this); // 第158回
    if (this.r3d && this.map) return this.render3d();
    this.watchSpeed();
    const ctx = this.ctx;
    const m = this.map;
    if (!m) return;
    const t = this.time;
    let camX = Math.round(this.cam.x), camY = Math.round(this.cam.y + lavaShake10a(this)); // 第94回 A班: 溶岩が 近いと ゆれる
    if (this.shakeT > 0) {
      camX += Math.round((Math.random() - 0.5) * 6);
      camY += Math.round((Math.random() - 0.5) * 6);
    }
    const bg = m.bg2d || (m.kind === 'dungeon' ? '#0a0806' : '#1c3d6e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, this.vw, this.vh);
    const pick = m.c15 ? palePick(this, bg) : null; // 第159回: 番号の 大地（色の ない マスは、紙の 色の 写しで）
    if (m.drift) drift2D(this, ctx, camX, camY, this.vw, this.vh, !!pick); else if (m.far15) far2D(ctx, camX, camY, this.vw, this.vh, !!pick); // 第151回: 首長の 背中・高い 岩の 下
    const r = prepareMap(m);
    const x0 = Math.max(0, Math.floor(camX / TS)), y0 = Math.max(0, Math.floor(camY / TS));
    const x1 = Math.min(m.w - 1, Math.floor((camX + this.vw) / TS)), y1 = Math.min(m.h - 1, Math.floor((camY + this.vh) / TS));
    const gate = (f) => this.gateFlag(f);
    const tileAt = (x, y, pick) => {
      const i = y * m.w + x;
      let id = m.gates.length ? effectiveTile(m, x, y, gate) : m.tiles[i];
      if ((m.drift && HIDDEN15.has(id)) || id === T.C15B_BELOW) return null; // 第151回: 下の けしきが 見える
      if (r.under && C15A_STAND.has(id)) id = r.under[i]; // 第150回: 立って いる 物の 下は まわりの 地面
      const c = tileCanvas(id, r.variant[i], frameOf(id, t), r.mask[i], m.theme);
      return pick ? pick(c, i) : c;
    };
    const layer = (this.ground2 ||= new GroundLayer()).fit(this.vw, this.vh);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) layer.put(x, y, tileAt(x, y, pick));
    layer.draw(ctx, camX, camY, x0, y0, x1, y1);
    const cell = (x, y, pick) => { const c = tileAt(x, y, pick); if (c) ctx.drawImage(c, x * TS - camX, y * TS - camY); };
    if (m.c15) paleGround2D(this, ctx, camX, camY, x0, y0, x1, y1, cell, bg); // 第159回: 番号の 大地
    drawTraps2D(this, ctx, camX, camY, x0, y0, x1, y1, (x, y) => tileCanvas(effectiveTile(m, x, y, gate), r.variant[y * m.w + x], 0, r.mask[y * m.w + x], m.theme)); // 時間の わなの 合図
    if (m.play19b) ground19b2D(this, ctx, camX, camY); // 第6部 第2章 第2幕: 板・うすい 床
    if (m.fogSea) drawFogSea2d(ctx, m, camX, camY, this.vw, this.vh, t, this.resCap, (f) => this.hasFlag(f)); // 第140回 A班: 谷の 霧の海
    if (m.prints) scenePrints2D(this, ctx, camX, camY, this.vw, this.vh); // 第150回: 大足あと
    if (this.stepMem16 || this.runs16?.length) drawSteps2D(this, ctx, camX, camY, this.vw, this.vh); // 第158回: 光る 足あと
    if (m.trail) trailGround2D(this, ctx, camX, camY, this.vw, this.vh); // 第151回: かき分けた 道
    if (m.herd) herdShadow2D(this, ctx, camX, camY, this.vw); // 第150回: 大恐竜の 群れの 影
    if (kingHere(this)) kingShadow2D(this, ctx, camX, camY, this.vw); // 第154回
    this.skyFx.ground2D(ctx, camX, camY, x0, y0, x1, y1); // 第143回: 水たまり・波紋・虹
    // きらきら
    if (m.sparkles) {
      const now = Date.now();
      for (const sp of m.sparkles) {
        if (sp.x < x0 - 1 || sp.x > x1 + 1 || sp.y < y0 - 1 || sp.y > y1 + 1) continue;
        const last = this.game.me?.sparkles?.[sp.id] || 0;
        if (now - last < 20 * 60 * 1000) continue;
        // いつも 見える（大きく・小さく またたく）
        const ph = Math.floor(t / 170 + sp.x) % 6;
        const L = ph === 1 || ph === 4 ? 5 : ph === 0 || ph === 3 ? 4 : 3;
        const px = sp.x * TS + 8 - camX, py = sp.y * TS + 8 - camY;
        ctx.fillStyle = ph % 2 ? '#ffffff' : '#fff6b0';
        ctx.fillRect(px - 1, py - L, 2, L * 2);
        ctx.fillRect(px - L, py - 1, L * 2, 2);
        if (L === 5) {
          ctx.fillStyle = '#fff6b0';
          for (const [dx, dy] of [[-3, -3], [2, -3], [-3, 2], [2, 2]]) ctx.fillRect(px + dx, py + dy, 1, 1);
        }
      }
    }
    if (m.c15) seaShade2D(this, ctx, camX, camY); // 第150回: 船の 下を 通る 影
    if (m.c9aCrater) drawC9aCraterFloor2D(this, camX, camY); // 第90回 A班: ながれ星のくぼ地の ゆか
    if (m.c9bDecor) drawC9bShade2D(this, camX, camY); // 第91回 A班: 天じょうの かざりの かげ
    if (m.c11c) drawC11cFloor2D(this, camX, camY); // 第103回 A班: かげの 台の 輪
    // 宝の地図の 場所（まだ ほっていない）: 赤むらさきの 光の 柱（きらきらと ちがう 色）
    for (const sp of this.treasureSpots()) {
      if (sp.x < x0 - 2 || sp.x > x1 + 2 || sp.y < y0 - 1 || sp.y > y1 + 4) continue;
      drawTreasureGlow(ctx, sp.x * TS + 8 - camX, sp.y * TS + 11 - camY, t, 1);
    }
    for (const g of this.tmStairs(T.TM_STAIRS_NEW)) if (this.inSight(g.x, g.y, 1)) drawStairShine(ctx, g.x * TS + 8 - camX, g.y * TS + 8 - camY, t, 1);
    // ものを y の じゅんに ならべて かく
    const objs = [];
    const hasF = (f) => this.hasFlag(f);
    for (const g of this.tmStairs(T.TM_STAIRS_DONE)) objs.push({ y: g.y + 0.1, draw: () => ctx.drawImage(tmFlagCanvas(), g.x * TS + 10 - camX, g.y * TS - 12 - camY) });
    for (const ch of m.chests) {
      if (!condOk(ch.show, hasF) || this.chestGone(ch)) continue;
      const ca = c9cChestAlpha(this, ch); // 第92回 A班: 天じょうの 宝箱・ゆかの 宝箱
      objs.push({ y: ch.y + 0.95, draw: () => { if (ca < 1) ctx.globalAlpha = ca; this.drawChest(ch, camX, camY); ctx.globalAlpha = 1; } });
    }
    for (const fc of this.fchests) objs.push({ y: fc.y + 0.95, draw: () => this.drawChest(fc, camX, camY) });
    for (const n of m.npcs) {
      if (!this.npcVisible(n) || n.sprite === 'none') continue;
      const s = this.npcState.get(n.id);
      if (this.offStage(s.x, s.y) && !(this.stageView?.keep && n.id.startsWith(this.stageView.keep))) continue;
      if ((n.big || n.sprite.startsWith('mon')) && !this.inSight(s.x, s.y, n.big ? 9 : 0)) continue; // 画面の 外の 魔物・ボスの 絵は たのまない
      if (n.sprite === 'c14dx_shade') { objs.push(this.longDraw(s, camX, camY)); continue; }
      objs.push({ y: s.y, who: 1, x: s.x, draw: () => this.drawNpc(n, s, camX, camY) });
    }
    for (const s of this.syms.values()) {
      if (!this.inSight(s.x, s.y)) continue;
      objs.push({ y: s.y, draw: () => this.drawSym(s, camX, camY) });
    }
    for (const o of this.others.values()) {
      if (this.offStage(o.x, o.y, o.sid) || mateHidden(this, o)) continue;
      objs.push({ y: o.y, who: 1, x: o.x, draw: () => this.drawPlayer(m.ride15 ? { ...o, y: o.y - hop15(this, o) } : o, camX, camY, o.look, o.job, false, o.eq) });
      o.fl.forEach((f, i) => {
        if (this.stageView || (this.hideGuests && f.guest)) return;
        const tp = rides19(this, o.sid) ? null : this.followPos(o, i);
        if (tp && !o.air && !this.otherVehicle(o) && !this.isOnWater(tp.x, tp.y) && !raftAt9c(this, tp.x, tp.y)) objs.push({ y: tp.y, who: 1, x: tp.x, draw: () => this.drawAt(this.followSprite(`pf:${o.sid}:${i}`, f, tp.dir, o.moving), tp.x, tp.y, camX, camY) });
      });
    }
    // じぶんの なかま（酒場の なかま・モンスター・ゲスト）
    const fl = this.stageView || this.myVehicle() ? [] : this.myFollowers(); // 乗り物に 乗っている 間は みんなで 乗っている（第37回）
    fl.forEach((f, i) => {
      const tp = this.followPos(this.me, i);
      if (tp && !this.riding && !rides19(this, this.game.sid) && !this.game.sky?.hidesFollowers() && !this.isOnWater(tp.x, tp.y) && !raftAt9c(this, tp.x, tp.y)) objs.push({ y: tp.y, who: 1, x: tp.x, draw: () => this.drawAt(this.followSprite('mf:' + i, f, tp.dir, this.myStep), tp.x, tp.y, camX, camY) });
    });
    // 馬車（render/wagon.js）
    if (!this.stageView) for (const w of wagonDraws(this)) objs.push({ y: w.y, draw: () => this.drawAt(w.canvas, w.x, w.y, camX, camY) });
    for (const a of this.actors.values()) {
      if (a.sprite === 'c14dx_shade') { objs.push(this.longDraw(a, camX, camY)); continue; }
      if (a.sprite === SHADE_SPRITE) continue;
      objs.push({ y: a.y + Math.min(0, a.front || 0), draw: () => this.game.sky?.drawActor2D(this, a, camX, camY) || this.drawAt(this.actorSprite(a), a.x, a.y - this.liveLift(a), camX, camY, a.shadow !== false && !a.lift) });
    }
    if (m.c15) buddyObjs2D(this, objs, camX, camY); // 第150回: 相棒
    if (m.falls18) fallObjs2D(this, objs, ctx, camX, camY); // 第4幕: 落ちる 巣
    if (m.boat19 || m.play19) objs19_2D(this, objs, camX, camY, (k) => npcSprite(k, 'down', 0)); // 第2章: 舟
    if (m.play19b) objs19b2D(this, objs, camX, camY); // 残り足
    drawQs2D(this, objs, camX, camY);
    const hideMe = this.hideMe || this.offStage(this.me.x, this.me.y, this.game.sid);
    const up = this.rideLift(); // 第153回: 花・つる
    if (up || this.riding?.by) objs.push({ y: this.me.y + 3.1, draw: () => this.drawAt(npcSprite(`c15cx_fly_${this.riding.by}`, 'down', this.walkFrame(true)), this.me.x, this.me.y - up, camX, camY, false) });
    if (!hideMe) objs.push({ y: this.me.y + (up ? 3 : 0), x: this.me.x, who: 1, draw: () => this.drawPlayer(up ? { ...this.me, y: this.me.y - up } : this.hop18 ? { ...this.me, ...hopAt18(this, true) } : this.seat19 ? { ...this.me, ...this.seat19 } : this.map.ride15 ? { ...this.me, y: this.me.y - hop15(this, this.me) } : this.me, camX, camY, this.game.me.look, this.game.me.job, true, shownEquip(this.game.me)) });
    // 第93回 A班: ひびきの石の 前で 歌って いる スピカ
    const sing = c9dSingingSpica(this);
    if (sing) objs.push({ y: sing.y, draw: () => this.drawAt(npcSprite('c9a_spica', 'down', this.walkFrame(false)), sing.x, sing.y, camX, camY) });
    // 第103回 A班: かげの 台の 上の アルゴル
    const alg = c11cAlgolOnPed(this);
    holdObj2D(this, objs, camX, camY); // 石の 上で 待って いる 仲間
    if (alg && !this.hideGuests) objs.push({ y: alg.y, draw: () => this.drawAt(npcSprite('algol', 'down', this.walkFrame(false)), alg.x, alg.y, camX, camY) });
    // 第150回: 第5部（立って いる 物・草・首長・うしろの 人の 影）
    sceneObjs2D(this, ctx, objs, camX, camY, this.vw, this.vh);
    if (m.herd) herdObjs2D(this, ctx, objs, camX, camY, this.vw);
    if (kingHere(this)) kingObjs2D(this, ctx, objs, camX, camY, this.vw);
    if (r.under) shades2D(this, ctx, objs, camX, camY);
    objs.sort((a, b) => a.y - b.y);
    for (const o of objs) o.draw();
    if (m.c9aCrater) drawC9aCraterGlow2D(this, camX, camY); // 第90回 A班: ながれ星の 石・星の子の 光
    // やね
    for (const roof of m.roofs || []) this.drawRoof(roof, camX, camY);
    // お店の かんばん（やねの うえに かける）
    for (const b of m.boards || []) {
      if (b.x < x0 - 1 || b.x > x1 + 1 || b.y < y0 - 1 || b.y > y1 + 1) continue;
      const c = boardCanvas(b.kind);
      ctx.drawImage(c, Math.round(b.x * TS + (TS - c.width) / 2 - camX), Math.round(b.y * TS - 4 - camY));
    }
    // くらやみ・よる
    if (m.c9dLane) drawC9dDark2D(this, camX, camY); // 第93回 A班: ふたごの道（スピカの 明かり・こけ・ランプ・ひびきの石）
    else if (m.c9b) drawC9bDark2D(this, camX, camY); // 第91回 A班: 大地の下（柱・こけ・スピカの 光）
    else if (m.c9cDark) drawC9cDark2D(this, camX, camY); // 第92回 A班: 地下の川（スピカの 光・さんばしの 明かり）
    else if (m.c9a) drawC9aDark2D(this, camX, camY, x0, y0, x1, y1); // 第90回 A班: 光の輪
    else if (this.qs?.dk) drawFdDark2D(this, camX, camY); // 夜の遊園地
    else if (m.dark) this.drawDark(camX, camY, x0, y0, x1, y1);
    if (m.c9bDecor) drawC9bDecor2D(this, camX, camY); // 第91回 A班: 天じょうから ぶら下がる ダンジョンの 底
    if (m.c9cPyr) drawC9cFlip2D(this); // 第92回 A班: さかさの 時の 画面
    if (m.c9dStones) drawC9dRing2D(this, camX, camY); // 第93回 A班: ピラミッドの 岸の ひびきの石
    if (m.c10Red) drawC10aLava2D(this, camX, camY); // 第94回 A班: 溶岩に 追われる
    if (m.c10Green) drawC10aSpores(this, ctx); // 第94回 A班: 根の国の 光る ほうし
    if (m.c10bSneak) drawC10bSneak2D(this, camX, camY); // 第95回 A班: 見はりの フクロウと 見て いる マス
    if (m.c10bBlue) drawC10bWater(this, ctx); // 第95回 A班: 水鏡の うらの 光・水が かわる 時の 波
    if (m.c10cSky) drawC10cSky(this, ctx); // 第97回 A班: 空の 小島の 光・とおくの 影の城
    if (m.c10dSky) drawC10dSky2D(this, camX, camY); // 第99回 A班: 星の 階段の 下の 小さな 世界・星
    if (m.c11aCons || m.c11aSea) drawC11a2D(this, camX, camY); // 第100回 A班: ひとふで書きの 星座・星の海の 下の 小さな 地上
    if (m.c11b) drawC11b2D(this, camX, camY); // 第102回 A班: おもて・うらの 色と 明かり・ホタルの 助け・しるし
    if (m.c11c) drawC11c2D(this, camX, camY); // 第103回 A班: 見はりの カード・アルゴルの うずまき・助けの 光
    if (m.c11dPads) drawC11d2D(this, camX, camY); // 第104回 A班: 音の 間（歌の 絵・鳴らした 台・じゅんが 光る）
    this.drawDusk(ctx);
    const na = this.nightAlpha(), c15 = c15Light(this);
    if (c15) light2D(this, ctx, c15, this.c15Lamps((x, y, up) => ({ x: x * TS - camX, y: (y - up) * TS - camY, k: TS }))); // 第150回: 第5部の 朝・夕方・夜
    else if (na > 0 && !r.under) {
      ctx.fillStyle = `rgba(12, 18, 60, ${na})`;
      ctx.fillRect(0, 0, this.vw, this.vh);
      // あかりの まわりは すこし あかるく
      ctx.globalCompositeOperation = 'lighter';
      drawLit2D(this, camX, camY, na);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const id = m.tiles[y * m.w + x];
        // 町の あかり・家の 入り口から もれる 光
        const rr = NIGHT_GLOW[id] || this.glowAt(x, y);
        if (rr) {
          const R = rr * 40;
          const g = ctx.createRadialGradient(x * TS + 8 - camX, y * TS + 6 - camY, 1, x * TS + 8 - camX, y * TS + 6 - camY, R);
          const [cr, cg, cb] = NIGHT_GLOW[id] ? [255, 200, 110] : this.glowOf(x, y)?.col || [255, 200, 110];
          g.addColorStop(0, `rgba(${cr}, ${Math.min(255, cg + 14)}, ${Math.min(255, cb + 20)}, ${na * (rr < 1 ? 0.7 : 1.4)})`);
          g.addColorStop(0.18, `rgba(${cr}, ${cg}, ${cb}, ${na * 0.7})`);
          g.addColorStop(1, `rgba(${cr}, ${cg}, ${cb}, 0)`);
          ctx.fillStyle = g;
          ctx.fillRect(x * TS + 8 - R - camX, y * TS + 6 - R - camY, R * 2, R * 2);
        }
      }
      // きらきらは 夜でも 光って 見える
      for (const sp of this.litSparkles()) {
        if (sp.x < x0 - 1 || sp.x > x1 + 1 || sp.y < y0 - 1 || sp.y > y1 + 1) continue;
        const cx = sp.x * TS + 8 - camX, cy = sp.y * TS + 8 - camY;
        const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, 11);
        g.addColorStop(0, `rgba(255, 246, 176, ${Math.min(1, na * 2.2)})`);
        g.addColorStop(1, 'rgba(255, 246, 176, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(cx - 11, cy - 11, 22, 22);
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    // 雪・ふぶき・火の粉（第3章）・砂ぼこり・砂嵐（第4章。夜は かすみを くらく）。render/weather.js
    this.drawWeather(ctx, (x, y) => ({ x: x * TS - camX, y: y * TS - camY, k: TS }), camX, camY, na, true);
    if (this.map.fdStorm) drawFdRain(this, ctx); // ★5の 雨と 雷
    if (this.map.fdNight && this.qs?.id) drawFdFace(this, ctx, (x, y, h = 0) => ({ x: x * TS - camX, y: (y - h) * TS - camY })); // 止まれ！の 像の 顔
    drawTrapMarks(this, ctx, (x, y) => ({ x: x * TS - camX, y: y * TS - 26 - camY, k: 1 }));
    this.renderLabels(camX, camY);
  }

  // いまの 天気（マップの weatherAt / weather。だいほんの ['weather', …] が あれば それ）
  weatherKind() {
    if (this.weatherOverride !== undefined && this.weatherOverride !== null) return this.weatherOverride || null;
    const m = this.map;
    if (!m) return null;
    // 第143回: 時計で かわる 天気（world/weather.js）
    if (this.skyFx.w) return this.skyFx.kind() || (this.flakes()[1] > 0.3 ? this.flakes()[0] : null);
    return this.mapWeather();
  }
  // マップに 決まって いる 天気
  mapWeather() {
    const m = this.map;
    if (m.weatherAt) return m.weatherAt(Math.floor(this.me.x), Math.floor(this.me.y));
    return m.weather || null;
  }

  // 雪・砂などの つぶの しゅるいと 量（0〜1）。物語の 場面の 間は マップに 決まって いる 天気の まま
  flakes() {
    const fx = this.skyFx, own = this.mapWeather();
    if (!fx.w || (this.weatherOverride !== undefined && this.weatherOverride !== null)) return [this.weatherKind(), 1];
    const [kind, k] = fx.flake();
    return own && !fx.inHouse && fx.show < 1 ? [own, k + (1 - fx.show)] : [kind, k];
  }
  // 空の 天気（人の 上）: 虹の ふもと → 雪・砂 → 雨・霧・風
  drawWeather(ctx, P, camX, camY, na, flat) {
    const dt = this.lastDt || 16, [kind, k] = this.flakes();
    this.skyFx.drawSpot(ctx, P, flat);
    this.weather.draw(ctx, this.vw, this.vh, dt, k > 0.02 ? kind : null, camX, camY, na, k * (this.skyFx.w ? this.skyFx.quality : 1));
    this.skyFx.air(ctx, P, dt, camX, camY, na, flat);
    drawFar16(this, ctx, this.vw, this.vh, P); // 第156回: 遠くの 火の 山と 氷の 山
    drawC17(this, ctx, P); drawB17(this, ctx, P); // 第159回: ゆりかごの 灯り・船の 庭の 空・白い 空
    if (this.map.deck17) drawNames17(this, ctx, npcSprite); // 第159回: 星の 間の 名前
    if (this.map.air17) drawAir17(this, ctx, P, flat);
    if (this.map.air18) drawAir18(this, ctx, P); // 第173回 第6部
    if (this.map.wall18) drawWall18(this, ctx, P);
    if (this.map.half || this.map.steam) drawAir16(this, ctx, P, flat, na); // 第156回: 湯けむりの 谷の 湯気・半分だけの 雪
  }

  // ───────────── 2.5D で かく ─────────────
  render3d() {
    const m = this.map;
    if (this.heroes.watch(this.lastDt || 0)) this.r3d.resize();
    this.r3d.render(this.lastDt || 16);
    // うえに かさねる 2D（くらやみ・よる・きらきら・しるし）
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.vw, this.vh);
    const s = innerWidth / this.vw;
    const P = (x, y, up = 0) => {
      const p = this.r3d.project(x, y, up);
      return { x: p.x / s, y: p.y / s, k: this.r3d.tilePx(x, y) / s };
    };
    const t = this.time;
    // きらきら
    if (m.sparkles) {
      const now = Date.now();
      for (const sp of m.sparkles) {
        if (Math.abs(sp.x - this.me.x) > 24 || Math.abs(sp.y - this.me.y) > 24) continue;
        const last = this.game.me?.sparkles?.[sp.id] || 0;
        if (now - last < 20 * 60 * 1000) continue;
        const ph = Math.floor(t / 170 + sp.x) % 6;
        const L = ph === 1 || ph === 4 ? 5 : ph === 0 || ph === 3 ? 4 : 3;
        const p = P(sp.x + 0.5, sp.y + 0.5, 0.25);
        const k = Math.max(1, Math.round(p.k / 16));
        ctx.fillStyle = ph % 2 ? '#ffffff' : '#fff6b0';
        ctx.fillRect(p.x - k, p.y - L * k, 2 * k, 2 * L * k);
        ctx.fillRect(p.x - L * k, p.y - k, 2 * L * k, 2 * k);
        if (L === 5) {
          ctx.fillStyle = '#fff6b0';
          for (const [dx, dy] of [[-3, -3], [2, -3], [-3, 2], [2, 2]]) ctx.fillRect(p.x + dx * k, p.y + dy * k, k, k);
        }
      }
    }
    // 宝の地図の 場所（まだ ほっていない）: 赤むらさきの 光の 柱
    for (const sp of this.treasureSpots()) {
      if (Math.abs(sp.x - this.me.x) > 26 || Math.abs(sp.y - this.me.y) > 26) continue;
      const p = P(sp.x + 0.5, sp.y + 0.55, 0.02);
      drawTreasureGlow(ctx, p.x, p.y, t, Math.max(0.6, p.k / 16));
    }
    for (const g of this.tmStairs(T.TM_STAIRS_NEW)) {
      if (Math.abs(g.x - this.me.x) > 26 || Math.abs(g.y - this.me.y) > 26) continue;
      const p = P(g.x + 0.5, g.y + 0.5, 0.02);
      drawStairShine(ctx, p.x, p.y, t, Math.max(0.6, p.k / 16));
    }
    // なかまの しるし（たたかいちゅう・つうしんまち）
    const myParty = this.game.party?.id;
    for (const o of this.others.values()) {
      if (o.battle && o.partyId === myParty) {
        const p = P(o.x, o.y);
        const r = (0.8 + Math.sin(t / 160) * 0.12) * p.k;
        ctx.strokeStyle = 'rgba(255, 214, 107, 0.9)';
        ctx.lineWidth = Math.max(1, p.k / 16);
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, r, r * 0.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (o.battle || o.away) {
        const p = P(o.x, o.y, 1.55);
        const k = Math.max(1, Math.round(p.k / 16));
        if (o.battle) {
          ctx.fillStyle = '#1b1330';
          ctx.fillRect(p.x - 5 * k, p.y - 5 * k, 11 * k, 11 * k);
          ctx.fillStyle = '#ffd66b';
          for (let i = -3; i <= 3; i++) {
            ctx.fillRect(p.x + i * k, p.y + i * k, k, k);
            ctx.fillRect(p.x - i * k, p.y + i * k, k, k);
          }
        } else {
          const bob = (Math.floor(t / 500) % 2) * k;
          ctx.fillStyle = '#c9d4ff';
          ctx.fillRect(p.x, p.y - bob, 4 * k, k);
          ctx.fillRect(p.x + 2 * k, p.y + k - bob, k, k);
          ctx.fillRect(p.x + k, p.y + 2 * k - bob, k, k);
          ctx.fillRect(p.x, p.y + 3 * k - bob, 4 * k, k);
        }
      }
    }
    // くらやみ（どうくつ）。第90回 A班: 光の輪の 階は client/c9a-light.js
    if (m.c9dLane) drawC9dDark3D(this, ctx, P); // 第93回 A班: ふたごの道
    else if (m.c9b) drawC9bDark3D(this, ctx, P); // 第91回 A班: 大地の下
    else if (m.c9cDark) drawC9cDark3D(this, ctx, P); // 第92回 A班: 地下の川
    else if (m.c9a) drawC9aDark3D(this, ctx, P);
    else if (m.c9aCrater) drawC9aCrater3D(this, ctx, P); // 第90回 A班: ながれ星のくぼ地
    else if (this.qs?.dk) drawFdDark3D(this, ctx, P); // 夜の遊園地
    else if (m.dark) {
      const d = this.darkCanvas;
      const x = ctxOf(d);
      x.globalCompositeOperation = 'source-over';
      x.clearRect(0, 0, d.width, d.height);
      x.fillStyle = 'rgba(4, 2, 10, 0.86)';
      x.fillRect(0, 0, d.width, d.height);
      x.globalCompositeOperation = 'destination-out';
      const light = (p, r, a = 1) => {
        const g = x.createRadialGradient(p.x, p.y, r * 0.25, p.x, p.y, r);
        g.addColorStop(0, `rgba(0,0,0,${a})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = g;
        x.fillRect(p.x - r, p.y - r, r * 2, r * 2);
      };
      const flick = 1 + Math.sin(t / 90) * 0.03;
      const pm = P(this.me.x, this.me.y, 0.5);
      light(pm, 5 * pm.k * flick);
      for (const o of this.others.values()) { const p = P(o.x, o.y, 0.5); light(p, 3.8 * p.k); }
      for (const a of this.actors.values()) { const p = P(a.x, a.y, 0.5); light(p, 3.2 * p.k, 0.8); }
      for (const l of lights14c(this)) { const p = P(l.x, l.y, 0.5); light(p, l.r * p.k * flick, 0.95); } // 第147回 A役: 街灯・ランタン
      const x0 = Math.max(0, Math.floor(this.me.x - 16)), x1 = Math.min(m.w - 1, Math.floor(this.me.x + 16));
      const y0 = Math.max(0, Math.floor(this.me.y - 14)), y1 = Math.min(m.h - 1, Math.floor(this.me.y + 18));
      for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) {
        const id = tileAt(m, xx, yy);
        if (id === T.TORCH) { const p = P(xx + 0.5, yy + 1.05, 0.9); light(p, 2.8 * p.k * flick, 0.9); }
        else if (id === T.CRYSTAL) { const p = P(xx + 0.5, yy + 0.8, 0.5); light(p, 2 * p.k, 0.7); }
        else if (id === T.CAVE_WATER && m.theme === 'lava' && (xx + yy) % 2 === 0) { const p = P(xx + 0.5, yy + 0.5, 0); light(p, 1.6 * p.k * flick, 0.55); }
      }
      x.globalCompositeOperation = 'source-over';
      ctx.drawImage(d, 0, 0);
    }
    if (m.c9bDecor) drawC9bDecor3D(this, ctx, P); // 第91回 A班: 天じょうから ぶら下がる ダンジョンの 底
    if (m.c9cPyr) drawC9cFlip3D(this, ctx); // 第92回 A班: さかさの 時の 画面
    if (m.c9dStones) drawC9dRing3D(this, ctx, P); // 第93回 A班: ピラミッドの 岸の ひびきの石
    if (m.c10Red) drawC10aLava3D(this, ctx, P); // 第94回 A班: 溶岩に 追われる
    if (m.c10Green) drawC10aSpores(this, ctx); // 第94回 A班: 根の国の 光る ほうし
    if (m.c10bSneak) drawC10bSneak3D(this, ctx, P); // 第95回 A班: 見はりの フクロウと 見て いる マス
    if (m.c10bBlue) drawC10bWater(this, ctx); // 第95回 A班: 水鏡の うらの 光・水が かわる 時の 波
    if (m.c10cSky) drawC10cSky(this, ctx); // 第97回 A班: 空の 小島の 光・とおくの 影の城
    if (m.c10dSky) drawC10dSky3D(this, ctx, P); // 第99回 A班: 星の 階段の 下の 小さな 世界・星
    if (m.c11aCons || m.c11aSea) drawC11a3D(this, ctx, P); // 第100回 A班: ひとふで書きの 星座・星の海の 下の 小さな 地上
    if (m.c11b) drawC11b3D(this, ctx, P); // 第102回 A班: おもて・うらの 色と 明かり・ホタルの 助け・しるし
    if (m.c11c) drawC11c3D(this, ctx, P); // 第103回 A班: 台の 輪・見はりの カード・アルゴルの うずまき・助けの 光
    if (m.c11dPads) drawC11d3D(this, ctx, P); // 第104回 A班: 音の 間
    drawTrapMarks(this, ctx, (x, y) => { const p = P(x, y, 1.65); return { x: p.x, y: p.y, k: Math.max(1, Math.round(p.k / 10)) }; }); // 毒・おそい の しるし
    // 夕ぐれの 色（第5章 Step 7）・よる
    this.drawDusk(ctx);
    const na = this.nightAlpha();
    if (na > 0 && !c15Light(this)) { // 第5部は render/c15-light.js（field3d.js が のせる）
      ctx.fillStyle = `rgba(12, 18, 60, ${na})`;
      ctx.fillRect(0, 0, this.vw, this.vh);
      // 第145回: この 画面は 立体の 絵の 上に かさねる べつの 紙なので、'lighter' では 下の 絵が 明るく ならず 茶色い もやに なる
      //   → 明かりの まわりの 夜の 色を 丸く ぬいて（destination-out）、うすい 黄色を 少しだけ のせる
      const lamp = (px, py, r, k, [cr, cg, cb]) => {
        const g = ctx.createRadialGradient(px, py, 1, px, py, r);
        g.addColorStop(0, `rgba(0, 0, 0, ${Math.min(1, k)})`);
        g.addColorStop(0.4, `rgba(0, 0, 0, ${Math.min(1, k * 0.72)})`);
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = g;
        ctx.fillRect(px - r, py - r, r * 2, r * 2);
        const w = ctx.createRadialGradient(px, py, 1, px, py, r * 0.8);
        w.addColorStop(0, `rgba(${cr}, ${cg}, ${cb}, ${Math.min(0.42, k * 0.42)})`);
        w.addColorStop(0.25, `rgba(${cr}, ${cg}, ${cb}, ${Math.min(0.14, k * 0.14)})`);
        w.addColorStop(1, `rgba(${cr}, ${cg}, ${cb}, 0)`);
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = w;
        ctx.fillRect(px - r, py - r, r * 2, r * 2);
      };
      drawLit3D(this, ctx, P, na);
      const x0 = Math.max(0, Math.floor(this.me.x - 18)), x1 = Math.min(m.w - 1, Math.floor(this.me.x + 18));
      const y0 = Math.max(0, Math.floor(this.me.y - 14)), y1 = Math.min(m.h - 1, Math.floor(this.me.y + 20));
      for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) {
        const id = m.tiles[yy * m.w + xx];
        const rr = NIGHT_GLOW[id] || this.glowAt(xx, yy);
        if (!rr) continue;
        const p = P(xx + 0.5, yy + 0.7, id === T.DOOR ? 0.6 : NIGHT_GLOW[id] ? 1 : 0.45);
        lamp(p.x, p.y, 2.6 * rr * p.k, na * 2 * (rr < 1 ? 0.6 : 0.95), NIGHT_GLOW[id] ? GLOW_WARM : this.glowColor(xx, yy));
      }
      // きらきらは 夜でも 光って 見える
      for (const sp of this.litSparkles()) {
        if (Math.abs(sp.x - this.me.x) > 24 || Math.abs(sp.y - this.me.y) > 24) continue;
        const p = P(sp.x + 0.5, sp.y + 0.5, 0.25);
        lamp(p.x, p.y, 0.75 * p.k, na * 1.7, [255, 246, 176]);
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    this.drawWeather(ctx, P, this.me.x * TS, this.me.y * TS, na, false);
    if (this.map.fdStorm) drawFdRain(this, ctx); // ★5の 雨と 雷
    if (this.map.fdNight && this.qs?.id) drawFdFace(this, ctx, P); // 止まれ！の 像の 顔
    this.renderLabels(0, 0);
  }

  // 自分と まわりの ゆか（左右 1マス半・頭の 上から 足もとの 下まで）が 画面で しめる 四角（CSSの ピクセル）。目標の 窓を うすくする 時に（ui/hud.js）
  meBox() {
    const { x, y } = this.me, k = this.r3d ? this.r3d.tilePx(x, y) : TS * this.scale;
    const p = this.r3d ? this.r3d.project(x, y) : { x: (x * TS - this.cam.x) * this.scale, y: (y * TS - this.cam.y) * this.scale };
    return { left: p.x - k * 1.5, right: p.x + k * 1.5, top: p.y - k * 2, bottom: p.y + k };
  }

  // 画面の 中か、その すこし 外側（up … 下へは みだす 大きい 絵の 分も）。外の 魔物は かかない・絵も たのまない（第139回 V10）
  //   歩いて 見えて くる 前に 絵が できる ように、まわり 5マス分は 先に
  inSight(x, y, tall = 0) {
    if (outRoom19(this.map, x, y)) return false;
    if (Math.abs(x - this.me.x) + Math.abs(y - this.me.y) < 8) return true; // 地図に 入った すぐ（カメラが まだ 前の 場所）でも、そばの 物は 出す
    if (this.r3d) {
      const p = this.r3d.project(x, y), W = this.r3d.W, H = this.r3d.H, px = Math.max(W, H) / 14, q = px * 3;
      return p.z < 1 && p.x > -q && p.x < W + q && p.y > -q && p.y < H + q + px * tall;
    }
    const sx = x * TS - this.cam.x, sy = y * TS - this.cam.y, q = TS * 5;
    return sx > -q && sx < this.vw + q && sy > -q && sy < this.vh + q + tall * TS;
  }

  // 2.5D で たてて かく もの の いちらん
  entities3d() {
    const out = [];
    const m = this.map;
    const hasF = (f) => this.hasFlag(f);
    // see … 手前の かべに かくれる 所を すかして 見せる（全部の 地図の 宝箱と、塔の かげの 王さま。render/see-through.js）
    for (const ch of m.chests) {
      if (!condOk(ch.show, hasF) || this.chestGone(ch)) continue;
      out.push({ key: 'c:' + ch.id, canvas: chestCanvas3d(!!this.game.me?.chests?.[ch.id]), x: ch.x + 0.5, y: ch.y + 0.8, anchor: 1, shadowScale: 1.3, see: true, ...paleOf(c9cChestAlpha(this, ch)) });
    }
    for (const fc of this.fchests) out.push({ key: 'f:' + fc.id, canvas: chestCanvas3d(false), x: fc.x + 0.5, y: fc.y + 0.8, anchor: 1, shadowScale: 1.3, see: true });
    // お店の かんばん（かべの まえに うかべる。なかに いる たてものの かんばんは かくす）
    const inside = this.r3d?.inside;
    (m.boards || []).forEach((b, i) => {
      if (inside && b.x >= inside.x && b.x < inside.x + inside.w && b.y >= inside.y && b.y < inside.y + inside.h) return;
      out.push({ key: 'b:' + i, canvas: boardCanvas(b.kind), x: b.x + 0.5, y: b.y + 1.04, lift: 0.5, anchor: 0, shadow: false });
    });
    if (m.falls18) fallObjs3D(this, out); // 第4幕: 落ちる 巣
    if (m.boat19 || m.play19) objs19_3D(this, out, (k) => npcSprite(k, 'down', 0)); // 第2章: 舟
    if (m.play19b) objs19b3D(this, out); // 残り足
    for (const n of m.npcs) {
      if (!this.npcVisible(n) || n.sprite === 'none') continue;
      const s = this.npcState.get(n.id);
      if (this.offStage(s.x, s.y) && !(this.stageView?.keep && n.id.startsWith(this.stageView.keep))) continue;
      if ((n.big || n.sprite.startsWith('mon')) && !this.inSight(s.x, s.y, n.big ? 9 : 0)) continue; // 画面の 外の 魔物・ボスの 絵は たのまない
      // 大きな とくべつな え（第6章の 星の木・テント・番兵・星くいのよる鳥 など）は bigNpcCanvas に ないので、ふつうの え の 大きさで
      const bigC = n.big ? bigNpcCanvas(n.sprite, Math.floor(this.time / 600) % 2) : null;
      if (bigC) {
        const k = bigScale(n.sprite), g = monBig(n.sprite, k);
        if (g) { out.push({ key: 'n:' + n.id, canvas: g, x: s.x, y: s.y, scale: 1, anchor: 6, shadowScale: 3 }); continue; }
        out.push({ key: 'n:' + n.id, canvas: bigC, x: s.x, y: s.y, scale: k, anchor: 6 / k, shadowScale: 3 });
        continue;
      }
      const frame = n.wander || n.fuura18 ? this.walkFrame(s.moving) : Math.floor(this.time / 500) % 2;
      if (n.sprite === 'ship') {
        out.push({ key: 'n:' + n.id, canvas: this.shipCanvas(s.dir, 'ship'), x: s.x, y: s.y, ...SHIP3D });
        continue;
      }
      // 砂の船（第4章の すなかぜ号）: さんばしの 先の 砂の 海に うかべる
      if (n.sprite === 'sand_ship') {
        out.push({ key: 'n:' + n.id, canvas: this.shipCanvas(s.dir, 'sand_ship'), x: s.x, y: s.y + SAND_SHIP_DY, ...SHIP3D });
        continue;
      }
      const nc = paleNpc(this, n, s, npcSprite(this.moodOf(n), s.dir, frame));
      const hm = this.headOf(n);
      if (hm) out.push({ key: 'hm:' + n.id, canvas: headMark(hm), x: s.x, y: s.y, anchor: 0, shadow: false, lift: (n.lift || 0) + nc.height / (nc.res || 1) / TS - 0.1 + this.headBob() });
      out.push({ key: 'n:' + n.id, canvas: nc, x: s.x, y: s.y, shadow: !n.deco && !n.noShadow && !['starstone', 'windstone', 'firestone'].includes(n.sprite), anchor: n.sprite.startsWith('mon:') ? 2 : undefined, see: SEE_NPC.has(n.id), ...(n.scale ? { scale: n.scale } : {}), ...(n.lift ? { lift: n.lift } : {}), ...(n.sprite === 'c14dx_shade' ? LONG_3D() : {}) }); // n.scale … 大きい 人（2.5D だけ。第146回）
    }
    for (const s of this.syms.values()) {
      if (!this.inSight(s.x, s.y)) continue;
      const c0 = this.huntTint(s, monSmall(s.sp, 20, false, s.id.length % 5, !!s.w) || monsterCanvas(s.sp, Math.floor(this.time / 300 + (s.id.length % 2)) % 2, true));
      const c = s.w ? wantedCanvas(c0, s.w) : c0;
      const fly = isFlying(s.sp);
      out.push({ key: 's:' + s.id, canvas: c, x: s.x, y: s.y, flip: s.dir === 'right', anchor: 2, lift: fly ? 0.35 + Math.sin(this.time / 200) * 0.12 : 0 });
    }
    for (const o of this.others.values()) {
      if (this.offStage(o.x, o.y, o.sid) || mateHidden(this, o)) continue;
      // 大鳥に のっている 人（sky.js）
      if (this.game.sky?.entity3d(this, o, false, out, o.look, o.job, o.eq)) continue;
      const mate = o.partyId === this.game.party?.id;
      const oShip = !this.map.boat19 && this.isOnWater(o.x, o.y);
      const oVeh = !oShip && this.otherVehicle(o), m15 = hop15(this, o);
      const oc = oShip ? this.shipCanvas(o.dir || 'down', undefined, 'p:' + o.sid, () => this.heroes.sprite('p:' + o.sid, o.look, o.job, o.dir || 'down', false, o.eq, this.time))
        : oVeh ? this.vehicleSprite(oVeh, o.look, o.job, o.eq, o.dir, 'p:' + o.sid, o.moving)
          : this.personSprite('p:' + o.sid, o.look, o.job, o.dir || 'down', o.moving, o.eq);
      if (raftAt9c(this, o.x, o.y)) out.push(raftEntity9c(this, 'raft:' + o.sid, o.x, o.y)); // 第92回 A班: いかだ
      out.push({ key: 'p:' + o.sid, canvas: oc, x: o.x, y: o.y, ...(m15 ? { lift: m15 } : {}), ...paleOf(o.away ? 0.45 : c9cOtherAlpha(this, o)), ghost: mate ? '#ffd66b' : null, ...(oShip ? SHIP3D : {}), ...(oVeh ? { shadowScale: vehicleShadow(oVeh) } : {}) });
      o.fl.forEach((f, i) => {
        if (this.stageView || (this.hideGuests && f.guest)) return;
        if (oVeh) return;
        const tp = rides19(this, o.sid) ? null : this.followPos(o, i);
        if (tp && !this.isOnWater(tp.x, tp.y) && !raftAt9c(this, tp.x, tp.y)) out.push({ key: `pf:${o.sid}:${i}`, canvas: this.followSprite(`pf:${o.sid}:${i}`, f, tp.dir, o.moving), x: tp.x, y: tp.y, anchor: f.mon ? 2 : undefined });
      });
    }
    const myVeh = this.myVehicle();
    // 第93回 A班: ひびきの石の 前で 歌って いる スピカ
    const sing = c9dSingingSpica(this);
    if (sing) out.push({ key: 'c9d:spica', canvas: npcSprite('c9a_spica', 'down', this.walkFrame(false)), x: sing.x, y: sing.y });
    // 第103回 A班: かげの 台の 上の アルゴル
    const alg = c11cAlgolOnPed(this);
    holdEntity3D(this, out); // 石の 上で 待って いる 仲間
    if (alg && !this.hideGuests) out.push({ key: 'c11c:algol', canvas: npcSprite('algol', 'down', this.walkFrame(false)), x: alg.x, y: alg.y });
    (myVeh || this.stageView ? [] : this.myFollowers()).forEach((f, i) => {
      const tp = this.followPos(this.me, i);
      if (tp && !this.riding && !rides19(this, this.game.sid) && !this.game.sky?.hidesFollowers() && !this.isOnWater(tp.x, tp.y) && !raftAt9c(this, tp.x, tp.y)) out.push({ key: 'mf:' + i, canvas: this.followSprite('mf:' + i, f, tp.dir, this.myStep), x: tp.x, y: tp.y, anchor: f.mon ? 2 : undefined });
    });
    if (!this.stageView) for (const w of wagonDraws(this)) out.push({ key: w.key, canvas: w.canvas, x: w.x, y: w.y, shadowScale: w.side ? 1.65 : 1.1 });
    for (const a of this.actors.values()) {
      if (a.sprite === SHADE_SPRITE) continue; // 海の 面に 描く（render/c15ax-shade.js）
      out.push(this.game.sky?.actor3d(a, this) || { key: 'a:' + a.id, canvas: this.actorSprite(a), x: a.x, y: a.y, ...(a.lift || a.live ? { lift: this.liveLift(a) } : {}), ...(a.scale > 1 ? { scale: a.scale } : {}), ...(a.front ? { front: a.front } : {}), ...(a.shadow === false ? { shadow: false } : {}), ...(a.sprite === 'c14dx_shade' ? LONG_3D() : {}) });
    }
    if (this.map.c15) buddyObjs3D(this, out); // 第150回: 相棒
    addQs3D(this, out);
    this.game.sky?.extra3d(this, out);
    const hideMe = this.hideMe || this.offStage(this.me.x, this.me.y, this.game.sid);
    if (!hideMe && this.game.me && this.game.sky?.entity3d(this, this.me, true, out, this.game.me.look, this.game.me.job, shownEquip(this.game.me))) return out;
    if (!hideMe && this.game.me) {
      const ship = !this.map.boat19 && this.isOnWater(this.me.x, this.me.y);
      const mc = ship ? this.shipCanvas(this.me.dir || 'down', undefined, 'me', () => this.heroes.sprite('me', this.game.me.look, this.game.me.job, this.me.dir || 'down', false, shownEquip(this.game.me), this.time))
        : myVeh ? this.vehicleSprite(myVeh, this.game.me.look, this.game.me.job, shownEquip(this.game.me), this.me.dir, 'me', this.myStep)
          : this.personSprite('me', this.game.me.look, this.game.me.job, this.me.dir || 'down', this.myStep, shownEquip(this.game.me));
      if (raftAt9c(this, this.me.x, this.me.y)) out.push(raftEntity9c(this, 'raft:me', this.me.x, this.me.y)); // 第92回 A班: いかだ
      const up = this.rideLift() || hop15(this, this.me) || hop18(this);
      if (this.riding?.by) out.push({ key: 'me:fly', canvas: npcSprite(`c15cx_fly_${this.riding.by}`, 'down', this.walkFrame(true)), x: this.me.x, y: this.me.y + 0.03, shadow: false, lift: up + 0.01 });
      const hp = hopAt18(this) || this.seat19 || this.me; out.push({ key: 'me', canvas: mc, x: hp.x, y: hp.y, ghost: '#9fd6ff', ...(up ? { lift: up } : {}), ...(ship ? SHIP3D : {}), ...(myVeh && !ship ? { shadowScale: vehicleShadow(myVeh) } : {}) });
      // トロッコに のっている（第3章）
      // 第100回 A班: 星座の 線の 上で うかぶ 時は トロッコに 乗らない（client/c11a-view.js が 光を かく）
      if (this.riding && !this.riding.by && !this.map?.c11aCons && this.map?.rideArt !== null) out.push({ key: 'me:cart', canvas: npcSprite(this.map.rideArt || 'minecart', this.me.dir, this.walkFrame(true)), x: this.me.x, y: this.me.y + 0.06, shadow: false });
    }
    poolDips3D(this, out); // 第150回: 大足あとの 水に 入って いる 人
    return out;
  }

  // 船に のっている？（海の マップの 水の 上）
  isOnWater(x, y) {
    return onWater(this.map, x, y, (f) => this.gateFlag(f));
  }

  // 船は ゆっくり ゆれる
  shipFrame() {
    return Math.floor(this.time / 520) % 2;
  }
  // 船の 絵: こまかい 絵（render/vehicle-fine-ship.js）。res 4 の 画面・まだ かけて いない 間は これまでの 絵
  // who・foot … 乗った すぐ あと・はじめて 向く 方向（holdRide）
  shipCanvas(dir, kind = this.map.ship || 'ship', who = null, foot = null) {
    return this.holdRide(who && `${who}:ship`, kind, () => this.mountOnly(kind, dir, this.time), foot) || shipSprite(dir, this.shipFrame(), kind === 'ship' ? null : kind);
  }
  // だれも 乗って いない 乗り物だけの こまかい 絵（船・馬車）。なければ null
  mountOnly(id, dir, time) {
    return this.heroes.res === 8 && hasFine(id) ? this.mounts.ride(id, '', null, dir, time) : null;
  }

  // 第158回: 相棒の 乗り物は、見て いる 人の 物語で 5段めに 育って いたら その 顔の 絵に（くら・乗る 場所は おなじ）
  grown15(id) {
    if (!id?.startsWith?.('c15_buddy_')) return id;
    return grownRide(id, rideStage(new Proxy({}, { get: (_, k) => typeof k === 'string' && this.hasFlag(k) })));
  }

  // 人の 絵（key: 人の 名前。人ごとに 足なみ・まばたきを ずらす）: なめらかな コマ。
  // まだ かけて いない 間は これまでの 2コマの 絵
  personSprite(key, look, job, dir, moving, eq) {
    if (key === 'me' && this.heroes.res === 8 && chosenVehicle(this.game.me)) {
      this.heroes.ride(this.heroes.person(look, job, equipKey(eq, job), dir));
      this.mounts.want(this.grown15(chosenVehicle(this.game.me)));
    }
    return this.heroes.sprite(key, look, job, dir, moving, eq, this.time) || playerSprite(look, job, dir, this.walkFrame(moving), eq);
  }

  // ついてくる なかま: 人は なめらかに。モンスター・星の子・アルゴルは これまでの 2コマ
  followSprite(key, f, dir, moving) {
    if (f.mon || f.spica || f.algol) return followerSprite(f, dir, this.walkFrame(moving));
    return this.personSprite(key, f.look, f.job, dir, moving, f.eq);
  }

  // 2コマの 絵の コマ（町の 人・魔物・馬車 など）
  walkFrame(moving) {
    return Math.floor(this.time / (moving ? (moving === 'run' ? 110 : 170) : 420)) % 2;
  }

  // 役者の コマ（'…_roll' … ころがる 物。すすんだ 分だけ 4コマで まわる。止まると 止まる）
  // 'ride:<乗り物>' … だれも 乗って いない 乗り物が 走る（第154回。相棒 'ride:c15_buddy_run'・くら つき 'ride:c15_buddy_ride'）
  actorSprite(a) {
    const s = String(a.sprite);
    if (!s.startsWith('ride:')) return npcSprite(a.sprite, a.dir, this.actorFrame(a));
    const id = s.slice(5);
    return this.mountOnly(id, a.dir || 'left', this.time) || (id.startsWith('c15_buddy') ? npcSprite('c15_buddy_4', a.dir, this.walkFrame(true)) : null);
  }
  actorFrame(a) {
    if (String(a.sprite).endsWith('_roll')) return ((Math.floor((a.x + a.y * 0.7) * 3.2) % 4) + 4) % 4;
    return this.walkFrame(true);
  }
  // ついて くる 仲間の いち（followSeats … 台本の ['followSeats', [[x, y, 向き], …]]。その 間は 席に つく）
  followPos(o, i) {
    const s = this.followSeats;
    return s ? (s[i] ? { x: s[i][0], y: s[i][1], dir: s[i][2] || 'down' } : null) : this.trailPos(o, i + 1);
  }

  // じぶんと なかまの あしぶみ（はしると はやい）
  get myStep() {
    return this.me.running ? 'run' : this.me.moving;
  }

  // 仲間（ついてくる キャラ）の いち: 通った 道（trail）を n 人目 ぶん もどった ところ。
  // 第35回: 道の 点（0.12マスごと）に とびとびに 合わせると、主人公が 歩く たびに こまかく ふるえた。
  // 点と 点の 間を なめらかに うめる（trailAt。test/ui-r35.test.js）
  trailPos(o, n) {
    return trailAt(o, n * 0.95);
  }

  // ───────────── 乗り物（第37回。data/vehicles.js・render/vehicle-art.js） ─────────────
  // 自分: えらんだ 乗り物に、走っている 時だけ 乗る。船・大鳥・竜・トロッコ・イベントで かくれている 時は 乗らない
  myVehicle() {
    const me = this.me, sky = this.game.sky, own = mount15(this);
    if (own) return own; // 第154回: 相棒の 背中（止まって いても 乗った まま）
    return rideShown(chosenVehicle(this.game.me), {
      running: !!(me.moving && me.running),
      ship: !!this.map && this.isOnWater(me.x, me.y),
      air: !!(sky?.flying || sky?.anim),
      cart: !!this.riding,
      hidden: !!this.hideMe || !!sky?.ridingAlong?.(),
      // 第6章 Step 6: 千年前は ぜんまい馬だけ（data/vehicles.js）
      past: !!this.map?.past,
    });
  }

  // ほかの 人: サーバーの いちの じょうほう（vh … 走って 乗っている 時だけ とどく）
  otherVehicle(o) {
    if (this.map?.ride15 && o?.vh && !o.air) return this.nightOverride ? null : o.vh; // 第154回: 止まって いても
    return rideShown(o?.vh, { running: !!o?.moving, ship: !!this.map && this.isOnWater(o.x, o.y), air: !!o?.air, past: !!this.map?.past });
  }

  // 乗り物・大鳥・竜に 乗る 人: 歩く 絵と おなじ こまかさの 絵（render/hero-cache.js の pose）で のせる。
  // 2つの 姿勢が まだ かけて いない 間は これまでの 絵。make(しるし, (向き, コマ) => 人の 絵)
  withRider(look, job, eq, dir, make) {
    if (this.heroes.res === 8) {
      const ek = equipKey(eq, job);
      const need = [[dir, 0], [dir, 1], ['down', 0]].map(([d, f]) => this.heroes.pose(look, job, ek, d, f));
      if (need.every(Boolean)) {
        const of = (d, f) => this.heroes.pose(look, job, ek, d, f % 2);
        of.run = (d, i) => this.heroes.dash(look, job, ek, d, i); // 走る 術（忍び走り など）
        return make(':8', of);
      }
    }
    return make('', (d, f) => playerSprite(look, job, d, f, eq));
  }

  // 生き物の 乗り物・大鳥・竜の こまかい 絵（render/vehicle-fine.js）。res 4 の 画面・まだ ない 間は null（これまでの 絵）
  fineRide(id, look, job, eq, dir, time = this.time) {
    if (this.heroes.res !== 8 || !hasFine(id)) return null;
    if (!look) return this.mounts.ride(id, '', null, dir, time); // だれも 乗って いない
    return this.withRider(look, job, eq, dir, (tag, riderOf) => tag && this.mounts.ride(id, `${heroLookKey(look)}:${job}:${equipKey(eq, job)}`, riderOf, dir, time)) || null;
  }

  // 第138回: 乗り物の こまかい 絵（人・乗り物）が まだの 間の かわり。これまでの 粗い 絵を ちらっと 出さない
  //   いま 出て いる 乗った 絵（おなじ 乗り物・大鳥）→ foot（乗る 前の 走る すがた）。どちらも RIDE_HOLD まで。なければ null
  //   key … 人の 場所の 名前、make … こまかい 絵か null
  holdRide(key, id, make, foot = null) {
    const c = make();
    if (!key || this.heroes.res !== 8 || (!c && isBroken(id))) return c;
    const m = this.rideLast || (this.rideLast = new Map()), t = performance.now();
    let w = m.get(key);
    if (!w || w.id !== id || t - w.seen > 400) {
      if (m.size > 80) m.clear();
      m.set(key, w = { id, c: null, miss: 0 });
    }
    w.seen = t;
    if (c) { w.c = c; w.miss = 0; return c; }
    w.miss ||= t;
    if (t - w.miss > RIDE_HOLD) return null;
    return w.c || foot?.() || null;
  }

  // その場で すぐ かける、これまでの 絵（レースで、こまかい 絵が まだの 間。render/race-view.js の plain）
  quickRide(id, look, job, eq, dir) {
    const key = `${heroLookKey(look)}:${job}:${equipKey(eq, job)}`, of = (d, q) => playerSprite(look, job, d, q, eq);
    return (id.startsWith('c15_buddy') && coarseBuddy(id, key, dir, 0, npcSprite, of)) || vehicleCanvas(id, key, of, dir, 0);
  }

  // 人を のせた 乗り物の 絵（コマは 時間で。3コマの 乗り物も ある）。who・moving … holdRide（乗った すぐ あと）
  vehicleSprite(id, look, job, eq, dir, who = null, moving = 'run') {
    id = this.grown15(id);
    const fine = this.holdRide(who, id, () => this.fineRide(id, look, job, eq, dir || 'down', !moving && this.map?.ride15 ? 0 : this.time)
      || (hasFine(id) ? null : this.withRider(look, job, eq, dir || 'down', (tag, riderOf) => tag && vehicleCanvas(id, `${heroLookKey(look)}:${job}:${equipKey(eq, job)}${tag}`, riderOf, dir || 'down', Math.floor(this.time / 120) % vehicleFrames(id)))),
    () => this.heroes.sprite(who, look, job, dir || 'down', moving, eq, this.time));
    if (fine) return fine;
    const f = Math.floor(this.time / 120) % vehicleFrames(id);
    const key = `${heroLookKey(look)}:${job}:${equipKey(eq, job)}`;
    if (id.startsWith('c15_buddy')) { const c = coarseBuddy(id, key, dir || 'down', f % 2, npcSprite, (d, q) => playerSprite(look, job, d, q, eq)); if (c) return c; }
    return this.withRider(look, job, eq, dir || 'down', (tag, riderOf) => vehicleCanvas(id, key + tag, riderOf, dir || 'down', f));
  }

  myFollowers() {
    const p = this.game.party;
    if (!p || p.leader !== this.game.sid || this.map?.race16 || this.map?.famOnly) return []; // famOnly … 家族ダンジョン（仲間は 入口で 待つ）・溶岩すべり大会: 仲間は 岸で 待つ（第158回）
    const out = [];
    // 見た目装備（lookEquip）が あれば その 絵（shared/look-equip.js）
    for (const s of p.supports || []) out.push({ look: s.look, job: s.job, eq: shownEquip(s), mon: colorMon(s.species, s.color) });
    if (!this.hideGuests) for (const g of p.guests || []) out.push({ look: g.look, job: g.job, eq: g.equip, guest: true });
    // 第90回 A班: 星の子（戦いの わくには 入らない フィールドだけの 連れ）
    // 第93回 A班: ひびきの石に のこって 歌って いる 間は ついて 来ない（client/c9d-view.js）
    if (!this.hideGuests && this.hasFlag(C9A.child) && !c9dSpicaLeft(this)) out.push({ spica: true, guest: true });
    // 第103回 A班: アルゴル（回ろうで 台に 立って いない 間。client/c11c-view.js）
    if (!this.hideGuests && c11cAlgolWalks(this)) out.push({ algol: true, guest: true });
    return out;
  }

  // 朝の 足もとの 長い 形（地面に ねかせる。人と 物の 下。第148回 A役）
  longDraw(q, camX, camY) {
    return { y: q.y - 0.5, draw: () => { const c = longShade(), w = c.width / c.res, h = c.height / c.res; this.ctx.globalAlpha = LONG_ALPHA; this.drawFine(c, Math.round(q.x * TS - w / 2 - camX), Math.round(q.y * TS - h / 2 - camY), w, h); this.ctx.globalAlpha = 1; } };
  }
  drawAt(c, x, y, camX, camY, shadow = true) {
    if (!c) return;
    // 人の なめらかな コマ（render/hero-cache.js）: まわりを 切りとって あるので、足もと（ax・ay）で おく
    if (c.ax !== undefined) {
      const x0 = Math.round(x * TS - 8 - camX), y0 = Math.round(y * TS - camY);
      if (shadow) {
        this.ctx.fillStyle = 'rgba(0,0,0,0.22)';
        this.ctx.fillRect(x0 + 4, y0, 8, 2);
      }
      const cv = c.canvas();
      if (cv) this.drawFine(cv, x0 + 8 - c.ax, y0 - c.ay, c.width / c.res, c.height / c.res);
      if (cv && this.snowMem?.at.size) snowOver2D(this, cv, x, y, x0 + 8 - c.ax, y0 - c.ay, c.width / c.res, c.height / c.res);
      return;
    }
    // こまかい え（res 4 など）は 見た目の 大きさで おく
    const r = c.res || 1;
    const w = c.width / r, h = c.height / r;
    const px = Math.round(x * TS - w / 2 - camX);
    const py = Math.round(y * TS - h + 3 - camY);
    // かげ（sw … こまかい 乗り物の、はみ出す つばさなどを のぞいた はば）
    if (shadow) {
      const sw = (c.sw || w) - 8, sx = Math.round(px + (w - (c.sw || w)) / 2) + 4, sy = py + h - 3;
      if (sw > SHADE_BAR) this.drawFine(softShade(), sx - sw * 0.1, sy + 1 - sw * 0.18, sw * 1.2, sw * 0.36);
      else {
        this.ctx.fillStyle = 'rgba(0,0,0,0.22)';
        this.ctx.fillRect(sx, sy, sw, 2);
      }
    }
    this.drawFine(c, px, py, w, h);
    if (this.snowMem?.at.size) snowOver2D(this, c, x, y, px, py, w, h);
  }

  // がめんより こまかい え は なめらかに ちぢめる（ドットが ぬけて ギザギザに ならないように）
  drawFine(c, x, y, w, h) {
    const ctx = this.ctx;
    // （がめんの ほうが こまかくて わりきれない 時も。人の 絵を こまかく 出す 6ばい の がめんの 魔物・町の 人）
    const r = c.res || 1;
    const soft = r > this.res || (r > 2 && this.res % r !== 0);
    if (soft) { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; }
    ctx.drawImage(c, x, y, w, h);
    if (soft) ctx.imageSmoothingEnabled = false;
  }

  drawPlayer(o, camX, camY, look, job, mine = false, eq = undefined) {
    if (!look) return;
    // 大鳥に のっている（sky.js）
    if (this.game.sky?.draw2D(this, o, camX, camY, look, job, mine, eq)) return;
    this.drawPlayerOnFoot(o, camX, camY, look, job, mine, eq);
  }

  drawPlayerOnFoot(o, camX, camY, look, job, mine = false, eq = undefined) {
    const ship = !this.map.boat19 && this.isOnWater(o.x, o.y);
    const veh = !ship && (mine ? this.myVehicle() : this.otherVehicle(o));
    const who = mine ? 'me' : 'p:' + o.sid;
    const c = ship ? this.shipCanvas(o.dir || 'down', undefined, who, () => this.heroes.sprite(who, look, job, o.dir || 'down', false, eq, this.time))
      : veh ? this.vehicleSprite(veh, look, job, eq, o.dir, who, mine ? this.myStep : o.moving)
        : this.personSprite(who, look, job, o.dir || 'down', mine ? this.myStep : o.moving, eq);
    const ctx = this.ctx;
    const myParty = this.game.party?.id;
    // なかまが たたかっている: あしもとに ひかる わ（ちかづくと さんか できる）
    if (o.battle && !mine && o.partyId === myParty) {
      const px = o.x * TS - camX, py = o.y * TS - camY;
      const r = 13 + Math.sin(this.time / 160) * 2;
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 214, 107, 0.9)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(Math.round(px), Math.round(py - 1), r, r * 0.45, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (raftAt9c(this, o.x, o.y)) drawRaft2D(this, o.x, o.y, camX, camY); // 第92回 A班: いかだ（地下の川）
    if (o.away) ctx.globalAlpha = 0.45;
    else if (!mine) ctx.globalAlpha = c9cOtherAlpha(this, o); // 第92回 A班: ちがう 向きの 家族は うすく
    this.drawAt(c, o.x, o.y + (ship ? 0.2 : 0), camX, camY, !ship);
    ctx.globalAlpha = 1;
    // トロッコに のっている（第3章）: 足もとを トロッコで かくす
    if (mine && this.riding && !this.riding.by && !this.map?.c11aCons && this.map?.rideArt !== null) this.drawAt(npcSprite(this.map.rideArt || 'minecart', o.dir || 'down', this.walkFrame(true)), o.x, o.y + 0.06, camX, camY, false);
    if (o.battle) {
      // ⚔ の しるし
      const px = Math.round(o.x * TS - camX), py = Math.round(o.y * TS - 27 - camY);
      ctx.fillStyle = '#1b1330';
      ctx.fillRect(px - 5, py - 5, 11, 11);
      ctx.fillStyle = '#ffd66b';
      for (let i = -3; i <= 3; i++) {
        ctx.fillRect(px + i, py + i, 1, 1);
        ctx.fillRect(px - i, py + i, 1, 1);
      }
      ctx.fillStyle = '#d9534f';
      ctx.fillRect(px - 4, py + 2, 2, 2);
      ctx.fillRect(px + 3, py + 2, 2, 2);
    } else if (o.away) {
      const px = Math.round(o.x * TS - camX), py = Math.round(o.y * TS - 26 - camY);
      const bob = Math.floor(this.time / 500) % 2;
      ctx.fillStyle = '#c9d4ff';
      ctx.fillRect(px + 2, py - bob, 4, 1);
      ctx.fillRect(px + 4, py + 1 - bob, 1, 1);
      ctx.fillRect(px + 3, py + 2 - bob, 1, 1);
      ctx.fillRect(px + 2, py + 3 - bob, 4, 1);
    }
  }

  drawNpc(n, s, camX, camY) {
    const bigC = n.big ? bigNpcCanvas(n.sprite, Math.floor(this.time / 600) % 2) : null;
    // 大きな とくべつな え（第6章。render/ch6-art.js）は bigNpcCanvas に ないので、下の ふつうの え の 大きさで かく
    if (bigC) {
      const g = monBig(n.sprite, bigScale(n.sprite)), c = g || bigC;
      const k = (g ? 1 : bigScale(n.sprite)) / (c.res || 1);
      const w = Math.round(c.width * k), h = Math.round(c.height * k);
      this.drawFine(c, Math.round(s.x * TS - w / 2 - camX), Math.round(s.y * TS - h + 6 - camY), w, h);
      return;
    }
    if (n.sprite === 'ship') {
      this.drawAt(this.shipCanvas(s.dir, 'ship'), s.x, s.y + 0.2, camX, camY, false);
      return;
    }
    if (n.sprite === 'sand_ship') {
      this.drawAt(this.shipCanvas(s.dir, 'sand_ship'), s.x, s.y + SAND_SHIP_DY, camX, camY, false);
      return;
    }
    const frame = n.wander ? this.walkFrame(s.moving) : Math.floor(this.time / 500) % 2;
    const c = paleNpc(this, n, s, npcSprite(this.moodOf(n), s.dir, frame));
    this.drawAt(c, s.x, s.y - (n.lift || 0), camX, camY, !n.deco && !n.noShadow);
    const hm = this.headOf(n);
    if (hm) {
      const k = headMark(hm), w = k.width / k.res;
      this.drawFine(k, Math.round(s.x * TS - w / 2 - camX), Math.round((s.y - (n.lift || 0) - this.headBob()) * TS - c.height / (c.res || 1) - w + 4 - camY), w, w);
    }
  }

  // 第142回 M: 人（と しらべる 物）の 頭の 上の しるし。地図と 同じ 色と 形（赤の ひし形・青の 丸・青の ✓・黄色の「！」）
  //   場面の 間は 出さない。「あとで」で 待って いる 人の「！」（n.bang … 出す 条件。maps/quests-v2.js）は、しるしを 出さない 設定でも 出す（前から）
  headOf(n) {
    if (this.stageView || this.game.script?.running) return null;
    return marksFor(this.game).heads.get(n.id) || (n.bang && condOk(n.bang, (f) => this.hasFlag(f)) ? 'ask' : null);
  }

  // 少し 上下に ゆれる（マスの 大きさで）
  headBob() { return 0.05 + 0.05 * Math.sin(this.time / 260); }

  // 第64回 ⑥a: さがしている 魔物（素材の 入手先で えらんだ。ui/sources.js）は 赤く 点めつ
  huntTint(s, c) {
    if (!c || !huntMatch(this.game.hunt, s) || Math.floor(this.time / 320) % 2) return c;
    let t = huntTints.get(c);
    if (!t) {
      t = document.createElement('canvas');
      t.width = c.width; t.height = c.height;
      if (c.res) t.res = c.res;
      const x = t.getContext('2d');
      x.drawImage(c, 0, 0);
      x.globalCompositeOperation = 'source-atop';
      x.fillStyle = 'rgba(255, 40, 30, 0.62)';
      x.fillRect(0, 0, t.width, t.height);
      huntTints.set(c, t);
    }
    return t;
  }

  drawSym(s, camX, camY) {
    const c0 = this.huntTint(s, monSmall(s.sp, 20, false, s.id.length % 5, !!s.w) || monsterCanvas(s.sp, Math.floor(this.time / 300 + (s.id.length % 2)) % 2, true));
    // より道 2.0: 手配の 魔物は 光って 少し 大きい（s.w … 光の 色。render/qv-art.js）
    const c = s.w ? wantedCanvas(c0, s.w) : c0;
    const bob = isFlying(s.sp) ? Math.round(Math.sin(this.time / 200) * 2) - 4 : 0;
    const r = c.res || 1;
    const w = c.width / r, h = c.height / r;
    const px = Math.round(s.x * TS - w / 2 - camX);
    const py = Math.round(s.y * TS - h + 2 - camY + bob);
    this.ctx.fillStyle = 'rgba(0,0,0,0.25)';
    this.ctx.fillRect(px + 3, Math.round(s.y * TS - camY), w - 6, 2);
    if (s.dir === 'right') {
      this.ctx.save();
      this.ctx.translate(px + w, py);
      this.ctx.scale(-1, 1);
      this.drawFine(c, 0, 0, w, h);
      this.ctx.restore();
    } else this.drawFine(c, px, py, w, h);
    if (s.st) {
      this.ctx.fillStyle = '#ff5a5a';
      this.ctx.fillRect(px + w / 2 - 1, py - 6, 2, 3);
      this.ctx.fillRect(px + w / 2 - 1, py - 2, 2, 1);
    }
  }

  // 宝の地図の まだ ほっていない 場所（この マップの もの）。さそわれて 手伝っている ときは リーダーの 地図
  treasureSpots() {
    const g = this.game;
    const helper = g.party && g.party.leader !== g.sid && Array.isArray(g.worldTreasure);
    const list = helper ? g.worldTreasure : (g.me?.treasureMaps || []).filter((tm) => !tm.found);
    const id = this.mapId;
    return list.filter((tm) => tm.map === id);
  }

  // 見つけた 宝の洞窟の 階段（この マップの もの。id … まだ〈TM_STAIRS_NEW〉か クリア済み〈TM_STAIRS_DONE〉）
  tmStairs(id) {
    return (this.map?.gates || []).filter((g) => g.tm && g.open === id && this.gateFlag(g.flag));
  }

  // まだ ひろって いない（光っている）きらきら
  litSparkles() {
    const list = this.map?.sparkles;
    if (!list?.length) return [];
    const now = Date.now();
    const got = this.game.me?.sparkles || {};
    return list.filter((sp) => now - (got[sp.id] || 0) >= 20 * 60 * 1000);
  }

  // フィールドの 宝箱は 開けると きえる（洞窟・塔・町の 宝箱は 開いた まま のこる）
  chestGone(ch) {
    return chestVanishes(this.map) && !!this.game.me?.chests?.[ch.id];
  }

  drawChest(ch, camX, camY) {
    const opened = !!this.game.me?.chests?.[ch.id];
    const x = ch.x * TS - camX, y = ch.y * TS - camY;
    const c = this.ctx;
    c.fillStyle = '#1b1330';
    c.fillRect(x + 1, y + 4, 14, 11);
    c.fillStyle = opened ? '#6a4220' : '#b8773a';
    c.fillRect(x + 2, y + 5, 12, 9);
    c.fillStyle = opened ? '#3a2410' : '#d8995a';
    c.fillRect(x + 2, y + 5, 12, opened ? 2 : 3);
    c.fillStyle = '#f2c14e';
    c.fillRect(x + 2, y + 8, 12, 1);
    c.fillRect(x + 7, y + 7, 2, 3);
  }

  drawRoof(roof, camX, camY) {
    const me = this.me;
    const inside = !this.game.sky?.flying && me.x >= roof.x + 1 && me.x < roof.x + roof.w - 1 && me.y >= roof.y + 1 && me.y < roof.y + roof.h;
    if (inside) return;
    const key = `${roof.x},${roof.y}`;
    let c = this.roofCache.get(key);
    if (!c) {
      const [base, dark, light] = ROOF[roof.color] || ROOF.red;
      const w = roof.w * TS, h = (roof.h - 1) * TS + 6;
      c = makeCanvas(w, h);
      const x = ctxOf(c);
      x.fillStyle = dark;
      x.fillRect(0, 0, w, h);
      x.fillStyle = base;
      x.fillRect(1, 1, w - 2, h - 3);
      for (let yy = 4; yy < h - 3; yy += 5) {
        x.fillStyle = dark;
        x.fillRect(1, yy, w - 2, 1);
        for (let xx = (yy / 5) % 2 ? 3 : 8; xx < w - 2; xx += 10) x.fillRect(xx, yy - 4, 1, 4);
      }
      x.fillStyle = light;
      x.fillRect(1, 1, w - 2, 2);
      x.fillRect(2, Math.floor(h / 2) - 1, w - 4, 2);
      x.fillStyle = '#1b1330';
      x.fillRect(0, h - 2, w, 2);
      this.roofCache.set(key, c);
    }
    this.ctx.drawImage(c, roof.x * TS - camX, roof.y * TS - camY - 4);
  }

  drawDark(camX, camY, x0, y0, x1, y1) {
    const d = this.darkCanvas;
    const x = ctxOf(d);
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = 'rgba(4, 2, 10, 0.88)';
    x.clearRect(0, 0, d.width, d.height);
    x.fillRect(0, 0, d.width, d.height);
    x.globalCompositeOperation = 'destination-out';
    const light = (lx, ly, r, a = 1) => {
      const g = x.createRadialGradient(lx, ly, r * 0.25, lx, ly, r);
      g.addColorStop(0, `rgba(0,0,0,${a})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g;
      x.fillRect(lx - r, ly - r, r * 2, r * 2);
    };
    const flick = 1 + Math.sin(this.time / 90) * 0.03;
    light(this.me.x * TS - camX, (this.me.y - 0.5) * TS - camY, 78 * flick);
    for (const o of this.others.values()) light(o.x * TS - camX, (o.y - 0.5) * TS - camY, 60);
    const m = this.map;
    for (let yy = y0 - 3; yy <= y1 + 3; yy++) for (let xx = x0 - 3; xx <= x1 + 3; xx++) {
      const id = tileAt(m, xx, yy);
      if (id === T.TORCH) light(xx * TS + 8 - camX, yy * TS + 6 - camY, 44 * flick, 0.9);
      else if (id === T.CRYSTAL) light(xx * TS + 8 - camX, yy * TS + 8 - camY, 30, 0.7);
      else if (id === T.CAVE_WATER && (xx + yy) % (m.theme === 'lava' ? 2 : 5) === 0) light(xx * TS + 8 - camX, yy * TS + 8 - camY, m.theme === 'lava' ? 26 : 14, m.theme === 'lava' ? 0.55 : 0.3);
    }
    for (const a of this.actors.values()) light(a.x * TS - camX, (a.y - 0.5) * TS - camY, 50, 0.8);
    for (const l of lights14c(this)) light(l.x * TS - camX, (l.y - 0.4) * TS - camY, l.r * TS * flick, 0.95); // 第147回 A役: 街灯・ランタン
    this.ctx.drawImage(d, 0, 0);
  }

  // なまえ・ふきだし（DOM）
  renderLabels(camX, camY) {
    const s = innerWidth / this.vw;
    // あしもとから px ぶん うえの がめんの いち
    const at = this.r3d
      ? (x, y, px) => this.r3d.project(x, y, px / TS)
      : (x, y, px) => ({ x: (x * TS - camX) * s, y: (y * TS - px - camY) * s });
    const alive = new Set();
    const put = (key, text, x, y, cls) => {
      alive.add(key);
      let e = this.labels.get(key);
      if (!e) {
        e = el('div', { class: `plabel ${cls}` });
        this.labelsEl.append(e);
        this.labels.set(key, e);
      }
      if (e.textContent !== text) e.textContent = text;
      e.className = `plabel ${cls}`;
      const p = at(x, y, 22);
      e.style.left = `${p.x}px`;
      e.style.top = `${p.y}px`;
    };
    const myParty = this.game.party?.id;
    for (const o of this.others.values()) {
      if (this.offStage(o.x, o.y, o.sid) || mateHidden(this, o)) continue;
      const mate = o.partyId === myParty;
      const text = o.away ? `${o.name}（通信待ち）` : o.battle && mate ? `${o.name}（戦い中！近づくと参加）` : o.name;
      put('p:' + o.sid, text, o.x, o.y, mate ? 'party' : '');
    }
    for (const [key, e] of this.labels) if (!alive.has(key)) { e.remove(); this.labels.delete(key); }
    drawQsPops(this, (x, y) => at(x, y, 26));
    // ふきだし
    const now = performance.now();
    this.bubbles = this.bubbles.filter((b) => {
      if (now > b.until) { b.el.remove(); return false; }
      const o = b.sid === this.game.sid ? this.me : this.others.get(b.sid);
      if (!o) { b.el.style.display = 'none'; return true; }
      b.el.style.display = '';
      const p = at(o.x, o.y, 30);
      b.el.style.left = `${p.x}px`;
      b.el.style.top = `${p.y}px`;
      return true;
    });
  }

  bubble(sid, text) {
    const e = el('div', { class: 'bubble', text });
    this.labelsEl.append(e);
    this.bubbles.push({ sid, el: e, until: performance.now() + 4000 });
  }

  clearLabels() {
    for (const e of this.labels.values()) e.remove();
    this.labels.clear();
    for (const b of this.bubbles) b.el.remove();
    this.bubbles = [];
  }

  // どこに いるか
  areaName() {
    const x = Math.floor(this.me.x), y = Math.floor(this.me.y);
    return number17(this.map, x, y, (f) => this.hasFlag(f), this.map.areaName(x, y)); // 第159回: 番号に なった 土地（見せ方だけ）
  }

  areaBgm() {
    // 第4章の 砂ばくは 昼と 夜で 曲が かわる（maps/south.js の southBgmAt）
    // 第5章 Step 7: クモイ地方は 影の城が うかぶと 曲が かわる（4つめ … 世界の フラグ）
    // 第90回 A班: bgmAt が 何も 返さない 時は いつもの 曲（ミドリナ地方の 星祭りの 村）
    const at = this.map.bgmAt?.(Math.floor(this.me.x), Math.floor(this.me.y), !!this.game.sky?.isNight(), (f) => this.hasFlag(f));
    if (at) return at;
    if (at === '') return null; // 第6部: 曲を 止める 所（''。audio.play(null) は 止める）
    if (this.map.kind === 'dungeon') return this.map.bgm || 'cave';
    const name = this.areaName();
    for (const p of Object.values(PLACES)) if (p.name === name) return p.bgm;
    if (name === 'ささやきの森') return 'forest';
    // 第146回 A班: bgmAt の ない 町・フィールドは、その マップの 曲（第3部 第3章から 先の 24の マップで、いつもの フィールドの 曲に なって いた）
    return this.map.bgm || 'field';
  }
}
