// 第3部 第1章 第2幕「鉱山の底の先」の スピカの てらす・デデドン大王・皿・ふつうの 魔物の がめん
// （client/battle-c9a.js から よぶ。サーバーがわは shared/battle-c9b.js）
// ・てらすの たまりぐあい（星の子の光の 横）: 「てらす ◆◆◇◇」→ たまると「てらす OK」（snapshot の spica.teru・ev.c9Spica.teru）
// ・コマンド: たまって いて 役に 立つ とき（大王の まっ暗・見えにくい 魔物）は いちばん 上に「スピカ：てらす」（c9bCmdItems・c9bCmdPick）
// ・大王: 皿を 見るまでの しるし（●●○）・大ジャンプの 前ぶれ・しょんぼり。勝つと たおれずに すわりこむ（え の コマ 2・3。c9bSprite）
// ・皿: 見られて いる 皿に 金の わと「ねらわれている！こわせ！」・まっ暗の 間は「？」
// ・まっ暗: がめん ぜんたいを 暗い 青で おおう（こわく しない。スピカの 光の まわりは 少し 明るい）。てらすと うすく なる
// ・見えにくい 魔物（大ミミズ）: 暗い かげで おおう（てらすと 消える）
import { C9B_DEDEDON, C9B_DISH_IDS } from '../shared/data/monsters-c9b.js';
import { TERU } from '../shared/data/abilities-c9b.js';
import { monsterCanvas } from './render/monsters.js';
// 第3部 第1章 第3幕: ナゾカケ・ヒックリカエール2号（battle-c9c.js。C9C_OWN_TELE・C9C_SCREEN_ANIMS・C9C_ALLY_FX・C9C_SFX は client/battle-c8r.js・battle-ch4.js・battle.js が じかに まぜる）
import { c9cSprite, c9cDraw, c9cPresent, c9cCmdItems, c9cCmdPick } from './battle-c9c.js';
// 第3部 第1章 第4幕: 星のうた・あそびたい魔人 ムウ（battle-c9d.js。C9D_OWN_TELE・C9D_SCREEN_ANIMS・C9D_ALLY_FX・C9D_SFX は client/battle-c8r.js・battle-ch4.js・battle.js が じかに まぜる）
import { c9dHud, c9dSprite, c9dDraw, c9dPresent, c9dCmdItems, c9dCmdPick } from './battle-c9d.js';
// 第3部 第2章 第1幕: タマゴン・モルド（battle-c10a.js。C10A_OWN_TELE・C10A_SCREEN_ANIMS・C10A_ALLY_FX・C10A_SFX は client/battle-c8r.js・battle-ch4.js・battle.js が じかに まぜる）
import { c10aSprite, c10aDraw, c10aPresent, c10aCmdInfo } from './battle-c10a.js';
// 第3部 第2章 第2幕: ゲッコー・シロフクロウ（battle-c10b.js。C10B_OWN_TELE・C10B_SCREEN_ANIMS・C10B_ALLY_FX・C10B_SFX は client/battle-c8r.js・battle-ch4.js・battle.js が じかに まぜる）
import { c10bSprite, c10bDraw, c10bPresent, c10bCmdItems, c10bCmdPick } from './battle-c10b.js';
// 第3部 第2章 第3幕: たいさ・アルゴル（battle-c10c.js。C10C_OWN_TELE・C10C_SCREEN_ANIMS・C10C_ALLY_FX・C10C_SFX は client/battle-c8r.js・battle-ch4.js・battle.js が じかに まぜる）
import { c10cSprite, c10cDraw, c10cPresent, c10cCmdItems, c10cCmdPick } from './battle-c10c.js';
// 第3部 第2章 第4幕: 門の 番人・ミラーレ・音を鳴らす（battle-c10d.js。C10D_OWN_TELE・C10D_SCREEN_ANIMS・C10D_ALLY_FX・C10D_SFX は client/battle-c8r.js・battle-ch4.js・battle.js が じかに まぜる）
import { c10dSprite, c10dDraw, c10dPresent, c10dCmdItems, c10dCmdPick } from './battle-c10d.js';
// 第3部 第3章 第1幕: 星座のけもの・いかり船長・時計を投げる（battle-c11a.js。C11A_OWN_TELE・C11A_SCREEN_ANIMS・C11A_ALLY_FX・C11A_SFX は client/battle-c8r.js・battle-ch4.js・battle.js が じかに まぜる）
import { c11aSprite, c11aDraw, c11aPresent, c11aCmdItems, c11aCmdPick } from './battle-c11a.js';
// 第3部 第3章 第2幕: ランプの番人・月のむかえ オボロ・よびかける（battle-c11b.js。C11B_OWN_TELE・C11B_SCREEN_ANIMS・C11B_ALLY_FX・C11B_SFX は client/battle-c8r・ch4・battle.js）
import { c11bSprite, c11bDraw, c11bPresent, c11bCmdItems, c11bCmdPick } from './battle-c11b.js';
// 第3部 第3章 第3幕: バラバラン3号・近衛の隊長エース・アルゴルにたのむ（battle-c11c.js。C11C_OWN_TELE・C11C_SCREEN_ANIMS・C11C_ALLY_FX・C11C_SFX は client/battle-c8r・ch4・battle.js）
import { c11cSprite, c11cDraw, c11cPresent, c11cCmdItems, c11cCmdPick } from './battle-c11c.js';
// 第3部 第3章 第4幕: 鏡と月の使い・かがやきの女王ポラリス・手をつなぐ・八つの音（battle-c11d.js。C11D_OWN_TELE・C11D_SCREEN_ANIMS・C11D_ALLY_FX・C11D_SFX は client/battle-c8r・ch4・battle.js）
import { c11dSprite, c11dDraw, c11dPresent, c11dCmdItems, c11dCmdPick } from './battle-c11d.js';
// 第4部 第1章 第1幕: ポケット団・大ダコ（battle-c12a.js。C12A_SCREEN_ANIMS・C12A_ALLY_FX・C12A_SFX は client/battle-ch4・battle.js）
import { c12aSprite, c12aDraw, c12aPresent } from './battle-c12a.js';
// 第4部 第1章 第2幕: ヌルリと ニュルリ・海の魔女ウズーラ（battle-c12b.js。C12B_SCREEN_ANIMS・C12B_ALLY_FX・C12B_SFX は client/battle-ch4・battle.js）
import { c12bSprite, c12bDraw, c12bPresent } from './battle-c12b.js';
// 第4部 第1章 第3幕: バブルボーイ・ワイダムマシン（battle-c12c.js。C12C_SCREEN_ANIMS・C12C_ALLY_FX・C12C_SFX は client/battle-ch4・battle.js）
import { c12cSprite, c12cDraw, c12cPresent } from './battle-c12c.js';
// 第4部 第1章 第4幕: ポケットロボ・ガブリュウ（battle-c12d.js。C12D_SCREEN_ANIMS・C12D_ALLY_FX・C12D_SFX は client/battle-ch4・battle.js）
import { c12dSprite, c12dDraw, c12dPresent } from './battle-c12d.js';
// 第4部 第2章 第1幕: 3きょうだい・グリンチョ（battle-c13a.js。C13A_SCREEN_ANIMS・C13A_ALLY_FX・C13A_SFX は client/battle-ch4・battle.js）
import { c13aSprite, c13aDraw, c13aPresent } from './battle-c13a.js';
// 第4部 第2章 第2幕: フランケボルト・ドラキュロン・こうもり（battle-c13b.js。C13B_SCREEN_ANIMS・C13B_ALLY_FX・C13B_SFX は client/battle-ch4・battle.js）
import { c13bSprite, c13bDraw, c13bPresent, c13bNoteDawn } from './battle-c13b.js';
// 第4部 第2章 第3幕: 空とぶ猿の兵たち・ウエスティア（battle-c13c.js。C13C_SCREEN_ANIMS・C13C_ALLY_FX・C13C_SFX は client/battle-ch4・battle.js）
import { c13cSprite, c13cDraw, c13cPresent, c13cNoteBoots } from './battle-c13c.js';
// 第4部 第2章 第4幕: ポケット団・ほしがりの影（battle-c13d.js。C13D_SCREEN_ANIMS・C13D_ALLY_FX・C13D_SFX は client/battle-ch4・battle.js）
import { c13dSprite, c13dDraw, c13dPresent } from './battle-c13d.js';
// 第4部 第3章 第1幕: ガブロク・フエフキン（battle-c14a.js。技の 絵は render/skfx-m4.js）
import { c14aDraw, c14aPresent } from './battle-c14a.js';
// 第4部 第3章 第2幕: 大ガチョウ・ガリガン（battle-c14b.js。技の 絵は render/skfx-m5.js）
import { c14bDraw, c14bPresent } from './battle-c14b.js';
// 第4部 第3章 第3幕: ほしがり 4たい（battle-c14c.js。技の 絵は render/skfx-m6.js）
import { c14cDraw, c14cPresent } from './battle-c14c.js';
// 第4部 第3章 第4幕: 大きなほしがり（battle-c14d.js。技の 絵は render/skfx-m7.js）
import { c14dDraw, c14dPresent, c14dCmdItems, c14dCmdPick } from './battle-c14d.js';
// 第5部 第1章 第1幕: 大ガニの きょうだい・大ヤドカリ（battle-c15a.js。技の 絵は render/skfx-m8.js）
import { c15aDraw, c15aPresent } from './battle-c15a.js';
// 第5部 第1章 第2幕: 風切りのオオツバサ・草山のドスン（battle-c15b.js。命令「声を出す」「横へ飛ぶ」・技の 絵は render/skfx-m9.js）
import { c15bDraw, c15bPresent, c15bCmdItems, c15bCmdPick } from './battle-c15b.js';
// 第5部 第1章 第3幕: からくりおり・船長と 大だる船（battle-c15c.js。技の 絵は render/skfx-m10.js）
import { c15cDraw, c15cPresent, c15cCmdItems, c15cCmdPick } from './battle-c15c.js';
// 第5部 第1章 第4幕: カゲバシリの長・大あごの王（battle-c15d.js。技の 絵は render/skfx-m11.js）
import { c15dDraw, c15dPresent, c15dCmdItems, c15dCmdPick } from './battle-c15d.js';
// 第5部 第2章 第1幕: ノボセ（battle-c16a.js。技の 絵は render/skfx-m12.js）
import { c16aDraw, c16aPresent, c16aCmdItems, c16aCmdPick } from './battle-c16a.js';
// 第5部 第2章 第2幕・第3幕: ドロドン・モフ大王（battle-c16bc.js。技の 絵は render/skfx-m13.js）
import { c16bcDraw, c16bcPresent, c16bcCmdItems, c16bcCmdPick } from './battle-c16bc.js';
// 第4幕: ヒエモエ・相棒が いっしょに 戦う（battle-c16d.js。技の 絵は render/skfx-m14.js）
import { c16dDraw, c16dPresent, c16dCmdItems, c16dCmdPick } from './battle-c16d.js';
// 第3章（battle-c17.js。技の 絵は render/skfx-m15.js）
import { c17Draw, c17Present, c17CmdItems, c17CmdPick } from './battle-c17.js';
// 第6部（battle-c18.js。技の 絵は render/skfx-m16.js）
import { c18Draw, c18Present, c18CmdItems, c18CmdPick } from './battle-c18.js';

