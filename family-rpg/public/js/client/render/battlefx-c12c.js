// 第4部 第1章 第3幕「水をためる国」の 魔物・バブルボーイ・ワイダムマシン の 技の エフェクト
// （battlefx-c9b.js の playC9bFx の さいごに よばれる。ない anim なら false）
// 色: かれ谷＝砂色と 茶色・ダム＝はがね色と 水色、バブルボーイ＝水色の あわ、ワイダムマシン＝赤（炎）・青（水）・黄（いなずま）と ミサイルの ばく発
// 全体の 技（すなけむり・からっ風・のどがかわく・じょう気・あわの雨・ねっぷう・だくりゅう・ほうでん）は がめんの まん中に 大きく
//   （client/battle-c12c.js の C12C_SCREEN_ANIMS）
const SAND = ['#c8a070', '#e8d0a0', '#fff4d8'];
const STEEL = ['#5a6a78', '#a8b8c8', '#ffffff'];
const WATER = ['#2a68b0', '#7ab0e6', '#ffffff'];
const FOAM = ['#9ad8ff', '#e6fbff', '#ffffff'];
const FIRE = ['#d8402a', '#ffb02a', '#fff0a0'];
const BOLT = ['#e8c02a', '#fff08a', '#ffffff'];
const DARK = ['#3a2a4a', '#6a5a8a', '#c8b8e8'];
const RUST = ['#8a3a1a', '#c86a3a', '#f0b08a'];

function hitEach(fx, targets, cols, opts = {}) {
  for (const [i, t] of targets.entries()) {
    const d = (opts.delay || 0) + i * (opts.step ?? 50);
    fx.burst(t.x, t.y - 6, cols, opts.n || 10, opts.spread || 40, { delay: d });
    fx.impact(t.x, t.y, { r: opts.r || 16, color: cols[1], delay: d });
  }
  if (opts.stop) fx.hitStop(opts.stop, opts.delay || 0, 1.6);
}
function shots(fx, targets, cols, W, H, size = 4) {
  for (const t of targets) {
    fx.proj(t.x, t.y - 8, cols, { size, travel: 220, from: { x: W * 0.5, y: H * 0.36 } });
    fx.burst(t.x, t.y - 8, cols, 12, 34, { delay: 220 });
  }
}

