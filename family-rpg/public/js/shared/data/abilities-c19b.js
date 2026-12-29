// 第6部 第2章 第2幕の 魔物・鳴りやまず・くすぶりの 技（戦いの 係。abilities.js で まぜる。きまりは abilities-c19a.js と おなじ。文は docs/part6/serifu-c19b.txt の「戦いの言葉」）※ ネタバレ注意
// 呪文の ダメージは base（thr: 99 で 魔力に よらない）
// とくべつな こうか（shared/battle-c19b.js）: c19Kaesu 1つ 前の 音（打つ・呪文）で 返す ／ c19nMimi 耳を すます・c19nKaeru 音が 返る・c19nDama 命令「だまる」 ／ c19kNerau 火が 赤く なる・c19kHaze はぜ火・c19kSuu 吸い込む・c19kAogu 命令「あおぐ」（人へ・ボスへ）
// 絵は ぜんぶ 主役の 見える skfx の 形（client/render/skfx-m21.js）
export const MIMI = 'm21n_mimi', KAERU = 'm21n_kaeru', DAMARU = 'm21n_damaru';
export const NERAU = 'm21k_nerau', HAZE = 'm21k_haze', SUU = 'm21k_suu', AOGU = 'm21k_aogu', AOGUB = 'm21k_aogub';
const M = { kind: 'monster', mp: 0 };
const me = (name, kana, type, desc) => ({ name, kana, ...M, target: 'self', effect: { type }, cast: '', anim: 'charge', desc });
const cmd = (name, kana, target, effect, desc) => ({ name, kana, kind: 'skill', mp: 0, target, noAuto: true, cmdOnly: true, effect, cast: '', anim: 'charge', desc });
const own = (name, kana, mp, target, effect, cast, anim, desc, more = {}) => ({ name, kana, kind: 'monster', mp, target, ...more, effect, cast, anim, desc });
const two = (...parts) => ({ type: 'multi', parts });
const CHARGE = '次の一撃の力が1.8倍になる（何回も当たる技や全体の技は、最初の1回だけ。呪文には効かない）。';