// 前ぶれの バナーを 自分で 出す（client/battle-c9a.js の C9A_OWN_TELE に まぜる）
export const C9B_OWN_TELE = [C9B_DEDEDON];
export const C9B_SCREEN_ANIMS = ['c9k_light', 'c9k_jump', 'c9k_soup', 'c9b_teru', 'c9u_wave', 'c9k_ehhen'];
export const C9B_ALLY_FX = {
  c9u_pinch: 'claw', c9u_bubble: 'down', c9u_bonk: 'quake', c9u_spore: 'down', c9u_fang: 'claw', c9u_wave: 'down', c9u_dive: 'wind',
  c9u_wrap: 'quake', c9u_dust: 'wind', c9u_dig: 'quake', c9u_poke: 'claw', c9u_line: 'claw', c9u_ladle: 'quake', c9u_soup: 'fire',
  c9k_mallet: 'quake', c9k_belly: 'quake', c9k_ehhen: 'down', c9k_spin: 'wind', c9k_jump: 'quake', c9k_soup: 'fire',
};
export const C9B_SFX = {
  c9u_pinch: 'hit', c9u_bubble: 'sparkle', c9u_shell: 'buff', c9u_bonk: 'hit', c9u_spore: 'sparkle', c9u_glow: 'sparkle', c9u_fang: 'hit', c9u_wave: 'warn', c9u_dive: 'hit',
  c9u_wrap: 'smash', c9u_dust: 'hit', c9u_dig: 'smash', c9u_poke: 'hit', c9u_line: 'hit', c9u_ehhen: 'buff', c9u_ladle: 'hit', c9u_soup: 'fire', c9u_lid: 'buff',
  c9k_mallet: 'smash', c9k_belly: 'hit', c9k_ehhen: 'warn', c9k_spin: 'hit', c9k_watch: 'warn', c9k_eat: 'blast', c9k_sulk: 'hit', c9k_light: 'blast',
  c9k_jumpup: 'warn', c9k_jump: 'blast', c9k_soup: 'fire', c9k_dish: 'sparkle', c9b_teru: 'sparkle',
};
const DISH_LABEL = { meat: 'にく', cake: 'ケーキ', soup: 'からいスープ' };

