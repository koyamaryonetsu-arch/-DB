// 第4部 第2章 第1幕「食べ物の国」の 魔物・つまみぐい 3きょうだい・みどりの グリンチョ の 技の エフェクト
// （battlefx-c9b.js の playC9bFx の さいごに よばれる。ない anim なら false）
// 色: 道＝麦の 金色・食料庫＝パンと ジャム・森の 洞窟＝キノコと 木の はこ、3きょうだい＝食器と こしょう、グリンチョ＝みどりの 毛と ごちそう
// 全体の 技（むぎかぜ・くさいにおい・ジャムのあめ・ねむりのこな・おさらなげ・おおげっぷ・こしょうふりかけ・パンくずふぶき・
//   いじわる高わらい・ごちそうなげ）は がめんの まん中に 大きく（client/battle-c13a.js の C13A_SCREEN_ANIMS）
const WHEAT = ['#a8782a', '#e0b84a', '#fff0b0'];
const BREAD = ['#a86a2a', '#e0a050', '#f8d090'];
const JAM = ['#8a1a3a', '#e8384a', '#ffb0c0'];
const CHEESE = ['#b89020', '#f8d850', '#fff8c0'];
const SPORE = ['#7a3a8a', '#d8a8e8', '#fff0ff'];
const WOOD = ['#4a3020', '#8a5a30', '#d8b080'];
const DISH = ['#8a90a8', '#d8dce8', '#ffffff'];
const PEPPER = ['#3a2a20', '#a8784a', '#ffd870'];
const GREEN = ['#2e6a24', '#5aa83a', '#c8e890'];
const SMELL = ['#5a6a2a', '#b8c860', '#f0f8c0'];
const FEAST = ['#e84030', '#e0a050', '#fff0f4'];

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
function throwAll(fx, targets, cols, from, opts = {}) {
  for (const [i, t] of targets.entries()) {
    fx.proj(t.x, t.y - 8, cols, { size: opts.size || 4, travel: opts.travel || 280, delay: i * 70, from });
    fx.burst(t.x, t.y - 8, cols, 12, 38, { delay: (opts.travel || 280) + i * 70 });
  }
}

