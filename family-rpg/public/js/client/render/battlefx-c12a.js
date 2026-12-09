// 第4部 第1章 第1幕「流れついた手紙」の 魔物・ポケット団・大ダコ の 技の エフェクト
// （battlefx-c9b.js の playC9bFx の さいごに よばれる。ない anim なら false）
// 色: 森＝こい 緑・砂の 船＝砂色と さび・月の わた＝白と 金、ポケット団＝ピンクと 青と 金、大ダコ＝まっ黒な すみと 青い 水
// 全体の 技（こだまがえし・砂あらし・わたぼうし・月の光のわ・花びら・ばくだん・すみ・うずまき）は がめんの まん中に 大きく（client/battle-c12a.js の C12A_SCREEN_ANIMS）
const LEAF = ['#2a7a3a', '#8ad87a', '#f4ffd0'];
const SAND = ['#c8a050', '#f0d890', '#ffffff'];
const MOON = ['#f4eed8', '#fff4c8', '#ffe080'];
const PINK = ['#e0508a', '#ff9ad0', '#ffffff'];
const BOMB = ['#3a3a3a', '#ff8a30', '#ffe080'];
const INK = ['#1a1026', '#3a2a4a', '#6a5a8a'];
const SEA = ['#2a5a9a', '#6aa0e0', '#ffffff'];
const OCT = ['#9a2a22', '#d84a3a', '#f8c0b0'];

function hitEach(fx, targets, cols, opts = {}) {
  for (const [i, t] of targets.entries()) {
    const d = (opts.delay || 0) + i * (opts.step ?? 50);
    fx.burst(t.x, t.y - 6, cols, opts.n || 10, opts.spread || 40, { delay: d });
    fx.impact(t.x, t.y, { r: opts.r || 16, color: cols[1], delay: d });
  }
  if (opts.stop) fx.hitStop(opts.stop, opts.delay || 0, 1.6);
}