export const teruText = (t) => (!t ? '' : t.charge >= t.max ? '照らす OK' : `照らす ${'◆'.repeat(t.charge)}${'◇'.repeat(Math.max(0, t.max - t.charge))}`);

const CSS = `
.c9a-hud .c9b-teru { margin-left: 6px; color: #bff4ff; letter-spacing: 1px; }
.c9a-hud .c9b-teru.ok { color: #fff6c8; text-shadow: 0 0 6px rgba(255, 246, 200, 0.95); animation: c9b-pulse 1s infinite; }
@keyframes c9b-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.6; } }
.c9b-dark { position: absolute; inset: 0; z-index: 2; pointer-events: none; opacity: 0; transition: opacity 0.8s;
  background: radial-gradient(circle at 12% 10%, rgba(255, 246, 200, 0.18) 0 10%, rgba(8, 10, 30, 0.62) 28%, rgba(4, 4, 16, 0.78) 100%); }
.c9b-dark.on { opacity: 1; }
.c9b-dark.lit { opacity: 0.32; }
`;
function addCss() {
  if (typeof document === 'undefined' || document.getElementById('c9b-css')) return;
  const s = document.createElement('style');
  s.id = 'c9b-css';
  s.textContent = CSS;
  document.head.append(s);
}

// ───────────── てらすの たまりぐあい（client/battle-c9a.js の c9aHud の さいご）─────────────
export function c9bHud(scene) {
  const t = scene.c9spica?.teru;
  const h = scene.c9hud;
  if (t && h && typeof document !== 'undefined') {
    addCss();
    if (!h.teru) {
      h.teru = document.createElement('span');
      h.teru.className = 'c9b-teru';
      h.el.append(h.teru);
    }
    h.teru.textContent = teruText(t);
    h.teru.classList.toggle('ok', t.charge >= t.max);
  }
  // 第3部 第1章 第4幕: 星のうたの たまりぐあい（battle-c9d.js）
  c9dHud(scene);
}

// まっ暗の おおい（大王の 戦い。がめんの 上に 1まい）
function darkLayer(scene, on, lit) {
  if (typeof document === 'undefined' || !scene.stage) return;
  if (!scene.c9bDark) {
    if (!on && !lit) return;
    addCss();
    scene.c9bDark = document.createElement('div');
    scene.c9bDark.className = 'c9b-dark';
    scene.stage.append(scene.c9bDark);
  }
  const el = scene.c9bDark;
  const want = on ? 'on' : lit ? 'lit' : '';
  if (el.dataset.k === want) return;
  el.dataset.k = want;
  el.classList.toggle('on', !!on);
  el.classList.toggle('lit', !on && !!lit);
}

