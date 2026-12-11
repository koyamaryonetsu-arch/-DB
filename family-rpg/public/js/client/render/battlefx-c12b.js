// 第4部 第1章 第2幕「大うずの帯」の 魔物・ヌルリと ニュルリ・海の魔女ウズーラ の 技の エフェクト
// （battlefx-c9b.js の playC9bFx の さいごに よばれる。ない anim なら false）
// 色: 海＝青と 白い しぶき・館＝真珠色と むらさき、うつぼ＝黄緑・青むらさき・くらい 光、ウズーラ＝むらさきの しょく手・くらい 海・金の まき貝
// 全体の 技（うずまきダンス・しおなみ・真珠のかがやき・子守歌・あやしい目の光・くらい海の魔法・大波・うずしお）は がめんの まん中に 大きく
//   （client/battle-c12b.js の C12B_SCREEN_ANIMS）
const SEA = ['#2a5a9a', '#6aa0e0', '#ffffff'];
const BOLT = ['#6ad8ff', '#d8f8ff', '#ffffff'];
const PEARL = ['#e8d8e8', '#fff4fa', '#ffffff'];
const INK = ['#1a1026', '#3a2a4a', '#6a5a8a'];
const EEL = ['#9ab83a', '#d8f07a', '#ffffff'];
const TENT = ['#5a2a7a', '#8a5aaa', '#d8a0d0'];
const DARK = ['#1c1a44', '#4a2a7a', '#a080e0'];
const GOLD = ['#a87818', '#f0c040', '#fff0a0'];

function hitEach(fx, targets, cols, opts = {}) {
  for (const [i, t] of targets.entries()) {
    const d = (opts.delay || 0) + i * (opts.step ?? 50);
    fx.burst(t.x, t.y - 6, cols, opts.n || 10, opts.spread || 40, { delay: d });
    fx.impact(t.x, t.y, { r: opts.r || 16, color: cols[1], delay: d });
  }
  if (opts.stop) fx.hitStop(opts.stop, opts.delay || 0, 1.6);
}

