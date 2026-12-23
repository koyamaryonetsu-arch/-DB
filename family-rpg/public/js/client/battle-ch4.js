// 第4章の たたかいの がめんの しかけ（client/battle.js から よぶ。サーバーがわは shared/battle-ch4.js）
// ・「道具」の コマンド: 月の鏡（まぼろしの 分身が いる 戦い）と、そうびしたまま 使う 道具（魔神のランプ）
// ・まぼろしの 分身: 本物の 足もとの 小さな 影・分身が 消える ときの えんしゅつ・まぼろしが もどる 前ぶれ
// ・ボスの 大技（砂嵐・砂の大うず・砂しぶき・大ジャンプ）は、がめんの まん中に 大きく（render/battlefx-ch4.js）
// ・砂に もぐる（Step 6 の 砂クジラ）: もぐった 敵は 砂の 山に なって ねらえない。砂が もり上がると 山が ゆれて 前ぶれ
import { burrowPlace } from '../shared/battle-ch4.js';
import { ABILITIES } from '../shared/data/abilities.js';
import { ITEMS } from '../shared/data/items.js';
import { BW, BH } from './render/battlefx.js';
// 第4章 Step 7 の 砂の底の神殿と モルガナ（battle-temple.js）
import { TEMPLE_SCREEN_ANIMS, TEMPLE_ALLY_FX, templePresent } from './battle-temple.js';
// 第5章 Step 2 の 星の塔と 星の番人アルゴス（見通しの目。battle-ch5.js）
import { TOWER_SCREEN_ANIMS, TOWER_ALLY_FX, towerPresent } from './battle-ch5.js';
// 第5章 Step 3・4 の クモイ地方・古い神殿の 魔物と ガイアイーター（battle-gaia.js）
import { GAIA_SCREEN_ANIMS, GAIA_ALLY_FX } from './battle-gaia.js';
// 第5章 Step 5 の 星読みの里・思い出の迷宮の 魔物と ノクトの影（battle-nocto.js）
import { NOCTO_SCREEN_ANIMS, NOCTO_ALLY_FX } from './battle-nocto.js';
// 第5章 Step 6・7 の 根の島・大地の神殿の 魔物と ノクト（1回目。battle-earth.js）
import { EARTH_SCREEN_ANIMS, EARTH_ALLY_FX } from './battle-earth.js';
// 第5章 Step 9 の ノクト（本気）・魔王ソリトゥス（battle-final.js）
import { FINAL_SCREEN_ANIMS, FINAL_ALLY_FX } from './battle-final.js';
// 第5章 Step 8 の 影の城の 魔物と 3人の まぼろし（battle-phantom.js）
import { PHANTOM_SCREEN_ANIMS, PHANTOM_ALLY_FX } from './battle-phantom.js';
// 第2部 第6章 Step 1・2 の 魔物と サンドクロック・ギアドン（battle-ch6.js）
import { CH6_SCREEN_ANIMS, CH6_ALLY_FX } from './battle-ch6.js';
// 第2部 第6章 Step 3・4 の 魔物と 星くいのよる鳥・ペンデュラ（battle-road.js）
import { ROAD_SCREEN_ANIMS, ROAD_ALLY_FX } from './battle-road.js';
// 第2部 第6章 Step 5 の 時計塔の 魔物と カリヨン（battle-tokei.js）
import { TOKEI_SCREEN_ANIMS, TOKEI_ALLY_FX } from './battle-tokei.js';
import { TOKEI6_SCREEN_ANIMS, TOKEI6_ALLY_FX } from './battle-tokei6.js';
// 第2部 第7章 第1幕 の 魔物・ウツボきょうだい・オクタリア（battle-c7.js）
import { C7_SCREEN_ANIMS, C7_ALLY_FX } from './battle-c7.js';
// 第2部 第7章 第2幕 の 魔物・ジョリーホック号・ホック船長（battle-c7s.js）
import { C7S_SCREEN_ANIMS, C7S_ALLY_FX } from './battle-c7s.js';
// 第2部 第7章 第3幕 の 魔物・マレフィナ（黒い 竜）・カイの影（battle-c7i.js）
import { C7I_SCREEN_ANIMS, C7I_ALLY_FX } from './battle-c7i.js';
// 第2部 第8章 第1幕 の 魔物・オウムのイアゴン・大臣ジャハール（battle-c8a.js）
import { C8A_SCREEN_ANIMS, C8A_ALLY_FX } from './battle-c8a.js';
// 第2部 第8章 第2幕 の 魔物・ペイニックと パニクル・よみの王ハデロス（battle-c8b.js）
import { C8B_SCREEN_ANIMS, C8B_ALLY_FX } from './battle-c8b.js';
// 第2部 第8章 第3幕 の 魔物・マジカメック・初代大魔王クッパード（battle-c8c.js）
import { C8C_SCREEN_ANIMS, C8C_ALLY_FX } from './battle-c8c.js';
// 第2部 第8章 第4幕 の 魔物・時の門番フリーゾン・心の ためし・ソリトゥス（battle-c8r.js）
import { C8R_SCREEN_ANIMS, C8R_ALLY_FX } from './battle-c8r.js';
// 第3部 第1章 第1幕 の 魔物・スイトール1号・ホシモリ（battle-c9a.js）
import { C9A_SCREEN_ANIMS, C9A_ALLY_FX } from './battle-c9a.js';
// 第3部 第1章 第2幕 の 魔物・デデドン大王・てらす（battle-c9b.js）
import { C9B_SCREEN_ANIMS, C9B_ALLY_FX } from './battle-c9b.js';
// 第3部 第1章 第3幕 の 魔物・ナゾカケ・ヒックリカエール2号（battle-c9c.js）
import { C9C_SCREEN_ANIMS, C9C_ALLY_FX } from './battle-c9c.js';
// 第3部 第1章 第4幕 の 魔物・あそびたい魔人 ムウ・星のうた（battle-c9d.js）
import { C9D_SCREEN_ANIMS, C9D_ALLY_FX } from './battle-c9d.js';
// 第3部 第2章 第1幕 の 魔物・タマゴン・モルド（battle-c10a.js）
import { C10A_SCREEN_ANIMS, C10A_ALLY_FX } from './battle-c10a.js';
// 第3部 第2章 第2幕 の 魔物・ゲッコー・シロフクロウ（battle-c10b.js）
import { C10B_SCREEN_ANIMS, C10B_ALLY_FX } from './battle-c10b.js';
// 第3部 第2章 第3幕 の 魔物・たいさ・アルゴル（battle-c10c.js）
import { C10C_SCREEN_ANIMS, C10C_ALLY_FX } from './battle-c10c.js';
// 第3部 第2章 第4幕 の 門の 番人・ミラーレ（battle-c10d.js）
import { C10D_SCREEN_ANIMS, C10D_ALLY_FX } from './battle-c10d.js';
// 第3部 第3章 第1幕 の 星座のけもの・いかり船長（battle-c11a.js）
import { C11A_SCREEN_ANIMS, C11A_ALLY_FX } from './battle-c11a.js';
// 第3部 第3章 第2幕 の ランプの番人・月のむかえ オボロ（battle-c11b.js）
import { C11B_SCREEN_ANIMS, C11B_ALLY_FX } from './battle-c11b.js';
// 第3部 第3章 第3幕 の バラバラン3号・近衛の隊長エース（battle-c11c.js）
import { C11C_SCREEN_ANIMS, C11C_ALLY_FX } from './battle-c11c.js';
// 第3部 第3章 第4幕 の 塔の 魔物・かがやきの女王ポラリス（battle-c11d.js）
import { C11D_SCREEN_ANIMS, C11D_ALLY_FX } from './battle-c11d.js';
// 第4部 第1章 第1幕 の 魔物・ポケット団・大ダコ（battle-c12a.js）
import { C12A_SCREEN_ANIMS, C12A_ALLY_FX } from './battle-c12a.js';
// 第4部 第1章 第2幕 の 魔物・ヌルリと ニュルリ・海の魔女ウズーラ（battle-c12b.js）
import { C12B_SCREEN_ANIMS, C12B_ALLY_FX } from './battle-c12b.js';
// 第4部 第1章 第3幕 の 魔物・バブルボーイ・ワイダムマシン（battle-c12c.js）
import { C12C_SCREEN_ANIMS, C12C_ALLY_FX } from './battle-c12c.js';
// 第4部 第1章 第4幕 の 魔物・ポケットロボ・ガブリュウ（battle-c12d.js）
import { C12D_SCREEN_ANIMS, C12D_ALLY_FX } from './battle-c12d.js';
// 第4部 第2章 第1幕 の 魔物・3きょうだい・グリンチョ（battle-c13a.js）
import { C13A_SCREEN_ANIMS, C13A_ALLY_FX } from './battle-c13a.js';
// 第4部 第2章 第2幕 の 魔物・フランケボルト・ドラキュロン・朝日のかけら（battle-c13b.js）
import { C13B_SCREEN_ANIMS, C13B_ALLY_FX, c13bItemEntries, c13bItemPick, DAWN_ID, DAWN_INFO } from './battle-c13b.js';
// 第4部 第2章 第3幕 の 魔物・猿の兵たち・ウエスティア・金のくつ（battle-c13c.js）
import { C13C_SCREEN_ANIMS, C13C_ALLY_FX, c13cItemEntries, c13cItemPick, BOOTS_ID, BOOTS_INFO } from './battle-c13c.js';
// 第4部 第2章 第4幕 の 魔物・ポケット団・ほしがりの影（battle-c13d.js）
import { C13D_SCREEN_ANIMS, C13D_ALLY_FX } from './battle-c13d.js';

