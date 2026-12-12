// 第4部 第2章 第3幕「風の国」の 魔物・空とぶ猿の兵たち・西の魔女 ウエスティア の 技の エフェクト
// （battlefx-c9b.js の playC9bFx の さいごに よばれる。ない anim なら false）
// 色: 高原＝麦わら色と 空色・村＝小麦粉の 白・塔＝木と 歯車の 茶色、猿の兵＝青い 羽と 赤、ウエスティア＝みどりの 風と むらさき、金のくつ＝金色
// 全体の 技（ふわふわの毛・カアカアさわぐ・粉けむり・砂ぼこり・つむじあらし・つばさの風・つむじ風・ひっひっひの呪い・たつまき）は
//   がめんの まん中に 大きく（client/battle-c13c.js の C13C_SCREEN_ANIMS）
const WOOL = ['#c8b888', '#f0e8c8', '#ffffff'];
const SKY = ['#4a7ab0', '#9acaf0', '#ffffff'];
const FLOUR = ['#d8d0c0', '#f8f4ec', '#ffffff'];
const DUST = ['#8a6a3a', '#d8b878', '#fff0c8'];
const WOOD = ['#5a4428', '#a8803a', '#f0d8a0'];
const GALE = ['#4a8a6a', '#a8e0c0', '#f0fff8'];
const FEATHER = ['#2a3a5a', '#7a90b8', '#e0e8ff'];
const RED = ['#8a1a1a', '#c83030', '#ffb0a0'];
const HEX = ['#3a1a4a', '#9a5ac0', '#e8c0ff'];
const GOLD = ['#a8802a', '#ffd860', '#fffbe0'];

function hitEach(fx, targets, cols, opts = {}) {
  for (const [i, t] of targets.entries()) {
    const d = (opts.delay || 0) + i * (opts.step ?? 50);
    fx.burst(t.x, t.y - 6, cols, opts.n || 10, opts.spread || 40, { delay: d });
    fx.impact(t.x, t.y, { r: opts.r || 16, color: cols[1], delay: d });
  }
  if (opts.stop) fx.hitStop(opts.stop, opts.delay || 0, 1.6);
}
function swirlAll(fx, targets, cols, tint) {
  fx.tintAt(tint, 900);
  for (const [i, t] of targets.entries()) {
    fx.swirl(t.x, t.y - 6, cols, { n: 12, rad: 16, h: 14, life: 760, size: 3, delay: i * 60 });
    fx.burst(t.x, t.y - 4, cols, 10, 34, { delay: 260 + i * 60 });
  }
}
function ringsAll(fx, targets, color, tint) {
  fx.tintAt(tint, 900);
  for (const [i, t] of targets.entries()) for (let k = 0; k < 2; k++) fx.shock(t.x, t.y - 8, { r0: 4, r1: 22 + k * 8, color, w: 1, delay: i * 60 + k * 120, life: 600 });
}
function slashEach(fx, targets, color, cols, n = 1) {
  for (const t of targets) {
    for (let k = 0; k < n; k++) fx.slash(t.x + (k - (n - 1) / 2) * 4, t.y - 6, color, 2);
    fx.impact(t.x, t.y, { r: 14, color: cols[1], delay: 60 });
  }
}

