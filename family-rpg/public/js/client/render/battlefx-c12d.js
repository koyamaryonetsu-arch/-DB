// 第4部 第1章 第4幕「みなもとの約束」の 魔物・ポケットロボ・ガブリュウ の 技の エフェクト
// （battlefx-c9b.js の playC9bFx の さいごに よばれる。ない anim なら false）
// 色: 山の 洞窟＝こい 青みどりと 岩の 色・湖＝すんだ 水色、ポケットロボ＝さびた 金属と ばく発、ガブリュウ＝青い 水と しぶき
// 全体の 技（こだまの声・みずけむり・みずはね・ぐるぐるアーム・まどからばくだん・みずのいき・おおなみ）は がめんの まん中に 大きく
//   （client/battle-c12d.js の C12D_SCREEN_ANIMS）
const WATER = ['#2a68b0', '#7ab0e6', '#ffffff'];
const LAKE = ['#3a86c8', '#aad6f4', '#ffffff'];
const MOSS = ['#2a6a3a', '#7ac88a', '#d8ffe0'];
const ROCK = ['#5a4e3e', '#a89a80', '#f0e8d8'];
const RUST = ['#5a4e3e', '#b8aa90', '#ffb02a'];
const FIRE = ['#d8402a', '#ffb02a', '#fff0a0'];
const DARKW = ['#14282e', '#5ad0c8', '#e6fbff'];

function hitEach(fx, targets, cols, opts = {}) {
  for (const [i, t] of targets.entries()) {
    const d = (opts.delay || 0) + i * (opts.step ?? 50);
    fx.burst(t.x, t.y - 6, cols, opts.n || 10, opts.spread || 40, { delay: d });
    fx.impact(t.x, t.y, { r: opts.r || 16, color: cols[1], delay: d });
  }
  if (opts.stop) fx.hitStop(opts.stop, opts.delay || 0, 1.6);
}
function splashAll(fx, targets, cols, tint) {
  fx.tintAt(tint, 900);
  for (const [i, t] of targets.entries()) {
    fx.swirl(t.x, t.y - 6, cols, { n: 12, rad: 16, h: 14, life: 760, size: 3, delay: i * 60 });
    fx.burst(t.x, t.y - 4, cols, 10, 34, { delay: 260 + i * 60 });
  }
}