export function playC13aFx(fx, anim, targets, element, opts = {}, W = 256, H = 144) {
  const first = targets[0];
  const mid = { x: W / 2, y: H * 0.4 };
  switch (anim) {
    // ── ふつうの 魔物 ──
    case 'c13a_peck': hitEach(fx, targets, WHEAT, { r: 14, stop: 90 }); return true;
    case 'c13a_wind': swirlAll(fx, targets, WHEAT, 'rgba(240,210,120,0.3)'); return true;
    case 'c13a_roll': hitEach(fx, targets, BREAD, { r: 20, stop: 120, n: 12 }); return true;
    case 'c13a_skin': { const c = first || mid; for (let k = 0; k < 3; k++) fx.shock(c.x, c.y - 8, { r0: 6, r1: 22 + k * 8, color: '#c89a5a', w: 1, delay: k * 120, life: 600 }); return true; }
    case 'c13a_bite': for (const t of targets) { fx.slash(t.x, t.y - 6, '#f8d850', 2); fx.impact(t.x, t.y, { r: 14, color: CHEESE[1], delay: 60 }); } return true;
    case 'c13a_smell': swirlAll(fx, targets, SMELL, 'rgba(160,180,80,0.3)'); return true;
    case 'c13a_splat': hitEach(fx, targets, JAM, { r: 18, stop: 110 }); return true;
    case 'c13a_goo': for (const [i, t] of targets.entries()) for (let k = 0; k < 3; k++) fx.proj(t.x + (k - 1) * 5, t.y - 6, JAM, { size: 3, travel: 260, delay: i * 60 + k * 70, from: { x: t.x + (k - 1) * 5, y: 0 } }); fx.tintAt('rgba(232,56,74,0.25)', 800); return true;
    case 'c13a_bonk': hitEach(fx, targets, SPORE, { r: 18, stop: 110 }); return true;
    case 'c13a_spore': swirlAll(fx, targets, SPORE, 'rgba(216,168,232,0.3)'); return true;
    case 'c13a_chomp': for (const t of targets) { fx.slash(t.x - 4, t.y - 8, '#d8b080', 3); fx.slash(t.x + 4, t.y - 4, '#d8b080', 3); fx.impact(t.x, t.y, { r: 16, color: WOOD[1], delay: 60 }); } fx.hitStop(100, 60, 1.5); return true;
    case 'c13a_lid': { const c = first || mid; for (let k = 0; k < 3; k++) fx.shock(c.x, c.y - 8, { r0: 6, r1: 22 + k * 8, color: '#8a5a30', w: 1, delay: k * 120, life: 600 }); return true; }
    // ── つまみぐい 3きょうだい ──
    case 'c13s_fork': for (const t of targets) { for (let k = 0; k < 3; k++) fx.slash(t.x + (k - 1) * 3, t.y - 6, '#d8dce8', 1); fx.impact(t.x, t.y, { r: 14, color: DISH[1], delay: 60 }); } fx.hitStop(90, 60, 1.4); return true;
    case 'c13s_dish': throwAll(fx, targets, DISH, { x: W * 0.5, y: H * 0.3 }, { size: 4, travel: 260 }); fx.flashAt(260, 'rgba(255,255,255,0.3)', 200); return true;
    case 'c13s_belly': hitEach(fx, targets, ['#4a2a6a', '#a878d8', '#f0e0ff'], { r: 22, stop: 130, n: 12 }); return true;
    case 'c13s_burp': fx.tintAt('rgba(180,200,120,0.3)', 900); for (const [i, t] of targets.entries()) for (let k = 0; k < 2; k++) fx.shock(t.x, t.y - 8, { r0: 4, r1: 20 + k * 8, color: '#b8c860', w: 1, delay: i * 60 + k * 120, life: 600 }); return true;
    case 'c13s_scratch': for (const t of targets) { fx.slash(t.x, t.y - 6, '#ffb0c0', 2); fx.impact(t.x, t.y, { r: 12, color: '#ffb0c0', delay: 60 }); } return true;
    case 'c13s_pepper': swirlAll(fx, targets, PEPPER, 'rgba(255,200,100,0.25)'); return true;
    case 'c13s_reach': {
      // パンの 山に 手を のばす（パンが ふわっと 光る）
      const c = first || mid;
      for (let k = 0; k < 3; k++) fx.shock(c.x + 10, c.y + 6, { r0: 3, r1: 12 + k * 6, color: BREAD[k % 3], w: 1, delay: k * 150, life: 650 });
      fx.twinkle(c.x + 10, c.y, { color: '#f8d090', size: 3, life: 700, spin: 1 });
      return true;
    }
    case 'c13s_eat': {
      // むしゃむしゃ（パンくずが とぶ・きらきら）
      const c = first || mid;
      for (let k = 0; k < 4; k++) fx.burst(c.x, c.y - 6, BREAD, 6, 20, { delay: k * 130 });
      fx.twinkle(c.x, c.y - 14, { color: '#c8ffb0', size: 4, life: 800, delay: 500, spin: 1 });
      return true;
    }
    // ── グリンチョ ──
    case 'c13g_claw': for (const t of targets) { for (let k = 0; k < 3; k++) fx.slash(t.x + (k - 1) * 4, t.y - 6, '#8ad860', 2); fx.impact(t.x, t.y, { r: 18, color: GREEN[1], delay: 60 }); } fx.hitStop(110, 60, 1.5); return true;
    case 'c13g_sack': for (const t of targets) { fx.proj(t.x, t.y - 8, WOOD, { size: 6, travel: 220, from: { x: W * 0.5, y: H * 0.35 } }); fx.impact(t.x, t.y, { r: 22, color: '#c89a5a', delay: 220 }); } fx.hitStop(120, 220, 1.6); return true;
    case 'c13g_crumb': swirlAll(fx, targets, BREAD, 'rgba(240,200,120,0.35)'); return true;
    case 'c13g_laugh': fx.tintAt('rgba(40,90,30,0.35)', 900); for (const [i, t] of targets.entries()) for (let k = 0; k < 2; k++) fx.shock(t.x, t.y - 8, { r0: 4, r1: 22 + k * 8, color: '#5aa83a', w: 1, delay: i * 60 + k * 120, life: 600 }); return true;
    case 'c13g_lift': {
      // ごちそうを 抱えあげる（上に きらきら・ずしん）
      const c = first || mid;
      for (let k = 0; k < 4; k++) fx.twinkle(c.x + (k - 1.5) * 10, c.y - 30 - (k % 2) * 6, { color: FEAST[k % 3], size: 3, life: 800, delay: k * 120, spin: 1 });
      fx.shock(c.x, c.y + 20, { r0: 6, r1: 40, color: '#c89a5a', w: 2, delay: 200, life: 500 });
      return true;
    }
    case 'c13g_throw': {
      // ごちそうの 山を 投げる（いろいろな ごちそうが ふって くる）
      for (const [i, t] of targets.entries()) {
        for (let k = 0; k < 3; k++) fx.proj(t.x + (k - 1) * 6, t.y - 8, [FEAST[k], BREAD[1], '#ffffff'], { size: 5, travel: 320, delay: i * 60 + k * 50, from: { x: W * 0.5 + (k - 1) * 20, y: 0 } });
        fx.burst(t.x, t.y - 6, FEAST, 14, 40, { delay: 360 + i * 60 });
        fx.impact(t.x, t.y, { r: 22, color: FEAST[1], delay: 360 + i * 60 });
      }
      fx.flashAt(360, 'rgba(255,240,200,0.4)', 260);
      fx.hitStop(150, 380, 1.8);
      return true;
    }
    default: return false;
  }
}