// ───────────── え（client/battle-c9a.js の c9aSprite の あと）─────────────
export function c9bSprite(c, frame) {
  // 第3部 第1章 第4幕: ムウの ばたんきゅう・すわりこむ（battle-c9d.js）
  const d = c9dSprite(c, frame);
  if (d) return d;
  // 第3部 第2章 第1幕: 勝った あと メカが 止まる（battle-c10a.js）
  const d10 = c10aSprite(c, frame);
  if (d10) return d10;
  // 第3部 第2章 第2幕: びしょぬれ・おじぎ（battle-c10b.js）
  const d10b = c10bSprite(c, frame);
  if (d10b) return d10b;
  // 第3部 第2章 第3幕: しょんぼり・ひざを つく（battle-c10c.js）
  const d10c = c10cSprite(c, frame);
  if (d10c) return d10c;
  // 第3部 第2章 第4幕: 番人の まくの 色・ひびの 入った 鏡（battle-c10d.js）
  const d10d = c10dSprite(c, frame);
  if (d10d) return d10d;
  // 第3部 第3章 第1幕: にげる 船長（battle-c11a.js）
  const d11a = c11aSprite(c, frame);
  if (d11a) return d11a;
  // 第3部 第3章 第2幕: 暗い ランプ・引いていく オボロ（battle-c11b.js）
  const d11b = c11bSprite(c, frame);
  if (d11b) return d11b;
  // 第3部 第3章 第3幕: カードに もどる 隊長（battle-c11c.js）
  const d11c = c11cSprite(c, frame);
  if (d11c) return d11c;
  // 第3部 第3章 第4幕: ひざを つく 中ボス・手を 下ろす 女王（battle-c11d.js）
  const d11d = c11dSprite(c, frame);
  // 第4部 第1章 第1幕: 名のりの ポーズ・目を 回す 大ダコ（battle-c12a.js）
  // 第4部 第1章 第2幕: おこった うつぼ・大きく なった ウズーラ（battle-c12b.js）
  // 第4部 第1章 第3幕: あわの 中の 人・止まった バブルボーイ・ワイダムマシンの 色・カプセル（battle-c12c.js）
  // 第4部 第1章 第4幕: 湖に 口を 近づけた・ねむった ガブリュウ（battle-c12d.js）
  // 第4部 第2章 第1幕: ごちそうを 抱えあげた・すわりこんだ グリンチョ（battle-c13a.js）
  // 第4部 第2章 第2幕: かみなりを ためた・しびれた・すわりこんだ フランケボルト／マントを 広げた・こうもりの むれ・ふらふら・顔を かくした ドラキュロン（battle-c13b.js）
  // 第4部 第2章 第3幕: 仲間を つかんだ 猿の兵／ほうきを 回す・ぐらついた・ほうきが おれて 落ちた ウエスティア（battle-c13c.js）
  // 第4部 第2章 第4幕: 道具を 掲げた ポケット団／しるしを 持った・手を のばした・湖へ にげる ほしがりの影（battle-c13d.js）
  const d13d = c13dSprite(c, frame);
  if (d13d) return d13d;
  const d13c = c13cSprite(c, frame);
  if (d13c) return d13c;
  const d13b = c13bSprite(c, frame);
  if (d13b) return d13b;
  const d13a = c13aSprite(c, frame);
  if (d13a) return d13a;
  const d12d = c12dSprite(c, frame);
  if (d12d) return d12d;
  const d12c = c12cSprite(c, frame);
  if (d12c) return d12c;
  const d12b = c12bSprite(c, frame);
  if (d12b) return d12b;
  const d12a = c12aSprite(c, frame);
  if (d12a) return d12a;
  if (d11d) return d11d;
  if (c?.species === C9B_DEDEDON && c.kDown) return monsterCanvas(C9B_DEDEDON, (frame ? 1 : 0) + 2);
  // 第3部 第1章 第3幕: 目を 回した メカ（battle-c9c.js）
  return c9cSprite(c, frame);
}

function tag(x, tx, ty, text, base, bg, fg, wd = 30) {
  x.globalAlpha = base * 0.88;
  x.fillStyle = bg;
  x.fillRect(Math.round(tx - wd / 2), Math.round(ty - 5), wd, 10);
  x.globalAlpha = base;
  x.fillStyle = fg;
  x.font = 'bold 7px sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(text, tx, ty + 0.5);
  x.textAlign = 'start';
  x.textBaseline = 'alphabetic';
}
function dots(x, cx, y, on, max, base, T) {
  const gap = 10, x0 = cx - ((max - 1) * gap) / 2;
  for (let i = 0; i < max; i++) {
    const lit = i < on;
    const last = lit && on === 1;
    x.globalAlpha = base * 0.6;
    x.fillStyle = '#060c18';
    x.beginPath();
    x.arc(x0 + i * gap, y, 4.5, 0, Math.PI * 2);
    x.fill();
    x.globalAlpha = base * (lit ? (last ? 0.7 + Math.sin(T / 80) * 0.3 : 0.95) : 0.3);
    x.fillStyle = lit ? (last ? '#ff4a6a' : '#ffd040') : '#2a2040';
    x.beginPath();
    x.arc(x0 + i * gap, y, 3.2, 0, Math.PI * 2);
    x.fill();
  }
  x.globalAlpha = base;
}

