// 第4部 第2章 第2幕「明かりの国」の 魔物・城の門番 フランケボルト・夜の伯爵 ドラキュロン の 技の エフェクト
// （battlefx-c9b.js の playC9bFx の さいごに よばれる。ない anim なら false）
// 色: 暗い 道＝よいやみの むらさき・村＝青白い 火・古い 城＝さびと 石、フランケボルト＝かみなりの 黄色、ドラキュロン＝黒い マントと 赤
// 全体の 技（ちょうおんぱ・ホーホーのうた・ゆらゆらび・ひかる目・ねむれないため息・びりびりほうでん・うおーっとほえる・いなずまハンマー・
//   やみのはどう・真夜中のうた・こうもりのうず）は がめんの まん中に 大きく（client/battle-c13b.js の C13B_SCREEN_ANIMS）
const DUSK = ['#2e1a44', '#7a5aa8', '#e0c0ff'];
const NIGHT = ['#1a2448', '#4a6ab8', '#c0d0ff'];
const PALE = ['#2a5a8a', '#8ad0ff', '#f0faff'];
const GOLD = ['#8a6a10', '#ffd860', '#fff8c0'];
const RUST = ['#5a3a20', '#a8683a', '#e8c0a0'];
const STONE = ['#4a4a5a', '#9a9aaa', '#e0e0ea'];
const BOLT = ['#e0a020', '#ffe860', '#ffffff'];
const CAPE = ['#0e0a18', '#b8202e', '#ffb0b8'];
const BAT = ['#2e2244', '#5a4a7a', '#ff3040'];
const DAWN = ['#e0a040', '#fff4c0', '#ffffff'];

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
// いなずま（上から 的へ）
function zapAll(fx, targets, W, H, opts = {}) {
  for (const [i, t] of targets.entries()) {
    fx.proj(t.x, t.y - 8, BOLT, { size: opts.size || 3, travel: opts.travel || 160, delay: i * 60, from: { x: t.x + (i % 2 ? 10 : -10), y: 0 } });
    fx.burst(t.x, t.y - 6, BOLT, 12, 36, { delay: (opts.travel || 160) + i * 60 });
  }
  fx.flashAt(opts.travel || 160, 'rgba(255,250,200,0.45)', 200);
  void W;
  void H;
}