export function playC12bFx(fx, anim, targets, element, opts = {}, W = 256, H = 144) {
  const first = targets[0];
  const mid = { x: W / 2, y: H * 0.4 };
  switch (anim) {
    // ── ふつうの 魔物 ──
    case 'c12b_sting': for (const t of targets) { fx.swirl(t.x, t.y, BOLT, { n: 8, rad: 12, h: 8, life: 600, size: 2 }); fx.impact(t.x, t.y, { r: 14, color: BOLT[1], delay: 120 }); } return true;
    case 'c12b_spin': fx.flashAt(0, 'rgba(160,230,255,0.3)', 300); for (const [i, t] of targets.entries()) fx.swirl(t.x, t.y - 6, BOLT, { n: 10, rad: 14, h: 12, life: 700, size: 2, delay: i * 60 }); return true;
    case 'c12b_grab': hitEach(fx, targets, ['#4a3a8a', '#8a7ad0', '#ffffff'], { r: 18, stop: 110 }); return true;
    case 'c12b_ink': for (const t of targets) { fx.proj(t.x, t.y - 10, INK, { size: 4, travel: 200, from: { x: W * 0.5, y: H * 0.38 } }); fx.burst(t.x, t.y - 8, INK, 10, 30, { delay: 200 }); } return true;
    case 'c12b_spear': for (const t of targets) { fx.slash(t.x, t.y - 6, '#d8f0ff', 2); fx.impact(t.x, t.y, { r: 16, color: '#6aa0e0', delay: 60 }); } fx.hitStop(90, 60, 1.5); return true;
    case 'c12b_wave': fx.tintAt('rgba(80,140,230,0.35)', 900); for (const [i, t] of targets.entries()) fx.swirl(t.x, t.y - 6, SEA, { n: 12, rad: 16, h: 14, life: 760, size: 2, delay: i * 60 }); return true;
    case 'c12b_roll': hitEach(fx, targets, PEARL, { r: 18, stop: 110 }); return true;
    case 'c12b_shell': { const c = first || mid; for (let k = 0; k < 3; k++) fx.shock(c.x, c.y - 10, { r0: 6, r1: 28 + k * 8, color: '#fff4fa', w: 1, delay: k * 120, life: 600 }); return true; }
    case 'c12b_punch': hitEach(fx, targets, PEARL, { r: 20, stop: 120, n: 12 }); return true;
    case 'c12b_flash': fx.flashAt(0, 'rgba(255,250,255,0.45)', 360); for (const [i, t] of targets.entries()) fx.shock(t.x, t.y - 6, { r0: 4, r1: 28, color: '#fff4fa', w: 2, delay: 100 + i * 60, life: 500 }); return true;
    case 'c12b_bubble': for (const t of targets) { fx.proj(t.x, t.y - 8, ['#a0e0ff', '#e0f8ff', '#ffffff'], { size: 3, travel: 200, from: { x: W * 0.5, y: H * 0.34 } }); fx.burst(t.x, t.y - 8, ['#a0e0ff', '#e0f8ff', '#ffffff'], 10, 30, { delay: 200 }); } return true;
    case 'c12b_song': fx.tintAt('rgba(200,150,255,0.25)', 900); for (const [i, t] of targets.entries()) fx.twinkle(t.x, t.y - 18, { color: '#e8c8ff', size: 3, life: 900, delay: i * 80, spin: 1 }); return true;
    // ── うつぼ ──
    case 'c12w_bite': hitEach(fx, targets, EEL, { r: 18, stop: 110 }); return true;
    case 'c12w_coil': for (const t of targets) fx.swirl(t.x, t.y, EEL, { n: 10, rad: 12, h: 10, life: 700, size: 3 }); return true;
    case 'c12w_tail': hitEach(fx, targets, ['#6a6ad0', '#a8b0ff', '#ffffff'], { r: 18, stop: 110 }); return true;
    case 'c12w_glare': fx.tintAt('rgba(20,10,40,0.45)', 900); for (const [i, t] of targets.entries()) { fx.twinkle(t.x, t.y - 14, { color: '#ffe040', size: 3, life: 600, delay: i * 70, spin: 1 }); fx.burst(t.x, t.y - 6, INK, 10, 30, { delay: 200 + i * 60 }); } return true;
    // ── ウズーラ ──
    case 'c12u_whip': for (const t of targets) { fx.slash(t.x, t.y - 6, '#8a5aaa', 3); fx.impact(t.x, t.y, { r: 18, color: '#d8a0d0', delay: 60 }); } fx.hitStop(100, 60, 1.5); return true;
    case 'c12u_dark': fx.tintAt('rgba(20,10,50,0.55)', 1000); for (const [i, t] of targets.entries()) { fx.swirl(t.x, t.y - 6, DARK, { n: 12, rad: 16, h: 14, life: 760, size: 2, delay: i * 60 }); fx.burst(t.x, t.y - 6, DARK, 10, 34, { delay: 300 + i * 60 }); } return true;
    case 'c12u_bubble': for (const t of targets) { fx.proj(t.x, t.y - 8, INK, { size: 5, travel: 220, from: { x: W * 0.5, y: H * 0.36 } }); fx.burst(t.x, t.y - 8, INK, 12, 36, { delay: 220 }); } return true;
    case 'c12u_slam': hitEach(fx, targets, TENT, { r: 24, stop: 150, n: 14 }); return true;
    case 'c12u_wave': fx.tintAt('rgba(60,120,220,0.45)', 1000); fx.flashAt(0, 'rgba(220,240,255,0.35)', 260); for (const [i, t] of targets.entries()) { fx.swirl(t.x, t.y - 6, SEA, { n: 14, rad: 18, h: 16, life: 800, size: 3, delay: i * 50 }); fx.burst(t.x, t.y - 4, SEA, 12, 40, { delay: 260 + i * 50 }); } fx.hitStop(120, 260, 1.6); return true;
    case 'c12u_whirl': fx.tintAt('rgba(90,60,160,0.35)', 900); for (const [i, t] of targets.entries()) fx.swirl(t.x, t.y, ['#4a3a8a', '#8a7ad0', '#d8d0ff'], { n: 14, rad: 18, h: 6, life: 820, size: 2, delay: i * 60 }); return true;
    case 'c12u_steal': {
      // 声の 光の 玉が 首かざりへ
      const c = mid;
      for (const t of targets) {
        fx.twinkle(t.x, t.y - 16, { color: '#a0f0ff', size: 4, life: 700, spin: 1 });
        fx.proj(c.x, c.y, ['#a0f0ff', '#e0ffff', '#ffffff'], { size: 4, travel: 420, delay: 300, from: { x: t.x, y: t.y - 16 } });
      }
      fx.tintAt('rgba(120,60,180,0.3)', 900);
      return true;
    }
    case 'c12u_glow': { const c = first || mid; fx.glow?.(c.x, c.y - 4, { color: '#a0f0ff', r: 18, life: 700, alpha: 0.4 }); for (let k = 0; k < 3; k++) fx.twinkle(c.x + (k - 1) * 8, c.y - 14, { color: GOLD[2], size: 2, life: 700, delay: k * 90, spin: 1 }); return true; }
    default: return false;
  }
}