export const MIRROR_ID = 'moon_mirror';
const MIRROR_INFO = '月の光で、まぼろしの分身を全て消す。本物は、まぶしくて1回動けなくなる。\n使うと、光がもどるまで少し時間がかかる。';

// 敵が 使うと、がめんの まん中に 大きく 出す 技
const SCREEN_ANIMS = new Set(['sandstorm', 'sand_vortex', 'sand_spray', 'whale_jump', ...TEMPLE_SCREEN_ANIMS, ...TOWER_SCREEN_ANIMS, ...GAIA_SCREEN_ANIMS, ...NOCTO_SCREEN_ANIMS, ...EARTH_SCREEN_ANIMS, ...FINAL_SCREEN_ANIMS, ...PHANTOM_SCREEN_ANIMS, ...CH6_SCREEN_ANIMS, ...ROAD_SCREEN_ANIMS, ...TOKEI_SCREEN_ANIMS, ...TOKEI6_SCREEN_ANIMS, ...C7_SCREEN_ANIMS, ...C7S_SCREEN_ANIMS, ...C7I_SCREEN_ANIMS, ...C8A_SCREEN_ANIMS, ...C8B_SCREEN_ANIMS, ...C8C_SCREEN_ANIMS, ...C8R_SCREEN_ANIMS, ...C9A_SCREEN_ANIMS, ...C9B_SCREEN_ANIMS, ...C9C_SCREEN_ANIMS, ...C9D_SCREEN_ANIMS, ...C10A_SCREEN_ANIMS, ...C10B_SCREEN_ANIMS, ...C10C_SCREEN_ANIMS, ...C10D_SCREEN_ANIMS, ...C11A_SCREEN_ANIMS, ...C11B_SCREEN_ANIMS, ...C11C_SCREEN_ANIMS, ...C11D_SCREEN_ANIMS, ...C12A_SCREEN_ANIMS, ...C12B_SCREEN_ANIMS, ...C12C_SCREEN_ANIMS, ...C12D_SCREEN_ANIMS, ...C13A_SCREEN_ANIMS, ...C13B_SCREEN_ANIMS, ...C13C_SCREEN_ANIMS, ...C13D_SCREEN_ANIMS]);
// 味方の まどに 出す えんしゅつ（client/battle.js の allyFxKind）
export const CH4_ALLY_FX = { sandstorm: 'wind', sand_vortex: 'quake', sand_spray: 'wind', whale_jump: 'quake', ...TEMPLE_ALLY_FX, ...TOWER_ALLY_FX, ...GAIA_ALLY_FX, ...NOCTO_ALLY_FX, ...EARTH_ALLY_FX, ...FINAL_ALLY_FX, ...PHANTOM_ALLY_FX, ...CH6_ALLY_FX, ...ROAD_ALLY_FX, ...TOKEI_ALLY_FX, ...TOKEI6_ALLY_FX, ...C7_ALLY_FX, ...C7S_ALLY_FX, ...C7I_ALLY_FX, ...C8A_ALLY_FX, ...C8B_ALLY_FX, ...C8C_ALLY_FX, ...C8R_ALLY_FX, ...C9A_ALLY_FX, ...C9B_ALLY_FX, ...C9C_ALLY_FX, ...C9D_ALLY_FX, ...C10A_ALLY_FX, ...C10B_ALLY_FX, ...C10C_ALLY_FX, ...C10D_ALLY_FX, ...C11A_ALLY_FX, ...C11B_ALLY_FX, ...C11C_ALLY_FX, ...C11D_ALLY_FX, ...C12A_ALLY_FX, ...C12B_ALLY_FX, ...C12C_ALLY_FX, ...C12D_ALLY_FX, ...C13A_ALLY_FX, ...C13B_ALLY_FX, ...C13C_ALLY_FX, ...C13D_ALLY_FX };

