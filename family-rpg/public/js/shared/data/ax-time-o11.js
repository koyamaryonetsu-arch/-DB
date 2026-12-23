// 第137回 F（o11）: 幻13・伝説9の 職業の いちばん 強い 技（Lv10）の えんしゅつの 時間と 技の つなぎ（サーバーも 読む。import・canvas なし）
//   え は client/render/axfx-o11.js、音は client/sfx-ax-o11.js
// ・幻は 合計 2.1〜2.2s、伝説は 1.7〜1.9s（どちらも 段は legend）。構えは 0.24s くらい
// ・なんども 当たる 技は、当たりの 数（0.2s ずつ 出る。client/battle-hitpop.js）に 絵の 当たりを 合わせる
const G = (ms) => ({ kind: 'generic', ms });
const M = (ms) => ({ kind: 'magic', ms });
const W = (ms) => ({ kind: 'sword', ms });
const H = (ms) => ({ kind: 'holy', ms });

export const AX_TIME_O11 = {
  // ── 幻
  ox_o11_hyakki: { tier: 'legend', charge: G(240), hit: 960, len: 1920, stagger: 40 },
  ox_o11_kaigi: { tier: 'legend', charge: H(240), hit: 1000, len: 1920, stagger: 40 },
  ox_o11_nanatsudama: { tier: 'legend', charge: W(220), hit: 480, len: 1980, stagger: 40 },
  ox_o11_futae_ryu: { tier: 'legend', charge: W(240), hit: 860, len: 1920, stagger: 40 },
  ox_o11_hachiryu: { tier: 'legend', charge: G(220), hit: 860, len: 1940, stagger: 40 },
  ox_o11_tobira: { tier: 'legend', charge: M(240), hit: 1060, len: 1920, stagger: 40 },
  ox_o11_zenkan: { tier: 'legend', charge: G(220), hit: 900, len: 1960, stagger: 40 },
  ox_o11_kizuna: { tier: 'legend', charge: H(240), hit: 960, len: 1900, party: true },
  ox_o11_taiho: { tier: 'legend', charge: G(220), hit: 900, len: 1900, stagger: 40 },
  ox_o11_shoutenha: { tier: 'legend', charge: G(240), hit: 940, len: 1860, party: true },
  ox_o11_amefuri: { tier: 'legend', charge: G(240), hit: 900, len: 1940, stagger: 40 },
  ox_o11_taikyoku: { tier: 'legend', charge: M(240), hit: 1100, len: 1940, stagger: 40 },
  ox_o11_pta: { tier: 'legend', charge: G(220), hit: 900, len: 1960, stagger: 40 },
  // ── 伝説
  ox_o11_oni_saidai: { tier: 'legend', charge: G(200), hit: 820, len: 1600, stagger: 40 },
  ox_o11_chou_reigan: { tier: 'legend', charge: G(200), hit: 560, len: 1680, stagger: 40 },
  ox_o11_daibakushou: { tier: 'legend', charge: G(200), hit: 820, len: 1620, stagger: 40 },
  ox_o11_hikari_yami: { tier: 'legend', charge: W(200), hit: 820, len: 1700, stagger: 40 },
  ox_o11_white_hoshi: { tier: 'legend', charge: H(200), hit: 840, len: 1660, stagger: 40 },
  ox_o11_pakkaan: { tier: 'legend', charge: G(200), hit: 880, len: 1660, stagger: 40 },
  ox_o11_amanogawa: { tier: 'legend', charge: G(200), hit: 800, len: 1660, stagger: 40 },
  ox_o11_ryu_nanatsu: { tier: 'legend', charge: W(200), hit: 480, len: 1720, stagger: 40 },
  ox_o11_fuushin: { tier: 'legend', charge: G(200), hit: 820, len: 1580, party: true },
  // ── 点検で とくに 弱かった 技 6つ（短い 版。段は super）
  ox_o11_enzetsu: { tier: 'super', charge: H(140), hit: 520, len: 1160, party: true },
  ox_o11_kakato: { tier: 'super', charge: G(120), hit: 420, len: 1040 },
  ox_o11_ninotachi: { tier: 'super', charge: W(120), hit: 340, len: 1020 },
  ox_o11_kakuho: { tier: 'super', charge: G(120), hit: 420, len: 1020 },
  ox_o11_studio: { tier: 'super', charge: G(120), hit: 500, len: 1080, stagger: 40 },
  ox_o11_rocket: { tier: 'super', charge: G(120), hit: 460, len: 1060 },
  // 構えの 技の やり返し（技では なく、戦いの 画面が よぶ。battle-r86a.js・battle-r84b.js）
  ox_o11_kizuna_kaze: { tier: 'super', charge: false, hit: 620, len: 1300, stagger: 40 },
  ox_o11_reitornado: { tier: 'super', charge: false, hit: 420, len: 1300, stagger: 40 },
};

export const AX_SKILLS_O11 = {
  hyakki_taishou_sig: 'ox_o11_hyakki', kuni_saishou_sig: 'ox_o11_kaigi', tenka_kengou_sig: 'ox_o11_nanatsudama',
  ryujin_kenshi_sig: 'ox_o11_futae_ryu', hachiryu_hokage_sig: 'ox_o11_hachiryu', touka_madoushi_sig: 'ox_o11_tobira', kuuchou_master_sig: 'ox_o11_zenkan',
  yokai_bridge_sig: 'ox_o11_kizuna', motoyan_keiji_sig: 'ox_o11_taiho', tenkaichi_king_sig: 'ox_o11_shoutenha', otenki_shihan_sig: 'ox_o11_amefuri', chaos_gunshi_sig: 'ox_o11_taikyoku', pta_kaichou_sig: 'ox_o11_pta',
  jigoku_sensei_sig: 'ox_o11_oni_saidai', makai_prince_sig: 'ox_o11_chou_reigan', oogosho_sig: 'ox_o11_daibakushou', kenshin_sig: 'ox_o11_hikari_yami', hatarakikata_sig: 'ox_o11_white_hoshi', kappa_king_sig: 'ox_o11_pakkaan',
  hikeshi_god_sig: 'ox_o11_amanogawa', ryujin_samurai_sig: 'ox_o11_ryu_nanatsu', hoshin_gunshi_sig: 'ox_o11_fuushin',
  msj_enzetsu: 'ox_o11_enzetsu', ot_inazuma: 'ox_o11_kakato', kg_futatachi: 'ox_o11_ninotachi', ky_kakuho: 'ox_o11_kakuho', og_bakushou: 'ox_o11_studio', hi_hwk_rocket: 'ox_o11_rocket',
};

export const AX_FAMILIES_O11 = {};