export const C19B_ABILITIES = {
  // ── 音ため貝 ──
  m21_og_nomu: own('音をのむ', 'おとをのむ', 5, 'self', two({ type: 'charge', mult: 1.8 }, { type: 'buff', stat: 'def', mult: 1.16, dur: 20 }), '{a}は、口を広げた！まわりが、しんとした！', 'charge', `まわりの音を、のみこむ。${CHARGE}守りも上がる。`),
  m21_og_dasu: own('ためた音', 'ためたおと', 10, 'enemies', { type: 'phys', mult: 0.98 }, '{a}から、百日ぶんの音が、いっぺんに出た！', 'blast2', 'ためておいた音を、いっぺんに出す。敵みんなにダメージ。'),
  // ── 塩角ジカ ──
  m21_st_furi: own('角ふり', 'つのふり', 6, 'enemy', { type: 'phys', mult: 1.62 }, '{a}が、角を、重い方へ、振り回した！', 'slash_heavy', '重い方の角を、振り回す。1体に大きなダメージ。'),
  m21_st_kemu: own('塩けむり', 'しおけむり', 8, 'enemies', two({ type: 'phys', mult: 0.78 }, { type: 'status', status: 'blind', chance: 0.22, turns: [2, 3] }), '{a}の角が、欠けて、白い粉が、舞い上がった！', 'hit_all', '角のかけらを、舞い上げる。敵みんなにダメージ。攻撃が、当たりにくくなる事がある。'),
  // ── おうむ石 ──
  m21_om_kaesu: own('言い返す', 'いいかえす', 7, 'enemy', { type: 'c19Kaesu', phys: { type: 'phys', mult: 1.56 }, magic: { type: 'magic', base: [246, 270], thr: 99 } }, '{a}が、今の音を、そのまま、返して来た！', 'hit_all', '一つ前の音を、同じ調子で返す。1体にダメージ。前の人が呪文なら呪文、ほかなら打つ技になる。'),
  m21_om_zure: own('ずれ鳴り', 'ずれなり', 9, 'enemies', two({ type: 'phys', mult: 0.8 }, { type: 'debuff', stat: 'def', mult: 0.87, chance: 0.3 }), '{a}の石が、ずれて、いやな音を立てた！', 'quake', '重なった石を、ずらして鳴らす。敵みんなにダメージ。守りを下げる事がある。'),
  // ── 割れ鐘 ──
  m21_wk_ware: own('割れ音', 'われおと', 10, 'enemies', { type: 'phys', mult: 0.5, hits: 2 }, '{a}が、鳴った！音が、二つに割れている！', 'quake', '割れた音で、二つに鳴る。敵みんなを2回攻撃。'),
  m21_wk_fuse: own('ふせる', 'ふせる', 7, 'self', two({ type: 'buff', stat: 'def', mult: 1.6, dur: 14 }, { type: 'heal', base: [150, 180], thr: 99 }), '{a}は、口を下にして、ぴたりと、ふせた！', 'guard', '口を下にして、ぴたりとふせる。少しの間、守りが大きく上がり、HPも少し回復する。'),
  // ── すすだるま ──
  m21_sd_koro: own('すすころがり', 'すすころがり', 9, 'enemies', { type: 'phys', mult: 0.92 }, '{a}が、ころがって来た！みんな、真っ黒だ！', 'tackle', 'すすのかたまりのまま、ころがる。敵みんなにダメージ。'),
  m21_sd_hata: own('ひとはたき', 'ひとはたき', 6, 'enemy', two({ type: 'phys', mult: 1.4 }, { type: 'status', status: 'blind', chance: 0.32, turns: [2, 3] }), '{a}が、体をふるった！すすで、前が見えない！', 'smash', '体をふるって、すすを飛ばす。1体にダメージ。攻撃が、当たりにくくなる事がある。'),
  // ── けむり猫 ──
  m21_kn_tsume: own('すりぬけ爪', 'すりぬけづめ', 6, 'enemy', { type: 'phys', mult: 0.82, hits: 2 }, '{a}が、体を通り抜けた！……後から、いたい！', 'slash_light', '体を通り抜けてから、引っかく。1体を2回攻撃。'),
  m21_kn_usu: own('うすくなる', 'うすくなる', 6, 'self', two({ type: 'buff', stat: 'eva', add: 0.25, dur: 20 }, { type: 'buff', stat: 'atk', mult: 1.18, dur: 24 }), '{a}は、ふわりと、うすくなった！', 'void', 'ふわりと、うすくなる。少しの間、攻撃をよけやすくなり、力も上がる。'),
  // ── ふたおどり ──
  m21_fo_otosu: own('ふた落とし', 'ふたおとし', 6, 'enemy', two({ type: 'phys', mult: 1.5 }, { type: 'debuff', stat: 'def', mult: 0.87, chance: 0.28 }), '{a}の、一番上のふたが、飛んで来た！', 'smash', '一番上のふたを、飛ばす。1体にダメージ。守りを下げる事がある。'),
  m21_fo_koboshi: own('ふきこぼれ', 'ふきこぼれ', 9, 'enemies', two({ type: 'magic', base: [134, 148], thr: 99, element: 'fire' }, { type: 'debuff', stat: 'atk', mult: 0.87, chance: 0.28 }), '{a}が、いっせいに、はねた！熱い湯気が、吹き出した！', 'fire_wave', 'ふたの間から、熱い湯気を吹き出す。敵みんなに炎のダメージ。力を下げる事がある。'),
  // ── 五徳ガニ ──
  m21_gk_hasami: own('五徳ばさみ', 'ごとくばさみ', 7, 'enemy', { type: 'phys', mult: 1.58, element: 'fire' }, '{a}の、焼けたはさみが、つかみかかった！', 'slash_light', '焼けたはさみで、つかむ。1体に炎の大きなダメージ。'),
  m21_gk_hi: own('火をおこす', 'ひをおこす', 6, 'allies', { type: 'buff', stat: 'atk', mult: 1.24, dur: 26 }, '{a}の、せなかの火が、大きくなった！', 'fire1', 'せなかの火を、大きくする。味方みんなの力を上げる。'),

  // ── 鳴りやまず ──
  m21n_mane: { name: 'まねするな', kana: 'まねするな', ...M, target: 'enemy', effect: { type: 'phys', mult: 0.46 }, cast: '「まねするな」……ノクトの声が、{t}にぶつかった！', anim: 'hit_all', desc: 'ノクトの声が、結晶から飛び出す。1体にダメージ。' },
  m21n_hibiki: { name: '割れひびき', kana: 'われひびき', ...M, target: 'enemies', effect: { type: 'phys', mult: 0.38 }, cast: '{a}の、割れた音が、ひびき渡った！', anim: 'quake', desc: '割れた音で、全部をゆらす。全員にダメージ。' },
  m21n_kasa: { name: '塩のかさ', kana: 'しおのかさ', ...M, target: 'enemy', effect: two({ type: 'phys', mult: 0.38 }, { type: 'buff', stat: 'def', mult: 1.18, dur: 16, target: 'self' }), cast: '{a}のかさから、塩が、降って来た！', anim: 'ice1', desc: '塩を降らせて、自分のかさを厚くする。1体にダメージ。少しの間、自分の守りが上がる。' },
  [MIMI]: me('耳をすます', 'みみをすます', 'c19nMimi', '結晶が、いっせいに、こちらを向く。次の番に、重なった音が返って来る。'),
  [KAERU]: me('音が返る', 'おとがかえる', 'c19nKaeru', '重なった数だけ、その人へ音が返る。守りの音は、小さい。みんなの音が消えていれば、自分の音がひびく。'),
  [DAMARU]: cmd('だまる', 'だまる', 'self', { type: 'c19nDama' }, '自分の音を消して、身を守る。みんなの音が消えていれば、返る物が無くなる。'),

  // ── くすぶり ──
  m21k_hai: { name: '灰かぶせ', kana: 'はいかぶせ', ...M, target: 'enemies', effect: { type: 'phys', mult: 0.27 }, cast: '{a}が、灰を、まき上げた！', anim: 'hit_all', desc: '灰を、みんなの頭の上へ。全員にダメージ。' },
  m21k_iki: { name: '熱い息', kana: 'あついいき', ...M, target: 'enemy', effect: { type: 'phys', mult: 0.56, element: 'fire' }, cast: '{a}の熱い息が、{t}にかかった！', anim: 'fire1', desc: '見えている一人に、熱い息をはく。炎のダメージ。けむりの中の人は、ねらわない。' },
  [NERAU]: me('火が赤くなる', 'ひがあかくなる', 'c19kNerau', '火が、赤くなる。一人を、じっと見る。次の番に、はぜ火が来る。'),
  [HAZE]: me('はぜ火', 'はぜび', 'c19kHaze', '見ていた一人へ、火がはぜる。大きなダメージ。けむりの中なら、はずれるか、かするだけ。'),
  [SUU]: me('吸い込む', 'すいこむ', 'c19kSuu', 'けむりを一つ、自分の方へ吸い込む。攻撃が、当たりにくくなる。'),
  [AOGU]: cmd('あおぐ', 'あおぐ', 'ally', { type: 'c19kAogu' }, 'けむりを一つ、選んだ人へ送る。包まれた人は、ねらわれにくい。与えるダメージは、小さくなる。'),
  [AOGUB]: cmd('くすぶりをあおぐ', 'くすぶりをあおぐ', 'self', { type: 'c19kAogu', boss: true }, 'けむりを一つ、くすぶりへ送る。二つとも送ると、せきこむ。その間、だれもかくれていない。'),
};