export function playC12aFx(fx, anim, targets, element, opts = {}, W = 256, H = 144) {
  const first = targets[0];
  const mid = { x: W / 2, y: H * 0.4 };
  switch (anim) {
    // ── ふつうの 魔物 ──
    case 'c12a_branch': case 'c12a_fang': hitEach(fx, targets, LEAF, { r: 16, stop: 90 }); return true;
    case 'c12a_echo': fx.tintAt('rgba(120,200,120,0.25)', 800); for (const [i, t] of targets.entries()) fx.shock(t.x, t.y - 8, { r0: 4, r1: 26, color: '#b8ffb0', w: 1, delay: i * 80, life: 600 }); return true;
    case 'c12a_howl': { const c = first || mid; for (let k = 0; k < 3; k++) fx.shock(c.x, c.y - 10, { r0: 6, r1: 40 + k * 10, color: '#d8ffb0', w: 1, delay: k * 120, life: 600 }); return true; }
    case 'c12a_rope': case 'c12a_tail': case 'c12a_pinch': hitEach(fx, targets, SAND, { r: 16, stop: 90 }); return true;
    case 'c12a_sand': fx.tintAt('rgba(220,190,120,0.35)', 900); for (const [i, t] of targets.entries()) fx.swirl(t.x, t.y - 6, SAND, { n: 10, rad: 14, h: 12, life: 700, size: 2, delay: i * 60 }); return true;
    case 'c12a_tackle': case 'c12a_kick': hitEach(fx, targets, MOON, { r: 18, stop: 100 }); return true;
    case 'c12a_fluff': fx.tintAt('rgba(255,250,230,0.3)', 900); for (const [i, t] of targets.entries()) fx.twinkle(t.x, t.y - 18, { color: '#fff4c8', size: 3, life: 900, delay: i * 80, spin: 1 }); return true;
    case 'c12a_moon': fx.flashAt(0, 'rgba(255,244,200,0.35)', 360); for (const [i, t] of targets.entries()) fx.shock(t.x, t.y - 6, { r0: 4, r1: 30, color: '#ffe080', w: 2, delay: 100 + i * 60, life: 500 }); return true;
    // ── 森の 長老 ──
    case 'c12e_horn': hitEach(fx, targets, LEAF, { r: 20, stop: 120, n: 12 }); return true;
    case 'c12e_stomp': fx.flashAt(0, 'rgba(160,220,120,0.25)', 300); for (const [i, t] of targets.entries()) fx.shock(t.x, t.y + 4, { r0: 4, r1: 30, color: '#8ad87a', w: 2, delay: i * 50, life: 480 }); fx.hitStop(100, 60, 1.5); return true;
    case 'c12e_call': { const c = first || mid; for (let k = 0; k < 3; k++) fx.shock(c.x, c.y - 10, { r0: 6, r1: 44 + k * 12, color: '#b8ffb0', w: 1, delay: k * 140, life: 700 }); for (let k = 0; k < 4; k++) fx.twinkle(c.x + (k - 1.5) * 14, c.y - 34, { color: '#d8ffb0', size: 2, life: 800, delay: k * 90, spin: 1 }); return true; }
    // ── ポケット団 ──
    case 'c12p_whip': for (const t of targets) { fx.slash(t.x, t.y - 6, '#ff6ab0', 2); fx.impact(t.x, t.y, { r: 16, color: '#ff9ad0', delay: 60 }); } fx.hitStop(90, 60, 1.5); return true;
    case 'c12p_kiss': for (const t of targets) { fx.proj(t.x, t.y - 10, PINK, { size: 3, travel: 200, from: { x: W * 0.5, y: H * 0.34 } }); fx.twinkle(t.x, t.y - 16, { color: '#ff9ad0', size: 3, life: 600, delay: 200, spin: 1 }); } return true;
    case 'c12p_petal': fx.tintAt('rgba(255,150,200,0.25)', 900); for (const [i, t] of targets.entries()) for (let k = 0; k < 3; k++) fx.drop(t.x + (k - 1) * 8, t.y - 40, { color: k % 2 ? '#e83a4a' : '#ff9ad0', vx: 6, vy: 10, g: 50, size: 2, delay: i * 60 + k * 50, life: 520 }); return true;
    case 'c12p_kick': hitEach(fx, targets, ['#6a6ad8', '#9a9aff', '#ffffff'], { r: 16, stop: 90 }); return true;
    case 'c12p_nanori': { const c = first || mid; for (let k = 0; k < 5; k++) fx.twinkle(c.x + (k - 2) * 10, c.y - 30 - (k % 2) * 6, { color: k % 2 ? '#ffe060' : '#ff9ad0', size: 3, life: 800, delay: k * 70, spin: 1 }); fx.glow?.(c.x, c.y - 6, { color: '#ffd0f0', r: 24, life: 700, alpha: 0.4 }); return true; }
    case 'c12p_rest': { const c = first || mid; for (let k = 0; k < 3; k++) fx.twinkle(c.x + Math.cos(k * 2.1) * 12, c.y - 30, { color: '#ffe070', size: 2, life: 700, delay: k * 90, spin: 1 }); return true; }
    case 'c12n_bomb': {
      fx.flashAt(0, 'rgba(255,200,120,0.45)', 320);
      for (const [i, t] of targets.entries()) { fx.proj(t.x, t.y - 6, BOMB, { size: 4, travel: 220, delay: i * 40, from: { x: W * 0.5, y: H * 0.3 } }); fx.burst(t.x, t.y - 6, BOMB, 14, 44, { delay: 220 + i * 40 }); }
      fx.hitStop(120, 240, 1.6);
      return true;
    }
    case 'c12n_net': for (const t of targets) { fx.proj(t.x, t.y - 10, ['#8a8a8a', '#c8c8c8', '#ffffff'], { size: 4, travel: 200, from: { x: W * 0.5, y: H * 0.32 } }); fx.swirl(t.x, t.y, ['#8a8a8a', '#c8c8c8', '#ffffff'], { n: 8, rad: 12, h: 6, life: 600, size: 2, delay: 200 }); } return true;
    case 'c12n_peel': for (const t of targets) { fx.proj(t.x, t.y + 8, ['#f0d040', '#fff080', '#ffffff'], { size: 3, travel: 200, from: { x: W * 0.5, y: H * 0.34 } }); fx.impact(t.x, t.y + 6, { r: 12, color: '#fff080', delay: 200 }); } return true;
    case 'c12n_scratch': for (const t of targets) { fx.slash(t.x - 4, t.y - 8, '#ffffff', 2); fx.slash(t.x + 4, t.y - 4, '#f4e6c0', 2, { delay: 50 }); } fx.hitStop(80, 40, 1.4); return true;
    // ── 大ダコ ──
    case 'c12o_ink': fx.tintAt('rgba(20,10,30,0.5)', 1000); for (const [i, t] of targets.entries()) { fx.proj(t.x, t.y - 6, INK, { size: 5, travel: 220, delay: i * 50, from: { x: W * 0.5, y: H * 0.38 } }); fx.burst(t.x, t.y - 6, INK, 12, 36, { delay: 220 + i * 50 }); } return true;
    case 'c12o_press': hitEach(fx, targets, OCT, { r: 22, stop: 140, n: 14 }); return true;
    case 'c12o_wave': fx.tintAt('rgba(80,140,230,0.35)', 900); for (const [i, t] of targets.entries()) fx.swirl(t.x, t.y - 6, SEA, { n: 12, rad: 16, h: 14, life: 760, size: 2, delay: i * 60 }); return true;
    case 'c12l_slap': hitEach(fx, targets, OCT, { r: 18, stop: 110 }); return true;
    case 'c12l_wrap': for (const t of targets) fx.swirl(t.x, t.y, OCT, { n: 10, rad: 12, h: 10, life: 700, size: 3 }); return true;
    default: return false;
  }
}