export function playC13cFx(fx, anim, targets, element, opts = {}, W = 256, H = 144) {
  const first = targets[0];
  const mid = { x: W / 2, y: H * 0.4 };
  switch (anim) {
    // ── ふつうの 魔物 ──
    case 'c13c_ram': hitEach(fx, targets, WOOL, { r: 20, stop: 120, n: 12 }); return true;
    case 'c13c_wool': swirlAll(fx, targets, WOOL, 'rgba(240,230,200,0.25)'); return true;
    case 'c13c_peck': slashEach(fx, targets, '#c0e0e0', SKY, 2); return true;
    case 'c13c_caw': ringsAll(fx, targets, '#3a4a5a', 'rgba(20,30,40,0.3)'); return true;
    case 'c13c_bite': slashEach(fx, targets, '#ffffff', FLOUR, 2); return true;
    case 'c13c_flour': fx.flashAt(0, 'rgba(255,250,240,0.4)', 260); swirlAll(fx, targets, FLOUR, 'rgba(255,250,240,0.3)'); return true;
    case 'c13c_spin': hitEach(fx, targets, DUST, { r: 18, stop: 100 }); return true;
    case 'c13c_dust': swirlAll(fx, targets, DUST, 'rgba(200,170,110,0.3)'); return true;
    case 'c13c_horn': slashEach(fx, targets, '#f0d8a0', WOOD, 1); fx.hitStop(110, 60, 1.5); return true;
    case 'c13c_turn': { const c = first || mid; for (let k = 0; k < 3; k++) fx.shock(c.x, c.y - 8, { r0: 6, r1: 22 + k * 8, color: '#a8803a', w: 1, delay: k * 120, life: 600 }); return true; }
    case 'c13c_slam': hitEach(fx, targets, GALE, { r: 20, stop: 120, n: 12 }); return true;
    case 'c13c_gust': swirlAll(fx, targets, GALE, 'rgba(160,220,190,0.3)'); return true;
    // ── 空とぶ猿の兵 ──
    case 'c13m_claw': slashEach(fx, targets, '#ffd0c0', RED, 3); return true;
    case 'c13m_dive': for (const t of targets) fx.proj(t.x, t.y - 8, FEATHER, { size: 3, travel: 160, from: { x: t.x + 20, y: 0 } }); hitEach(fx, targets, FEATHER, { r: 20, stop: 120, delay: 160 }); return true;
    case 'c13m_wing': swirlAll(fx, targets, FEATHER, 'rgba(80,110,160,0.3)'); return true;
    case 'c13m_grab': {
      // つかんで 飛び上がる（羽が 舞う・上へ 風の すじ）
      const c = first || mid;
      fx.burst(c.x, c.y - 10, FEATHER, 14, 36);
      for (const [i, t] of targets.entries()) fx.shock(t.x, t.y - 8, { r0: 4, r1: 18, color: '#ff7060', w: 2, delay: 120 + i * 80, life: 500 });
      return true;
    }
    case 'c13m_carry': {
      // 遠くへ 運ぶ（羽と 風が 空へ ぬけて いく）
      const c = targets[1] || first || mid;
      fx.swirl(c.x, c.y - 10, FEATHER, { n: 14, rad: 18, h: 30, life: 900, size: 3 });
      fx.proj(c.x, 0, SKY, { size: 4, travel: 300, from: { x: c.x, y: c.y } });
      return true;
    }
    // ── 西の魔女 ウエスティア ──
    case 'c13w_broom': hitEach(fx, targets, DUST, { r: 20, stop: 130, n: 12 }); return true;
    case 'c13w_kick': hitEach(fx, targets, ['#3a3a48', '#8a8a9a', '#ffffff'], { r: 18, stop: 110 }); return true;
    case 'c13w_gust': swirlAll(fx, targets, GALE, 'rgba(120,200,160,0.3)'); return true;
    case 'c13w_hex': ringsAll(fx, targets, '#9a5ac0', 'rgba(40,10,60,0.35)'); return true;
    case 'c13w_spin': {
      // ほうきを 回す（みどりの 風の 輪が どんどん 大きく）
      const c = first || mid;
      fx.tintAt('rgba(60,120,90,0.3)', 900);
      fx.swirl(c.x, c.y - 30, GALE, { n: 16, rad: 22, h: 10, life: 900, size: 3 });
      for (let k = 0; k < 3; k++) fx.shock(c.x, c.y - 30, { r0: 6, r1: 26 + k * 12, color: '#a8e0c0', w: 2, delay: k * 140, life: 600 });
      return true;
    }
    case 'c13w_tornado': {
      // たつまき（がめんの まん中に 大きな うず → みんなを まきこむ）
      fx.tintAt('rgba(60,100,80,0.4)', 1100);
      fx.swirl(W / 2, H * 0.55, GALE, { n: 26, rad: 40, h: 60, life: 1100, size: 4 });
      for (const [i, t] of targets.entries()) {
        fx.swirl(t.x, t.y - 6, GALE, { n: 10, rad: 14, h: 20, life: 700, size: 3, delay: 200 + i * 70 });
        fx.burst(t.x, t.y - 4, DUST, 10, 34, { delay: 380 + i * 70 });
      }
      fx.hitStop(140, 360, 1.6);
      return true;
    }
    case 'c13w_stop': {
      // ほうきが 止まる（金色の 小さな 星）
      const c = first || mid;
      for (let k = 0; k < 4; k++) fx.twinkle(c.x + (k - 1.5) * 10, c.y - 32, { color: '#ffd860', size: 3, life: 800, delay: k * 110, spin: 1 });
      return true;
    }
    case 'c13w_boots': {
      // 金のくつ（ゆかから 金色の 光の 輪・がめんが 金色に 光る）
      fx.flashAt(0, 'rgba(255,230,120,0.6)', 500);
      fx.tintAt('rgba(255,220,120,0.25)', 900);
      fx.shock(W / 2, H * 0.75, { r0: 6, r1: 130, color: '#ffd860', w: 3, life: 700 });
      for (const [i, t] of targets.entries()) fx.burst(t.x, t.y - 20, GOLD, 16, 40, { delay: 200 + i * 60 });
      return true;
    }
    default: void HEX; return false;
  }
}