// 第88回: 作品の 品の「使う」の せつめい（ch4ItemEntries が 入れて、ch4ItemInfo が 出す）
const USE_INFO = new Map();

// 「道具」の はじめに ならべる もの（a … コマンドを えらんでいる 味方）
export function ch4ItemEntries(scene, a) {
  const out = [];
  const m = scene.mirror;
  if (m) out.push({ label: ITEMS[MIRROR_ID].name, right: m.cd > 0 ? `あと${m.cd}` : '', value: MIRROR_ID, disabled: m.cd > 0 });
  // 第4部 第2章 第2幕: 朝日のかけら（こうもりの 間だけ 光る。battle-c13b.js）
  out.push(...c13bItemEntries(scene, a));
  // 第4部 第2章 第3幕: 金のくつ（ほうきを 回して いる 間だけ 光る。battle-c13c.js）
  out.push(...c13cItemEntries(scene, a));
  const acc = a?.acc && ITEMS[a.acc]?.equipUse ? a.acc : null;
  if (acc) out.push({ label: ITEMS[acc].name, right: a.accUsed ? '使った' : '装備中', value: acc, disabled: !!a.accUsed });
  // 第64回 ⑥c: れん金で「使う」効果を つけた 装備（何回でも。MP は いらない）
  // 第88回: 作品の 品の「使う」（once。技の 名前で ならべる。1つの 戦いで 1回。使った あとは うすく）
  for (const u of a?.gearUses || []) {
    const ab = ABILITIES[u.ability];
    if (!u.once) {
      out.push({ label: `${ITEMS[u.id]?.name || '装備'}（${ab?.name || ''}）`, right: '装備中', value: `gear:${u.slot}` });
      continue;
    }
    // G9班: 天候棒を 天候の 職業が つけて いる 時は、今の 天気で 技が かわる（u.weather。shared/battle-r88.js の useAbilityOf）
    const wx = u.weather ? weatherUseInfo(u) : '';
    USE_INFO.set(`gear:${u.slot}`, `${ITEMS[u.id]?.name || '装備'}の作品の力：${wx || ab?.desc || ''}\n1つの戦いで1回だけ。MPはいらない。${u.used ? '（この戦いでは、もう使った）' : ''}`);
    out.push({ label: u.weather ? `${ITEMS[u.id]?.name || '装備'}（天気）` : ab?.name || ITEMS[u.id]?.name || '装備', right: u.used ? '使った' : '1回', value: `gear:${u.slot}`, disabled: !!u.used });
  }
  return out;
}