export function playC12dFx(fx, anim, targets, element, opts = {}, W = 256, H = 144) {
  const first = targets[0];
  const mid = { x: W / 2, y: H * 0.4 };
  switch (anim) {
    // ── ふつうの 魔物 ──
    case 'c12d_fang': hitEach(fx, targets, DARKW, { r: 16, stop: 100 }); return true;
    case 'c12d_echo': fx.tintAt('rgba(20,60,60,0.35)', 800); for (const [i, t] of targets.entries()) for (let k = 0; k < 2; k++) fx.shock(t.x, t.y - 8, { r0: 4, r1: 20 + k * 8, color: '#5ad0c8', w: 1, delay: i * 60 + k * 120, life: 600 }); return true;
    case 'c12d_punch': hitEach(fx, targets, MOSS, { r: 20, stop: 120, n: 12 }); return true;
    case 'c12d_moss': { const c = first || mid; for (let k = 0; k < 3; k++) fx.shock(c.x, c.y - 10, { r0: 6, r1: 24 + k * 8, color: '#7ac88a', w: 1, delay: k * 120, life: 600 }); return true; }
    case 'c12d_claw': for (const t of targets) { fx.slash(t.x, t.y - 6, '#a89a80', 2); fx.impact(t.x, t.y, { r: 14, color: ROCK[1], delay: 60 }); } return true;
    case 'c12d_spout': for (const t of targets) { for (let k = 0; k < 3; k++) fx.proj(t.x + (k - 1) * 4, t.y - 18, WATER, { size: 3, travel: 200, delay: k * 70, from: { x: t.x + (k - 1) * 4, y: t.y + 10 } }); fx.burst(t.x, t.y - 10, WATER, 12, 30, { delay: 220 }); } return true;
    case 'c12d_bounce': hitEach(fx, targets, LAKE, { r: 18, stop: 110 }); return true;
    case 'c12d_mist': splashAll(fx, targets, LAKE, 'rgba(200,235,255,0.35)'); return true;
    case 'c12d_pinch': for (const t of targets) { fx.slash(t.x - 4, t.y - 6, '#a8a0f0', 3); fx.slash(t.x + 4, t.y - 6, '#a8a0f0', 3); fx.impact(t.x, t.y, { r: 16, color: '#c8c0ff', delay: 60 }); } fx.hitStop(100, 60, 1.5); return true;
    case 'c12d_shell': { const c = first || mid; for (let k = 0; k < 3; k++) fx.shock(c.x, c.y - 8, { r0: 6, r1: 22 + k * 8, color: '#a8a0f0', w: 1, delay: k * 120, life: 600 }); return true; }
    case 'c12d_bite': hitEach(fx, targets, WATER, { r: 16, stop: 100 }); return true;
    case 'c12d_splash': splashAll(fx, targets, WATER, 'rgba(90,160,230,0.35)'); return true;
    // ── ポケットロボ ──
    case 'c12r_punch': for (const t of targets) { fx.proj(t.x, t.y - 8, RUST, { size: 5, travel: 200, from: { x: W * 0.5, y: H * 0.4 } }); fx.impact(t.x, t.y, { r: 22, color: RUST[1], delay: 200 }); fx.burst(t.x, t.y - 6, RUST, 12, 36, { delay: 200 }); } fx.hitStop(130, 200, 1.6); return true;
    case 'c12r_spin': fx.tintAt('rgba(180,170,150,0.3)', 900); for (const [i, t] of targets.entries()) fx.swirl(t.x, t.y - 6, RUST, { n: 12, rad: 18, h: 14, life: 760, size: 2, delay: i * 60 }); return true;
    case 'c12r_bomb': for (const [i, t] of targets.entries()) { fx.proj(t.x, t.y - 8, ['#3a3a3a', '#6a6a6a', '#ffb02a'], { size: 4, travel: 300, delay: i * 80, from: { x: W * 0.5, y: H * 0.18 } }); fx.burst(t.x, t.y - 8, FIRE, 14, 40, { delay: 300 + i * 80 }); } fx.flashAt(300, 'rgba(255,220,160,0.35)', 260); fx.hitStop(120, 320, 1.6); return true;
    // ── ガブリュウ ──
    case 'c12g_bite': hitEach(fx, targets, WATER, { r: 22, stop: 140, n: 14 }); return true;
    case 'c12g_tail': for (const t of targets) { fx.slash(t.x, t.y - 4, '#3a7ac8', 4); fx.burst(t.x, t.y - 4, LAKE, 12, 36, { delay: 80 }); } fx.hitStop(120, 60, 1.5); return true;
    case 'c12g_breath': for (const [i, t] of targets.entries()) { fx.proj(t.x, t.y - 8, WATER, { size: 4, travel: 260, delay: i * 50, from: { x: W * 0.5, y: H * 0.3 } }); fx.burst(t.x, t.y - 6, LAKE, 12, 36, { delay: 260 + i * 50 }); } fx.tintAt('rgba(90,160,230,0.3)', 900); return true;
    case 'c12g_wave': splashAll(fx, targets, LAKE, 'rgba(60,130,210,0.45)'); fx.hitStop(120, 260, 1.6); return true;
    case 'c12g_lean': {
      // 湖に 口を 近づける（水面の わ）
      const c = first || mid;
      for (let k = 0; k < 3; k++) fx.shock(c.x - 10, c.y + 14, { r0: 4, r1: 16 + k * 8, color: LAKE[k % 3], w: 1, delay: k * 160, life: 700 });
      return true;
    }
    case 'c12g_drink': {
      // ごくごく（水が 口へ 上がる・きらきら）
      const c = first || mid;
      for (let k = 0; k < 5; k++) fx.proj(c.x - 8, c.y - 6, LAKE, { size: 3, travel: 200, delay: k * 90, from: { x: c.x - 8 + (k - 2) * 6, y: c.y + 20 } });
      fx.twinkle(c.x, c.y - 16, { color: '#aad6f4', size: 4, life: 800, delay: 450, spin: 1 });
      fx.tintAt('rgba(120,190,255,0.3)', 700);
      return true;
    }
    case 'c12g_cough': { const c = first || mid; for (let k = 0; k < 3; k++) fx.burst(c.x - 12, c.y - 4, LAKE, 6, 20, { delay: k * 160 }); return true; }
    default: return false;
  }
}