// ───────────── たたかいの え（client/battle-c9a.js の c9aDraw の さいご）─────────────
export function c9bDraw(scene, x, m, c, px, py, w, h, base) {
  const T = scene.time || 0;
  // 第3部 第1章 第3幕: なぞ・砂の めもり（battle-c9c.js）
  c9cDraw(scene, x, m, c, px, py, w, h, base);
  // 第3部 第1章 第4幕: ムウの まど・しるし（battle-c9d.js）
  c9dDraw(scene, x, m, c, px, py, w, h, base);
  // 第3部 第2章 第1幕: 中ボスの まど・しるし（battle-c10a.js）
  c10aDraw(scene, x, m, c, px, py, w, h, base);
  // 第3部 第2章 第2幕: 中ボスの まど・場所の 名前・しるし（battle-c10b.js）
  c10bDraw(scene, x, m, c, px, py, w, h, base);
  // 第3部 第2章 第3幕: ボスの まど・うき石の まど・しるし（battle-c10c.js）
  c10cDraw(scene, x, m, c, px, py, w, h, base);
  // 第3部 第2章 第4幕: 上の まど・色の しるし（battle-c10d.js）
  c10dDraw(scene, x, m, c, px, py, w, h, base);
  // 第3部 第3章 第1幕: 上の まど・時計の しるし（battle-c11a.js）
  c11aDraw(scene, x, m, c, px, py, w, h, base);
  // 第3部 第3章 第2幕: 上の まど・明るい／暗い の しるし（battle-c11b.js）
  c11bDraw(scene, x, m, c, px, py, w, h, base);
  // 第3部 第3章 第3幕: 上の まど（カード・メカの 体）・しるし（battle-c11c.js）
  c11cDraw(scene, x, m, c, px, py, w, h, base);
  // 第3部 第3章 第4幕: 上の まど（前に いる 方・まく・思い出／輪・はかり）・しるし（battle-c11d.js）
  c11dDraw(scene, x, m, c, px, py, w, h, base);
  // 第4部 第1章 第1幕: 名のり・足の のこりの しるし（battle-c12a.js）
  c12aDraw(scene, x, m, c, px, py, w, h, base);
  // 第4部 第1章 第2幕: おこった・おこりそう・声が 入って いる・前ぶれの しるし（battle-c12b.js）
  c12bDraw(scene, x, m, c, px, py, w, h, base);
  // 第4部 第1章 第3幕: あわの 前ぶれ・あわの 中の 人・ボディの 色の しるし（battle-c12c.js）
  c12cDraw(scene, x, m, c, px, py, w, h, base);
  // 第4部 第1章 第4幕: ロボの しるし・水を 飲む 前ぶれと 止める ゲージ（battle-c12d.js）
  c12dDraw(scene, x, m, c, px, py, w, h, base);
  // 第4部 第2章 第1幕: パンに 手を のばした 子・ごちそうを 抱えあげた グリンチョの しるし（battle-c13a.js）
  c13aDraw(scene, x, m, c, px, py, w, h, base);
  // 第4部 第2章 第2幕: かみなりを ためた フランケボルト・こうもり・ふらふらの ドラキュロンの しるし（battle-c13b.js）
  c13bDraw(scene, x, m, c, px, py, w, h, base);
  // 第4部 第2章 第3幕: つかんで いる 猿・ほうきを 回して いる 魔女の しるし（battle-c13c.js）
  c13cDraw(scene, x, m, c, px, py, w, h, base);
  // 第4部 第2章 第4幕: 道具を 持った 人・手を のばした 影と 取りもどす ゲージの しるし（battle-c13d.js）
  c13dDraw(scene, x, m, c, px, py, w, h, base);
  // 第4部 第3章 第1幕: 耳を すませた ガブロク・今 吹いて いる 曲の しるし（battle-c14a.js）
  c14aDraw(scene, x, m, c, px, py, w, h, base);
  // 第4部 第3章 第2幕: 前ぶれ・卵の 番の 数・手に 取った 物・大皿の しるし（battle-c14b.js）
  c14bDraw(scene, x, m, c, px, py, w, h, base);
  // 第4部 第3章 第4幕: もや・大皿・わける 番の 札（battle-c14d.js。第3幕の しるしの 前に）
  c14dDraw(scene, x, m, c, px, py, w, h, base);
  // 第4部 第3章 第3幕: 前ぶれと 返し方・まっ暗・すきだらけの しるし（battle-c14c.js）
  c14cDraw(scene, x, m, c, px, py, w, h, base);
  // 第5部 第1章 第1幕: 当てる 数・ねらわれた 人・貝の しるし（battle-c15a.js）
  c15aDraw(scene, x, m, c, px, py, w, h, base);
  // 第5部 第1章 第2幕: 影・声の 数・草の 玉の しるし（battle-c15b.js）
  c15bDraw(scene, x, m, c, px, py, w, h, base);
  // 第5部 第1章 第3幕: おり・たる・チクタクの しるし（battle-c15c.js）
  c15cDraw(scene, x, m, c, px, py, w, h, base);
  // 第5部 第1章 第4幕: 群れ・大口の しるし（battle-c15d.js）
  c15dDraw(scene, x, m, c, px, py, w, h, base);
  // 第5部 第2章 第1幕: 湯かげんの しるし（battle-c16a.js）
  c16aDraw(scene, x, m, c, px, py, w, h, base);
  // 第2幕・第3幕: 赤い 所・なだれの しるし（battle-c16bc.js）
  c16bcDraw(scene, x, m, c, px, py, w, h, base);
  c16dDraw(scene, x, m, c, px, py, w, h, base); // 第4幕
  c17Draw(scene, x, m, c, px, py, w, h, base); // 第3章
  c18Draw(scene, x, m, c, px, py, w, h, base); // 第6部
  // 大王
  if (c?.species === C9B_DEDEDON) {
    darkLayer(scene, c.alive && c.kDark, c.alive && c.kLit);
    if (!c.alive || c.kDown) return;
    if (c.kJump) {
      x.globalAlpha = base * (0.5 + Math.sin(T / 70) * 0.4);
      x.strokeStyle = '#ff4a6a';
      x.lineWidth = 2;
      x.beginPath();
      x.ellipse(px + w / 2, py + h, w * 0.6, 8, 0, 0, Math.PI * 2);
      x.stroke();
      x.globalAlpha = base;
      tag(x, px + w / 2, Math.max(8, py + 6), '大ジャンプが来る！防御で守れ！', base, '#3a0a1a', '#ffd06a', 108);
    } else if (c.kRest) {
      tag(x, px + w / 2, Math.max(8, py + 6), 'しょんぼり…', base, '#1a2a40', '#bff4ff', 50);
    } else if (c.kWatch === '?') {
      tag(x, px + w / 2, Math.max(8, py + 6), '何かを見ている…照らそう！', base, '#14142a', '#d8d8ff', 96);
    } else if (!c.kWatch && c.kWatchEvery) {
      dots(x, px + w / 2, Math.max(6, py + 4), c.kWatchLeft || 0, c.kWatchEvery, base, T);
    }
    return;
  }
  if (!c?.alive) return;
  // 皿
  if (c.dish9) {
    if (c.dishWatched) {
      x.globalAlpha = base * (0.55 + Math.sin(T / 70) * 0.4);
      x.strokeStyle = '#ffd040';
      x.lineWidth = 2;
      x.beginPath();
      x.arc(px + w / 2, py + h / 2, Math.min(w, h) * 0.62, 0, Math.PI * 2);
      x.stroke();
      x.globalAlpha = base;
      tag(x, px + w / 2, Math.max(8, py - 2), 'ねらわれている！こわせ！', base, '#3a0a1a', '#ffd06a', 90);
    } else if (c.dishDark) {
      tag(x, px + w / 2, Math.max(8, py - 2), '？', base, '#14142a', '#d8d8ff', 14);
    }
    return;
  }
  // 見えにくい 魔物（大ミミズ）: 暗い かげ
  if (c.hide9) {
    x.globalAlpha = base * (0.55 + Math.sin(T / 300) * 0.08);
    const g = x.createRadialGradient(px + w / 2, py + h / 2, 2, px + w / 2, py + h / 2, Math.max(w, h) * 0.62);
    if (g?.addColorStop) {
      g.addColorStop(0, 'rgba(5,5,15,0.9)');
      g.addColorStop(0.7, 'rgba(5,5,15,0.75)');
      g.addColorStop(1, 'rgba(5,5,15,0)');
    }
    x.fillStyle = g?.addColorStop ? g : '#05050f';
    x.fillRect(Math.round(px - w * 0.15), Math.round(py - h * 0.15), Math.round(w * 1.3), Math.round(h * 1.3));
    x.globalAlpha = base;
    tag(x, px + w / 2, py + h + 4, '見えにくい', base, '#14142a', '#d8d8ff', 40);
  }
}