// G9班: 天候棒の 天気ごとの 技（晴れ・雨・かみなり）
function weatherUseInfo(u) {
  const nm = (id) => ABILITIES[id]?.name || '';
  const w = u.weather || {};
  return [w.sun && `晴れ：${nm(w.sun)}`, w.rain && `雨：${nm(w.rain)}`, `雷・普通の空：${nm(w.thunder || u.ability)}`].filter(Boolean).join('／') + '\n今の天気で、使う技が変わる。';
}

// えらんだ 道具が 第4章の とくべつな 道具なら、そのまま 使う（true）。だれも ねらわない
export function ch4ItemPick(scene, id) {
  if (c13bItemPick(scene, id)) return true;
  if (c13cItemPick(scene, id)) return true;
  if (id !== MIRROR_ID && !ITEMS[id]?.equipUse && !String(id).startsWith('gear:')) return false;
  scene.send({ type: 'item', id });
  return true;
}

// 道具の せつめい（月の鏡は 戦いでの 使いかた）
export function ch4ItemInfo(id) {
  if (String(id).startsWith('gear:use_')) return USE_INFO.get(id) || '装備の作品の力を使う。1つの戦いで1回だけ。MPはいらない。'; // 第88回
  if (String(id).startsWith('gear:')) return '装備にこめた力を使う。何回でも使える。MPはいらない。\n（使うと、1回の行動になる）';
  if (id === DAWN_ID) return DAWN_INFO;
  if (id === BOOTS_ID) return BOOTS_INFO;
  return id === MIRROR_ID ? MIRROR_INFO : ITEMS[id]?.desc || '';
}