export function playC12cFx(fx, anim, targets, element, opts = {}, W = 256, H = 144) {
  const first = targets[0];
  const mid = { x: W / 2, y: H * 0.4 };
  switch (anim) {
    // ── ふつうの 魔物 ──
    case 'c12c_tongue': for (const t of targets) { fx.slash(t.x, t.y - 6, '#e88a8a', 2); fx.impact(t.x, t.y, { r: 14, color: SAND[1], delay: 60 }); } return true;
    case 'c12c_dust': fx.tintAt('rgba(200,160,110,0.35)', 900); for (const [i, t] of targets.entries()) fx.swirl(t.x, t.y - 4, SAND, { n: 12, rad: 16, h: 10, life: 760, size: 2, delay: i * 60 }); return true;
    case 'c12c_claw': hitEach(fx, targets, ['#5a3e2a', '#c8a070', '#ffffff'], { r: 18, stop: 110 }); return true;
    case 'c12c_wind': fx.tintAt('rgba(230,200,150,0.3)', 800); for (const [i, t] of targets.entries()) fx.swirl(t.x, t.y - 6, SAND, { n: 10, rad: 18, h: 14, life: 700, size: 2, delay: i * 60 }); return true;
    case 'c12c_bite': hitEach(fx, targets, ['#c8c0b0', '#f0ece0', '#ffffff'], { r: 16, stop: 100 }); return true;
    case 'c12c_curse': fx.tintAt('rgba(40,20,60,0.4)', 900); for (const [i, t] of targets.entries()) fx.burst(t.x, t.y - 6, DARK, 10, 30, { delay: 200 + i * 60 }); return true;
    case 'c12c_slash': for (const t of targets) { fx.slash(t.x, t.y - 6, '#c8ccd8', 3); fx.impact(t.x, t.y, { r: 16, color: STEEL[1], delay: 60 }); } fx.hitStop(90, 60, 1.5); return true;
    case 'c12c_guard': { const c = first || mid; for (let k = 0; k < 3; k++) fx.shock(c.x, c.y - 10, { r0: 6, r1: 26 + k * 8, color: '#c8ccd8', w: 1, delay: k * 120, life: 600 }); return true; }
    case 'c12c_horn': hitEach(fx, targets, STEEL, { r: 20, stop: 120, n: 12 }); return true;
    case 'c12c_jet': shots(fx, targets, WATER, W, H, 3); return true;
    case 'c12c_rust': hitEach(fx, targets, RUST, { r: 16, stop: 100 }); return true;
    case 'c12c_steam': fx.flashAt(0, 'rgba(255,255,255,0.35)', 300); for (const [i, t] of targets.entries()) fx.swirl(t.x, t.y - 8, ['#d8d8e0', '#ffffff', '#f0b08a'], { n: 12, rad: 16, h: 16, life: 760, size: 3, delay: i * 60 }); return true;
    // ── バブルボーイ ──
    case 'c12q_shot': shots(fx, targets, FOAM, W, H, 5); return true;
    case 'c12q_rain': fx.tintAt('rgba(120,200,255,0.3)', 900); for (const [i, t] of targets.entries()) { for (let k = 0; k < 3; k++) fx.proj(t.x + (k - 1) * 6, t.y - 6, FOAM, { size: 3, travel: 260, delay: i * 60 + k * 90, from: { x: t.x + (k - 1) * 10, y: 4 } }); fx.burst(t.x, t.y - 6, FOAM, 10, 30, { delay: 300 + i * 60 }); } return true;
    case 'c12q_kick': hitEach(fx, targets, ['#2f78b0', '#5ab8e8', '#ffffff'], { r: 20, stop: 130, n: 12 }); return true;
    case 'c12q_trap': {
      // 大きな あわが ふくらんで 1人を つつむ
      for (const t of targets) {
        for (let k = 0; k < 3; k++) fx.shock(t.x, t.y - 10, { r0: 4, r1: 18 + k * 6, color: FOAM[k % 3], w: 2, delay: k * 140, life: 700 });
        fx.twinkle(t.x - 8, t.y - 22, { color: '#ffffff', size: 3, life: 700, delay: 300, spin: 1 });
      }
      fx.tintAt('rgba(150,220,255,0.3)', 900);
      return true;
    }
    case 'c12q_float': { const c = first || mid; for (let k = 0; k < 3; k++) fx.twinkle(c.x + (k - 1) * 8, c.y - 14, { color: '#e6fbff', size: 2, life: 700, delay: k * 90, spin: 1 }); return true; }
    // ── ワイダムマシン ──
    case 'c12y_heat': hitEach(fx, targets, FIRE, { r: 22, stop: 140, n: 14 }); return true;
    case 'c12y_wave': fx.tintAt('rgba(255,120,60,0.35)', 1000); for (const [i, t] of targets.entries()) { fx.swirl(t.x, t.y - 6, FIRE, { n: 12, rad: 16, h: 14, life: 760, size: 3, delay: i * 60 }); fx.burst(t.x, t.y - 4, FIRE, 10, 34, { delay: 260 + i * 60 }); } return true;
    case 'c12y_cutter': for (const t of targets) { fx.slash(t.x, t.y - 6, '#7ab0e6', 3); fx.burst(t.x, t.y - 6, WATER, 12, 36, { delay: 80 }); } fx.hitStop(110, 60, 1.5); return true;
    case 'c12y_flood': fx.tintAt('rgba(90,110,80,0.45)', 1000); fx.flashAt(0, 'rgba(200,220,255,0.3)', 260); for (const [i, t] of targets.entries()) { fx.swirl(t.x, t.y - 6, ['#5a6a3a', '#7ab0e6', '#ffffff'], { n: 14, rad: 18, h: 16, life: 800, size: 3, delay: i * 50 }); fx.burst(t.x, t.y - 4, WATER, 12, 40, { delay: 260 + i * 50 }); } fx.hitStop(120, 260, 1.6); return true;
    case 'c12y_spark': for (const t of targets) { fx.impact(t.x, t.y, { r: 20, color: BOLT[1] }); fx.burst(t.x, t.y - 6, BOLT, 14, 36, { delay: 60 }); } fx.hitStop(120, 40, 1.6); return true;
    case 'c12y_thunder': fx.flashAt(0, 'rgba(255,250,180,0.55)', 320); for (const [i, t] of targets.entries()) { fx.impact(t.x, t.y, { r: 18, color: BOLT[0], delay: 120 + i * 60 }); fx.burst(t.x, t.y - 10, BOLT, 10, 30, { delay: 160 + i * 60 }); } return true;
    case 'c12y_missile': for (const t of targets) { fx.proj(t.x, t.y - 8, ['#8a8ea0', '#c8ccd8', '#ffb02a'], { size: 4, travel: 320, from: { x: W * 0.5, y: H * 0.2 } }); fx.burst(t.x, t.y - 8, FIRE, 16, 44, { delay: 320 }); fx.shock(t.x, t.y - 6, { r0: 4, r1: 30, color: '#ffb02a', w: 2, delay: 320, life: 500 }); } fx.hitStop(140, 320, 1.6); return true;
    default: return false;
  }
}