// ───────────── イベントを 見せる とき（client/battle-c9a.js の c9aPresent の さいご）─────────────
export function c9bPresent(scene, ev) {
  const g = scene.game;
  const warn = (t) => { g.audio.sfx('warn'); scene.banner(t, 'danger'); };
  const good = (t, s = 'crit') => { g.audio.sfx(s); scene.banner(t, 'combo'); };
  const nm = (id) => scene.c?.get?.(id)?.name || '';
  if (ev.c9Spica?.teru && scene.c9spica) {
    scene.c9spica.teru = { ...ev.c9Spica.teru };
    c9bHud(scene);
  }
  if (ev.c9Spica?.teruReady) good('スピカの光がたまった！「照らす」が使える！', 'sparkle');
  if (ev.c9kWatch) {
    if (ev.c9kWatch.kind) warn(`！大王が${DISH_LABEL[ev.c9kWatch.kind]}を見ている！先にこわせ！`);
    else warn('！大王が何かを見ている…スピカに照らしてもらおう！');
  }
  if (ev.c9kBreak?.stop) good('ごちそうを取り上げた！大王はしょんぼり。', 'sparkle');
  if (ev.c9kEat) { scene.shake?.(400, 4); warn(`${DISH_LABEL[ev.c9kEat.kind]}を食べられた…！`); }
  if (ev.c9kDark) { scene.shake?.(600, 4); scene.banner('広間が、真っ暗に…！', 'danger'); }
  if (ev.c9bTeru) good('スピカの光で、辺りが明るくなった！', 'sparkle');
  if (ev.c9kJumpUp) warn('！大ジャンプが来る！「防御」で身を守ろう！');
  if (ev.c9kJump) scene.shake?.(900, 10);
  if (ev.c9kDown) { scene.shake?.(500, 3); good('大王は、おなかを鳴らして、座りこんだ！', 'sparkle'); }
  // 第3部 第1章 第3幕（battle-c9c.js）
  c9cPresent(scene, ev);
  // 第3部 第1章 第4幕（battle-c9d.js）
  c9dPresent(scene, ev);
  // 第3部 第2章 第1幕（battle-c10a.js）
  c10aPresent(scene, ev);
  // 第3部 第2章 第2幕（battle-c10b.js）
  c10bPresent(scene, ev);
  // 第3部 第2章 第3幕（battle-c10c.js）
  c10cPresent(scene, ev);
  // 第3部 第2章 第4幕（battle-c10d.js）
  c10dPresent(scene, ev);
  // 第3部 第3章 第1幕（battle-c11a.js）
  c11aPresent(scene, ev);
  // 第3部 第3章 第2幕（battle-c11b.js）
  c11bPresent(scene, ev);
  // 第3部 第3章 第3幕（battle-c11c.js）
  c11cPresent(scene, ev);
  // 第3部 第3章 第4幕（battle-c11d.js）
  c11dPresent(scene, ev);
  // 第4部 第1章 第1幕（battle-c12a.js）
  c12aPresent(scene, ev);
  // 第4部 第1章 第2幕（battle-c12b.js）
  c12bPresent(scene, ev);
  // 第4部 第1章 第3幕（battle-c12c.js）
  c12cPresent(scene, ev);
  // 第4部 第1章 第4幕（battle-c12d.js）
  c12dPresent(scene, ev);
  // 第4部 第2章 第1幕（battle-c13a.js）
  c13aPresent(scene, ev);
  // 第4部 第2章 第2幕（battle-c13b.js）
  c13bNoteDawn(scene, ev);
  c13bPresent(scene, ev);
  // 第4部 第2章 第3幕（battle-c13c.js）
  c13cNoteBoots(scene, ev);
  c13cPresent(scene, ev);
  // 第4部 第2章 第4幕（battle-c13d.js）
  c13dPresent(scene, ev);
  // 第4部 第3章 第1幕（battle-c14a.js）
  c14aPresent(scene, ev);
  // 第4部 第3章 第2幕（battle-c14b.js）
  c14bPresent(scene, ev);
  // 第4部 第3章 第3幕（battle-c14c.js）
  c14cPresent(scene, ev);
  // 第4部 第3章 第4幕（battle-c14d.js）
  c14dPresent(scene, ev);
  // 第5部 第1章 第1幕（battle-c15a.js）
  c15aPresent(scene, ev);
  // 第5部 第1章 第2幕（battle-c15b.js）
  c15bPresent(scene, ev);
  // 第5部 第1章 第3幕（battle-c15c.js）
  c15cPresent(scene, ev);
  // 第5部 第1章 第4幕（battle-c15d.js）
  c15dPresent(scene, ev);
  // 第5部 第2章 第1幕（battle-c16a.js）
  c16aPresent(scene, ev);
  // 第2幕・第3幕（battle-c16bc.js）
  c16bcPresent(scene, ev);
  c16dPresent(scene, ev); // 第4幕
  c17Present(scene, ev); // 第3章
  c18Present(scene, ev); // 第6部
}