// イベントを 見せる とき（presentBody）: 月の鏡の 光の のこり・月の鏡と まぼろしの えんしゅつ・ボスの 大技
export function ch4Present(scene, ev, fx, anim, actor, lead) {
  if (ev.mirror !== undefined && scene.mirror) scene.mirror.cd = ev.mirror;
  const g = scene.game;
  if (fx.type === 'mirror') {
    const pts = (fx.targets || []).map((id) => scene.c.get(id)).filter(Boolean).map((t) => scene.center(t)).filter(Boolean);
    scene.fx.play('moon_mirror', pts.length ? pts : [{ x: BW / 2, y: BH * 0.55 }]);
    g.audio.sfx('sparkle');
    scene.banner('月の鏡！まぼろしが消えた！', 'combo');
  }
  if (fx.mirage) {
    g.audio.sfx('warn');
    scene.banner('！まぼろしの分身が現れた！', 'danger');
  }
  // 砂に もぐった（つぎの 番まで ねらえない）・砂が もり上がった（前ぶれ）・もぐっていて とどかない
  if (fx.burrow) {
    const t = scene.c.get(fx.actor);
    if (t) t.diveAt = scene.time; // しずむ 尾（drawSkyBurrow）
    g.audio.sfx(fx.burrow === 'sky' ? 'dark' : 'rumble');
    scene.banner(burrowPlace(fx.burrow).dive, 'danger');
  }
  if (fx.type === 'burrowRise') {
    const t = scene.c.get(fx.actor);
    const pt = t && scene.center(t);
    if (pt) scene.fx.play(fx.place === 'sky' ? 'sky_rise' : 'burrow_rise', [pt]);
    scene.shake(420, 3);
    g.audio.sfx('warn');
    scene.banner(burrowPlace(fx.place).rise, 'danger');
  }
  if (fx.type === 'burrowMiss') g.audio.sfx('miss');
  if (actor?.side === 'enemy' && SCREEN_ANIMS.has(anim)) {
    const go = () => { if (!scene.destroyed) scene.fx.play(anim, [{ x: BW / 2, y: BH * 0.62 }], null, { fromAlly: false, actorPt: scene.center(actor), ally: scene.allies().map((t) => scene.allyPt(t)) }); };
    if (lead) scene.fx.at(lead, go);
    else go();
  }
  // 砂の底の神殿と モルガナ（はね返す・鏡写し・水の衣・大波・水のろう・水の守りの歌）
  templePresent(scene, ev, fx, anim, actor);
  // 星の番人アルゴス（見通しの目）
  towerPresent(scene, ev, fx, anim, actor);
}