export function playC13bFx(fx, anim, targets, element, opts = {}, W = 256, H = 144) {
  const first = targets[0];
  const mid = { x: W / 2, y: H * 0.4 };
  switch (anim) {
    // ── ふつうの 魔物 ──
    case 'c13b_bite': slashEach(fx, targets, '#e0c0ff', DUSK, 2); return true;
    case 'c13b_sonic': ringsAll(fx, targets, '#e0c0ff', 'rgba(120,90,180,0.3)'); return true;
    case 'c13b_claw': slashEach(fx, targets, '#c0d0ff', NIGHT, 3); return true;
    case 'c13b_hoot': ringsAll(fx, targets, '#8aa0e0', 'rgba(40,60,120,0.35)'); return true;
    case 'c13b_drip': hitEach(fx, targets, PALE, { r: 14, stop: 90 }); return true;
    case 'c13b_flame': swirlAll(fx, targets, PALE, 'rgba(120,200,255,0.25)'); return true;
    case 'c13b_scratch': slashEach(fx, targets, '#ffd860', GOLD, 3); return true;
    case 'c13b_eyes': fx.flashAt(0, 'rgba(255,220,80,0.35)', 200); ringsAll(fx, targets, '#ffd860', 'rgba(20,10,30,0.35)'); return true;
    case 'c13b_slash': slashEach(fx, targets, '#e8c0a0', RUST, 1); fx.hitStop(110, 60, 1.5); return true;
    case 'c13b_guard': { const c = first || mid; for (let k = 0; k < 3; k++) fx.shock(c.x, c.y - 8, { r0: 6, r1: 22 + k * 8, color: '#a8683a', w: 1, delay: k * 120, life: 600 }); return true; }
    case 'c13b_dive': hitEach(fx, targets, STONE, { r: 20, stop: 120, n: 12 }); return true;
    case 'c13b_breath': swirlAll(fx, targets, STONE, 'rgba(80,80,110,0.3)'); return true;
    // ── フランケボルト ──
    case 'c13f_punch': hitEach(fx, targets, ['#2a3a6a', '#8aa878', '#ffffff'], { r: 20, stop: 130, n: 12 }); return true;
    case 'c13f_stomp': for (const t of targets) fx.shock(t.x, t.y + 6, { r0: 4, r1: 26, color: '#a8683a', w: 2, life: 500 }); hitEach(fx, targets, RUST, { r: 18, stop: 120 }); return true;
    case 'c13f_spark': zapAll(fx, targets, W, H, { size: 2, travel: 120 }); return true;
    case 'c13f_roar': ringsAll(fx, targets, '#c0c8b0', 'rgba(60,80,50,0.3)'); return true;
    case 'c13f_charge': {
      // かみなりが 頭に 落ちる（上から 大きな いなずま・ボルトが 光る）
      const c = first || mid;
      fx.proj(c.x, c.y - 30, BOLT, { size: 5, travel: 200, from: { x: c.x, y: 0 } });
      fx.flashAt(200, 'rgba(255,250,200,0.6)', 260);
      for (let k = 0; k < 4; k++) fx.twinkle(c.x + (k - 1.5) * 12, c.y - 26, { color: '#ffe860', size: 3, life: 700, delay: 220 + k * 80, spin: 1 });
      fx.shock(c.x, c.y - 26, { r0: 4, r1: 34, color: '#ffe860', w: 2, delay: 200, life: 500 });
      return true;
    }
    case 'c13f_smash': {
      // いなずまハンマー（地面に たたきつけて、いなずまが 走る）
      const c = first ? { x: W / 2, y: H * 0.55 } : mid;
      fx.shock(c.x, c.y + 10, { r0: 6, r1: 90, color: '#ffe860', w: 3, life: 600 });
      zapAll(fx, targets, W, H, { size: 4, travel: 220 });
      fx.hitStop(160, 240, 1.8);
      return true;
    }
    case 'c13f_stun': {
      // ためすぎて しびれる（体の まわりに 火花）
      const c = first || mid;
      for (let k = 0; k < 6; k++) fx.burst(c.x + Math.cos(k) * 14, c.y - 10 + Math.sin(k) * 10, BOLT, 5, 14, { delay: k * 90 });
      return true;
    }
    // ── ドラキュロン ──
    case 'c13d_fang': for (const t of targets) { fx.slash(t.x - 3, t.y - 8, '#ffffff', 2); fx.slash(t.x + 3, t.y - 8, '#ffffff', 2); fx.impact(t.x, t.y, { r: 16, color: CAPE[1], delay: 60 }); } fx.hitStop(110, 60, 1.5); return true;
    case 'c13d_cape': hitEach(fx, targets, CAPE, { r: 20, stop: 120, n: 12 }); return true;
    case 'c13d_wave': ringsAll(fx, targets, '#b8202e', 'rgba(60,0,20,0.4)'); return true;
    case 'c13d_song': swirlAll(fx, targets, DUSK, 'rgba(40,20,70,0.35)'); return true;
    case 'c13d_suck': for (const t of targets) { fx.slash(t.x - 2, t.y - 6, '#ff3040', 2); fx.slash(t.x + 2, t.y - 6, '#ff3040', 2); fx.swirl(t.x, t.y - 6, CAPE, { n: 6, rad: 8, h: 8, life: 500, size: 2 }); } return true;
    case 'c13d_flock': swirlAll(fx, targets, BAT, 'rgba(20,10,40,0.4)'); return true;
    case 'c13d_cloak': {
      // マントを 大きく 広げる（赤い 波・くらく なる）
      const c = first || mid;
      fx.tintAt('rgba(30,0,20,0.4)', 900);
      for (let k = 0; k < 3; k++) fx.shock(c.x, c.y - 10, { r0: 8, r1: 30 + k * 12, color: '#b8202e', w: 2, delay: k * 140, life: 600 });
      return true;
    }
    case 'c13d_bats': {
      // こうもりの むれに 化ける（黒い うず が とび出す）
      const c = first || mid;
      fx.swirl(c.x, c.y - 10, BAT, { n: 18, rad: 26, h: 20, life: 900, size: 3 });
      fx.burst(c.x, c.y - 10, BAT, 18, 50, { delay: 300 });
      return true;
    }
    case 'c13d_gather': {
      const c = first || mid;
      fx.swirl(c.x, c.y - 10, BAT, { n: 14, rad: 30, h: 18, life: 800, size: 3 });
      fx.shock(c.x, c.y - 10, { r0: 30, r1: 6, color: '#5a4a7a', w: 2, delay: 300, life: 500 });
      return true;
    }
    case 'c13d_daze': {
      const c = first || mid;
      for (let k = 0; k < 3; k++) fx.twinkle(c.x + (k - 1) * 10, c.y - 34, { color: '#ffe070', size: 3, life: 800, delay: k * 120, spin: 1 });
      return true;
    }
    case 'c13d_dawn': {
      // 朝日のかけら（まぶしい 光が がめんいっぱいに）
      fx.flashAt(0, 'rgba(255,244,192,0.7)', 600);
      fx.tintAt('rgba(255,230,160,0.3)', 1000);
      for (const [i, t] of targets.entries()) fx.burst(t.x, t.y - 6, DAWN, 14, 40, { delay: 120 + i * 60 });
      fx.shock(W / 2, H * 0.4, { r0: 6, r1: 120, color: '#fff4c0', w: 3, life: 700 });
      return true;
    }
    default: return false;
  }
}