// ───────────── コマンド（client/battle-c9a.js の c9aCmdItems・c9aCmdPick）─────────────
// てらすが 役に 立つ とき: 大王の まっ暗（てらして いない）・見えにくい 魔物が いる
function teruUseful(scene) {
  const en = scene.enemies?.() || [];
  // 第3部 第2章 第1幕: モルドの カビの かべ・カビの ある 仲間（battle-c10a.js）
  // 第3部 第2章 第2幕: シロフクロウ（てらすと 本物が 光る。battle-c10b.js）
  // 第4部 第3章 第3幕: ランプのほしがりの まっ暗（battle-c14c.js）
  // 第3部 第2章 第3幕: たいさの 雷の 前ぶれ（まぶしく して 外す）・アルゴルの やみの とばり（battle-c10c.js）
  return en.some((e) => e.alive && (e.kDark || e.hide9 || (e.c14cKind === 'dark' && e.ask14c) || e.wall || (e.c10Kind === 'owl' && !e.c10Down && !en.some((o) => o.owlLit)) || (e.c10Kind === 'colonel' && !e.c10Down && !e.dazzle && (e.stones || []).some((s) => s.lit)) || (e.c10Kind === 'algol' && !e.c10Down && e.veil > 0) || (e.species === 'c10d_copy' && e.mirror) || (e.c11cKind === 'ace' && !e.c11cDown && (e.cards11c || []).some((k) => !k.up && !k.used && !k.eaten)) || (e.c11dKind === 'queen' && !e.c11dDown && (e.rings11d || []).some((r) => r.m.includes('spica'))))) || (scene.allies?.() || []).some((x) => x.alive && x.kabi10 > 0);
}
export function c9bCmdItems(scene, a) {
  // 第3部 第1章 第3幕: こたえる・ひっくり返す（battle-c9c.js。てらすより 先）
  const cc = c9cCmdItems(scene, a);
  // 第3部 第1章 第4幕: スピカ：星のうた（battle-c9d.js）
  const cd = c9dCmdItems(scene, a);
  // 第3部 第2章 第2幕: 水の音を鳴らす（battle-c10b.js。てらすより 先）
  const cx = c10bCmdItems(scene, a);
  // 第3部 第2章 第3幕: うつる（battle-c10c.js。いちばん 上）
  const ck = c10cCmdItems(scene, a);
  // 第3部 第2章 第4幕: 音を鳴らす（battle-c10d.js。いちばん 上）
  const cn = c10dCmdItems(scene, a);
  // 第3部 第3章 第1幕: 時計を投げる（battle-c11a.js。いちばん 上）
  const cp = c11aCmdItems(scene, a);
  // 第3部 第3章 第2幕: よびかける（battle-c11b.js。いちばん 上）
  const cy = c11bCmdItems(scene, a);
  // 第3部 第3章 第3幕: アルゴルにたのむ（battle-c11c.js。いちばん 上）
  const ce = c11cCmdItems(scene, a);
  // 第3部 第3章 第4幕: 手をつなぐ・八つの音・中ボスの 音を鳴らす／よびかける（battle-c11d.js。いちばん 上）
  const c4 = c11dCmdItems(scene, a);
  // 第5部 第1章 第2幕: 声を出す・横へ飛ぶ（battle-c15b.js。いちばん 上）
  const cu = c15bCmdItems(scene, a);
  // 第5部 第1章 第3幕: 中からたたく・歌う・打ち返す・受け流す（battle-c15c.js。いちばん 上）
  const cv = c15cCmdItems(scene, a);
  // 第5部 第1章 第4幕: 背中を合わせる・骨を立てる（battle-c15d.js。いちばん 上）
  const cw = c15dCmdItems(scene, a);
  // 第5部 第2章 第1幕: 湯おけ（battle-c16a.js。いちばん 上）
  const cg = c16aCmdItems(scene, a);
  // 第2幕・第3幕: 赤い所をたたく・となりとくっつく・毛の中にとびこむ（battle-c16bc.js。いちばん 上）
  const ch = c16bcCmdItems(scene, a);
  // 第4幕: 雪玉を投げる・焼き石を投げる（battle-c16d.js。いちばん 上）
  const cj = c16dCmdItems(scene, a);
  const cr = c18CmdItems(scene, a); // 第6部（battle-c18.js。いちばん 上）
  const cq = c17CmdItems(scene, a); // 第3章（battle-c17.js。いちばん 上）
  // 第3部 第3章 第4幕: 中ボスの 戦いでは「よびかける」を この 幕の 物（前に いる 方の じゅん）だけに する（同じ 行き先の コマンドは 1つ）
  // 第4部 第3章 第4幕: わける（battle-c14d.js。いちばん 上）
  const cs = c14dCmdItems(scene, a);
  const items = [...cr.items, ...cs.items, ...cq.items, ...cj.items, ...ch.items, ...cg.items, ...cw.items, ...cv.items, ...cu.items, ...c4.items, ...ce.items, ...cy.items, ...cp.items, ...cn.items, ...ck.items, ...cx.items, ...cc.items, ...cd.items].filter((it, i, arr) => arr.findIndex((x) => x.value === it.value) === i);
  let info = cr.info || cs.info || cq.info || cj.info || ch.info || cg.info || cw.info || cv.info || cu.info || c4.info || ce.info || cy.info || cp.info || cn.info || ck.info || cx.info || cc.info || cd.info || c10aCmdInfo(scene, a);
  const t = scene.c9spica?.teru;
  if (!a || !t || t.charge < t.max || !(a.abilities || []).includes(TERU) || !teruUseful(scene)) return { items, info, only: !!cr.info };
  items.push({ html: '<span class="dual-cmd">スピカ：照らす</span>', value: 'c9bteru', cls: 'k-dual' });
  info = info || 'スピカの光がたまっている！「スピカ：照らす」で、暗闇をはらおう（しばらく明るい）。';
  return { items, info, only: !!cr.info };
}
export function c9bCmdPick(scene, a, value) {
  // 第3部 第3章 第4幕: 手をつなぐ・八つの音・中ボスの 戦いの 音を鳴らす／よびかける（battle-c11d.js。先に 受ける）
  if (c11dCmdPick(scene, a, value) || c14dCmdPick(scene, a, value) || c15bCmdPick(scene, a, value) || c15cCmdPick(scene, a, value) || c15dCmdPick(scene, a, value) || c16aCmdPick(scene, a, value) || c16bcCmdPick(scene, a, value) || c16dCmdPick(scene, a, value) || c17CmdPick(scene, a, value) || c18CmdPick(scene, a, value)) return true;
  if (value === 'c9canswer' || value === 'c9cflip') return c9cCmdPick(scene, a, value);
  if (value === 'c9dsong') return c9dCmdPick(scene, a, value);
  if (value === 'c10bring') return c10bCmdPick(scene, a, value);
  if (value === 'c10cmove') return c10cCmdPick(scene, a, value);
  if (value === 'c10dring') return c10dCmdPick(scene, a, value);
  if (value === 'c11apass') return c11aCmdPick(scene, a, value);
  if (value === 'c11bcall') return c11bCmdPick(scene, a, value);
  if (value === 'c11ceat') return c11cCmdPick(scene, a, value);
  if (value !== 'c9bteru') return false;
  scene.send({ type: 'ability', id: TERU });
  return true;
}
export { C9B_DISH_IDS };