// 分身に 当たって 消えた（けっかの vanish）。たおれた ときの 音・点めつの かわりに、むらさきに ゆらいで 消える
export function vanishFx(scene, t) {
  t.vanished = true;
  scene.floatNum(t, 'まぼろし！', 'miss');
  const pt = scene.center(t);
  if (pt) scene.fx.burst(pt.x, pt.y, ['#d8b0ff', '#8a4ac8', '#ffffff'], 16, 45, { vy: -20 });
}

// 本物の 足もとの 小さな 影（地面に 落ちる。ゆれない）。m … computeLayout の 1つ、alpha … こさ
export function drawShade(x, m, alpha) {
  x.globalAlpha = alpha * 0.8;
  x.fillStyle = '#0a0414';
  x.beginPath();
  x.ellipse(m.x + m.w / 2, m.y + m.h + 0.5, m.w * 0.3, 3.2, 0, 0, Math.PI * 2);
  x.fill();
  x.globalAlpha = alpha;
}

// 砂に もぐっている 敵（すがたの かわりに 砂の 山。rising … 砂が もり上がった〈前ぶれ〉: 山が 大きく なって ゆれ、砂が はねる）
// m … computeLayout の 1つ、alpha … こさ
export function drawBurrow(x, m, time, rising, alpha) {
  const cx = m.x + m.w / 2, by = m.y + m.h;
  const k = rising ? 1 + Math.sin(time / 70) * 0.06 : 1;
  const jig = rising ? Math.round(Math.sin(time / 45) * 1.5) : 0;
  const rx = Math.max(14, m.w * 0.42) * k, ry = (rising ? 13 : 7) * k;
  x.globalAlpha = alpha;
  x.fillStyle = '#7a5a30';
  x.beginPath(); x.ellipse(cx + jig, by - 1, rx + 3, ry * 0.55 + 2, 0, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#c89a58';
  x.beginPath(); x.ellipse(cx + jig, by - ry * 0.35, rx, ry, 0, Math.PI, 0); x.fill();
  x.fillStyle = '#e8c486';
  x.beginPath(); x.ellipse(cx + jig - rx * 0.25, by - ry * 0.75, rx * 0.4, ry * 0.3, 0, 0, Math.PI * 2); x.fill();
  // 砂の 波もよう（まわる）
  x.strokeStyle = 'rgba(255,236,190,0.7)';
  x.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    const a = time / (rising ? 160 : 420) + i * 2.1;
    x.beginPath(); x.ellipse(cx + jig, by - 1, rx * (0.5 + i * 0.22), ry * 0.3 + i, 0, a, a + 1.6); x.stroke();
  }
  // もり上がる ときは 砂つぶが はねる
  if (rising) {
    x.fillStyle = '#f2d49a';
    for (let i = 0; i < 8; i++) {
      const ph = (time / 260 + i * 0.37) % 1;
      const px = cx + Math.cos(i * 2.4) * rx * 0.8, py = by - ry - ph * 18 + ph * ph * 22;
      x.fillRect(Math.round(px), Math.round(py), 2, 2);
    }
  }
  x.globalAlpha = 1;
}

// 夜空に もぐって いる 敵（星の骨くじら）: 砂の 山の かわりに、すがたの あった 所が 星の 水面に なる。もぐった すぐ あとは 尾が しずんで 消える
//   rising … 星が ぐらぐら ゆれて、下から 大きな 影が うかんで くる（前ぶれ）
export function drawSkyBurrow(x, m, time, rising, alpha) {
  const cx = m.x + m.w / 2, cy = m.y + m.h * 0.62, rx = Math.max(20, m.w * 0.5), ry = rx * 0.3;
  const jig = rising ? Math.sin(time / 42) * 1.8 : 0, dive = Math.min(1, Math.max(0, (time - (m.c?.diveAt ?? -9999)) / 1100));
  x.save();
  // 夜空の 水面
  const g = x.createRadialGradient(cx, cy, 2, cx, cy, rx);
  g.addColorStop(0, rising ? 'rgba(60,70,190,0.85)' : 'rgba(24,28,96,0.8)');
  g.addColorStop(0.7, 'rgba(18,20,72,0.6)');
  g.addColorStop(1, 'rgba(18,20,72,0)');
  x.globalAlpha = alpha;
  x.fillStyle = g;
  x.translate(0, cy * 0.66);
  x.scale(1, 0.34);
  x.beginPath(); x.arc(cx, cy, rx, 0, Math.PI * 2); x.fill();
  x.restore();
  x.save();
  // うかんで くる 影
  if (rising) {
    x.globalAlpha = alpha * (0.45 + Math.sin(time / 90) * 0.15);
    x.fillStyle = '#0a0c30';
    x.beginPath(); x.ellipse(cx + jig, cy, rx * 0.62, ry * 0.66, 0, 0, Math.PI * 2); x.fill();
  }
  // 輪
  x.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    const p = ((time / (rising ? 620 : 1700)) + i / 3) % 1, k = rising ? 1 - p : p;
    x.globalAlpha = alpha * Math.sin(p * Math.PI) * 0.8;
    x.strokeStyle = i % 2 ? '#8ab0ff' : '#e0ecff';
    x.beginPath(); x.ellipse(cx, cy, Math.max(1, rx * k), Math.max(1, ry * k), 0, 0, Math.PI * 2); x.stroke();
  }
  // 尾（しずみながら 消える）
  if (dive < 1) {
    const up = (1 - dive) * m.h * 0.5, w = Math.max(9, m.w * 0.17), ty = cy - up + 4;
    x.globalAlpha = alpha * (1 - dive);
    x.fillStyle = '#dfe8ff';
    x.strokeStyle = '#4a5aa8';
    x.beginPath();
    x.moveTo(cx - 2.5, cy); x.lineTo(cx - 1.5, ty + w * 0.5);
    x.quadraticCurveTo(cx - w * 0.5, ty + w * 0.3, cx - w, ty - w * 0.35);
    x.quadraticCurveTo(cx - w * 0.3, ty - w * 0.3, cx, ty + w * 0.08);
    x.quadraticCurveTo(cx + w * 0.3, ty - w * 0.3, cx + w, ty - w * 0.35);
    x.quadraticCurveTo(cx + w * 0.5, ty + w * 0.3, cx + 1.5, ty + w * 0.5);
    x.lineTo(cx + 2.5, cy); x.closePath(); x.fill(); x.stroke();
  }
  // 星（ふだんは またたく・前ぶれは ゆれる）
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4, d = 0.25 + ((i * 37) % 60) / 80, sx = cx + Math.cos(a) * rx * d + jig * (i % 2 ? 1 : -1), sy = cy + Math.sin(a) * ry * d - (i % 4 ? 0 : 8 + (i % 3) * 5) + (rising ? Math.sin(time / 38 + i) * 2 : 0);
    const r = (i % 3 ? 1.1 : 2) * (0.75 + Math.sin(time / 240 + i * 1.7) * 0.25) * (rising ? 1.35 : 1);
    x.globalAlpha = alpha * (0.55 + Math.sin(time / 260 + i * 2.1) * 0.4);
    x.fillStyle = i % 3 ? '#ffffff' : '#fff0b0';
    x.beginPath(); x.moveTo(sx, sy - r * 2); x.lineTo(sx + r * 0.5, sy - r * 0.5); x.lineTo(sx + r * 2, sy); x.lineTo(sx + r * 0.5, sy + r * 0.5); x.lineTo(sx, sy + r * 2); x.lineTo(sx - r * 0.5, sy + r * 0.5); x.lineTo(sx - r * 2, sy); x.lineTo(sx - r * 0.5, sy - r * 0.5); x.closePath(); x.fill();
  }
  x.restore();
}
